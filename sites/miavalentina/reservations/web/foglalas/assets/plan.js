/* Mia Valentina – interactive floor plan (SVG). No dependencies.
   opts.portrait = true draws the same plan turned a quarter turn (for phones):
   every table keeps its exact place relative to the room; all text stays upright. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Chair positions (table-local coordinates, origin = table centre) from the capacity.
  function chairLayout(t, chairGap) {
    var n = t.seats, w = t.w, h = t.h, out = [], gap = chairGap || 17;
    if (t.chairs) {   // exactly as drawn on the owner's plan
      var m, re = /([TBLRO])(\d+)/g;
      while ((m = re.exec(t.chairs))) {
        var sd = m[1], k = +m[2];
        if (sd === 'O') {
          for (var q = 0; q < k; q++) { var an = -Math.PI / 2 + q * 2 * Math.PI / k, rr = w / 2 + gap; out.push({ x: Math.cos(an) * rr, y: Math.sin(an) * rr, rot: an * 180 / Math.PI + 90 }); }
          continue;
        }
        var alongW = sd === 'T' || sd === 'B', len = alongW ? w : h;
        for (var c = 0; c < k; c++) {
          var pos = k === 1 ? 0 : (-len / 2 + len * 0.16 + (len * 0.68) * c / (k - 1));
          if (sd === 'T') out.push({ x: pos, y: -h / 2 - gap, rot: 0 });
          if (sd === 'B') out.push({ x: pos, y: h / 2 + gap, rot: 180 });
          if (sd === 'L') out.push({ x: -w / 2 - gap, y: pos, rot: -90 });
          if (sd === 'R') out.push({ x: w / 2 + gap, y: pos, rot: 90 });
        }
      }
      return out;
    }
    if (t.shape === 'round') {
      var r = w / 2 + gap;
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / n;
        out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, rot: a * 180 / Math.PI + 90 });
      }
      return out;
    }
    var horiz = w >= h;
    var L = horiz ? w : h, S = horiz ? h : w;
    function side(k, which) {
      for (var i = 0; i < k; i++) {
        var p = (k === 1) ? 0 : (-L / 2 + L * 0.12 + (L * 0.76) * i / (k - 1));
        var d = S / 2 + gap;
        out.push(horiz ? { x: p, y: which * d, rot: which > 0 ? 180 : 0 } : { x: which * d, y: p, rot: which > 0 ? 90 : -90 });
      }
    }
    function end(which) {
      var d = L / 2 + gap;
      out.push(horiz ? { x: which * d, y: 0, rot: which > 0 ? 90 : -90 } : { x: 0, y: which * d, rot: which > 0 ? 180 : 0 });
    }
    var square = Math.max(w, h) / Math.min(w, h) < 1.4 && Math.max(w, h) < 100;
    if (n === 1) { side(1, -1); }
    else if (n === 2) { if (square && horiz) { end(-1); end(1); } else if (L / S > 1.6 || !horiz) { end(-1); end(1); } else { side(1, -1); side(1, 1); } }
    else if (n === 3) { side(2, -1); side(1, 1); }
    else if (n === 4) { if (square) { side(1, -1); side(1, 1); end(-1); end(1); } else { side(2, -1); side(2, 1); } }
    else { var ends = n % 2; var k = (n - ends) / 2; side(k, -1); side(k, 1); if (ends) end(-1); }
    return out;
  }

  function defs(svg) {
    var d = el('defs', {}, svg);
    var tile = el('pattern', { id: 'mv-tile', width: 46, height: 46, patternUnits: 'userSpaceOnUse' }, d);
    el('rect', { width: 46, height: 46, 'class': 'floor-a' }, tile);
    el('path', { d: 'M23 6 L40 23 L23 40 L6 23 Z', 'class': 'floor-b' }, tile);
    el('circle', { cx: 23, cy: 23, r: 3, 'class': 'floor-c' }, tile);
    var chk = el('pattern', { id: 'mv-check', width: 120, height: 120, patternUnits: 'userSpaceOnUse', x: 14, y: 14 }, d);
    el('rect', { width: 120, height: 120, 'class': 'floor-a' }, chk);
    el('rect', { width: 60, height: 60, 'class': 'floor-b' }, chk);
    el('rect', { x: 60, y: 60, width: 60, height: 60, 'class': 'floor-b' }, chk);
    var hatch = el('pattern', { id: 'mv-hatch', width: 14, height: 14, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, d);
    el('rect', { width: 14, height: 14, 'class': 'hatch-bg' }, hatch);
    el('rect', { width: 5, height: 14, 'class': 'hatch-ln' }, hatch);
  }

  // Upright text: in portrait mode the world is turned +90°, so text is turned back -90° around its anchor.
  // along = true: in portrait the text runs along its wall/counter instead of being turned upright.
  function text(parent, x, y, cls, str, size, portrait, along) {
    var t = el('text', { x: x, y: y, 'class': cls, 'font-size': size, transform: portrait && !along ? 'rotate(-90 ' + x + ' ' + y + ')' : null }, parent);
    t.textContent = str;
    return t;
  }

  // The owner's floor picture covers the room in one piece (no repeat, no seams), clipped to the room's shape.
  function floorImage(g, v, shape, attrs) {
    var id = 'mv-floor-' + v.theme, cp = el('clipPath', { id: id }, g);
    el(shape, attrs, cp);
    var xs, ys;
    if (shape === 'rect') { xs = [attrs.x, attrs.x + attrs.width]; ys = [attrs.y, attrs.y + attrs.height]; }
    else { xs = v.walls.map(function (p) { return p[0]; }); ys = v.walls.map(function (p) { return p[1]; }); }
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
    el('image', { href: v.floorImage, x: x0, y: y0, width: Math.max.apply(null, xs) - x0, height: Math.max.apply(null, ys) - y0,
      preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#' + id + ')', 'class': 'floor-img' }, g);
    el(shape, Object.assign({ 'class': 'floor-tint' }, attrs), g);
  }

  function drawRestaurant(g, v) {
    var pts = v.walls.map(function (p) { return p.join(','); }).join(' ');
    floorImage(g, v, 'polygon', { points: pts });
    var w = v.walls, i0 = 2, dpath = 'M' + w[i0].join(' ');
    for (var i = 1; i <= w.length - 1; i++) dpath += ' L' + w[(i0 + i) % w.length].join(' ');
    el('path', { d: dpath, 'class': 'wall-glow' }, g);
    el('path', { d: dpath, 'class': 'wall' }, g);
    var dr = v.door, mid = (dr.x1 + dr.x2) / 2, r = (dr.x2 - dr.x1) / 2;
    el('path', { d: 'M' + dr.x1 + ' ' + dr.y + ' L' + dr.x1 + ' ' + (dr.y + 58) + ' M' + dr.x2 + ' ' + dr.y + ' L' + dr.x2 + ' ' + (dr.y + 58), 'class': 'door' }, g);
    el('path', { d: 'M' + dr.x1 + ' ' + (dr.y + r) + ' A' + r + ' ' + r + ' 0 0 0 ' + mid + ' ' + dr.y + ' M' + dr.x2 + ' ' + (dr.y + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + mid + ' ' + dr.y, 'class': 'door' }, g);
    el('path', { d: 'M' + (mid - 14) + ' ' + (dr.y - 33) + ' L' + (mid + 14) + ' ' + (dr.y - 33) + ' L' + mid + ' ' + (dr.y - 11) + ' Z', 'class': 'label-arrow' }, g);
  }

  function drawBar(g, v, lang, portrait) {
    var r = v.room;
    floorImage(g, v, 'rect', { x: r[0], y: r[1], width: r[2], height: r[3] });
    el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], 'class': 'wall-glow', fill: 'none' }, g);
    el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], 'class': 'wall', fill: 'none' }, g);
    v.decor.forEach(function (d) {
      if (d.type === 'counter') {
        for (var i = 0; i < d.stools; i++) {
          var sx = d.x + 50 + i * (d.w - 100) / (d.stools - 1);
          el('rect', { x: sx - 20, y: d.y - 34, width: 40, height: 28, rx: 9, 'class': 'stool' }, g);
        }
        el('rect', { x: d.x, y: d.y, width: d.w, height: d.h, rx: 6, 'class': 'counter' }, g);
      } else if (d.type === 'bar') {
        el('rect', { x: d.x, y: d.y, width: d.w, height: d.h, rx: 4, 'class': 'barbody' }, g);
        el('rect', { x: d.x - 4, y: d.y, width: d.w + 8, height: 40, rx: 4, 'class': 'bartop' }, g);
        text(g, d.x + d.w / 2, d.y + 40 + (d.h - 40) / 2 + 2, 'bar-label', d.text[lang], 60, portrait, true);   // centred in the bar below its marble top
      }
    });
  }

  /**
   * render(container, venueData, {lang, onPick(id), seatsWord, tableWord, stateWords, portrait, big})
   * returns { update(statesById, selectedId), svg }
   */
  // Taller version of the same plan (phones): vertical distances x k, tables x s (shapes not distorted).
  function stretch(v, k, s) {
    var c = JSON.parse(JSON.stringify(v));
    if (c.walls) c.walls = c.walls.map(function (p) { return [p[0], Math.round(p[1] * k)]; });
    if (c.door) c.door.y = Math.round(c.door.y * k);
    if (c.room) c.room = [c.room[0], Math.round(c.room[1] * k), c.room[2], Math.round((c.room[1] + c.room[3]) * k) - Math.round(c.room[1] * k)];
    (c.labels || []).forEach(function (l) { l.y = Math.round(l.y * k); });
    (c.decor || []).forEach(function (d) { var cy = (d.y + d.h / 2) * k; d.h = Math.round(d.h * s); d.y = Math.round(cy - d.h / 2); });
    c.tables.forEach(function (t) { t.y = Math.round(t.y * k); t.w = Math.round(t.w * s); t.h = Math.round(t.h * s); });
    c.view = [c.view[0], c.view[1], c.view[2], Math.round(c.view[3] * k)];
    return c;
  }

  function render(container, v, opts) {
    if (opts.tall) v = stretch(v, (v.view[2] / 0.8) / v.view[3], v.phoneTableScale || 1.2);
    else v = stretch(v, 1, v.tableScale || 1);
    var lang = opts.lang || 'hu', P = !!opts.portrait, big = opts.big ? 1.45 : 1;
    var vb = v.view;
    var svg = el('svg', { viewBox: vb.join(' '), 'class': 'plan-svg theme-' + v.theme + (P ? ' portrait' : ''), role: 'group', 'aria-label': opts.label || '' });
    defs(svg);
    var outer = el('g', {}, svg);
    // portrait: turn the world a quarter turn clockwise: (x, y) -> (H - y, x)
    var world = el('g', { transform: P ? 'translate(' + vb[3] + ' 0) rotate(90)' : null }, outer);
    if (v.theme === 'bar') drawBar(world, v, lang, P); else drawRestaurant(world, v);
    (v.labels || []).forEach(function (l) { text(world, l.x, l.y, 'room-label', l.text[lang], l.size * (opts.big ? 1.15 : 1), P, !!l.along); });

    var nodes = {};
    v.tables.forEach(function (t) {
      var g = el('g', { 'class': 'tbl', 'data-id': t.id, transform: 'translate(' + t.x + ' ' + t.y + ')', tabindex: '-1', role: 'button' }, world);
      var rg = el('g', { transform: 'rotate(' + (t.rot || 0) + ')' }, g);
      var pad = 26;
      if (t.shape === 'round') el('circle', { r: t.w / 2 + pad + 12, 'class': 'hit' }, rg);
      else el('rect', { x: -t.w / 2 - pad, y: -t.h / 2 - pad, width: t.w + pad * 2, height: t.h + pad * 2, rx: 18, 'class': 'hit' }, rg);
      var cs = opts.tall ? (v.phoneChairScale || 1) : 1;   // chair size (phones: bigger in the bar)
      chairLayout(t, opts.tall ? Math.max(11, 10 * cs + 3) : 13).forEach(function (c) {
        el('rect', { x: -15 * cs, y: -10 * cs, width: 30 * cs, height: 20 * cs, rx: 7 * cs, 'class': 'chair', transform: 'translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') rotate(' + c.rot.toFixed(1) + ')' }, rg);
      });
      if (t.shape === 'round') el('circle', { r: t.w / 2, 'class': 'top' }, rg);
      else el('rect', { x: -t.w / 2, y: -t.h / 2, width: t.w, height: t.h, rx: 9, 'class': 'top' }, rg);
      var tg = el('g', { transform: P ? 'rotate(-90)' : null }, g);   // upright labels
      var small = Math.min(t.w, t.h);
      var across = t.shape === 'round' ? small : (P ? t.h : t.w);   // table width as seen on screen
      var fs = Math.min(opts.tall ? 90 : 72, small * (opts.tall ? 0.76 : 0.64));                // number: about 2/3 of the table
      fs = Math.min(fs, across * 0.9 / Math.max(1.2, (t.label || t.id).length * 0.62));
      var s = Math.max(16, fs * (opts.tall ? 0.48 : 0.52));                                      // seat count under it
      var name = el('text', { y: (-s * 0.5).toFixed(1), 'class': 'tname', 'font-size': fs.toFixed(0) }, tg);
      name.textContent = t.label || t.id;
      var subY = fs * 0.42 + 2, iw = 0.62 * s, nw = 0.58 * s * String(t.seats).length, x0 = -(iw + 0.12 * s + nw) / 2;
      el('circle', { cx: (x0 + iw / 2).toFixed(1), cy: (subY - 0.2 * s).toFixed(1), r: (0.17 * s).toFixed(1), 'class': 'ticon' }, tg);
      el('path', { d: 'M' + x0.toFixed(1) + ' ' + (subY + 0.32 * s).toFixed(1) + ' a' + (iw / 2).toFixed(1) + ' ' + (0.36 * s).toFixed(1) + ' 0 0 1 ' + iw.toFixed(1) + ' 0 Z', 'class': 'ticon' }, tg);
      var sub = el('text', { x: (x0 + iw + 0.12 * s + nw / 2).toFixed(1), y: subY.toFixed(1), 'class': 'tseats', 'font-size': s.toFixed(0) }, tg);
      sub.textContent = String(t.seats);
      nodes[t.id] = { g: g, t: t, sub: sub };
      function pick(e) {
        if (g.getAttribute('aria-disabled') === 'true') return;
        e.preventDefault();
        if (opts.onPick) opts.onPick(t.id);
      }
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') pick(e); });
    });
    container.innerHTML = '';
    container.appendChild(svg);
    // crop the view to what is drawn (+ margin)
    try {
      var bb = outer.getBBox(), m = 22;
      if (bb.width > 0 && bb.height > 0) svg.setAttribute('viewBox', [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(function (n) { return n.toFixed(0); }).join(' '));
    } catch (e) {}

    function update(states, selected) {
      Object.keys(nodes).forEach(function (id) {
        var n = nodes[id], st = states ? (states[id] || 'unsuitable') : 'idle';
        if (id === selected) st = 'selected';
        n.g.setAttribute('class', 'tbl s-' + st);
        var clickable = st === 'available' || st === 'selected';
        n.g.setAttribute('aria-disabled', clickable ? 'false' : 'true');
        n.g.setAttribute('tabindex', clickable ? '0' : '-1');
        n.g.setAttribute('aria-pressed', st === 'selected' ? 'true' : 'false');
        var word = (opts.stateWords && opts.stateWords[st]) || '';
        n.g.setAttribute('aria-label', (opts.tableWord || 'Asztal') + ' ' + (n.t.label || id) + ', ' + n.t.seats + ' ' + (opts.seatsWord || 'fő') + (word ? ', ' + word : ''));
      });
    }
    update(null, null);
    return { update: update, svg: svg };
  }

  window.MVPlan = { render: render, chairLayout: chairLayout };
})();
