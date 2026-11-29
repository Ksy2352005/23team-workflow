// The Lemonade Sign in the locked 2.5D style (user 2026-11-29): each shot's background is a soft 3D plate (../3d/plate.py) and our 2D mascots
// stand in it, projected through the plate's saved camera. The camera changes every 1.5–3 s like a told story. Same voiceover as the 2D film.
import { toon } from './toon.js';
import { WORDS } from './captions.js';
const W = innerWidth, H = innerHeight, K = W / 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = u => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
const T = i => WORDS[i][1], STORY = 54.3, END = 58.22, LANG = 'hu';   // END from mix.py: the CTA's last word + 1.5 s
const sin = Math.sin, cos = Math.cos, abs = Math.abs;
const talk = (t, a, b, closed = 'smile') => (a <= t && t <= b) ? ((t * 7.5) % 1 < .55 ? 'open' : closed) : closed;
const bump = (t, a, d = .25) => Math.exp(-(((t - a) / d) ** 2));

// —— the cast: the boy and his dad are white (as in the 2D film), every customer is blue ——
const BOY = { H: 1.15, skin: 'owner', wear: '#3a7bd5', hat: { type: 'ball', col: '#f2c230', col2: '#e0a020' }, freckles: true };
const DAD = { H: 1.82, skin: 'owner', wear: '#5aa0d8', glasses: '#1a1220', tache: true, hair: { type: 'side', col: '#6a4630' }, sleeve: '#5aa0d8' };
const MOM = { H: 1.6, skin: 'blue1', wear: '#e86a9a', hat: { type: 'sun', col: '#f4d9a0', col2: '#e86a9a' }, earrings: '#f2c230', blush: true };
const KID = { H: 1.0, skin: 'blue2', wear: '#f2c230', hair: { type: 'pony', col: '#4a2c1e' }, blush: true };
const CYC = { H: 1.72, skin: 'blue3', wear: '#2ED3C6', hat: { type: 'helmet', col: '#f4f7ff', col2: '#2a4fa8' } };
const LITE = ['#e0b030', '#8a5a3a', '#6a4aa8', '#2a9a7a', '#d0702e', '#c23b3b', '#9ad0c2', '#e8705a', '#b06ad0', '#f4f1e6', '#5fb89a', '#ff6fa8'];
function str(i) {
  const p = { H: 1.5 + .07 * ((i * 7) % 3), skin: ['blue1', 'blue2', 'blue3'][i % 3], wear: LITE[i % 12], eyes: ['dot', 'dot', 'happy', 'lids'][i % 4], mouth: ['smile', 'flat', 'smile', 'smirk'][i % 4] };
  if (i % 3 === 0) p.hat = { type: ['beanie', 'ball', 'sun'][(i / 3 | 0) % 3], col: LITE[(i + 5) % 12], col2: '#f4f1e6' }; else if (i % 5 === 1) p.hair = { type: 'bob', col: ['#4a2c1e', '#c23b3b', '#e0b030'][i % 3] }; else if (i % 7 === 2) p.glasses = '#1a1220';
  return p;
}
// the stand: counter x -1.85..-.15, front face y -.95, top z 1.045; the boy stands on a crate behind it
const TOP = 1.045, FRONT = -.97;
const boy = (put, X, o = {}) => put([-1.0, -.1, .6], BOY.H, { ...BOY, clip: X([-1.0, FRONT, TOP])[1], ...o });
const walker = (put, t, t0, t1, x0, x1, y, p, o = {}) => { const u = seg(t, t0, t1); if (u <= 0 || u >= 1) return; put([lerp(x0, x1, u), y, .05], p.H, { ...p, f: x1 > x0 ? .9 : -.9, walk: 1, phi: t * 8 + x0, ...o }); };

// —— shots ——
const SHOTS = [];
const shot = (name, t0, o = {}) => SHOTS.push({ name, t0, ...o });
const SIGN = { paper: new Set(['wait1', 'wait2', 'sigh', 'dad', 'point', 'think', 'before']), board: new Set(['board', 'read', 'price', 'cyclist', 'mother', 'pour', 'rush', 'count', 'after', 'final']) };

