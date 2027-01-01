// Custom duotone glyphs (user 2026-12-01: "work on icon choice"): bold filled shapes, no hairlines, one geometry family
// (rounded corners, circles, capsules). Drawn in a unit box -1..1. pal = { fg, acc, bg } (main ink, turquoise accent, the tile colour for cut-outs).
export function rr(c, x, y, w, h, r) { w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const fillRR = (c, col, x, y, w, h, r) => { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); };
const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const cap = (c, col, x1, y1, x2, y2, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const poly = (c, col, w, pts, close = false) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); c.stroke(); };
export function starPath(c, x, y, R, r = .46) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? R * r : R; i ? c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k) : c.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); }
// p = 0..1 build-in progress for glyphs that assemble (parts arrive in order)
const G = {
  shop(c, P, p) { const a = k => Math.min(1, Math.max(0, p * 3 - k));
    fillRR(c, P.fg, -.72, -.18, 1.44, 1.0, .14);
    c.save(); c.globalAlpha *= a(1); fillRR(c, P.bg, -.5, .1, .5, .38, .07); fillRR(c, P.acc, .14, .06, .36, .72, .08); c.restore();
    c.save(); c.globalAlpha *= a(0); for (let i = 0; i < 5; i++) { const x = -.8 + i * .32; c.fillStyle = i % 2 ? P.fg : P.acc; c.beginPath(); c.moveTo(x, -.62); c.lineTo(x + .32, -.62); c.lineTo(x + .32, -.3); c.arc(x + .16, -.3, .16, 0, Math.PI); c.closePath(); c.fill(); } fillRR(c, P.fg, -.84, -.78, 1.68, .2, .1); c.restore(); },
  star(c, P) { c.fillStyle = P.acc; starPath(c, 0, .04, .95); c.fill(); },
  target(c, P) { disc(c, P.fg, 0, 0, .95); disc(c, P.bg, 0, 0, .66); disc(c, P.acc, 0, 0, .4); },
  clock(c, P, p) { disc(c, P.fg, 0, 0, .9); disc(c, P.bg, 0, 0, .68); const a = -Math.PI / 2 + p * Math.PI * 1.6; cap(c, P.acc, 0, 0, Math.cos(a) * .44, Math.sin(a) * .44, .16); cap(c, P.fg, 0, 0, 0, -.36, .14); disc(c, P.fg, 0, 0, .1); },
  bulb(c, P) { disc(c, P.acc, 0, -.22, .62); fillRR(c, P.acc, -.3, .12, .6, .34, .08); fillRR(c, P.fg, -.3, .5, .6, .14, .07); fillRR(c, P.fg, -.22, .7, .44, .14, .07); },
  gear(c, P, p) { c.save(); c.rotate(p * 1.2); c.fillStyle = P.fg; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); rr(c, -.16, -.95, .32, .4, .08); c.fill(); c.restore(); } disc(c, P.fg, 0, 0, .7); disc(c, P.bg, 0, 0, .32); disc(c, P.acc, 0, 0, .18); c.restore(); },
  team(c, P) { for (const [x, col, s] of [[-.52, P.fg, .8], [.52, P.fg, .8], [0, P.acc, 1]]) { disc(c, col, x, -.32 * s, .25 * s); c.fillStyle = col; c.beginPath(); c.ellipse(x, .5, .4 * s, .4 * s, 0, Math.PI, 0); c.fill(); fillRR(c, col, x - .4 * s, .48, .8 * s, .3, .06); } },
  person(c, P) { disc(c, P.fg, 0, -.42, .34); c.fillStyle = P.fg; c.beginPath(); c.ellipse(0, .62, .62, .62, 0, Math.PI, 0); c.fill(); },
  personA(c, P) { disc(c, P.acc, 0, -.42, .34); c.fillStyle = P.acc; c.beginPath(); c.ellipse(0, .62, .62, .62, 0, Math.PI, 0); c.fill(); },
  palette(c, P) { c.fillStyle = P.fg; c.beginPath(); c.ellipse(0, 0, .95, .8, -.2, 0, Math.PI * 2); c.fill(); disc(c, P.bg, .42, .32, .17); [[-.45, -.2, P.acc], [-.05, -.42, P.bg], [.38, -.28, P.acc], [-.42, .24, P.bg]].forEach(([x, y, col]) => disc(c, col, x, y, .15)); },
  browser(c, P) { fillRR(c, P.fg, -.95, -.72, 1.9, 1.44, .14); fillRR(c, P.bg, -.82, -.38, 1.64, 1.0, .06); [-.78, -.62, -.46].forEach(x => disc(c, P.bg, x, -.55, .055)); fillRR(c, P.acc, -.7, -.25, .7, .2, .06); fillRR(c, P.fg, -.7, .08, 1.0, .1, .05); fillRR(c, P.fg, -.7, .28, .7, .1, .05); },
  cart(c, P) { poly(c, P.fg, .17, [[-.92, -.62], [-.6, -.62], [-.38, .32], [.62, .32], [.82, -.32], [-.48, -.32]]); disc(c, P.acc, -.28, .66, .14); disc(c, P.acc, .5, .66, .14); },
  calendar(c, P) { fillRR(c, P.fg, -.85, -.7, 1.7, 1.5, .16); fillRR(c, P.bg, -.7, -.3, 1.4, .95, .07); fillRR(c, P.fg, -.48, -.92, .14, .38, .07); fillRR(c, P.fg, .34, -.92, .14, .38, .07); for (let i = 0; i < 6; i++) fillRR(c, i === 4 ? P.acc : P.fg, -.58 + (i % 3) * .42, -.16 + Math.floor(i / 3) * .4, .3, .26, .06); },
  camera(c, P) { fillRR(c, P.fg, -.95, -.52, 1.9, 1.24, .2); fillRR(c, P.fg, -.4, -.76, .8, .4, .12); disc(c, P.bg, 0, .1, .44); disc(c, P.acc, 0, .1, .28); disc(c, P.bg, .62, -.28, .08); },
  video(c, P) { fillRR(c, P.fg, -.95, -.56, 1.3, 1.12, .2); c.fillStyle = P.fg; c.beginPath(); c.moveTo(.3, -.14); c.lineTo(.95, -.5); c.lineTo(.95, .5); c.lineTo(.3, .14); c.closePath(); c.fill(); disc(c, P.acc, -.6, -.26, .12); fillRR(c, P.bg, -.74, .12, .72, .16, .08); },
  play(c, P) { fillRR(c, P.fg, -.62, -.95, 1.24, 1.9, .2); c.fillStyle = P.acc; c.beginPath(); c.moveTo(-.18, -.3); c.lineTo(.32, 0); c.lineTo(-.18, .3); c.closePath(); c.fill(); },
  phone(c, P) { fillRR(c, P.fg, -.55, -.95, 1.1, 1.9, .22); fillRR(c, P.bg, -.44, -.76, .88, 1.5, .1); fillRR(c, P.acc, -.32, -.6, .64, .5, .07); fillRR(c, P.fg, -.32, .02, .64, .1, .05); fillRR(c, P.fg, -.32, .22, .42, .1, .05); },
  megaphone(c, P) { c.fillStyle = P.fg; c.beginPath(); c.moveTo(-.55, -.26); c.lineTo(.62, -.78); c.lineTo(.62, .62); c.lineTo(-.55, .22); c.closePath(); c.fill(); fillRR(c, P.fg, -.86, -.3, .36, .56, .1); fillRR(c, P.acc, -.5, .22, .24, .56, .1); disc(c, P.acc, .78, -.08, .14); },
  chart(c, P) { [[-.75, .3], [-.27, -.1], [.21, -.42], [.69, -.85]].forEach(([x, top], i) => fillRR(c, i === 3 ? P.acc : P.fg, x - .18, top, .36, .85 - top, .1)); },
  heart(c, P) { c.fillStyle = P.acc; c.beginPath(); c.moveTo(0, .82); c.bezierCurveTo(-1.2, 0, -.7, -.95, 0, -.38); c.bezierCurveTo(.7, -.95, 1.2, 0, 0, .82); c.fill(); },
};
export function glyph(c, name, x, y, s, P, p = 1, alpha = 1) { if (s <= .001 || alpha <= .001) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= alpha; (G[name] || G.star)(c, P, p); c.restore(); }
