/* Mia Valentina – interactive floor plan (SVG). No dependencies. */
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
  function chairLayout(t) {
    var n = t.seats, w = t.w, h = t.h, out = [], gap = 17;
    if (t.shape === 'round') {
      var r = w / 2 + gap;
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / n;
        out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, rot: a * 180 / Math.PI + 90 });
      }
      return out;
    }
    var horiz = w >= h;               // long sides are top/bottom when horizontal
    var L = horiz ? w : h, S = horiz ? h : w;
    function side(k, which) {          // which: +1 / -1 long side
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

  function plant(g, x, y) {
    var p = el('g', { transform: 'translate(' + x + ' ' + y + ')', 'class': 'plant' }, g);
    for (var i = 0; i < 9; i++) el('ellipse', { cx: 0, cy: -16, rx: 7, ry: 18, transform: 'rotate(' + (i * 40) + ')' }, p);
    el('circle', { r: 7, 'class': 'plant-c' }, p);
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

  function drawRestaurant(svg, v, lang) {
    var g = el('g', { 'class': 'room' }, svg);
    var pts = v.walls.map(function (p) { return p.join(','); }).join(' ');
    el('polygon', { points: pts, fill: 'url(#mv-tile)', 'class': 'floor' }, g);
    // wall outline with the door opening left out
    var w = v.walls, i0 = 2, dpath = 'M' + w[i0].join(' ');
    for (var i = 1; i <= w.length - 1; i++) dpath += ' L' + w[(i0 + i) % w.length].join(' ');
    el('path', { d: dpath, 'class': 'wall-glow' }, g);
    el('path', { d: dpath, 'class': 'wall' }, g);
    var dr = v.door, mid = (dr.x1 + dr.x2) / 2, r = (dr.x2 - dr.x1) / 2;
    el('path', { d: 'M' + dr.x1 + ' ' + dr.y + ' L' + dr.x1 + ' ' + (dr.y + 58) + ' M' + dr.x2 + ' ' + dr.y + ' L' + dr.x2 + ' ' + (dr.y + 58), 'class': 'door' }, g);
    el('path', { d: 'M' + dr.x1 + ' ' + (dr.y + r) + ' A' + r + ' ' + r + ' 0 0 0 ' + mid + ' ' + dr.y + ' M' + dr.x2 + ' ' + (dr.y + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + mid + ' ' + dr.y, 'class': 'door' }, g);
    el('path', { d: 'M' + (mid - 14) + ' 62 L' + (mid + 14) + ' 62 L' + mid + ' 84 Z', 'class': 'label-arrow' }, g);
    return g;
  }

  function drawBar(svg, v, lang) {
    var g = el('g', { 'class': 'room' }, svg), r = v.room;
    el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: 'url(#mv-check)', 'class': 'floor' }, g);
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
        var t = el('text', { x: d.x + d.w / 2, y: d.y + 100, 'class': 'bar-label' }, g);
        t.textContent = d.text[lang];
      }
    });
    return g;
  }

  /**
   * render(container, venueData, {lang, onPick(id), seatsWord})
   * returns { update(statesById, selectedId) }
   */
  function render(container, v, opts) {
    var lang = opts.lang || 'hu';
    var vb = v.view;
    var svg = el('svg', { viewBox: vb.join(' '), 'class': 'plan-svg theme-' + v.theme, role: 'group', 'aria-label': opts.label || '' });
    defs(svg);
    if (v.theme === 'bar') drawBar(svg, v, lang); else drawRestaurant(svg, v, lang);
    (v.labels || []).forEach(function (l) {
      var t = el('text', { x: l.x, y: l.y, 'class': 'room-label', 'font-size': l.size }, svg);
      t.textContent = l.text[lang];
    });
    var pg = el('g', {}, svg);
    (v.plants || []).forEach(function (p) { plant(pg, p[0], p[1]); });

    var nodes = {};
    v.tables.forEach(function (t) {
      var g = el('g', { 'class': 'tbl', 'data-id': t.id, transform: 'translate(' + t.x + ' ' + t.y + ')', tabindex: '-1', role: 'button' }, svg);
      var rg = el('g', { transform: 'rotate(' + (t.rot || 0) + ')' }, g);
      var pad = 26;
      if (t.shape === 'round') el('circle', { r: t.w / 2 + pad + 12, 'class': 'hit' }, rg);
      else el('rect', { x: -t.w / 2 - pad, y: -t.h / 2 - pad, width: t.w + pad * 2, height: t.h + pad * 2, rx: 18, 'class': 'hit' }, rg);
      chairLayout(t).forEach(function (c) {
        el('rect', { x: -15, y: -10, width: 30, height: 20, rx: 7, 'class': 'chair', transform: 'translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') rotate(' + c.rot.toFixed(1) + ')' }, rg);
      });
      if (t.shape === 'round') el('circle', { r: t.w / 2, 'class': 'top' }, rg);
      else el('rect', { x: -t.w / 2, y: -t.h / 2, width: t.w, height: t.h, rx: 9, 'class': 'top' }, rg);
      var small = Math.min(t.w, t.h);
      var fs = Math.max(26, Math.min(44, small * 0.48));
      var name = el('text', { y: -4, 'class': 'tname', 'font-size': fs.toFixed(0) }, g);
      name.textContent = t.label || t.id;
      var sub = el('text', { y: fs * 0.62 + 2, 'class': 'tseats', 'font-size': Math.max(15, fs * 0.46).toFixed(0) }, g);
      sub.textContent = t.seats + ' ' + (opts.seatsWord || 'fő');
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
        n.sub.textContent = (st === 'booked' && opts.stateWords) ? opts.stateWords.booked : n.t.seats + ' ' + (opts.seatsWord || 'fő');
        n.g.setAttribute('aria-label', (opts.tableWord || 'Asztal') + ' ' + (n.t.label || id) + ', ' + n.t.seats + ' ' + (opts.seatsWord || 'fő') + (word ? ', ' + word : ''));
      });
    }
    update(null, null);
    return { update: update, svg: svg };
  }

  window.MVPlan = { render: render, chairLayout: chairLayout };
})();
