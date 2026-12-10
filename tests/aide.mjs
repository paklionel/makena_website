// Test helpers: a tiny static server over the repo root and a Playwright browser.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const RACINE = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export function serveur() {
  const s = http.createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    else if (!extname(p)) p += '.html'; /* adresses propres, comme _redirects sur Netlify */
    const f = normalize(join(RACINE, p));
    if (!f.startsWith(RACINE)) { res.writeHead(403).end(); return; }
    let body;
    try { body = await readFile(f); } catch { res.writeHead(404).end('404'); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(body);
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() })));
}
export const DEMO = '/maquettes/socle/index.html';
/* Les tests tournent hors ligne : toute requête externe (Plausible, polices, API) est coupée tout de suite,
   sinon l'événement load peut attendre le réseau du bac à sable et dépasser les délais des tests. */
export const horsLigne = ctx => ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
