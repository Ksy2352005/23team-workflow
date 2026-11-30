// 23 Team – Partneri együttműködés, v2 (user 2026-11-30: v1 was "messy, ugly"; redo). One clean studio, one hero at a time at the centre,
// glass tiles with glowing line icons that transform into each other, a slow continuous camera, one short keyword at a time. Timed to Vera.
import { THREE, C, clamp, lerp, seg, ss, eio, eout, spring, loadIcons, icon, tile, face, rr, mats, logoTexture } from './kit.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const W = innerWidth, H = innerHeight, K = W / 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const cv = document.getElementById('c'), ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov); const oc = ov.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const camera = new THREE.PerspectiveCamera(34, W / H, .1, 200);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .5, .55, .92); composer.addPass(bloom); composer.addPass(new OutputPass());
// the studio: a black-to-navy backdrop, a dark glossy floor that fades into it, a soft turquoise pool of light under the hero
scene.add(new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { a: { value: new THREE.Color('#010208') }, b: { value: new THREE.Color('#06164a') } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ float g = exp(-pow((p.y-.05)*2.6,2.)) * smoothstep(-1.,.2,p.z*-1.+.2); gl_FragColor = vec4(mix(a,b,g*.9),1.); }' })));
const fade = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#888'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return new THREE.CanvasTexture(c); })();
const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 96), new THREE.MeshPhysicalMaterial({ color: '#020713', roughness: .22, metalness: .4, clearcoat: 1, alphaMap: fade, transparent: true })); floor.rotation.x = -PI / 2; scene.add(floor);
const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(.14), alphaMap: fade, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pool.rotation.x = -PI / 2; pool.position.y = .005; scene.add(pool);
scene.add(new THREE.HemisphereLight('#bcd0ff', '#000', .35));
const key = new THREE.SpotLight('#ffffff', 60, 30, .5, .7, 1.4); key.position.set(3, 7, 5); key.target.position.set(0, 1.4, 0); scene.add(key, key.target);
const rimL = new THREE.PointLight(C.turq, 18, 12, 1.5); rimL.position.set(-3, 2.5, -2.5); scene.add(rimL);
// fine floating particles
{ let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(R() - .5) * 16, R() * 7, (R() - .5) * 12 - 3], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(C.turq).multiplyScalar(1.2), size: .018, transparent: true, opacity: .55, depthWrite: false, toneMapped: false })); scene.add(pts); scene.userData.dust = pts; }

const WORDS = await (await fetch('words.json')).json();
const T = (w, n = 0) => { let k = 0; for (const x of WORDS) if (x[0].replace(/[^\wáéíóöőúüű%]/gi, '').toLowerCase().startsWith(w.toLowerCase()) && k++ === n) return x[1]; return null; };
// —— keywords: one at a time, top of the frame, clean type and a turquoise rule ——
const KW = [];
const kw = (text, a, b) => KW.push([text, a, b]);
function drawKW(t) {
  oc.setTransform(K, 0, 0, K, 0, 0); oc.clearRect(0, 0, 1080, 1920);
  for (const [text, a, b] of KW) {
    const u = ss(seg(t, a, a + .35)) * (1 - ss(seg(t, b - .3, b))); if (u <= 0) continue;
    oc.save(); oc.globalAlpha = u; oc.translate(540, 250 + 18 * (1 - u)); oc.textAlign = 'center'; oc.textBaseline = 'middle';
    oc.font = '700 64px Montserrat'; oc.letterSpacing = '6px'; oc.fillStyle = C.white; oc.shadowColor = 'rgba(46,211,198,.45)'; oc.shadowBlur = 26; oc.fillText(text.toUpperCase(), 0, 0); oc.shadowBlur = 0;
    const w = oc.measureText(text.toUpperCase()).width; oc.fillStyle = C.turq; oc.fillRect(-60 * u, 52, 120 * u, 5); oc.restore();
  }
}
const HERO = new THREE.Group(); scene.add(HERO);
const parts = []; const part = (o, f) => { HERO.add(o); parts.push([o, f]); return o; };
const LOGO = await logoTexture(); await loadIcons();
await document.fonts.load('700 64px Montserrat', 'ÁÉŐŰáéőű');

