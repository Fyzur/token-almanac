'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { CHECKED } = require('./prices');
const { version } = require('../package.json');

const PUBLIC = path.join(__dirname, '..', 'public');
const FILES = { '/': ['index.html', 'text/html'], '/style.css': ['style.css', 'text/css'], '/app.js': ['app.js', 'text/javascript'], '/icon.svg': ['icon.svg', 'image/svg+xml'], '/fonts/pixel.woff2': ['fonts/pixel.woff2', 'font/woff2'], '/fonts/pixel-c.woff2': ['fonts/pixel-c.woff2', 'font/woff2'] };
const MAX_BODY = 200000;
const MAX_TOKENS = 5e6; // more than any single chat reply could be

function readTurns(body) {
  const list = JSON.parse(body).turns;
  if (!Array.isArray(list) || list.length > 1000) throw new Error('bad list');
  const count = (v) => { if (!Number.isInteger(v) || v < 0 || v > MAX_TOKENS) throw new Error('bad count'); return v; };
  return list.map((t) => {
    if (!['claude', 'gemini'].includes(t.provider)) throw new Error('bad provider');
    if (typeof t.id !== 'string' || !/^[\w-]{8,64}$/.test(t.id)) throw new Error('bad id');
    if (!Number.isInteger(t.ts) || t.ts < 1.6e12 || t.ts > Date.now() + 86400000) throw new Error('bad time');
    return [`chat:${t.id}`, { ts: t.ts, provider: t.provider, source: 'chat', model: 'Website chats', project: 'Website chats', in: count(t.in), w5: 0, w1: 0, cr: 0, out: count(t.out) }];
  });
}

function createServer({ store, scanner, demo, port }) {
  const hosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  return http.createServer((req, res) => {
    const send = (code, type, body) => {
      res.writeHead(code, {
        'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Token-Almanac': version,
        'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin',
      });
      res.end(body);
    };
    const json = (code, o) => send(code, 'application/json', JSON.stringify(o));
    // Refuse any other host name, so a web page can't reach this through DNS rebinding.
    if (!hosts.has(req.headers.host)) return json(403, { error: 'wrong host' });
    const url = new URL(req.url, `http://127.0.0.1:${port}`);

    if (req.method === 'GET') {
      if (Object.hasOwn(FILES, url.pathname)) {
        const [f, type] = FILES[url.pathname];
        return send(200, type, fs.readFileSync(path.join(PUBLIC, f)));
      }
      if (url.pathname === '/api/ping') return json(200, { ok: true });
      if (url.pathname === '/api/usage') {
        const sources = { claude: scanner?.found.claude ?? 1, gemini: scanner?.found.gemini ?? 1, lastChat: store.lastChat };
        const same = url.searchParams.get('v') === String(store.version);
        return json(200, { version: store.version, demo, checked: CHECKED, sources, rows: same ? null : store.rows() });
      }
      return json(404, { error: 'not found' });
    }
    if (req.method === 'POST' && url.pathname === '/api/chat') {
      // Only a browser extension may add counts, never a web page.
      if (!/^(chrome|moz)-extension:\/\//.test(req.headers.origin || '')) return json(403, { error: 'extensions only' });
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(415, { error: 'json only' });
      const parts = [];
      let n = 0;
      req.on('data', (c) => { n += c.length; if (n > MAX_BODY) { json(413, { error: 'too big' }); req.destroy(); } else parts.push(c); });
      req.on('end', () => {
        if (n > MAX_BODY) return;
        let turns;
        try { turns = readTurns(Buffer.concat(parts).toString('utf8')); } catch { return json(400, { error: 'not valid' }); }
        for (const [id, e] of turns) store.add(id, e);
        try { store.save(); } catch { return json(500, { error: 'could not save' }); }
        json(200, { ok: true });
      });
      return;
    }
    json(405, { error: 'not allowed' });
  });
}
module.exports = { createServer };
