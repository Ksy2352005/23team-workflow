// 23 Team – Full Service Marketing promo (English test). Style of the two liked reels (25off-promo, első-3-mp):
// one continuous dark-navy world; a glowing turquoise roadmap line runs through 12 stations; the camera follows it with
// long motion-blurred travels (zoom-out, banking) through a clean navy space; glossy 3D objects; masked keyword headlines.
// At the end the camera pulls back and the whole roadmap is seen as a tilted map.
// Timed to the voiceover (words.json). Stations + keywords: timeline.json. Replaceable media: assets/manifest.json (post1..3).
import { glyph, rr, starPath } from './glyphs.js';
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const C0 = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const O = off.getContext('2d');
let c = C0;
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(u)), eInOut = u => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2; };
const eIn = u => clamp(u) ** 3, eSine = u => .5 - .5 * Math.cos(PI * clamp(u)), eBack = u => { u = clamp(u); const k = 1.9; return 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2; };
const spring = (t, t0, d = .6) => { const u = (t - t0) / d; if (u <= 0) return 0; if (u > 3) return 1; return 1 - Math.exp(-6 * u) * Math.cos(5.2 * u); };
const NAVY = '#00113F', TURQ = '#2ED3C6', WHITE = '#F4F7FF';
const TQ = '46,211,198';

const WORDS = await (await fetch('words.json')).json();
const TL = await (await fetch('timeline.json')).json();
const norm = s => s.replace(/[^\w]/g, '').toLowerCase();
const memo = {};
// T(word, after): start time of the first word (exact match, punctuation/apostrophes ignored) at or after `after`
// `after` values are in the recorded voice's own time; T() returns film time (voice sped up SP×, with a GAP s pause before every station)
const T0 = (w, after = 0, pre = false) => { const n = norm(w); for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i]; if (x[1] >= after - .01 && (pre ? norm(x[0]).startsWith(n) : norm(x[0]) === n)) return i; } throw new Error('word ' + w + '@' + after); };
const SP = 1.22, GAP = 1.0; let BRK = [];
const tmap = t => t / SP + GAP * BRK.filter(b => b <= t).length;
const T = (w, after = 0, pre = false) => { const k = w + '@' + after + pre; if (k in memo) return memo[k]; return memo[k] = tmap(WORDS[T0(w, after, pre)][1]); };
const img = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
const LOGO = await img('logo-23.png');
const tint = col => { const o = document.createElement('canvas'); o.width = LOGO.width; o.height = LOGO.height; const g = o.getContext('2d'); g.drawImage(LOGO, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return o; };
const LOGO_W = tint(WHITE), LOGO_N = tint(NAVY);
const BRAND = { fb: await img('assets/logos/facebook.png'), ig: await img('assets/logos/instagram.png'), tt: await img('assets/logos/tiktok.png'), yt: await img('assets/logos/youtube.png') }; // the platforms' own app logos
const MAN = await (await fetch('assets/manifest.json')).json().catch(() => ({}));
const ASSET = {}; for (const [k, f] of Object.entries(MAN)) if (typeof f === 'string') ASSET[k] = await img('assets/' + f);

// ——— timeline ———
BRK = TL.stations.slice(1).map(s => { const i = T0(s.word, s.after || 0, true); return +((WORDS[i - 1][2] + WORDS[i][1]) / 2).toFixed(3); }); { const i = T0('Book', 104, true); const b = +((WORDS[i - 1][2] + WORDS[i][1]) / 2).toFixed(3); BRK.push(b, b, b); } // 3 s pause before "Book": the finished graph holds ~2.3 s before the meeting CTA
const ST = TL.stations.map(s => ({ ...s, T: T(s.word, s.after || 0, true) }));
const N = ST.length, T12 = T('We', 114.582), DUR = +(tmap(WORDS[WORDS.length - 1][2]) + 2.6).toFixed(2); window.DUR = DUR;
const PRE = 1.75, POST = .45; // camera travel between stations: starts PRE s before the station's word, lands POST s after
const KW = TL.keywords.map(k => { const a = T(k.word, k.after || 0, true); return { lines: k.text.split('\n'), swap: k.in === 'swap', t0: a + (k.dt || 0) - .08, t1: T(k.until, k.after2 ?? a + .01, true) + (k.dtu || 0) - .1, hold: k.hold || 0 }; });
ST.slice(1).forEach(st => { const ws = st.T - PRE + .2; KW.forEach(k => { if (k.t0 < ws && k.t1 > ws + k.hold) k.t1 = ws + k.hold; }); });
KW.sort((a, b) => a.t0 - b.t0);
KW.forEach((k, n) => { const nx = KW[n + 1]; k.size = k.lines.length > 1 ? 104 : 118; if (n === KW.length - 1) k.t1 = Math.min(k.t1, T12 + .15);
  if (nx) { const av = nx.t0 - k.t0; k.xd = clamp(av * .22, .12, .24); k.t1 = Math.min(k.t1, nx.t0 - k.xd); } else k.xd = .24;
  k.ed = clamp((k.t1 - k.t0) * .35, .2, k.swap ? .32 : .42); });
KW.forEach((k, n) => { const pv = KW[n - 1], nx = KW[n + 1]; const same = (a, b, j) => a && b && a.lines.length === b.lines.length && a.lines[j] === b.lines[j] && Math.abs(a.t1 + a.xd - b.t0) < .6;
  k.keepIn = k.lines.map((_, j) => same(pv, k, j)); k.keepOut = k.lines.map((_, j) => same(k, nx, j)); k.next = nx; });
window.KWT = KW.map(k => [k.lines.join(' / '), +k.t0.toFixed(2), +k.t1.toFixed(2)]); window.CUES = { whips: ST.slice(1).map(s => +(s.T - PRE).toFixed(3)), lands: ST.slice(1).map(s => +(s.T + POST).toFixed(3)), final: T12, sp: SP, gap: GAP, brk: BRK };

// ——— roadmap path (Catmull-Rom through each station's line point) ———
const LY = 520, SPS = 60;
const LP = ST.map(s => [s.x, s.y + LY]); const PATH = [], CORN = [];
// the road is a real growth chart (user 2027-01-01, reference: glowing stock graph): straight edges with sharp corners,
// a small drop after most stations, steep-then-flat or flat-then-steep kinks elsewhere; never linear
// v9 (user 2027-01-01, hand sketch): a sawtooth: every station is a peak, a long gentle drop down-right, then a steep climb to the next, taller peak
// v10: 7 teeth, not 11 (user: "around 7-8"); null = the road keeps climbing through that station
const MID = [[.7, 1100], null, [.68, 1250], null, [.72, 1500], [.68, 1300], null, [.66, 1650], [.73, 1450], null, [.7, 1600]];
for (let i = 0; i < N - 1; i++) { const p1 = LP[i], p2 = LP[i + 1], md = MID[i % MID.length], raw = []; if (md || i === 0) CORN.push(p1); if (i === N - 2) CORN.push(p2);
  if (!md) { for (let k = 0; k <= 80; k++) raw.push([lerp(p1[0], p2[0], k / 80), lerp(p1[1], p2[1], k / 80)]); } else { const [fx, dr] = md, m = [lerp(p1[0], p2[0], fx), p1[1] + dr]; CORN.push(m);
  const R = 90; // tiny fillet at the middle corner so the camera doesn't snap; at map scale it is a sharp edge
  const d1 = Math.hypot(m[0] - p1[0], m[1] - p1[1]), d2 = Math.hypot(p2[0] - m[0], p2[1] - m[1]), q1 = [m[0] + (p1[0] - m[0]) * R / d1, m[1] + (p1[1] - m[1]) * R / d1], q2 = [m[0] + (p2[0] - m[0]) * R / d2, m[1] + (p2[1] - m[1]) * R / d2];
  for (let k = 0; k <= 30; k++) raw.push([lerp(p1[0], q1[0], k / 30), lerp(p1[1], q1[1], k / 30)]);
  for (let k = 1; k <= 10; k++) { const u = k / 10; raw.push([0, 1].map(d => (1 - u) ** 2 * q1[d] + 2 * u * (1 - u) * m[d] + u * u * q2[d])); }
  for (let k = 1; k <= 40; k++) raw.push([lerp(q2[0], p2[0], k / 40), lerp(q2[1], p2[1], k / 40)]); }
  const L = [0]; for (let k = 1; k < raw.length; k++) L.push(L[k - 1] + Math.hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1])); const LL = L[L.length - 1];
  for (let j = 0; j < SPS; j++) { const l = j / SPS * LL; let k = 1; while (L[k] < l) k++; const f = (l - L[k - 1]) / (L[k] - L[k - 1] || 1); PATH.push([lerp(raw[k - 1][0], raw[k][0], f), lerp(raw[k - 1][1], raw[k][1], f)]); } }
PATH.push(LP[N - 1]);
// the camera rides a softened copy of the chart (no snap at the corners); exact at every station
const CPATH = PATH.map((p, k) => { const w = Math.min(12, k % SPS, SPS - (k % SPS)); if (!w || k === PATH.length - 1) return p; let x = 0, y = 0, n = 0; for (let j = -w; j <= w; j++) { const q = PATH[clamp(k + j, 0, PATH.length - 1)]; x += q[0]; y += q[1]; n++; } return [x / n, y / n]; });
const camPathAt = s => { const f = clamp(s, 0, N - 1) * SPS, i = Math.min(CPATH.length - 2, Math.floor(f)), k = f - i; return [lerp(CPATH[i][0], CPATH[i + 1][0], k), lerp(CPATH[i][1], CPATH[i + 1][1], k)]; };
const pathAt = s => { const f = clamp(s, 0, N - 1) * SPS, i = Math.min(PATH.length - 2, Math.floor(f)), k = f - i; return [lerp(PATH[i][0], PATH[i + 1][0], k), lerp(PATH[i][1], PATH[i + 1][1], k)]; };

// ——— camera ———
const YS = ST.map(s => s.y), YB = Math.max(...YS), YT = Math.min(...YS), GX0 = Math.min(...ST.map(s => s.x)), GX1 = Math.max(...ST.map(s => s.x)), GYT = YT + LY, GYB = YB + LY + 1600,
  ZEND = Math.min(860 / (GX1 - GX0 + 1400), 800 / (GYB - GYT + 600)), MSY = 1, MC = [(GX0 + GX1) / 2 - 10 / ZEND, (GYT + GYB) / 2 + 30 / ZEND];
let MAPU = 0;
function mp(x, y, u = MAPU) { return [x, y]; const th = 0, sy = 1 - (1 - MSY) * u, dx = x - MC[0], dy = (y - MC[1]) * sy; return [MC[0] + dx * cos(th) - dy * sin(th), MC[1] + dx * sin(th) + dy * cos(th)]; }
function stIndex(t) { let i = 0; for (let k = 1; k < N; k++) if (t >= ST[k].T - PRE) i = k; return i; }
function camAt(t) {
  const i = stIndex(t), wS = ST[i].T - PRE, wE = ST[i].T + POST, nS = i < N - 1 ? ST[i + 1].T - PRE : T12;
  let s = i, Z = 1, roll = 0;
  const hold = u => 1 + .05 * eSine(u);
  if (i > 0 && t < wE) { const u = seg(t, wS, wE); s = i - 1 + eInOut(u); Z = lerp(1.05, 1, eInOut(u)) * (1 - .56 * sin(PI * u) ** 1.2);
    const a = camPathAt(s - .06), b = camPathAt(s + .06), dx = (b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); roll = .11 * dx * sin(PI * u) ** .7; }
  else if (i === 0) { const u = seg(t, 0, 1.4); Z = lerp(.32, 1, eInOut(u)) * hold(seg(t, 1.4, nS)); roll = .07 * (1 - eInOut(u)); }
  else Z = hold(seg(t, wE, nS));
  Z *= 1.08; let [x, y] = camPathAt(s); y -= LY; x += 10 * sin(t * .6); y += 8 * sin(t * .45 + 1);
  let mapu = 0;
  if (t > T12) { const u = eInOut(seg(t, T12 + .1, T12 + 3.2)); mapu = eInOut(seg(t, T12 + .3, T12 + 3.0)); Z = Math.exp(lerp(Math.log(Z), Math.log(ZEND), u)); x = lerp(x, MC[0], u); y = lerp(y, MC[1], u); roll = lerp(roll, 0, u); }
  return { x, y, Z, roll, s, i, mapu };
}
// line head: always a little ahead of the camera, drawing the road it travels on
function lineAt(t) {
  const i = stIndex(t), wS = ST[i].T - PRE, wE = ST[i].T + POST, H = 0;
  if (t > T12) return N - 1;
  if (i > 0 && t < wE) return lerp(i - 1 + H, i, eInOut(seg(t, wS - .2, wE - .3)));
  const a = i === 0 ? T('grow') - .2 : ST[i].T + .6; return i === N - 1 ? i : i + H * eOut(seg(t, a, a + 1.2));
}

