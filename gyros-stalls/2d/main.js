// The gyros-stalls remake (user 2026-11-29: the "300 pizzas vs 45 pizzas" reel, exactly, with our mascots and chicken gyros), in the locked 2.5D style:
// soft 3D plates (../3d/plate.py) with our 2D mascots standing in them. The reference's shots, cut times (every second on the .5), counters and
// clock are copied; prices in forint (×4 like $5/$20: 1500 Ft / 6000 Ft, profit 300 Ft / 2400 Ft each), Hungarian text in Montserrat Bold.
// No voice, no captions, no end card; the reference's own audio (exact-remake rule).
import { toon } from './toon.js';
const W = innerWidth, H = innerHeight, K = W / 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = u => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
const END = 15.124, sin = Math.sin, cos = Math.cos, abs = Math.abs;

// —— the cast ——
const OWNER = { H: 1.74, skin: 'blue1', wear: '#f4efe4', sleeve: '#c8323a', bulk: 1.7, hat: { type: 'ball', col: '#c8323a', col2: '#a82228' }, tache: true, pat: 'stain', blush: true };
const CHEF = { H: 1.66, skin: 'blue2', wear: '#3f5a3a', sleeve: '#f4efe4', shirt: '#f4efe4', hat: { type: 'beanie', col: '#8a3a24', col2: '#7a3020' }, eyes: 'happy', mouth: 'smile' };
const LADYC = { H: 1.58, skin: 'blue3', wear: '#efe6d6', hair: { type: 'pony', col: '#5a3a24' }, earrings: '#e8c35a', blush: true, lashes: true };
const BEARD = { H: 1.7, skin: 'blue1', wear: '#6a5a4a', hair: { type: 'bowl', col: '#3a2418' }, beard: '#3a2418' };
const LITE = ['#e0b030', '#8a5a3a', '#6a4aa8', '#2a9a7a', '#d0702e', '#c23b3b', '#9ad0c2', '#e8705a', '#b06ad0', '#f4f1e6', '#5fb89a', '#ff6fa8', '#4a6ab0', '#8a8a9a'];
function str(i) {
  const p = { H: 1.52 + .07 * ((i * 7) % 3), skin: ['blue1', 'blue2', 'blue3'][i % 3], wear: LITE[i % 14], eyes: ['wide', 'dot', 'happy', 'dot'][i % 4], mouth: ['open', 'grin', 'open', 'laugh'][i % 4] };
  if (i % 3 === 0) p.hat = { type: ['beanie', 'ball', 'beret'][(i / 3 | 0) % 3], col: LITE[(i + 5) % 14], col2: '#f4f1e6' }; else if (i % 4 === 1) p.hair = { type: ['bob', 'pony', 'side'][i % 3], col: ['#4a2c1e', '#c23b3b', '#e0b030'][i % 3] }; else if (i % 5 === 2) p.glasses = '#1a1220';
  return p;
}
const TOP = 1.07;
const owner = (put, X, o = {}) => put([-1.35, .55, .05], OWNER.H, { ...OWNER, clip: X([-1.35, 0, TOP])[1], ...o });
const chef = (put, X, o = {}) => put([1.15, .6, .05], CHEF.H, { ...CHEF, clip: X([1.15, 0, TOP])[1], ...o });
function mob(put, t, n = 18, wild = 1) {   // the crowd mobbing the cheap stall: arms up, cash waving, jostling
  for (let i = 0; i < n; i++) {
    const r = i % 3, x = -2.4 + ((i * 37) % 23) / 23 * 2.3 + .12 * sin(t * 3 + i), y = -.65 - r * .55 - ((i * 13) % 7) * .05, j = abs(sin(t * (6 + i % 3) + i));
    put([x, y, .05], str(i).H, { ...str(i), back: r === 0 && i % 2 === 0, f: .3 * sin(i), handL: [-.25, -.8 - .12 * j * wild], handR: [.27, -.86 - .1 * (1 - j) * wild], cash: i % 3 === 0 ? 'R' : undefined, bob: .03 * j * wild, tilt: .1 * sin(t * 5 + i) * wild });
  }
}
function calm(put, t) {   // the premium stall's few, calm customers
  put([2.05, -.75, .05], LADYC.H, { ...LADYC, f: -.4, mouth: 'smile', eyes: 'happy' });
  put([2.6, -1.25, .05], 1.62, { ...str(9), eyes: 'dot', mouth: 'smile', f: -.5, glasses: '#1a1220', hair: { type: 'side', col: '#d8d8e0' } });
}

