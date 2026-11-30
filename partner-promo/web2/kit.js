// Partner promo v2 kit (user 2026-11-30: the first version was "messy, ugly"): one clean studio, one hero at a time, glass tiles with glowing
// line icons (Lucide shapes drawn as hairline strokes), a soft reflective floor, bloom, slow camera. Brand colours only.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
export { THREE };
export const C = { black: '#04050a', navy: '#00113F', turq: '#2ED3C6', white: '#F4F7FF' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const eout = u => 1 - Math.pow(1 - clamp(u), 4);
export function spring(t, t0, d = .7) { const u = (t - t0) / d; if (u <= 0) return 0; if (u >= 2.5) return 1; return 1 - Math.exp(-5 * u) * Math.cos(7.5 * u); }
let ICONS = {};
export async function loadIcons() { ICONS = await (await fetch('icons.json')).json(); }
const loader = new SVGLoader();
// a Lucide icon as glowing hairline strokes (a flat mesh in the XY plane, 1 unit wide); draw(u) reveals it stroke by stroke
export function icon(name, size = 1, col = C.white, glow = 1.6, width = 1.6) {
  const nodes = ICONS[name] || ICONS['sparkles'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${nodes.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
  const data = loader.parse(svg), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(glow), toneMapped: false, side: THREE.DoubleSide, transparent: true });
  const g = new THREE.Group(), parts = [], style = SVGLoader.getStrokeStyle(width, col, 'round', 'round');
  for (const p of data.paths) for (const sp of p.subPaths) {
    const geo = SVGLoader.pointsToStroke(sp.getPoints(48), style); if (!geo) continue;
    const mesh = new THREE.Mesh(geo, m); mesh.scale.set(size / 24, -size / 24, 1); mesh.position.set(-size / 2, size / 2, 0); g.add(mesh); parts.push(mesh);
  }
  g.userData.mat = m; g.userData.draw = u => parts.forEach((p, i) => { const k = clamp(u * parts.length - i); const n = p.geometry.index ? p.geometry.index.count : p.geometry.attributes.position.count; p.geometry.setDrawRange(0, Math.floor(n * k / 3) * 3); });
  return g;
}
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
export const MAT = {};
export function mats() {
  if (MAT.glass) return MAT;
  MAT.glass = new THREE.MeshPhysicalMaterial({ color: '#0b1f5c', metalness: .2, roughness: .18, clearcoat: 1, clearcoatRoughness: .08, sheen: .3, sheenColor: new THREE.Color(C.turq), envMapIntensity: 1.2 });
  MAT.white = new THREE.MeshPhysicalMaterial({ color: '#eef2fb', roughness: .3, clearcoat: .6, clearcoatRoughness: .2 });
  MAT.rim = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(1.8), toneMapped: false, transparent: true });
  MAT.rimSoft = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(.9), toneMapped: false, transparent: true });
  return MAT;
}
// a glass tile: a bevelled rounded slab, a glowing turquoise rim line just inside its front edge, an icon floating on its face
export function tile(w = 1.6, h = 1.6, iconName, o = {}) {
  const M = mats(), r = Math.min(w, h) * .18, g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: o.depth ?? .12, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4, curveSegments: 24 });
  geo.translate(0, 0, -(o.depth ?? .12) / 2); const slab = new THREE.Mesh(geo, o.mat || M.glass); g.add(slab);
  const ring = rrShape(w - .06, h - .06, r * .9); ring.holes.push(rrShape(w - .1, h - .1, r * .85));
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(ring, 24), o.rimMat || M.rim); rim.position.z = (o.depth ?? .12) / 2 + .045; g.add(rim);
  if (iconName) { const ic = icon(iconName, Math.min(w, h) * (o.iconScale ?? .52), o.iconCol || C.white, o.glow ?? 1.4); ic.position.z = (o.depth ?? .12) / 2 + .05; g.add(ic); g.userData.icon = ic; }
  g.userData.rim = rim; g.userData.slab = slab; return g;
}
// a live screen texture on a plane (for UI inside tiles)
export function face(w, h, draw, res = 768) {
  const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.userData.update = t => { ctx.clearRect(0, 0, cv.width, cv.height); draw(ctx, cv.width, cv.height, t); tex.needsUpdate = true; }; return mesh;
}
export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function logoTexture() {
  const cv = document.createElement('canvas'); cv.width = 648; cv.height = 354; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = cv.getContext('2d'); c.drawImage(im, 0, 0, 648, 354); c.globalCompositeOperation = 'source-in'; c.fillStyle = C.white; c.fillRect(0, 0, 648, 354); tex.needsUpdate = true; res(tex); }; im.src = 'logo-23.png'; });
}
