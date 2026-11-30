// The stations of the journey, one per idea of the script, timed to Vera's words (refs/words.json; times in seconds).
import { THREE, C, M, mat, clamp, lerp, seg, ss, spring, life, rbox, cyl, sph, torus, group, at, screen, label, keyword, canvasRR, figure } from './lib.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
let SEED = 23; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };   // seeded: every render worker builds the same world
let SC;
function station(t0, t1, k, cam, orb) {
  const g = new THREE.Group(); g.position.set(k % 2 ? 3.2 : -3.2, 0, -k * 13); SC.add(g);   // close enough that the next scene is already in view during each flight
  orb = [k % 2 ? 1.05 : -1.05, 3.25, .35];   // the orb waits beside each scene, never in front of what it shows
  const st = { t0, t1, g, cam, orb, kws: [], live: [], fx: [] };
  // a round glossy stage under every station with a turquoise rim
  const stage = cyl(2.4, .12, M().black, 72); stage.position.y = -.06; g.add(stage); const rim = torus(2.4, .025, M().glow); rim.rotation.x = PI / 2; g.add(rim);
  st.update = (t, camera) => {
    for (const [o, a, b] of st.kws) { const s = life(t, a, b, .5); o.visible = s > .001; o.scale.setScalar(Math.max(.001, s)); o.quaternion.copy(camera.quaternion); }
    for (const [o, a, b, d] of st.live) { const s = life(t, a, b, d || .6); o.visible = s > .001; o.scale.setScalar(Math.max(.001, s)); }
    for (const f of st.fx) f(t, camera);
  };
  return st;
}
const kw = (st, text, a, b, p, size = .3) => { const o = keyword(text, size); at(o, ...p); st.g.add(o); st.kws.push([o, pre(st, a), b]); return o; };
const pre = (st, a) => a < st.t0 + 1.2 ? st.t0 - .7 : a;   // the first things of a scene build in while the camera is still flying to it
const show = (st, o, a, b = 1e9, d) => { st.g.add(o); st.live.push([o, pre(st, a), b, d]); return o; };
const fx = (st, f) => st.fx.push(f);
const live = (st, o) => { st.fx.push(t => o.visible && o.userData.update(t)); return o; };
function star(r, m) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? r * .45 : r; i ? s.lineTo(cos(a) * rr, sin(a) * rr) : s.moveTo(cos(a) * rr, sin(a) * rr); } return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: r * .25, bevelEnabled: true, bevelSize: r * .05, bevelThickness: r * .05, bevelSegments: 2 }), m); }
function gear(r, m) { const g = group(torus(r * .75, r * .22, m)); for (let i = 0; i < 8; i++) { const b = rbox(r * .32, r * .36, r * .4, m, .02); const a = i * PI / 4; at(b, cos(a) * r, sin(a) * r, 0, 0, 0, a); g.add(b); } return g; }
function storefront(s = 1, awn = C.turq) {
  const m = M(), b = rbox(1.2 * s, .9 * s, .8 * s, m.white, .05); b.position.y = .45 * s;
  const roof = rbox(1.35 * s, .12 * s, .95 * s, m.navy, .03); roof.position.y = .96 * s;
  const win = rbox(.55 * s, .4 * s, .02, mat('win', '#9fd8ff', { emit: '#5ab8ff', ei: .5, rough: .1 }), .01); at(win, -.22 * s, .5 * s, .41 * s);
  const door = rbox(.28 * s, .55 * s, .02, m.navy, .01); at(door, .35 * s, .3 * s, .41 * s);
  const aw = group(); for (let i = 0; i < 6; i++) { const p = rbox(.2 * s, .04 * s, .3 * s, i % 2 ? m.white : mat('awn' + awn, awn, { emit: awn, ei: .25 }), .01); at(p, -.5 * s + i * .2 * s, .8 * s, .5 * s, .35); aw.add(p); }
  return group(b, roof, win, door, aw);
}
function logoTex(path = 'logo-23.png') {   // the 23 logo tinted white
  const cv = document.createElement('canvas'); cv.width = 648; cv.height = 354; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const im = new Image(); im.onload = () => { const c = cv.getContext('2d'); c.drawImage(im, 0, 0, 648, 354); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#F4F7FF'; c.fillRect(0, 0, 648, 354); tex.needsUpdate = true; }; im.src = path; return tex; }
function badge(r = .9) {   // the 23 Team badge: a thick navy disc, turquoise rim, the white 23 logo on its face
  const m = M(), d = cyl(r, .22, m.navy, 64); d.rotation.x = PI / 2;
  const rim = torus(r, .05, m.glow); const face = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.35, r * 1.35 * 177 / 324), new THREE.MeshBasicMaterial({ map: LOGO, transparent: true, toneMapped: false })); face.position.z = .12;
  return group(d, rim, face);
}
let LOGO;
function icon(kind, s = .35) {   // small service icons (palette, browser, camera, phone, megaphone, chart)
  const m = M();
  if (kind === 'palette') { const g = group(cyl(s, .06, m.white)); g.children[0].rotation.x = PI / 2; [C.turq, C.navy, '#05060b', '#f2c230'].forEach((c, i) => { const d = cyl(s * .2, .08, mat('pal' + c, c, { emit: c, ei: c === C.turq ? .4 : 0 })); d.rotation.x = PI / 2; at(d, cos(i * 1.4 + .5) * s * .55, sin(i * 1.4 + .5) * s * .55, .02); g.add(d); }); return g; }
  if (kind === 'browser') { const b = rbox(s * 2, s * 1.4, .06, m.white, .05); const bar = rbox(s * 2, s * .22, .07, m.turq, .03); bar.position.y = s * .6; const c1 = rbox(s * 1.6, s * .35, .07, m.navy, .02); c1.position.y = s * .12; const c2 = rbox(s * .7, s * .4, .07, m.grey, .02); at(c2, -s * .45, -s * .38, 0); const c3 = c2.clone(); c3.position.x = s * .45; return group(b, bar, c1, c2, c3); }
  if (kind === 'camera') { const b = rbox(s * 1.8, s * 1.2, s * .8, m.black, .08); const l = cyl(s * .42, s * .5, m.navy); l.rotation.x = PI / 2; l.position.z = s * .55; const ring = torus(s * .42, s * .05, m.glow); ring.position.z = s * .8; const f = rbox(s * .4, s * .25, s * .3, m.white, .03); at(f, -s * .55, s * .7, 0); return group(b, l, ring, f); }
  if (kind === 'phone') { const b = rbox(s, s * 2, .08, m.black, .08); const sc = rbox(s * .86, s * 1.8, .02, m.turq, .04); sc.position.z = .045; return group(b, sc); }
  if (kind === 'mega') { const c = cyl(s * .2, s * 1.1, m.white, 32, s * .55); c.rotation.z = -PI / 2; const h = rbox(s * .25, s * .5, s * .2, m.turq, .04); at(h, -s * .3, -s * .35, 0); return group(c, h); }
  if (kind === 'chart') { const g = group(); [.4, .7, 1.0, 1.4].forEach((h, i) => { const b = rbox(s * .32, s * h, s * .32, i === 3 ? m.turq : m.white, .03); at(b, -s * .55 + i * s * .38, s * h / 2 - s * .6, 0); g.add(b); }); return g; }
  return group(sph(s, m.turq));
}
function bars(n, m, w = .22, gap = .12) { const g = group(); for (let i = 0; i < n; i++) { const b = rbox(w, 1, w, m, .03); b.position.x = (i - (n - 1) / 2) * (w + gap); g.add(b); } return g; }
function setBar(b, h) { b.scale.y = Math.max(.001, h); b.position.y = h / 2; }
function rings(st, center, t0, color = C.turq, every = 1.1, n = 3, maxR = 2.2) {   // expanding pulse rings
  const rs = []; for (let i = 0; i < n; i++) { const r = torus(1, .015, new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false })); r.rotation.x = PI / 2; at(r, ...center); r.rotation.x = PI / 2; st.g.add(r); rs.push(r); }
  fx(st, t => rs.forEach((r, i) => { const u = ((t - t0) / every + i / n) % 1; r.visible = t > t0; r.scale.setScalar(.2 + u * maxR); r.material.opacity = (1 - u) * .8; }));
}