shot('open', 0, { push: .06, cast(t, put, X) { boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.25, -.62 - .04 * sin(t * 6)], handR: [.25, -.62 + .04 * sin(t * 6)] }); } });
shot('cups', 1.4, { push: .05, cast(t, put, X) {
  const a = abs(sin((t - 1.4) * 3.2));
  boy(put, X, { mouth: 'smile', f: .2 * sin(t * 2), handL: [-.22, -.6], handR: [.18 + .12 * a, -.6 - .05 * a] });
} });
shot('paper', 3.0, { table: 'paper' });
shot('wait1', 6.65, { push: .05, cast(t, put, X) {
  const look = sin(t * 1.4);
  boy(put, X, { eyes: 'dot', mouth: 'smile', f: .5 * look, handL: [-.24, -.6], handR: [.24, -.6] });
  walker(put, t, 6.6, 9.3, -6.5, 4.5, -2.3, str(1)); walker(put, t, 7.0, 9.4, 5.0, -6.0, -2.7, str(4)); walker(put, t, 7.6, 9.3, -6.5, 3.0, -2.0, str(6), { mouth: 'flat' });
} });
shot('wait2', 9.2, { push: .04, cast(t, put, X) {
  const wave = t > 9.6 && t < 10.6;
  boy(put, X, { eyes: t > 10.8 ? 'lids' : 'dot', mouth: t > 10.8 ? 'frown' : 'smile', handR: wave ? [.3, -.85 - .06 * sin(t * 14)] : [.22, -.6], handL: [-.22, -.6] });
  walker(put, t, 9.1, 11.6, .6, -5.5, -2.7, str(7), { f: -.9 }); walker(put, t, 9.6, 11.6, .9, -5.0, -3.0, str(2));
} });
shot('sigh', 11.5, { push: .06, cast(t, put, X) {
  const a = seg(t, 12.4, 13.3);
  boy(put, X, { eyes: 'lids', mouth: 'frown', sq: .06 * bump(t, 12.0, .35), handL: [-.22, -.6], handR: [lerp(.2, .42, ss(a)), lerp(-.62, -.45, ss(a))], f: .3 * ss(a) });
} });
shot('door', 13.5, { push: .05, over(c, t, X) {   // the front door swings open and dad comes out and down the path
  const th = 1.2 * ss(seg(t, 13.62, 14.2)), hx = 1.975, y = 6.9, quad = (pts, fill) => { const q = pts.map(X); c.beginPath(); q.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1a1220'; c.stroke(); };
  quad([[hx, y, 0], [hx + 1.05, y, 0], [hx + 1.05, y, 2.4], [hx, y, 2.4]], '#2a1d1a');
  const F = [hx + 1.05 * cos(th), y + 1.05 * sin(th)]; quad([[hx, y, 0], [F[0], F[1], 0], [F[0], F[1], 2.4], [hx, y, 2.4]], '#1d2b62');   // the door swings in, behind him
  const u = seg(t, 14.0, 15.95), p = [2.5, lerp(6.75, 3.4, ss(u)), .05], a = X(p), b = X([p[0], p[1], p[2] + DAD.H]);
  if (u > 0) toon(c, { ...DAD, x: a[0], y: a[1], h: (a[1] - b[1]) * .94, walk: u < 1 ? 1 : 0, phi: t * 7, mouth: 'smile' });
} });
shot('dad', 15.95, { push: .05, cast(t, put, X) {
  boy(put, X, { f: .6, eyes: 'dot', mouth: 'flat', handL: [-.22, -.6], handR: [.22, -.6] });
  const pt = seg(t, 17.2, 17.6);
  put([.35, -1.7, .05], DAD.H, { ...DAD, f: -.6, mouth: talk(t, T(33), T(37) + .3, 'smile'), brows: 'raised', handR: [lerp(.2, -.42, ss(pt)), lerp(-.42, -.6, ss(pt))] });
} });
shot('point', 18.3, { push: .06, cast(t, put) {
  put([-.42, -1.45, .05], DAD.H, { ...DAD, f: -.8, mouth: talk(t, T(38), T(39) + .2, 'smile'), handL: [-.42, -.5 + .02 * sin(t * 9)] });
} });
shot('think', 19.6, { push: .07, cast(t, put, X) {
  const idea = t > 21.05;
  boy(put, X, { eyes: idea ? 'wide' : 'dot', brows: idea ? 'raised' : 'flat', mouth: idea ? 'grin' : 'flat', f: idea ? 0 : .35, tilt: idea ? 0 : .08, handR: idea ? [.3, -.95] : [.06, -.74], handL: [-.22, -.6], sq: idea ? -.04 * bump(t, 21.15, .15) : 0 });
}, over(c, t, X) { if (t > 21.05) sparkle(c, X([-1.0, -.1, 1.75]), seg(t, 21.05, 21.6)); } });
shot('paint', 21.6, { table: 'paint' });
shot('board', 23.45, { push: .06, cast(t, put, X) {
  boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.22, -.6], handR: [.22, -.6] });
} });
shot('read', 25.4, { push: .1 });
shot('price', 28.05, { push: .08, over(c, t, X) { if (t > 29.3) sparkle(c, X([1.12, -1.38, .78]), seg(t, 29.35, 29.9)); } });
shot('cyclist', 30.4, { push: .04, cast(t, put, X) {
  const u = ss(seg(t, 30.5, 31.95)), x = lerp(-6.5, -1.25, u), off = t > 32.4;
  bike(put, [x, -2.15], t, u < 1);
  put([x + (off ? .35 : 0), -2.2, off ? .05 : .55], CYC.H, { ...CYC, f: off ? -.6 : .9, eyes: 'happy', mouth: 'smile', handR: t > 33.2 ? [.05, -.78] : [.3, -.6], drink: t > 33.2 ? '#ffd84a' : undefined, sq: off ? 0 : .12 });
  boy(put, X, { eyes: 'wide', brows: 'raised', mouth: t > 32 ? 'grin' : 'o', handL: [-.22, -.6], handR: t > 32.6 && t < 33.3 ? [.3, -.55] : [.22, -.6] });
} });
shot('mother', 33.6, { push: .05, cast(t, put, X) {
  const u = ss(seg(t, 33.7, 35.4));
  boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.22, -.6], handR: [.22, -.6] });
  bike(put, [-2.6, -2.15], t, false); put([-1.95, -2.25, .05], CYC.H, { ...CYC, f: .3, eyes: 'happy', mouth: 'o', handR: [.05, -.8], drink: '#ffd84a' });
  put([lerp(3.0, .45, u), -1.95, .05], MOM.H, { ...MOM, f: -.9, walk: u < 1 ? 1 : 0, phi: t * 7, mouth: 'smile', handR: [.24, -.42] });
  put([lerp(3.55, 1.0, u), -2.1, .05], KID.H, { ...KID, f: -.9, walk: u < 1 ? 1 : 0, phi: t * 8 + 1, mouth: 'grin', eyes: 'happy', handL: [-.3, -.62] });
} });
const POUR = [36.0, 36.9];
shot('pour', 35.6, { push: .06, cast(t, put, X) {
  const p = seg(t, POUR[0], POUR[0] + .6), hand = seg(t, POUR[1], POUR[1] + .35);
  boy(put, X, { eyes: 'happy', mouth: 'smile', handL: p > 0 && p < 1 ? [-.38, -.7] : [-.22, -.6], handR: [lerp(.22, .4, hand), lerp(-.6, -.56, hand)] });
  put([-.55, -1.75, .05], KID.H, { ...KID, f: .2, eyes: 'happy', mouth: 'grin', back: true, handR: [.2, lerp(-.5, -.7, hand)], drink: hand > .9 ? '#ffd84a' : undefined });
}, over(c, t, X) {
  const p = seg(t, POUR[0], POUR[0] + .6);
  if (p > 0 && p < 1) { const a = X([-1.4, -.65, 1.42]), b = X([-1.05, -.7, 1.12]); c.strokeStyle = 'rgba(255,214,70,.9)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], a[1], b[0], b[1]); c.stroke(); }
  cupAt(c, X, [-1.05, -.7, TOP], seg(t, POUR[0] + .05, POUR[0] + .6), seg(t, POUR[1], POUR[1] + .3));
  if (t > 36.55 && t < 36.95) { const u = seg(t, 36.55, 36.95), a = X([lerp(-.6, -.3, u), lerp(-1.3, -.7, u), lerp(1.25, 1.15, u) + .2 * sin(u * Math.PI)]); coin(c, a[0], a[1], 14); }
} });
shot('rush', 37.25, { push: .05, cast(t, put, X) {
  boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.25, -.62 - .05 * abs(sin(t * 7))], handR: [.25, -.62 - .05 * abs(sin(t * 7 + 1))] });
  for (let i = 0; i < 9; i++) {   // a line that moves: the front customer takes a cup and walks off, the next steps up
    const k = i - Math.floor((t - 37.25) / .55), d = (t - 37.25) / .55 % 1;
    if (k < -3) continue;
    if (k < 0) { const v = (-k - 1 + d) / 3; put([lerp(-.9, 4.5, v), lerp(-1.9, -2.9, v), .05], 1.6, { ...str(i + 2), f: .9, walk: 1, phi: t * 8 + i, drink: '#ffd84a', handR: [.05, -.78], eyes: 'happy' }); continue; }
    const s = k - (k === 0 ? 0 : ss(d) * 0); put([-1.0 - s * .62, -1.75 - s * .08, .05], 1.6, { ...str(i + 2), f: .5, walk: d < .3 && k > 0 ? 1 : 0, phi: t * 8 + i, back: false });
  }
} });
shot('count', 39.95, { push: .06, cast(t, put, X) {
  const n = Math.floor(seg(t, 40.5, 42.3) * 7);
  boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.24, -.6], handR: [.1 + .08 * abs(sin(t * 6)), -.6] });
}, over(c, t, X) { const n = Math.floor(seg(t, 40.5, 42.3) * 7); for (let k = 0; k < 6; k++) for (let j = 0; j < (k < n ? 4 : 0); j++) { const a = X([-1.45 + k * .11, -.75, TOP + .006 * j]); coin(c, a[0], a[1], 13); } } });
shot('before', 42.7, { push: .04, cast(t, put, X) {
  boy(put, X, { eyes: 'lids', mouth: 'flat', handL: [-.22, -.6], handR: [.22, -.6] });
} });
shot('after', 44.3, { push: .04, cast(t, put, X) {
  boy(put, X, { eyes: 'happy', mouth: 'grin', handL: [-.25, -.66], handR: [.25, -.66] });
  for (let i = 0; i < 6; i++) put([[-2.4, -1.0], [-2.0, -1.55], [-.45, -1.5], [.1, -1.7], [.85, -2.1], [1.45, -1.85]][i].concat(.05), 1.6, { ...str(i + 1), eyes: 'happy', mouth: 'smile', f: i < 3 ? .6 : -.6, drink: i % 2 ? '#ffd84a' : undefined, handR: i % 2 ? [.08, -.75] : undefined });
} });
shot('glass', 45.55, { push: .08, over(c, t, X) { glassOn(c, X, t, 0); } });
shot('refresh', 50.2, { push: .06, over(c, t, X) { glassOn(c, X, t, 1); } });
shot('final', 52.3, { push: .05, cast(t, put, X) {
  boy(put, X, { eyes: 'happy', mouth: 'laugh', handL: [-.3, -.85], handR: [.3, -.85] });
  const ppl = [[-2.6, -1.9, str(1)], [-1.9, -2.5, MOM], [-1.45, -2.65, KID], [.0, -1.85, CYC], [.65, -2.6, str(4)], [1.9, -1.9, str(7)], [2.6, -2.6, str(2)], [-3.4, -2.6, str(9)]];
  ppl.forEach(([x, y, p], i) => put([x, y, .05], p.H || 1.6, { ...p, eyes: 'happy', mouth: i % 2 ? 'grin' : 'smile', f: x < -1 ? .4 : -.4, drink: '#ffd84a', handR: [.06 + .03 * sin(t * 3 + i), -.76], bob: .01 * abs(sin(t * 4 + i)) }));
}, over(c, t) { const g = c.createRadialGradient(780, 260, 20, 780, 260, 900); g.addColorStop(0, `rgba(255,244,200,${.55 * ss(seg(t, 53.1, 54.2)) + .15})`); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); } });
shot('end', STORY, { end: true });