// ——— seeded random ———
const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(23);

// ——— drawing toolkit ———
const fillRR = (x, y, w, h, r, col) => { c.fillStyle = col; rr(c, x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); c.fill(); };
function disc(x, y, r, col, a = 1) { if (r <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
function ring(x, y, r, col, w, a = 1) { if (a <= 0 || r <= 0 || w <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); }
function arcDraw(x, y, r, col, w, u, a = 1, a0 = -PI / 2) { if (u <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a0, a0 + u * PI * 2); c.stroke(); c.restore(); }
function poly(pts, u = 1) { let L = 0; const sl = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); sl.push(d); L += d; }
  let left = L * clamp(u); c.beginPath(); c.moveTo(...pts[0]); let end = pts[0];
  for (let i = 1; i < pts.length && left > 0; i++) { const d = sl[i - 1] || 1e-6, k = Math.min(1, left / d); end = [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; c.lineTo(...end); left -= d; } return end; }
function stroke(pts, col, w, u = 1, a = 1, dash) { if (u <= 0 || a <= 0 || w <= 0) return null; c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); const e = poly(pts, u); c.stroke(); c.restore(); return e; }
function glowLine(pts, u, w = 10, a = 1) { if (u <= 0) return null; stroke(pts, `rgba(${TQ},.14)`, w * 4.2, u, a); stroke(pts, `rgba(${TQ},.3)`, w * 2, u, a); stroke(pts, TQ, w, u, a); return stroke(pts, 'rgba(255,255,255,.55)', w * .3, u, a); }
const quad = (a, b, cx, cy, n = 24) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * cx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * cy + u * u * b[1]]; });
function check(x, y, s, col, u = 1, w = 10) { stroke([[x - .5 * s, y], [x - .12 * s, y + .38 * s], [x + .55 * s, y - .4 * s]], col, w, u); }
function glow(x, y, r, a = .35, col = TQ) { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.45, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function softShadow(x, y, rx, ry, a = .45) { if (a <= 0 || rx <= 0) return; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,2,14,${a})`); g.addColorStop(1, 'rgba(0,2,14,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }
const MAT = { navy: ['#2b51b0', '#081d5c', '#01082a', 'rgba(150,215,255,.6)'], turq: ['#8ff7ee', '#14a89c', '#07645d', 'rgba(255,255,255,.8)'], white: ['#ffffff', '#c9d4ea', '#7e8db0', 'rgba(255,255,255,1)'], dim: ['#46516f', '#1f2744', '#0c1228', 'rgba(255,255,255,.2)'], deep: ['#15306f', '#040f3a', '#000519', 'rgba(120,190,255,.35)'] };
const PAL = { navy: { fg: WHITE, acc: TURQ, bg: '#0c2466' }, turq: { fg: WHITE, acc: NAVY, bg: '#22b9ad' }, white: { fg: NAVY, acc: TURQ, bg: '#ffffff' }, dim: { fg: '#8893b0', acc: '#8893b0', bg: '#27304d' }, deep: { fg: WHITE, acc: TURQ, bg: '#071645' } };
function gbox(x, y, w, h, r, m = 'navy', dp = .06, sh = .5) { if (w < 1 || h < 1) return; const [t0, b0, ex, rim] = MAT[m], d = Math.min(w, h) * dp; r = Math.min(r, w / 2, h / 2);
  if (sh > 0) softShadow(x, y + h / 2 + d + h * .03, w * .6, Math.max(12, h * .1), sh);
  fillRR(x - w / 2, y - h / 2 + d, w, h, r, ex);
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, t0); g.addColorStop(1, b0); c.fillStyle = g; rr(c, x - w / 2, y - h / 2, w, h, r); c.fill();
  c.save(); rr(c, x - w / 2, y - h / 2, w, h, r); c.clip(); const s = c.createLinearGradient(x - w / 2, y - h / 2, x + w * .15, y + h * .2); s.addColorStop(0, 'rgba(255,255,255,.3)'); s.addColorStop(.55, 'rgba(255,255,255,.05)'); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; c.fillRect(x - w / 2, y - h / 2, w, h); c.restore();
  const rg = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); rg.addColorStop(0, rim); rg.addColorStop(.3, 'rgba(255,255,255,0)'); c.strokeStyle = rg; c.lineWidth = Math.max(1.5, Math.min(w, h) * .014); rr(c, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, r); c.stroke(); }
function sphere(x, y, r, m = 'turq', sh = .35) { if (r <= 0) return; const [t0, b0, ex] = MAT[m]; if (sh > 0) softShadow(x, y + r * 1.05, r * .85, r * .2, sh);
  const g = c.createRadialGradient(x - r * .35, y - r * .42, r * .05, x, y, r * 1.02); g.addColorStop(0, m === 'white' ? '#ffffff' : t0); g.addColorStop(.55, b0); g.addColorStop(1, ex); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  const s = c.createRadialGradient(x - r * .4, y - r * .5, 0, x - r * .4, y - r * .5, r * .5); s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function logoImg(x, y, w, im = LOGO_W, a = 1) { if (w <= 1 || a <= 0) return; const h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha *= a; c.drawImage(im, x - w / 2, y - h / 2, w, h); c.restore(); }
// icon tile: glossy rounded square with a glyph name, 'logo', or a painter fn(s, palette)
function tile(x, y, s, m, icon, a = 1, rot = 0, p = 1) { if (s <= 1 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  if (icon === 'logo') sphere(0, 0, s * .5, m, .45); else gbox(0, 0, s, s, s * .26, m, .07, .45); if (typeof icon === 'function') icon(s, PAL[m]); else if (icon === 'logo') logoImg(0, -s * .01, s * .56, m === 'white' ? LOGO_N : LOGO_W); else if (icon) glyph(c, icon, 0, -s * .02, s * .3, PAL[m], p); c.restore(); }
function brandLogo(x, y, s, k, a = 1, rot = 0) { const im = BRAND[k]; if (!im || s <= 1 || a <= 0) return; const w = k === 'yt' ? s * 1.18 : s, h = w * im.height / im.width;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,8,.5)'; c.shadowBlur = s * .22 * K; c.shadowOffsetY = s * .09 * K; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
function txt(s, x, y, size, col, font = 'MBlack', align = 'center', a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = `${font === 'MBlack' ? 900 : 700} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
// person: feet at (x,y), s ≈ body height unit
function person(x, y, s, m = 'white', mood = 0, a = 1, look = 0, opt = {}) { if (a <= 0 || s <= 1) return; c.save(); c.globalAlpha *= a;
  const [t0, b0] = MAT[m]; softShadow(x, y + s * .04, s * .5, s * .09, .45);
  const by = y + (opt.hop || 0);
  const g = c.createLinearGradient(x - s * .35, 0, x + s * .35, 0); g.addColorStop(0, t0); g.addColorStop(1, b0); c.fillStyle = g; rr(c, x - s * .34, by - s * .84, s * .68, s * .84, s * .3); c.fill();
  const hx = x + (opt.tilt || 0) * s * .06, hy = by - s * 1.16; sphere(hx, hy, s * .31, m, 0);
  const fc = m === 'dim' ? '#0b1330' : NAVY; const ex_ = look * s * .07;
  disc(hx - s * .1 + ex_, hy - s * .02, s * .045, fc); disc(hx + s * .1 + ex_, hy - s * .02, s * .045, fc);
  c.strokeStyle = fc; c.lineWidth = s * .04; c.lineCap = 'round'; c.beginPath();
  if (mood > 0) c.arc(hx + ex_, hy + s * .05, s * .11, .15 * PI, .85 * PI); else if (mood < 0) c.arc(hx + ex_, hy + s * .2, s * .09, 1.2 * PI, 1.8 * PI); else { c.moveTo(hx - s * .06 + ex_, hy + s * .12); c.lineTo(hx + s * .06 + ex_, hy + s * .12); } c.stroke();
  if (opt.phone) { const u = opt.phone; gbox(x + s * .3, by - s * .5, s * .22, s * .38, s * .05, 'deep', .04, 0); glow(x + s * .3, by - s * .52, s * .45 * u, .5 * u); fillRR(x + s * .22, by - s * .65, s * .16, s * .28, s * .03, `rgba(${TQ},${.9 * u})`); }
  c.restore(); }
function bubble(x, y, r, label, a = 1, m = 'white') { if (a <= 0 || r <= 1) return; c.save(); c.globalAlpha *= a; c.fillStyle = MAT[m][1]; c.beginPath(); c.moveTo(x - r * .3, y + r * .7); c.lineTo(x - r * .55, y + r * 1.25); c.lineTo(x + r * .15, y + r * .85); c.fill(); sphere(x, y, r, m, 0); txt(label, x, y + r * .06, r * 1.15, m === 'white' ? NAVY : WHITE); c.restore(); }
// picture: asset slot or a placeholder scene (turquoise sky, navy hills, sun)
function picture(x, y, w, h, slot, r = 12) { c.save(); rr(c, x, y, w, h, r); c.clip(); const im = slot && ASSET[slot];
  if (im) { const k = Math.max(w / im.width, h / im.height); c.drawImage(im, x + w / 2 - im.width * k / 2, y + h / 2 - im.height * k / 2, im.width * k, im.height * k); }
  else { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5fe6da'); g.addColorStop(1, '#d9fbf7'); c.fillStyle = g; c.fillRect(x, y, w, h);
    disc(x + w * .72, y + h * .3, h * .13, '#ffffff'); c.fillStyle = '#0a2466'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * .3, y + h * .5); c.lineTo(x + w * .55, y + h * .8); c.lineTo(x + w * .75, y + h * .58); c.lineTo(x + w, y + h * .9); c.lineTo(x + w, y + h); c.fill();
    c.fillStyle = NAVY; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * .78); c.lineTo(x + w * .22, y + h * .62); c.lineTo(x + w * .5, y + h); c.fill(); }
  c.restore(); }
function postCard(x, y, w, rot = 0, slot = 'post1', a = 1, opt = {}) { if (w <= 2 || a <= 0) return; const h = w * 1.24; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  gbox(0, 0, w, h, w * .1, opt.m || 'white', .045, .4); const px = -w * .4, py = -h * .42, pw = w * .8, ph = w * .72;
  if (opt.empty) { c.save(); c.strokeStyle = 'rgba(0,17,63,.28)'; c.lineWidth = w * .02; c.setLineDash([w * .06, w * .05]); rr(c, px, py, pw, ph, w * .06); c.stroke(); c.restore(); }
  else picture(px, py, pw, ph, slot, w * .06);
  if (opt.play) { disc(0, py + ph / 2, w * .13, 'rgba(0,17,63,.55)'); c.fillStyle = WHITE; c.beginPath(); c.moveTo(-w * .04, py + ph / 2 - w * .065); c.lineTo(w * .07, py + ph / 2); c.lineTo(-w * .04, py + ph / 2 + w * .065); c.fill(); }
  fillRR(px, py + ph + w * .08, w * .5, w * .07, w * .035, opt.dim ? '#aab4cc' : NAVY); fillRR(px, py + ph + w * .2, w * .32, w * .06, w * .03, '#aab4cc');
  if (opt.star) { c.fillStyle = TURQ; starPath(c, w * .32, py + ph + w * .16, w * .1); c.fill(); }
  c.restore(); }
