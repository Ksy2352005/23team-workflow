// node render.mjs --out out/hq.mkv [--size 2160x3840] [--fps 30] [--from 0] [--to DUR] [--workers 4]
// Standalone frame renderer: serves film/, draws window.render(t) in headless Chromium, pipes PNG frames to ffmpeg (lossless), in parallel segments.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const A = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ')]; }));
const root = new URL('./film/', import.meta.url).pathname, [w, h] = (A.size || '2160x3840').split('x').map(Number), fps = +(A.fps || 30), N = +(A.workers || 4), out = A.out || 'out/hq.mkv';
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8794);
const b = await chromium.launch({ args: ['--disable-gpu-vsync'] });
const probe = await b.newPage({ viewport: { width: 540, height: 960 } }); await probe.goto('http://localhost:8794/index.html'); await probe.waitForFunction(() => window.READY, null, { timeout: 60000 });
const DUR = await probe.evaluate(() => window.DUR); await probe.close();
const f0 = Math.round(+(A.from || 0) * fps), f1 = Math.round(+(A.to || DUR) * fps), per = Math.ceil((f1 - f0) / N); fs.mkdirSync(path.dirname(out), { recursive: true });
const parts = []; const t0 = Date.now();
await Promise.all([...Array(N)].map(async (_, k) => {
  const a = f0 + k * per, z = Math.min(f1, a + per); if (a >= z) return; const part = `${out}.part${k}.mkv`; parts[k] = part;
  const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://localhost:8794/index.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', part], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < z; f++) { const png = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, f / fps);
    if (!ff.stdin.write(Buffer.from(png, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (k === 0 && f % 60 === 0) console.log(`frame ${f - a}/${z - a} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await pg.close(); }));
await b.close(); srv.close();
fs.writeFileSync(out + '.list', parts.filter(Boolean).map(p => `file '${path.resolve(p)}'`).join('\n'));
await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.list', '-c', 'copy', out], { stdio: 'inherit' }).on('close', r));
for (const p of parts.filter(Boolean)) fs.unlinkSync(p); fs.unlinkSync(out + '.list'); console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
