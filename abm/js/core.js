/* ABM — core: helpers, icons, charts, UI primitives, state. */
window.ABM = window.ABM || {};
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pct = (v, d = 1) => (v >= 0 ? '+' : '') + (v * 100).toFixed(d) + '%';
  const num = v => Math.round(v).toLocaleString('en-US');
  const time = d => ABM.util.hhmm(d);
  const date = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const ago = d => { const m = Math.round((Date.now() - d) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + ' h ago'; return Math.round(h / 24) + ' d ago'; };
  ABM.h = { esc, $, $$, pct, num, time, date, ago };

  /* ---------- state (persisted profile only; demo data is rebuilt from it) ---------- */
  const KEY = 'abm.v1';
  ABM.store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } },
    clear() { try { localStorage.removeItem(KEY); } catch (e) { } }
  };
  ABM.views = {};
  ABM.state = { profile: null, D: null, sub: {}, chat: null };

  /* ---------- tiny event bus ---------- */
  const subs = {};
  ABM.on = (ev, fn) => (subs[ev] = subs[ev] || []).push(fn);
  ABM.emit = (ev, x) => (subs[ev] || []).forEach(fn => fn(x));

  /* ---------- icons (24px line icons, drawn for ABM) ---------- */
  const P = {
    general: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    operations: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M12 8.2l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="currentColor" stroke="none"/>',
    customers: '<path d="M12 3.5l2.5 5.2 5.6.8-4 3.9 1 5.6-5.1-2.7L6.9 19l1-5.6-4-3.9 5.6-.8z"/>',
    staff: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    up: '<path d="M7 14l5-5 5 5"/>', down: '<path d="M7 10l5 5 5-5"/>',
    alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.3"/>',
    cup: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3"/>',
    bed: '<path d="M3 19V6M3 15h18v4M21 15v-3.5a3 3 0 0 0-3-3h-8v6.5"/><circle cx="6.5" cy="11.5" r="2"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.2L20 18M8.3 15.8L20 6"/>',
    pulse: '<path d="M3 12h4l2.5-6 4.5 12 2.5-6H21"/>',
    bag: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    utensils: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 8h3.5"/>',
    glass: '<path d="M5 4h14l-7 8z"/><path d="M12 12v8M8 20h8"/>',
    croissant: '<path d="M4.5 15.5C3 11 6.5 6 12 6s9 5 7.5 9.5c-1.5-2-4-2.5-4-2.5L12 17l-3.5-4s-2.5.5-4 2.5z"/>',
    burger: '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3.5 14.5h17M5 18h14a1 1 0 0 0 1-1v-.5H4v.5a1 1 0 0 0 1 1z"/>',
    tray: '<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6.5M10.5 6.5h3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    box: '<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    table: '<rect x="4" y="5" width="16" height="10" rx="2"/><path d="M7 15v4M17 15v4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    wallet: '<path d="M4 7h14.5a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5V6a2 2 0 0 1 2-2h11v3"/><circle cx="16" cy="13.5" r="1.2" fill="currentColor"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/>',
    star: '<path d="M12 3.5l2.5 5.2 5.6.8-4 3.9 1 5.6-5.1-2.7L6.9 19l1-5.6-4-3.9 5.6-.8z" fill="currentColor"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>',
    fb: '<path d="M14 8.5h3V5h-3a4 4 0 0 0-4 4v2.5H7.5V15H10v6h3.5v-6H16l.6-3.5h-3.1V9a.5.5 0 0 1 .5-.5z"/>',
    doc: '<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    logout: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  ABM.icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || P.info}</svg>`;

  /* ---------- charts (SVG strings) ---------- */
  const NAVY = '#012136', TQ = '#00FFEF', TQD = '#00B3A8', MUTED = '#9AA7B2';
  ABM.chart = {};
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

  // series: [{values, color, area, dash, name}], labels: x labels
  ABM.chart.line = ({ series, labels, h = 220, w = 640, fmt = num, every = 1, min0 = true, pctAxis = false }) => {
    const pad = { l: 52, r: 12, t: 14, b: 28 };
    const all = series.flatMap(s => s.values.filter(v => v != null));
    let lo = min0 ? 0 : Math.min(...all), hi = Math.max(...all);
    if (!min0) { const span = (hi - lo) || 1; lo = lo - span * 0.15; hi = hi + span * 0.15; } else hi = niceMax(hi * 1.05);
    const n = labels.length, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const X = i => pad.l + (n === 1 ? iw / 2 : i * iw / (n - 1)), Y = v => pad.t + ih - (v - lo) / (hi - lo) * ih;
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4, yy = Y(v); g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${yy}" y2="${yy}" class="grid"/><text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end" class="ax">${esc(fmt(v))}</text>`; }
    labels.forEach((l, i) => { if (i % every === 0 || i === n - 1) g += `<text x="${X(i)}" y="${h - 8}" text-anchor="middle" class="ax">${esc(l)}</text>`; });
    let p = '';
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    series.forEach((s, si) => {
      const pts = s.values.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
      if (!pts.length) return;
      const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
      if (s.area) p += `<defs><linearGradient id="${id}${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${pts[pts.length - 1][0]} ${pad.t + ih}L${pts[0][0]} ${pad.t + ih}Z" fill="url(#${id}${si})"/>`;
      p += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.4}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 5"' : ''}/>`;
      if (s.dot !== false) { const q = pts[pts.length - 1]; p += `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`; }
    });
    // hover targets
    let hv = '';
    labels.forEach((l, i) => { const tip = l + ': ' + series.map(s => (s.name ? s.name + ' ' : '') + (s.values[i] == null ? '—' : fmt(s.values[i]))).join(' · '); hv += `<rect x="${X(i) - iw / n / 2}" y="${pad.t}" width="${iw / n}" height="${ih}" fill="transparent"><title>${esc(tip)}</title></rect>`; });
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">${g}${p}${hv}</svg>`;
  };

  ABM.chart.bars = ({ values, labels, h = 200, w = 640, fmt = num, colors, highlight = -1, every = 1, stacked }) => {
    const pad = { l: 52, r: 8, t: 12, b: 28 };
    const tot = stacked ? values.map(v => v.reduce((a, b) => a + b, 0)) : values;
    const hi = niceMax(Math.max(...tot) * 1.05);
    const n = values.length, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b, bw = Math.min(42, iw / n * 0.62);
    const X = i => pad.l + (i + 0.5) * iw / n, Y = v => pad.t + ih - v / hi * ih;
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = hi * k / 4, yy = Y(v); g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${yy}" y2="${yy}" class="grid"/><text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end" class="ax">${esc(fmt(v))}</text>`; }
    let b = '';
    values.forEach((v, i) => {
      if (stacked) {
        let acc = 0;
        v.forEach((part, j) => { const y0 = Y(acc), y1 = Y(acc + part); b += `<rect x="${X(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" rx="${j === v.length - 1 ? 4 : 0}" fill="${colors[j]}"><title>${esc(labels[i] + ': ' + fmt(part))}</title></rect>`; acc += part; });
      } else if (v != null) {
        const c = colors ? colors[i] : (i === highlight ? TQ : NAVY);
        b += `<rect x="${X(i) - bw / 2}" y="${Y(v)}" width="${bw}" height="${Math.max(1, pad.t + ih - Y(v))}" rx="5" fill="${c}"><title>${esc(labels[i] + ': ' + fmt(v))}</title></rect>`;
      }
      if (i % every === 0 || i === n - 1) b += `<text x="${X(i)}" y="${h - 8}" text-anchor="middle" class="ax">${esc(labels[i])}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">${g}${b}</svg>`;
  };

  ABM.chart.donut = (parts, { size = 160, thick = 22, center = '', sub = '' } = {}) => {
    const tot = parts.reduce((s, p) => s + p.value, 0) || 1, r = (size - thick) / 2, c = size / 2, C2 = 2 * Math.PI * r;
    let off = 0, arcs = '';
    parts.forEach(p => { const len = p.value / tot * C2; arcs += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${p.color}" stroke-width="${thick}" stroke-dasharray="${Math.max(0, len - 2)} ${C2}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})"><title>${esc(p.label)}</title></circle>`; off += len; });
    return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#EEF1F3" stroke-width="${thick}"/>${arcs}<text x="${c}" y="${c + 2}" text-anchor="middle" class="dc">${esc(center)}</text><text x="${c}" y="${c + 20}" text-anchor="middle" class="ds">${esc(sub)}</text></svg>`;
  };

  ABM.chart.spark = (values, { w = 110, h = 34, color = NAVY } = {}) => {
    const lo = Math.min(...values), hi = Math.max(...values), s = (hi - lo) || 1;
    const d = values.map((v, i) => (i ? 'L' : 'M') + (i * w / (values.length - 1)).toFixed(1) + ' ' + (h - 3 - (v - lo) / s * (h - 6)).toFixed(1)).join('');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  };

  // horizontal bar rows (HTML)
  ABM.chart.rows = (items, { fmt = num, color = 'var(--navy)', max } = {}) => {
    const m = max || Math.max(...items.map(i => i.value)) || 1;
    return `<div class="rows">${items.map(i => `<div class="row"><div class="rl"><span>${esc(i.label)}</span><b>${esc(fmt(i.value))}</b></div><div class="rb"><i style="width:${Math.max(2, i.value / m * 100).toFixed(1)}%;background:${i.color || color}"></i></div></div>`).join('')}</div>`;
  };
  ABM.colors = { NAVY, TQ, TQD, MUTED };

  /* ---------- UI primitives ---------- */
  ABM.toast = (msg, kind = 'ok') => {
    const host = $('#toasts'); if (!host) return;
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    t.innerHTML = ABM.icon(kind === 'ok' ? 'check' : kind === 'ai' ? 'spark' : 'info') + '<span>' + esc(msg) + '</span>';
    host.appendChild(t);
    setTimeout(() => t.classList.add('out'), 3600);
    setTimeout(() => t.remove(), 4000);
  };

  // side drawer (desktop) / bottom sheet (mobile)
  ABM.sheet = (title, html, opts = {}) => {
    ABM.closeSheet();
    const w = document.createElement('div');
    w.className = 'sheet-wrap';
    w.innerHTML = `<div class="sheet-bg" data-close></div><aside class="sheet ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">${ABM.icon('x')}</button></header><div class="sheet-body">${html}</div></aside>`;
    document.body.appendChild(w);
    requestAnimationFrame(() => w.classList.add('in'));
    w.addEventListener('click', e => { if (e.target.closest('[data-close]')) ABM.closeSheet(); });
    if (opts.onMount) opts.onMount(w.querySelector('.sheet-body'));
    const f = w.querySelector('button, input, select'); if (f) setTimeout(() => f.focus(), 50);
    return w;
  };
  ABM.closeSheet = () => { $$('.sheet-wrap').forEach(w => { w.classList.remove('in'); setTimeout(() => w.remove(), 220); }); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ABM.closeSheet(); });

  // shared UI bits
  ABM.ui = {
    kpi: (label, value, delta, opts = {}) => `<div class="kpi ${opts.cls || ''}" ${opts.link ? `data-go="${opts.link}" role="button" tabindex="0"` : ''}><span class="kl">${esc(label)}${opts.tag ? ` <em class="tag ${opts.tagCls || ''}">${esc(opts.tag)}</em>` : ''}</span><strong>${esc(value)}</strong>${delta != null ? `<span class="delta ${typeof delta === 'number' ? (delta >= 0 === !opts.invert ? 'pos' : 'neg') : ''}">${typeof delta === 'number' ? ABM.icon(delta >= 0 ? 'up' : 'down') + pct(delta) : esc(delta)}</span>` : ''}${opts.sub ? `<span class="ks">${esc(opts.sub)}</span>` : ''}${opts.spark || ''}</div>`,
    tabs: (items, active, attr = 'data-sub') => `<nav class="subnav scroll" role="tablist">${items.map(([id, label, badge]) => `<button role="tab" aria-selected="${id === active}" class="${id === active ? 'on' : ''}" ${attr}="${id}">${esc(label)}${badge ? `<span class="badge">${esc(badge)}</span>` : ''}</button>`).join('')}</nav>`,
    seg: (items, active, name) => `<div class="seg" role="group">${items.map(([id, label]) => `<button class="${id === active ? 'on' : ''}" data-${name}="${id}" aria-pressed="${id === active}">${esc(label)}</button>`).join('')}</div>`,
    pill: (text, kind = '') => `<span class="pill ${kind}">${esc(text)}</span>`,
    card: (title, body, opts = {}) => `<section class="card ${opts.cls || ''}">${title ? `<header class="ch"><h3>${opts.icon ? ABM.icon(opts.icon) : ''}${esc(title)}</h3>${opts.action || ''}</header>` : ''}${body}</section>`,
    aiNote: (text, ask) => `<div class="ainote">${ABM.icon('spark')}<p>${text}</p>${ask ? `<button class="btn ghost sm" data-ask="${esc(ask)}">Ask ABM</button>` : ''}</div>`,
    empty: t => `<p class="empty">${esc(t)}</p>`,
    demo: () => `<span class="demo-tag" title="All figures are sample data">Demo data</span>`
  };
})();
