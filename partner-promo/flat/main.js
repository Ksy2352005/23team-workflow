// 23 Team – Partneri együttműködés · flat motion design (user 2026-12-01: "coloured normal background; work on animations, transitions
// and icon choice; smooth and elegant"). One hero shape is always on screen and turns into the next idea (shared-element transitions);
// bold custom duotone glyphs; few elements; expo / spring easing; no text but the logo.
import { glyph, rr, starPath } from './glyphs.js';
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(u)), eInOut = u => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2; };
const eIn = u => clamp(u) ** 3;
const spring = (t, t0, d = .6) => { const u = (t - t0) / d; if (window.CUE && u > -.2 && u < 1) window.CUE.add('in ' + t0.toFixed(2)); if (u <= 0) return 0; if (u > 3) return 1; return 1 - Math.exp(-6 * u) * Math.cos(5.2 * u); };   // gentle: one soft overshoot
const pop = (t, a, b = 1e9, d = .6) => { if (window.CUE && b < 1e8 && t > b - .6 && t < b) window.CUE.add('out ' + (b - .32).toFixed(2)); return spring(t, a, d) * (1 - eIn(seg(t, b - .32, b))); };
const mixc = (a, b, u) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`; };
const NAVY = '#00113F', BLUE = '#1550b8', BLUE2 = '#082c78', TURQ = '#2ED3C6', WHITE = '#F4F7FF', PAPER = '#F4F7FF';
const PW = { fg: NAVY, acc: TURQ, bg: '#ffffff' }, PN = { fg: WHITE, acc: TURQ, bg: NAVY };

const LANG = new URLSearchParams(location.search).get('lang') || 'hu';   // 'en': the English check version (user 2026-12-01)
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
  // strategy + growth (user 2026-12-01: "business growth, like a graph"): a trend line climbs to a target; on "fejlődéshez" bars rise under it
  const k = eInOut(seg(t, st, st + 1.0)), tg = pop(t, st + .8, S1 - .3, .6), fj = T('fejlődéshez');
  const TP = [[250, 760], [370, 660], [480, 700], [620, 540], [790, 400]];
  if (out < 1) TP.forEach(([px, py], i) => { const g = eOut(seg(t, fj - .25 + i * .1, fj + .35 + i * .1)); if (g <= 0) return; const h = (800 - py) * g; c.save(); c.globalAlpha = (1 - out) * (i === 4 ? .9 : .28); c.fillStyle = i === 4 ? TURQ : WHITE; rr(c, px - 30, 800 - h + 30, 60, Math.max(0, h - 30), 14); c.fill(); c.restore(); });
  if (k > 0 && out < 1) pathDraw(TP, WHITE, 11, k, 1 - out);
  glyph(c, 'target', 790, 400, 96 * tg, { fg: WHITE, acc: TURQ, bg: BLUE }, 1, 1 - out);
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

// ======================= sections 3–9 (the same language: one hero, shared-element morphs, few elements) =======================
const Q = (w, after = 0) => { after /= 1.10; for (const x of WORDS) if (x[1] >= after &&   // the `after` hints were written on the 1.0x timeline; the voice is now 1.10x (user 2026-12-01)
   x[0].replace(/[^\wáéíóöőúüű%]/gi, '').toLowerCase().startsWith(w.toLowerCase())) return x[1]; throw new Error(w + '@' + after); };
const ROW = (n, gap, i) => (i - (n - 1) / 2) * gap;
function card(x, y, w, h, r, fill = '#ffffff', sh = .24) { if (w < 1 || h < 1) return; c.save(); shadow(50, 22, sh); c.fillStyle = fill; rr(c, x - w / 2, y - h / 2, w, h, r); c.fill(); c.restore(); }
function bar(x, y, w, h, col, a = 1) { if (w <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; rr(c, x, y, w, h, h / 2); c.fill(); c.restore(); }
function dot(x, y, r, col, a = 1) { if (r <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore(); }
function ring(x, y, r, col, w, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); c.restore(); }
function arcDraw(x, y, r, col, w, u, a = 1) { if (u <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); c.stroke(); c.restore(); }
function pathDraw(pts, col, w, u, a = 1) { if (u <= 0) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  let left = L * clamp(u); c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const d = seglen[i - 1], k = Math.min(1, left / d); c.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); left -= d; } c.stroke(); c.restore(); }
function imgCard(x, y, w, h, r, s, P = PW, tone = '#e8edf7') {   // a picture: sky, a sun, two hills
  if (s <= .01) return; c.save(); c.translate(x, y); c.scale(s, s); card(0, 0, w, h, r, '#ffffff', .2); c.save(); rr(c, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, r * .7); c.clip();
  c.fillStyle = tone; c.fillRect(-w / 2, -h / 2, w, h); dot(w * .2, -h * .18, Math.min(w, h) * .1, TURQ);
  c.fillStyle = NAVY; c.beginPath(); c.moveTo(-w / 2, h / 2); c.lineTo(-w * .15, -h * .02); c.lineTo(w * .1, h * .2); c.lineTo(w * .28, h * .05); c.lineTo(w / 2, h * .3); c.lineTo(w / 2, h / 2); c.closePath(); c.fill(); c.restore(); c.restore();
}
function counter(x, y, v, size, col) { c.save(); c.font = `900 ${size}px MBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(v, x, y); c.restore(); }
const PB = { fg: WHITE, acc: TURQ, bg: BLUE };

// —— scene list: [start, draw, bed, transition from the previous scene: {type:'page', rect:(t)=>[x,y,w,h,r]} | {type:'wipe', at:[x,y]}] ——
const LATER = [];
const scene = (t0, draw, enter) => LATER.push({ t0, draw, enter });

