// 23 Team – Partneri együttműködés: one continuous 3D journey (user 2026-11-30). The camera flies from station to station, led by a glowing
// turquoise orb; every service in Vera's voiceover is shown by 3D objects and live interfaces at the moment she says it (times from refs/words.json).
import { THREE, C, clamp, lerp, seg, ss, eio } from './lib.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStations } from './stations.js';
const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#020617', 18, 60);
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const camera = new THREE.PerspectiveCamera(40, W / H, .05, 200);
// the sky: black above, a deep navy glow in the middle
const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { a: { value: new THREE.Color('#000000') }, b: { value: new THREE.Color(C.navy) } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ float g = exp(-pow(p.y*2.2,2.)); gl_FragColor = vec4(mix(a, b*1.25, g), 1.); }' }));
scene.add(sky);
scene.add(new THREE.HemisphereLight('#cfe0ff', '#020617', .55));
const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(4, 8, 6); scene.add(key); scene.add(key.target);
// drifting dust: tiny turquoise and white points along the whole journey
{ let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; const n = 2400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), a = new THREE.Color(C.turq), b = new THREE.Color(C.white);
  for (let i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 40; pos[i * 3 + 1] = R() * 16 - 3; pos[i * 3 + 2] = 10 - R() * 640; const c = R() < .6 ? a : b; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .045, vertexColors: true, transparent: true, opacity: .7, depthWrite: false }))); }
// the orb that leads the eye from station to station
const orbTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(160,255,245,.95)'); g.addColorStop(.45, 'rgba(46,211,198,.35)'); g.addColorStop(1, 'rgba(46,211,198,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(cv); })();
const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: orbTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); orb.scale.setScalar(.42); scene.add(orb);
const orbLight = new THREE.PointLight(C.turq, 6, 6, 1.6); scene.add(orbLight);
const trail = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(orb.material.clone()); s.material.opacity = .5 * (1 - i / 14); s.scale.setScalar(.32 * (1 - i / 16)); scene.add(s); trail.push(s); }

let ST = [];
const V = (a) => new THREE.Vector3(...a);
function poseAt(st, u) {   // the station's own slow camera move (start → end pose, eased), in world space
  const o = st.g.position, e = eio(u), p = V(st.cam[0][0]).lerp(V(st.cam[1][0]), e).add(o), q = V(st.cam[0][1]).lerp(V(st.cam[1][1]), e).add(o);
  return [p, q, lerp(st.cam[0][2] || 40, st.cam[1][2] || 40, e)];
}
const TR = 1.5;   // seconds of flight between stations (centred on the boundary)
function cameraAt(t) {
  let k = ST.findIndex((s, i) => t < (ST[i + 1] ? ST[i + 1].t0 : 1e9)); if (k < 0) k = ST.length - 1;
  const s = ST[k], n = ST[k + 1], p = ST[k - 1];
  if (n && t > n.t0 - TR / 2) return fly(s, n, (t - (n.t0 - TR / 2)) / TR);
  if (p && t < s.t0 + TR / 2) return fly(p, s, (t - (s.t0 - TR / 2)) / TR);
  return [...poseAt(s, seg(t, s.t0 + TR / 2, (n ? n.t0 : s.t1) - TR / 2)), s, null];
}
function fly(a, b, u) {   // a smooth arc from the end of station a to the start of station b
  const [p0, q0, f0] = poseAt(a, 1), [p1, q1, f1] = poseAt(b, 0), e = eio(u), mid = p0.clone().lerp(p1, .5); mid.y += 1.6; mid.x += (b.g.position.x - a.g.position.x) * .15;
  const pa = p0.clone().lerp(mid, e), pb = mid.clone().lerp(p1, e), p = pa.lerp(pb, e), q = q0.clone().lerp(q1, ss(u));
  return [p, q, lerp(f0, f1, e), u < .5 ? a : b, { a, b, u }];
}
function orbAt(t, cam) {
  const [, , , s, tr] = cam;
  if (tr) { const pa = tr.a.g.position.clone().add(V(tr.a.orb)), pb = tr.b.g.position.clone().add(V(tr.b.orb)), e = eio(clamp(tr.u * 1.25 - .1)), m = pa.clone().lerp(pb, .5); m.y += 1.2; return pa.lerp(m, e).lerp(m.clone().lerp(pb, e), e); }
  const p = s.g.position.clone().add(V(s.orbAt ? s.orbAt(t) : s.orb)); p.y += .06 * Math.sin(t * 2.1); p.x += .04 * Math.sin(t * 1.3); return p;
}
const orbHist = [];
(async () => {
  await document.fonts.load('700 80px Montserrat', 'ÁÉŐŰáéőű%'); await document.fonts.load('700 160px Montserrat', 'A');
  ST = buildStations(scene);
  await Promise.all(ST.map(s => s.ready && s.ready()));
  window.DUR = +(new URLSearchParams(location.search).get('dur') || 290.6);
  window.render = t => {
    const cam = cameraAt(t), [p, q, fov] = cam; camera.position.copy(p); camera.lookAt(q); camera.fov = fov; camera.updateProjectionMatrix();
    key.position.copy(p).add(new THREE.Vector3(4, 7, 3)); key.target.position.copy(q);
    for (const s of ST) { const on = t > s.t0 - TR - .5 && t < (s.t1 ?? 1e9) + TR + .5; s.g.visible = on; if (on) s.update(t, camera); }
    const o = orbAt(t, cam); orb.position.copy(o); orbLight.position.copy(o); orb.material.opacity = t > 283.6 ? 1 - ss(seg(t, 283.6, 284.4)) : 1;
    orbHist.unshift(o.clone()); if (orbHist.length > 40) orbHist.pop();
    trail.forEach((s, i) => { const h = orbHist[Math.min(orbHist.length - 1, (i + 1) * 2)]; s.position.copy(h); s.visible = !!cam[4]; });
    renderer.render(scene, camera);
  };
  window.render(0); window.READY = true;
})();
