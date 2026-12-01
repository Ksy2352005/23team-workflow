import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.argv[2], out = process.argv[3];
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8791);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 270, height: 480 } });
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto('http://localhost:8791/index.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
const res = await pg.evaluate(() => { const all = new Map(); for (let t = 0; t < window.DUR; t += 1 / 30) { window.CUE = new Set(); window.render(t); for (const k of window.CUE) if (!all.has(k)) all.set(k, t); } window.CUE = null; return { cues: [...all.keys()], ev: window.EV(), dur: window.DUR }; });
fs.writeFileSync(out, JSON.stringify(res)); console.log(res.cues.length, 'cues', res.ev.length, 'transitions'); await b.close(); srv.close();
