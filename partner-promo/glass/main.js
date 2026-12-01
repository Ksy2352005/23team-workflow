// 23 Team – Partneri együttműködés · Glass Product Render style (Lemo-Opuscar), vertical. TREATMENT.md has the plan.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, eio, eo, ei, ss, lerp } from '/core/lib.js';
import { makeStudio } from './studio.js';
import * as O from './objects.js';
const QS = new URLSearchParams(location.search), W = 1080, H = 1920, PR = innerWidth / W;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.domElement.style.width = innerWidth + 'px'; renderer.domElement.style.height = innerHeight + 'px';
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1; document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#000');
const camera = new THREE.PerspectiveCamera(34, W / H, 1, 3000);
const post = makePost(renderer, scene, camera, W * PR, H * PR, { ssaa: +(QS.get('ssaa') || 1), ao: false });
post.bloom.strength = .22; post.bloom.threshold = 1.1; post.bloom.radius = .45; post.vig.uniforms.amt.value = .32; post.vig.uniforms.contrast.value = .12;
const studio = makeStudio(renderer, scene); const U = studio.U; U.uA.value = O.ACC_A.clone(); U.uB.value = O.ACC_B.clone(); U.uRes.value.set(W * PR, H * PR);
const FY = studio.FLOOR.y;
const ov = document.getElementById('ov'); ov.width = innerWidth; ov.height = innerHeight; const oc = ov.getContext('2d'); const K = innerWidth / W;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const WORDS = await (await fetch('words.json')).json();
const T = (w, n = 0) => { let k = 0; for (const x of WORDS) if (x[0].replace(/[^\wáéíóöőúüű%]/gi, '').toLowerCase().startsWith(w.toLowerCase()) && k++ === n) return x[1]; throw new Error(w); };
const logoTex = await new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 648; c.height = 354; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 648, 354); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 648, 354); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; res(t); }; im.src = 'logo-23.png'; });
await document.fonts.load('200 120px IT', 'ÁÉŐŰ23%'); await document.fonts.load('500 30px IT', 'A');

// —— the objects ——
const shop = O.shop(); scene.add(shop);
const stars = [0, 1, 2, 3, 4].map(() => { const s = O.star(4.2); scene.add(s); return s; });
const tgt = O.target(); scene.add(tgt);
const path = O.guide([[0, 26, 4], [-12, 40, 6], [10, 56, 6], [-2, 72, 2]], .7); scene.add(path);
const kit = [O.hourglass(), O.prism(), O.gearRing(), O.beads()]; kit.forEach(k => scene.add(k));
const lens = O.lens23(logoTex); scene.add(lens);
const halo = O.guide(Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * Math.PI * 2) * 36, Math.sin(i / 48 * Math.PI * 2) * 36, 0]), .7, true); scene.add(halo);
const tile = O.brandTile(); scene.add(tile);
const plates = ['#05070c', '#00113F', 'turq', 'clear'].map(c => { const p = O.plate(c); scene.add(p); return p; });
const ALL = [shop, ...stars, tgt, path, ...kit, lens, halo, tile, ...plates];

// —— shots: [start, name]; each shot is its own presentation stage ——
const SHOTS = [[0, 'shop'], [T('De') - .15, 'kit'], [T('23') - .2, 'lens'], [T('Komplett') - .2, 'brand'], [T('Étlapokat') - .1, 'end']];
const shotAt = t => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return [SHOTS[i][0], SHOTS[i + 1] ? SHOTS[i + 1][0] : 999, SHOTS[i][1]]; };
const titles = [];   // [text, a, b]
titles.push(['23 TEAM', T('23') + .1, T('marketingcsapat') + 1.2]);