// —— 2D props: the paper sign, the board, the bike, cups, coins, the glass, sparkles ——
function onQuad(c, X, tl, tr, bl, w, h, draw) {   // draw in a w×h local box mapped onto a 3D rectangle (an affine fit of its corners)
  const p0 = X(tl), p1 = X(tr), p3 = X(bl); c.save(); c.transform((p1[0] - p0[0]) / w, (p1[1] - p0[1]) / w, (p3[0] - p0[0]) / h, (p3[1] - p0[1]) / h, p0[0], p0[1]); draw(c); c.restore();
}
const NAVY = '#1d2b62', INK = '#1a1220';
function paperArt(c, rev = 1) {   // „Limonádé / 500 Ft” on a white sheet (760×460)
  c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, 760, 460); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; c.strokeRect(0, 0, 760, 460);
  c.fillStyle = NAVY; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 112px "Montserrat"';
  const l1 = 'Limonádé', l2 = '500 Ft', n1 = l1.length, all = n1 + l2.length, k = Math.round(rev * all);
  c.fillText(l1.slice(0, Math.min(n1, k)), 70, 165); c.fillText(l2.slice(0, Math.max(0, k - n1)), 200, 320);
}
function boardArt(c, rev = 1) {   // the new board (1100×1150), its lines appearing as they are painted
  c.fillStyle = '#fbf3dc'; c.fillRect(0, 0, 1100, 1150); c.lineWidth = 44; c.strokeStyle = NAVY; c.strokeRect(22, 22, 1056, 1106);
  const L = [['Házi limonádé', '700 112px "Montserrat"', NAVY, 250], ['friss citromból', '700 98px "Montserrat"', '#1aa89c', 410], ['a forró nyári napokra', '700 70px "Montserrat"', NAVY, 540]];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  L.forEach(([s, f, col, y], i) => { const r = clamp(rev * 4 - i); if (r <= 0) return; c.font = f; c.fillStyle = col; c.save(); c.beginPath(); c.rect(0, y - 90, 70 + 960 * r, 180); c.clip(); c.fillText(s, 550, y); c.restore(); });
  if (rev > .74) { const r = clamp((rev - .74) * 4); c.globalAlpha = r;
    c.fillStyle = '#ffd53a'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(230, 820, 95, 70, -.3, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#3f8a6a'; c.beginPath(); c.ellipse(300, 745, 40, 18, -.6, 0, 7); c.fill(); c.stroke();
    c.lineWidth = 14; c.strokeStyle = '#e88a2a'; c.beginPath(); c.ellipse(650, 830, 290, 130, 0, 0, 7); c.stroke(); c.font = '700 150px "Montserrat"'; c.fillStyle = NAVY; c.fillText('500 Ft', 650, 835);
    c.fillStyle = '#f2c230'; c.beginPath(); c.arc(930, 150, 60, 0, 7); c.fill(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; c.strokeStyle = '#f2c230'; c.lineWidth = 12; c.beginPath(); c.moveTo(930 + cos(a) * 80, 150 + sin(a) * 80); c.lineTo(930 + cos(a) * 110, 150 + sin(a) * 110); c.stroke(); }
    c.globalAlpha = 1; }
}
function signs(c, s, X, list) {
  if (SIGN.paper.has(s.name)) list.push({ d: X([-1.0, FRONT - .01, .63])[2] - .02, draw: c => onQuad(c, X, [-1.38, FRONT - .01, .88], [-.62, FRONT - .01, .88], [-1.38, FRONT - .01, .42], 760, 460, c => paperArt(c)) });
  if (SIGN.board.has(s.name)) {
    const legs = [[.28, -1.42, 0], [1.22, -1.42, 0], [.75, -1.05, 0]], top = [.75, -1.3, 1.78];
    list.push({ d: X([.75, -1.36, .9])[2], draw: c => {
      c.save(); c.strokeStyle = '#8a5a2e'; c.lineCap = 'round'; for (const L of legs) { const a = X(L), b = X(top), w = Math.max(3, (X([.75, -1.36, 0])[1] - X([.75, -1.36, 1])[1]) * .05); c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.restore();
      onQuad(c, X, [.2, -1.3, 1.68], [1.3, -1.3, 1.68], [.2, -1.42, .52], 1100, 1150, c => boardArt(c)); } });
  }
}
function bike(put, [x, y], t, rolling) {   // a bicycle drawn in 2D at the rider's spot (pushed onto the depth list through put's id hook)
  put([x, y + .02, 0], .95, { custom: 'bike', rolling, t });
}
function drawBike(c, p) {
  const h = p.h, r = h * .34, sp = p.rolling ? p.t * 12 : 0, w1 = [p.x - h * .58, p.y - r], w2 = [p.x + h * .58, p.y - r];
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const w of [w1, w2]) { c.lineWidth = h * .05; c.strokeStyle = INK; c.beginPath(); c.arc(w[0], w[1], r, 0, 7); c.stroke(); c.lineWidth = h * .012; c.strokeStyle = '#8a93ad'; for (let k = 0; k < 6; k++) { const a = sp + k * Math.PI / 3; c.beginPath(); c.moveTo(w[0], w[1]); c.lineTo(w[0] + cos(a) * r, w[1] + sin(a) * r); c.stroke(); } }
  const seat = [p.x - h * .12, p.y - h * .95], bar = [p.x + h * .42, p.y - h * 1.02], crank = [p.x, p.y - r];
  c.strokeStyle = '#2a4fa8'; c.lineWidth = h * .045; c.beginPath(); c.moveTo(w1[0], w1[1]); c.lineTo(crank[0], crank[1]); c.lineTo(seat[0], seat[1]); c.lineTo(w1[0], w1[1]); c.moveTo(crank[0], crank[1]); c.lineTo(bar[0] - h * .05, bar[1] + h * .12); c.lineTo(seat[0], seat[1]); c.moveTo(w2[0], w2[1]); c.lineTo(bar[0], bar[1]); c.stroke();
  c.strokeStyle = INK; c.lineWidth = h * .05; c.beginPath(); c.moveTo(seat[0] - h * .09, seat[1]); c.lineTo(seat[0] + h * .09, seat[1]); c.moveTo(bar[0] - h * .08, bar[1] - h * .02); c.lineTo(bar[0] + h * .06, bar[1]); c.stroke();
  c.restore();
}
function cupProp(c, x, y, s, fill) {   // a paper cup of lemonade, s = height in px
  c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(1.2, s * .07); c.strokeStyle = INK;
  c.fillStyle = '#f6f3ea'; c.beginPath(); c.moveTo(x - s * .38, y - s); c.lineTo(x + s * .38, y - s); c.lineTo(x + s * .28, y); c.lineTo(x - s * .28, y); c.closePath(); c.fill(); c.stroke();
  if (fill) { c.fillStyle = '#ffd84a'; c.beginPath(); c.ellipse(x, y - s, s * .36, s * .1, 0, 0, 7); c.fill(); }
  c.fillStyle = '#f2c230'; c.fillRect(x - s * .33, y - s * .62, s * .66, s * .18); c.restore();
}
function drinkProp(c, p) { const h = p.h, bob = (p.bob || 0) * h; cupProp(c, p.x + p.handR[0] * h, p.y - bob + p.handR[1] * h + h * .02, h * .1, true); }
function cupAt(c, X, pos, fill, lift) { if (lift >= 1) return; const a = X(pos), s = (X([pos[0], pos[1], pos[2]])[1] - X([pos[0], pos[1], pos[2] + .12])[1]); cupProp(c, a[0], a[1] - lift * s * 2, s, fill > .5); }
function coin(c, x, y, r) { c.save(); c.fillStyle = '#f2c230'; c.strokeStyle = '#8a6a10'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, r, r * .45, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
function sparkle(c, [x, y], u) { if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#ffe27a'; c.lineCap = 'round'; c.lineWidth = 8; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, r0 = 40 + 90 * u, r1 = r0 + 40; c.beginPath(); c.moveTo(x + cos(a) * r0, y + sin(a) * r0); c.lineTo(x + cos(a) * r1, y + sin(a) * r1); c.stroke(); } c.restore(); }
function glassOn(c, X, t, fancy) {   // a plain glass of lemonade on the counter... that becomes a cold drink on a hot summer day
  const b = X([-1.0, -.62, TOP]), tp = X([-1.0, -.62, TOP + .17]), h = b[1] - tp[1], w0 = h * .3, w1 = h * .38, x = b[0], y = b[1];
  c.save(); c.lineJoin = 'round';
  if (fancy) { const g = c.createRadialGradient(x + h * .3, y - h * 1.3, 10, x + h * .3, y - h * 1.3, h * 2.2); g.addColorStop(0, `rgba(255,240,190,${.5 + .3 * ss(seg(t, 53.1, 53.8))})`); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  c.fillStyle = 'rgba(0,0,20,.25)'; c.beginPath(); c.ellipse(x, y, w1 * 1.2, h * .06, 0, 0, 7); c.fill();
  const body = () => { c.beginPath(); c.moveTo(x - w1, y - h); c.lineTo(x + w1, y - h); c.lineTo(x + w0, y); c.lineTo(x - w0, y); c.closePath(); };
  c.save(); body(); c.clip(); c.fillStyle = '#ffd84a'; c.fillRect(x - w1, y - h * .82, w1 * 2, h * .82); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - w1, y - h * .82, w1 * .5, h * .82);
  if (fancy) {
    const ices = [50.62, 50.8, 50.95]; ices.forEach((ti, k) => { const u = ss(seg(t, ti, ti + .3)); const ix = x + (k - 1) * w0 * .7, iy = lerp(y - h * 1.6, y - h * (.62 - k * .12), u); if (t > ti) { c.fillStyle = 'rgba(235,248,255,.85)'; c.strokeStyle = 'rgba(120,160,200,.9)'; c.lineWidth = 3; c.save(); c.translate(ix, iy); c.rotate(.3 * k - .3); c.fillRect(-h * .1, -h * .1, h * .2, h * .2); c.strokeRect(-h * .1, -h * .1, h * .2, h * .2); c.restore(); } });
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 9; k++) { const bx = x - w0 * .8 + ((k * 37) % 10) / 10 * w0 * 1.6, by = y - ((t * .6 + k * .11) % 1) * h * .8; c.beginPath(); c.arc(bx, by, h * .012, 0, 7); c.fill(); }
  }
  c.restore();
  body(); c.lineWidth = Math.max(2, h * .018); c.strokeStyle = 'rgba(30,40,80,.85)'; c.stroke(); c.fillStyle = 'rgba(220,235,255,.18)'; c.fill();
  if (fancy) {
    if (t > 51.45) { const u = ss(seg(t, 51.45, 51.75)); c.save(); c.translate(x + w0 * .5, y - h * (.3 + .9 * u)); c.rotate(.25); c.fillStyle = '#f4f7ff'; c.fillRect(-h * .025, -h * .9, h * .05, h * 1.1); c.fillStyle = '#2ED3C6'; for (let k = 0; k < 6; k++) c.fillRect(-h * .025, -h * .9 + k * h * .18, h * .05, h * .07); c.restore(); }
    if (t > 51.2) { const u = ss(seg(t, 51.2, 51.45)); c.save(); c.translate(x - w1 * .85, y - h - h * .5 * (1 - u)); c.fillStyle = '#ffe14a'; c.strokeStyle = '#d8a820'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, h * .2, 0, 7); c.fill(); c.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * h * .17, sin(a) * h * .17); c.stroke(); } c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 14; k++) { const u = seg(t, 50.4 + k * .1, 50.8 + k * .1); if (!u) continue; const dx = x - w1 * .9 + ((k * 53) % 17) / 17 * w1 * 1.8, dy = y - h * .15 - ((k * 29) % 13) / 13 * h * .7; c.beginPath(); c.ellipse(dx, dy, h * .012, h * .018, 0, 0, 7); c.fill(); }
    sparkle(c, [x + w1, y - h], seg(t, 53.1, 53.7));
  }
  c.restore();
}
// the top-down table shots: a sheet of paper being written on, the new board being painted
function tableArt(c, s, t, X) {
  if (s.table === 'paper') {
    const sl = ss(seg(t, 3.06, 3.5)), rev = seg(t, 4.72, 6.45), off = (1 - sl) * .6;
    onQuad(c, X, [-.36, .22 - off, .002], [.36, .22 - off, .002], [-.36, -.22 - off, .002], 760, 460, c => paperArt(c, rev));
    const k = rev < .62 ? [lerp(-.29, .3, rev / .62), .06] : [lerp(-.15, .17, (rev - .62) / .38), -.1], tip = X([k[0], k[1], .004]), end = X([k[0] + .2, k[1] - .5, .12]);
    if (t > 3.6) { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 46; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(end[0], end[1]); c.stroke(); c.strokeStyle = '#f4f7ff'; c.lineWidth = 36; c.stroke(); c.strokeStyle = NAVY; c.lineWidth = 36; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(lerp(tip[0], end[0], .12), lerp(tip[1], end[1], .12)); c.stroke(); c.restore(); }
  } else {
    const rev = seg(t, 21.8, 23.35);
    onQuad(c, X, [-.42, .44, .002], [.42, .44, .002], [-.42, -.44, .002], 1100, 1150, c => boardArt(c, rev));
    const i = Math.min(3, Math.floor(rev * 4)), r = rev * 4 - i, ys = [.25, .08, -.03, -.22], tip = X([lerp(-.32, .3, r), ys[i], .004]), end = X([lerp(-.32, .3, r) + .14, ys[i] - .42, .1]);
    if (t > 21.7 && rev < 1) { c.save(); c.lineCap = 'round'; c.strokeStyle = '#8a5a2e'; c.lineWidth = 26; c.beginPath(); c.moveTo(lerp(tip[0], end[0], .2), lerp(tip[1], end[1], .2)); c.lineTo(end[0], end[1]); c.stroke(); c.fillStyle = NAVY; c.beginPath(); c.ellipse(tip[0], tip[1], 18, 26, -.5, 0, 7); c.fill(); c.restore(); }
  }
}