function phone(x, y, w, screen, a = 1, rot = 0) { if (w <= 2 || a <= 0) return; const h = w * 2; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  gbox(0, 0, w, h, w * .17, 'deep', .05, .5); const sw = w * .88, sh = h - w * .12; fillRR(-sw / 2, -sh / 2, sw, sh, w * .12, '#eef2fb');
  c.save(); rr(c, -sw / 2, -sh / 2, sw, sh, w * .12); c.clip(); screen && screen(sw, sh); c.restore(); fillRR(-w * .16, -sh / 2 + w * .04, w * .32, w * .06, w * .03, '#071645'); c.restore(); }
function laptop(x, y, w, screen, a = 1) { if (w <= 2 || a <= 0) return; const h = w * .64; c.save(); c.globalAlpha *= a; c.translate(x, y);
  softShadow(0, h / 2 + w * .09, w * .62, w * .05, .55);
  const g = c.createLinearGradient(0, h / 2, 0, h / 2 + w * .07); g.addColorStop(0, '#e9eef9'); g.addColorStop(1, '#8e9cbc'); c.fillStyle = g; c.beginPath(); c.moveTo(-w * .5, h / 2); c.lineTo(w * .5, h / 2); c.lineTo(w * .58, h / 2 + w * .06); c.quadraticCurveTo(w * .58, h / 2 + w * .075, w * .55, h / 2 + w * .075); c.lineTo(-w * .55, h / 2 + w * .075); c.quadraticCurveTo(-w * .58, h / 2 + w * .075, -w * .58, h / 2 + w * .06); c.closePath(); c.fill();
  gbox(0, 0, w, h, w * .04, 'deep', .02, 0); const sw = w * .93, sh = h * .88; fillRR(-sw / 2, -sh / 2, sw, sh, w * .015, '#eef2fb'); c.save(); c.beginPath(); c.rect(-sw / 2, -sh / 2, sw, sh); c.clip(); screen && screen(sw, sh); c.restore(); c.restore(); }
function calendarCard(x, y, w, h, cols, rows, cell, a = 1, rot = 0) { if (w <= 2 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  gbox(0, 0, w, h, w * .07, 'white', .04, .45); const hb = h * .2; c.save(); rr(c, -w / 2, -h / 2, w, h, w * .07); c.clip(); const g = c.createLinearGradient(0, -h / 2, 0, -h / 2 + hb); g.addColorStop(0, '#7ff2e7'); g.addColorStop(1, '#16ad9f'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, hb); c.restore();
  [-.25, .25].forEach(k => { fillRR(w * k - w * .02, -h / 2 - h * .05, w * .04, h * .11, w * .02, NAVY); });
  const gx = -w / 2 + w * .07, gy = -h / 2 + hb + h * .06, cw = (w * .86) / cols, ch = (h - hb - h * .12) / rows;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const cx = gx + cw * (k + .5), cy = gy + ch * (r + .5); fillRR(cx - cw * .42, cy - ch * .42, cw * .84, ch * .84, cw * .16, '#e2e8f4'); cell && cell(r * cols + k, cx, cy, cw * .84, ch * .84); }
  c.restore(); }
function clockG(x, y, r, ang, a = 1) { if (r <= 1 || a <= 0) return; c.save(); c.globalAlpha *= a; softShadow(x, y + r * 1.08, r * .9, r * .18, .5);
  sphere(x, y + r * .06, r, 'deep', 0); const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfd9ee'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .84, 0, 7); c.fill();
  for (let k = 0; k < 12; k++) { const q = k / 12 * PI * 2; const r0 = k % 3 ? r * .7 : r * .64; stroke([[x + cos(q) * r0, y + sin(q) * r0], [x + cos(q) * r * .76, y + sin(q) * r * .76]], k % 3 ? '#9aa7c4' : NAVY, r * (k % 3 ? .025 : .04)); }
  stroke([[x, y], [x + cos(ang / 12 - PI / 2) * r * .4, y + sin(ang / 12 - PI / 2) * r * .4]], NAVY, r * .07); stroke([[x, y], [x + cos(ang - PI / 2) * r * .62, y + sin(ang - PI / 2) * r * .62]], TURQ, r * .05); disc(x, y, r * .07, NAVY); c.restore(); }
function targetG(x, y, r, a = 1) { if (r <= 1 || a <= 0) return; c.save(); c.globalAlpha *= a; softShadow(x, y + r * 1.05, r * .9, r * .16, .45);
  sphere(x, y, r, 'white', 0); sphere(x, y, r * .72, 'navy', 0); sphere(x, y, r * .48, 'white', 0); sphere(x, y, r * .25, 'turq', 0); c.restore(); }
function crosshair(x, y, r, a = 1, rot = 0) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); glow(0, 0, r * 1.6, .25);
  ring(0, 0, r, TURQ, r * .09); for (let k = 0; k < 4; k++) { c.rotate(PI / 2); stroke([[0, -r * 1.35], [0, -r * .72]], TURQ, r * .09); } disc(0, 0, r * .09, TURQ); c.restore(); }
function stamp(x, y, r, a = 1, u = 1) { if (a <= 0 || r <= 1) return; c.save(); c.globalAlpha *= a; glow(x, y, r * 2.2, .35); sphere(x, y, r, 'turq', .5); check(x + r * .02, y + r * .02, r * .95, WHITE, u, r * .2); c.restore(); }
function magnifier(x, y, r, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(-.75); gbox(0, r * 1.55, r * .36, r * 1.1, r * .18, 'navy', .05, 0); c.restore(); c.save(); c.globalAlpha *= a;
  c.fillStyle = 'rgba(200,250,246,.22)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); ring(x, y, r, '#0a2466', r * .26); ring(x, y, r, TURQ, r * .14); c.beginPath(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * .07; c.lineCap = 'round'; c.arc(x, y, r * .72, PI * 1.1, PI * 1.45); c.stroke(); c.restore(); }
function upChip(x, y, w, icon, u, a = 1) { if (a <= 0 || u <= 0) return; const h = w * .38; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(u, u); gbox(0, 0, w, h, h / 2, 'navy', .06, .4);
  icon(-w * .25, 0, h * .3); c.fillStyle = TURQ; c.beginPath(); c.moveTo(w * .25, -h * .32); c.lineTo(w * .37, -h * .04); c.lineTo(w * .13, -h * .04); c.fill(); fillRR(w * .21, -h * .06, w * .08, h * .36, w * .02, TURQ);
  fillRR(-w * .06, -h * .05, w * .14 * seg(u, .5, 1), h * .1, h * .05, `rgba(${TQ},.8)`); c.restore(); }
const eyeI = (x, y, s) => { c.save(); c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - s * 1.2, y); c.quadraticCurveTo(x, y - s * 1.2, x + s * 1.2, y); c.quadraticCurveTo(x, y + s * 1.2, x - s * 1.2, y); c.fill(); disc(x, y, s * .45, NAVY); disc(x, y, s * .2, TURQ); c.restore(); };
const personI = (x, y, s) => { disc(x - s * .2, y - s * .35, s * .38, WHITE); c.fillStyle = WHITE; c.beginPath(); c.ellipse(x - s * .2, y + s * .75, s * .7, s * .62, 0, PI, 0); c.fill(); fillRR(x + s * .55, y - s * .12, s * .6, s * .2, s * .1, TURQ); fillRR(x + s * .75, y - s * .32, s * .2, s * .6, s * .1, TURQ); };
function shield(x, y, s, m = 'turq', a = 1) { if (a <= 0 || s <= 1) return; c.save(); c.globalAlpha *= a; c.translate(x, y); const path = () => { c.beginPath(); c.moveTo(0, -s); c.lineTo(s * .82, -s * .68); c.quadraticCurveTo(s * .85, s * .45, 0, s); c.quadraticCurveTo(-s * .85, s * .45, -s * .82, -s * .68); c.closePath(); };
  softShadow(0, s * 1.1, s * .7, s * .14, .4); c.save(); c.translate(0, s * .08); c.fillStyle = MAT[m][2]; path(); c.fill(); c.restore(); const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, MAT[m][0]); g.addColorStop(1, MAT[m][1]); c.fillStyle = g; path(); c.fill(); check(0, 0, s * .8, WHITE, 1, s * .16); c.restore(); }
function heartG(x, y, s, m = 'turq', a = 1) { if (a <= 0 || s <= 1) return; c.save(); c.globalAlpha *= a; c.translate(x, y); const p = () => { c.beginPath(); c.moveTo(0, s * .85); c.bezierCurveTo(-s * 1.3, 0, -s * .75, -s, 0, -s * .38); c.bezierCurveTo(s * .75, -s, s * 1.3, 0, 0, s * .85); };
  softShadow(0, s * 1.05, s * .8, s * .14, .4); c.save(); c.translate(0, s * .08); c.fillStyle = MAT[m][2]; p(); c.fill(); c.restore(); const g = c.createRadialGradient(-s * .4, -s * .4, s * .05, 0, 0, s * 1.1); g.addColorStop(0, MAT[m][0]); g.addColorStop(1, MAT[m][1]); c.fillStyle = g; p(); c.fill(); c.restore(); }
