// node stills.mjs <folder> <lang> <outdir> t1 t2 ... -> quick 540x960 PNG stills for checking
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const [root, lang, out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8792);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 } }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto('http://localhost:8792/index.html?lang=' + lang); await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
for (const t of ts) { await pg.evaluate(t => window.render(t), +t); await pg.screenshot({ path: path.join(out, `t${(+t).toFixed(2).padStart(7, '0')}.png`) }); }
await b.close(); srv.close();