// —— shots: the reference's cut list ——
const SHOTS = [], shot = (name, t0, o = {}) => SHOTS.push({ name, plate: o.plate || name, t0, ...o });
const wideCast = wild => (t, put, X) => {
  owner(put, X, { eyes: 'wide', brows: 'raised', mouth: 'open', handL: [-.42, -.72 - .1 * abs(sin(t * 7))], handR: [.42, -.7 - .1 * abs(sin(t * 7 + 1))], sweat: true });
  chef(put, X, { handL: [-.2, -.6], handR: [.22, -.62 + .03 * sin(t * 2)] });
  mob(put, t, 18, wild); calm(put, t);
};
shot('wide', 0, { push: .05, cast: wideCast(1) });
shot('cheap', 1.5, { push: .05, cast(t, put, X) {   // the owner shoves wraps at grabbing hands
  const a = abs(sin((t - 1.5) * 6));
  owner(put, X, { eyes: 'wide', brows: 'raised', mouth: 'teeth', handL: [-.3, -.6], handR: [.2 + .2 * a, -.62 + .05 * a], id: 'wrapR', sweat: true });
  for (let i = 0; i < 4; i++) put([[-2.35, -2.05, -.65, -.35][i], -.75 - (i % 2) * .25, .05], 1.6, { ...str(i + 2), back: true, handL: [-.2, -.92 - .06 * abs(sin(t * 8 + i))], handR: [.22, -.95 + .06 * abs(sin(t * 7 + i))] });
} });
shot('prem', 2.5, { push: .05, cast(t, put, X) {   // the chef hands a gyros plate to a woman, who smells it with her eyes closed
  const u = ss(seg(t, 2.55, 3.0));
  chef(put, X, { handR: [lerp(.2, .42, u), lerp(-.6, -.66, u)], handL: [-.15, -.6], f: .3 });
  put([2.15, -.35, .05], LADYC.H, { ...LADYC, f: -.6, eyes: t > 2.95 ? 'shut' : 'happy', mouth: 'smile', handL: [-.38, -.62] });
}, over(c, t, X) { const u = ss(seg(t, 2.55, 3.0)), a = X([lerp(1.45, 1.8, u), -.1, 1.2]), s = X([1.6, -.1, 1.2])[1] - X([1.6, -.1, 1.45])[1]; plateProp(c, a[0], a[1], s); if (t > 2.9) steam(c, a[0], a[1] - s * .4, s, t); } });
shot('wide2', 3.5, { plate: 'wide', push: .05, cast: wideCast(1) });
shot('cheapface', 4.5, { push: .06, cast(t, put, X) {   // close: the owner angrily mashing wraps
  const a = abs(sin((t - 4.5) * 9));
  owner(put, X, { eyes: 'squint', brows: 'angry', mouth: 'teeth', handL: [-.22, -.5 + .06 * a], handR: [.22, -.5 + .06 * (1 - a)], sweat: true, sq: .05 * a });
}, over(c, t, X) { for (let k = 0; k < 3; k++) { const a = X([-1.6 + k * .25, -.15, TOP]); wrapProp(c, a[0], a[1], (X([-1.3, -.15, TOP])[1] - X([-1.3, -.15, TOP + .25])[1]), -1.4 + k * .1, true); } } });
shot('spit', 5.5, { push: .05, cast(t, put, X) {   // the chef carves the spit, calm
  put([1.55, .55, .05], CHEF.H, { ...CHEF, clip: X([1.55, 0, TOP])[1], f: .6, handR: [.34, -.72 + .08 * abs(sin(t * 5))], handL: [.25, -.6], id: 'knife' });
}, over(c, t) { for (let k = 0; k < 6; k++) { const u = ((t * 1.2 + k / 6) % 1); c.fillStyle = '#9a5a2a'; c.beginPath(); c.ellipse(720 + 30 * sin(k * 2), 900 + u * 260, 9, 5, k, 0, 7); c.fill(); } } });
shot('chaos', 6.5, { push: .04, cast(t, put, X) {   // chaos: one customer runs off with a stack of boxes, cash flying
  mob(put, t, 12, 1.3);
  owner(put, X, { eyes: 'wide', brows: 'worried', mouth: 'open', handL: [-.45, -.8], handR: [.45, -.75], sweat: true });
  const u = seg(t, 6.5, 7.5); put([lerp(-1.1, .35, u), lerp(-1.4, -2.6, u), .05], 1.62, { ...str(4), eyes: 'happy', mouth: 'laugh', f: .5, walk: 1, phi: t * 11, handL: [-.2, -.55], handR: [.2, -.55], id: 'boxes' });
}, over(c, t) { bills(c, t, 6.5); } });
shot('couple', 7.5, { push: .05, cast(t, put) {   // a couple at the café table, eating gyros, delighted
  const a = abs(sin((t - 7.5) * 3));
  put([2.55, -2.0, .05], BEARD.H, { ...BEARD, f: .6, eyes: 'shut', mouth: 'grin', handR: [.2, -.7 - .05 * a], id: 'wrapR', clip: undefined });
  put([3.25, -2.15, .05], LADYC.H, { ...LADYC, hair: { type: 'pony', col: '#7a4a2a' }, f: -.6, eyes: 'shut', mouth: 'smile', handL: [-.2, -.72 + .05 * a], id: 'wrapL' });
}, over(c, t, X) { const a = X([2.9, -2.1, .8]), s = X([2.9, -2.1, .8])[1] - X([2.9, -2.1, 1.0])[1]; plateProp(c, a[0], a[1], s * 1.2); } });
shot('wide3', 8.5, { plate: 'wide', push: .05, cast: wideCast(1.4) });
shot('sweat', 9.5, { plate: 'cheapface', push: .05, cast(t, put, X) {   // the owner wipes his forehead with his arm, worn out
  owner(put, X, { eyes: 'lids', brows: 'worried', mouth: 'open', handR: [.05, -1.0], handL: [-.24, -.5], sweat: true, sq: .08, tilt: -.08 });
} });
shot('premwipe', 10.5, { push: .05, cast(t, put, X) {   // the chef calmly wipes the counter
  const a = sin((t - 10.5) * 5);
  put([1.3, .6, .05], CHEF.H, { ...CHEF, clip: X([1.3, 0, TOP])[1], eyes: 'happy', mouth: 'smile', handR: [.15 + .12 * a, -.55], handL: [-.2, -.55], id: 'towel' });
} });
shot('night', 11.5, { push: .03, over(c, t, X) { const q = [[-1.6, -.9, 0], [-.9, -.9, 0], [-.9, -.9, .62], [-1.6, -.9, .62]].map(X); c.beginPath(); q.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#7a4e28'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1220'; c.stroke(); for (let k = 1; k < 3; k++) { const a = X([-1.6, -.9, k * .2]), b = X([-.9, -.9, k * .2]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }, cast(t, put, X) {   // day end: the cheap stall shut, its owner slumped on a crate; the chef stretches, then strolls off
  put([-1.25, -.62, .3], OWNER.H, { ...OWNER, clip: X([-1.25, -.85, .62])[1], eyes: 'shut', brows: 'worried', mouth: 'frown', handL: [-.05, -.95], handR: [.28, -.45], tilt: -.15, sq: .12, lean: -.06 });
  const go = seg(t, 13.6, 15.1), str8 = t < 13.4;
  put([lerp(1.25, 2.6, go), lerp(.6, -.9, go), .05], CHEF.H, { ...CHEF, eyes: 'happy', mouth: 'smile', handL: str8 ? [-.3, -1.05] : [-.2, -.42], handR: str8 ? [.3, -1.05] : [.2, -.42], f: go > 0 ? .7 : 0, walk: go > 0 && go < 1 ? 1 : 0, phi: t * 6, clip: go < .3 ? X([1.25, 0, TOP])[1] : undefined });
} });

