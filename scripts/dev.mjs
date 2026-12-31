import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname, normalize } from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/json' };
http.createServer(async (q, s) => { try { const u = new URL(q.url, 'http://x');
  const m = /^\/api\/(config|order|verify|restore|notice|statement|pro|webhook)\/?$/.exec(u.pathname);
  if (m) { const h = (await import(`../api/${m[1]}.js`))[q.method]; if (!h) { s.writeHead(405); return s.end(); } let b = ''; for await (const c of q) b += c; const r = await h(new Request('http://x' + q.url, { method: q.method, headers: q.headers, body: q.method === 'POST' ? b : undefined })); s.writeHead(r.status, { 'content-type': 'application/json' }); return s.end(await r.text()); }
  let p = normalize(decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html'; s.writeHead(200, { 'content-type': T[extname(p)] || 'text/plain' }).end(await readFile(join('dist', p))); } catch { if (!s.headersSent) s.writeHead(404); s.end('Not found'); } }).listen(process.env.PORT || 4173, '127.0.0.1');