// ===================== the story =====================
const t0 = 0.3;
// 1. a business: one glass tile with a shop on it
const A = part(tile(1.7, 1.7, 'store'), t => {
  const up = spring(t, t0, .9), split = ss(seg(t, T('időt') - .6, T('időt')));
  A.visible = t < T('23') + .2; A.position.set(lerp(0, -.62, split), lerp(-.6, 1.65, up) + lerp(0, .64, split), 0); const s = lerp(1, .42, split); A.scale.setScalar(Math.max(.001, up * s * (1 - ss(seg(t, T('23') - .5, T('23'))))));
  A.rotation.y = .18 * sin(t * .5) * (1 - split);
  const lit = ss(seg(t, T('láthatóságra'), T('láthatóságra') + .5)); A.userData.rim.material.opacity = .35 + .65 * lit;
  A.userData.icon.userData.draw(seg(t, t0 + .3, t0 + 1.4) * (1 - ss(seg(t, T('stratégiára') - .2, T('stratégiára') + .2))));
});
const trend = icon('trending-up', .85, C.turq, 2); trend.position.z = .12; A.add(trend);
parts.push([trend, t => { trend.userData.draw(seg(t, T('stratégiára'), T('stratégiára') + .9)); trend.visible = t < T('időt') + .2; }]);
const clockI = icon('clock', .85, C.white, 1.4); clockI.position.z = .12; A.add(clockI); parts.push([clockI, t => { clockI.visible = t > T('időt'); clockI.userData.draw(seg(t, T('időt'), T('időt') + .7)); }]);
// visibility: a soft beam from above, a ripple on the floor
const beam = part(new THREE.Mesh(new THREE.ConeGeometry(1.25, 4.6, 64, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })), t => {
  beam.position.y = 3.3; beam.material.opacity = .14 * ss(seg(t, T('láthatóságra'), T('láthatóságra') + .6)) * (1 - ss(seg(t, T('De') - .4, T('De')))); beam.visible = beam.material.opacity > .001; });
const ripples = [0, 1, 2].map(i => part(new THREE.Mesh(new THREE.RingGeometry(.98, 1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(1.5), transparent: true, toneMapped: false, side: THREE.DoubleSide })), (t => r => {})(i)));
ripples.forEach((r, i) => { r.rotation.x = -PI / 2; r.position.y = .01; parts.push([r, t => { const a = T('láthatóságra'), u = ((t - a) / 1.6 + i / 3) % 1; r.visible = t > a && t < T('De'); r.scale.setScalar(.8 + u * 2.6); r.material.opacity = (1 - u) * .7; }]); });
// reputation: five stars in an arc above the tile, filling one by one
const stars = [0, 1, 2, 3, 4].map(i => { const s = icon('star', .34, C.white, 1.2); HERO.add(s); return s; });
parts.push([stars[0], t => stars.forEach((s, i) => { const a = T('hírnévre') + i * .14, u = spring(t, a, .5), out = ss(seg(t, T('De') - .3, T('De') + .2)), ang = (i - 2) * .32;
  s.visible = u > .01 && out < 1; s.position.set(sin(ang) * 1.25, 1.65 + cos(ang) * 1.22 - .05, .2); s.scale.setScalar(Math.max(.01, u * (1 - out))); s.userData.draw(1);
  s.userData.mat.color.set(t > a + .25 ? C.turq : C.white).multiplyScalar(t > a + .25 ? 2.2 : 1.1); })]);
// 2. what it takes: four tiles in a 2×2 grid (time, creativity, expertise, a pro team)
const grid = [['lightbulb', 'kreativitást', [.62, 2.29]], ['settings', 'szakértelmet', [-.62, 1.01]], ['users', 'csapatot', [.62, 1.01]]].map(([ic, w, [x, y]]) => {
  const g = part(tile(.72, .72, ic, { iconScale: .55 }), t => { const a = T(w), u = spring(t, a - .15, .7), go = ss(seg(t, T('23') - .6, T('23'))); g.visible = u > .01 && go < 1; g.position.set(lerp(x, 0, go), lerp(y, 1.65, go), 0); g.scale.setScalar(Math.max(.01, u * (1 - go))); g.rotation.y = (1 - u) * 1.2; g.userData.icon.userData.draw(seg(t, a, a + .7)); });
  return g; });