// —— props ——
const INK = '#1a1220';
function wrapProp(c, x, y, s, rot = -.4, foil = false) {   // a chicken gyros wrap: pita cone in paper (or foil), meat, tomato, lettuce on top
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineWidth = Math.max(1.2, s * .05); c.strokeStyle = INK;
  c.fillStyle = '#e8c890'; c.beginPath(); c.ellipse(0, -s * .62, s * .3, s * .14, 0, 0, 7); c.fill(); c.stroke();
  [['#9a5a2a', -.1], ['#d8402a', .12], ['#5aa040', -.2], ['#f4f1e6', .2]].forEach(([col, dx], k) => { c.fillStyle = col; c.beginPath(); c.arc(dx * s, -s * (.66 + .03 * (k % 2)), s * .1, 0, 7); c.fill(); });
  c.fillStyle = foil ? '#c8ccd8' : '#f4efe4'; c.beginPath(); c.moveTo(-s * .3, -s * .58); c.lineTo(s * .3, -s * .58); c.lineTo(0, s * .25); c.closePath(); c.fill(); c.stroke();
  if (!foil) { c.fillStyle = '#c8323a'; c.fillRect(-s * .2, -s * .38, s * .4, s * .08); } c.restore();
}
function plateProp(c, x, y, s) {   // a gyros plate on a wooden board: the wrap, fries, a little salad
  c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(1.5, s * .03); c.strokeStyle = INK;
  c.fillStyle = '#8a5a2e'; c.beginPath(); c.ellipse(x, y, s * .9, s * .3, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#f4f1e6'; c.beginPath(); c.ellipse(x, y - s * .06, s * .75, s * .24, 0, 0, 7); c.fill(); c.stroke();
  for (let k = 0; k < 7; k++) { c.fillStyle = '#f2c230'; c.save(); c.translate(x + s * (.25 + .05 * k), y - s * .1); c.rotate(-.6 + k * .2); c.fillRect(-s * .02, -s * .18, s * .04, s * .2); c.restore(); }
  c.fillStyle = '#5aa040'; c.beginPath(); c.arc(x - s * .4, y - s * .1, s * .1, 0, 7); c.fill(); c.fillStyle = '#d8402a'; c.beginPath(); c.arc(x - s * .3, y - s * .14, s * .06, 0, 7); c.fill();
  c.restore(); wrapProp(c, x - s * .05, y - s * .12, s * .55, -1.35);
}
function steam(c, x, y, s, t) { c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = s * .03; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let j = 0; j < 12; j++) { const yy = y - j * s * .05, xx = x + (k - 1) * s * .2 + s * .05 * sin(j * .8 + t * 4 + k); j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
function bill(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#7cc68a'; c.strokeStyle = '#2a6a3a'; c.lineWidth = 3; c.fillRect(-s, -s * .45, s * 2, s * .9); c.strokeRect(-s, -s * .45, s * 2, s * .9); c.fillStyle = '#2a6a3a'; c.beginPath(); c.arc(0, 0, s * .25, 0, 7); c.fill(); c.restore(); }
function bills(c, t, t0) { for (let k = 0; k < 9; k++) { const u = (t - t0) * .9 + k * .13, x = 160 + ((k * 211) % 760) + 60 * sin(u * 3 + k), y = 1400 - ((u * 900 + k * 170) % 1300); bill(c, x, y, 34, u * 4 + k); } }
function sweatDrops(c, p) { const r = p.h * .2, hy = p.y - p.h * .78; c.save(); c.fillStyle = 'rgba(190,230,255,.95)'; c.strokeStyle = INK; c.lineWidth = 2; for (const [dx, dy, k] of [[-.95, -.2, 0], [.98, -.35, 1], [.6, -.9, 2]]) { const ph = ((Date.now() * 0) + p.x * .01 + k * .33) % 1; const x = p.x + dx * r, y = hy + dy * r; c.beginPath(); c.moveTo(x, y - r * .2); c.quadraticCurveTo(x + r * .12, y, x, y + r * .08); c.quadraticCurveTo(x - r * .12, y, x, y - r * .2); c.fill(); c.stroke(); } c.restore(); }
function heldProp(c, p) {   // things in hands: wraps, the knife, a towel, a stack of boxes
  const h = p.h, bob = (p.bob || 0) * h, hx = s => p.x + (s > 0 ? p.handR : p.handL)[0] * h, hy = s => p.y - bob + (s > 0 ? p.handR : p.handL)[1] * h;
  if (p.id === 'wrapR') wrapProp(c, hx(1) + h * .02, hy(1) + h * .02, h * .16, .5);
  if (p.id === 'wrapL') wrapProp(c, hx(-1) - h * .02, hy(-1) + h * .02, h * .16, -.5);
  if (p.id === 'knife') { c.save(); c.translate(hx(1), hy(1)); c.rotate(-1.2); c.fillStyle = '#d8dce6'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(0, -h * .015, h * .22, h * .03); c.strokeRect(0, -h * .015, h * .22, h * .03); c.fillStyle = '#3a2418'; c.fillRect(-h * .07, -h * .02, h * .07, h * .04); c.restore(); }
  if (p.id === 'towel') { c.save(); c.fillStyle = '#f4f1e6'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(hx(1), hy(1) + h * .02, h * .09, h * .04, .2, 0, 7); c.fill(); c.stroke(); c.restore(); }
  if (p.id === 'boxes') { c.save(); c.strokeStyle = INK; c.lineWidth = 2.5; for (let k = 0; k < 4; k++) { c.fillStyle = '#c9a06a'; c.fillRect(p.x - h * .2, p.y - h * (.48 + k * .07), h * .4, h * .065); c.strokeRect(p.x - h * .2, p.y - h * (.48 + k * .07), h * .4, h * .065); c.fillStyle = '#c8323a'; c.fillRect(p.x - h * .05, p.y - h * (.47 + k * .07), h * .1, h * .045); } c.restore(); }
}

// —— the HUD (copied from the reference: two score panels, a clock, „day end”, the reveal and the lesson) ——
const CHEAP = [7, 23, 38, 52, 66, 79, 93, 106, 119, 132, 145, 157, 170, 183, 195, 208, 220, 232, 245, 257, 269, 281, 293, 300];
const PREM = [1, 3, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 27, 29, 31, 33, 35, 37, 39, 40, 42, 44, 45];
const CLOCK = ['9:00', '9:45', '10:15', '10:45', '11:15', '12:00', '12:30', '13:00', '13:45', '14:15', '14:45', '15:15', '16:00', '16:30', '17:00', '17:30', '18:15', '18:45', '19:15', '19:45', '20:30', '21:00', '21:30'];
const count = (L, t) => { const f = clamp(t / .5, 0, L.length - 1), i = Math.floor(f); return Math.floor(lerp(L[i], L[Math.min(L.length - 1, i + 1)], f - i)); };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function panel(c, x, tag, tagCol, tagInk, border, sold, profit, profCol, note) {
  const y = 96, w = 440, h = 178;
  c.save(); rr(c, x, y, w, h, 22); c.fillStyle = 'rgba(30,26,30,.88)'; c.fill(); c.lineWidth = 5; c.strokeStyle = border; c.stroke();
  c.font = '700 34px "Montserrat"'; const tw = c.measureText(tag).width + 44; rr(c, x + w / 2 - tw / 2, y - 26, tw, 52, 14); c.fillStyle = tagCol; c.fill(); c.fillStyle = tagInk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tag, x + w / 2, y + 1);
  c.font = '700 22px "Montserrat"'; c.fillStyle = '#b8b4b0'; c.fillText('ELADVA', x + 100, y + 52); c.fillText('PROFIT', x + 310, y + 52);
  c.font = '700 70px "Montserrat"'; c.fillStyle = '#ffffff'; c.fillText(String(sold), x + 100, y + 112);
  if (profit) { c.font = '700 38px "Montserrat"'; c.fillStyle = profCol; c.fillText(profit, x + 310, y + 112); } else { c.font = '700 66px "Montserrat"'; c.fillStyle = '#8a8680'; c.fillText('???', x + 310, y + 112); }
  if (note) { c.font = '700 22px "Montserrat"'; c.fillStyle = '#e8e4e0'; c.fillText(note, x + w / 2, y + 158); }
  c.restore();
}
function hud(c, t) {
  const rev = t >= 12.3, pop = rev ? 1 + .12 * (1 - ss(seg(t, 12.3, 12.55))) : 1;
  panel(c, 70, 'OLCSÓ 1500 Ft', '#e0362e', '#ffffff', '#e0362e', count(CHEAP, t), rev ? '90 000 Ft' : null, '#f2c230', rev ? '× 300 Ft profit / db' : null);
  c.save(); if (rev) { c.translate(790, 185); c.scale(pop, pop); c.translate(-790, -185); }
  panel(c, 570, 'PRÉMIUM 6000 Ft', '#f2c230', '#1a1220', rev ? '#3ad06a' : '#f2c230', count(PREM, t), rev ? '108 000 Ft' : null, '#4ae07a', rev ? '× 2400 Ft profit / db' : null); c.restore();
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (t < 11.5) { const s = CLOCK[Math.min(CLOCK.length - 1, Math.floor(t / .5))]; c.font = '700 30px "Montserrat"'; const w = c.measureText(s).width + 40; rr(c, 540 - w / 2, 318, w, 46, 12); c.fillStyle = 'rgba(30,26,30,.88)'; c.fill(); c.fillStyle = '#fff'; c.fillText(s, 540, 342); }
  else { c.font = '700 38px "Montserrat"'; const s = 'NAP VÉGE', w = c.measureText(s).width + 70; rr(c, 540 - w / 2, 316, w, 62, 14); c.fillStyle = '#e0362e'; c.fill(); c.fillStyle = '#fff'; c.fillText(s, 540, 348); }
  if (t >= 12.95) { const u = ss(seg(t, 12.95, 13.2)); c.globalAlpha = u; c.translate(540, 1560); c.scale(.9 + .1 * u, .9 + .1 * u); rr(c, -400, -125, 800, 250, 26); c.fillStyle = 'rgba(20,18,22,.92)'; c.fill();
    c.font = '700 84px "Montserrat"'; c.fillStyle = '#ffffff'; c.fillText('TÖBB ELADÁS', 0, -50); c.fillStyle = '#f2c230'; c.fillText('≠ TÖBB PROFIT', 0, 55); }
  c.restore();
}

// —— camera, projection and drawing ——
const plates = {};
function project(cam, p) {
  const m = cam.m, x = p[0], y = p[1], zz = p[2];
  const X = m[0][0] * x + m[0][1] * y + m[0][2] * zz + m[0][3], Y = m[1][0] * x + m[1][1] * y + m[1][2] * zz + m[1][3], Z = m[2][0] * x + m[2][1] * y + m[2][2] * zz + m[2][3];
  const f = cam.lens / cam.sensor * cam.h, d = Math.max(.05, -Z); return [cam.w / 2 + f * X / d, cam.h / 2 - f * Y / d, d];
}
function drawShot(c, s, t) {
  const P = plates[s.plate]; if (!P) return; const cam = P.cam, i = SHOTS.indexOf(s), t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : END;
  const z = Math.max(1920 / cam.h, 1080 / cam.w) * (1 + (s.push || 0) * ss(seg(t, s.t0, t1))), ox = cam.w / 2, oy = cam.h / 2;
  const X = p => { const [px, py, d] = project(cam, p); return [(px - ox) * z + 540, (py - oy) * z + 960, d]; };
  c.save(); c.filter = `blur(${1.0 * K}px)`; c.drawImage(P.img, -ox * z + 540, -oy * z + 960, cam.w * z, cam.h * z); c.restore();
  const list = [];
  if (s.cast) s.cast(t, (pos, Hm, props) => { const a = X(pos), b = X([pos[0], pos[1], pos[2] + Hm]); list.push({ x: a[0], y: a[1], h: a[1] - b[1], d: a[2], props }); }, X);
  list.sort((p, q) => q.d - p.d);
  for (const it of list) {
    if (it.x < -400 || it.x > 1480 || it.h < 3) continue;
    const p = { ...it.props, x: it.x, y: it.y, h: it.h * .94 }; delete p.H; const pat = p.pat === 'stain'; if (pat) delete p.pat;
    toon(c, p); if (p.id) heldProp(c, p); if (p.sweat) sweatDrops(c, p);
  }
  if (s.over) s.over(c, t, X);
  const g = c.createRadialGradient(540, 960, 650, 540, 960, 1300); g.addColorStop(0, 'rgba(4,6,24,0)'); g.addColorStop(1, 'rgba(4,6,24,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
}

(async () => {
  await document.fonts.load('700 80px "Montserrat"', 'ÁÉŐŰáéőű≠');
  await Promise.all([...new Set(SHOTS.map(s => s.plate))].map(async n => {
    try { const cam = await (await fetch(`plates/${n}.json`)).json(), img = new Image(); img.src = `plates/${n}.png`; await img.decode(); plates[n] = { cam, img }; }
    catch (e) { plates[n] = null; }
  }));
  const cv = document.getElementById('c'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  window.DUR = +(new URLSearchParams(location.search).get('dur') || END);
  window.render = t => { const c = ctx; c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#05081a'; c.fillRect(0, 0, 1080, 1920);
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t0) i++; drawShot(c, SHOTS[i], t); hud(c, t); };
  window.render(0); window.READY = true;
})();