export function buildStations(scene) {
  SC = scene; LOGO = logoTex(); const m = M(), S = [];
  // —— A (0–17): every business needs visibility, a good reputation, the right strategy… and building it takes time, creativity, expertise, a team
  { const st = station(0, 17, 0, [[[0, 1.7, 6.6], [0, 1.25, 0], 46], [[0, 4.4, 6.4], [0, 4.2, 0], 46]], [0, 2.4, .6]); S.push(st);
    const shop = show(st, storefront(1.15), .2, 1e9, .8);
    rings(st, [0, .02, 0], 2.8, C.turq, 1.2, 3, 2.3); kw(st, 'Láthatóság', 2.8, 8.4, [0, 3.05, .5]);
    const stars = group(); for (let i = 0; i < 5; i++) { const s = star(.14, mat('starOff', '#3a4466', { rough: .4 })); at(s, (i - 2) * .36, 0, 0); stars.add(s); } at(stars, 0, 1.75, .3); show(st, stars, 3.9);
    fx(st, t => stars.children.forEach((s, i) => { const on = t > 4.0 + i * .2; s.material = on ? m.gold : mat('starOff', '#3a4466'); s.rotation.y = on ? (1 - ss(seg(t, 4.0 + i * .2, 4.4 + i * .2))) * PI * 2 : 0; })); kw(st, 'Hírnév', 4.6, 8.4, [0, 2.65, .5], .26);
    const comp = group(torus(.32, .03, m.white), sph(.05, m.turq)); const needle = rbox(.06, .5, .03, m.turq, .02); comp.add(needle); at(comp, -.95, 1.1, .7); show(st, comp, 6.0);
    fx(st, t => { needle.rotation.z = lerp(2.6, 0, ss(seg(t, 6.1, 7.0))) + .05 * sin(t * 6); }); kw(st, 'Stratégia', 6.2, 8.4, [-.95, .55, .9], .2);
    const ch = bars(4, m.white, .14, .06); at(ch, .95, .55, .7); show(st, ch, 6.9); fx(st, t => ch.children.forEach((b, i) => { setBar(b, lerp(.05, .25 + i * .18, ss(seg(t, 7.0 + i * .12, 7.6 + i * .12)))); b.material = i === 3 ? m.turq : m.white; }));
    // part two, above: the four things it takes
    const toks = [['hour', 11.4, 'Idő', [-.7, 4.75]], ['bulb', 12.0, 'Kreativitás', [.7, 4.75]], ['gear', 13.2, 'Szakértelem', [-.7, 3.5]], ['team', 15.0, 'Profi csapat', [.7, 3.5]]];
    toks.forEach(([k, a, w, [x, y]]) => {
      let o; if (k === 'hour') { o = group(cyl(.0, .38, m.glass, 32, .2), cyl(.2, .38, m.glass, 32, 0), rbox(.5, .05, .5, m.white), rbox(.5, .05, .5, m.white), cyl(.02, .2, m.turq)); o.children[0].position.y = .2; o.children[1].position.y = -.2; o.children[2].position.y = .42; o.children[3].position.y = -.42; }
      else if (k === 'bulb') { o = group(sph(.26, mat('bulbg', '#fff6c8', { emit: '#ffe58a', ei: 1.2, rough: .1 })), cyl(.12, .18, m.grey)); o.children[1].position.y = -.3; }
      else if (k === 'gear') o = gear(.28, m.white);
      else { o = group(); [-.33, -.11, .11, .33].forEach((dx, i) => { const f = figure(i === 1 ? m.turq : m.white, .55); at(f, dx, -.38, 0); o.add(f); }); }
      at(o, x, y, .3); show(st, o, a); kw(st, w, a + .1, 17.2, [x, y - .62, .6], .17);
      fx(st, t => { o.rotation.y = .4 * sin(t * .8 + x); if (k === 'gear') o.rotation.z = t * .8; });
    });
  }
  // —— B (17–29.3): 23 Team, a full-service marketing team: everything brands need to grow online and win new customers
  { const st = station(17, 29.3, 1, [[[0, 1.9, 7.2], [0, 1.7, 0], 46], [[1.2, 1.5, 6.6], [0, 1.6, 0], 46]], [0, 1.75, .4]); S.push(st);
    const b = show(st, badge(.95), 17.4, 1e9, .8); at(b, 0, 1.75, 0); fx(st, t => { b.rotation.y = (1 - ss(seg(t, 17.4, 18.6))) * PI * 2 + .15 * sin(t * .7); });
    rings(st, [0, 1.75, 0], 17.6, C.turq, 1.4, 2, 1.8); st.g.children.slice(-2).forEach(r => r.rotation.x = 0);
    kw(st, 'Teljes körű marketing', 19.2, 29.6, [0, 3.35, .2], .24);
    const kinds = ['palette', 'browser', 'camera', 'phone', 'mega', 'chart'], orbit = group(); orbit.position.set(0, 1.75, 0); st.g.add(orbit);
    const icons = kinds.map((k, i) => { const o = icon(k, .2); orbit.add(o); return o; });
    fx(st, t => icons.forEach((o, i) => { const s = spring(t, 20.9 + i * .25, .5) * (1 - ss(seg(t, 25.0, 25.5))), a = i / 6 * PI * 2 + t * .45; o.visible = s > .01; o.scale.setScalar(Math.max(.01, s)); o.position.set(cos(a) * 1.45, sin(a) * 1.45 * .9, sin(a + 1) * .3); o.rotation.y = .4 * sin(t + i); }));
    const arrow = group(rbox(.12, 1.2, .12, m.turq, .04)); const tip = cyl(0, .3, m.turq, 4, .2); tip.position.y = .7; arrow.add(tip); at(arrow, 1.25, .5, .6, 0, 0, -.35); show(st, arrow, 25.3);
    for (let i = 0; i < 5; i++) { const f = figure(i % 2 ? m.turq : m.white, .5); at(f, -1.3 + i * .32, .05, 1.0); show(st, f, 26.8 + i * .15); }
    kw(st, 'Új ügyfelek', 26.8, 29.6, [-.65, -.35, 1.3], .2); kw(st, 'Online fejlődés', 25.3, 29.6, [1.25, 1.55, .9], .16);
  }
  // —— C (29.3–41.2): brand identity: strategy, logo, visual concept, professional graphic materials
  { const st = station(29.3, 41.2, 2, [[[0, 1.8, 6.8], [0, 1.7, 0], 46], [[-.8, 2.0, 6.3], [0, 1.6, 0], 46]], [0, 1.9, .3]); S.push(st);
    kw(st, 'Márkaidentitás', 30.2, 33.0, [0, 3.4, .2], .26);
    const con = group(); at(con, 0, 1.9, 0); st.g.add(con);   // construction circles drawing themselves on, then the mark
    const cs = [[.75, 0, 0], [.45, -.32, .1], [.45, .32, .1], [.28, 0, -.36]].map(([r, x, y]) => { const o = torus(r, .008, new THREE.MeshBasicMaterial({ color: C.white, toneMapped: false })); at(o, x, y, 0); con.add(o); return o; });
    fx(st, t => cs.forEach((o, i) => { const u = ss(seg(t, 29.8 + i * .3, 30.8 + i * .3)); o.geometry.dispose(); o.geometry = new THREE.TorusGeometry(o.geometry.parameters.radius, .008, 6, 96, Math.max(.01, u * PI * 2)); o.visible = t < 34.4; }));
    const mark = group(); const m1 = torus(.45, .11, m.turq); const m2 = sph(.18, m.white); m2.position.set(.32, .32, .1); const m3 = rbox(.2, .7, .2, m.white, .08); at(m3, -.18, -.05, .1, 0, 0, .5); mark.add(m1, m2, m3); at(mark, 0, 1.9, .05); show(st, mark, 31.6);
    fx(st, t => { const u = ss(seg(t, 34.5, 35.3)); mark.position.set(lerp(0, -.75, u), lerp(1.9, 1.5, u), lerp(.05, .25, u)); mark.scale.multiplyScalar(lerp(1, .55, u)); mark.rotation.y = .3 * sin(t * .9); });
    // strategy card (target), logo card, palette & type (visual concept), graphic materials
    const card = (w, h, draw) => screen(w, h, draw, { res: 512, depth: .03, frame: m.white });
    const strat = live(st, card(.8, .55, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); [90, 62, 34].forEach((r, i) => { c.beginPath(); c.arc(w / 2, h / 2, r * w / 512 * 1.4, 0, 7); c.fillStyle = i % 2 ? C.white : (i ? C.turq : C.navy); c.fill(); }); c.fillStyle = C.navy; c.font = `700 ${w * .06}px Montserrat`; c.fillText('STRATÉGIA', w * .04, h * .12); }));
    at(strat, .8, 2.75, -.2, 0, -.25); show(st, strat, 33.0);
    const sw = [C.black, C.navy, C.turq, C.white].map((c, i) => { const p = rbox(.24, .7, .03, mat('sw' + c, c, { emit: c === C.turq ? c : '#000', ei: .3, rough: .3 }), .03); show(st, p, 35.6 + i * .12); return p; });
    fx(st, t => sw.forEach((p, i) => { const u = ss(seg(t, 35.7, 36.6)); at(p, lerp(.6, .45 + i * .2, u), 1.25, lerp(.3, .5 - i * .02, u), 0, 0, lerp(0, (i - 1.5) * -.25, u)); }));
    const type = live(st, card(.6, .45, (c, w, h) => { c.fillStyle = C.navy; c.fillRect(0, 0, w, h); c.fillStyle = C.white; c.font = `700 ${h * .55}px Montserrat`; c.fillText('Aa', w * .1, h * .7); c.fillStyle = C.turq; c.fillRect(w * .62, h * .3, w * .28, h * .06); c.fillRect(w * .62, h * .45, w * .2, h * .06); }));
    at(type, .95, .45, .4, 0, -.3); show(st, type, 36.4);
    const bc = live(st, card(.7, .4, (c, w, h) => { c.fillStyle = C.navy; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.fillRect(0, h * .82, w, h * .18); c.fillStyle = C.white; c.font = `700 ${h * .16}px Montserrat`; c.fillText('BRAND', w * .08, h * .35); c.font = `700 ${h * .08}px Montserrat`; c.fillText('Kapcsolat · Web · +36', w * .08, h * .6); }));
    at(bc, -.85, 2.65, .1, 0, .3, .08); show(st, bc, 38.4);
    const lh = live(st, card(.5, .7, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.fillRect(w * .1, h * .08, w * .3, h * .05); c.fillStyle = '#c8cee0'; for (let i = 0; i < 9; i++) c.fillRect(w * .1, h * (.25 + i * .07), w * (.8 - (i % 3) * .1), h * .02); c.fillStyle = C.turq; c.fillRect(0, h * .95, w, h * .05); }));
    at(lh, -1.0, .75, .2, 0, .35, -.06); show(st, lh, 38.8);
    kw(st, 'Stratégia', 33.0, 41.4, [.8, 3.25, .1], .16); kw(st, 'Logó', 34.7, 41.4, [-.75, 2.2, .5], .18); kw(st, 'Vizuális koncepció', 35.7, 41.4, [.55, 1.85, .7], .15); kw(st, 'Grafikai anyagok', 39.2, 41.4, [-.9, 3.25, .4], .15);
  }
  // —— D (41.2–56): menus, ads, banners, promo materials, social graphics → one consistent, recognisable identity
  { const st = station(41.2, 56, 3, [[[0, 1.8, 7.0], [0, 1.7, 0], 46], [[.6, 1.9, 7.4], [0, 1.6, 0], 46]], [0, 1.6, .5]); S.push(st);
    const brandBar = (c, w, h) => { c.fillStyle = C.turq; c.fillRect(0, h * .9, w, h * .1); };
    const items = [
      ['Étlap', 41.4, screen(.7, 1.0, (c, w, h) => { c.fillStyle = C.navy; c.fillRect(0, 0, w, h); c.fillStyle = C.white; c.font = `700 ${w * .12}px Montserrat`; c.fillText('ÉTLAP', w * .1, h * .14); for (let i = 0; i < 7; i++) { c.fillStyle = i % 3 ? '#c8cee0' : C.turq; c.fillRect(w * .1, h * (.24 + i * .09), w * .5, h * .025); c.fillRect(w * .72, h * (.24 + i * .09), w * .16, h * .025); } brandBar(c, w, h); }, { depth: .03, frame: m.white }), [-.85, 2.7, 0]],
      ['Hirdetés', 42.3, screen(.75, 1.0, (c, w, h) => { c.fillStyle = C.black; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.beginPath(); c.arc(w * .5, h * .4, w * .3, 0, 7); c.fill(); c.fillStyle = C.navy; c.font = `700 ${w * .2}px Montserrat`; c.textAlign = 'center'; c.fillText('-20%', w * .5, h * .45); c.fillStyle = C.white; c.font = `700 ${w * .09}px Montserrat`; c.fillText('ÚJ KOLLEKCIÓ', w * .5, h * .82); }, { depth: .03, frame: m.white }), [.85, 2.7, 0]],
      ['Banner', 43.5, screen(.55, 1.5, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.fillRect(0, 0, w, h * .35); c.fillStyle = C.turq; c.font = `700 ${w * .16}px Montserrat`; c.fillText('BRAND', w * .1, h * .22); c.fillStyle = C.navy; for (let i = 0; i < 4; i++) c.fillRect(w * .1, h * (.45 + i * .08), w * .8, h * .03); brandBar(c, w, h); }, { depth: .03, frame: m.grey }), [0, 1.0, -.2]],
      ['Promóciós anyagok', 44.5, group(...[0, 1, 2].map(i => at(screen(.45, .6, (c, w, h) => { c.fillStyle = i % 2 ? C.navy : C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.fillRect(w * .1, h * .1, w * .8, h * .35); brandBar(c, w, h); }, { depth: .01, frame: m.white }), i * .06, -i * .04, i * .03, 0, 0, (i - 1) * .12))), [-.95, .85, .3]],
      ['Social média grafikák', 46.3, group(...[0, 1, 2, 3].map(i => at(screen(.32, .32, (c, w, h) => { c.fillStyle = [C.navy, C.turq, C.white, C.black][i]; c.fillRect(0, 0, w, h); c.fillStyle = i === 2 ? C.navy : C.white; c.font = `700 ${w * .2}px Montserrat`; c.fillText(['NEW', '♥', 'TIP', '23'][i], w * .15, h * .6); }, { depth: .02, frame: m.white }), (i % 2) * .36 - .18, -Math.floor(i / 2) * .36 + .18, 0))), [.95, .85, .3]],
    ];
    items.forEach(([name, a, o, p]) => { at(o, ...p); show(st, o, a); o.traverse(x => x.userData.update && live(st, x)); kw(st, name, a + .1, 49.6, [p[0], p[1] + (name === 'Banner' ? .95 : .7), p[2] + .3], .15);
      fx(st, t => { const u = ss(seg(t, 49.9, 51.4)); o.rotation.y = lerp(.25 * sin(t * .7 + p[0]), 0, u); o.position.y = p[1] + .05 * sin(t * 1.3 + p[0]) * (1 - u); }); });
    const check = group(torus(.32, .05, m.glow)); const c1 = rbox(.08, .25, .06, m.glow, .03), c2 = rbox(.08, .45, .06, m.glow, .03); at(c1, -.08, -.04, 0, 0, 0, .8); at(c2, .08, .02, 0, 0, 0, -.6); check.add(c1, c2); at(check, 0, 2.45, .6); show(st, check, 51.2);
    kw(st, 'Egységes arculat', 51.2, 56.2, [0, 3.55, .3], .24); kw(st, 'Felismerhető', 52.6, 56.2, [0, 3.15, .3], .17);
  }
  // —— E (56–74): websites, online booking systems, web shops
  { const st = station(56, 74, 4, [[[0, 1.8, 6.6], [0, 1.6, 0], 46], [[.5, 2.0, 6.2], [0, 1.7, 0], 46]], [0, 2.9, .4]); S.push(st);
    const lap = group(rbox(1.9, .06, 1.25, m.grey, .03)); const site = screen(1.8, 1.1, (c, w, h, t) => {
      c.fillStyle = '#f4f7ff'; c.fillRect(0, 0, w, h); const k = u => ss(seg(t, 57.9 + u * .25, 58.4 + u * .25));
      c.globalAlpha = k(0); c.fillStyle = C.navy; c.fillRect(0, 0, w, h * .1); c.fillStyle = C.turq; c.fillRect(w * .04, h * .03, w * .1, h * .04);
      c.globalAlpha = k(1); c.fillStyle = C.navy; c.fillRect(w * .05, h * .16, w * .9, h * .34); c.fillStyle = C.white; c.font = `700 ${h * .08}px Montserrat`; c.fillText('Üdvözlünk!', w * .1, h * .3); c.fillStyle = C.turq; canvasRR(c, w * .1, h * .36, w * .2, h * .08, 8); c.fill();
      for (let i = 0; i < 3; i++) { c.globalAlpha = k(2 + i); c.fillStyle = '#dde3f2'; canvasRR(c, w * (.05 + i * .31), h * .56, w * .28, h * .36, 10); c.fill(); c.fillStyle = i === 1 ? C.turq : C.navy; c.fillRect(w * (.08 + i * .31), h * .6, w * .22, h * .14); }
      c.globalAlpha = 1; }, { res: 640, depth: .05 });
    at(site, 0, .6, -.62, -.18); lap.add(site); at(lap, 0, .8, 0, .12); show(st, lap, 57.6); live(st, site);
    const book = screen(.85, 1.0, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${w * .09}px Montserrat`; c.fillText('Időpont foglalás', w * .07, h * .1);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const on = r === 2 && q === 3 && t > 60.3; c.fillStyle = on ? C.turq : '#e3e8f5'; canvasRR(c, w * (.07 + q * .175), h * (.18 + r * .13), w * .15, h * .1, 6); c.fill(); }
      const ok = ss(seg(t, 60.6, 61.0)); c.globalAlpha = ok; c.fillStyle = C.navy; canvasRR(c, w * .07, h * .75, w * .86, h * .17, 12); c.fill(); c.fillStyle = C.white; c.font = `700 ${w * .08}px Montserrat`; c.fillText('Foglalás ✓', w * .25, h * .86); c.globalAlpha = 1; }, { depth: .04 });
    at(book, -.8, 2.35, .4, 0, .3); book.scale.setScalar(.9); show(st, book, 59.5); live(st, book);
    let cart = 0; const shop = screen(.85, 1.0, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${w * .09}px Montserrat`; c.fillText('Webáruház', w * .07, h * .1);
      const n = t < 62 ? 0 : Math.min(3, Math.floor((t - 62) / .45) + 1); c.fillStyle = C.turq; c.beginPath(); c.arc(w * .86, h * .07, w * .06, 0, 7); c.fill(); c.fillStyle = C.navy; c.font = `700 ${w * .07}px Montserrat`; c.fillText(String(n), w * .835, h * .095);
      for (let i = 0; i < 4; i++) { const x = w * (.07 + (i % 2) * .45), y = h * (.18 + Math.floor(i / 2) * .4); c.fillStyle = '#e3e8f5'; canvasRR(c, x, y, w * .4, h * .36, 10); c.fill(); c.fillStyle = [C.navy, C.turq, C.black, C.turq][i]; c.beginPath(); c.arc(x + w * .2, y + h * .13, w * .09, 0, 7); c.fill(); c.fillStyle = C.navy; c.fillRect(x + w * .05, y + h * .26, w * .18, h * .025); c.fillStyle = C.turq; canvasRR(c, x + w * .25, y + h * .24, w * .12, h * .06, 6); c.fill(); } }, { depth: .04 });
    at(shop, .8, 2.35, .4, 0, -.3); show(st, shop, 61.1); live(st, shop);
    const ph = group(rbox(.42, .82, .05, m.black, .06)); const phs = screen(.36, .74, (c, w, h, t) => { c.fillStyle = '#f4f7ff'; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.fillRect(0, 0, w, h * .1); c.fillRect(w * .06, h * .14, w * .88, h * .28); for (let i = 0; i < 3; i++) { c.fillStyle = i === 1 ? C.turq : '#dde3f2'; canvasRR(c, w * .06, h * (.47 + i * .17), w * .88, h * .14, 8); c.fill(); } }, { depth: .01, noBody: true, res: 256 }); phs.position.z = .03; ph.add(phs);
    at(ph, 1.2, .55, .7, 0, -.4); show(st, ph, 65.9); live(st, phs);
    const note = (txt, y, a) => { const n = label(txt, .11, { col: C.navy }); const bg = rbox(.95, .2, .04, m.white, .08); n.position.z = .03; const gg = group(bg, n); at(gg, 0, y, .9); show(st, gg, a, 74.5, .45); fx(st, t => { gg.position.y = y + .25 * ss(seg(t, a, a + .6)); }); };
    note('✓  Új foglalás', 1.55, 68.7); note('✓  Új rendelés', 1.3, 70.9);
    kw(st, 'Weboldal', 57.9, 74.2, [0, 1.95, .5], .2); kw(st, 'Online foglalás', 59.6, 74.2, [-.75, 3.15, .6], .14); kw(st, 'Webáruház', 61.2, 74.2, [.75, 3.15, .6], .14);
  }
  // —— F (74–96): photos and videos; product shoots, ad videos, Reels, professional shoots — the whole production
  { const st = station(74, 96, 5, [[[0, 1.7, 6.4], [0, 1.6, 0], 46], [[0, 1.9, 7.2], [0, 1.7, 0], 46]], [0, 1.65, .9]); S.push(st);
    const cam = icon('camera', .45); at(cam, 0, 1.6, 0); show(st, cam, 74.1); fx(st, t => { cam.rotation.y = .35 * sin(t * .6); cam.visible = t < 83.6; });
    const flash = new THREE.PointLight('#ffffff', 0, 8); flash.position.set(0, 2.2, 1.5); st.g.add(flash);
    const fl = [75.3, 83.4, 89.6, 90.0, 90.4]; fx(st, t => { flash.intensity = 60 * Math.max(...fl.map(a => Math.exp(-(((t - a) / .07) ** 2)))); });
    const pics = ['shop', 'bottle', 'food', 'person', 'shoe', 'cup'].map((k, i) => { const p = screen(.5, .6, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = [C.navy, '#123a6a', '#0d2a55', C.navy, '#123a6a', '#0d2a55'][i]; c.fillRect(w * .08, h * .07, w * .84, h * .7); c.fillStyle = C.turq; c.beginPath(); if (i % 2) c.arc(w * .5, h * .42, w * .2, 0, 7); else c.rect(w * .3, h * .25, w * .4, h * .35); c.fill(); c.fillStyle = C.white; c.beginPath(); c.arc(w * .72, h * .2, w * .06, 0, 7); c.fill(); }, { depth: .01, frame: m.white, res: 256 });
      st.g.add(p); live(st, p); return p; });
    fx(st, t => pics.forEach((p, i) => { const a = 75.5 + i * .55, u = ss(seg(t, a, a + .7)), ang = (i - 2.5) * .45; p.visible = t > a && t < 83.6; p.position.set(lerp(0, sin(ang) * 1.05, u), lerp(1.6, 1.75 + cos(ang) * 1.0, u), lerp(.4, .2, u)); p.rotation.set(0, 0, lerp(0, -ang * .4, u)); p.scale.setScalar(Math.max(.01, u)); }));
    kw(st, 'Fotó', 75.3, 83.5, [-.9, .45, .8], .2); kw(st, 'Videó', 76.2, 83.5, [.9, .45, .8], .2);
    const rec = sph(.06, mat('rec', '#ff3b4a', { emit: '#ff3b4a', ei: 2 })); at(rec, .55, 2.0, .3); show(st, rec, 76.2, 83.5); fx(st, t => rec.visible = rec.visible && (t * 2 % 1) < .6);
    // part two: the production set
    const turn = cyl(.45, .08, m.white); at(turn, -.55, .55, 0); show(st, turn, 83.0); const prod = group(cyl(.12, .45, mat('bottle', C.navy, { rough: .15 })), cyl(.05, .12, m.turq)); prod.children[1].position.y = .28; at(prod, -.55, .82, 0); show(st, prod, 83.1); fx(st, t => { turn.rotation.y = t; prod.rotation.y = t; });
    const soft = group(rbox(.5, .5, .08, mat('softbox', '#ffffff', { emit: '#ffffff', ei: 1.5 })), cyl(.02, 1.3, m.grey)); soft.children[1].position.y = -.75; at(soft, -1.3, 1.6, -.2, 0, .6); show(st, soft, 83.2);
    kw(st, 'Termékfotózás', 83.2, 96.2, [-.55, 1.45, .6], .15);
    const clap = group(rbox(.6, .42, .05, m.black, .02)); const arm = rbox(.62, .1, .05, m.white, .02); arm.geometry.translate(.3, 0, 0); at(arm, -.3, .27, 0); clap.add(arm); at(clap, .7, 1.2, .3, 0, -.3); show(st, clap, 84.6);
    fx(st, t => { arm.rotation.z = t < 85.0 ? .5 * ss(seg(t, 84.6, 84.8)) : .5 * (1 - ss(seg(t, 85.0, 85.08))); }); kw(st, 'Reklámvideó', 84.8, 96.2, [.7, .78, .6], .15);
    const reel = group(rbox(.5, .95, .05, m.black, .07)); const rs = screen(.44, .87, (c, w, h, t) => { c.fillStyle = C.navy; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.beginPath(); c.moveTo(w * .4, h * .42); c.lineTo(w * .62, h * .5); c.lineTo(w * .4, h * .58); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(w * .1, h * .9, w * .8, h * .012); c.fillStyle = C.white; c.fillRect(w * .1, h * .9, w * .8 * ((t * .3) % 1), h * .012); c.fillStyle = '#ff6a8a'; c.font = `700 ${w * .14}px Montserrat`; c.fillText('♥', w * .78, h * .7); }, { depth: .01, noBody: true, res: 256 }); rs.position.z = .03; reel.add(rs);
    at(reel, .1, 2.45, .2); show(st, reel, 87.5); live(st, rs); kw(st, 'Reels', 87.6, 96.2, [.6, 2.95, .4], .17);
    const steps = ['Ötlet', 'Forgatás', 'Vágás', 'Kész'], pipe = group(); at(pipe, 0, 3.35, .2); st.g.add(pipe);
    steps.forEach((s, i) => { const n = group(sph(.09, i === 3 ? m.turq : m.white), at(label(s, .09), 0, -.17, 0)); n.position.x = (i - 1.5) * .62; pipe.add(n); });
    const line = rbox(1.86, .02, .02, m.glow, .01); pipe.add(line); show(st, pipe, 91.8); const dot = sph(.05, m.glow); pipe.add(dot); fx(st, t => { dot.position.x = lerp(-.93, .93, ((t - 91.8) * .6) % 1); });
    kw(st, 'Teljes gyártás', 91.9, 96.2, [0, 3.85, .3], .2);
  }
  // —— G (96–127.3): social media management, planning → publishing
  { const st = station(96, 127.3, 6, [[[0, 1.8, 6.8], [0, 1.7, 0], 46], [[.7, 1.9, 6.4], [0, 1.8, 0], 46]], [0, 1.7, .6]); S.push(st);
    let posts = 0; const phone = group(rbox(.85, 1.7, .07, m.black, .1)); const ps = screen(.77, 1.58, (c, w, h, t) => {
      c.fillStyle = '#0b1430'; c.fillRect(0, 0, w, h); const n = t < 112.3 ? 0 : Math.min(4, Math.floor((t - 112.3) / .5) + 1);
      for (let i = 0; i < 5; i++) { const on = i < n + 1; c.fillStyle = i === 0 ? C.turq : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(w * (.13 + i * .19), h * .06, w * .065, 0, 7); c.lineWidth = 6; c.strokeStyle = on && t > 113.8 ? C.turq : '#3a4466'; c.stroke(); c.fill(); }
      for (let i = 0; i < 6; i++) { const shown = i < n * 2; c.globalAlpha = shown ? 1 : .25; c.fillStyle = [C.navy, C.turq, '#123a6a', C.white, '#1a2a66', C.turq][i]; c.fillRect(w * (.02 + (i % 3) * .33), h * (.15 + Math.floor(i / 3) * .24), w * .3, h * .22); }
      c.globalAlpha = 1; const f = t < 123 ? 1240 : Math.round(lerp(1240, 12400, ss(seg(t, 123, 125.6)))); c.fillStyle = C.white; c.font = `700 ${w * .1}px Montserrat`; c.fillText(f.toLocaleString('hu-HU') + ' követő', w * .08, h * .72);
      c.strokeStyle = C.turq; c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= 20; i++) { const x = w * (.08 + i * .042), g = t < 123 ? 0 : ss(seg(t, 123, 125.6)); const y = h * (.92 - .1 * i / 20 - .1 * g * Math.pow(i / 20, 2)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }, { res: 512, noBody: true });
    ps.position.z = .04; phone.add(ps); at(phone, 0, 1.6, 0); show(st, phone, 96.1); live(st, ps); fx(st, t => phone.rotation.y = .2 * sin(t * .5));
    const flow = group(at(label('Tervezés', .12), -.75, 0, 0), at(label('Publikálás', .12), .8, 0, 0), at(rbox(.6, .025, .025, m.glow, .01), 0, 0, 0)); at(flow, 0, 3.0, .3); show(st, flow, 99.4, 102.6);
    const bulb = group(sph(.18, mat('bulbg', '#fff6c8', { emit: '#ffe58a', ei: 1.2, rough: .1 })), cyl(.08, .12, m.grey)); bulb.children[1].position.y = -.2; at(bulb, -1.05, 2.75, .3); show(st, bulb, 103.7, 112.0);
    const cal = screen(1.0, .85, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${w * .07}px Montserrat`; c.fillText('Tartalomnaptár', w * .05, h * .1); const n = Math.floor(seg(t, 105.2, 109.4) * 20);
      for (let i = 0; i < 20; i++) { const x = w * (.05 + (i % 5) * .185), y = h * (.17 + Math.floor(i / 5) * .2); c.fillStyle = '#e3e8f5'; canvasRR(c, x, y, w * .16, h * .17, 6); c.fill(); if (i < n) { c.fillStyle = [C.turq, C.navy, '#123a6a'][i % 3]; canvasRR(c, x + 4, y + 4, w * .16 - 8, h * .17 - 8, 5); c.fill(); } } }, { depth: .04 });
    at(cal, -.95, 1.75, .45, 0, .35); show(st, cal, 105.0, 117.5); live(st, cal);
    const tiles = [0, 1, 2].map(i => { const tl = screen(.3, .3, (c, w, h) => { c.fillStyle = [C.navy, C.turq, C.white][i]; c.fillRect(0, 0, w, h); c.fillStyle = i === 2 ? C.navy : C.white; c.font = `700 ${w * .3}px Montserrat`; c.fillText(['◉', '▶', 'Aa'][i], w * .2, h * .65); }, { depth: .02, frame: m.white, res: 128 }); st.g.add(tl); live(st, tl); return tl; });
    fx(st, t => tiles.forEach((tl, i) => { const a = [106.9, 107.6, 108.5][i], u = ss(seg(t, a, a + .5)), go = ss(seg(t, 112.3 + i * .3, 112.9 + i * .3)); tl.visible = t > a && go < 1; tl.position.set(lerp(lerp(.95, .95, u), 0, go), lerp(2.6 - i * .42, 1.9, go), lerp(.5, .3, go)); tl.scale.setScalar(Math.max(.01, u * (1 - go))); }));
    const cap = screen(.9, .3, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); const s = 'Új kollekció érkezett! #brand'; const n = Math.floor(seg(t, 109.8, 111.2) * s.length); c.fillStyle = C.navy; c.font = `700 ${h * .26}px Montserrat`; c.fillText(s.slice(0, n) + (t % .6 < .3 ? '|' : ''), w * .05, h * .6); }, { depth: .03 });
    at(cap, .3, .45, .7); show(st, cap, 109.7, 117.5); live(st, cap);
    const bub = []; for (let i = 0; i < 6; i++) { const b = label(i % 2 ? '♥' : '•••', .22, { col: i % 2 ? '#ff6a8a' : C.white }); st.g.add(b); bub.push(b); }
    fx(st, (t, camera) => bub.forEach((b, i) => { const a = 117.8 + i * .35, u = ((t - a) * .5) % 1; b.visible = t > a && t < 127.3; b.position.set((i % 2 ? .65 : -.65) + .1 * sin(t + i), 1.2 + u * 1.6, .5); b.material.opacity = 1 - u; b.quaternion.copy(camera.quaternion); }));
    kw(st, 'Közösségi média', 96.3, 102.6, [0, 3.45, .2], .22); kw(st, 'Tartalomnaptár', 105.1, 112.2, [-.95, 2.4, .7], .14); kw(st, 'Szövegek', 109.8, 112.2, [.3, .75, .8], .14);
    kw(st, 'Posztok & sztorik', 112.3, 117.4, [0, 3.0, .4], .18); kw(st, 'Követők ↑', 123.0, 127.6, [0, 3.0, .4], .22); kw(st, 'Közösség', 117.8, 122.9, [0, 3.0, .4], .2);
  }
  // —— H1 (127.3–147.6): ad campaigns on Meta, Instagram, Facebook, TikTok, YouTube; budget, strategy, best creatives, formats per platform
  { const st = station(127.3, 147.6, 7, [[[0, 1.8, 6.8], [0, 1.8, 0], 46], [[-.5, 2.0, 6.6], [0, 1.7, 0], 46]], [0, 2.0, .5]); S.push(st);
    const P = [['Meta', '#2a6fe8', '∞', 129.7], ['Instagram', '#d6407a', '◎', 130.3], ['Facebook', '#2a5fd8', 'f', 131.1], ['TikTok', '#111318', '♪', 131.8], ['YouTube', '#e2283a', '▶', 132.6]];
    const tiles = P.map(([n, col, g, a], i) => { const tl = group(rbox(.62, .62, .12, mat('pt' + n, col, { rough: .25, emit: col, ei: .15 }), .14), at(label(g, .32), 0, .02, .07), at(label(n, .09), 0, -.45, .07)); st.g.add(tl); return [tl, a, i]; });
    fx(st, t => tiles.forEach(([tl, a, i]) => { const s = spring(t, a, .5), go = ss(seg(t, 134.0, 135.0)), ang = (i - 2) * .55; tl.visible = s > .01; tl.scale.setScalar(Math.max(.01, s * lerp(1, .55, go))); tl.position.set(lerp(sin(ang) * 1.05, (i - 2) * .42, go), lerp(1.55 + cos(ang) * .8 - .2, 3.55, go), lerp(.3, .1, go)); tl.rotation.y = .3 * sin(t * .8 + i) * (1 - go); }));
    kw(st, 'Reklámkampányok', 127.8, 134.0, [0, 3.65, .2], .22);
    const dial = screen(.9, .6, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${w * .07}px Montserrat`; c.fillText('Költségkeret', w * .06, h * .14); c.lineWidth = w * .05; c.strokeStyle = '#e3e8f5'; c.beginPath(); c.arc(w * .5, h * .85, w * .32, PI, 0); c.stroke(); const v = ss(seg(t, 136.4, 137.6)) * .72; c.strokeStyle = C.turq; c.beginPath(); c.arc(w * .5, h * .85, w * .32, PI, PI + PI * v); c.stroke(); c.fillStyle = C.navy; c.font = `700 ${w * .1}px Montserrat`; c.textAlign = 'center'; c.fillText(Math.round(v / .72 * 300) + 'e Ft / hó', w * .5, h * .8); }, { depth: .04 });
    at(dial, -.85, 2.25, .3, 0, .3); show(st, dial, 135.0, 147.8); live(st, dial);
    const target = group(...[.36, .24, .12].map((r, i) => { const d = cyl(r, .03 + i * .01, i % 2 ? m.white : m.turq); d.rotation.x = PI / 2; d.position.z = i * .02; return d; })); at(target, .9, 2.3, .3); show(st, target, 138.5, 147.8);
    const arrow = group(rbox(.5, .03, .03, m.white, .01)); at(arrow, 1.7, 2.45, .5); st.g.add(arrow); fx(st, t => { const u = ss(seg(t, 138.7, 139.1)); arrow.visible = t > 138.7; arrow.position.x = lerp(1.9, 1.15, u); });
    const cr = []; for (let i = 0; i < 6; i++) { const best = i === 1 || i === 4; const cc = screen(.36, .46, (c, w, h, t) => { c.fillStyle = [C.navy, '#123a6a', C.black, '#0d2a55', C.navy, '#123a6a'][i]; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.beginPath(); c.arc(w / 2, h * .45, w * .22, 0, 7); c.fill(); if (best && t > 141.6) { c.strokeStyle = C.turq; c.lineWidth = 14; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = C.white; c.font = `700 ${w * .3}px Montserrat`; c.fillText('✓', w * .62, h * .3); } }, { depth: .02, frame: m.white, res: 192 }); at(cc, (i % 3 - 1) * .45, 1.15 - Math.floor(i / 3) * .55, .45); show(st, cc, 139.8 + i * .1, 143.4); live(st, cc); cr.push([cc, best]); }
    fx(st, t => cr.forEach(([cc, best], i) => { cc.rotation.y = (1 - ss(seg(t, 139.8 + i * .1, 140.4 + i * .1))) * PI; if (best) cc.position.z = .45 + .25 * ss(seg(t, 141.6, 142.2)); }));
    kw(st, 'Legjobb kreatívok', 140.6, 143.5, [0, .2, .9], .16);
    const fm = [[.55, .55, 'Feed'], [.42, .75, 'Story'], [.8, .45, 'Videó']].map(([w, h, n], i) => { const f = group(rbox(w, h, .04, i === 1 ? m.turq : m.white, .04), at(label(n, .09, { col: C.navy }), 0, 0, .03)); at(f, (i - 1) * .75, 1.0, .5); show(st, f, 143.8 + i * .3, 147.8); return f; });
    kw(st, 'Költségkeret', 136.9, 147.8, [-.85, 2.8, .5], .14); kw(st, 'Stratégia', 138.6, 147.8, [.9, 2.8, .5], .14); kw(st, 'Platformra szabva', 145.1, 147.8, [0, .45, .8], .16);
  }
  // —— H2 (147.6–167.7): Instagram & Facebook → awareness and staying in touch; TikTok → younger audience, new leads
  { const st = station(147.6, 167.7, 8, [[[0, 2.6, 6.6], [0, 1.2, 0], 46], [[.4, 1.9, 6.6], [0, 1.6, 0], 46]], [0, 2.4, .4]); S.push(st);
    const n = 90, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), n); st.g.add(dots);
    const pos = [...Array(n)].map((_, i) => [(rnd() - .5) * 3.4, .06, (rnd() - .5) * 2.6]); const mx = new THREE.Matrix4(), col = new THREE.Color();
    const brand = group(sph(.2, m.turq), torus(.28, .02, m.glow)); at(brand, 0, .9, 0); show(st, brand, 148.0, 157.0);
    const ig = group(rbox(.4, .4, .08, mat('ptInstagram', '#d6407a'), .1), at(label('◎', .22), 0, 0, .05)), fb = group(rbox(.4, .4, .08, mat('ptFacebook', '#2a5fd8'), .1), at(label('f', .24), 0, 0, .05));
    at(ig, -.45, 2.0, .3); at(fb, .45, 2.0, .3); show(st, ig, 148.1, 157.0); show(st, fb, 149.0, 157.0);
    rings(st, [0, .08, 0], 150.0, C.turq, 1.3, 3, 2.0);
    fx(st, t => { for (let i = 0; i < n; i++) { const [x, y, z] = pos[i]; const d = Math.hypot(x, z), lit = t > 150 + d * .8 && t < 157; mx.makeTranslation(x, y + (lit ? .05 * sin(t * 4 + i) : 0), z); dots.setMatrixAt(i, mx); dots.setColorAt(i, col.set(lit ? C.turq : '#5a6488')); } dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true; dots.visible = t < 157.3; });
    const chats = []; for (let i = 0; i < 4; i++) { const c = label(i % 2 ? '•••' : '♥', .2, { col: i % 2 ? C.white : '#ff6a8a' }); st.g.add(c); chats.push(c); }
    fx(st, (t, camera) => chats.forEach((c, i) => { const a = 152.7 + i * .4, u = ((t - a) * .6) % 1; c.visible = t > a && t < 157; c.position.set(pos[i * 7][0], .3 + u * 1.3, pos[i * 7][2]); c.material.opacity = 1 - u; c.quaternion.copy(camera.quaternion); }));
    kw(st, 'Ismertség', 150.4, 157.0, [0, 3.05, .3], .24); kw(st, 'Kapcsolattartás', 152.7, 157.0, [0, 2.65, .3], .16);
    // TikTok
    const tk = group(rbox(.8, 1.55, .07, m.black, .1)); const tks = screen(.72, 1.45, (c, w, h, t) => { c.fillStyle = '#0b0d14'; c.fillRect(0, 0, w, h); const off = ((t - 157) * .6) % 1; for (let k = -1; k < 2; k++) { const y = (k + 1 - off) * h; c.fillStyle = [C.navy, '#123a6a', '#0d2a55'][(k + 3 + Math.floor((t - 157) * .6)) % 3]; c.fillRect(w * .04, y + h * .02, w * .92, h * .96); c.fillStyle = C.turq; c.beginPath(); c.arc(w * .5, y + h * .45, w * .18, 0, 7); c.fill(); } c.fillStyle = C.white; c.font = `700 ${w * .1}px Montserrat`; c.fillText('♥', w * .82, h * .55); c.fillText('↗', w * .82, h * .68); }, { res: 384, noBody: true });
    tks.position.z = .04; tk.add(tks); at(tk, 0, 1.55, .1); show(st, tk, 157.0); live(st, tks); fx(st, t => tk.rotation.y = .25 * sin(t * .6));
    const young = []; for (let i = 0; i < 8; i++) { const f = figure([m.turq, m.white, mat('yb', '#7a5cff'), mat('yp', '#ff6a8a')][i % 4], .45); at(f, (i % 4 - 1.5) * .45 + (i > 3 ? .22 : 0), 0, .9 + (i > 3 ? .35 : 0)); show(st, f, 158.6 + i * .1); young.push(f); }
    let leads = 0; const lc = screen(.7, .25, (c, w, h, t) => { c.fillStyle = C.turq; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${h * .45}px Montserrat`; c.fillText('+' + Math.max(0, Math.floor((t - 165.3) * 12)) + ' érdeklődő', w * .06, h * .65); }, { depth: .03, frame: m.white, res: 256 });
    at(lc, .9, 2.6, .4); show(st, lc, 165.3); live(st, lc);
    kw(st, 'Fiatalabb korosztály', 158.6, 167.9, [0, 3.15, .3], .17); kw(st, 'Új érdeklődők', 165.5, 167.9, [-.85, 2.6, .5], .15);
  }
  // —— H3 (167.7–179.3): YouTube: a TV-like ad experience, meeting potential customers again and again
  { const st = station(167.7, 179.3, 9, [[[0, 1.8, 7.0], [0, 1.7, 0], 46], [[0, 1.7, 7.8], [0, 1.8, 0], 46]], [0, 1.7, .6]); S.push(st);
    const adDraw = big => (c, w, h, t) => { c.fillStyle = C.black; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, C.navy); g.addColorStop(1, '#0d2a55'); c.fillStyle = g; c.fillRect(0, 0, w, h * .88); c.fillStyle = C.turq; c.beginPath(); c.arc(w * (.3 + .1 * sin(t)), h * .45, h * .2, 0, 7); c.fill(); c.fillStyle = C.white; c.font = `700 ${h * .1}px Montserrat`; c.fillText('BRAND', w * .55, h * .48);
      c.fillStyle = '#f2c230'; c.fillRect(w * .03, h * .05, w * .13, h * .08); c.fillStyle = C.black; c.font = `700 ${h * .055}px Montserrat`; c.fillText('Hirdetés', w * .035, h * .105); if (big) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(w * .72, h * .7, w * .25, h * .1); c.fillStyle = C.white; c.fillText('Kihagyás ' + Math.max(0, 5 - Math.floor(t - 170)), w * .74, h * .765); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, h * .9, w, h * .02); c.fillStyle = '#e2283a'; c.fillRect(0, h * .9, w * ((t * .1) % 1), h * .02); };
    const tv = group(rbox(2.3, 1.4, .1, m.black, .05)); const tvs = screen(2.18, 1.26, adDraw(true), { res: 768, noBody: true }); tvs.position.z = .055; tv.add(tvs); const stand = cyl(.05, .6, m.grey); stand.position.y = -.95; const foot = rbox(.8, .05, .3, m.grey); foot.position.y = -1.25; tv.add(stand, foot);
    at(tv, 0, 1.75, 0); show(st, tv, 167.9); live(st, tvs);
    const minis = []; for (let i = 0; i < 6; i++) { const s = screen(.62, .36, adDraw(false), { res: 256, depth: .04 }); const a = i / 6 * PI * 2; at(s, cos(a) * 1.55, 1.75 + sin(a) * 1.25, -.4); show(st, s, 175.8 + i * .12); live(st, s); minis.push(s); }
    kw(st, 'Videóreklám', 173.9, 179.5, [0, 3.0, .3], .22); kw(st, 'Többször', 175.8, 179.5, [0, .55, .6], .2);
  }
  // —— H4 (179.3–195): paid campaigns managed, optimised weekly, monitored; monthly reports
  { const st = station(179.3, 195, 10, [[[0, 1.8, 5.4], [0, 1.75, 0], 46], [[.5, 1.9, 5.2], [0, 1.8, 0], 46]], [0, 1.9, .4]); S.push(st);
    const dash = screen(1.9, 1.2, (c, w, h, t) => { c.fillStyle = '#0b1430'; c.fillRect(0, 0, w, h); c.fillStyle = C.white; c.font = `700 ${h * .06}px Montserrat`; c.fillText('Kampányok', w * .04, h * .09);
      for (let i = 0; i < 4; i++) { const y = h * (.16 + i * .13); c.fillStyle = 'rgba(255,255,255,.08)'; canvasRR(c, w * .04, y, w * .46, h * .1, 8); c.fill(); c.fillStyle = C.white; c.font = `700 ${h * .04}px Montserrat`; c.fillText(['Meta', 'Instagram', 'TikTok', 'YouTube'][i], w * .06, y + h * .065); const v = .3 + .5 * ((sin(t * 1.3 + i * 2) + 1) / 2) * ss(seg(t, 182.3, 183.5)); c.fillStyle = '#3a4466'; c.fillRect(w * .25, y + h * .045, w * .2, h * .015); c.fillStyle = C.turq; c.fillRect(w * .25, y + h * .045, w * .2 * v, h * .015); c.beginPath(); c.arc(w * (.25 + .2 * v), y + h * .052, h * .02, 0, 7); c.fill(); }
      for (let k = 0; k < 4; k++) { const on = t > 182.6 + k * .4; c.fillStyle = on ? C.turq : 'rgba(255,255,255,.12)'; canvasRR(c, w * (.55 + k * .105), h * .16, w * .09, h * .1, 8); c.fill(); c.fillStyle = on ? C.navy : C.white; c.font = `700 ${h * .045}px Montserrat`; c.fillText((k + 1) + '. hét', w * (.56 + k * .105), h * .225); }
      c.strokeStyle = C.turq; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 30; i++) { const x = w * (.55 + i * .0137), y = h * (.88 - .25 * i / 30 - .08 * sin(i * .7) * (1 - seg(t, 183, 186))); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }, { res: 768, depth: .05 });
    at(dash, 0, 1.75, 0); show(st, dash, 179.6, 186.8); live(st, dash);
    const eye = group(sph(.22, m.white), at(sph(.11, m.navy), 0, 0, .14), at(sph(.05, m.glow), 0, 0, .23)); at(eye, 0, 2.85, .4); show(st, eye, 184.7, 186.8); fx(st, t => eye.rotation.y = .5 * sin(t * 2));
    const rep = screen(1.1, 1.45, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${w * .08}px Montserrat`; c.fillText('Havi riport', w * .08, h * .09); c.fillStyle = C.turq; c.fillRect(w * .08, h * .12, w * .3, h * .012);
      const g = ss(seg(t, 189.4, 191.0)); for (let i = 0; i < 6; i++) { const bh = h * (.1 + .05 * i) * (.3 + .7 * g); c.fillStyle = i === 5 ? C.turq : C.navy; c.fillRect(w * (.1 + i * .135), h * .55 - bh, w * .09, bh); }
      c.fillStyle = '#e3e8f5'; for (let i = 0; i < 5; i++) c.fillRect(w * .08, h * (.62 + i * .06), w * (.84 - (i % 2) * .2), h * .02); c.fillStyle = C.turq; c.font = `700 ${w * .11}px Montserrat`; c.fillText('+38%', w * .6, h * .95); }, { depth: .04 });
    at(rep, 0, 1.75, .2); show(st, rep, 187.4); live(st, rep); fx(st, t => rep.rotation.y = .15 * sin(t * .7));
    const up = group(rbox(.1, .9, .1, m.turq, .03)); const tip = cyl(0, .26, m.turq, 4, .18); tip.position.y = .55; up.add(tip); at(up, .9, 1.6, .5, 0, 0, -.3); show(st, up, 190.2);
    kw(st, 'Heti optimalizálás', 182.6, 187.0, [0, 3.2, .3], .18); kw(st, 'Felügyelet', 184.8, 187.0, [0, .85, .6], .16); kw(st, 'Havi riport', 187.7, 195.2, [0, 3.2, .3], .22); kw(st, 'Eredmények', 190.2, 195.2, [0, .7, .7], .16);
  }
  // —— I1 (195–225): professional models, three ways: (1) find businesses with weak online marketing, (2) introduce them to 23 Team
  { const st = station(195, 225, 11, [[[0, 1.8, 6.6], [0, 1.6, 0], 46], [[0, 2.8, 6.4], [0, 1.4, 0], 46]], [0, 2.6, .4]); S.push(st);
    const ped = cyl(.5, .25, m.white); ped.position.y = .12; const model = figure(m.turq, 1.25, m.white); at(model, 0, .25, 0); const spot = new THREE.Mesh(new THREE.ConeGeometry(.75, 2.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); spot.position.y = 1.55;
    const mg = group(ped, model, spot); show(st, mg, 195.3, 202.6); kw(st, 'Profi modellek', 195.4, 202.6, [0, 3.05, .3], .22);
    const nums = [1, 2, 3].map(i => { const d = group(cyl(.22, .06, i === 1 ? m.turq : m.white), at(label(String(i), .22, { col: C.navy }), 0, 0, .04)); d.children[0].rotation.x = PI / 2; at(d, (i - 2) * .6, 2.35, .3); show(st, d, 198.4 + (i - 1) * .2, 202.6); return d; });
    // the map of businesses, a magnifier sweeping over it
    const mapG = group(); st.g.add(mapG); const shops = []; for (let i = 0; i < 9; i++) { const s = storefront(.32, i === 4 ? C.turq : '#8a93b2'); at(s, (i % 3 - 1) * .95, 0, (Math.floor(i / 3) - 1) * .8); mapG.add(s); shops.push(s);
      const sig = group(); for (let k = 0; k < 3; k++) { const b = rbox(.05, .06 + k * .05, .05, (i === 4 || i === 1 || i === 7) && k > 0 ? mat('sigoff', '#3a4466') : m.white, .01); at(b, k * .07, (.06 + k * .05) / 2, 0); sig.add(b); } at(sig, (i % 3 - 1) * .95 + .12, .4, (Math.floor(i / 3) - 1) * .8); mapG.add(sig); }
    st.live.push([mapG, 202.7, 225.3, .7]);
    const mag = group(torus(.22, .035, m.white), at(rbox(.06, .3, .06, m.white, .02), .2, -.2, 0, 0, 0, .8)); const lens = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), mat('lens', '#bfefff', { alpha: .25, rough: 0 })); mag.add(lens); st.g.add(mag);
    fx(st, t => { const u = seg(t, 203.4, 210.8); mag.visible = t > 203.2 && t < 217; mag.position.set(sin(u * PI * 2) * .9, .9, cos(u * PI * 3) * .6); mag.rotation.x = -.6; });
    const q = label('?', .3, { col: C.turq }); at(q, 0, .9, 0); show(st, q, 210.8, 217.0);
    kw(st, 'Vállalkozók felkutatása', 204.2, 216.9, [0, 2.3, .3], .17); kw(st, 'Gyenge online marketing', 208.8, 216.9, [0, 1.95, .3], .13);
    const b23 = badge(.4); at(b23, 0, 1.8, -.2); show(st, b23, 217.4, 225.3); const link = rbox(.03, 1, .03, m.glow, .01); st.g.add(link);
    fx(st, t => { const u = ss(seg(t, 217.9, 218.8)); link.visible = t > 217.9 && t < 225.2; link.scale.y = Math.max(.01, u * 1.2); link.position.set(0, .45 + u * .6, 0); });
    kw(st, 'Bemutatás a 23 Teamnek', 217.9, 225.3, [0, 2.6, .3], .16); kw(st, 'Közös siker', 221.9, 225.3, [0, 1.15, .7], .15);
  }
  // —— I2 (225–236): (3) models on regular content days; helping manage brands' models
  { const st = station(225, 236, 12, [[[0, 1.7, 6.4], [0, 1.4, 0], 46], [[.9, 1.8, 6.0], [0, 1.4, 0], 46]], [0, 2.2, .4]); S.push(st);
    const paper = rbox(2.4, 2.2, .03, mat('backdrop', '#dfe6f7', { rough: .9 })); at(paper, 0, 1.1, -1.0); show(st, paper, 225.3); const floor = rbox(2.4, .02, 1.4, mat('backdrop', '#dfe6f7'), .01); at(floor, 0, .02, -.3); show(st, floor, 225.3);
    const model = figure(m.turq, 1.15, m.white); at(model, 0, 0, -.2); show(st, model, 225.5); fx(st, t => { model.rotation.y = .6 * sin(t * 1.4); model.children[1].position.x = .03 * sin(t * 3); });
    for (const s of [-1, 1]) { const sb = group(rbox(.5, .5, .08, mat('softbox', '#ffffff', { emit: '#ffffff', ei: 1.5 })), at(cyl(.02, 1.3, m.grey), 0, -.75, 0)); at(sb, s * 1.25, 1.6, 0, 0, -s * .5); show(st, sb, 225.8); }
    const cam = icon('camera', .25); at(cam, .95, 1.2, 1.2, 0, PI); show(st, cam, 226.0); const tri = group(...[0, 1, 2].map(i => at(cyl(.015, 1.2, m.grey), cos(i * 2.1) * .2, -.55, sin(i * 2.1) * .2, sin(i * 2.1) * .2, 0, -cos(i * 2.1) * .2))); at(tri, .95, 1.2, 1.2); show(st, tri, 226.0);
    const flash = new THREE.PointLight('#ffffff', 0, 6); flash.position.set(.35, 1.4, 1.0); st.g.add(flash); fx(st, t => { flash.intensity = 40 * Math.max(...[227.0, 227.8, 228.6, 229.4].map(a => Math.exp(-(((t - a) / .06) ** 2)))); });
    for (let i = 0; i < 3; i++) { const f = figure([m.white, mat('yb', '#7a5cff'), mat('yp', '#ff6a8a')][i], .8, m.white); at(f, -1.35 + i * .35, 0, .7); show(st, f, 231.9 + i * .15); }
    const clip = group(rbox(.3, .4, .03, m.white, .02), at(rbox(.22, .03, .01, m.navy), 0, .1, .02), at(rbox(.22, .03, .01, m.turq), 0, 0, .02), at(rbox(.22, .03, .01, m.navy), 0, -.1, .02)); at(clip, -1.0, 1.25, .9, 0, .3); show(st, clip, 232.4);
    kw(st, 'Tartalomgyártási nap', 226.6, 236.2, [0, 2.75, .3], .18); kw(st, 'Modellmenedzsment', 233.2, 236.2, [-.95, 1.75, 1.0], .13);
  }
  // —— I3 (236–272.4): you, the client and 23 Team as one team; who does what; working together so businesses grow
  { const st = station(236, 272.4, 13, [[[0, 1.9, 6.8], [0, 1.7, 0], 46], [[0, 2.2, 7.2], [0, 1.8, 0], 46]], [0, 1.8, 0]); S.push(st);
    const ring = group(); at(ring, 0, 1.75, 0); st.g.add(ring);
    const you = group(figure(m.turq, .9, m.white)); you.children[0].position.y = -.4; const cli = group(storefront(.55)); cli.children[0].position.y = -.25; const t23 = group(badge(.42));
    const nodes = [[you, 'Te', -PI / 2 - 2.094], [cli, 'Ügyfél', -PI / 2 + 2.094], [t23, '23 Team', PI / 2]];
    nodes.forEach(([n, name, a], i) => { ring.add(n); n.userData.a = a; const l = keyword(name, .15); n.add(l); l.position.set(0, -.62, .3); l.userData.keyword = true; });
    const lines = [0, 1, 2].map(() => { const l = rbox(1, .025, .025, m.glow, .01); ring.add(l); return l; });
    st.live.push([ring, 236.0, 272.6, .7]);
    fx(st, (t, camera) => {
      const spin = t > 259.7 ? (t - 259.7) * .55 : 0, focus = t > 241 && t < 249.8 ? 0 : t > 249.8 && t < 259.6 ? 2 : -1;
      nodes.forEach(([n], i) => { const a = n.userData.a + spin, R = 1.3; n.position.set(cos(a) * R, sin(a) * R, 0); n.scale.setScalar(focus === i ? 1.25 : focus < 0 ? 1 : .8); n.children.forEach(c => c.userData.keyword && c.quaternion.copy(camera.quaternion)); });
      lines.forEach((l, i) => { const A = nodes[i][0].position, B = nodes[(i + 1) % 3][0].position, u = ss(seg(t, 237.5 + i * .3, 238.3 + i * .3)); l.position.copy(A).lerp(B, .5); l.scale.x = Math.max(.01, A.distanceTo(B) * u); l.rotation.z = Math.atan2(B.y - A.y, B.x - A.x); });
    });
    kw(st, 'Egy csapat', 238.3, 241.0, [0, 3.45, .2], .24);
    const youPos = [-1.13, 1.1, .4], tPos = [0, 3.05, .4];   // what you bring / what 23 Team brings
    const net = group(); for (let i = 0; i < 6; i++) { const s = sph(.06, m.white); const a = i / 6 * PI * 2; s.position.set(cos(a) * .55, sin(a) * .55, 0); net.add(s); const l = rbox(.55, .015, .015, m.glow, .005); l.geometry.translate(.275, 0, 0); l.rotation.z = a; net.add(l); }
    at(net, ...youPos); show(st, net, 241.9, 249.8);
    const hs = group(at(torus(.12, .03, m.white), -.08, 0, 0), at(torus(.12, .03, m.turq), .08, 0, 0)); at(hs, youPos[0] + .65, youPos[1] - .2, .6); show(st, hs, 244.6, 249.8); const cm = icon('camera', .14); at(cm, youPos[0] - .55, youPos[1] - .4, .6); show(st, cm, 246.9, 249.8);
    kw(st, 'Kapcsolatok', 241.9, 249.9, [-1.1, 2.15, .5], .15); kw(st, 'Modellmunka', 246.9, 249.9, [-1.1, -.0, .7], .14);
    const gr = gear(.2, m.white); at(gr, -.85, .4, .6); show(st, gr, 251.9, 259.6); fx(st, t => gr.rotation.z = t);
    const board = screen(.9, .5, (c, w, h, t) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); ['Teendő', 'Folyamatban', 'Kész'].forEach((s, i) => { c.fillStyle = C.navy; c.font = `700 ${h * .09}px Montserrat`; c.fillText(s, w * (.03 + i * .33), h * .13); }); for (let k = 0; k < 4; k++) { const col = Math.min(2, Math.floor(clamp((t - 253.6 - k * .5) / .9, 0, 2.99))); c.fillStyle = k % 2 ? C.turq : '#c8d2ee'; canvasRR(c, w * (.03 + col * .33), h * (.22 + k * .18), w * .28, h * .14, 6); c.fill(); } }, { depth: .03, res: 384 });
    at(board, .2, .4, .6); show(st, board, 253.5, 259.6); live(st, board);
    const ticks = []; for (let i = 0; i < 3; i++) { const tk = label('✓', .16, { col: C.turq }); at(tk, .9, .6 - i * .2, .7); show(st, tk, 255.6 + i * .6, 259.6); }
    kw(st, 'Szakértelem', 251.9, 259.7, [-.8, -.05, .9], .13); kw(st, 'Koordináció', 253.6, 259.7, [.25, -.05, .9], .13); kw(st, 'Minden marketingfeladat', 255.6, 259.7, [0, 3.65, .3], .14);
    const grow = group(rbox(.14, 1.3, .14, m.turq, .04)); const tp = cyl(0, .34, m.turq, 4, .24); tp.position.y = .8; grow.add(tp); at(grow, 0, 1.75, .3); show(st, grow, 268.8);
    kw(st, 'Közös munka', 260.3, 272.6, [0, 3.45, .2], .22); kw(st, 'Fejlődés', 268.8, 272.6, [0, .35, .7], .2);
  }
  // —— J (272.4–283.5): your commission: 20% of the agreed monthly fee for every client you bring, every month
  { const st = station(272.4, 283.5, 14, [[[0, 1.8, 6.4], [0, 1.6, 0], 46], [[.6, 1.7, 6.0], [0, 1.7, 0], 46]], [0, 2.4, .4]); S.push(st);
    const coinMat = m.gold, big = group(cyl(.75, .16, coinMat, 64)); big.children[0].rotation.x = PI / 2; const t20 = label('20%', .42, { col: C.navy }); t20.position.z = .09; big.add(t20); at(big, 0, 2.15, 0); show(st, big, 277.3); fx(st, t => big.rotation.y = (1 - ss(seg(t, 277.3, 278.4))) * PI * 4 + .2 * sin(t));
    const cli = storefront(.45); at(cli, -.95, .35, .5); show(st, cli, 273.6); const fee = screen(.75, .3, (c, w, h) => { c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.navy; c.font = `700 ${h * .4}px Montserrat`; c.fillText('Havi díj', w * .1, h * .65); }, { depth: .03, res: 256 }); at(fee, .9, .75, .5); show(st, fee, 276.2); live(st, fee);
    const months = ['JAN', 'FEB', 'MÁR', 'ÁPR', 'MÁJ', 'JÚN'], stack = [];
    const cal = screen(.5, .5, (c, w, h, t) => { const k = Math.min(5, Math.max(0, Math.floor((t - 278.9) / .55))); c.fillStyle = C.white; c.fillRect(0, 0, w, h); c.fillStyle = C.turq; c.fillRect(0, 0, w, h * .25); c.fillStyle = C.navy; c.font = `700 ${h * .3}px Montserrat`; c.textAlign = 'center'; c.fillText(months[k], w / 2, h * .7); }, { depth: .04, res: 256 });
    at(cal, .9, 1.35, .5); show(st, cal, 278.8); live(st, cal);
    for (let i = 0; i < 6; i++) { const cn = cyl(.2, .06, coinMat, 40); st.g.add(cn); stack.push(cn); }
    fx(st, t => stack.forEach((cn, i) => { const a = 279.0 + i * .55, u = ss(seg(t, a, a + .4)); cn.visible = t > a; cn.position.set(0, lerp(1.5, .1 + i * .065, u), .9); }));
    kw(st, '20% jutalék', 277.4, 283.7, [0, 3.25, .3], .26); kw(st, 'Minden hónapban', 278.9, 283.7, [0, .55, 1.1], .16);
  }
  // —— K (283.5–290.6): 23 Team – everything a business needs to grow online
  { const st = station(283.5, 290.6, 15, [[[0, 1.8, 6.8], [0, 1.7, 0], 46], [[0, 1.8, 6.2], [0, 1.7, 0], 46]], [0, 1.85, .2]); S.push(st);
    const b = badge(1.0); at(b, 0, 2.1, 0); show(st, b, 283.8); fx(st, t => b.rotation.y = (1 - ss(seg(t, 283.8, 285.0))) * PI * 2);
    const tag = label('Minden, amire egy vállalkozásnak\nszüksége van az online fejlődéshez.', .13); at(tag, 0, .75, .4); show(st, tag, 285.0, 1e9, .7);
    rings(st, [0, 2.1, 0], 284.0, C.turq, 1.6, 2, 1.6); st.g.children.slice(-2).forEach(r => r.rotation.x = 0);
  }
  return S;
}
