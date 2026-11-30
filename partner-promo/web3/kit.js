// Partner promo v3 kit: the user's reference style („23team-tobb-ugyfel-v5”): soft clay 3D tokens (people, shops with striped awnings,
// white cards and app chips with simple navy line icons), turquoise accents, a single flowing turquoise line, soft contact shadows,
// blue and off-white beds. Minimal: few objects, centred, each transforming into the next.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const C = { navy: '#00113F', ink: '#0b2a6e', blue: '#0d3b8f', turq: '#2ED3C6', white: '#F4F7FF', grey: '#c9d1e2' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, eout = u => 1 - Math.pow(1 - clamp(u), 3);
export function pop(t, t0, d = .55) { const u = (t - t0) / d; if (u <= 0) return 0; if (u >= 2.4) return 1; return 1 - Math.exp(-5.5 * u) * Math.cos(6.5 * u); }
// in at a (springy pop), out at b (shrink): the standard life of every object
export const life = (t, a, b = 1e9, d = .55) => pop(t, a, d) * (1 - eio(seg(t, b - .4, b)));
const MC = {};
export function clay(col, o = {}) { const k = col + JSON.stringify(o); if (MC[k]) return MC[k]; return MC[k] = new THREE.MeshStandardMaterial({ color: col, roughness: o.rough ?? .62, metalness: 0, emissive: o.emit || '#000', emissiveIntensity: o.ei ?? 1, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1 }); }
export const shadowed = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } }); return o; };
let ICONS = {};
export async function loadIcons() { ICONS = await (await fetch('icons.json')).json(); }
const loader = new SVGLoader();
export function icon(name, size = 1, col = C.ink, width = 2) {   // a Lucide shape as clean flat strokes (in the XY plane)
  const nodes = ICONS[name] || ICONS['sparkles'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${nodes.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
  const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true }), g = new THREE.Group(), style = SVGLoader.getStrokeStyle(width, col, 'round', 'round');
  for (const p of loader.parse(svg).paths) for (const sp of p.subPaths) { const geo = SVGLoader.pointsToStroke(sp.getPoints(40), style); if (!geo) continue; const mesh = new THREE.Mesh(geo, m); mesh.scale.set(size / 24, -size / 24, 1); mesh.position.set(-size / 2, size / 2, 0); g.add(mesh); }
  g.userData.mat = m; return g;
}
export const rbox = (w, h, d, m, r = .08) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), m);
// a person token: a soft bell body and a round head
export function pawn(col = C.white, s = 1) {
  const pts = [new THREE.Vector2(.001, 0)]; for (let i = 0; i <= 18; i++) { const u = i / 18, edge = Math.min(1, u * 9); pts.push(new THREE.Vector2(.2 * (1 - .52 * Math.pow(u, 1.2)) * Math.sqrt(edge) + .001, u * .44)); } pts.push(new THREE.Vector2(.001, .44));   // a bell: wide rounded base, narrow shoulders
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), clay(col)); const head = new THREE.Mesh(new THREE.SphereGeometry(.13, 32, 16), clay(col)); head.position.y = .57;
  const g = new THREE.Group(); g.add(body, head); g.scale.setScalar(s); g.userData.col = col; g.userData.setCol = c => { body.material = clay(c); head.material = clay(c); }; return shadowed(g);
}
// a little shop: a white box, a striped awning (turquoise or grey), a window and a navy door
export function shop(awn = C.turq, s = 1) {
  const g = new THREE.Group(), wall = rbox(1, .78, .7, clay(C.white), .05); wall.position.y = .39; g.add(wall);
  const win = rbox(.42, .26, .02, clay('#c9dcf0', { rough: .3 }), .02); win.position.set(-.18, .46, .36); const door = rbox(.24, .5, .02, clay(C.ink), .02); door.position.set(.26, .27, .36); g.add(win, door);
  const aw = new THREE.Group(); for (let i = 0; i < 7; i++) { const st = rbox(.16, .16, .5, clay(i % 2 ? C.white : awn), .03); st.position.set(-.48 + i * .16, .86, .16); st.rotation.x = .35; aw.add(st); } g.add(aw);
  g.userData.awn = aw; g.userData.setAwn = c => aw.children.forEach((st, i) => { if (i % 2 === 0) st.material = clay(c); });
  g.scale.setScalar(s); return shadowed(g);
}
// an app chip: a rounded square with an icon on its face
export function chip(name, s = .5, col = C.white, ink = C.ink) {
  const g = new THREE.Group(), b = rbox(s, s, s * .28, clay(col), s * .2); g.add(b);
  if (name) { const ic = icon(name, s * .52, ink, 2.2); ic.position.z = s * .145; g.add(ic); g.userData.icon = ic; }
  return shadowed(g);
}
// a card: a white rounded panel with a live canvas face
export function card(w, h, draw, o = {}) {
  const g = new THREE.Group(), b = rbox(w, h, o.d ?? .07, clay(o.col || C.white, { rough: .5 }), o.r ?? .08); g.add(b);
  if (draw) {
    const res = o.res || 512, cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const ctx = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * .94, h * .94), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); f.position.z = (o.d ?? .07) / 2 + .003; g.add(f);
    g.userData.update = t => { ctx.clearRect(0, 0, cv.width, cv.height); draw(ctx, cv.width, cv.height, t); tex.needsUpdate = true; };
  }
  return shadowed(g);
}
export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// the flowing turquoise line: a tube along a curve, drawn on from its start (u = 0..1)
export function flow(points, r = .018) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), geo = new THREE.TubeGeometry(curve, 200, r, 10, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(1.15), toneMapped: false })); const n = geo.index.count;
  m.userData.draw = (u, from = 0) => { const a = Math.floor(n * clamp(from) / 6) * 6, b = Math.floor(n * clamp(u) / 6) * 6; m.geometry.setDrawRange(a, Math.max(0, b - a)); m.visible = b > a; };
  m.userData.curve = curve; return m;
}
export function logoTex(col = '#F4F7FF') {
  const cv = document.createElement('canvas'); cv.width = 648; cv.height = 354; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = cv.getContext('2d'); c.drawImage(im, 0, 0, 648, 354); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 648, 354); tex.needsUpdate = true; res(tex); }; im.src = 'logo-23.png'; });
}
