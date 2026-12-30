// Camino journal server: static files + lightweight visit counter (no dependencies)
const http = require('http');
const fs = require('fs');
const path = require('path');
const journalApi = require('./journal-api');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = process.env.CAMINO_DATA_DIR ? path.resolve(process.env.CAMINO_DATA_DIR) : path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'visits.json');

function today() {
  return new Date().toISOString().slice(0, 10);
}

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { total: 0, pv: {}, uv: {}, ids: {} };
  }
}

function saveData(d) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(d));
  } catch (e) {
    // storage failure must never break page serving
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
};

function serveStatic(res, urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath.split('?')[0]);
  } catch (e) {
    res.writeHead(400); res.end('Bad Request'); return;
  }
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.normalize(path.join(ROOT, rel));
  const relative = path.relative(ROOT, filePath);
  const parts = relative.split(/[\\/]/);
  if (parts[0].toLowerCase()==='photo' && ['day2-2.jpg','day4-1.jpg'].includes(parts[1]?.toLowerCase())) { res.writeHead(404); res.end(); return; }
  const allowed = ['index.html','journey.css','journey.js','product.css','product.js','tailwind.css','locale-en.js','locale.js','day5-content.js','leaflet.js','leaflet.css','leaflet-LICENSE','map-overview.js','map-overview.css','map-daily.js','map-daily.css','camino-frances-data.json'].includes(relative.toLowerCase()) ||
    (['assets','photo'].includes(parts[0].toLowerCase()) && /\.(jpe?g|png|webp|gif|svg|ico)$/i.test(relative));
  if (relative.startsWith('..') || path.isAbsolute(relative) ||
      parts.some(part => part.startsWith('.')) || !allowed) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext)) {
      headers['Cache-Control'] = 'public, max-age=3600';
    }
    res.writeHead(200, headers);
    res.end(buf);
  });
}

function readBody(req, cb) {
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 4096) req.destroy(); });
  req.on('end', () => cb(body));
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url.startsWith('/api/journal/')) {
    journalApi.handle(req, res);
    return;
  }

  if (url === '/api/visit' && req.method === 'POST') {
    readBody(req, (body) => {
      let vid = '';
      try { vid = String(JSON.parse(body || '{}').vid || '').slice(0, 64); } catch (e) {}
      const d = loadData();
      const day = today();
      d.total += 1;
      d.pv[day] = (d.pv[day] || 0) + 1;
      if (vid) {
        if (!d.ids[vid]) {
          d.ids[vid] = day;
          d.uv[day] = (d.uv[day] || 0) + 1;
        }
      }
      saveData(d);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  if (url === '/api/visits' && req.method === 'GET') {
    const d = loadData();
    const day = today();
    const unique = Object.keys(d.ids || {}).length;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      total: d.total,
      today: d.pv[day] || 0,
      todayUv: d.uv[day] || 0,
      unique,
    }));
    return;
  }

  serveStatic(res, req.url);
});

server.listen(PORT, process.env.HOST || '127.0.0.1', () => {
  console.log('camino journal listening on port ' + PORT);
});
