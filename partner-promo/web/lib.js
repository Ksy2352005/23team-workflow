// The partner promo's 3D toolkit (three.js): brand materials, rounded panels, live canvas screens, keywords, springs.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const C = { black: '#05060b', navy: '#00113F', turq: '#2ED3C6', white: '#F4F7FF', ink: '#0b1430', grey: '#8a93b2' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = u => { u = clamp(u); return u * u * (3 - 2 * u); }, eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export function spring(t, t0, d = .55, b = .35) {   // 0 → 1 with a little overshoot, like a Motion spring
  const u = (t - t0) / d; if (u <= 0) return 0; if (u >= 2.2) return 1;
  return 1 - Math.exp(-5.2 * u) * Math.cos((1 - b) * 9 * u) * (1 + b * .2);
}
// show between t0 and t1: grows in with a spring, shrinks out smoothly
export function life(t, t0, t1 = 1e9, d = .55, out = .35) { return spring(t, t0, d) * (1 - ss(seg(t, t1 - out, t1))); }
const MATS = {};
export function mat(key, col, o = {}) {
  if (MATS[key]) return MATS[key];
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: o.rough ?? .35, metalness: o.metal ?? .1, emissive: o.emit || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.alpha, opacity: o.alpha ?? 1, side: o.side || THREE.FrontSide });
  MATS[key] = m; return m;
}
export const M = () => ({
  white: mat('white', C.white, { rough: .28 }), turq: mat('turq', C.turq, { rough: .25, emit: C.turq, ei: .35 }), navy: mat('navy', C.navy, { rough: .3, metal: .2 }),
  black: mat('black', C.black, { rough: .18, metal: .3 }), glass: mat('glass', '#9fb7ff', { rough: .05, metal: .1, alpha: .18 }), glow: mat('glow', C.turq, { emit: C.turq, ei: 2.2 }),
  grey: mat('grey', '#3a4466', { rough: .5 }), gold: mat('gold', '#f2c230', { rough: .25, metal: .6, emit: '#f2c230', ei: .15 }), red: mat('red', '#e05a6a', { rough: .4 }),
});
export function rbox(w, h, d, m, r = .06) { const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), m); return g; }
export function cyl(r, h, m, seg = 40, r2) { return new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), m); }
export function sph(r, m, s = 32) { return new THREE.Mesh(new THREE.SphereGeometry(r, s, s / 2), m); }
export function torus(R, r, m, arc = Math.PI * 2) { return new THREE.Mesh(new THREE.TorusGeometry(R, r, 16, 96, arc), m); }
export function group(...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; }
export function at(o, x, y, z, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
// a live screen: a rounded slab with a canvas texture on its front, redrawn by draw(ctx, w, h, t) each frame it is visible
export function screen(w, h, draw, o = {}) {
  const res = o.res || 512, cw = res, ch = Math.round(res * h / w), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const body = rbox(w + .08, h + .08, o.depth || .08, o.frame || M().black, .06);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, toneMapped: false })); face.position.z = (o.depth || .08) / 2 + .002;
  const g = group(o.noBody ? null : body, face); g.userData.update = t => { ctx.clearRect(0, 0, cw, ch); draw(ctx, cw, ch, t); tex.needsUpdate = true; }; g.userData.face = face; return g;
}
// text on a transparent plane (keywords, labels); size = world height of one line
export function label(text, size, o = {}) {
  const lines = String(text).split('\n'), fs = 160, pad = 40, cv = document.createElement('canvas'), cx = cv.getContext('2d');
  cx.font = `700 ${fs}px Montserrat`; const w = Math.max(...lines.map(l => cx.measureText(l).width)) + pad * 2, hh = fs * 1.18 * lines.length + pad;
  cv.width = Math.ceil(w); cv.height = Math.ceil(hh); cx.font = `700 ${fs}px Montserrat`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  lines.forEach((l, i) => { const y = pad / 2 + fs * 1.18 * (i + .5); if (o.glow) { cx.shadowColor = o.glow; cx.shadowBlur = 40; } cx.fillStyle = o.col || C.white; cx.fillText(l, cv.width / 2, y); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * cv.width / (fs * 1.18), size * cv.height / (fs * 1.18)), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  m.userData.label = true; return m;
}
// a short keyword: turquoise bar + white word, floats and faces the camera
export function keyword(text, size = .32) {
  size *= .8;   // a little smaller everywhere: keywords support the visuals, they do not cover them
  const l = label(text.toUpperCase(), size), bar = new THREE.Mesh(new THREE.PlaneGeometry(size * .9, size * .12), new THREE.MeshBasicMaterial({ color: C.turq, toneMapped: false }));
  bar.position.set(0, -size * .78, 0); const g = group(l, bar); g.userData.keyword = true; return g;
}
export function canvasRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function figure(m, s = 1, head) {   // a simple premium person token: a capsule body and a sphere head
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.16 * s, .34 * s, 8, 20), m); body.position.y = .33 * s;
  const h = sph(.13 * s, head || m); h.position.y = .78 * s; return group(body, h);
}
