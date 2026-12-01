// Glass objects for the 23 Team film (all fictional). Materials follow the Glass Product Render style (styles/glass-product/demo/product.js):
// clear glass with dispersion, frosted glass, satin metal, dark acrylic light guides with comet pulses. Accent = turquoise, light only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const ACC_A = new THREE.Color('#2ED3C6'), ACC_B = new THREE.Color('#8ff3ea');
export function glass(o = {}) {
  return new THREE.MeshPhysicalMaterial(Object.assign({ color: '#ffffff', metalness: 0, roughness: .015, transmission: 1, thickness: 4, ior: 1.52, dispersion: 5,
    attenuationColor: new THREE.Color('#f3f8fb'), attenuationDistance: 160, specularIntensity: 1, envMapIntensity: 1.25, side: THREE.DoubleSide }, o));
}
export const frosted = (o = {}) => glass(Object.assign({ color: '#eef2f5', transmission: .82, roughness: .4, thickness: 8, dispersion: 1.5, envMapIntensity: 1.1 }, o));
export const metal = (color = '#c9cdd3', rough = .22, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, metalness: 1, roughness: rough, envMapIntensity: 1.2 }, o));
export const dark = (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: '#0d0f12', roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.3 }, o));
// an opaque emissive core (what lights a frosted shell from inside); intensity animated by the caller
export const core = () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: ACC_A.clone(), emissiveIntensity: 0, roughness: 1 });
const WHITE = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2); return new THREE.CanvasTexture(c); })();
export function guideMat(wrap = false) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#121417', roughness: .08, clearcoat: 1, clearcoatRoughness: .05, emissive: '#ffffff', emissiveMap: WHITE, envMapIntensity: 1.4 });
  const U = { uP: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, .1, 0, 0)) }, uBase: { value: .0 }, uA: { value: ACC_A }, uB: { value: ACC_B }, uWrap: { value: wrap ? 1 : 0 } };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec4 uP[8]; uniform float uBase, uWrap; uniform vec3 uA, uB;`).replace('#include <emissivemap_fragment>', `{
        float x = vEmissiveMapUv.x; vec3 acc = uA * uBase;
        for (int i = 0; i < 8; i++) { vec4 P = uP[i]; if (P.z <= 0.) continue; float d = x - P.x; if (uWrap > .5) d = fract(d + .5) - .5;
          float w = abs(P.y), s = sign(P.y + 1e-6), a = d * s; float head = exp(-a * a / (w * w * .25)), tail = a < 0. ? exp(a / (w * 4.)) * .55 : 0.;
          float k = max(head, tail); acc += (mix(uA, uB, P.w + (1. - head) * .25) * k + vec3(head * head * head * .35)) * P.z; }
        totalEmissiveRadiance = acc; }`);
  };
  m.customProgramCacheKey = () => 'guide' + (wrap ? 1 : 0);
  return m;
}
export function setPulses(mat, list, base = 0) { const U = mat.userData.U; U.uBase.value = base; for (let i = 0; i < 8; i++) { const p = list[i]; U.uP.value[i].set(p ? p.p : 0, p ? p.w : .1, p ? p.a : 0, p ? p.h : 0); } }
export function guide(points, r = .55, closed = false) {   // a light guide along a curve; uv.x runs along it
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, r, 16, closed), guideMat(closed)); m.userData.curve = curve; return m;
}
export const rbox = (w, h, d, m, r = 2) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), m);
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

// 1. a glass shop: frosted body, clear glass awning rods, a light guide under the awning, a door-shaped opaque core inside
export function shop() {
  const g = new THREE.Group(), body = rbox(40, 30, 26, frosted(), 3.2); body.position.y = 15; g.add(body);
  const c = core(); const door = rbox(7, 14, 1.5, c, 1); door.position.set(9, 8, 2); const win = rbox(12, 7, 1.5, c, 1); win.position.set(-8, 15, 2); g.add(door, win);
  const rodM = glass({ thickness: 6 }); for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 30, 32), rodM); r.rotation.x = Math.PI / 2 - .42; r.position.set(-19 + i * 4.75, 33.5, 9); g.add(r); }
  const strip = guide([[-21, 29.5, 14.5], [0, 29.2, 15.2], [21, 29.5, 14.5]], .7); g.add(strip);
  g.userData = { body, core: c, strip, h: 40 }; return g;
}
// a small glass star with an opaque emissive heart
export function star(r = 4) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: r * .5, bevelEnabled: true, bevelThickness: r * .18, bevelSize: r * .14, bevelSegments: 4 }); geo.center();
  const m = new THREE.Mesh(geo, glass({ thickness: 3 })), c = core(), h = new THREE.Mesh(new THREE.SphereGeometry(r * .28, 24, 12), c); const g = new THREE.Group(); g.add(m, h); g.userData.core = c; return g;
}
export function target() {
  const g = new THREE.Group(), rm = glass({ thickness: 5 });
  [12, 7.5].forEach(R => { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 1.3, 32, 128), rm); g.add(t); });
  const c = core(), dot = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 16), c); g.add(dot); g.userData.core = c; return g;
}
// 2. the four things it takes
export function hourglass() {
  const g = new THREE.Group(), pts = []; for (let i = 0; i <= 40; i++) { const y = -12 + i * .6; pts.push([1.2 + 7.5 * Math.pow(Math.abs(y) / 12, 1.6), y]); }
  const b = new THREE.Mesh(lathe(pts), glass({ thickness: 2 })); g.add(b);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 1.6, 64), metal()); cap.position.y = s * 13; g.add(cap); }
  const c = core(), sand = new THREE.Mesh(new THREE.ConeGeometry(5.5, 5, 48), c); sand.position.y = -9; g.add(sand); g.userData.core = c; return g;
}
export function prism() {
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(10, 10, 22, 3, 1); const m = new THREE.Mesh(geo, glass({ thickness: 12, dispersion: 9 })); g.add(m);
  const c = core(), beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 9, 16), c); beam.rotation.z = Math.PI / 2; beam.position.set(-13, 0, 0); g.add(beam); g.userData.core = c; return g;
}
export function gearRing() {
  const g = new THREE.Group(), m = metal('#d6dae0', .2); g.add(new THREE.Mesh(new THREE.TorusGeometry(9, 2.2, 32, 96), m));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, t = rbox(3.4, 3.6, 4, m, .6); t.position.set(Math.cos(a) * 11.6, Math.sin(a) * 11.6, 0); t.rotation.z = a; g.add(t); }
  const c = core(), hub = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 48), c); hub.rotation.x = Math.PI / 2; g.add(hub); g.userData.core = c; return g;
}
export function beads() {
  const g = new THREE.Group(), cs = [];
  [[-6, 0, 0], [6, 0, 0], [0, 0, -6], [0, 0, 6]].forEach(p => { const b = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 24), glass({ thickness: 6 })); b.position.set(...p); g.add(b);
    const c = core(), h = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 12), c); h.position.set(...p); g.add(h); cs.push(c); });
  g.userData.cores = cs; return g;
}
// 3. the 23 lens: a thick clear glass disc; the 23 mark as light on an opaque plate just behind it
export function lens23(logoTex) {
  const g = new THREE.Group(), prof = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI / 2; prof.push([Math.sin(a) * 26, Math.cos(a) * 7]); } for (let i = 40; i >= 0; i--) { const a = i / 40 * Math.PI / 2; prof.push([Math.sin(a) * 26, -Math.cos(a) * 7]); }
  const d = new THREE.Mesh(lathe(prof, 128), glass({ thickness: 14, dispersion: 6 })); d.rotation.x = Math.PI / 2; g.add(d);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(26.2, 1.1, 24, 160), metal('#d6dae0', .18)); g.add(rim);
  const plate = new THREE.Mesh(new THREE.CircleGeometry(24, 96), dark()); plate.position.z = -7.5; g.add(plate);
  const markM = new THREE.MeshBasicMaterial({ map: logoTex, alphaTest: .5, color: ACC_A.clone(), toneMapped: false });   // opaque cut-out (only opaque objects reach the transmission buffer)
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(30, 30 * 177 / 324), markM); mark.position.z = -7.3; g.add(mark);
  g.userData = { mark: markM }; return g;
}
// 4. brand identity: a clear glass tile with circle light guides engraved behind it; four colour plates
export function brandTile() {
  const g = new THREE.Group(), t = rbox(46, 58, 6, glass({ thickness: 6 }), 2.4); g.add(t);
  const back = rbox(46, 58, 1, dark(), 2.4); back.position.z = -4; g.add(back);
  const rings = [[0, 6, 13], [-7, 9, 7.5], [7, 9, 7.5], [0, -2, 5]].map(([x, y, R]) => { const r = new THREE.Mesh(new THREE.TorusGeometry(R, .45, 16, 200), guideMat(true)); r.position.set(x, y, -3.2); g.add(r); return r; });
  const c = core(), dot = new THREE.Mesh(new THREE.SphereGeometry(2.4, 32, 16), c); dot.position.set(4.5, 10.5, -2.8); g.add(dot);
  g.userData = { rings, core: c }; return g;
}
export function plate(col) {
  const m = col === 'clear' ? glass({ thickness: 2 }) : col === 'turq' ? glass({ thickness: 3, attenuationColor: ACC_A.clone(), attenuationDistance: 8, dispersion: 3 }) : new THREE.MeshPhysicalMaterial({ color: col, roughness: .18, clearcoat: 1, metalness: .1, envMapIntensity: 1.2 });
  return rbox(30, 30, 1.6, m, .8);
}