// 3. 23 Team: the four fuse into the badge; six service chips orbit it
const badge = part(new THREE.Group(), t => { const a = T('23'), u = spring(t, a - .05, .9), out = ss(seg(t, T('Komplett') - .5, T('Komplett') + .3)); badge.visible = u > .01 && out < 1; badge.position.set(0, 1.65, 0); badge.scale.setScalar(Math.max(.01, u * (1 - out * .999))); badge.rotation.y = (1 - eout(seg(t, a, a + 1.2))) * -.6 + .12 * sin(t * .6); });
{ const b = tile(1.9, 1.9, null, { depth: .16 }); badge.add(b); const l = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25 * 177 / 324), new THREE.MeshBasicMaterial({ map: LOGO, transparent: true, toneMapped: false })); l.position.z = .14; badge.add(l); }
const flash = part(new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turq).multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, alphaMap: fade })), t => { const u = seg(t, T('23') - .05, T('23') + .7); flash.visible = u > 0 && u < 1; flash.position.set(0, 1.65, .3); flash.scale.setScalar(.6 + u * 1.6); flash.material.opacity = (1 - u) * .35; });
const svc = ['palette', 'monitor', 'camera', 'smartphone', 'megaphone', 'chart-column'].map((ic, i) => part(tile(.62, .62, ic, { iconScale: .6 }), t => {
  const a = T('marketingcsapat') + i * .18, u = spring(t, a, .6), out = ss(seg(t, T('Komplett') - .7, T('Komplett'))), grow = ss(seg(t, T('online', 1), T('online', 1) + 1.2));
  const ang = i / 6 * PI * 2 + (t - a) * .32, R = lerp(1.45, 1.6, grow); const m = svc[i]; m.visible = u > .01 && out < 1;
  m.position.set(cos(ang) * R, 1.65 + sin(ang) * R * 1.05, sin(ang + 1) * .35 - .3); m.scale.setScalar(Math.max(.01, u * (1 - out))); m.rotation.y = -.25 * cos(ang); m.userData.icon.userData.draw(seg(t, a, a + .6)); }));
const newc = [0, 1, 2, 3, 4].map(i => part(icon('user-plus', .3, C.turq, 2), t => { const a = T('ügyfeleket') + i * .18, u = seg(t, a, a + 1.3), m = newc[i], ang = i * 1.25 + .4; m.visible = u > 0 && u < 1; m.position.set(cos(ang) * lerp(2.9, 1.05, eout(u)), 1.65 + sin(ang) * lerp(2.4, .85, eout(u)), .4); m.userData.draw(1); m.userData.mat.opacity = 1 - ss(seg(u, .75, 1)); }));
// 4. brand identity: a white brand board flips in; strategy, logo construction, palette and materials build on and around it
const board = part(new THREE.Group(), t => { const a = T('Komplett') - .2, u = spring(t, a, .9); board.visible = u > .01; board.position.set(0, 1.7, 0); board.scale.setScalar(Math.max(.01, u)); board.rotation.y = (1 - eout(seg(t, a, a + 1.1))) * -PI * .9 + .1 * sin(t * .5); });
{ const b = tile(1.9, 2.4, null, { depth: .08 }); board.add(b);
  const f = face(1.72, 2.22, (c, w, h, t) => {
    const P = (x, y) => [x * w, y * h], lw = w * .004;
    c.fillStyle = '#F4F7FF'; c.font = `700 ${w * .045}px Montserrat`; c.fillText('BRAND IDENTITY', w * .07, h * .07); c.fillStyle = C.turq; c.fillRect(w * .07, h * .085, w * .12, h * .006);
    const st = T('márkastratégiától'), lg = T('logótól'), vz = T('vizuális');
    // strategy: target rings
    const s1 = ss(seg(t, st, st + .7)); c.globalAlpha = s1; [.11, .075, .04].forEach((r, i) => { c.beginPath(); c.arc(w * .82, h * .1, w * r, 0, 7); c.fillStyle = i % 2 ? '#0b1f5c' : (i ? C.turq : '#F4F7FF'); c.fill(); }); c.globalAlpha = 1;
    // logo construction: circles draw on, then the mark fills
    const k = seg(t, lg - .4, lg + 1.1); c.strokeStyle = 'rgba(244,247,255,.55)'; c.lineWidth = lw;
    [[.5, .36, .22], [.38, .3, .12], [.62, .3, .12], [.5, .46, .08]].forEach(([x, y, r], i) => { const u = clamp(k * 1.6 - i * .2); if (u > 0) { c.beginPath(); c.arc(w * x, h * y, w * r, -PI / 2, -PI / 2 + u * PI * 2); c.stroke(); } });
    const fm = ss(seg(t, lg + .6, lg + 1.3)); if (fm > 0) { c.globalAlpha = fm; c.fillStyle = '#F4F7FF'; c.beginPath(); c.arc(w * .5, h * .36, w * .16, 0, 7); c.fill(); c.fillStyle = C.turq; c.beginPath(); c.arc(w * .56, h * .31, w * .07, 0, 7); c.fill(); c.fillStyle = '#0b1f5c'; c.font = `700 ${w * .09}px Montserrat`; c.textAlign = 'center'; c.fillText('B', w * .48, h * .39); c.textAlign = 'left'; c.globalAlpha = 1; }
    // visual concept: palette row and type specimen
    const v = seg(t, vz, vz + 1.0); ['#04050a', '#00113F', C.turq, '#F4F7FF'].forEach((col, i) => { const u = ss(clamp(v * 2 - i * .25)); if (u <= 0) return; c.fillStyle = col; rr(c, w * (.07 + i * .22), h * .62 + (1 - u) * h * .04, w * .19, h * .1, w * .02); c.globalAlpha = u; c.fill(); c.strokeStyle = 'rgba(244,247,255,.5)'; c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; });
    const ty = ss(seg(t, vz + .5, vz + 1.2)); c.globalAlpha = ty; c.fillStyle = '#F4F7FF'; c.font = `700 ${w * .14}px Montserrat`; c.fillText('Aa', w * .07, h * .9); c.fillStyle = '#9aa4c4'; c.font = `700 ${w * .035}px Montserrat`; c.fillText('Montserrat Bold', w * .32, h * .86); c.fillText('ÁÉŐŰ 0123', w * .32, h * .91); c.globalAlpha = 1;
  }); f.position.z = .1; board.add(f); parts.push([f, t => board.visible && f.userData.update(t)]); }
