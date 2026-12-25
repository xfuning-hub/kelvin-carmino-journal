// Camino journal server: static files + lightweight visit counter (no dependencies)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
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
  let rel = decodeURIComponent(urlPath.split('?')[0]);
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.normalize(path.join(ROOT, rel));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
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

server.listen(PORT, '0.0.0.0', () => {
  console.log('camino journal listening on port ' + PORT);
});
