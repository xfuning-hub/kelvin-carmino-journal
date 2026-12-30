// Shared journal storage. Requires Node.js 22.13+ with node:sqlite.
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dir = process.env.CAMINO_DATA_DIR ? path.resolve(process.env.CAMINO_DATA_DIR) : path.join(__dirname, 'data');
fs.mkdirSync(dir, { recursive: true });
const tokenFile = path.join(dir, 'admin-token.txt');
let adminToken = process.env.CAMINO_ADMIN_TOKEN;
if (!adminToken) {
  try { fs.writeFileSync(tokenFile, crypto.randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  adminToken = fs.readFileSync(tokenFile, 'utf8').trim();
}
const db = new DatabaseSync(path.join(dir, 'journal.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, text TEXT NOT NULL,
    topic TEXT NOT NULL, created TEXT NOT NULL, featured INTEGER NOT NULL DEFAULT 0,
    media_type TEXT, media BLOB
  );
  CREATE TABLE IF NOT EXISTS likes (message_id TEXT NOT NULL, visitor TEXT NOT NULL,
    PRIMARY KEY(message_id, visitor));
  CREATE TABLE IF NOT EXISTS routes (day TEXT PRIMARY KEY, geojson TEXT NOT NULL, updated TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS photo_links (day TEXT NOT NULL, file TEXT NOT NULL, PRIMARY KEY(day,file));
  CREATE TABLE IF NOT EXISTS entries (day TEXT PRIMARY KEY, content TEXT NOT NULL, updated TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS attempts (address TEXT NOT NULL, at INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS attempts_at ON attempts(address, at);`);

function backup() {
  const backups = path.join(dir, 'backups');
  fs.mkdirSync(backups, { recursive: true });
  const name = 'journal-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + crypto.randomBytes(3).toString('hex') + '.sqlite';
  db.prepare('VACUUM INTO ?').run(path.join(backups, name));
}
try { backup(); } catch (error) { console.error('Journal backup failed:', error.message); }

function send(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(value));
}
function readJson(req, limit = 3 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size <= limit) chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > limit) return reject(new Error('请求内容过大'));
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(new Error('JSON 格式错误')); }
    });
    req.on('error', reject);
  });
}
function authorized(req) {
  const secret = adminToken;
  const given = req.headers.authorization?.replace(/^Bearer /, '') || '';
  if (!secret || given.length !== secret.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
}
function visitor(req, res) {
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)camino_guest=([a-f0-9]{32})(?:;|$)/);
  if (match) return match[1];
  const id = crypto.randomBytes(16).toString('hex');
  res.setHeader('Set-Cookie', 'camino_guest=' + id + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000' + (process.env.COOKIE_SECURE === '1' ? '; Secure' : ''));
  return id;
}
function rateLimited(req) {
  const address = crypto.createHash('sha256').update(req.socket.remoteAddress || 'unknown').digest('hex');
  const now = Date.now();
  db.prepare('DELETE FROM attempts WHERE at < ?').run(now - 600000);
  const count = db.prepare('SELECT count(*) AS n FROM attempts WHERE address = ?').get(address).n;
  if (count >= 8) return true;
  db.prepare('INSERT INTO attempts VALUES (?, ?)').run(address, now);
  return false;
}
function validGeo(value) {
  if (!value || value.type !== 'FeatureCollection' || !Array.isArray(value.features) || value.features.length > 1000) return false;
  let count = 0;
  const point = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90 && ++count <= 50000;
  return value.features.length > 0 && value.features.every(f => {
    const g = f && f.geometry;
    return f.type === 'Feature' && g && (
      (g.type === 'LineString' && Array.isArray(g.coordinates) && g.coordinates.length >= 2 && g.coordinates.every(point)) ||
      (g.type === 'MultiLineString' && Array.isArray(g.coordinates) && g.coordinates.length > 0 && g.coordinates.every(line => Array.isArray(line) && line.length >= 2 && line.every(point))) ||
      (g.type === 'Point' && point(g.coordinates))
    );
  });
}
function validDay(day) {
  return /^(all|day-[123]|date-12-(2[4-9]|3[01])|date-1-([1-9]|1[0-5]))$/.test(day || '');
}
function validEntry(entry) {
  const text = (v, max, required = false) => typeof v === 'string' && v.length <= max && (!required || v.trim().length > 0);
  const number = v => v === null || (Number.isFinite(v) && v >= 0 && v <= 100000);
  return entry && /^date-(12-(2[4-9]|3[01])|1-([1-9]|1[0-5]))$/.test(entry.day || '') &&
    ['徒步','休息','交通'].includes(entry.kind) && text(entry.title, 150, true) &&
    text(entry.start, 150) && text(entry.end, 150) && text(entry.story, 12000, true) &&
    text(entry.reflection, 1200) && number(entry.distance) && number(entry.climb) && number(entry.minutes);
}
function photoDay(day) {
  return /^day-[123]$/.test(day || '') || /^date-(12-(2[4-9]|3[01])|1-([1-9]|1[0-5]))$/.test(day || '');
}
function validImage(data, type) {
  if (!Buffer.isBuffer(data) || data.length > 2 * 1024 * 1024) return false;
  if (type === 'image/jpeg') return data.length > 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (type === 'image/png') return data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (type === 'image/webp') return data.length > 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
  return false;
}
async function handle(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const route = url.pathname.slice('/api/journal/'.length);
    if (req.method !== 'GET' && req.headers.origin) {
      let origin;
      try { origin = new URL(req.headers.origin); } catch { return send(res, 403, { error: '来源无效' }); }
      if (origin.host !== req.headers.host) return send(res, 403, { error: '来源无效' });
    }
    if (route === 'messages' && req.method === 'GET') {
      const who = visitor(req, res);
      const rows = db.prepare(`SELECT m.id,m.name,m.text,m.topic,m.created,m.featured,m.media_type,
        (SELECT count(*) FROM likes l WHERE l.message_id=m.id) AS likes,
        EXISTS(SELECT 1 FROM likes l WHERE l.message_id=m.id AND l.visitor=?) AS liked
        FROM messages m ORDER BY m.featured DESC,m.created DESC LIMIT 200`).all(who);
      return send(res, 200, rows);
    }
    if (route === 'messages' && req.method === 'POST') {
      if (rateLimited(req)) return send(res, 429, { error: '留言过于频繁，请稍后再试' });
      const body = await readJson(req);
      const name = String(body.name || '').trim();
      const text = String(body.text || '').trim();
      const topic = String(body.topic || '一路祝福');
      if (body.website || !name || name.length > 40 || !text || text.length > 1200 ||
          !['一路祝福','人生感悟','为坚持点赞，为人生喝彩','新年寄语'].includes(topic)) {
        return send(res, 400, { error: '请填写昵称和祝福，检查字数与主题' });
      }
      let media = null, type = null;
      if (body.image) {
        type = String(body.image.type || '');
        media = Buffer.from(String(body.image.base64 || ''), 'base64');
        if (!validImage(media, type)) return send(res, 400, { error: '图片须为 2MB 以内的 JPG、PNG 或 WebP' });
      }
      const id = crypto.randomUUID();
      db.prepare('INSERT INTO messages(id,name,text,topic,created,media_type,media) VALUES (?,?,?,?,?,?,?)')
        .run(id, name, text, topic, new Date().toISOString(), type, media);
      return send(res, 201, { id });
    }
    if (route.startsWith('like/') && req.method === 'POST') {
      const id = route.slice(5), who = visitor(req, res);
      if (!db.prepare('SELECT id FROM messages WHERE id=?').get(id)) return send(res, 404, { error: '留言不存在' });
      const exists = db.prepare('SELECT 1 FROM likes WHERE message_id=? AND visitor=?').get(id, who);
      if (exists) db.prepare('DELETE FROM likes WHERE message_id=? AND visitor=?').run(id, who);
      else db.prepare('INSERT OR IGNORE INTO likes VALUES (?,?)').run(id, who);
      return send(res, 200, { liked: !exists, likes: db.prepare('SELECT count(*) AS n FROM likes WHERE message_id=?').get(id).n });
    }
    if (route.startsWith('media/') && req.method === 'GET') {
      const row = db.prepare('SELECT media_type,media FROM messages WHERE id=?').get(route.slice(6));
      if (!row || !row.media) return send(res, 404, { error: '图片不存在' });
      res.writeHead(200, { 'Content-Type': row.media_type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' });
      return res.end(Buffer.from(row.media));
    }
    if (route === 'routes' && req.method === 'GET') {
      return send(res, 200, db.prepare('SELECT day,geojson,updated FROM routes').all().map(r => ({ day:r.day, geojson:JSON.parse(r.geojson), updated:r.updated })));
    }
    if (route === 'photo-links' && req.method === 'GET') {
      const files = fs.readdirSync(path.join(__dirname, 'photo')).filter(f => !['day2-2.jpg','day4-1.jpg'].includes(f.toLowerCase())).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort();
      return send(res, 200, { links: db.prepare('SELECT day,file FROM photo_links').all(), files });
    }
    if (route === 'entries' && req.method === 'GET') {
      return send(res, 200, db.prepare('SELECT content FROM entries').all().map(r => JSON.parse(r.content)));
    }
    if ((['routes','photo-links'].includes(route) && req.method === 'POST') || route.startsWith('admin/')) {
      if (!authorized(req)) return send(res, 403, { error: '需要管理员授权' });
      if (route === 'routes' && req.method === 'POST') {
        const body = await readJson(req);
        if (!validDay(body.day) || !validGeo(body.geojson)) return send(res, 400, { error: '日期或轨迹格式无效' });
        backup();
        db.prepare('INSERT OR REPLACE INTO routes VALUES (?,?,?)').run(body.day, JSON.stringify(body.geojson), new Date().toISOString());
        return send(res, 200, { ok: true });
      }
      if (route === 'photo-links' && req.method === 'POST') {
        const body = await readJson(req, 16384);
        const files = new Set(fs.readdirSync(path.join(__dirname, 'photo')).filter(f => !['day2-2.jpg','day4-1.jpg'].includes(f.toLowerCase())));
        if (!photoDay(body.day) || !Array.isArray(body.files) || body.files.length > 200 ||
          !body.files.every(f => typeof f === 'string' && files.has(f) && /\.(jpe?g|png|webp)$/i.test(f))) return send(res, 400, { error: '照片关联无效' });
        backup();
        db.exec('BEGIN');
        try {
          db.prepare('DELETE FROM photo_links WHERE day=?').run(body.day);
          const insert = db.prepare('INSERT OR IGNORE INTO photo_links VALUES (?,?)');
          for (const file of body.files) insert.run(body.day, file);
          db.exec('COMMIT');
        } catch (error) { db.exec('ROLLBACK'); throw error; }
        return send(res, 200, { ok: true });
      }
      if (route === 'admin/entry' && req.method === 'POST') {
        const entry = await readJson(req, 65536);
        if (!validEntry(entry)) return send(res, 400, { error: '请检查日期、标题、记录与数值' });
        backup();
        db.prepare('INSERT OR REPLACE INTO entries VALUES (?,?,?)').run(entry.day, JSON.stringify(entry), new Date().toISOString());
        return send(res, 200, { ok: true });
      }
      if (route === 'admin/message' && req.method === 'POST') {
        const body = await readJson(req, 8192);
        if (!db.prepare('SELECT id FROM messages WHERE id=?').get(String(body.id || ''))) return send(res, 404, { error: '留言不存在' });
        backup();
        if (body.action === 'feature') db.prepare('UPDATE messages SET featured=? WHERE id=?').run(body.featured ? 1 : 0, body.id);
        else if (body.action === 'delete') {
          db.prepare('DELETE FROM likes WHERE message_id=?').run(body.id);
          db.prepare('DELETE FROM messages WHERE id=?').run(body.id);
        } else return send(res, 400, { error: '操作无效' });
        return send(res, 200, { ok: true });
      }
      if (route === 'admin/backup' && req.method === 'POST') {
        backup(); return send(res, 200, { ok: true });
      }
      if (route === 'admin/export' && req.method === 'GET') {
        const messages = db.prepare('SELECT * FROM messages').all().map(m => ({
          ...m, media: m.media ? Buffer.from(m.media).toString('base64') : null
        }));
        return send(res, 200, { version: 1, exported: new Date().toISOString(), messages,
          likes: db.prepare('SELECT * FROM likes').all(), photoLinks: db.prepare('SELECT * FROM photo_links').all(),
          entries: db.prepare('SELECT content FROM entries').all().map(r => JSON.parse(r.content)),
          routes: db.prepare('SELECT * FROM routes').all().map(r => ({...r, geojson:JSON.parse(r.geojson)})) });
      }
      if (route === 'admin/import' && req.method === 'POST') {
        const body = await readJson(req, 20 * 1024 * 1024);
        if (body.version !== 1 || !Array.isArray(body.messages) || !Array.isArray(body.likes) || !Array.isArray(body.routes) ||
          body.messages.length > 5000 || body.likes.length > 50000 || body.routes.length > 50) return send(res, 400, { error: '备份格式无效' });
        const photoLinks = body.photoLinks || [];
        const files = new Set(fs.readdirSync(path.join(__dirname, 'photo')).filter(f => !['day2-2.jpg','day4-1.jpg'].includes(f.toLowerCase())));
        if (!Array.isArray(photoLinks) || photoLinks.length > 5200 ||
          !photoLinks.every(l => photoDay(l.day) && files.has(l.file) && /\.(jpe?g|png|webp)$/i.test(l.file)))
          return send(res, 400, { error: '备份中的照片关联无效或原图缺失' });
        const entries = body.entries || [];
        if (!Array.isArray(entries) || entries.length > 23 || !entries.every(validEntry))
          return send(res, 400, { error: '备份中的旅记无效' });
        const idOK = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(id);
        if (!body.messages.every(m => idOK(m.id) && typeof m.name === 'string' && m.name.length > 0 && m.name.length <= 40 &&
          typeof m.text === 'string' && m.text.length > 0 && m.text.length <= 1200 &&
          ['一路祝福','人生感悟','为坚持点赞，为人生喝彩','新年寄语'].includes(m.topic) && typeof m.created === 'string' && !isNaN(Date.parse(m.created)) &&
          (!m.media || validImage(Buffer.from(String(m.media), 'base64'), m.media_type))) ||
          !body.likes.every(l => idOK(l.message_id) && /^[a-f0-9]{32}$/.test(l.visitor)) ||
          !body.routes.every(r => validDay(r.day) && validGeo(r.geojson))) return send(res, 400, { error: '备份内容无效' });
        backup();
        db.exec('BEGIN');
        try {
          const msg = db.prepare('INSERT OR IGNORE INTO messages(id,name,text,topic,created,featured,media_type,media) VALUES (?,?,?,?,?,?,?,?)');
          for (const m of body.messages) msg.run(m.id, m.name, m.text, m.topic, m.created, m.featured ? 1 : 0, m.media_type || null, m.media ? Buffer.from(m.media, 'base64') : null);
          const like = db.prepare('INSERT OR IGNORE INTO likes SELECT ?,? WHERE EXISTS(SELECT 1 FROM messages WHERE id=?)');
          for (const l of body.likes) like.run(l.message_id, l.visitor, l.message_id);
          const track = db.prepare('INSERT OR IGNORE INTO routes VALUES (?,?,?)');
          for (const r of body.routes) track.run(r.day, JSON.stringify(r.geojson), r.updated || new Date().toISOString());
          const link = db.prepare('INSERT OR IGNORE INTO photo_links VALUES (?,?)');
          for (const l of photoLinks) link.run(l.day, l.file);
          const entry = db.prepare('INSERT OR IGNORE INTO entries VALUES (?,?,?)');
          for (const e of entries) entry.run(e.day, JSON.stringify(e), new Date().toISOString());
          db.exec('COMMIT');
        } catch (error) { db.exec('ROLLBACK'); throw error; }
        return send(res, 200, { ok: true });
      }
    }
    return send(res, 404, { error: '接口不存在' });
  } catch (error) {
    console.error('Journal API:', error.message);
    return send(res, 400, { error: error.message || '操作失败' });
  }
}
module.exports = { handle, close: () => db.close() };
