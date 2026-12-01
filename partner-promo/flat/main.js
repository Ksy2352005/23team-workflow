// 23 Team – Partneri együttműködés · flat motion design (user 2026-12-01: "coloured normal background; work on animations, transitions
// and icon choice; smooth and elegant"). One hero shape is always on screen and turns into the next idea (shared-element transitions);
// bold custom duotone glyphs; few elements; expo / spring easing; no text but the logo.
import { glyph, rr, starPath } from './glyphs.js';
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(u)), eInOut = u => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2; };
const eIn = u => clamp(u) ** 3;
const spring = (t, t0, d = .6) => { const u = (t - t0) / d; if (u <= 0) return 0; if (u > 3) return 1; return 1 - Math.exp(-6 * u) * Math.cos(5.2 * u); };   // gentle: one soft overshoot
const pop = (t, a, b = 1e9, d = .6) => spring(t, a, d) * (1 - eIn(seg(t, b - .32, b)));
const mixc = (a, b, u) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`; };
const NAVY = '#00113F', BLUE = '#1550b8', BLUE2 = '#082c78', TURQ = '#2ED3C6', WHITE = '#F4F7FF', PAPER = '#F4F7FF';
const PW = { fg: NAVY, acc: TURQ, bg: '#ffffff' }, PN = { fg: WHITE, acc: TURQ, bg: NAVY };

const WORDS = await (await fetch('words.json')).json();
const T = (w, n = 0) => { let k = 0; for (const x of WORDS) if (x[0].replace(/[^\wáéíóöőúüű%]/gi, '').toLowerCase().startsWith(w.toLowerCase()) && k++ === n) return x[1]; throw new Error(w); };
const LOGO = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = 'logo-23.png'; });
const tint = col => { const o = document.createElement('canvas'); o.width = LOGO.width; o.height = LOGO.height; const g = o.getContext('2d'); g.drawImage(LOGO, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return o; };
const LOGO_N = tint(NAVY), LOGO_W = tint(WHITE);

// —— a keyframed value: [[t, v, ease], ...] (ease of the segment arriving at that key) ——
function track(keys) { return t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, v1, e = eInOut] = keys[i], [t0, v0] = keys[i - 1]; if (t <= t1) { const u = e(seg(t, t0, t1)); return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], u)) : lerp(v0, v1, u); } } return keys[keys.length - 1][1]; }; }
function bgRadial(col0, col1) { const g = c.createRadialGradient(540, 820, 60, 540, 960, 1250); g.addColorStop(0, col0); g.addColorStop(1, col1); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
// soft, very slow floating light blobs: a living background
function drift(t, col, a) { c.save(); c.globalAlpha = a; for (let i = 0; i < 3; i++) { const x = 540 + 360 * Math.sin(t * .07 + i * 2.1), y = 960 + 620 * Math.sin(t * .05 + i * 1.3), R = 520 + 80 * i; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); } c.restore(); }
function shadow(blur, y, a) { c.shadowColor = `rgba(0,10,40,${a})`; c.shadowBlur = blur; c.shadowOffsetY = y; }
function tileAt(x, y, w, h, r, fill, sh = .28) { c.save(); shadow(60, 26, sh); c.fillStyle = fill; rr(c, x - w / 2, y - h / 2, w, h, r); c.fill(); c.restore(); }

// ================= the timeline =================
const S1 = T('De') - .35, S2 = T('23') - .3, S3 = T('Komplett') - .3;   // scene cuts (shared-element morphs)
// the hero tile of scene 1: grows from nothing, then becomes the white page of scene 2
const heroW = track([[.3, 0, eOut], [1.1, 430, eOut], [S1 - .45, 430], [S1 + .45, 2400, eInOut]]);
const heroR = track([[S1 - .45, 84], [S1 + .45, 0, eInOut]]);
const heroY = track([[0, 1040], [T('hírnévre') - .2, 1040], [T('hírnévre') + .5, 1120, eInOut], [S1 - .45, 1120], [S1 + .45, 960, eInOut]]);

function scene1(t) {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const lv = T('láthatóságra'), hs = T('hírnévre'), st = T('stratégiára'), out = eIn(seg(t, S1 - .6, S1 - .2));
  // visibility: three soft rings breathe out of the shop
  if (t > lv - .1 && out < 1) for (let k = 0; k < 3; k++) { const u = ((t - lv) / 2.2 + k / 3) % 1; c.save(); c.globalAlpha = (1 - u) * .32 * (1 - out); c.strokeStyle = WHITE; c.lineWidth = 3; c.beginPath(); c.arc(540, heroY(t), 260 + u * 420, 0, Math.PI * 2); c.stroke(); c.restore(); }
  // passers-by: four small people drift in; when the shop becomes visible they turn turquoise and step toward it
  [[-360, 1500], [360, 1540], [-250, 1720], [260, 1740]].forEach(([dx, y], i) => {
    const a = .9 + i * .18, s = pop(t, a, S1 - .3, .7), seen = eOut(seg(t, lv + i * .08, lv + i * .08 + .6)), x = 540 + dx * lerp(1.12, .78, seen), yy = y - 40 * seen;
    glyph(c, seen > .5 ? 'personA' : 'person', x, yy + 6 * Math.sin(t * 2 + i), 70 * s * (1 + .12 * Math.sin(Math.PI * seen)), { fg: 'rgba(244,247,255,.9)', acc: TURQ }, 1, 1 - out);
  });
  // the hero tile (white) with the shop
  const w = heroW(t), y = heroY(t), r = heroR(t);
  if (t < S1 + .5) { tileAt(540, y, w, w * (t < S1 - .45 ? 1 : lerp(1, 2400 / 2400 * 1.8, eInOut(seg(t, S1 - .45, S1 + .45)))), r, '#ffffff'); }
  const gs = Math.min(w, 430) / 430; glyph(c, 'shop', 540, y + 10, 162 * gs, PW, seg(t, .7, 1.6), 1 - eIn(seg(t, S1 - .7, S1 - .35)));
  // reputation: five stars rise into a row above the tile
  for (let i = 0; i < 5; i++) { const a = hs + i * .11, s = pop(t, a, st + .25, .55); glyph(c, 'star', 540 + (i - 2) * 128, 690 - 40 * (1 - Math.min(1, s)), 54 * s, PW); }
  // strategy: the stars fold into a line that climbs to a target
  const k = eInOut(seg(t, st, st + 1.0)), tg = pop(t, st + .8, S1 - .3, .6);
  if (k > 0 && out < 1) { c.save(); c.globalAlpha = 1 - out; c.strokeStyle = WHITE; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); const steps = 60; for (let i = 0; i <= steps * k; i++) { const u = i / steps, px = 540 + 150 * Math.sin(u * Math.PI * 1.6), py = lerp(y - 255, 420, u); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }
  glyph(c, 'target', 540 + 150 * Math.sin(Math.PI * 1.6), 420, 96 * tg, { fg: WHITE, acc: TURQ, bg: BLUE }, 1, 1 - out);
}

// scene 2 (white): a navy tile shows the brand online; it becomes the first of four tiles (time, creativity, expertise, a pro team);
// the four slide into one and that one becomes the 23 badge
const G4 = [['clock', 'időt', -165, -165], ['bulb', 'kreativitást', 165, -165], ['gear', 'szakértelmet', -165, 165], ['team', 'csapatot', 165, 165]];
function scene2(t) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const ti = T('időt'), merge = T('csapatot') + .75, m = eInOut(seg(t, merge, merge + .6));
  // the first tile: browser → shrinks into the clock slot
  const fi = eInOut(seg(t, ti - .45, ti + .15)), w0 = lerp(400, 290, fi);
  G4.forEach(([g, word, dx, dy], i) => {
    const a = T(word) - .1, s = i === 0 ? Math.min(1, spring(t, S1 + .25, .7)) : pop(t, a, 1e9, .6);
    const x = 540 + lerp(i === 0 ? lerp(0, dx, fi) : dx, 0, m), y = 960 + lerp(i === 0 ? lerp(0, dy, fi) : dy, 0, m), w = (i === 0 ? w0 : 290) * s * lerp(1, i === 0 ? 400 / w0 : .8, m);
    if (w < 1 || (i > 0 && m > .98)) return; tileAt(x, y, w, w, w * .26, NAVY, .22);
    if (i === 0 && fi < 1) glyph(c, 'browser', x, y, w * .3, PN, 1, 1 - eIn(seg(t, ti - .45, ti - .2)));
    if (m < .6) glyph(c, g, x, y, w * .3, PN, seg(t, a, a + 1.0), (i === 0 ? eOut(seg(t, ti - .2, ti + .2)) : 1) * (1 - seg(m, 0, .5)));
  });
}
// the badge: the merged navy tile rounds into a circle, the page wipes to blue from its centre, the badge turns white with the navy 23
const badgeR = track([[S2 - .5, 200], [S2 + .2, 225, eInOut], [S2 + 1.0, 240, eOut]]);
function scene3(t, under) {
  const wipe = eInOut(seg(t, S2 - .1, S2 + .75));
  if (under) under(t); c.save(); c.beginPath(); c.arc(540, 960, wipe * 1500, 0, Math.PI * 2); c.clip(); bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1); c.restore();
  const ms = T('marketingcsapat'), nc = T('ügyfeleket'), out = eIn(seg(t, S3 - .55, S3 - .15));
  // service chips orbit the badge
  const chips = ['palette', 'browser', 'camera', 'phone', 'megaphone', 'chart'];
  chips.forEach((g, i) => { const a = ms + i * .12, s = pop(t, a, S3 - .2, .6), ang = -Math.PI / 2 + i / 6 * Math.PI * 2 + (t - ms) * .16, R = 420 + 18 * Math.sin(t * 1.3 + i);
    const x = 540 + Math.cos(ang) * R, y = 960 + Math.sin(ang) * R; if (s > .01) { tileAt(x, y, 160 * s, 160 * s, 44 * s, '#ffffff', .25); glyph(c, g, x, y, 52 * s, PW); } });
  // new clients: turquoise people glide in from below and settle in an arc under the badge
  for (let i = 0; i < 5; i++) { const a = nc - .2 + i * .14, u = eOut(seg(t, a, a + 1.1)), s = pop(t, a, S3 - .2, .5), x = 540 + (i - 2) * 140, y = lerp(1990, 1610 + Math.abs(i - 2) * -30, u); glyph(c, 'personA', x, y, 66 * s, { fg: WHITE, acc: TURQ }); }
  // the badge
  const R = badgeR(t) * (1 - .08 * out), fl = eInOut(seg(t, S2 + .05, S2 + .75)), sx = Math.abs(Math.cos(Math.PI * fl)), col = fl < .5 ? NAVY : '#ffffff';
  c.save(); c.translate(540, 960); c.scale(Math.max(.02, sx), 1); c.translate(-540, -960); shadow(80, 30, .3); c.fillStyle = col; c.beginPath(); const sq = 1 - eInOut(seg(t, S2 - .5, S2 + .2)); rr(c, 540 - R, 960 - R, 2 * R, 2 * R, lerp(R, R * .52, sq)); c.fill(); c.restore();
  const lw = R * 1.1, lh = lw * LOGO.height / LOGO.width, la = fl >= .5 ? 1 : 0; c.save(); c.translate(540, 960); c.scale(Math.max(.02, sx), 1); c.translate(-540, -960); c.globalAlpha = la; c.drawImage(LOGO_N, 540 - lw / 2, 960 - lh / 2, lw, lh); c.restore();
  if (t > ms + .5) { const u = ((t - ms) / 2.6) % 1; c.save(); c.globalAlpha = (1 - u) * .35; c.strokeStyle = WHITE; c.lineWidth = 3; c.beginPath(); c.arc(540, 960, R + 20 + u * 220, 0, Math.PI * 2); c.stroke(); c.restore(); }
}
window.DUR = +(new URLSearchParams(location.search).get('dur') || 27);
window.render = t => {
  c.setTransform(K, 0, 0, K, 0, 0);
  if (t < S1 + .5) scene1(t);
  if (t >= S1 - .45 && t < S2 + .8) { if (t >= S1 + .45) scene2(t); else { c.save(); const w = heroW(t), y = heroY(t), r = heroR(t), h = lerp(w, 2400 * 1.8, eInOut(seg(t, S1 - .45, S1 + .45))); rr(c, 540 - w / 2, y - h / 2, w, h, r); c.clip(); scene2(t); c.restore(); } }
  if (t >= S2 - .1) scene3(t, t < S2 + .8 ? scene2 : null);
  if (t > window.DUR - .6) { c.fillStyle = `rgba(8,44,120,${seg(t, window.DUR - .6, window.DUR)})`; c.fillRect(0, 0, 1080, 1920); }
};
await document.fonts.load('900 80px MBlack', 'A');
window.render(0); window.READY = true;