const mats3 = [['layout-template', -1.25, .55], ['image', 1.25, .55], ['panels-top-left', 1.2, 2.85]].map(([ic, x, y], i) => part(tile(.6, .75, ic, { iconScale: .55 }), t => {
  const a = T('grafikai') + i * .2, u = spring(t, a, .7), m = mats3[i]; m.visible = u > .01; m.position.set(lerp(0, x, eout(seg(t, a, a + .8))), lerp(1.7, y, eout(seg(t, a, a + .8))), -.4); m.scale.setScalar(Math.max(.01, u)); m.rotation.y = -x * .18; m.userData.icon.userData.draw(seg(t, a + .2, a + .9)); }));

kw('Láthatóság', T('láthatóságra'), T('hírnévre') - .05); kw('Hírnév', T('hírnévre'), T('stratégiára') - .05); kw('Stratégia', T('stratégiára'), T('De'));
kw('Idő', T('időt'), T('kreativitást') - .05); kw('Kreativitás', T('kreativitást'), T('szakértelmet') - .05); kw('Szakértelem', T('szakértelmet'), T('csapatot') - .05); kw('Profi csapat', T('csapatot'), T('23') - .1);
kw('23 Team', T('23'), T('marketingcsapat') - .05); kw('Teljes körű marketing', T('marketingcsapat'), T('ügyfeleket') - .05); kw('Új ügyfelek', T('ügyfeleket'), T('Komplett') - .1);
kw('Márkaidentitás', T('Komplett'), T('márkastratégiától') - .05); kw('Stratégia', T('márkastratégiától'), T('logótól') - .05); kw('Logó', T('logótól'), T('vizuális') - .05); kw('Vizuális koncepció', T('vizuális'), T('grafikai') - .05); kw('Grafikai anyagok', T('grafikai'), T('Étlapokat'));

// —— the camera: a slow continuous orbit that breathes in at each new idea ——
const beats = [T('Minden'), T('De'), T('23'), T('Komplett'), T('Étlapokat')];
function cam(t) {
  const a = .32 * sin(t * .11) + .12 * sin(t * .23), push = beats.reduce((s, b) => s + .5 * Math.exp(-(((t - b - .6) / 1.1) ** 2)), 0), R = 7.4 - push - .25 * sin(t * .17);
  camera.position.set(sin(a) * R, 2.0 + .25 * sin(t * .13), cos(a) * R); camera.lookAt(0, 1.62 + .05 * sin(t * .3), 0);
}
window.DUR = +(new URLSearchParams(location.search).get('dur') || 42);
window.render = t => { cam(t); for (const [, f] of parts) f(t); scene.userData.dust.rotation.y = t * .01; composer.render(); drawKW(t); };
window.render(0); window.READY = true;
