// Lance le jeu sur ce PC : node serveur.js puis http://localhost:8790
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer((q, r) => {
  let f; try { f = path.normalize(path.join(ICI, decodeURIComponent(q.url.split('?')[0]))); } catch { r.writeHead(400).end(); return; }
  if (f !== ICI && !f.startsWith(ICI + path.sep) || /[\\/]\.git/.test(f)) { r.writeHead(403).end(); return; }
  if (f.endsWith(path.sep) || f === ICI) f = path.join(f, 'index.html');
  fs.stat(f, (e, s) => { if (e || !s.isFile()) { r.writeHead(404).end('Introuvable'); return; } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Content-Length': s.size, 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r); });
}).listen(8790, '127.0.0.1', () => console.log('Mathelot : http://localhost:8790'));