function eyeG(x, y, s, a = 1) { if (a <= 0 || s <= 1) return; c.save(); c.globalAlpha *= a; softShadow(x, y + s * .8, s, s * .14, .4); c.fillStyle = '#c9d4ea'; c.beginPath(); c.moveTo(x - s * 1.3, y + s * .06); c.quadraticCurveTo(x, y - s * 1.2, x + s * 1.3, y + s * .06); c.quadraticCurveTo(x, y + s * 1.3, x - s * 1.3, y + s * .06); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - s * 1.3, y); c.quadraticCurveTo(x, y - s * 1.25, x + s * 1.3, y); c.quadraticCurveTo(x, y + s * 1.2, x - s * 1.3, y); c.fill(); sphere(x, y, s * .52, 'turq', 0); disc(x, y, s * .22, NAVY); disc(x - s * .14, y - s * .16, s * .09, '#ffffff'); c.restore(); }
// platform marks (white on the tile), s = tile size
const PLAT = {
  fb: s => { c.save(); c.fillStyle = WHITE; c.font = `900 ${s * .62}px MBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('f', s * .02, s * .04); c.restore(); },
  ig: s => { c.save(); c.strokeStyle = WHITE; c.lineWidth = s * .07; rr(c, -s * .27, -s * .27, s * .54, s * .54, s * .15); c.stroke(); c.beginPath(); c.arc(0, 0, s * .12, 0, 7); c.stroke(); c.restore(); disc(s * .15, -s * .15, s * .035, WHITE); },
  tt: s => { c.save(); c.strokeStyle = WHITE; c.lineWidth = s * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * .04, -s * .28); c.lineTo(s * .04, s * .14); c.stroke(); c.beginPath(); c.arc(-s * .07, s * .14, s * .11, 0, 7); c.stroke(); c.beginPath(); c.moveTo(s * .04, -s * .28); c.quadraticCurveTo(s * .1, -s * .12, s * .24, -s * .1); c.stroke(); c.restore(); },
  yt: s => { fillRR(-s * .3, -s * .2, s * .6, s * .4, s * .12, WHITE); c.fillStyle = NAVY; c.beginPath(); c.moveTo(-s * .07, -s * .1); c.lineTo(s * .12, 0); c.lineTo(-s * .07, s * .1); c.fill(); },
};
// shop facade: u = 0 plain grey .. 1 branded; style 'you' (turquoise) | 'comp' (white/navy competitor)
function shop(x, y, s, u = 1, style = 'you', a = 1) { if (a <= 0 || s <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const W2 = 440; softShadow(0, 360, 300, 30, .55);
  const body = (m, al) => { if (al <= 0) return; c.save(); c.globalAlpha *= al; gbox(0, 200, W2, 300, 26, m, .05, 0); c.restore(); };
  body('dim', 1); body(style === 'comp' ? 'white' : 'navy', u);
  const win = u > .5 ? (style === 'comp' ? '#0a2466' : '#bff7f1') : '#2e3856'; fillRR(-180, 110, 170, 120, 14, win); fillRR(40, 110, 130, 220, 14, win);
  if (u > .3) { c.save(); c.globalAlpha *= seg(u, .3, 1); glow(-95, 170, 160, .35, style === 'comp' ? '255,255,255' : TQ); c.restore(); }
  disc(150, 225, 8, style === 'comp' ? WHITE : NAVY);
  for (let k = 0; k < 6; k++) { const ax = -W2 / 2 - 10 + k * 76.6; const plain = k % 2 ? '#56607e' : '#3a4462'; const br = style === 'comp' ? (k % 2 ? '#ffffff' : '#0a2466') : (k % 2 ? '#ffffff' : TURQ);
    c.fillStyle = plain; c.beginPath(); c.moveTo(ax, 20); c.lineTo(ax + 76.6, 20); c.lineTo(ax + 76.6, 72); c.arc(ax + 38.3, 72, 38.3, 0, PI); c.closePath(); c.fill();
    if (u > 0) { c.save(); c.globalAlpha *= u; c.fillStyle = br; c.fill(); c.restore(); } }
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-W2 / 2 - 10, 20, W2 + 20, 12);
  gbox(0, -40, 300, 80, 20, 'dim', .08, 0); if (u > 0) { c.save(); c.globalAlpha *= u; gbox(0, -40, 300, 80, 20, style === 'comp' ? 'white' : 'turq', .08, 0); c.restore(); }
  if (style === 'comp') fillRR(-90, -50, 180, 20, 10, u > .5 ? NAVY : '#7883a1'); else { c.fillStyle = u > .5 ? WHITE : '#7883a1'; starPath(c, -95, -40, 24); c.fill(); fillRR(-55, -50, 150, 20, 10, u > .5 ? WHITE : '#7883a1'); }
  c.restore(); }

// ——— stations (local coords: station centre 0,0; content within ±420; the roadmap line runs at y = +520) ———
const S = [];
S[0] = t => {
  const tE = T('everything'), tG = T('grow'), sc = spring(t, .25, .9);
  glow(0, -20, 620, .3 * sc);
  const ic = ['camera', 'video', 'palette', 'phone', 'megaphone'], ms = ['white', 'turq', 'white', 'turq', 'white'];
  const items = ic.map((n, k) => { const p = spring(t, tE - .1 + k * .07, .8), q = k / 5 * PI * 2 + t * .45 - 1.9, z = sin(q); return { n, m: ms[k], p, x: cos(q) * 370 * p, y: z * 150 * p - 10, z }; });
  const draw = it => tile(it.x, it.y, 128 * it.p * (.78 + .22 * (it.z + 1) / 2), it.m, it.n, clamp(it.p * 2) * (.6 + .4 * (it.z + 1) / 2));
  items.filter(i => i.z < 0).forEach(draw);
  const lp = sc * (1 + .04 * spring(t, tG - .05, .5) * (1 - seg(t, tG + .5, tG + 1)));
  c.save(); c.translate(0, -10); c.scale(lp, lp); sphere(0, 0, 160, 'navy', .55); logoImg(0, 0, 180); c.restore();
  items.filter(i => i.z >= 0).forEach(draw);
  const g = eOut(seg(t, tG - .1, tG + .6)); if (g > 0) { const pts = [[-160, 330], [-40, 280], [40, 300], [200, 190]]; const e = glowLine(pts, g, 10); if (e) { disc(e[0], e[1], 16 * g, WHITE); glow(e[0], e[1], 70, .5 * g); } }
};
S[1] = t => {
  const t0 = ST[1].T, tS = T('Successful'), tG = T('goals'), tSt = T('structured'), tP = T('planning'), tSg = T('strategy', 11.899), tGr = T('growth');
  const sc = [[-310, -240, -.2], [250, -300, .15], [-330, 130, .12], [310, 90, -.18], [20, -90, .05], [-130, 310, -.1], [190, 300, .2]];
  const wa = 1 - seg(t, tS, tS + .5); const route = quad([-360, 380], [-20, -330], 420, 380, 30).concat(quad([-20, -330], [80, 40], -420, -100, 20).slice(1));
  const e = stroke(route, 'rgba(244,247,255,.55)', 7, eInOut(seg(t, t0 + .5, tS - .5)), wa, [18, 16]);
  sc.forEach(([x, y, r], k) => { const p = spring(t, t0 + .1 + k * .09, .6), f = eInOut(seg(t, tG - .35 + k * .05, tG + .3 + k * .05)); if (f >= 1) return;
    postCard(lerp(x + 8 * sin(t * 1.3 + k), -250, f), lerp(y + 10 * cos(t * 1.1 + k), -250, f), 130 * p * (1 - .8 * f), r * (1 - f) + sin(t + k) * .04, 'post' + (k % 3 + 1), (1 - f) * (.55 + .45 * seg(t, tS, tG)), { dim: true }); });
  if (e) bubble(e[0] + 10, e[1] - 60, 52 * spring(t, tS - .9, .5), '?', wa);
  const tp = spring(t, tG - .55, .7), ts = lerp(1, .8, eInOut(seg(t, tSt - .4, tSt + .3)));
  targetG(-250, -250, 125 * tp * ts, clamp(tp * 2));
  const ar = eOut(seg(t, tG + .25, tG + .55)); if (ar > 0) { const ax = lerp(-40, -235, ar), ay = lerp(-460, -265, ar); stroke([[ax + 110, ay - 110], [ax, ay]], WHITE, 12); c.fillStyle = TURQ; c.beginPath(); c.moveTo(ax + 112, ay - 112); c.lineTo(ax + 150, ay - 100); c.lineTo(ax + 100, ay - 150); c.fill(); if (ar >= 1) ring(-250, -250, 125 * ts + 60 * seg(t, tG + .55, tG + 1.1), TURQ, 6, 1 - seg(t, tG + .55, tG + 1.1)); }
  const bp = spring(t, tSt - .45, .7); if (bp > .01) { c.save(); c.translate(70, 110); c.scale(bp, bp); gbox(0, 0, 540, 420, 34, 'white', .04, .5);
    fillRR(-230, -170, 190, 26, 13, NAVY); fillRR(-230, -130, 120, 18, 9, '#b4bed4');
    [tSt, tP, tSg].forEach((tt, k) => { const y = -50 + k * 90, u = eOut(seg(t, tt - .1, tt + .3)); ring(-200, y, 26, '#c3ccdf', 6); if (u > 0) { disc(-200, y, 30 * eBack(u), TURQ); check(-200, y + 2, 26, WHITE, u, 7); }
      fillRR(-150, y - 18, 260 - k * 40, 20, 10, NAVY); fillRR(-150, y + 10, 150, 14, 7, '#c3ccdf'); fillRR(150, y - 14, 80, 28, 14, u > .5 ? `rgba(${TQ},.35)` : '#e2e8f4'); });
    c.restore(); }
  const g = eOut(seg(t, tGr - .25, tGr + .7)); if (g > 0) { const pts = quad([-330, 360], [380, -140], 120, 380, 30); const e2 = glowLine(pts, g, 14); if (e2) { sphere(e2[0], e2[1], 24, 'white', 0); glow(e2[0], e2[1], 110, .55); } }
};
S[2] = t => {
  const tPh = T('photos'), tV = T('videos'), tC = T('customers'), tN = T('never'), tTwo = T('two'), tSh = T('shooting'), tM = T('month');
  const f1 = tTwo + .35, f2 = tSh + .35, tCr = T('creating'), tRh = T('reach', 23.54), bo = 1 - seg(t, tCr - .25, tCr + .3), cm = eInOut(seg(t, tCr - .2, tCr + .6));   // v12 beat 3: camera + calendar clear, the phone moves centre and its content reaches a crowd
  const fill = k => eOut(seg(t, (k < 2 ? f1 : f2) + .25 + (k % 2) * .12, (k < 2 ? f1 : f2) + .75 + (k % 2) * .12));
  const pp = spring(t, ST[2].T - .2, .8);
  const PX = lerp(40, 0, cm), PY = lerp(-20, -90, cm);
  for (let k = 0; k < 3; k++) { const a = seg(t, tRh - .1 + k * .45, tRh + 1.1 + k * .45); if (a > 0 && a < 1) ring(PX, PY, 180 + 330 * eOut(a), TURQ, 7 * (1 - a), (1 - a) * .8); }
  glow(PX, PY, 380, .35 * cm);
  phone(PX, PY, 270 * pp, (sw, sh) => { fillRR(-sw / 2, -sh / 2, sw, sh * .16, 0, '#dfe6f4'); disc(-sw * .32, -sh * .42, sw * .07, fill(0) > 0 ? TURQ : '#b9c3d8'); fillRR(-sw * .2, -sh * .44, sw * .4, sw * .05, sw * .025, '#b9c3d8');
    for (let k = 0; k < 4; k++) { const cx = (k % 2 ? 1 : -1) * sw * .235, cy = -sh * .2 + Math.floor(k / 2) * sh * .31, cw = sw * .43, ch = sh * .28, u = fill(k);
      fillRR(cx - cw / 2, cy - ch / 2, cw, ch, sw * .05, '#dfe6f4'); c.save(); c.globalAlpha *= 1 - u; c.strokeStyle = '#b9c3d8'; c.lineWidth = sw * .012; c.setLineDash([sw * .03, sw * .025]); rr(c, cx - cw / 2 + 4, cy - ch / 2 + 4, cw - 8, ch - 8, sw * .04); c.stroke(); c.restore();
      if (u > 0) { c.save(); c.globalAlpha *= u; picture(cx - cw / 2, cy - ch / 2, cw, ch, 'post' + (k % 3 + 1), sw * .05); if (k % 2) { disc(cx, cy, sw * .06, 'rgba(0,17,63,.5)'); c.fillStyle = WHITE; c.beginPath(); c.moveTo(cx - sw * .02, cy - sw * .03); c.lineTo(cx + sw * .035, cy); c.lineTo(cx - sw * .02, cy + sw * .03); c.fill(); } c.restore(); } } });
  const na = 1 - seg(t, tTwo - .6, tTwo - .2);
  [[-300, -230, 'camera', tPh], [330, -230, 'video', tV]].forEach(([x, y, ic, tt]) => { const p = spring(t, tt - .15, .5); if (p <= 0 || na <= 0) return; tile(x, y, 120 * p, 'dim', ic, na); stroke([[x - 52, y - 52], [x + 52, y + 52]], WHITE, 10, eOut(seg(t, tt + .15, tt + .45)), na * .9); });
  const lit = eOut(seg(t, f1 + .5, f2 + .9));
  [[-330, 390, 0], [-200, 420, 1], [330, 410, 2]].forEach(([x, y, k]) => { const p = spring(t, tC - .3 + k * .12, .6); if (p <= 0) return; const away = seg(t, tN, tN + .4) * (1 - lit);
    person(x, y + (1 - p) * 40 + 20 * cm, 92, lit > .5 && k === 1 ? 'turq' : lit > .5 ? 'white' : 'dim', lit > .5 ? 1 : 0, clamp(p * 2), lit > .5 ? (x < 0 ? 1 : -1) : (x < 0 ? -1 : 1) * away);
    bubble(x + 40, y - 200, 34 * spring(t, tC + .1 + k * .15, .4), '?', 1 - seg(t, tTwo - .2, tTwo + .2), 'white'); });
  [[-90, 450], [90, 450], [-420, 300], [420, 300], [-300, 500], [300, 500], [-440, 470], [440, 470]].forEach(([x, y], k) => { const u = spring(t, tRh + .1 + k * .12, .5); if (u > 0) person(x, y + (1 - u) * 40, 86, k % 3 === 1 ? 'turq' : 'white', 1, clamp(u * 2), x < 0 ? 1 : -1); });
  const cp = spring(t, tTwo - .45, .7) * bo; if (cp > .01) { c.save(); c.translate(-270, -180); c.scale(cp, cp); c.rotate(-.08 + .03 * sin(t * 1.5));
    gbox(0, 10, 230, 160, 36, 'navy', .08, .5); gbox(-40, -80, 90, 40, 12, 'navy', .1, 0); sphere(20, 14, 58, 'deep', 0); sphere(20, 14, 38, 'turq', 0); disc(80, -40, 10, WHITE); c.restore();
    [f1, f2].forEach(f => { const u = seg(t, f, f + .45); if (u > 0 && u < 1) glow(-250, -170, 260 + 300 * u, .9 * (1 - u), '255,255,255'); }); }
  [0, 1, 2, 3].forEach(k => { const f = k < 2 ? f1 : f2, u = eInOut(seg(t, f + .05 + (k % 2) * .12, f + .6 + (k % 2) * .12)); if (u <= 0 || u >= 1) return; const tx = 40 + (k % 2 ? 1 : -1) * 56, ty = -20 - 100 + Math.floor(k / 2) * 160;
    postCard(lerp(-250, tx, u), lerp(-170, ty, u) - sin(PI * u) * 120, lerp(60, 100, u), (1 - u) * -.4, 'post' + (k % 3 + 1), 1, { play: k % 2 }); });
  const kp = spring(t, tM - .6, .7) * bo; if (kp > .01) { c.save(); c.translate(320, -10); c.scale(kp, kp); calendarCard(0, 0, 210, 200, 4, 3, (i, x, y, w) => { if (i === 5 || i === 10) { const u = eBack(seg(t, tM + (i === 5 ? 0 : .3), tM + .4 + (i === 5 ? 0 : .3))); if (u > 0) { disc(x, y, w * .5 * u, TURQ); if (u > .6) { c.save(); c.translate(x, y); c.scale(.32, .32); glyph(c, 'camera', 0, 0, w * .9, PAL.turq); c.restore(); } } } }); c.restore(); }
};
S[3] = t => {
  const tL = T('looks'), tPe = T('think'), tD = T('design'), tPo = T('posters'), tMe = T('menus'), tPr = T('promotions'), tSp = T('special'), tMo = T('more', 33.745);
  const sp = spring(t, ST[3].T - .2, .8), du = eInOut(seg(t, tD - .25, tD + .6));
  glow(0, 160, 520, .25 * du);
  shop(0, 100 + (1 - sp) * 60, .9 * sp, du, 'you', clamp(sp * 2));
  const pp = spring(t, tL - .3, .7); person(330 - (1 - pp) * 80, 420, 100, 'white', du > .6 ? 1 : 0, clamp(pp * 2), -1, { hop: -14 * sin(PI * seg(t, tD + .4, tD + .8)) });
  eyeG(330, 180, 36 * spring(t, tPe - .2, .5) * (1 - seg(t, tD + .2, tD + .5)));
  const it = [[-300, -250, -.14, tPo, 'poster'], [-105, -320, -.05, tMe, 'menu'], [105, -320, .05, tPr, 'promo'], [305, -250, .14, tSp, 'offer'], [0, -120, 0, tMo, 'more']];
  it.forEach(([x, y, r, tt, kind]) => { const u = eOut(seg(t, tt - .2, tt + .35)), p = spring(t, tt - .2, .7); if (u <= 0) return; const px = lerp(0, x, u), py = lerp(150, y, u) + 6 * sin(t * 1.4 + x);
    c.save(); c.translate(px, py); c.rotate(r * u + .03 * sin(t + x)); c.scale(p, p);
    if (kind === 'poster') postCard(0, 0, 150, 0, 'post2', 1, { star: true });
    else if (kind === 'menu') { gbox(0, 0, 150, 190, 18, 'white', .05, .4); fillRR(-50, -72, 100, 18, 9, NAVY); for (let k = 0; k < 4; k++) { disc(-48, -28 + k * 28, 7, TURQ); fillRR(-32, -34 + k * 28, 70 - (k % 2) * 18, 12, 6, '#9eabc6'); } }
    else if (kind === 'promo') { gbox(0, 0, 150, 190, 18, 'navy', .05, .4); glyph(c, 'megaphone', 0, -20, 44, PAL.navy); fillRR(-45, 50, 90, 16, 8, TURQ); }
    else if (kind === 'offer') { const star = R2 => { c.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2, R = k % 2 ? R2 * .82 : R2; k ? c.lineTo(cos(a) * R, sin(a) * R) : c.moveTo(cos(a) * R, sin(a) * R); } c.closePath(); };
      c.save(); c.translate(0, 8); c.fillStyle = MAT.turq[2]; star(88); c.fill(); c.restore(); const g = c.createLinearGradient(0, -88, 0, 88); g.addColorStop(0, MAT.turq[0]); g.addColorStop(1, MAT.turq[1]); c.fillStyle = g; star(88); c.fill(); txt('%', 0, 4, 80, WHITE); }
    else [-70, 0, 70].forEach((x2, k) => tile(x2, 0, 62 * spring(t, tt + k * .1, .5), ['white', 'turq', 'navy'][k], s => { const col = k === 0 ? NAVY : WHITE; fillRR(-s * .2, -s * .05, s * .4, s * .1, s * .05, col); fillRR(-s * .05, -s * .2, s * .1, s * .4, s * .05, col); }));
    c.restore(); });
};
S[4] = t => {
  const tE = ST[4].T, tO = T('online', 40.978), tF = T('find'), tI = T('interested'), tRe = T('reach', 46.797), tTa = T('targeted');
  const pp = spring(t, tE - .15, .7); glow(0, -260, 360, .3 * pp); postCard(0, -255 + 6 * sin(t * 1.2), 190 * pp, -.03, 'post3', clamp(pp * 2), { star: true });
  const crowd = []; [[5, 110, -320], [4, 230, -255], [5, 350, -320]].forEach(([n, y, x0]) => { for (let k = 0; k < n; k++) crowd.push([x0 + k * (n === 4 ? 170 : 160), y + (k % 2) * 12]); });
  const locks = [[1, tF + .25], [7, tI - .05], [3, tI + .5], [11, tI + 1.05]];
  const lockT = i => { const l = locks.find(q => q[0] === i); return l ? l[1] + .35 : 1e9; };
  crowd.forEach(([x, y], i) => { const p = spring(t, tE + .3 + i * .04, .6); if (p <= 0) return; const on = eOut(seg(t, tO - .3 + (i % 5) * .12, tO + .1 + (i % 5) * .12)); const lk = t >= lockT(i);
    person(x, y + (1 - p) * 40, 74, lk ? 'turq' : on > .5 ? 'white' : 'dim', lk || on > .5 ? 1 : 0, clamp(p * 2) * (on > 0 ? 1 : .75), on > .5 ? 0 : (i % 2 ? -1 : 1), { phone: on });
    if (lk) ring(x, y - 60, 70 + 40 * seg(t, lockT(i), lockT(i) + .5), TURQ, 5, 1 - seg(t, lockT(i), lockT(i) + .5)); });
  if (t > tF - .2 && t < tRe) { let px = 0, py = 120; for (let k = 0; k < locks.length; k++) { const [i, tt] = locks[k], [x, y] = crowd[i], prev = k ? crowd[locks[k - 1][0]] : [0, 200], u = eInOut(seg(t, tt - .3, tt + .05)); if (t >= tt - .3) { px = lerp(prev[0], x, u); py = lerp(prev[1] - 80, y - 80, u); } }
    crosshair(px, py, 60, spring(t, tF - .2, .4) * (1 - seg(t, tRe - .3, tRe)), t * .8); }
  const tMr = T('market'), mu = seg(t, tMr - .2, tF + .1); if (mu > 0 && mu < 1) { const q = eInOut(mu); magnifier(lerp(-330, 330, q), 190 - 70 * sin(PI * q * 2), 88, clamp(mu * 6) * clamp((1 - mu) * 6)); }
  const pl = [['fb', -310, -370, 'navy'], ['ig', -320, -170, 'turq'], ['tt', 320, -370, 'navy'], ['yt', 320, -170, 'turq']];
  pl.forEach(([k, x, y, m], j) => { const p = spring(t, tRe - 1 + j * .16, .7); if (p <= 0) return; const e = clamp(p); brandLogo(lerp(0, x, e), lerp(-255, y, e) + 6 * sin(t * 1.3 + j), 118 * p, k, clamp(p * 2), (x < 0 ? -1 : 1) * .06); });
  locks.forEach(([i], k) => { const [x, y] = crowd[i], u = eOut(seg(t, tTa - .4 + k * .12, tTa + .3 + k * .12)); if (u <= 0) return; const pts = quad([0, -120], [x, y - 120], x * .3, -40, 20); glowLine(pts, u, 5, .9); if (u >= 1) { const d = pts[Math.floor(((t * 1.5 + k * .25) % 1) * 20)]; disc(d[0], d[1], 9, WHITE); } });
};
S[5] = t => {
  const tC = ST[5].T, tGr = T('growth', 52.573), tId = T('ideas'), tSc = T('scheduling'), tPu = T('publishing'), tMa = T('manage'), tVi = T('views'), tFo = T('customers', 60.893);
  const rowU = eInOut(seg(t, tMa - .25, tMa + .5)), rowY = lerp(-20, -330, rowU), rowS = lerp(1, .72, rowU);
  const cu = eInOut(seg(t, tSc - .45, tSc + .25));
  const drops = [0, 2, 4, 7, 9, 11, 14, 16, 18, 20], kp = spring(t, tC - .3, .7);
  if (cu < .7) { c.save(); c.globalAlpha *= 1 - seg(cu, .4, .7); const w = lerp(560, 150, cu), h = lerp(470, 150, cu); c.translate(0, lerp(-20, rowY, cu)); c.scale(kp, kp);
    calendarCard(0, 0, w, h, 7, 3, (i, x, y, cw, ch) => { const k = drops.indexOf(i); if (k < 0) return; const td = tC + .1 + k * .3, u = seg(t, td, td + .35); if (u <= 0) return; const b = eBack(u);
      c.save(); c.translate(x, y - (1 - eOut(u)) * 260); c.scale(b, b); picture(-cw * .4, -ch * .4, cw * .8, ch * .8, 'post' + (k % 3 + 1), cw * .12); c.restore(); }); c.restore();
    }
  const trio = [[-300, 'bulb', tId, 'turq'], [0, 'calendar', tSc, 'white'], [300, 'phone', tPu, 'navy']];
  trio.forEach(([x, ic, tt, m], k) => { const p = k === 1 ? seg(cu, .4, 1) : spring(t, tt - .2, .6); if (p <= 0) return; if (k) stroke([[(trio[k - 1][0] + 85) * rowS, rowY], [(x - 85) * rowS, rowY]], `rgba(${TQ},.7)`, 6, eOut(seg(t, tt - .3, tt + .1)), 1, [4, 14]);
    tile(x * rowS, rowY + 5 * sin(t * 1.5 + k), 150 * rowS * (k === 1 ? 1 : p), m, ic, clamp(p * 2)); if (k === 0) glow(x * rowS, rowY, 200 * rowS, .35 * p * (1 - rowU)); });
  const pl = seg(t, tPu + .15, tPu + 1.1); if (pl > 0 && pl < 1) { c.save(); c.globalAlpha *= 1 - pl; c.translate(300 * rowS + 250 * eOut(pl), rowY - 60 - 240 * eOut(pl)); c.rotate(-.5); c.fillStyle = WHITE; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, -26); c.lineTo(8, 30); c.closePath(); c.fill(); c.fillStyle = TURQ; c.beginPath(); c.moveTo(40, -26); c.lineTo(-4, 8); c.lineTo(8, 30); c.fill(); c.restore(); }
  const pp = spring(t, tMa - .1, .8), uv = eInOut(seg(t, tVi - .3, tVi + .3)); if (pp > .01) { c.save(); c.translate(0, 130 + (1 - pp) * 80 - 110 * uv); c.scale(pp * (1 - .14 * uv), pp * (1 - .14 * uv)); gbox(0, 0, 540, 460, 40, 'white', .04, .5);
    sphere(-180, -150, 56, 'navy', 0); logoImg(-180, -150, 66); fillRR(-100, -176, 170, 24, 12, NAVY); fillRR(-100, -140, 110, 18, 9, '#b4bed4'); gbox(185, -156, 120, 48, 24, 'turq', .06, 0); fillRR(160, -161, 50, 10, 5, WHITE);
    for (let k = 0; k < 6; k++) { const x = -170 + (k % 3) * 170, y = -40 + Math.floor(k / 3) * 135, u = eBack(seg(t, tMa + .2 + k * .1, tMa + .6 + k * .1)); if (u > 0) { c.save(); c.translate(x, y + 55); c.scale(u, u); picture(-75, -60, 150, 120, 'post' + (k % 3 + 1), 14); c.restore(); } }
    c.restore();
    }
  { const tGw = T('growing'), tAt = T('attracting'); const up = eInOut(seg(t, tVi - .3, tVi + .3));   // v12: the account card steps back, three result chips take the stage one by one
    [[-265, tVi, (x, y, s) => eyeI(x, y, s)], [0, tGw, (x, y, s) => { [-.75, .75].forEach(d => { disc(x + d * s, y - s * .3, s * .3, '#9fb0d0'); c.fillStyle = '#9fb0d0'; c.beginPath(); c.ellipse(x + d * s, y + s * .65, s * .5, s * .45, 0, PI, 0); c.fill(); }); disc(x, y - s * .4, s * .38, WHITE); c.fillStyle = WHITE; c.beginPath(); c.ellipse(x, y + s * .75, s * .65, s * .6, 0, PI, 0); c.fill(); }], [265, tAt, (x, y, s) => personI(x, y, s)]]
      .forEach(([x, tt, ic]) => upChip(x, 450 - 120 * up, 225, ic, eBack(seg(t, tt - .15, tt + .35)))); }
};
S[6] = t => {
  const tMo = ST[6].T, tTr = T('track'), tRv = T('review'), tPl = T('plan'), tGo = T('goals', 66.81);
  const lp = spring(t, tMo - .2, .8), sw = eInOut(seg(t, tTr - .35, tTr + .15));
  laptop(0, -60, 620 * lp, (w, h) => {
    c.save(); c.translate(-w * sw, 0);
    fillRR(-w / 2, -h / 2, w, h, 0, '#dfe6f4'); fillRR(-w * .47, -h * .42, w * .45, h * .84, 16, '#c5d0e6'); person(-w * .245, h * .36, h * .4, 'white', 1); fillRR(w * .02, -h * .42, w * .45, h * .84, 16, NAVY); glow(w * .245, 0, h * .5, .4); logoImg(w * .245, 0, w * .26);
    c.restore(); c.save(); c.translate(w * (1 - sw), 0); fillRR(-w / 2, -h / 2, w, h, 0, '#eef2fb');
    fillRR(-w * .45, -h * .42, w * .9, h * .12, 10, '#dfe6f4'); fillRR(-w * .42, -h * .39, w * .18, h * .06, 6, NAVY);
    ring(-w * .25, h * .1, h * .25, '#d2dbea', h * .07); arcDraw(-w * .25, h * .1, h * .25, TURQ, h * .07, .72 * eOut(seg(t, tTr, tTr + 1)));
    [.35, .55, .5, .78].forEach((v, k) => { const bh = h * .55 * v * eOut(seg(t, tRv - .2 + k * .08, tRv + .4 + k * .08)); fillRR(w * .04 + k * w * .1, h * .38 - bh, w * .065, bh, 8, k === 3 ? TURQ : NAVY); });
    c.restore(); }, clamp(lp * 2));
  tile(300, -300, 120 * spring(t, tMo + .1, .6), 'turq', 'calendar');
  const mg = eInOut(seg(t, tRv - .25, tRv + .4)); if (mg > 0) magnifier(lerp(330, 150, mg), lerp(150, -40, mg), 62, clamp(mg * 3) * (1 - seg(t, tPl - .2, tPl + .2)));
  const pu = eOut(seg(t, tPl - .2, tGo)); if (pu > 0) { const pts = [[-250, 320], [-90, 320], [60, 320], [230, 320]]; stroke(pts, `rgba(${TQ},.35)`, 6, 1, 1, [4, 14]); glowLine(pts, pu, 7);
    pts.slice(0, 3).forEach((p, k) => { const a = seg(pu, k / 3 - .02, k / 3 + .05); if (a > 0) { disc(p[0], p[1], 18 * eBack(a), WHITE); disc(p[0], p[1], 9 * a, TURQ); } });
    const gp = spring(t, tGo - .15, .6); if (gp > 0) { c.save(); c.translate(230, 300); c.scale(gp, gp); glow(0, -60, 140, .4); stroke([[0, 0], [0, -130]], WHITE, 9); c.fillStyle = TURQ; c.beginPath(); c.moveTo(0, -130); c.lineTo(90, -102); c.lineTo(0, -74); c.fill(); c.restore(); } }
};
S[7] = t => {
  const tEv = ST[7].T, tDe = T('decision'), tAp = T('approval');
  const yp = spring(t, tEv - .1, .7), hop = -22 * sin(PI * seg(t, tAp + .15, tAp + .55));
  person(270, 380, 150, 'white', t > tAp + .1 ? 1 : 0, clamp(yp * 2), -1, { hop });
  const d = eInOut(seg(t, tDe - .2, tDe + .5));
  [[-.2, 'post1', -40, -20], [.12, 'post3', 30, -40]].forEach(([r, sl, dx, dy], k) => { const p = spring(t, tEv + .1 + k * .1, .6); postCard(lerp(-250 + dx, -140 + dx * .6, d), -70 + dy, 190 * p, r * (1 - d * .5), sl, clamp(p * 2) * .85); });
  const p = spring(t, tEv, .7); c.save(); c.translate(lerp(-230, -20, d), lerp(-40, -20, d)); c.rotate(lerp(-.1, .04, d)); c.scale(p, p);
  gbox(0, 0, 300, 380, 30, 'white', .04, .5); picture(-120, -160, 240, 200, 'post2', 20); fillRR(-120, 70, 160, 24, 12, NAVY); fillRR(-120, 110, 110, 18, 9, '#b4bed4'); logoImg(80, 120, 70, LOGO_N); c.restore();
  const su = seg(t, tAp - .1, tAp + .2); if (su > 0) { const s = lerp(2.4, 1, eOut(su)); stamp(-20, -30, 110 * s, clamp(su * 3), seg(t, tAp + .1, tAp + .45)); if (su >= 1) ring(-20, -30, 120 + 180 * seg(t, tAp + .2, tAp + .8), TURQ, 8, 1 - seg(t, tAp + .2, tAp + .8)); }
};
S[8] = t => {
  const tY = ST[8].T, tWo = T('worrying'), tCo = T('content', 75.211), tAd = T('advertising', 75.72), tSo = T('social', 76.593), tFo = T('focus', 77.902), tBu = T('business', 78.484), tWe = T('well', 79.247), tMk = T('marketing', 80.011);
  const cm = eInOut(seg(t, tWo - .5, tWo + .2)), cp = spring(t, tY - .1, .8);
  clockG(lerp(0, 300, cm), lerp(-40, -300, cm), lerp(230, 90, cm) * cp, t * 2.6 + 1, clamp(cp * 2));
  const bu = spring(t, tBu - .35, .8); shop(60, 120 + (1 - bu) * 40, .7 * bu, 1, 'you', clamp(bu * 2)); glow(60, 250, 400, .22 * bu);
  const op = spring(t, tWo - .45, .7), relax = t > tFo + .2; const ox = lerp(0, -170, eInOut(seg(t, tBu - .4, tBu + .3)));
  person(ox, 430, 135, 'white', relax ? 1 : -1, clamp(op * 2), relax ? 1 : 0, { tilt: relax ? 0 : .6 * sin(t * 7) });
  const bp = spring(t, tFo - .5, .7), bx = -290, by = -290, glowU = seg(t, tWe - .1, tWe + .5);
  if (bp > .01) { glow(bx, by, 280, .45 * glowU + .15); tile(bx, by, 170 * bp * (1 + .06 * sin(PI * glowU)), 'navy', 'logo'); }
  [[tCo, -230, 110, 'post'], [tAd, 0, -60, 'megaphone'], [tSo, 230, 110, 'phone']].forEach(([tt, x, y, ic], k) => { const p = spring(t, tt - .15, .5); if (p <= 0) return; const f = eInOut(seg(t, tFo - .1 + k * .12, tFo + .55 + k * .12));
    const sh = (1 - f) * 7 * sin(t * 31 + k * 2), q = t * 1.6 + k * 2.1, ob = seg(t, tMk - .3, tMk + .3);
    let x2 = lerp(x + ox * .3 + sh, bx, f), y2 = lerp(y + 80, by, f), s = 120 * p * (1 - .35 * f);
    if (ob > 0) { x2 = lerp(x2, bx + cos(q) * 150, eOut(ob)); y2 = lerp(y2, by + sin(q) * 70, eOut(ob)); s = lerp(s, 64, ob); }
    if (f >= 1 && ob <= 0) return; tile(x2, y2, s, k === 1 ? 'turq' : 'white', ic === 'post' ? (S2 => picture(-S2 * .32, -S2 * .32, S2 * .64, S2 * .64, 'post1', S2 * .1)) : ic, 1, sh * .01); });
};
S[9] = t => {
  const tBe = T('better'), tCp = T('competitors'), tCu = T('customers', 85.376), tSe = T('see', 86.831), tRe = T('recognize'), tTr = T('trust'), tTh = T('thats'), tMa = T('matters');
  const yp = spring(t, ST[9].T - .2, .7), win = eInOut(seg(t, tTh - .1, tTh + .7));
  shop(-235, 20, .5 * yp, lerp(.35, 1, win), 'you', clamp(yp * 2)); glow(-235, 100, 380, .35 * win);
  const sp = spring(t, tBe - .2, .6); if (sp > 0) { sphere(-235, -140, 46 * sp, 'turq', .3); c.fillStyle = WHITE; starPath(c, -235, -138, 26 * sp); c.fill(); }
  const cp = spring(t, tCp - .2, .7); shop(235, 20, .5 * cp, 1, 'comp', clamp(cp * 2) * (1 - .45 * seg(t, tMa - .3, tMa + .4)));
  const bd = [[tSe, 'eye', 130], [tRe, 'heart', 235], [tTr, 'shield', 340]];
  bd.forEach(([tt, k, x], j) => { const p = spring(t, tt - .15, .5); if (p <= 0) return; const m = eInOut(seg(t, tTh + j * .12, tTh + .7 + j * .12)); const px = lerp(x, x - 470, m), py = -160 - (j === 1 ? 60 : 0) + 6 * sin(t * 1.6 + j) - sin(PI * m) * 110;
    if (k === 'eye') eyeG(px, py, 38 * p); else if (k === 'heart') heartG(px, py, 40 * p); else shield(px, py, 42 * p); });
  const go = eInOut(seg(t, tSe, tTr + .8)), back = eInOut(seg(t, tMa - .35, tMa + 1));
  for (let k = 0; k < 5; k++) { const p = spring(t, tCu - .3 + k * .1, .6); if (p <= 0) continue; const bx = -120 + k * 60, x = lerp(lerp(bx, 100 + k * 45, go), -330 + k * 45, back), moving = (go > 0 && go < 1) || (back > 0 && back < 1), walk = moving ? Math.abs(sin(t * 9 + k)) * 12 : 0;
    person(x, 420 + (k % 2) * 20 - walk, 80, back > .5 && k % 2 ? 'turq' : 'white', back > .5 ? 1 : 0, clamp(p * 2), back > .3 ? -1 : go > .1 ? 1 : 0); }
};
S[10] = t => {
  const tEv = ST[10].T, tDa = T('day', 97.766), tOp = T('opportunity'), tCm = T('competitors', 100.094);
  // v12: "The more people know your brand, the more opportunities…": a crowd gathers round your shop, opportunities pop up; then the calendar
  const tEd = T('Every', 97.475), tKn = T('know'), tOps = T('opportunities'), fa = 1 - seg(t, tEd - .3, tEd + .2);
  if (fa > 0) { const sh = spring(t, tEv - .15, .7); glow(0, 60, 420, .25 * sh * fa); shop(0, 60, .62 * sh, 1, 'you', clamp(sh * 2) * fa);
    [[-300, 250], [300, 250], [-210, 330], [210, 330], [-380, 120], [380, 120], [-110, 380], [110, 380]].forEach(([x, y], k) => { const u = spring(t, tEv + .35 + k * .22, .5); if (u > 0) person(x, y + (1 - u) * 40, 110, 'white', 1, clamp(u * 2) * fa, x < 0 ? 1 : -1); });
    [[-200, -190, 'star'], [0, -260, 'heart'], [200, -190, 'star']].forEach(([x, y, ic], k) => { const u = eBack(seg(t, tOps - .2 + k * .15, tOps + .35 + k * .15)); if (u > 0) { glow(x, y, 170 * u, .3 * fa); tile(x, y - 30 * u, 110 * u, 'turq', ic, clamp(u) * fa); } }); }
  const cp = spring(t, tEd - .2, .7); const tears = []; let tt = tDa, gap = .55; while (tt < tCm + 1.2) { tears.push(tt); tt += gap; gap = Math.max(.14, gap * .8); }
  const n = tears.filter(x => t >= x).length;
  c.save(); c.translate(-170, -40); c.scale(cp, cp); calendarCard(0, 0, 320, 340, 1, 1, null, 1); txt(String(12 + n), 0, 40, 150, NAVY); c.restore();
  tears.forEach((x, k) => { const u = seg(t, x, x + .7); if (u <= 0 || u >= 1) return; c.save(); c.translate(-170 + 220 * u + (k % 2 ? 40 : -40) * u, -40 + 340 * eIn(u) - 80 * sin(PI * u)); c.rotate((k % 2 ? 1 : -1) * 1.4 * u); c.globalAlpha *= 1 - u; gbox(0, 30, 300, 270, 18, 'white', .02, 0); txt(String(12 + k), 0, 40, 150, '#9aa7c4'); c.restore(); });
  const sp = spring(t, tEd + .2, .7); shop(230, 170, .42 * sp, 1, 'comp', clamp(sp * 2));
  const gs = eBack(seg(t, tOp - .2, tOp + .4)); if (gs > 0) { glow(230, 40, 260 * gs, .35); tile(230, -20, 120 * gs, 'turq', 'star', clamp(gs)); }
};
S[11] = t => {
  const tY = ST[11].T, roles = [[T('photographer'), 'camera'], [T('videographer'), 'video'], [T('designer'), 'palette'], [T('social', 104.596), 'phone'], [T('advertising', 105.942), 'megaphone']];
  const tAll = T('All'), tTo = T('together'), tOne = T('one'), tD = T('dedicated'), tMk = T('brand', 113.182);
  const gather = eInOut(seg(t, tOne - .3, tOne + .5)), k0 = lerp(1, .84, gather);
  const P = [[-300, -200], [300, -200], [380, 170], [0, 380], [-380, 170]];
  const lg = spring(t, tY - .3, .8), pulse = 1 + .05 * sin(PI * seg(t, tD - .1, tD + .5)) + .04 * sin(PI * seg(t, tMk - .1, tMk + .5));
  glow(0, -20, 650, .3 * lg + .2 * seg(t, tOne, tOne + .6));
  arcDraw(0, 20, 380 * k0, `rgba(${TQ},.6)`, 6, eInOut(seg(t, tAll - .2, tTo + .3)), 1, -PI / 2);
  P.forEach(([x, y], k) => { const u = eOut(seg(t, tTo - .3 + k * .06, tTo + .3 + k * .06)); if (u > 0) glowLine([[0, -20], [x * k0, (y - 60) * k0]], u, 5, .8); });
  [tOne, tD].forEach(t0 => { const a = seg(t, t0, t0 + .9); if (a > 0 && a < 1) ring(0, -20, 200 + 500 * eOut(a), TURQ, 10 * (1 - a), 1 - a); });
  c.save(); c.translate(0, -20); c.scale(lg * pulse, lg * pulse); sphere(0, 0, 130, 'navy', .55); logoImg(0, 0, 146); c.restore();
  roles.forEach(([tt, ic], k) => { const p = spring(t, tt - .2, .7); if (p <= 0) return; const [x, y] = P[k], X = x * k0, Y = y * k0 + 60, on = t > tOne - .1;
    person(X, Y + (1 - p) * 40, 98, on ? 'turq' : 'white', 1, clamp(p * 2), x > 0 ? -.6 : x < 0 ? .6 : 0, { hop: -16 * sin(PI * seg(t, tOne + k * .06, tOne + .4 + k * .06)) });
    tile(X + (x >= 0 ? 74 : -74), Y - 170 + 5 * sin(t * 1.6 + k), 84 * p, on ? 'white' : 'turq', ic); });
};
// overview icons for the final pull-back
const SUM = ['logo', 'target', 'camera', 'palette', 'megaphone', 'calendar', 'team', s => check(0, 0, s * .42, TURQ, 1, s * .09), 'clock', 'heart', 'star', 'team'];

// ——— sound cues (film time): node cues.mjs film film/cues.json → mix.py places these effects ———
{ const F = []; const fx = (t, n, g = 1) => F.push([+t.toFixed(3), n, g]);
  // v4 (user 2027-01-01: v3 effects were "veryyy bad and wrong"): few sounds, each one on a visible action. Set: sfx/ (make_sfx.py).
  fx(.05, 'reveal-1', .6);                                                                       // logo appears
  ST.slice(1).forEach((s, k) => { fx(s.T - PRE + .4, k % 2 ? 'travel-2' : 'travel-1', 1); fx(s.T + POST - .12, 'arrive-2', .3); }); // fly along the road, soft landing
  ['structured', 'planning'].forEach(w => fx(T(w) - .02, 'check-1', .8)); fx(T('strategy', 11.899) - .02, 'check-1', .8);   // three ticks
  fx(T('two') + .35, 'shutter-1', .8); fx(T('shooting') + .35, 'shutter-1', .8);                                 // two shoots
  ['posters', 'menus', 'promotions', 'special', 'more'].forEach(w => fx(T(w, w === 'more' ? 29.5 : 0) - .22, 'swoosh-3', .45)); // designs fly out
  fx(T('reach', 46.797) - 1.05, 'swoosh-1', .4);                                                      // platform logos
  fx(T('publishing') + .1, 'swoosh-2', .5);                                                      // paper plane
  fx(T('approval') - .16, 'stamp-2', .9);                                                        // approval stamp
  fx(T('one') - .75, 'reveal-1', .5);                                                        // one team
  fx(T12, 'travel-3', .8);                               // pull back to the map, CTA
  // v7 (user 2027-01-01: "more sound effects on each section, but subtle, low volume and making sense"): quiet, one per visible action
  ['camera', 'video', 'palette', 'phone', 'megaphone'].forEach((_, k) => fx(T('everything') - .1 + k * .07 + .05, 'pop-1', .16));   // icons orbit out
  fx(T('grow') - .05, 'chime-3', .22);                                                           // the logo pulses
  fx(T('Without', 14.282) + .1, 'pop-1', .2); fx(T('never') + .05, 'pop-1', .16);                 // photo / no one sees
  fx(T('find') - .05, 'tick-1', .3); ['interested', 'targeted'].forEach(w => fx(T(w, 38), 'pop-1', .18));  // crosshair locks on
  fx(T('Consistency') - .1, 'flip-1', .25); fx(T('views') + .05, 'chime-3', .18); fx(T('customers', 60.893) + .05, 'chime-3', .18); // calendar, views, followers
  fx(T('Monthly') - .3, 'flip-2', .22); ['track', 'review', 'plan'].forEach(w => fx(T(w, 55) - .05, 'check-2', .35));    // meeting agenda ticks
  fx(T('time') - .1, 'tick-1', .35); fx(T('time') + .35, 'tick-1', .28);                 // clock
  ['content', 'advertising', 'social'].forEach(w => fx(T(w, 66) - .1, 'pop-1', .16));            // worries
  fx(T('see', 86.831) - .1, 'pop-1', .2); fx(T('recognize') - .1, 'pop-1', .2); fx(T('trust') - .1, 'chime-3', .2); // eye, heart, shield
  [0, 2, 4, 6].forEach(k => fx(ST[10].T + .35 + k * .22, 'pop-2', .12)); fx(T('opportunities') - .15, 'chime-2', .2);   // v12 crowd gathers, opportunities
  { let tt = T('day', 97.766), gap = .55, n = 0; while (n < 4) { fx(tt + .02, 'flip-1', .2 - n * .03); tt += gap; gap = Math.max(.14, gap * .72); n++; } } // calendar pages
  ['photographer', 'videographer', 'designer', 'social', 'advertising'].forEach(w => fx(T(w, 88) - .15, 'pop-1', .2));   // team joins
  { const tb = T('Book'); fx(tb - .4, 'swoosh-1', .3); fx(tb + .1, 'pop-1', .2); fx(tb + .7, 'pop-1', .18); fx(tb + .75, 'check-2', .45); }  // meeting, booked day
  KW.forEach((k, n) => { if (n && k.t0 < T12) fx(k.t0 - .06, n % 2 ? 'swoosh-3' : 'swoosh-2', .12); });   // soft air on each headline change
  ST.slice(1).forEach(s => fx(s.T - PRE * .45, 'swoosh-1', .16));                                  // the climb up to each station
  window.CUES.sfx = F.sort((a, b) => a[0] - b[0]); }

// ——— scene ———
function background() {
  c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .5, H * .78); g.addColorStop(0, '#0a2a78'); g.addColorStop(.45, NAVY); g.addColorStop(1, '#000208'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function drawScene(t) {
  const cam = camAt(t); MAPU = cam.mapu; background();
  c.setTransform(K, 0, 0, K, 0, 0); c.translate(540, 1000); c.rotate(cam.roll); c.scale(cam.Z, cam.Z); c.translate(-cam.x, -cam.y);
  if (MAPU > 0) { const x0 = GX0 - 700, x1 = GX1 + 700, yb = GYB, yt = GYT - 900, o = mp(x0, yb), r = mp(x1, yb), tp = mp(x0, yt), w = 3 / cam.Z, ah = 16 / cam.Z, ax = eInOut(seg(t, T12 + 1.6, T12 + 2.8));
    if (ax > 0) { c.save(); c.globalAlpha = .4 * MAPU; c.strokeStyle = WHITE; c.fillStyle = WHITE; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(o[0], lerp(o[1], tp[1], 0)); c.lineTo(o[0], lerp(o[1], tp[1], ax)); c.moveTo(o[0], o[1]); c.lineTo(lerp(o[0], r[0], ax), o[1]); c.stroke();
      const yT = lerp(o[1], tp[1], ax), xR = lerp(o[0], r[0], ax); c.beginPath(); c.moveTo(o[0], yT - ah); c.lineTo(o[0] - ah * .7, yT + ah * .3); c.lineTo(o[0] + ah * .7, yT + ah * .3); c.fill(); c.beginPath(); c.moveTo(xR + ah, o[1]); c.lineTo(xR - ah * .3, o[1] - ah * .7); c.lineTo(xR - ah * .3, o[1] + ah * .7); c.fill(); c.restore(); } }
  if (MAPU > 0) { const fa = MAPU * eOut(seg(t, T12 + 1.2, T12 + 2.6)), by = GYB;
    if (fa > 0) { const pm = PATH.map(p => mp(p[0], p[1])), ty = Math.min(...pm.map(p => p[1])), g = c.createLinearGradient(0, ty, 0, by); g.addColorStop(0, `rgba(${TQ},${.34 * fa})`); g.addColorStop(.6, `rgba(${TQ},${.12 * fa})`); g.addColorStop(1, `rgba(${TQ},0)`);
      c.save(); c.fillStyle = g; c.beginPath(); c.moveTo(pm[0][0], by); pm.forEach(p => c.lineTo(...p)); c.lineTo(pm[pm.length - 1][0], by); c.closePath(); c.fill();
      const vg = c.createLinearGradient(0, ty, 0, by); vg.addColorStop(0, `rgba(${TQ},${.5 * fa})`); vg.addColorStop(1, `rgba(${TQ},0)`); c.strokeStyle = vg; c.lineWidth = 2.5 / cam.Z; c.beginPath();
      CORN.forEach(p => { const q = mp(p[0], p[1]); c.moveTo(q[0], q[1]); c.lineTo(q[0], by); }); c.stroke(); c.restore(); } }
  const vis = i => { const [x, y] = mp(ST[i].x, ST[i].y); return Math.abs(x - cam.x) < 1500 / cam.Z && Math.abs(y - cam.y) < 1900 / cam.Z && (t > ST[i].T - 1.1 || MAPU > 0); };
  // roadmap: faint dashed full route + bright drawn part with a glowing head
  const ls = lineAt(t), pts = PATH.map(p => mp(p[0], p[1])), nk = Math.floor(ls * SPS);
  const lw = Math.max(1 / Math.min(1, Math.max(cam.Z, .35)), .34 / cam.Z);
  c.save(); c.globalAlpha = .22; c.strokeStyle = TURQ; c.lineWidth = 5 * lw; c.setLineDash([10 * lw, 22 * lw]); c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.restore();
  const drawn = pts.slice(0, nk + 1); if (nk < pts.length - 1) { const f = ls * SPS - nk; drawn.push([lerp(pts[nk][0], pts[nk + 1][0], f), lerp(pts[nk][1], pts[nk + 1][1], f)]); }
  if (drawn.length > 1) { glowLine(drawn, 1, 11 * lw); const e = drawn[drawn.length - 1]; if (MAPU < 1) { glow(e[0], e[1], 90 * lw, .7 * (1 - MAPU)); disc(e[0], e[1], 15 * lw, WHITE, 1 - MAPU); } }
  for (let i = 0; i < N; i++) { if (ls < i - .02) continue; const [x, y] = mp(LP[i][0], LP[i][1]); const a = seg(ls, i - .02, i + .04); const b = a * (1 - MAPU); if (b > 0) { ring(x, y, 34 * lw, TURQ, 6 * lw, b); disc(x, y, 14 * lw, WHITE, b); } if (MAPU > 0 && i === N - 1) { glow(x, y, 60 / cam.Z, .5 * MAPU * (.8 + .2 * sin(t * 4))); disc(x, y, 7 / cam.Z, WHITE, MAPU); } }
  for (let i = 0; i < N; i++) { if (!vis(i)) continue; const [x, y] = mp(ST[i].x, ST[i].y); const tt = i < N - 1 ? Math.min(t, ST[i + 1].T + .4) : t;
    const det = seg(cam.Z, .3, .5), lv = i < N - 1 && t < T12 ? 1 - eIn(seg(t, ST[i + 1].T - PRE - .1, ST[i + 1].T - PRE + .45)) : 1; c.save(); c.translate(x, y);
    if (det > 0 && lv > 0) { c.save(); c.globalAlpha *= det * lv; c.translate(0, -(1 - lv) * 160); c.scale(.9 + .1 * lv, .9 + .1 * lv); glow(0, 0, 700, .12); if (i === N - 1) c.scale(.8, .8); S[i](tt); c.restore(); }
    // v9: the final graph has no icons (user 2027-01-01)
    c.restore(); }
}
// ——— screen-space overlays: keywords + end texts (drawn sharp, after the blur) ———
function keywords(t) {
  c.setTransform(K, 0, 0, K, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(0,2,12,.55)'); g.addColorStop(1, 'rgba(0,2,12,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 700);
  c.font = `900 104px MBlack`; KW.forEach(k => { if (k.fs) return; c.font = `900 ${k.size}px MBlack`; const mw = Math.max(...k.lines.map(l => c.measureText(l.replace('*', '')).width)); k.fs = Math.min(k.size, k.size * 880 / mw); });
  for (const k of KW) { const end = k.t1 + k.xd + .1; if (t < k.t0 || t > Math.max(end, k.keepOut.some(x => x) ? k.next.t0 : 0)) continue; const size = k.fs;
    k.lines.forEach((l, j) => { const acc = l.startsWith('*'), s = l.replace('*', ''), y = 330 + j * size * 1.04 - (k.lines.length === 1 ? 0 : 20);
      if (k.keepOut[j]) { if (t >= k.next.t0) return; } const d = j * .05;
      const u = k.keepIn[j] ? 1 : eOut(seg(t, k.t0 + d, k.t0 + d + k.ed)), v = k.keepOut[j] ? 0 : eIn(seg(t, k.t1 + d * .5, k.t1 + d * .5 + k.xd)); if (u <= 0 || v >= 1) return;
      c.save(); c.beginPath(); c.rect(0, y - size * .62, 1080, size * 1.22); c.clip(); txt(s, 540, y + (1 - u) * size * 1.1 - v * size * 1.1, size, acc ? TURQ : WHITE); c.restore(); }); }
}
// CTA: the map steps back and a meeting plays out: two people at a table talking, a calendar with the booked day
function meeting(t, tb) {
  const mu = eInOut(seg(t, tb - .55, tb + .05)); if (mu <= 0) return;
  const g = c.createRadialGradient(540, 1000, 0, 540, 1000, 1300); g.addColorStop(0, `rgba(8,34,104,${.94 * mu})`); g.addColorStop(.5, `rgba(0,17,63,${.96 * mu})`); g.addColorStop(1, `rgba(0,2,8,${.97 * mu})`); c.fillStyle = g; c.fillRect(0, 420, 1080, 1500);
  const pl = spring(t, tb - .35, .7), pr = spring(t, tb - .2, .7), tp = spring(t, tb - .45, .8), cp = spring(t, tb + .05, .75);
  glow(540, 1050, 520, .22 * mu);
  person(360 - (1 - pl) * 120, 1190, 190, 'white', 1, clamp(pl * 2), 1, { hop: -10 * sin(PI * seg(t, tb + 1.2, tb + 1.5)) });
  person(720 + (1 - pr) * 120, 1190, 190, 'turq', 1, clamp(pr * 2), -1, { hop: -10 * sin(PI * seg(t, tb + 1.9, tb + 2.2)) });
  if (tp > .01) { c.save(); c.translate(540, 1150); c.scale(tp, tp); softShadow(0, 110, 330, 30, .5); fillRR(-220, 20, 26, 90, 10, '#0a2466'); fillRR(194, 20, 26, 90, 10, '#0a2466'); gbox(0, 0, 640, 56, 28, 'white', .12, .55);
    gbox(-150, -52, 78, 50, 12, 'turq', .1, .3); gbox(150, -52, 78, 50, 12, 'navy', .1, .3); c.restore(); }
  // speech: the two take turns
  const talk = [[tb + .15, 0], [tb + .75, 1], [tb + 1.35, 0], [tb + 1.95, 1], [tb + 2.55, 0]];
  talk.forEach(([t0, k]) => { const u = spring(t, t0, .45), v = seg(t, t0 + .5, t0 + .7); if (u <= 0 || v >= 1) return; const x = k ? 760 : 320, y = 860, r = 58 * u;
    c.save(); if (!k) { c.translate(2 * x, 0); c.scale(-1, 1); } bubble(x, y, r, '', 1 - v, k ? 'turq' : 'white'); c.restore();
    [-1, 0, 1].forEach(j => disc(x + j * r * .34, y + r * .05, r * .1 * (1 + .25 * sin(t * 12 + j)), k ? WHITE : NAVY, 1 - v)); });
  // the booked day
  if (cp > .01) { c.save(); c.translate(540, 760 + 6 * sin(t * 1.6)); c.scale(cp, cp); c.rotate(-.04); glow(0, 0, 220, .3); const ck = eOut(seg(t, tb + .55, tb + .95));
    calendarCard(0, 0, 230, 210, 4, 3, (n, x, y, w, h) => { if (n !== 6) return; fillRR(x - w / 2, y - h / 2, w, h, w * .2, `rgba(${TQ},${ck})`); if (ck > 0) check(x, y, w * .55, WHITE, ck, w * .12); }, 1); c.restore(); }
}
function endTexts(t) {
  if (t < T12) return; c.setTransform(K, 0, 0, K, 0, 0);
  const line = (s, y, size, col, t0, font = 'MBlack') => { const u = eOut(seg(t, t0, t0 + .6)); if (u <= 0) return; c.save(); c.beginPath(); c.rect(0, y - size * .65, 1080, size * 1.3); c.clip(); txt(s, 540, y + (1 - u) * size * 1.2, size, col, font); c.restore(); };
  line('ONE TEAM.', 250, 118, WHITE, T12 + .5); line('FULL SERVICE MARKETING.', 360, 62, TURQ, T12 + .8);
  const tb = T('Book'); meeting(t, tb);
  const tl = T('limited'), lp = eOut(seg(t, tl - .15, tl + .45)); if (lp > 0) { c.save(); c.globalAlpha = lp; c.translate(0, (1 - lp) * 30); c.font = '700 38px Montserrat'; const w = c.measureText('LIMITED CLIENT AVAILABILITY').width + 110;
    c.strokeStyle = 'rgba(244,247,255,.55)'; c.lineWidth = 3; rr(c, 540 - w / 2, 1440, w, 76, 38); c.stroke(); glow(540 - w / 2 + 40, 1478, 30 + 10 * sin(t * 5), .6); disc(540 - w / 2 + 40, 1478, 10, TURQ); txt('LIMITED CLIENT AVAILABILITY', 540 + 18, 1480, 38, WHITE, 'Montserrat'); c.restore(); }
  const bp = spring(t, tb + .35, .7); if (bp > 0) { const pu = 1 + .035 * sin(Math.max(0, t - tb - .6) * 4); c.save(); c.translate(540, 1620); c.scale(bp * pu, bp * pu); glow(0, 0, 420, .35); gbox(0, 0, 620, 128, 64, 'turq', .07, .5); txt('BOOK A MEETING', 0, 4, 54, NAVY); c.restore(); }
  line('23team.hu', 1760, 50, WHITE, T('meeting') + .3, 'Montserrat');
}
// ——— motion blur: average sub-frames while the camera moves fast ———
const FPS = +(new URLSearchParams(location.search).get('fps') || 30);
function subframes(t) { const sh = .5 / FPS, a = camAt(t - sh / 2), b = camAt(t + sh / 2), Zm = (a.Z + b.Z) / 2;
  const d = Math.hypot(a.x - b.x, a.y - b.y) * Zm + 700 * Math.abs(Math.log(a.Z / b.Z)) + 700 * Math.abs(a.roll - b.roll); return Math.min(16, Math.max(1, Math.ceil(d / 5))); }
window.render = t => {
  const n = subframes(t), sh = .5 / FPS;
  if (n === 1) { c = C0; c.save(); drawScene(t); c.restore(); }
  else for (let j = 0; j < n; j++) { c = O; O.save(); drawScene(t + (j / (n - 1) - .5) * sh); O.restore(); C0.setTransform(1, 0, 0, 1, 0, 0); C0.globalAlpha = 1 / (j + 1); C0.drawImage(off, 0, 0); C0.globalAlpha = 1; }
  c = C0; c.save(); keywords(t); endTexts(t); c.restore();
};
await document.fonts.load('900 80px MBlack'); await document.fonts.load('700 40px Montserrat');
window.READY = true;