// 3. brand identity (blue): the badge becomes a brand card; the mark is constructed on it; the palette slides out; materials fan behind it
const BR = { st: Q('márkastratégiától'), lg: Q('logótól'), vz: Q('vizuális'), gr: Q('grafikai'), end: Q('Étlapokat') - .45 };
scene(S3, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const m = eInOut(seg(t, S3, S3 + .8)), w = lerp(442, 560, m), h = lerp(442, 720, m), r = lerp(221, 56, m), y = lerp(960, 900, m);
  // graphic materials fan out behind
  [[-1, -.16], [1, .16]].forEach(([s, rot], i) => { const k = eInOut(seg(t, BR.gr + i * .12, BR.gr + .8 + i * .12)); if (k <= 0) return; c.save(); c.translate(540 + s * 250 * k, y + 40 * k); c.rotate(rot * k); card(0, 0, 400, 520, 44, '#ffffff', .2);
    bar(-150, -200, 300 * .5, 26, NAVY); bar(-150, -150, 300 * .8, 14, '#c9d1e2'); bar(-150, -120, 300 * .65, 14, '#c9d1e2'); c.fillStyle = i ? TURQ : NAVY; rr(c, -150, -70, 300, 200, 22); c.fill(); bar(-150, 160, 120, 34, i ? NAVY : TURQ); c.restore(); });
  card(540, y, w, h, r, '#ffffff', .3);
  if (m < .3) { const lw = 442 * 1.1 * .92, lh = lw * LOGO.height / LOGO.width; c.save(); c.globalAlpha = 1 - m / .3; c.drawImage(LOGO_N, 540 - lw / 2, 960 - lh / 2, lw, lh); c.restore(); }
  // strategy: a target in the corner
  glyph(c, 'target', 540 + 190, y - 270, 46 * pop(t, BR.st, 1e9, .5), PW);
  // logo construction: circles draw on, then the mark fills
  const k = seg(t, BR.lg - .4, BR.lg + 1.0); [[0, -40, 170], [-95, -80, 92], [95, -80, 92], [0, 50, 60]].forEach(([dx, dy, R], i) => arcDraw(540 + dx, y + dy, R, 'rgba(0,17,63,.22)', 4, clamp(k * 1.6 - i * .2)));
  const f = eOut(seg(t, BR.lg + .5, BR.lg + 1.1)); if (f > 0) { dot(540, y - 40, 120 * f, NAVY); dot(540 + 70, y - 95, 52 * f, TURQ); }
  // visual concept: four colour chips slide out below; a bold Aa
  [NAVY, BLUE, TURQ, '#dfe5f1'].forEach((col, i) => { const s = pop(t, BR.vz + i * .1, 1e9, .55); dot(540 + ROW(4, 108, i), y + 200, 38 * s, col); });
  const ty = eOut(seg(t, BR.vz + .5, BR.vz + 1.1)); if (ty > 0) { c.save(); c.globalAlpha = ty; counter(540, y + 290, 'Aa', 64, NAVY); c.restore(); }
});
// 4. graphic materials (white): menu, ad, banner, promo, social posts glide through a carousel; then all line up and wear one identity
const GM = [['menu', 'Étlapokat'], ['ad', 'hirdetéseket'], ['banner', 'bannereket'], ['promo', 'promóciós'], ['social', 'közösségi']];
const gmA = GM.map(([, w]) => Q(w)), UNI = Q('egységes');
function material(kind, x, y, s, uni, accent) {   // a designed piece: a header bar (turquoise once the identity is unified), content blocks
  if (s <= .01) return; const W0 = kind === 'banner' ? 230 : 300, H0 = kind === 'banner' ? 520 : kind === 'social' ? 300 : 420; c.save(); c.translate(x, y); c.scale(s, s);
  card(0, 0, W0, H0, 30, '#ffffff', .22); const hd = mixc(['#c9d1e2', '#9fb0d4', '#dfe5f1', '#b9c4dd', '#c9d1e2'][accent], TURQ, uni);
  c.fillStyle = hd; rr(c, -W0 / 2 + 16, -H0 / 2 + 16, W0 - 32, kind === 'social' ? 110 : 70, 16); c.fill();
  if (kind === 'menu') for (let i = 0; i < 5; i++) { bar(-110, -95 + i * 52, 150, 14, NAVY, .85); bar(70, -95 + i * 52, 40, 14, TURQ); }
  if (kind === 'ad') { dot(0, 10, 70, NAVY); counter(0, 14, '%', 70, '#ffffff'); bar(-80, 120, 160, 28, TURQ); }
  if (kind === 'banner') { bar(-80, -150, 160, 16, NAVY); bar(-80, -118, 120, 12, '#c9d1e2'); c.fillStyle = NAVY; rr(c, -85, -80, 170, 230, 20); c.fill(); bar(-60, 190, 120, 30, TURQ); }
  if (kind === 'promo') { glyph(c, 'star', 0, -10, 60, PW); bar(-100, 90, 200, 16, NAVY); bar(-70, 122, 140, 12, '#c9d1e2'); }
  if (kind === 'social') { glyph(c, 'heart', -80, 50, 30, PW); bar(-30, 40, 110, 14, NAVY); bar(-30, 66, 80, 12, '#c9d1e2'); }
  c.restore();
}
scene(Q('Étlapokat') - .35, t => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const lineUp = eInOut(seg(t, UNI - .5, UNI + .4)), uni = eInOut(seg(t, UNI + .2, Q('felismerhető') + .3)), out = eIn(seg(t, Q('Emellett') - .7, Q('Emellett') - .3));
  // carousel: the newest piece sits large in the centre, earlier ones step back to the left; then all five line up small in a row
  let cur = 0; gmA.forEach((a, i) => { if (t > a - .2) cur = i; });
  GM.forEach(([kind], i) => { const a = gmA[i] - .2, s0 = spring(t, a, .7); if (s0 <= .01) return;
    const d = cur - i, slide = eInOut(seg(t, (gmA[cur] || a) - .2, (gmA[cur] || a) + .4)), back = d > 0 ? (d - 1 + slide) : 0;
    const cx = 540 - back * 210 - (d > 0 ? 0 : 0), cy = 930 + back * 30, cs = (d > 0 ? lerp(1.25, .7, Math.min(1, back)) * Math.pow(.85, Math.max(0, back - 1)) : 1.25) * s0;
    const ax = 540 + ROW(5, 196, i), ay = 960, as = .58;
    material(kind, lerp(cx, ax, lineUp), lerp(cy, ay, lineUp), lerp(cs, as, lineUp) * (1 - out), uni, i);
  });
  const ck = pop(t, Q('felismerhető') + .1, Q('Emellett') - .3, .55); if (ck > .01) { dot(540, 1220, 60 * ck, TURQ); pathDraw([[515, 1222], [534, 1240], [568, 1204]], '#ffffff', 12, seg(t, Q('felismerhető') + .3, Q('felismerhető') + .7)); }
}, { type: 'page', rect: t => { const y = 900, k = 1; return [540, y, 560, 720, 56]; } });
// 5. websites, booking, web shop (blue) — user 2026-12-01: "actual website mock-ups on phone and laptop, showing dates and booking and
// confirmation, showing product sales increasing". A laptop builds a real-looking site; a phone shows it on mobile, then a customer books a
// date and a time and gets a confirmation (the laptop receives the booking); then a product goes into the cart and a sales chart climbs.
const WB = { in: Q('Emellett'), web: Q('weboldalakat'), book: Q('foglalási'), shop: Q('webáruházakat'), dev: Q('tervezünk'), mob: Q('bemutathassák'), recv: Q('foglalásokat'), sell: Q('értékesíthessék') };
const LX = 540, LY = 760, SW = 800, SH = 500, SX = LX - SW / 2, SY = LY - 270 + 26;   // laptop: inner screen top-left (SX, SY), 800×500
const PX = 830, PY = 1400, PSW = 238, PSH = 500;                                          // phone: centre, inner screen size
function txt(s, x, y, size, col, al = 'center', font = 'Montserrat', wt = 700) { c.save(); c.font = `${wt} ${size}px ${font}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function cursorAt(x, y, a, press = 0) { if (a <= .01) return; c.save(); c.globalAlpha = a; c.translate(x, y); const s = 1.5 * (1 - .12 * press); c.scale(s, s); shadow(10, 4, .3);
  c.fillStyle = '#ffffff'; c.strokeStyle = NAVY; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(8, 23); c.lineTo(14, 36); c.lineTo(19, 34); c.lineTo(13, 21); c.lineTo(23, 21); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.stroke(); c.restore(); }
function tap(x, y, t0, t) { const u = seg(t, t0, t0 + .5); if (u <= 0 || u >= 1) return; ring(x, y, 14 + 34 * eOut(u), TURQ, 5, 1 - u); dot(x, y, 16 * (1 - u), TURQ, .6 * (1 - u)); }
function product(kind, x, y, s) {   // simple product shapes on a soft photo tile
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 0) { c.fillStyle = NAVY; rr(c, -26, -40, 52, 86, 16); c.fill(); c.fillStyle = TURQ; rr(c, -12, -58, 24, 22, 6); c.fill(); c.fillStyle = '#ffffff'; rr(c, -18, -6, 36, 26, 6); c.fill(); }          // a bottle
  else if (kind === 1) { c.fillStyle = TURQ; rr(c, -40, -24, 80, 70, 12); c.fill(); c.strokeStyle = NAVY; c.lineWidth = 8; c.beginPath(); c.arc(0, -24, 20, Math.PI, 0); c.stroke(); }      // a bag
  else { c.fillStyle = NAVY; rr(c, -34, -30, 60, 70, 14); c.fill(); c.strokeStyle = NAVY; c.lineWidth = 9; c.beginPath(); c.arc(28, 4, 16, -Math.PI / 2, Math.PI / 2); c.stroke(); dot(-4, -40, 9, TURQ); }   // a mug
  c.restore(); }
const PRICE = LANG === 'en' ? ['€24', '€39', '€18'] : ['8 990 Ft', '14 900 Ft', '6 490 Ft'];
scene(WB.in - .35, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const ls = spring(t, WB.in - .15, .8); if (ls < .01) return;
  // —— the laptop ——
  c.save(); c.translate(LX, LY); c.scale(ls, ls); c.translate(-LX, -LY);
  card(LX, LY, SW + 44, SH + 64, 34, '#0a1745', .35);                                   // lid
  c.fillStyle = '#dfe6f3'; c.beginPath(); c.moveTo(LX - 470, LY + 296); c.lineTo(LX + 470, LY + 296); c.lineTo(LX + 440, LY + 324); c.lineTo(LX - 440, LY + 324); c.closePath(); c.fill();   // base
  c.fillStyle = '#c3cde0'; rr(c, LX - 470, LY + 290, 940, 12, 6); c.fill(); c.fillStyle = '#b4bfd6'; rr(c, LX - 70, LY + 290, 140, 8, 4); c.fill();
  c.save(); rr(c, SX, SY, SW, SH, 10); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(SX, SY, SW, SH);
  // scroll: 0 = top (hero + services), 1 = the shop section
  const sc = 430 * (eInOut(seg(t, WB.shop - .1, WB.shop + .6)) - eInOut(seg(t, WB.mob - .3, WB.mob + .3)) + eInOut(seg(t, WB.sell - .25, WB.sell + .35)));
  const b = k => eOut(seg(t, WB.web + k, WB.web + k + .55));                               // build-on of each block
  c.save(); c.translate(SX, SY);
  // browser bar + nav (fixed)
  c.fillStyle = '#eef2f9'; c.fillRect(0, 0, SW, 40); [20, 40, 60].forEach(x => dot(x, 20, 6, '#c9d1e2')); bar(200, 12, 400, 16, '#ffffff');
  c.save(); c.globalAlpha = b(0); dot(40, 70, 15, NAVY); dot(40, 70, 6, TURQ); bar(64, 63, 90, 14, NAVY); [0, 1, 2, 3].forEach(i => bar(400 + i * 72, 64, 52, 12, '#c3cde0')); c.restore();
  const cartPop = 1 + .3 * Math.exp(-Math.max(0, t - (WB.sell + .75)) * 7) * (t > WB.sell + .75 ? 1 : 0);
  glyph(c, 'cart', 755, 70, 17 * b(0) * cartPop, { fg: NAVY, acc: TURQ });
  const nCart = t < WB.sell + .75 ? 0 : Math.min(99, 1 + Math.floor(Math.max(0, t - (WB.sell + 1.6)) * 14));
  if (nCart) { dot(774, 56, 12, TURQ); txt(String(nCart), 774, 57, 13, NAVY); }
  c.save(); c.beginPath(); c.rect(0, 100, SW, SH - 100); c.clip(); c.translate(0, -sc);
  // hero
  c.save(); c.globalAlpha = b(.1); c.fillStyle = NAVY; rr(c, 20, 112 + 20 * (1 - b(.1)), 760, 214, 18); c.fill();
  bar(56, 160, 300 * b(.25), 26, '#ffffff'); bar(56, 198, 220 * b(.3), 26, '#ffffff'); bar(56, 242, 250 * b(.35), 12, 'rgba(255,255,255,.45)'); bar(56, 270, 150 * b(.4), 36, TURQ); c.restore();
  imgCard(590, 219, 300, 172, 16, b(.3), PW, '#dbe4f3');
  // services: three cards (they lift when the voice says "showcase their services")
  ['bulb', 'target', 'star'].forEach((g, i) => { const k = b(.45 + i * .1), x = 20 + i * 260, hv = eInOut(seg(t, WB.mob + .2 + i * .35, WB.mob + .45 + i * .35)) * (1 - eInOut(seg(t, WB.mob + .6 + i * .35, WB.mob + .85 + i * .35)));
    if (k < .01) return; c.save(); c.globalAlpha = k; c.translate(0, 18 * (1 - k) - 12 * hv); if (hv > .01) shadow(30, 14, .25 * hv); c.fillStyle = hv > .5 ? '#ffffff' : '#eef2f9'; rr(c, x, 346, 240, 140, 18); c.fill(); c.restore();
    c.save(); c.globalAlpha = k; c.translate(0, 18 * (1 - k) - 12 * hv); glyph(c, g, x + 52, 400, 26, PW); bar(x + 96, 384, 110, 14, NAVY); bar(x + 96, 410, 80, 10, '#c3cde0'); bar(x + 30, 446, 180, 10, '#dfe6f3'); c.restore(); });
  // shop section
  bar(20, 530, 190, 22, NAVY); bar(20, 562, 120, 10, '#c3cde0');
  for (let i = 0; i < 3; i++) { const x = 20 + i * 260, picked = i === 1 && t > WB.sell + .2 && t < WB.sell + .9;
    c.fillStyle = '#eef2f9'; rr(c, x, 590, 240, 300, 18); c.fill(); c.fillStyle = ['#dbe4f3', '#e6f7f5', '#e3e8f2'][i]; rr(c, x + 12, 602, 216, 170, 12); c.fill();
    if (!(i === 1 && t > WB.sell + .25 && t < WB.sell + .8)) product(i, x + 120, 690, 1);
    txt(PRICE[i], x + 24, 820, 24, NAVY, 'left'); const pr = i === 1 ? 1 + .25 * Math.exp(-Math.max(0, t - WB.sell - .2) * 9) * (t > WB.sell + .2 ? 1 : 0) : 1; dot(x + 200, 840, 22 * pr, picked ? NAVY : TURQ); txt('+', x + 200, 841, 30, '#ffffff'); bar(x + 24, 846, 100, 10, '#c3cde0'); }
  c.restore();
  // the product flies into the cart
  { const u = eInOut(seg(t, WB.sell + .25, WB.sell + .8)); if (u > 0 && u < 1) { const x = lerp(400, 755, u), y = lerp(690 - sc, 70, u) - 120 * Math.sin(Math.PI * u); product(1, x, y, lerp(1, .3, u)); } }
  // the business receives the booking: a toast on the laptop
  { const k = spring(t, WB.recv + 1.75, .6); if (k > .01) { const x = SW - 20 - 300 * k + 300 * 0, y = 112; c.save(); c.globalAlpha = Math.min(1, k); shadow(30, 12, .25); c.fillStyle = '#ffffff'; rr(c, lerp(SW + 10, SW - 320, Math.min(1.05, k)), y, 300, 90, 18); c.fill(); c.restore();
    const tx = lerp(SW + 10, SW - 320, Math.min(1.05, k)); dot(tx + 46, y + 45, 26, TURQ); pathDraw([[tx + 34, y + 46], [tx + 43, y + 55], [tx + 59, y + 37]], '#ffffff', 6, seg(t, WB.recv + 1.9, WB.recv + 2.2)); txt('12 · 14:00', tx + 86, y + 34, 26, NAVY, 'left'); bar(tx + 86, y + 56, 150, 10, '#c3cde0'); } }
  c.restore(); c.restore();
  // the cursor (designing, then showing the services, then adding a product to the cart)
  { const cx = track([[WB.dev - .3, 960], [WB.dev + .3, 700, eOut], [WB.mob, 640], [WB.mob + .3, SX + 140, eInOut], [WB.mob + .65, SX + 400, eInOut], [WB.mob + 1.0, SX + 660, eInOut], [WB.sell - .3, SX + 660], [WB.sell + .15, SX + 480, eInOut]]);
    const cy = track([[WB.dev - .3, 1150], [WB.dev + .3, SY + 250, eOut], [WB.mob, SY + 250], [WB.mob + .3, SY + 430, eInOut], [WB.sell - .3, SY + 430], [WB.sell + .15, SY + 840 - 430, eInOut]]);
    const a = eOut(seg(t, WB.dev - .3, WB.dev + .1)) * (1 - eIn(seg(t, WB.recv - .5, WB.recv - .1))) + eOut(seg(t, WB.sell - .3, WB.sell)) * (1 - eIn(seg(t, WB.sell + 1.2, WB.sell + 1.6)));
    const press = Math.exp(-Math.pow((t - WB.sell - .2) / .08, 2)); cursorAt(cx(t), cy(t), Math.min(1, a), press); }
  c.restore();
  // —— the phone: the same site on mobile → booking calendar → time → confirmation ——
  const ps = spring(t, WB.web + .5, .7); if (ps > .01) { c.save(); c.translate(PX, PY); c.scale(ps * 1.3, ps * 1.3);
    card(0, 0, PSW + 26, PSH + 26, 46, '#0a1745', .4); c.save(); rr(c, -PSW / 2, -PSH / 2, PSW, PSH, 36); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-PSW / 2, -PSH / 2, PSW, PSH); c.translate(-PSW / 2, -PSH / 2);
    const m1 = eInOut(seg(t, WB.book - .1, WB.book + .45)), m2 = eInOut(seg(t, WB.recv + 1.35, WB.recv + 1.75));
    // screen 0: mobile site (slides left as the calendar comes in)
    if (m1 < 1) { c.save(); c.translate(-PSW * m1, 0); dot(28, 46, 10, NAVY); bar(46, 40, 60, 12, NAVY); [0, 1, 2].forEach(i => bar(176, 36 + i * 8, 34, 4, NAVY)); c.fillStyle = NAVY; rr(c, 12, 72, PSW - 24, 170, 16); c.fill(); bar(28, 104, 130, 16, '#ffffff'); bar(28, 130, 90, 16, '#ffffff'); bar(28, 196, 90, 26, TURQ);
      for (let i = 0; i < 2; i++) { c.fillStyle = '#eef2f9'; rr(c, 12, 258 + i * 110, PSW - 24, 96, 14); c.fill(); glyph(c, ['bulb', 'target'][i], 52, 306 + i * 110, 20, PW); bar(84, 290 + i * 110, 100, 12, NAVY); bar(84, 312 + i * 110, 70, 9, '#c3cde0'); } c.restore(); }
    // screen 1: the booking calendar, then the times
    if (m1 > 0 && m2 < 1) { c.save(); c.translate(PSW * (1 - m1) - PSW * m2, 0);
      c.fillStyle = NAVY; c.fillRect(0, 0, PSW, 84); bar(70, 40, 98, 16, '#ffffff'); pathDraw([[34, 40], [26, 48], [34, 56]], '#ffffff', 5, 1); pathDraw([[204, 40], [212, 48], [204, 56]], '#ffffff', 5, 1);
      const pick = t > WB.recv + .05, tm = eOut(seg(t, WB.recv + .35, WB.recv + .8));
      for (let d = 1; d <= 28; d++) { const col = (d - 1) % 7, row = Math.floor((d - 1) / 7), x = 22 + col * 32.3, y = 112 + row * 40 - 60 * tm * 0, k = eOut(seg(t, WB.book + .1 + d * .012, WB.book + .45 + d * .012));
        if (d === 12 && pick) dot(x, y, 16 * (1 + .2 * Math.exp(-(t - WB.recv - .05) * 9)), TURQ); c.save(); c.globalAlpha = k; txt(String(d), x, y + 1, 15, d === 12 && pick ? '#ffffff' : (col > 4 ? '#9aa6c0' : NAVY)); c.restore(); }
      tap(22 + 4 * 32.3, 152, WB.recv, t);
      ['10:00', '11:30', '14:00'].forEach((s, i) => { const k = eOut(seg(t, WB.recv + .35 + i * .08, WB.recv + .75 + i * .08)); if (k <= 0) return; const sel = i === 2 && t > WB.recv + .85, y = 282 + i * 52 + 30 * (1 - k);
        c.save(); c.globalAlpha = k; c.fillStyle = sel ? TURQ : '#eef2f9'; rr(c, 16, y, PSW - 32, 42, 21); c.fill(); txt(s, PSW / 2, y + 22, 18, NAVY); c.restore(); });
      tap(PSW / 2, 282 + 2 * 52 + 21, WB.recv + .85, t);
      const bk = eOut(seg(t, WB.recv + .6, WB.recv + 1.0)); if (bk > 0) { const pr = Math.exp(-Math.pow((t - WB.recv - 1.2) / .07, 2)); c.save(); c.globalAlpha = bk; c.fillStyle = NAVY; rr(c, 16 + 6 * pr, 446 + 3 * pr, PSW - 32 - 12 * pr, 40, 20); c.fill(); pathDraw([[PSW / 2 - 14, 466], [PSW / 2 - 3, 476], [PSW / 2 + 15, 456]], '#ffffff', 5, 1); c.restore(); tap(PSW / 2, 466, WB.recv + 1.15, t); }
      c.restore(); }
    // screen 2: confirmed
    if (m2 > 0) { c.save(); c.translate(PSW * (1 - m2), 0); const k = spring(t, WB.recv + 1.6, .7);
      dot(PSW / 2, 170, 70 * k, TURQ); pathDraw([[PSW / 2 - 30, 172], [PSW / 2 - 8, 194], [PSW / 2 + 32, 150]], '#ffffff', 12, seg(t, WB.recv + 1.8, WB.recv + 2.15));
      for (let n = 0; n < 2; n++) { const u = seg(t, WB.recv + 1.7 + n * .25, WB.recv + 2.6 + n * .25); if (u > 0 && u < 1) ring(PSW / 2, 170, 70 + 60 * eOut(u), TURQ, 4, (1 - u) * .7); }
      const ck = eOut(seg(t, WB.recv + 2.0, WB.recv + 2.5)); c.save(); c.globalAlpha = ck; c.fillStyle = NAVY; rr(c, 30, 280 + 20 * (1 - ck), PSW - 60, 52, 26); c.fill(); txt('12 · 14:00', PSW / 2, 307 + 20 * (1 - ck), 20, '#ffffff'); bar(50, 360, PSW - 100, 12, '#c3cde0'); bar(70, 384, PSW - 140, 12, '#dfe6f3'); c.restore(); c.restore(); }
    c.restore(); c.fillStyle = '#0a1745'; rr(c, -40, -PSH / 2 + 4, 80, 18, 9); c.fill(); c.restore(); }
  // —— sales climbing: a card with a rising chart and an order counter ——
  const ss = spring(t, WB.sell + .9, .8); if (ss > .01) { const x = 330, y = 1440; c.save(); c.translate(x, y); c.scale(ss * 1.15, ss * 1.15); card(0, 0, 440, 360, 40, '#ffffff', .3);
    const g = eInOut(seg(t, WB.sell + 1.1, WB.sell + 3.6)), n = Math.round(248 * g);
    glyph(c, 'cart', -150, -112, 30, { fg: NAVY, acc: TURQ }); c.fillStyle = TURQ; c.beginPath(); c.moveTo(-80, -100); c.lineTo(-62, -128); c.lineTo(-44, -100); c.closePath(); c.fill(); txt(String(n), -30, -112, 54, NAVY, 'left', 'MBlack', 900);
    const pts = [[-170, 130], [-110, 110], [-50, 118], [10, 70], [70, 50], [130, -10], [170, -40]].map(([px, py]) => [px, lerp(130, py, eOut(seg(t, WB.sell + 1.1, WB.sell + 2.2)))]);
    for (let i = 0; i < pts.length; i++) { const k = eOut(seg(t, WB.sell + 1.1 + i * .22, WB.sell + 1.6 + i * .22)); if (k > 0) { const h = (150 - pts[i][1]) * k; c.fillStyle = i === pts.length - 1 ? TURQ : '#e3e9f5'; rr(c, pts[i][0] - 16, 150 - h, 32, h, 8); c.fill(); } }
    pathDraw(pts, TURQ, 8, g); const e = pts[pts.length - 1]; if (g > .98) dot(e[0], e[1], 12, NAVY);
    c.restore(); }
}, { type: 'wipe', at: [540, 1220] });
// 6. photo & video (white): a camera flashes, photos fan out; the frame becomes a product shot, an ad video, a vertical reel; then the production line
const PV = { ph: Q('fotókat'), vid: Q('videókat'), prod: Q('termékfotózástól'), ad: Q('reklámvideóktól'), reel: Q('reelsvideók'), pro: Q('professzionális', 79), full: Q('teljes', 82) };
scene(Q('Professzionális', 65) - .35, t => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const out1 = eIn(seg(t, PV.prod - .6, PV.prod - .2));
  const cs = spring(t, PV.ph - .9, .8) * (1 - out1); if (cs > .01) { card(540, 980, 330 * cs, 330 * cs, 84 * cs, NAVY, .3); glyph(c, 'camera', 540, 985, 120 * cs, PN); }
  const fl = Math.exp(-Math.pow((t - PV.ph) / .09, 2)) + Math.exp(-Math.pow((t - PV.pro) / .09, 2)); if (fl > .01) { c.save(); c.globalAlpha = fl * .8; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  // photos and a video card fan out above the camera
  [[-1, PV.ph + .1, 'img'], [0, PV.vid, 'vid'], [1, PV.ph + .35, 'img']].forEach(([s, a, k], i) => { const u = eOut(seg(t, a, a + .8)), sc = spring(t, a, .6) * (1 - out1); if (sc < .01) return; const x = 540 + s * 290 * u, y = 980 - 470 * u;
    c.save(); c.translate(x, y); c.rotate(s * .12 * u); if (k === 'img') imgCard(0, 0, 260, 220, 28, sc); else { card(0, 0, 260 * sc, 220 * sc, 28 * sc, NAVY, .25); glyph(c, 'play', 0, 0, 0, PN); c.fillStyle = TURQ; c.beginPath(); c.moveTo(-26 * sc, -36 * sc); c.lineTo(40 * sc, 0); c.lineTo(-26 * sc, 36 * sc); c.closePath(); c.fill(); } c.restore(); });
  // the frame: product shot → ad video (16:9) → reel (9:16)
  const f0 = spring(t, PV.prod - .2, .7); if (f0 < .01) return;
  const toAd = eInOut(seg(t, PV.ad - .1, PV.ad + .5)), toReel = eInOut(seg(t, PV.reel - .1, PV.reel + .5)), out2 = eIn(seg(t, PV.full - .5, PV.full - .1));
  const fw = lerp(lerp(560, 760, toAd), 400, toReel) * f0 * (1 - out2), fh = lerp(lerp(560, 430, toAd), 700, toReel) * f0 * (1 - out2), fx = 540, fy = 930;
  if (fw > 1) { card(fx, fy, fw, fh, 40, toAd > .5 ? NAVY : '#eef2f9', .25);
    if (toAd < .5) { const k = 1 - toAd * 2; dot(fx, fy + 120, 150 * k, '#dfe5f1'); c.save(); c.globalAlpha = k; c.fillStyle = NAVY; rr(c, fx - 55, fy - 110, 110, 220, 30); c.fill(); c.fillStyle = TURQ; rr(c, fx - 30, fy - 150, 60, 50, 12); c.fill(); c.restore();
      const br = 1 - toAd; c.save(); c.globalAlpha = br; c.strokeStyle = TURQ; c.lineWidth = 10; c.lineCap = 'round'; const bx = fw / 2 - 40, by = fh / 2 - 40, L = 60; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.beginPath(); c.moveTo(fx + sx * bx, fy + sy * (by - L)); c.lineTo(fx + sx * bx, fy + sy * by); c.lineTo(fx + sx * (bx - L), fy + sy * by); c.stroke(); }); c.restore(); }
    else { const k = (toAd - .5) * 2; c.save(); c.globalAlpha = k; c.fillStyle = TURQ; c.beginPath(); c.moveTo(fx - 40, fy - 56); c.lineTo(fx + 60, fy); c.lineTo(fx - 40, fy + 56); c.closePath(); c.fill(); bar(fx - fw / 2 + 50, fy + fh / 2 - 50, (fw - 100), 10, 'rgba(255,255,255,.25)'); bar(fx - fw / 2 + 50, fy + fh / 2 - 50, (fw - 100) * ((t * .2) % 1), 10, TURQ); c.restore();
      if (toReel > .3) for (let i = 0; i < 4; i++) { const u = ((t - PV.reel) * .45 + i / 4) % 1; glyph(c, 'heart', fx + fw / 2 - 60 + 20 * Math.sin(u * 6 + i), fy + fh / 2 - 90 - u * 380, 28 * (1 - u * .4), PW, 1, (1 - u) * (toReel - .3)); } } }
  // the whole production: idea → shoot → edit → publish, a line that runs through them
  const pp = ['bulb', 'camera', 'play', 'heart'], pa = PV.full - .1; if (t > pa) { const u = seg(t, pa, pa + 1.6); pathDraw([[540 - 330, 960], [540 + 330, 960]], NAVY, 6, u, .25);
    pp.forEach((g, i) => { const s = pop(t, pa + i * .25, 1e9, .55); const x = 540 + ROW(4, 220, i); card(x, 960, 150 * s, 150 * s, 42 * s, i === 3 ? TURQ : NAVY, .25); glyph(c, g, x, 960, 46 * s, i === 3 ? { fg: NAVY, acc: '#ffffff', bg: TURQ } : PN); }); }
}, { type: 'page', rect: t => [540, 960, 1400, 2400, 0] });
// 7. social media management (blue): one phone; plan → publish; the calendar fills, posts fly in, people react, followers grow
const SM = { plan: Q('tervezéstől'), pub: Q('publikálásig'), idea: Q('Kitaláljuk'), cal: Q('tartalomnaptárat'), make: Q('fotókat', 95), txt: Q('megírjuk'), post: Q('publikáljuk'), page: Q('oldalakat'), fol: Q('követőkkel'), grow: Q('növeljük') };
scene(Q('közösségi', 85) - .55, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const ps = spring(t, Q('közösségi', 85) - .3, .8); if (ps < .01) return; const px = 540, py = 980, pw = 420 * ps, ph = 820 * ps;
  card(px, py, pw, ph, 64 * ps, '#ffffff', .32); c.save(); c.translate(px, py); c.scale(ps, ps);
  const view = t < SM.cal - .1 ? 0 : t < SM.post - .1 ? 1 : 2;
  if (view === 0) { const k = eOut(seg(t, SM.plan - .2, SM.pub + .6)); dot(0, -250, 64, NAVY); dot(0, -250, 26, TURQ); bar(-110, -150, 220, 20, NAVY); bar(-80, -116, 160, 14, '#c9d1e2'); card(-95, 60, 140, 140, 38, '#eef2f9', 0); glyph(c, 'calendar', -95, 60, 44, PW); card(95, 60, 140, 140, 38, k > .95 ? TURQ : '#eef2f9', 0); glyph(c, 'heart', 95, 62, 40 * eOut(seg(t, SM.pub, SM.pub + .4)), { fg: NAVY, acc: k > .95 ? '#ffffff' : TURQ }); bar(-110, 190, 220, 14, '#eef2f9'); bar(-110, 190, 220 * k, 14, TURQ); }
  if (view === 1) { const k = seg(t, SM.cal, SM.cal + 2.2); for (let i = 0; i < 20; i++) { const x = -150 + (i % 4) * 100, y = -260 + Math.floor(i / 4) * 100; c.fillStyle = '#eef2f9'; rr(c, x - 40, y - 40, 80, 80, 16); c.fill(); if (i < k * 20) { const g = eOut(clamp(k * 20 - i)); c.fillStyle = [NAVY, TURQ, BLUE][i % 3]; c.globalAlpha = g; rr(c, x - 40 * g, y - 40 * g, 80 * g, 80 * g, 16); c.fill(); c.globalAlpha = 1; } }
    const tx = seg(t, SM.txt, SM.txt + 1.0); if (tx > 0) { c.fillStyle = '#ffffff'; c.save(); shadow(30, 12, .2); rr(c, -170, 240, 340, 110, 22); c.fill(); c.restore(); bar(-140, 266, 270 * tx, 14, NAVY); bar(-140, 296, 200 * clamp(tx * 1.5 - .5), 14, '#c9d1e2'); } }
  if (view === 2) { const k = seg(t, SM.post, SM.post + 1.6); for (let i = 0; i < 5; i++) { dot(-150 + i * 75, -310, 30, i < k * 6 ? TURQ : '#eef2f9'); ring(-150 + i * 75, -310, 36, TURQ, 4, i < k * 6 ? 1 : 0); }
    for (let i = 0; i < 9; i++) { const x = -125 + (i % 3) * 125, y = -180 + Math.floor(i / 3) * 125, g = eOut(clamp(k * 9 - i)); c.fillStyle = '#eef2f9'; rr(c, x - 55, y - 55, 110, 110, 14); c.fill(); c.fillStyle = [NAVY, TURQ, BLUE][i % 3]; c.globalAlpha = g; rr(c, x - 55, y - 55, 110, 110, 14); c.fill(); c.globalAlpha = 1; }
    const fk = eInOut(seg(t, SM.grow, SM.grow + 1.8)), n = Math.round(lerp(1240, 12400, fk)); counter(0, 250, n.toLocaleString(LANG === 'en' ? 'en-US' : 'hu-HU'), 52, NAVY); pathDraw([[-140, 340], [-60, 320], [20, 300], [80, 270], [140, 220]], TURQ, 10, fk); }
  c.restore();
  // ideas, photos / videos / graphics around the phone (they fly into it when the posts go out)
  const fly = eIn(seg(t, SM.post - .2, SM.post + .4));
  glyph(c, 'bulb', px - 330, py - 420, 70 * pop(t, SM.idea - .1, SM.cal + .2, .55), PB);
  [['camera', -1], ['play', 0], ['palette', 1]].forEach(([g, s], i) => { const a = SM.make + i * .7, k = pop(t, a, 1e9, .55) * (1 - fly); if (k < .01) return; const x = lerp(px + 340, px, fly), y = lerp(py - 220 + i * 220, py, fly); card(x, y, 150 * k, 150 * k, 42 * k, '#ffffff', .25); glyph(c, g, x, y, 46 * k, PW); });
  // community: hearts and chat dots rise beside the phone
  if (t > SM.fol - .3) for (let i = 0; i < 6; i++) { const u = ((t - SM.fol) * .4 + i / 6) % 1, side = i % 2 ? 1 : -1; glyph(c, i % 2 ? 'heart' : 'personA', px + side * (300 + 30 * Math.sin(u * 5 + i)), py + 300 - u * 700, 34, { fg: WHITE, acc: TURQ, bg: BLUE }, 1, Math.sin(u * Math.PI)); }
}, { type: 'wipe', at: [540, 960] });
// 8. ads (white): a megaphone; five platform chips; budget dial; the best creatives are picked; one ad reshapes for each platform; reach ripples through a crowd
const AD = { meta: Q('Meta'), ig: Q('Instagram'), fb: Q('Facebook'), tt: Q('TikTok'), yt: Q('YouTube'), bud: Q('reklámköltségkeretet'), str: Q('stratégiát'), pick: Q('leghatékonyabb'), fit: Q('platformokhoz'), aw: Q('ismertségének'), keep: Q('kapcsolattartásban') };
const PLAT = [['meta', '#2f6fe4', AD.meta], ['ig', '#d6407a', AD.ig], ['fb', '#1f5fd0', AD.fb], ['tt', '#111318', AD.tt], ['yt', '#e2283a', AD.yt]];
function platGlyph(k, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 10; c.lineCap = 'round';
  if (k === 'meta') { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, x2 = 34 * Math.sin(a), y2 = 18 * Math.sin(a) * Math.cos(a); i ? c.lineTo(x2, y2) : c.moveTo(x2, y2); } c.stroke(); }
  if (k === 'ig') { rr(c, -30, -30, 60, 60, 18); c.stroke(); c.beginPath(); c.arc(0, 0, 13, 0, 7); c.stroke(); dot(19, -19, 5, '#ffffff'); }
  if (k === 'fb') { c.font = '900 72px MBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('f', 2, 6); }
  if (k === 'tt') { c.beginPath(); c.moveTo(6, -32); c.lineTo(6, 16); c.stroke(); c.beginPath(); c.arc(-8, 18, 14, 0, 7); c.fill(); c.beginPath(); c.moveTo(6, -32); c.quadraticCurveTo(14, -16, 30, -14); c.stroke(); }
  if (k === 'yt') { c.beginPath(); c.moveTo(-14, -18); c.lineTo(20, 0); c.lineTo(-14, 18); c.closePath(); c.fill(); }
  c.restore(); }
scene(Q('Reklámkampányokat') - .35, t => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const ms = spring(t, Q('Reklámkampányokat') - .1, .8), shrink = eInOut(seg(t, AD.bud - .5, AD.bud)), my = lerp(960, 560, shrink), msz = lerp(330, 200, shrink), out = eIn(seg(t, AD.aw - .7, AD.aw - .3));
  card(540, my, msz * ms * (1 - out), msz * ms * (1 - out), msz * .26, NAVY, .28); glyph(c, 'megaphone', 540, my, msz * .34 * ms * (1 - out), PN);
  PLAT.forEach(([k, col, a], i) => { const s = pop(t, a - .05, AD.bud - .3, .55), x = 540 + ROW(5, 176, i), y = 1300 - 26 * Math.sin(Math.PI * i / 4); card(x, y, 140 * s, 140 * s, 38 * s, col, .25); platGlyph(k, x, y, s); });
  // budget dial + strategy target
  const bs = pop(t, AD.bud - .1, AD.pick - .3, .6); if (bs > .01) { card(380, 1060, 260 * bs, 260 * bs, 60 * bs, '#ffffff', .22); c.save(); c.translate(380, 1080); c.scale(bs, bs); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = '#eef2f9'; c.beginPath(); c.arc(0, 0, 80, Math.PI, 0); c.stroke(); c.strokeStyle = TURQ; c.beginPath(); c.arc(0, 0, 80, Math.PI, Math.PI + Math.PI * .7 * eOut(seg(t, AD.bud + .2, AD.bud + 1.3))); c.stroke(); c.restore(); }
  const ts = pop(t, AD.str - .1, AD.pick - .3, .6); if (ts > .01) { card(700, 1060, 260 * ts, 260 * ts, 60 * ts, '#ffffff', .22); glyph(c, 'target', 700, 1060, 80 * ts, PW); }
  // creatives: six cards, two are picked (they lift, turn turquoise-framed, get a check); then one becomes three formats
  const fit = eInOut(seg(t, AD.fit - .2, AD.fit + .6));
  for (let i = 0; i < 6; i++) { const a = AD.pick - .3 + i * .08, s = pop(t, a, AD.aw - .3, .55); if (s < .01) continue; const best = i === 1 || i === 4, lift = best ? eOut(seg(t, AD.pick + .6, AD.pick + 1.1)) : 0, dim = best ? 1 : 1 - .6 * eOut(seg(t, AD.pick + .6, AD.pick + 1.1));
    const x = 540 + ROW(3, 220, i % 3), y = 1050 + Math.floor(i / 3) * 250 - 30 * lift; const gone = 1 - fit;
    c.save(); c.globalAlpha = dim * gone; imgCard(x, y, 190, 210, 24, s * (1 + .08 * lift) * (best ? 1 : gone)); c.restore(); if (best && lift > .01 && fit < .3) { dot(x + 80, y - 90, 26 * lift, TURQ); pathDraw([[x + 68, y - 90], [x + 77, y - 81], [x + 93, y - 99]], '#ffffff', 6, lift); } }
  // formats: square, story, landscape
  if (fit > .01) [[300, 300, 'feed'], [220, 390, 'story'], [380, 214, 'wide']].forEach(([w, h], i) => { const s = pop(t, AD.fit + i * .12, AD.aw - .3, .55); imgCard(540 + ROW(3, 300, i), 1120, w * .85, h * .85, 24, s); });
  // reach: a brand dot sends rings over a crowd; people light up as a ring passes; small hearts rise (staying in touch)
  if (t > AD.aw - .5) { const k = seg(t, AD.aw - .5, AD.aw + .2); dot(540, 960, 60 * eOut(k), NAVY); glyph(c, 'heart', 540, 960, 26 * eOut(k), { fg: NAVY, acc: TURQ });
    for (let n = 0; n < 3; n++) { const u = ((t - AD.aw) / 2 + n / 3) % 1; if (t > AD.aw) ring(540, 960, 80 + u * 520, TURQ, 6, (1 - u) * .6); }
    for (let i = 0; i < 24; i++) { const a = i * 2.399, R = 200 + (i % 6) * 70, x = 540 + Math.cos(a) * R, y = 960 + Math.sin(a) * R * 1.25, d = Math.hypot(x - 540, y - 960), lit = t > AD.aw + d / 260; glyph(c, lit ? 'personA' : 'person', x, y, 34 * eOut(seg(t, AD.aw - .4 + i * .02, AD.aw + i * .02)), { fg: '#c9d1e2', acc: TURQ }); }
    if (t > AD.keep) for (let i = 0; i < 5; i++) { const u = ((t - AD.keep) * .5 + i / 5) % 1; glyph(c, 'heart', 540 + ROW(5, 150, i), 1500 - u * 380, 30, PW, 1, Math.sin(u * Math.PI)); } }
}, { type: 'page', rect: t => [540, 980, 420, 820, 64] });
// 9. TikTok & YouTube (blue): a phone scrolling short videos; young people light up; new leads count; the phone turns into a TV-like screen; the ad meets the viewer again and again
const TY = { tt: Q('TikTok', 139), young: Q('fiatalabb'), show: Q('bemutathatjuk'), lead: Q('érdeklődőket'), yt: Q('YouTube', 150), tv: Q('televíziós'), again: Q('többször') };
scene(TY.tt - .35, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const ps = spring(t, TY.tt - .1, .8), rot = eInOut(seg(t, TY.yt - .2, TY.yt + .6)); if (ps < .01) return;
  const w = lerp(400, 860, rot) * ps, h = lerp(780, 500, rot) * ps, x = 540, y = lerp(960, 900, rot);
  card(x, y, w, h, lerp(60, 40, rot), rot > .5 ? NAVY : '#111318', .32); c.save(); c.beginPath(); rr(c, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 40); c.clip();
  if (rot < .5) { const off = ((t - TY.tt) * .55) % 1; for (let k = -1; k < 2; k++) { const yy = y - h / 2 + (k + 1 - off) * (h - 28); c.fillStyle = [NAVY, BLUE, '#0b2f7a'][(k + 3 + Math.floor((t - TY.tt) * .55)) % 3]; c.fillRect(x - w / 2, yy, w, h - 30); dot(x, yy + (h - 28) / 2, 70, TURQ); } glyph(c, 'heart', x + w / 2 - 60, y + 60, 26, PW); }
  else { c.fillStyle = TURQ; c.beginPath(); c.moveTo(x - 40, y - 60); c.lineTo(x + 66, y); c.lineTo(x - 40, y + 60); c.closePath(); c.fill(); bar(x - w / 2 + 50, y + h / 2 - 50, w - 100, 10, 'rgba(255,255,255,.25)'); bar(x - w / 2 + 50, y + h / 2 - 50, (w - 100) * ((t * .12) % 1), 10, '#e2283a'); }
  c.restore();
  // young audience lights up
  for (let i = 0; i < 6; i++) { const s = pop(t, TY.young + i * .08, TY.yt - .3, .55), x2 = 540 + ROW(6, 150, i), y2 = 1560 + (i % 2) * 40; glyph(c, 'personA', x2, y2, 52 * s, { fg: WHITE, acc: TURQ }); }
  const ls = pop(t, TY.lead - .1, TY.yt - .3, .6); if (ls > .01) { card(540 + 300, 440, 220 * ls, 120 * ls, 40 * ls, TURQ, .25); counter(540 + 300, 444, '+' + Math.max(0, Math.floor((t - TY.lead) * 9)), 50 * ls, NAVY); }
  // again and again: the same ad shows up around one viewer
  if (t > TY.again - .3) { glyph(c, 'person', 540, 1500, 70 * pop(t, TY.again - .3, 1e9, .5), { fg: WHITE }); for (let i = 0; i < 4; i++) { const s = pop(t, TY.again + i * .22, 1e9, .5), a = -Math.PI / 2 + (i - 1.5) * .55, R = 250; card(540 + Math.cos(a) * R, 1500 + Math.sin(a) * R + 30, 150 * s, 90 * s, 18 * s, NAVY, .25); dot(540 + Math.cos(a) * R, 1500 + Math.sin(a) * R + 30, 16 * s, TURQ); } }
}, { type: 'wipe', at: [540, 960] });
// 10. managing, optimising weekly, monitoring; monthly reports (white): a dashboard; weeks tick; an eye watches; it folds into a report that rises
const MG = { run: Q('reklámkampányok', 160), wk: Q('heti'), mon: Q('felügyeletét'), rep: Q('riportokat'), res: Q('eredményeket'), imp: Q('javítsuk') };
scene(Q('fizetett') - .5, t => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const ds = spring(t, MG.run - .5, .8), fold = eInOut(seg(t, MG.rep - .3, MG.rep + .5)), w = lerp(820, 560, fold) * ds, h = lerp(620, 760, fold) * ds, x = 540, y = 930; if (ds < .01) return;
  card(x, y, w, h, 48, fold > .5 ? '#ffffff' : NAVY, .3); c.save(); c.translate(x, y); c.scale(ds, ds);
  if (fold < .5) { const a = 1 - fold * 2; c.globalAlpha = a;
    for (let i = 0; i < 4; i++) { const on = t > MG.wk + i * .35; c.fillStyle = on ? TURQ : 'rgba(255,255,255,.12)'; rr(c, -360 + i * 185, -270, 160, 70, 20); c.fill(); dot(-280 + i * 185, -235, 12, on ? NAVY : 'rgba(255,255,255,.3)'); }
    for (let i = 0; i < 4; i++) { const v = .35 + .5 * ((Math.sin(t * 1.4 + i * 2) + 1) / 2) * eOut(seg(t, MG.wk, MG.wk + 1)); bar(-360, -140 + i * 72, 340, 18, 'rgba(255,255,255,.14)'); bar(-360, -140 + i * 72, 340 * v, 18, TURQ); }
    pathDraw([[40, 180], [120, 130], [200, 150], [280, 60], [360, -40]], TURQ, 10, eOut(seg(t, MG.wk + .4, MG.mon + 1))); c.globalAlpha = 1; }
  else { const a = (fold - .5) * 2, g = eOut(seg(t, MG.res - .3, MG.res + .9)); c.globalAlpha = a; bar(-210, -310, 220, 26, NAVY); bar(-210, -270, 140, 16, '#c9d1e2');
    [.3, .45, .4, .62, .75, 1].forEach((v, i) => { const bh = 300 * v * g; c.fillStyle = i === 5 ? TURQ : NAVY; rr(c, -210 + i * 74, 120 - bh, 52, bh, 12); c.fill(); });
    for (let i = 0; i < 3; i++) bar(-210, 170 + i * 40, 420 - i * 90, 14, '#e3e8f2'); const up = eOut(seg(t, MG.imp, MG.imp + .8)); if (up > 0) { c.globalAlpha = a * up; counter(150, -280, '+38%', 52, TURQ); } c.globalAlpha = 1; }
  c.restore();
  const es = pop(t, MG.mon - .1, MG.rep - .3, .55); if (es > .01) { card(540, 470, 180 * es, 180 * es, 52 * es, TURQ, .25); c.save(); c.translate(540, 470); c.scale(es, es); c.fillStyle = NAVY; c.beginPath(); c.ellipse(0, 0, 54, 32, 0, 0, 7); c.fill(); dot(0, 0, 20 + 4 * Math.sin(t * 3), TURQ); dot(0, 0, 9, NAVY); c.restore(); }
}, { type: 'page', rect: t => [540, 900, 860, 500, 40] });
// 11. the partnership (blue): models, three ways; find weak businesses; introduce them; content days; you, the client and 23 Team as one team
const PT = { mod: Q('Profi', 175), three: Q('három'), first: Q('Először'), weak: Q('gyenge'), pro: Q('profi', 190), second: Q('Másodszor'), intro: Q('23', 198), third: Q('Harmadszor'), mgmt: Q('modelljeinek'), team: Q('Te', 213), you: Q('hozod'), t23: Q('23', 226), together: Q('közös', 234), grow: Q('fejlődni') };
function node(x, y, s, kind, hl) { if (s < .01) return; const R = 118 * s * (1 + .12 * hl); card(x, y, R * 2, R * 2, R, kind === 't23' ? '#ffffff' : kind === 'you' ? TURQ : '#ffffff', .3);
  if (kind === 't23') { const lw = R * 1.15, lh = lw * LOGO.height / LOGO.width; c.drawImage(LOGO_N, x - lw / 2, y - lh / 2, lw, lh); } else glyph(c, kind === 'you' ? 'person' : 'shop', x, y + (kind === 'you' ? 4 : 6), R * .48, kind === 'you' ? { fg: NAVY } : PW); }
scene(PT.mod - .45, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  // a model in a soft spotlight; three numbered chips
  const out0 = eIn(seg(t, PT.first - .6, PT.first - .2)), ms = spring(t, PT.mod - .2, .8) * (1 - out0);
  if (ms > .01) { c.save(); c.globalAlpha = .18 * ms; const g = c.createLinearGradient(540, 420, 540, 1300); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.beginPath(); c.moveTo(470, 380); c.lineTo(610, 380); c.lineTo(760, 1260); c.lineTo(320, 1260); c.closePath(); c.fill(); c.restore();
    c.save(); c.globalAlpha = .25 * ms; c.fillStyle = '#000'; c.beginPath(); c.ellipse(540, 1250, 200 * ms, 34 * ms, 0, 0, 7); c.fill(); c.restore(); glyph(c, 'personA', 540, 1010, 260 * ms, { fg: WHITE, acc: TURQ }); }
  [1, 2, 3].forEach((n, i) => { const s = pop(t, PT.three + i * .14, PT.first - .2, .55); if (s < .01) return; const x = 540 + ROW(3, 190, i); card(x, 1460, 140 * s, 140 * s, 70 * s, i ? '#ffffff' : TURQ, .25); counter(x, 1464, String(n), 64 * s, NAVY); });
  // 1: a magnifier glides over a block of shops; the weak ones (grey awnings) are found
  const b1 = spring(t, PT.first - .3, .7) * (1 - eIn(seg(t, PT.second - .6, PT.second - .2)));
  if (b1 > .01) { for (let i = 0; i < 9; i++) { const x = 540 + ROW(3, 260, i % 3), y = 820 + Math.floor(i / 3) * 260, weak = [1, 5, 6].includes(i), found = weak && t > PT.weak; card(x, y, 190 * b1, 190 * b1, 52 * b1, '#ffffff', .22); glyph(c, 'shop', x, y + 6, 66 * b1, { fg: NAVY, acc: weak ? '#c9d1e2' : TURQ, bg: '#ffffff' }); if (found) ring(x, y, 130, TURQ, 8, eOut(seg(t, PT.weak, PT.weak + .5)) * b1); }
    const u = seg(t, PT.first, PT.weak + .3), mx = 540 + 260 * Math.sin(u * Math.PI * 2.2), my = 820 + 260 * (1 - Math.cos(u * Math.PI)) ; if (t < PT.weak + .3) { ring(mx, my, 70, '#ffffff', 16, b1); pathDraw([[mx + 50, my + 50], [mx + 110, my + 110]], '#ffffff', 22, 1, b1); } }
  // 2: one business is linked to 23 Team
  const b2 = spring(t, PT.second - .2, .7) * (1 - eIn(seg(t, PT.third - .6, PT.third - .2)));
  if (b2 > .01) { node(540 - 230, 960, b2, 'shop', 0); node(540 + 230, 960, b2 * pop(t, PT.intro - .2, 1e9, .6), 't23', 0); const lk = eInOut(seg(t, PT.intro, PT.intro + .8)); pathDraw([[540 - 100, 960], [540 + 100, 960]], TURQ, 12, lk, b2); if (lk > .9) dot(540, 960, 26 * eOut(seg(t, PT.intro + .7, PT.intro + 1.1)) * b2, TURQ); }
  // 3: content day: a camera, a softbox, the model; a small team managed with a clipboard
  const b3 = spring(t, PT.third - .2, .7) * (1 - eIn(seg(t, PT.team - .6, PT.team - .2)));
  if (b3 > .01) { glyph(c, 'personA', 540, 980, 200 * b3, { fg: WHITE, acc: TURQ }); card(540 - 300, 820, 170 * b3, 170 * b3, 46 * b3, NAVY, .25); glyph(c, 'camera', 540 - 300, 820, 58 * b3, PN); card(540 + 300, 820, 170 * b3, 170 * b3, 46 * b3, '#ffffff', .25); glyph(c, 'bulb', 540 + 300, 822, 60 * b3, PW);
    const fl = Math.exp(-Math.pow(((t - PT.third - .9) % 1.2) / .07, 2)); if (fl > .02) { c.save(); c.globalAlpha = fl * .5 * b3; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); c.restore(); }
    for (let i = 0; i < 3; i++) glyph(c, 'person', 540 + ROW(3, 150, i), 1420, 72 * pop(t, PT.mgmt + i * .1, 1e9, .5) * b3, { fg: WHITE }); }
  // you, the client, 23 Team: three nodes on a slowly turning triangle, joined by turquoise lines; each one's part lights up
  const b4 = spring(t, PT.team - .2, .8); if (b4 > .01) { const spin = t > PT.together ? (t - PT.together) * .35 : 0, gUp = eInOut(seg(t, PT.grow - .6, PT.grow + .2)), R = 320 - 50 * gUp, CY = 1000 - 110 * gUp; const P = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2.094 + spin; return [540 + Math.cos(a) * R, CY + Math.sin(a) * R]; });
    [[0, 1], [1, 2], [2, 0]].forEach(([a, b], i) => pathDraw([P[a], P[b]], TURQ, 10, eInOut(seg(t, Q('ügyfél', 213) + i * .2, Q('ügyfél', 213) + .6 + i * .2)), b4));
    const hYou = eInOut(seg(t, PT.you - .2, PT.you + .3)) * (1 - eInOut(seg(t, PT.t23 - .5, PT.t23))), hT = eInOut(seg(t, PT.t23 - .2, PT.t23 + .3)) * (1 - eInOut(seg(t, PT.together - .4, PT.together)));
    node(...P[0], b4, 'you', hYou); node(...P[1], b4 * pop(t, Q('ügyfél', 213) - .1, 1e9, .6), 'shop', 0); node(...P[2], b4 * pop(t, Q('23', 214) - .1, 1e9, .6), 't23', hT);
    const g = spring(t, PT.grow - .35, .8); if (g > .01) { c.save(); c.translate(540, 1560); c.scale(g, g); card(0, 0, 640, 300, 40, '#ffffff', .3);   // growth chart (user 2026-12-01)
      const u = eInOut(seg(t, PT.grow - .1, PT.grow + 1.6)), GP = [[-250, 90], [-170, 60], [-90, 72], [-10, 20], [70, 0], [150, -50], [230, -95]];
      GP.forEach(([px, py], i) => { const kk = eOut(seg(t, PT.grow - .1 + i * .16, PT.grow + .4 + i * .16)); if (kk <= 0) return; const h = (115 - py) * kk; c.fillStyle = i === GP.length - 1 ? TURQ : '#e3e9f5'; rr(c, px - 22, 115 - h, 44, h, 10); c.fill(); });
      pathDraw(GP, NAVY, 9, u); if (u > .97) { const [ex, ey] = GP[GP.length - 1]; c.fillStyle = NAVY; c.beginPath(); c.moveTo(ex + 26, ey - 26); c.lineTo(ex - 6, ey - 20); c.lineTo(ex + 20, ey + 6); c.closePath(); c.fill(); }
      c.restore(); } }
}, { type: 'wipe', at: [540, 930] });
// 12. your commission (white): a big 20 %; months tick by and a coin drops into the stack each month
const CM = { pct: Q('20%'), each: Q('hónapban'), client: Q('ajánlott') };
scene(Q('Minden', 245) - .35, t => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1080, 1920); { const g = c.createRadialGradient(540, 900, 100, 540, 960, 1200); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,17,63,.07)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
  const cs = spring(t, CM.client - .3, .7) * (1 - eInOut(seg(t, CM.pct - .5, CM.pct - .1))); if (cs > .01) { card(540, 960, 300 * cs, 300 * cs, 80 * cs, NAVY, .28); glyph(c, 'shop', 540, 965, 110 * cs, PN); }
  const ps = spring(t, CM.pct - .2, .8); if (ps > .01) { c.save(); c.translate(540, 820); c.scale(ps, ps); counter(0, 0, '20%', 260, NAVY); c.restore(); }
  for (let i = 0; i < 6; i++) { const a = CM.each - .1 + i * .4, u = eOut(seg(t, a, a + .45)); if (u <= 0) continue; const y = lerp(1100, 1420 - i * 34, u); c.save(); shadow(20, 8, .2); c.fillStyle = TURQ; c.beginPath(); c.ellipse(540, y, 120, 34, 0, 0, 7); c.fill(); c.restore(); c.fillStyle = '#1fb6aa'; c.beginPath(); c.ellipse(540, y + 8, 120, 30, 0, 0, Math.PI); c.fill(); }
  const ms = LANG === 'en' ? ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'] : ['JAN', 'FEB', 'MÁR', 'ÁPR', 'MÁJ', 'JÚN'], k = Math.min(5, Math.max(0, Math.floor((t - CM.each + .1) / .4))); if (t > CM.each - .2) { const s = pop(t, CM.each - .2, 1e9, .5); card(540, 1660, 220 * s, 110 * s, 30 * s, NAVY, .25); c.save(); c.globalAlpha = s; counter(540, 1664, ms[k], 44, '#ffffff'); c.restore(); }
}, { type: 'page', rect: t => [540, 1000, 236, 236, 118] });
// 13. closing (blue): the 23 badge; it holds
scene(Q('23', 255) - .35, t => {
  bgRadial(BLUE, BLUE2); drift(t, 'rgba(46,211,198,.10)', 1);
  const s = spring(t, Q('23', 255) - .1, .9), R = 250 * s; if (R < 1) return; card(540, 900, R * 2, R * 2, R, '#ffffff', .3); const lw = R * 1.15, lh = lw * LOGO.height / LOGO.width; c.drawImage(LOGO_N, 540 - lw / 2, 900 - lh / 2, lw, lh);
  for (let n = 0; n < 2; n++) { const u = ((t - Q('23', 255)) / 2.6 + n / 2) % 1; ring(540, 900, R + 20 + u * 260, WHITE, 3, (1 - u) * .3); }
  const k = eOut(seg(t, Q('Minden', 256) - .1, Q('Minden', 256) + .8)); if (k > 0) { c.save(); c.globalAlpha = k; c.font = '900 50px MBlack'; c.textAlign = 'center'; c.fillStyle = WHITE; c.fillText(LANG === 'en' ? 'Everything a business needs' : 'Minden, amire egy vállalkozásnak', 540, 1300 + 20 * (1 - k)); c.fillStyle = TURQ; c.fillText(LANG === 'en' ? 'to grow online.' : 'szüksége van az online fejlődéshez.', 540, 1368 + 20 * (1 - k)); c.restore(); }
}, { type: 'wipe', at: [540, 960] });

// —— the compositor for sections 3–9: transitions are a page growing out of the previous hero, or a circle wipe ——
function drawLater(t) {
  let k = 0; while (k + 1 < LATER.length && t >= LATER[k + 1].t0) k++;
  const s = LATER[k], n = LATER[k + 1]; s.draw(t);
  if (n && t > n.t0 - .45) { const u = eInOut(seg(t, n.t0 - .45, n.t0 + .45)); c.save(); c.beginPath();
    if (n.enter.type === 'page') { const [x, y, w, h, r] = n.enter.rect(t); rr(c, lerp(x - w / 2, -20, u), lerp(y - h / 2, -20, u), lerp(w, 1120, u), lerp(h, 1960, u), lerp(r, 0, u)); }
    else { const [x, y] = n.enter.at; c.arc(x, y, u * 1500, 0, Math.PI * 2); }
    c.clip(); n.draw(t); c.restore(); }
}

window.DUR = +(new URLSearchParams(location.search).get('dur') || 242.6);
window.EV = () => [S1, S2, ...LATER.map(s => s.t0)];
window.render = t => {
  c.setTransform(K, 0, 0, K, 0, 0);
  if (t < S1 + .5) scene1(t);
  if (t >= S1 - .45 && t < S2 + .8) { if (t >= S1 + .45) scene2(t); else { c.save(); const w = heroW(t), y = heroY(t), r = heroR(t), h = lerp(w, 2400 * 1.8, eInOut(seg(t, S1 - .45, S1 + .45))); rr(c, 540 - w / 2, y - h / 2, w, h, r); c.clip(); scene2(t); c.restore(); } }
  if (t >= S2 - .1 && t < S3) scene3(t, t < S2 + .8 ? scene2 : null);
  if (t >= S3) drawLater(t);
};
await document.fonts.load('900 80px MBlack', 'ÁÉŐŰáéőű%'); await document.fonts.load('700 44px Montserrat', 'ÁÉŐŰáéőű');
window.render(0); window.READY = true;
