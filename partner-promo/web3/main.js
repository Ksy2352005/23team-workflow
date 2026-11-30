// 23 Team – Partneri együttműködés, v3 in the user's reference style (2026-11-30: "minimal, elegant, mostly visuals, very few words, a moving 3D
// world, visuals transforming one by one"). The world is a long row of scenes along x; the camera drifts through each and whip-pans to the next,
// the bed swapping between deep blue and off-white mid-whip. Every object lives in exactly one scene and pops in/out on Vera's words.
import { THREE, C, clamp, lerp, seg, ss, eio, eout, pop, life, clay, shadowed, loadIcons, icon, rbox, pawn, shop, chip, card, rr, flow, logoTex } from './kit.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const W = innerWidth, H = innerHeight, K = W / 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
const camera = new THREE.PerspectiveCamera(28, W / H, .1, 200);
// the bed: a screen-space radial gradient, blue or off-white (mixed by u)
const bedU = { a0: { value: new THREE.Color('#1550b8') }, a1: { value: new THREE.Color('#06246a') }, b0: { value: new THREE.Color('#ffffff') }, b1: { value: new THREE.Color('#e3e8f1') }, mixv: { value: 0 } };
const bed = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: bedU, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: 'uniform vec3 a0,a1,b0,b1; uniform float mixv; varying vec2 v; void main(){ float d = length((v - vec2(.5,.55)) * vec2(1.,.62)) * 1.55; d = clamp(d,0.,1.); vec3 a = mix(a0,a1,d*d); vec3 b = mix(b0,b1,d*d); gl_FragColor = vec4(mix(a,b,mixv),1.); }' }));
bed.renderOrder = -1; bed.frustumCulled = false; scene.add(bed);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.ShadowMaterial({ opacity: .2 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
scene.add(new THREE.HemisphereLight('#ffffff', '#8aa0c8', 1.25));
const sun = new THREE.DirectionalLight('#ffffff', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.bias = -.0005;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 30 }); scene.add(sun, sun.target);
// motion blur for the whip-pans: a horizontal smear whose strength follows the pan speed
const blur = new ShaderPass({ uniforms: { tDiffuse: { value: null }, amt: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float amt; varying vec2 v; void main(){ vec4 c = vec4(0.); for (int i = 0; i < 24; i++){ float o = (float(i)/23. - .5) * amt; c += texture2D(tDiffuse, v + vec2(o, 0.)); } gl_FragColor = c / 24.; }' });
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); composer.addPass(blur); composer.addPass(new OutputPass());

const WORDS = await (await fetch('words.json')).json();
const T = (w, n = 0) => { let k = 0; for (const x of WORDS) if (x[0].replace(/[^\wáéíóöőúüű%]/gi, '').toLowerCase().startsWith(w.toLowerCase()) && k++ === n) return x[1]; throw new Error('word ' + w); };
await loadIcons(); const LOGO_N = await logoTex(C.navy), LOGO_W = await logoTex('#F4F7FF');
await document.fonts.load('900 120px MBlack', 'ÁÉŐŰ23%'); await document.fonts.load('700 60px Montserrat', 'ÁÉŐŰ');

// —— scenes: [start, bed ('b' blue | 'w' white), x of its stage] ——
const SC = []; const scn = (t0, bedc) => { const x = SC.length * 9; SC.push({ t0, bed: bedc, x, g: new THREE.Group(), fx: [] }); const s = SC[SC.length - 1]; s.g.position.x = x; scene.add(s.g); return s; };
const add = (s, o, f) => { s.g.add(o); if (f) s.fx.push(f); return o; };
const WHIP = .55;

// ===== 1. every business needs visibility, reputation, the right strategy (blue) =====
{ const s = scn(0, 'b');
  const sh = add(s, shop(C.grey, 1.25), t => { const u = pop(t, .35, .7); sh.scale.setScalar(1.25 * Math.max(.001, u)); if (t > T('láthatóságra')) sh.userData.setAwn(C.turq); sh.rotation.y = .12 * sin(t * .5); });
  sh.position.set(0, 0, 0);
  const glow = add(s, new THREE.Mesh(new THREE.RingGeometry(.9, 1.0, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(1.2), transparent: true, toneMapped: false })), t => { const u = ((t - T('láthatóságra')) / 1.4) % 1; glow.visible = t > T('láthatóságra') && t < T('De'); glow.scale.setScalar(.6 + u * 1.6); glow.material.opacity = (1 - u) * .8; });
  glow.rotation.x = -PI / 2; glow.position.y = .01;
  const ppl = [[-2.6, 1.0, .9, C.white], [2.7, -1.3, 1.2, C.white], [-2.6, 1.6, 1.7, C.white]].map(([x0, dx, z, col], i) => { const p = add(s, pawn(col, 1.0), t => {
      const st = T('láthatóságra') + .1 * i, walk = clamp((Math.min(t, st) - .2) / 3.2), back = t > st;
      p.position.set(x0 + dx * walk + (back ? Math.sign(-x0) * .55 * eout(seg(t, st, st + 1.2)) : 0), 0, z); p.rotation.y = back ? 0 : Math.sign(dx) * .6; p.position.y = back ? 0 : .03 * Math.abs(sin(t * 9 + i));
      if (back) p.userData.setCol(C.turq); p.visible = t < T('De') - .1; }); return p; });
  const stars = [0, 1, 2, 3, 4].map(i => add(s, chip('star', .34, C.white, C.turq), t => { const a = T('hírnévre') + i * .12, u = life(t, a, T('stratégiára') + .2); const c = stars[i]; c.visible = u > .01; c.scale.setScalar(Math.max(.01, u)); c.position.set((i - 2) * .42, 1.65 + .03 * sin(t * 3 + i), .2); }));
  const line = add(s, flow([[0, 1.25, .1], [-.5, 1.8, .2], [.4, 2.4, .2], [-.1, 3.05, .1]]), t => line.userData.draw(eio(seg(t, T('stratégiára'), T('stratégiára') + 1.0))));
  const target = add(s, chip('target', .5, C.turq, C.white), t => { const u = pop(t, T('stratégiára') + .9, .5); target.visible = u > .01; target.scale.setScalar(Math.max(.01, u)); target.position.set(-.1, 3.2, .1); });
  s.cam = t => [[0, 1.55, 9.4 - .5 * ss(seg(t, 0, 8))], [0, 1.45, 0]];
}
// ===== 2. but it takes time, creativity, expertise and a professional team (white) =====
{ const s = scn(T('De') - .1, 'w');
  const prof = add(s, card(1.3, 1.7, (c, w, h, t) => { c.fillStyle = '#e7ecf6'; rr(c, w * .08, h * .07, w * .84, h * .42, w * .06); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(w * .5, h * .28, w * .14, 0, 7); c.fill();
      c.fillStyle = C.ink; rr(c, w * .2, h * .58, w * .6, h * .05, h * .025); c.fill(); c.fillStyle = '#c9d1e2'; rr(c, w * .28, h * .67, w * .44, h * .035, h * .02); c.fill(); rr(c, w * .32, h * .74, w * .36, h * .035, h * .02); c.fill();
      c.fillStyle = C.turq; rr(c, w * .3, h * .83, w * .4, h * .08, h * .04); c.fill(); }), t => { const u = life(t, T('De'), T('időt') - .05); prof.visible = u > .01; prof.scale.setScalar(Math.max(.01, u)); prof.position.set(0, 1.35, 0); prof.rotation.y = .15 * sin(t * .7); prof.userData.update(t); });
  const four = [['clock', 'időt'], ['lightbulb', 'kreativitást'], ['settings', 'szakértelmet'], ['users', 'csapatot']].map(([ic, w], i) => add(s, chip(ic, .5, i === 3 ? C.turq : C.white, i === 3 ? C.white : C.ink), t => {
    const a = T(w) - .1, u = life(t, a, T('23') - .2), c = four[i], up = ss(seg(t, T('csapatot'), T('csapatot') + .6)); c.visible = u > .01; c.scale.setScalar(Math.max(.01, u));
    const n = Math.min(4, 1 + four.filter((_, k) => t > T(['időt', 'kreativitást', 'szakértelmet', 'csapatot'][k]) - .1).length - 1 + 1); const k = Math.max(1, four.filter((_, k) => t > T(['időt', 'kreativitást', 'szakértelmet', 'csapatot'][k]) - .1).length);
    c.position.set((i - (k - 1) / 2) * .64, lerp(1.35, 2.1, up), .2); c.rotation.y = (1 - eout(seg(t, a, a + .5))) * 1.2; }));
  const team = [0, 1, 2, 3].map(i => add(s, pawn(i === 1 ? C.turq : C.ink, .95), t => { const a = T('csapatot') + .15 + i * .08, u = life(t, a, T('23') - .2); const p = team[i]; p.visible = u > .01; p.scale.setScalar(.95 * Math.max(.01, u)); p.position.set((i - 1.5) * .55, 0, .5); p.rotation.y = .3 * sin(t + i); }));
  s.cam = t => [[0, 1.4, 8.6], [0, 1.25, 0]];
}
// ===== 3. 23 Team: a full-service marketing team; everything brands need to grow online and win new clients (blue) =====
{ const s = scn(T('23') - .25, 'b');
  const tok = add(s, new THREE.Group(), t => { const u = pop(t, T('23') - .05, .8), out = seg(t, T('Komplett') - .5, T('Komplett') - .1); tok.visible = u > .01 && out < 1; tok.scale.setScalar(Math.max(.01, u * (1 - eio(out)))); tok.position.set(0, 1.55, 0); tok.rotation.y = (1 - eout(seg(t, T('23'), T('23') + 1))) * -1.2 + .1 * sin(t * .6); });
  { const slab = rbox(1.1, 1.1, .3, clay(C.white, { rough: .45 }), .32); tok.add(slab); const l = new THREE.Mesh(new THREE.PlaneGeometry(.74, .74 * 177 / 324), new THREE.MeshBasicMaterial({ map: LOGO_N, transparent: true })); l.position.z = .155; tok.add(l); shadowed(tok); }
  const ring = ['store', 'palette', 'monitor', 'shopping-cart', 'camera', 'clapperboard', 'smartphone', 'calendar', 'megaphone', 'chart-column', 'heart', 'users'].map((ic, i) => add(s, chip(ic, .3, i === 4 || i === 9 ? C.turq : C.white, i === 4 || i === 9 ? C.white : C.ink), t => {
    const a = T('marketingcsapat') + i * .09, u = life(t, a, T('Komplett') - .25), c = ring[i], ang = PI / 2 - i / 12 * PI * 2 - (t - a) * .12; c.visible = u > .01; c.scale.setScalar(Math.max(.01, u));
    const R = 1.1 + .03 * sin(t * 2 + i); c.position.set(cos(ang) * R, 1.55 + sin(ang) * R, .1); }));
  const up = add(s, flow([[0, 2.75, .2], [.4, 3.25, .2], [-.3, 3.75, .2], [.1, 4.4, .2]]), t => { up.userData.draw(eio(seg(t, T('online', 1), T('online', 1) + 1.1)), 0); up.visible = up.visible && t < T('Komplett') - .3; });
  const fans = [0, 1, 2, 3, 4, 5].map(i => add(s, pawn(C.white, .8), t => { const a = T('ügyfeleket') - .1 + i * .1, u = life(t, a, T('Komplett') - .25), p = fans[i], side = i % 2 ? 1 : -1, k = eout(seg(t, a, a + 1.1));
    p.visible = u > .01; p.scale.setScalar(.8 * Math.max(.01, u)); p.position.set(side * lerp(2.6, .55 + .32 * Math.floor(i / 2), k), 0, 1.0 + .35 * Math.floor(i / 2)); p.rotation.y = -side * .7; if (k > .95) p.userData.setCol(C.turq); }));
  s.cam = t => [[0, 1.7, 9.6 - .6 * ss(seg(t, T('23'), T('Komplett')))], [0, 1.55, 0]];
}
// ===== 4. brand identity: strategy, logo, visual concept, professional graphic materials (white) =====
{ const s = scn(T('Komplett') - .25, 'w');
  const st = T('márkastratégiától'), lg = T('logótól'), vz = T('vizuális'), gr = T('grafikai');
  const board = add(s, card(1.5, 1.9, (c, w, h, t) => {
      const lw = w * .006; c.strokeStyle = 'rgba(11,42,110,.35)'; c.lineWidth = lw;
      const k = seg(t, lg - .5, lg + 1.0); [[.5, .42, .26], [.36, .36, .14], [.64, .36, .14], [.5, .54, .1]].forEach(([x, y, r], i) => { const u = clamp(k * 1.7 - i * .22); if (u > 0) { c.beginPath(); c.arc(w * x, h * y, w * r, -PI / 2, -PI / 2 + u * PI * 2); c.stroke(); } });
      const fm = ss(seg(t, lg + .5, lg + 1.2)); if (fm > 0) { c.globalAlpha = fm; c.fillStyle = C.ink; c.beginPath(); c.arc(w * .5, h * .42, w * .19, 0, 7); c.fill(); c.fillStyle = C.turq; c.beginPath(); c.arc(w * .6, h * .35, w * .085, 0, 7); c.fill(); c.globalAlpha = 1; }
      const ty = ss(seg(t, vz + .4, vz + 1.1)); c.globalAlpha = ty; c.fillStyle = C.ink; c.font = `900 ${w * .16}px MBlack`; c.textAlign = 'center'; c.fillText('Aa', w * .5, h * .86); c.globalAlpha = 1; }),
    t => { const u = life(t, T('Komplett'), gr + .1), b = board; b.visible = u > .01; b.scale.setScalar(Math.max(.01, u)); b.position.set(0, 1.4, 0); b.rotation.y = (1 - eout(seg(t, T('Komplett'), T('Komplett') + .9))) * -1.4 + .12 * sin(t * .6); b.userData.update(t); });
  const tgt = add(s, chip('target', .46, C.turq, C.white), t => { const u = life(t, st, gr + .1); tgt.visible = u > .01; tgt.scale.setScalar(Math.max(.01, u)); tgt.position.set(-.62, 2.4, .3); });
  const pal = [C.navy, '#1550b8', C.turq, C.white].map((col, i) => add(s, rbox(.34, .34, .12, clay(col, { rough: .45 }), .08), t => { const a = vz + i * .12, u = life(t, a, gr + .1), p = pal[i]; p.visible = u > .01; p.scale.setScalar(Math.max(.01, u)); p.position.set((i - 1.5) * .44, .22, .7); }));
  pal.forEach(shadowed);
  const mats = [['image', -.72, 1.2, -.3], ['layout-template', 0, 1.55, 0], ['panels-top-left', .72, 1.2, .3]].map(([ic, x, y, r], i) => add(s, (() => { const g = card(.72, .95, null); const c2 = chip(ic, .42, i === 1 ? C.turq : '#e7ecf6', i === 1 ? C.white : C.ink); c2.position.set(0, .15, .06); g.add(c2); return g; })(), t => {
    const a = gr + i * .14, u = life(t, a, T('Étlapokat') + .2), m = mats[i]; m.visible = u > .01; m.scale.setScalar(Math.max(.01, u)); m.position.set(lerp(0, x, eout(seg(t, a, a + .7))), y, i === 1 ? .3 : 0); m.rotation.y = r; }));
  s.cam = t => [[0, 1.45, 8.8], [0, 1.35, 0]];
}
// ===== 5. (test end) menus… =====
{ const s = scn(T('Étlapokat') - .2, 'b'); s.cam = t => [[0, 1.5, 9], [0, 1.4, 0]]; }

// —— camera, whips and the bed ——
function sceneAt(t) { let k = 0; while (k + 1 < SC.length && t >= SC[k + 1].t0) k++; return k; }
function render(t) {
  const k = sceneAt(t), s = SC[k], n = SC[k + 1];
  let [p, q] = s.cam(t), x = s.x, wv = 0, bedv = s.bed === 'w' ? 1 : 0;
  if (n && t > n.t0 - WHIP) { const u = (t - (n.t0 - WHIP)) / WHIP, [p2, q2] = n.cam(n.t0); x = lerp(s.x, n.x, eio(u)); p = p.map((v, i) => lerp(v, p2[i], eio(u))); q = q.map((v, i) => lerp(v, q2[i], eio(u))); wv = Math.sin(PI * u); if (u > .5) bedv = n.bed === 'w' ? 1 : 0; }
  const drift = [.25 * sin(t * .21), .08 * sin(t * .17), 0];
  camera.position.set(x + p[0] + drift[0], p[1] + drift[1], p[2]); camera.lookAt(x + q[0] + drift[0] * .3, q[1], q[2]);
  bedU.mixv.value = bedv; blur.uniforms.amt.value = .22 * wv; ground.material.opacity = bedv ? .16 : .3;
  sun.position.set(camera.position.x + 3, 9, 6); sun.target.position.set(camera.position.x, 0, 0);
  for (const sc of SC) { const on = Math.abs(sc.x - camera.position.x) < 8; sc.g.visible = on; if (on) sc.fx.forEach(f => f(t)); }
  composer.render();
}
window.DUR = +(new URLSearchParams(location.search).get('dur') || 40);
window.render = render; render(0); window.READY = true;