function frame(t) {
  const [t0, t1, name] = shotAt(t), u = seg(t, t0, t1);
  ALL.forEach(o => o.visible = false);
  let pos, look, fov = 34, focus = 140, aper = 120, sweep = null, envO = { left: 1, right: 1, top: 1, front: 1, back: 1, key: 0 }, bg = .9;
  const caus = [], waves = [];
  switch (name) {
    case 'shop': {
      shop.visible = true; shop.position.set(0, FY, 0); shop.rotation.y = -.35 + .2 * eio(u);
      const lit = ss(seg(t, T('láthatóságra') - .1, T('láthatóságra') + .7));
      shop.userData.body.material.roughness = lerp(.4, .12, lit); shop.userData.body.material.transmission = lerp(.82, .96, lit);
      shop.userData.core.emissiveIntensity = .03 + 1.3 * lit;
      O.setPulses(shop.userData.strip.material, lit > 0 ? [{ p: (t * .35) % 1, w: .06, a: 6 * lit, h: .2 }, { p: (t * .35 + .5) % 1, w: .06, a: 6 * lit, h: .7 }] : [], .05 * lit);
      if (lit > 0) { caus.push([0, 0, 34, .9 * lit]); for (let k = 0; k < 3; k++) { const a = T('láthatóságra') + k * .9; if (t > a) waves.push([0, 0, (t - a) * 38, .9 * Math.exp(-(t - a) * .7)]); } }
      const amb = ss(seg(t, .2, 2.4)); Object.assign(envO, { left: .25 + .75 * amb, right: .25 + .75 * amb, top: .2 + .8 * amb, back: .3 + .7 * amb });
      const sw = seg(t, .3, 1.9); if (sw > 0 && sw < 1) sweep = { x: lerp(-1, 1, sw), I: 7 * Math.sin(sw * Math.PI) };
      const hs = T('hírnévre');
      stars.forEach((s, i) => { const a = hs + i * .16, k = eo(seg(t, a, a + .7)); s.visible = k > 0; const ang = (i - 2) * .36;
        s.position.set(Math.sin(ang) * 30, FY + 52 + Math.cos(ang) * 8 + 10 * (1 - k), 4); s.rotation.y = (1 - k) * 2.4 + .3 * Math.sin(t + i); s.scale.setScalar(Math.max(.01, k)); s.userData.core.emissiveIntensity = 3 * ss(seg(t, a + .3, a + .6)); });
      const st = T('stratégiára'); path.visible = t > st - .2; path.position.set(0, FY, 0); O.setPulses(path.material, t > st ? [{ p: (t - st) * .9, w: .08, a: 9, h: .3 }] : [], t > st + 1.1 ? .4 : 0);
      tgt.visible = t > st + .7; tgt.position.set(-2, FY + 76, 2); tgt.scale.setScalar(Math.max(.01, eo(seg(t, st + .7, st + 1.3)))); tgt.userData.core.emissiveIntensity = 4 * ss(seg(t, st + 1.0, st + 1.3)); tgt.rotation.y = .4 * Math.sin(t * .6);
      const up = ss(seg(t, hs - .4, st + 1.2));
      pos = V(Math.sin(-.3 + .25 * u) * 235, FY + 30 + 26 * up, Math.cos(-.3 + .25 * u) * 235); look = V(0, FY + 26 + 24 * up, 0); focus = 235; aper = 90; break;
    }
    case 'kit': {   // exploded view on a ~40° axis; each part lights as it is named; snaps shut on „csapatot”
      const words = ['időt', 'kreativitást', 'szakértelmet', 'csapatot'], snap = T('csapatot') + .55, sn = ei(seg(t, snap, snap + .32)), axis = V(.3, .92, .15).normalize();
      kit.forEach((k, i) => { k.visible = true; const off = (i - 1.5) * 21 * (1 - sn) * eo(seg(t, t0, t0 + 1.4));
        const P = [[-16, -15, 4], [16, -12, -4], [-15, 16, -3], [16, 17, 3]][i], e = (1 - sn) * eo(seg(t, t0, t0 + 1.4)); k.position.set(P[0] * e, FY + 48 + P[1] * e, P[2] * e); void off; k.rotation.set(.3 * (i - 1.5) * (1 - sn), t * .25 * (1 - sn) + i, .15 * (i - 1.5) * (1 - sn));
        const a = T(words[i]) - .05, lit = ss(seg(t, a, a + .5)); if (k.userData.cores) k.userData.cores.forEach(c => c.emissiveIntensity = 3 * lit); else k.userData.core.emissiveIntensity = 3 * lit; k.scale.setScalar(1 - .1 * sn); });
      if (t > snap) { const d = t - snap; caus.push([0, 0, 40, 1.2 * Math.exp(-d * .8)]); waves.push([0, 0, d * 45, 1.2 * Math.exp(-d * .9)]); }
      const sw = seg(t, snap - .05, snap + .9); if (sw > 0 && sw < 1) sweep = { x: lerp(1, -1, sw), I: 6 * Math.sin(sw * Math.PI), tilt: .2 };
      const az = .7 - .45 * eio(u); pos = V(Math.sin(az) * 270, FY + 72, Math.cos(az) * 270); look = V(0, FY + 48, 0); focus = 270; aper = 70; break;
    }
    case 'lens': {
      lens.visible = halo.visible = true; const a = T('23'), k = eo(seg(t, a - .2, a + 1.3));
      lens.position.set(0, FY + 44, 0); lens.rotation.set(-.08, (1 - k) * -1.1 + .12 * Math.sin(t * .4), 0); lens.userData.mark.color.copy(O.ACC_A).multiplyScalar(.4 + 1.8 * ss(seg(t, a + .2, a + .9)));
      halo.position.copy(lens.position); halo.rotation.copy(lens.rotation);
      const ms = T('marketingcsapat'), pulses = []; for (let i = 0; i < 6; i++) { const s0 = ms + i * .22; if (t > s0) pulses.push({ p: i / 6 + (t - s0) * .08, w: .03, a: 7, h: i / 6 }); }
      O.setPulses(halo.material, pulses, t > ms ? .05 : 0); halo.scale.setScalar(Math.max(.01, ss(seg(t, ms - .3, ms + .4))));
      const nc = T('ügyfeleket'); for (let k2 = 0; k2 < 4; k2++) { const s0 = nc - .3 + k2 * .55; if (t > s0) waves.push([0, 0, (t - s0) * 40, Math.exp(-(t - s0) * .6)]); } if (t > nc - .3) caus.push([0, 0, 40, .8]);
      const sw = seg(t, a + .1, a + 1.3); if (sw > 0 && sw < 1) sweep = { x: lerp(-1, 1, sw), I: 7 * Math.sin(sw * Math.PI) };
      const d = lerp(250, 228, eio(u)); pos = V(Math.sin(.18 * Math.sin(t * .2)) * d, FY + 52 + 18 * ss(seg(t, nc - 1, nc + 1.5)), Math.cos(.18 * Math.sin(t * .2)) * d); look = V(0, FY + 40, 0); focus = d; aper = 90; break;
    }
    case 'brand': {
      tile.visible = true; tile.position.set(0, FY + 50, 0); tile.rotation.set(-.05, -.45 + .35 * eio(u), 0);
      const lg = T('logótól'); tile.userData.rings.forEach((r, i) => { const s0 = lg - .4 + i * .25, k = seg(t, s0, s0 + 1.0); O.setPulses(r.material, k > 0 ? [{ p: k, w: .12, a: 8 * (1 - .5 * k), h: .2 }] : [], ss(seg(t, s0 + .6, s0 + 1.2)) * .5); });
      tile.userData.core.emissiveIntensity = 3 * ss(seg(t, lg + .8, lg + 1.2));
      const vz = T('vizuális'), gr = T('grafikai');
      plates.forEach((p, i) => { p.visible = t > vz - .1; const k = eo(seg(t, vz + i * .12, vz + i * .12 + .9)), sn = ei(seg(t, gr + .2, gr + .5)); const spread = (i - 1.5) * 9 * k * (1 - sn);
        p.position.set(14 + spread * .6, FY + 14 + spread * .3, 26 - i * 2.5 * (1 - sn) + spread * .4); p.rotation.set(-.2, -.6 + .25 * k, .05 * (i - 1.5) * (1 - sn)); p.scale.setScalar(Math.max(.01, ss(seg(t, vz + i * .1, vz + i * .1 + .4)) * .8)); });
      if (t > gr + .5) { const d = t - gr - .5; caus.push([24, 16, 28, 1.1 * Math.exp(-d * .8)]); waves.push([24, 16, d * 40, Math.exp(-d)]); }
      const sw = seg(t, T('Komplett') + .2, T('Komplett') + 1.6); if (sw > 0 && sw < 1) sweep = { x: lerp(-1, 1, sw), I: 7 * Math.sin(sw * Math.PI), tilt: -.2 };
      const az = -.25 + .3 * eio(u); pos = V(Math.sin(az) * 235, FY + 52, Math.cos(az) * 235); look = V(4, FY + 44, 0); focus = 235; aper = 80; break;
    }
    default: { pos = V(0, 40, 160); look = V(0, 20, 0); envO = { left: .1, right: .1, top: .1, front: 0, back: .1, key: 0 }; }
  }
  // a breath through black at every cut
  const dip = Math.min(seg(t, t0, t0 + .28), 1 - seg(t, t1 - .22, t1)); post.vig.uniforms.fade.value = ss(dip) * .999 + .001;
  camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix();
  sweep && (sweep.az = Math.atan2(pos.x, pos.z));
  studio.updateEnv(Object.assign(envO, { sweep: sweep || { I: 0 } }));
  scene.backgroundIntensity = bg; U.uBgI.value = bg; U.uTime.value = t * .6; U.uCenter.value.set(0, 0);
  for (let i = 0; i < 3; i++) { const c = caus[i]; U.uC.value[i].set(c ? c[0] : 0, c ? c[1] : 0, c ? c[2] : 1, c ? c[3] : 0); }
  for (let i = 0; i < 12; i++) { const w = waves[i]; U.uWave.value[i].set(w ? w[0] : 0, w ? w[1] : 0, w ? w[2] : 0, w ? w[3] : 0); }
  post.dof.focus = focus; post.dof.aper = aper; post.dof.maxCoc = 10;
  scene.updateMatrixWorld(); camera.updateMatrixWorld(); studio.reflect(camera);
  post.composer.render();
  // titles: ultra-thin, wide tracking, upper third, a glint sweeping across
  oc.setTransform(K, 0, 0, K, 0, 0); oc.clearRect(0, 0, W, H);
  for (const [txt, a, b] of titles) { const k = Math.min(ss(seg(t, a, a + .6)), 1 - ss(seg(t, b - .5, b))); if (k <= 0) continue;
    oc.save(); oc.globalAlpha = k; oc.font = '200 118px IT'; oc.letterSpacing = '34px'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillStyle = '#F4F7FF'; oc.fillText(txt, W / 2 + 17, 300);
    const gx = lerp(-300, W + 300, seg(t, a + .1, a + 1.3)); const g = oc.createLinearGradient(gx - 160, 0, gx + 160, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = g; oc.fillRect(0, 200, W, 200); oc.restore(); }
}
window.DUR = +(QS.get('dur') || 38);
window.render = t => frame(t); frame(0); window.READY = true;