// —— camera, projection and drawing (as in the nightclub film) ——
const plates = {}; let LOGO = null;
function viewOf(s, t) {
  const P = plates[s.name], cam = P.cam, i = SHOTS.indexOf(s), t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : END, u = seg(t, s.t0, t1);
  let z = Math.max(1920 / cam.h, 1080 / cam.w), ox = cam.w / 2, oy = cam.h / 2;
  if (s.push) z *= 1 + s.push * ss(u);
  return { z, ox, oy };
}
function project(cam, p) {
  const m = cam.m, x = p[0], y = p[1], zz = p[2];
  const X = m[0][0] * x + m[0][1] * y + m[0][2] * zz + m[0][3], Y = m[1][0] * x + m[1][1] * y + m[1][2] * zz + m[1][3], Z = m[2][0] * x + m[2][1] * y + m[2][2] * zz + m[2][3];
  const f = cam.lens / cam.sensor * cam.h, d = Math.max(.05, -Z); return [cam.w / 2 + f * X / d, cam.h / 2 - f * Y / d, d];
}
function endCard(c, t) {   // the locked 23 end card: the logo on dark blue, 30% of the width, 75% opacity
  c.fillStyle = '#00113F'; c.fillRect(0, 0, 1080, 1920);
  if (LOGO) { c.globalAlpha = .75 * ss(seg(t, STORY, STORY + .25)); c.drawImage(LOGO, 540 - 162, 960 - 88.5, 324, 177); c.globalAlpha = 1; }   // LOGO is tinted white at load
}
function drawShot(c, s, t) {
  if (s.end) return endCard(c, t);
  const P = plates[s.name]; if (!P) return; const cam = P.cam, v = viewOf(s, t);
  const X = p => { const [px, py, d] = project(cam, p); return [(px - v.ox) * v.z + 540, (py - v.oy) * v.z + 960, d]; };
  c.save(); c.filter = `blur(${1.2 * K}px)`; c.drawImage(P.img, -v.ox * v.z + 540, -v.oy * v.z + 960, cam.w * v.z, cam.h * v.z); c.restore();
  if (s.table) { tableArt(c, s, t, X); return; }
  const list = [];
  if (s.cast) s.cast(t, (pos, Hm, props) => { const a = X(pos), b = X([pos[0], pos[1], pos[2] + Hm]); list.push({ x: a[0], y: a[1], h: a[1] - b[1], d: a[2], props }); }, X);
  signs(c, s, X, list);
  list.sort((p, q) => q.d - p.d);
  for (const it of list) {
    if (it.draw) { it.draw(c); continue; }
    if (it.x < -400 || it.x > 1480 || it.h < 3) continue;
    const p = { ...it.props, x: it.x, y: it.y, h: it.h * .94 }; delete p.H;
    if (p.custom === 'bike') { drawBike(c, p); continue; }
    toon(c, p); if (p.drink) drinkProp(c, p);
  }
  if (s.over) s.over(c, t, X);
  const g = c.createRadialGradient(540, 960, 650, 540, 960, 1300); g.addColorStop(0, 'rgba(4,6,24,0)'); g.addColorStop(1, 'rgba(4,6,24,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
}

// —— captions word by word (the locked 2.5D style): at most 2–3 short words, each appearing as it is spoken, the spoken word turquoise ——
const CHUNKS = (() => { const out = []; let cur = [], len = 0; WORDS.forEach((w, i) => {
  if (cur.length && (cur.length === 3 || len + w[0].length > 15)) { out.push(cur); cur = []; len = 0; }
  cur.push(i); len += w[0].length + 1; if (/[.,!?…”:]$/.test(w[0])) { out.push(cur); cur = []; len = 0; } }); if (cur.length) out.push(cur); return out; })();
function capHU(c, t) {
  if (t >= STORY) return;
  const n = CHUNKS.findIndex((k, j) => t >= T(k[0]) - .02 && (j + 1 >= CHUNKS.length || t < T(CHUNKS[j + 1][0]) - .02)); if (n < 0) return; const ch = CHUNKS[n];
  if (t > WORDS[ch[ch.length - 1]][2] + 1.2) return;
  c.save(); c.font = '700 66px "Montserrat"'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const words = ch.map(i => WORDS[i][0]), sp = c.measureText(' ').width, wid = words.map(w => c.measureText(w).width), tot = wid.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const sc = Math.min(1, 900 / tot), y = 1180, pop = sc * (1 + .08 * (1 - ss(seg(t, T(ch[0]) - .02, T(ch[0]) + .1))));
  c.translate(540, y); c.scale(pop, pop); c.translate(-540, -y); let x = 540 - tot / 2;
  ch.forEach((i, k) => { const on = t >= WORDS[i][1] - .02; if (!on) { x += wid[k] + sp; return; } c.lineWidth = 16; c.strokeStyle = '#0c0a1a'; c.strokeText(words[k], x, y); c.fillStyle = t < WORDS[i][2] + .05 ? '#2ED3C6' : '#ffffff'; c.fillText(words[k], x, y); x += wid[k] + sp; });
  c.restore();
}

(async () => {
  await document.fonts.load('700 80px "Montserrat"', 'ÁÉŐŰáéőű');
  await Promise.all(SHOTS.filter(s => !s.end).map(async s => {
    try { const cam = await (await fetch(`plates/${s.name}.json`)).json(), img = new Image(); img.src = `plates/${s.name}.png`; await img.decode(); plates[s.name] = { cam, img }; }
    catch (e) { plates[s.name] = null; }
  }));
  try { const im = new Image(); im.src = 'logo-23.png'; await im.decode(); const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const oc = o.getContext('2d'); oc.drawImage(im, 0, 0); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = '#F4F7FF'; oc.fillRect(0, 0, o.width, o.height); LOGO = o; } catch (e) { LOGO = null; }
  const cv = document.getElementById('c'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  window.DUR = +(new URLSearchParams(location.search).get('dur') || END);
  window.render = t => { const c = ctx; c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#05081a'; c.fillRect(0, 0, 1080, 1920);
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t0) i++; drawShot(c, SHOTS[i], t); capHU(c, t); };
  window.render(0); window.READY = true;
})();
