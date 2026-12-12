/* ABM — Operations Management: orders, reservations & tables, inventory, suppliers, food cost & waste. */
(function () {
  const { esc, $, $$, pct, num, time, date } = ABM.h;
  const { kpi, card, seg, pill, aiNote, tabs, demo } = ABM.ui;
  const ch = ABM.chart, col = ABM.colors, q = (v, u) => ABM.util.q(v, u);
  const st = { chan: 'all', ostatus: 'all', invFilter: 'all', invSearch: '', invTab: 'stock', counting: false };
  const CH = { dine: 'Dine-in', take: 'Takeaway', deliv: 'Delivery' };

  const subs = D => [['overview', 'Overview'], ['orders', 'Orders', D.orders.filter(o => o.status === 'New').length || ''], ['reservations', D.T.events ? 'Events & Bookings' : 'Reservations & Tables'], ['inventory', 'Inventory', D.inventory.filter(i => i.statusKey !== 'ok').length || ''], ['suppliers', 'Suppliers'], ['food', 'Food Costs & Waste']];

  ABM.views.operations = {
    defaultSub: 'overview',
    render(D, sub) {
      const body = { overview, orders, reservations, inventory, suppliers, food }[sub] || overview;
      return `<div class="page-head"><div><h2>Operations</h2><p class="muted">The daily running of ${esc(D.profile.businessName)}</p></div>${demo()}</div>${tabs(subs(D), sub)}<div class="sub-body">${body(D)}</div>`;
    },
    mount(el, D, sub) {
      $$('[data-chan]', el).forEach(b => b.addEventListener('click', () => { st.chan = b.dataset.chan; ABM.render(); }));
      $$('[data-ostatus]', el).forEach(b => b.addEventListener('click', () => { st.ostatus = b.dataset.ostatus; ABM.render(); }));
      $$('[data-order]', el).forEach(b => b.addEventListener('click', () => openOrder(D, b.dataset.order)));
      $$('[data-adv]', el).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); advance(D, b.dataset.adv); }));
      $$('[data-table]', el).forEach(b => b.addEventListener('click', () => openTable(D, b.dataset.table)));
      $$('[data-seat]', el).forEach(b => b.addEventListener('click', () => { const r = D.reservations.find(x => x.id === b.dataset.seat); r.status = 'Seated'; const t = D.tables.find(x => x.id === r.table); if (t) t.status = 'occupied'; ABM.toast(r.name + ' seated at ' + (r.table || 'a table')); ABM.render(); }));
      $$('[data-event]', el).forEach(b => b.addEventListener('click', () => openEvent(D, b.dataset.event)));
      $$('[data-inv]', el).forEach(b => b.addEventListener('click', () => openItem(D, b.dataset.inv)));
      $$('[data-invf]', el).forEach(b => b.addEventListener('click', () => { st.invFilter = b.dataset.invf; ABM.render(); }));
      $$('[data-invtab]', el).forEach(b => b.addEventListener('click', () => { st.invTab = b.dataset.invtab; ABM.render(); }));
      const s = $('#inv-search', el);
      if (s) { s.addEventListener('input', () => { st.invSearch = s.value; const v = s.value.toLowerCase(); $$('tr[data-inv]', el).forEach(tr => tr.hidden = !tr.dataset.name.includes(v)); }); }
      $('[data-startcount]', el)?.addEventListener('click', () => { st.counting = true; ABM.render(); });
      $('[data-cancelcount]', el)?.addEventListener('click', () => { st.counting = false; ABM.render(); });
      $('[data-submitcount]', el)?.addEventListener('click', () => submitCount(D, el));
      $('[data-addwaste]', el)?.addEventListener('click', () => wasteForm(D));
      $('[data-suggest]', el)?.addEventListener('click', () => { const a = ABM.prepareOrder(D, null); ABM.toast('Draft purchase order ' + a.ref + ' sent for approval'); ABM.render(); });
      $$('[data-po]', el).forEach(b => b.addEventListener('click', () => openPO(D, b.dataset.po)));
      $$('[data-sup]', el).forEach(b => b.addEventListener('click', () => openSupplier(D, b.dataset.sup)));
    }
  };

  /* ---------- overview ---------- */
  function overview(D) {
    const open = D.orders.filter(o => o.status !== 'Completed');
    const avg = D.orders.reduce((s, o) => s + o.total, 0) / D.orders.length;
    const warn = D.inventory.filter(i => i.statusKey !== 'ok');
    const upcoming = D.reservations.filter(r => r.status !== 'Seated');
    const byHour = {}; D.orders.forEach(o => { const h = o.time.getHours(); byHour[h] = byHour[h] || { dine: 0, take: 0, deliv: 0 }; byHour[h][o.channel]++; });
    const hrs = Object.keys(byHour).map(Number).sort((a, b) => a - b);
    const chans = Object.keys(CH).filter(k => D.channels[k] > 0);
    return `
    <div class="kpis k4">
      ${kpi('Orders today', num(D.orders.length), null, { sub: open.length + ' open now', link: 'operations-orders' })}
      ${kpi('Average order', D.moneyShort(avg), null, { sub: 'today' })}
      ${kpi(D.T.events ? 'Upcoming events' : 'Bookings today', num(upcoming.length), null, { sub: D.T.events ? 'next 3 weeks' : upcoming.reduce((s, r) => s + r.size, 0) + ' ' + D.T.guest + ' still to arrive', link: 'operations-reservations' })}
      ${kpi('Stock warnings', num(warn.length), null, { sub: warn.map(i => i.name).slice(0, 2).join(', '), link: 'operations-inventory', cls: warn.length ? 'warn' : '' })}
    </div>
    <div class="grid g-2-1">
      ${card('Orders by hour', `<span class="legend">${chans.map((k, j) => `<i style="background:${[col.NAVY, col.TQ, '#7C93A6'][j]}"></i>${CH[k]}`).join(' ')}</span>` + ch.bars({ values: hrs.map(h => chans.map(k => byHour[h][k])), labels: hrs.map(h => ABM.util.pad(h)), stacked: true, colors: [col.NAVY, col.TQ, '#7C93A6'], h: 210 }), { cls: 'span2' })}
      ${card('Needs attention', `<ul class="alerts">
        ${warn.map(i => `<li class="warn" data-go="operations-inventory" role="button" tabindex="0">${ABM.icon('alert')}<div><b>${esc(i.name)}: ${i.statusKey === 'short' ? 'short tomorrow' : 'low stock'}</b><span>${esc(q(i.stock, i.unit))} left · ${esc(q(i.tomorrow, i.unit))} needed tomorrow</span></div></li>`).join('')}
        ${D.lastCount.approvedBy ? '' : `<li class="warn" data-go="operations-inventory" role="button" tabindex="0">${ABM.icon('box')}<div><b>${D.lastCount.significant.length} count discrepancies</b><span>Weekly count by ${esc(D.lastCount.by)}, waiting for approval</span></div></li>`}
        ${open.filter(o => o.status === 'New').length ? `<li class="info" data-go="operations-orders" role="button" tabindex="0">${ABM.icon('operations')}<div><b>${open.filter(o => o.status === 'New').length} new orders</b><span>Not yet in preparation</span></div></li>` : ''}
      </ul>`)}
    </div>
    ${aiNote('Theoretical stock updates automatically from POS sales and recipes: every sold item reduces its ingredients. One trusted employee (' + esc(D.invEmployee.name) + ') checks it with a physical count once a week.', 'Which ingredients are running low?')}`;
  }

  /* ---------- orders ---------- */
  function orders(D) {
    const chans = Object.keys(CH).filter(k => D.channels[k] > 0);
    let list = D.orders.filter(o => (st.chan === 'all' || o.channel === st.chan) && (st.ostatus === 'all' || o.status === st.ostatus));
    const by = k => D.orders.filter(o => o.channel === k);
    return `
    <div class="kpis k${chans.length + 1}">
      ${kpi('All channels', num(D.orders.length) + ' orders', null, { sub: D.moneyShort(D.orders.reduce((s, o) => s + o.total, 0)) })}
      ${chans.map(k => kpi(CH[k], num(by(k).length) + ' orders', null, { sub: D.moneyShort(by(k).reduce((s, o) => s + o.total, 0)) + (k === 'deliv' ? ' · Wolt, Foodora, own site' : '') })).join('')}
    </div>
    ${card('', `<div class="filters">${seg([['all', 'All'], ...chans.map(k => [k, CH[k]])], st.chan, 'chan')}${seg([['all', 'Any status'], ...D.orderStatuses.map(s => [s, s])], st.ostatus, 'ostatus')}</div>
      <div class="scroll"><table class="tbl click stack"><thead><tr><th>Order</th><th>Time</th><th>Channel</th><th>Items</th><th class="r">Total</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map(o => `<tr data-order="${o.id}" tabindex="0"><td><b>${esc(o.id)}</b></td><td>${time(o.time)}</td><td>${esc(CH[o.channel])}${o.table ? ' · ' + o.table : ''}${o.platform ? ' · ' + esc(o.platform) : ''}</td><td>${esc(o.items.map(i => i.qty + '× ' + i.name).join(', '))}</td><td class="r">${esc(D.money(o.total))}</td><td>${statusPill(o.status)}</td><td class="r">${o.status !== 'Completed' ? `<button class="btn ghost sm" data-adv="${o.id}">${nextLabel(o.status)}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7">${ABM.ui.empty('No orders match these filters.')}</td></tr>`}
      </tbody></table></div>
      <p class="fine">Orders arrive from the POS and delivery platforms (simulated in this demo).</p>`)}`;
  }
  const statusPill = s => pill(s, { New: 'tq', Preparing: 'warn', Ready: 'ok', Completed: 'muted' }[s]);
  const nextLabel = s => ({ New: 'Start preparing', Preparing: 'Mark ready', Ready: 'Complete' }[s]);
  function advance(D, id) { const o = D.orders.find(x => x.id === id); const i = D.orderStatuses.indexOf(o.status); o.status = D.orderStatuses[Math.min(3, i + 1)]; ABM.toast(o.id + ' → ' + o.status); ABM.closeSheet(); ABM.render(); }
  function openOrder(D, id) {
    const o = D.orders.find(x => x.id === id);
    ABM.sheet('Order ' + o.id, `<dl class="dl2"><dt>Time</dt><dd>${time(o.time)}</dd><dt>Channel</dt><dd>${esc(CH[o.channel])}${o.platform ? ' · ' + esc(o.platform) : ''}</dd>${o.table ? `<dt>Table</dt><dd>${o.table}</dd>` : ''}<dt>Status</dt><dd>${statusPill(o.status)}</dd></dl>
      <table class="tbl"><tbody>${o.items.map(i => `<tr><td>${i.qty}× ${esc(i.name)}</td><td class="r">${esc(D.money(i.qty * i.price))}</td></tr>`).join('')}<tr class="total"><td>Total</td><td class="r">${esc(D.money(o.total))}</td></tr></tbody></table>
      <h4>Stock used by this order</h4><ul class="plain">${o.items.flatMap(i => { const p = D.products.find(x => x.name === i.name); return Object.entries(p.recipe).map(([k, v]) => { const ing = D.inventory.find(x => x.id === k); return `<li>${esc(ing.name)} <b>−${esc(q(v * i.qty, ing.unit))}</b></li>`; }); }).join('')}</ul>
      ${o.status !== 'Completed' ? `<button class="btn primary" data-adv="${o.id}">${nextLabel(o.status)}</button>` : ''}`, { onMount: b => $$('[data-adv]', b).forEach(x => x.addEventListener('click', () => advance(D, x.dataset.adv))) });
  }

  /* ---------- reservations & tables ---------- */
  function reservations(D) {
    if (D.T.events) {
      return `<div class="kpis k3">${kpi('Upcoming events', num(D.reservations.length), null, { sub: 'next 3 weeks' })}${kpi('Guests to serve', num(D.reservations.reduce((s, r) => s + r.size, 0)))}${kpi('Booked value', D.moneyShort(D.reservations.reduce((s, r) => s + r.value, 0)), null, { tag: 'Estimate', tagCls: 'est' })}</div>
      ${card('Event calendar', `<div class="events">${D.reservations.map(r => `<button class="event" data-event="${r.id}"><span class="ev-d"><b>${r.time.getDate()}</b>${r.time.toLocaleDateString('en-GB', { month: 'short' })}</span><span class="ev-t"><b>${esc(r.name)} · ${r.size} guests</b><small>${esc(r.menu)} · ${esc(r.venue)}</small></span>${pill(r.status, r.status === 'Enquiry' ? 'warn' : 'ok')}</button>`).join('')}</div>`)}`;
    }
    const counts = s => D.tables.filter(t => t.status === s).length;
    const zones = [...new Set(D.tables.map(t => t.zone))];
    return `
    <div class="kpis k4">${kpi('Free tables', num(counts('free')))}${kpi('Occupied', num(counts('occupied')))}${kpi('Reserved', num(counts('reserved')))}${kpi('Bookings today', num(D.reservations.length), null, { sub: D.reservations.reduce((s, r) => s + r.size, 0) + ' ' + D.T.guest })}</div>
    <div class="grid g-2-1">
      ${card('Floor', `<span class="legend"><i class="st-free"></i>Free <i class="st-occupied"></i>Occupied <i class="st-reserved"></i>Reserved <i class="st-cleaning"></i>Cleaning</span>${zones.map(z => `<h4 class="zone">${esc(z)}</h4><div class="floor">${D.tables.filter(t => t.zone === z).map(t => `<button class="tbl-b st-${t.status} s${t.seats}" data-table="${t.id}" aria-label="${t.id}, ${t.seats} seats, ${t.status}"><b>${t.id}</b><small>${t.seats} seats</small></button>`).join('')}</div>`).join('')}`, { cls: 'span2' })}
      ${card(D.T.reservations ? 'Today’s reservations' : 'Today’s bookings', D.reservations.length ? `<ul class="resv">${D.reservations.map(r => `<li><span class="rt">${time(r.time)}</span><div><b>${esc(r.name)} · ${r.size}</b><small>${r.table ? 'Table ' + r.table : 'No table yet'}${r.note ? ' · ' + esc(r.note) : ''}</small></div>${r.status === 'Seated' ? pill('Seated', 'muted') : `<button class="btn ghost sm" data-seat="${r.id}">Seat</button>`}</li>`).join('')}</ul>${D.T.reservations ? '' : '<p class="fine">Mostly walk-in business: only a few group bookings.</p>'}` : ABM.ui.empty('No bookings today.'))}
    </div>`;
  }
  function openTable(D, id) {
    const t = D.tables.find(x => x.id === id);
    const r = D.reservations.filter(x => x.table === id);
    ABM.sheet('Table ' + t.id, `<dl class="dl2"><dt>Zone</dt><dd>${esc(t.zone)}</dd><dt>Seats</dt><dd>${t.seats}</dd><dt>Status</dt><dd>${pill(t.status, t.status === 'free' ? 'ok' : t.status === 'occupied' ? 'navy' : t.status === 'reserved' ? 'tq' : 'muted')}</dd></dl>
      ${r.length ? `<h4>Bookings for this table</h4><ul class="plain">${r.map(x => `<li>${time(x.time)} · ${esc(x.name)} (${x.size})</li>`).join('')}</ul>` : ''}
      <h4>Change status</h4><div class="seg wrap">${['free', 'occupied', 'reserved', 'cleaning'].map(s => `<button class="${s === t.status ? 'on' : ''}" data-tst="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div>`, { onMount: b => $$('[data-tst]', b).forEach(x => x.addEventListener('click', () => { t.status = x.dataset.tst; ABM.closeSheet(); ABM.render(); })) });
  }
  function openEvent(D, id) {
    const r = D.reservations.find(x => x.id === id);
    ABM.sheet(r.name, `<dl class="dl2"><dt>Date</dt><dd>${r.time.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, ${time(r.time)}</dd><dt>Client</dt><dd>${esc(r.client)}</dd><dt>Venue</dt><dd>${esc(r.venue)}</dd><dt>Guests</dt><dd>${r.size}</dd><dt>Menu</dt><dd>${esc(r.menu)}</dd><dt>Value</dt><dd>${esc(D.money(r.value))}</dd><dt>Status</dt><dd>${pill(r.status, r.status === 'Enquiry' ? 'warn' : 'ok')}</dd></dl>
      <h4>Ingredients needed</h4><ul class="plain">${Object.entries(D.products.find(p => p.name === r.menu).recipe).map(([k, v]) => { const i = D.inventory.find(x => x.id === k); return `<li>${esc(i.name)} <b>${esc(q(v * r.size, i.unit))}</b></li>`; }).join('')}</ul>`);
  }

  /* ---------- inventory ---------- */
  function inventory(D) {
    const it = D.inventory;
    const shown = it.filter(i => st.invFilter === 'all' || (st.invFilter === 'warn' ? i.statusKey !== 'ok' : i.cat === st.invFilter));
    const value = it.reduce((s, i) => s + i.stock * i.price, 0);
    const lc = D.lastCount;
    const tabsHtml = ABM.ui.seg([['stock', 'Stock'], ['count', 'Weekly count'], ['waste', 'Waste & damage'], ['history', 'History']], st.invTab, 'invtab');
    let body = '';
    if (st.invTab === 'stock') body = `
      <div class="filters"><label class="search">${ABM.icon('search')}<input id="inv-search" placeholder="Search ingredients" value="${esc(st.invSearch)}" aria-label="Search ingredients"></label>${seg([['all', 'All'], ['warn', 'Warnings']], st.invFilter, 'invf')}</div>
      <div class="scroll"><table class="tbl click stack"><thead><tr><th>Ingredient / product</th><th class="r">Theoretical stock</th><th class="r">Daily use</th><th class="r">Needed tomorrow</th><th class="r">Days left</th><th>Status</th></tr></thead><tbody>
      ${shown.map(i => `<tr data-inv="${i.id}" data-name="${esc(i.name.toLowerCase())}" tabindex="0" ${st.invSearch && !i.name.toLowerCase().includes(st.invSearch.toLowerCase()) ? 'hidden' : ''}><td><b>${esc(i.name)}</b><small>${esc(i.supplier || '')}</small></td><td class="r">${esc(q(i.stock, i.unit))}</td><td class="r">${esc(q(i.daily, i.unit))}</td><td class="r">${esc(q(i.tomorrow, i.unit))}</td><td class="r">${i.days.toFixed(1)}</td><td>${i.statusKey === 'short' ? pill('Short tomorrow', 'bad') : i.statusKey === 'low' ? pill('Low', 'warn') : pill('OK', 'ok')}</td></tr>`).join('')}
      </tbody></table></div><p class="fine">Theoretical stock = last count + deliveries − recipe usage from POS sales − recorded waste.</p>`;
    if (st.invTab === 'count') body = st.counting ? countForm(D) : `
      <div class="count-head"><div><b>Last physical count</b><span>${lc.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })} · ${time(lc.date)} · by ${esc(lc.by)} (designated inventory employee)</span></div>
      ${lc.approvedBy ? pill('Reviewed by ' + lc.approvedBy, 'ok') : pill(lc.significant.length + ' discrepancies to review', 'warn')}</div>
      <div class="scroll"><table class="tbl stack"><thead><tr><th>Item</th><th class="r">Expected</th><th class="r">Counted</th><th class="r">Difference</th><th class="r">Value</th></tr></thead><tbody>
      ${lc.lines.map(l => `<tr class="${Math.abs(l.pct) >= 0.1 ? 'hl' : ''}"><td>${esc(l.name)}</td><td class="r">${esc(q(l.expected, l.unit))}</td><td class="r">${esc(q(l.counted, l.unit))}</td><td class="r"><span class="delta ${l.diff >= 0 ? 'pos' : 'neg'}">${l.diff > 0 ? '+' : ''}${esc(q(l.diff, l.unit))} (${pct(l.pct, 0)})</span></td><td class="r">${esc(D.money(l.value))}</td></tr>`).join('')}
      </tbody></table></div>
      ${lc.approvedBy ? '' : D.approvals.filter(a => a.kind === 'inventory').map(a => ABM.approvalCard(a)).join('')}
      <div class="row-btns"><button class="btn primary" data-startcount>${ABM.icon('edit')} Start this week’s count (as ${esc(D.invEmployee.name.split(' ')[0])})</button></div>
      <p class="fine">No daily counting needed. Differences of 10% or more go to the manager for approval.</p>`;
    if (st.invTab === 'waste') body = `
      <div class="row-btns"><button class="btn primary sm" data-addwaste>${ABM.icon('plus')} Record waste or damage</button></div>
      <div class="scroll"><table class="tbl stack"><thead><tr><th>Date</th><th>Item</th><th class="r">Quantity</th><th>Reason</th><th class="r">Value</th><th>Recorded by</th></tr></thead><tbody>
      ${D.waste.map(w => `<tr><td>${date(w.date)} ${time(w.date)}</td><td>${esc(w.item)}</td><td class="r">${esc(q(w.qty, w.unit))}</td><td>${esc(w.reason)}</td><td class="r">${esc(D.money(w.value))}</td><td>${esc(w.by)}</td></tr>`).join('')}
      </tbody></table></div>`;
    if (st.invTab === 'history') body = `<ul class="timeline">${D.invHistory.map(x => `<li><span class="tl-t">${date(x.at)} ${time(x.at)}</span><b>${esc(x.who)}</b><p>${esc(x.what)}</p></li>`).join('')}</ul><p class="fine">Every change is logged with who made it and when. The owner can review the full history.</p>`;
    return `
    <div class="kpis k4">
      ${kpi('Items tracked', num(it.length))}
      ${kpi('Stock value', D.moneyShort(value), null, { tag: 'Theoretical', tagCls: 'est' })}
      ${kpi('Warnings', num(it.filter(i => i.statusKey !== 'ok').length), null, { cls: 'warn' })}
      ${kpi('Last count', date(lc.date), null, { sub: 'by ' + lc.by })}
    </div>
    ${card('Inventory', tabsHtml + '<div class="inv-body">' + body + '</div>')}`;
  }

  function countForm(D) {
    return `<div class="count-head"><div><b>Weekly physical count</b><span>Recording as ${esc(D.invEmployee.name)} · enter what is actually on the shelves</span></div></div>
    <div class="scroll"><table class="tbl stack"><thead><tr><th>Item</th><th class="r">Expected</th><th class="r">Counted</th></tr></thead><tbody>
    ${D.inventory.map(i => `<tr><td>${esc(i.name)}</td><td class="r">${esc(q(i.stock, i.unit))}</td><td class="r"><input class="num-in" type="number" inputmode="decimal" min="0" step="${i.unit === 'pcs' ? 1 : 0.1}" data-cnt="${i.id}" value="${i.stock}" aria-label="${esc(i.name)} counted"> ${i.unit}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="row-btns"><button class="btn primary" data-submitcount>Submit count</button><button class="btn ghost" data-cancelcount>Cancel</button></div>`;
  }
  function submitCount(D, el) {
    const lines = D.inventory.map(i => { const v = parseFloat($(`[data-cnt="${i.id}"]`, el).value); const counted = isNaN(v) ? i.stock : v; const diff = counted - i.stock; return { id: i.id, name: i.name, unit: i.unit, expected: i.stock, counted, diff, value: Math.round(diff * i.price), pct: i.stock ? diff / i.stock : 0 }; });
    lines.forEach(l => { const i = D.inventory.find(x => x.id === l.id); i.stock = l.counted; i.days = i.stock / Math.max(i.daily, 0.0001); i.statusKey = i.stock < i.tomorrow ? 'short' : i.days < 2 ? 'low' : 'ok'; });
    D.lastCount = { date: new Date(), by: D.invEmployee.name, approvedBy: null, lines, significant: lines.filter(l => Math.abs(l.pct) >= 0.1) };
    D.invHistory.unshift({ at: new Date(), who: D.invEmployee.name, what: 'Weekly physical count recorded (' + lines.length + ' items)' });
    D.approvals.filter(a => a.kind === 'inventory' && a.status === 'pending').forEach(a => a.status = 'declined');
    if (D.lastCount.significant.length) D.addApproval({ kind: 'inventory', dept: 'operations', title: D.lastCount.significant.length + ' stock discrepancies from the weekly count', detail: 'Counted by ' + D.invEmployee.name + '. ' + D.lastCount.significant.map(l => l.name + ' ' + Math.round(l.pct * 100) + '%').join(', '), value: D.lastCount.significant.reduce((s, l) => s + l.value, 0), link: 'operations-inventory' });
    else D.lastCount.approvedBy = 'no review needed';
    st.counting = false;
    ABM.toast(D.lastCount.significant.length ? 'Count saved. ' + D.lastCount.significant.length + ' discrepancies sent to the manager.' : 'Count saved. No significant discrepancies.');
    ABM.emit('change');
  }
  function wasteForm(D) {
    ABM.sheet('Record waste or damage', `<form class="form" id="wf"><label>Item<select id="w-item">${D.inventory.map(i => `<option value="${i.id}">${esc(i.name)} (${i.unit})</option>`).join('')}</select></label><label>Quantity<input id="w-qty" type="number" min="0" step="0.1" inputmode="decimal" required></label><label>Reason<select id="w-reason">${['Expired', 'Damaged on delivery', 'Kitchen error', 'Dropped / spilled', 'Customer return'].map(r => `<option>${r}</option>`).join('')}</select></label><p class="err" hidden>Enter a quantity above zero.</p><button class="btn primary">Save</button></form>`, {
      onMount: b => $('#wf', b).addEventListener('submit', e => {
        e.preventDefault();
        const i = D.inventory.find(x => x.id === $('#w-item', b).value), qty = parseFloat($('#w-qty', b).value);
        if (!(qty > 0)) { $('.err', b).hidden = false; return; }
        D.waste.unshift({ date: new Date(), item: i.name, unit: i.unit, qty, reason: $('#w-reason', b).value, value: Math.round(qty * i.price), by: D.invEmployee.name });
        i.stock = Math.max(0, Math.round((i.stock - qty) * 10) / 10); i.days = i.stock / i.daily; i.statusKey = i.stock < i.tomorrow ? 'short' : i.days < 2 ? 'low' : 'ok';
        D.invHistory.unshift({ at: new Date(), who: D.invEmployee.name, what: 'Waste recorded: ' + i.name + ' ' + qty + ' ' + i.unit });
        ABM.closeSheet(); ABM.toast('Waste recorded; stock updated.'); ABM.render();
      })
    });
  }
  function openItem(D, id) {
    const i = D.inventory.find(x => x.id === id);
    const l = D.lastCount.lines.find(x => x.id === id);
    const hist = D.invHistory.filter(h => h.what.includes(i.name));
    ABM.sheet(i.name, `
      <div class="kpis k2">${kpi('Theoretical stock', q(i.stock, i.unit))}${kpi('Needed tomorrow', q(i.tomorrow, i.unit), null, { cls: i.statusKey === 'short' ? 'warn' : '' })}${kpi('Daily use', q(i.daily, i.unit))}${kpi('Days left', i.days.toFixed(1))}</div>
      ${i.statusKey !== 'ok' ? aiNote('At the current pace, ' + esc(i.name.toLowerCase()) + ' covers about ' + i.days.toFixed(1) + ' days. I suggest ordering ' + esc(q(Math.max(i.tomorrow - i.stock, 0) + i.daily * 2, i.unit)) + ' from ' + esc(i.supplier) + '.') : ''}
      <h4>Used in (recipe per item)</h4>${i.usedBy.length ? `<ul class="plain">${i.usedBy.map(u => `<li>${esc(u.name)} <b>${esc(q(u.qty, i.unit))}</b></li>`).join('')}</ul>` : '<p class="muted sm">Consumable, tracked by count only.</p>'}
      ${l ? `<h4>Last physical count</h4><p class="sm">Expected ${esc(q(l.expected, i.unit))}, counted ${esc(q(l.counted, i.unit))} (${pct(l.pct, 0)}) by ${esc(D.lastCount.by)}</p>` : ''}
      <h4>Supplier</h4><p class="sm">${esc(i.supplier)} · ${esc(D.money(i.price))} per ${i.unit}</p>
      ${hist.length ? `<h4>History</h4><ul class="plain">${hist.map(h => `<li>${date(h.at)} · ${esc(h.who)}: ${esc(h.what)}</li>`).join('')}</ul>` : ''}
      ${i.statusKey !== 'ok' ? `<button class="btn primary" data-orderitem>${ABM.icon('truck')} Prepare purchase order</button>` : ''}`,
      { onMount: b => $('[data-orderitem]', b)?.addEventListener('click', () => { const a = ABM.prepareOrder(D, i.id); ABM.closeSheet(); ABM.toast('Purchase order ' + a.ref + ' waiting for your approval'); ABM.render(); }) });
  }

  /* ---------- purchase orders (shared with the AI chat) ---------- */
  ABM.prepareOrder = (D, itemId, qty) => {
    const items = itemId ? [D.inventory.find(i => i.id === itemId)] : D.inventory.filter(i => i.statusKey !== 'ok');
    const sup = items[0].supplier;
    const lines = items.filter(i => i.supplier === sup || !itemId).map(i => { const need = qty && i.id === itemId ? qty : Math.max(i.tomorrow - i.stock, 0) + i.daily * 2; const v = i.unit === 'pcs' ? Math.ceil(need) : Math.ceil(need * 10) / 10; return { id: i.id, name: i.name, unit: i.unit, qty: v, price: i.price, supplier: i.supplier }; });
    const bySup = {}; lines.forEach(l => (bySup[l.supplier] = bySup[l.supplier] || []).push(l));
    let last;
    Object.entries(bySup).forEach(([s, ls]) => {
      const po = { id: 'PO-' + (2040 + D.pos.length), supplier: s, lines: ls, total: ls.reduce((a, l) => a + l.qty * l.price, 0), status: 'Waiting for approval', date: new Date(), by: 'ABM (prepared)' };
      D.pos.unshift(po);
      last = D.addApproval({ kind: 'po', dept: 'operations', ref: po.id, title: 'Purchase order ' + po.id + ' · ' + s, detail: ls.map(l => l.name + ' ' + q(l.qty, l.unit)).join(', ') + '. Delivery requested for tomorrow morning.', value: po.total, link: 'operations-suppliers' });
    });
    ABM.emit('change');
    return last;
  };

  /* ---------- suppliers ---------- */
  function suppliers(D) {
    const forecast = D.inventory.filter(i => i.statusKey !== 'ok');
    return `
    <div class="grid g-2-1">
      ${card('Purchase orders', `<div class="scroll"><table class="tbl click stack"><thead><tr><th>Order</th><th>Supplier</th><th>Date</th><th class="r">Total</th><th>Status</th></tr></thead><tbody>
        ${D.pos.map(p => `<tr data-po="${p.id}" tabindex="0"><td><b>${p.id}</b></td><td>${esc(p.supplier)}</td><td>${date(p.date)}</td><td class="r">${esc(D.money(p.total))}</td><td>${pill(p.status, /Waiting/.test(p.status) ? 'warn' : /Approved|Sent/.test(p.status) ? 'tq' : /Declined/.test(p.status) ? 'muted' : 'ok')}</td></tr>`).join('')}
        </tbody></table></div><p class="fine">Demo: orders are never sent to suppliers. In production, sending needs a real supplier integration and your approval.</p>`, { cls: 'span2' })}
      ${card('Forecast', forecast.length ? `<p class="sm">Based on sales, recipes, lead times and a 2-day safety stock, ABM suggests reordering:</p><ul class="plain">${forecast.map(i => `<li>${esc(i.name)} <b>${esc(q(Math.max(i.tomorrow - i.stock, 0) + i.daily * 2, i.unit))}</b><small>${esc(i.supplier)}</small></li>`).join('')}</ul><button class="btn primary sm" data-suggest>${ABM.icon('spark')} Prepare orders for approval</button>` : ABM.ui.empty('Stock covers the next days.'), { icon: 'spark' })}
    </div>
    ${card('Suppliers', `<div class="sup-grid">${D.suppliers.map(s => `<button class="sup" data-sup="${s.id}"><b>${esc(s.name)}</b><small>${s.items.length} items · lead time ${s.lead} day${s.lead > 1 ? 's' : ''}</small><span class="sup-m"><span>${esc(D.moneyShort(s.spend))}<small>per month</small></span><span>${s.onTime}%<small>on time</small></span></span></button>`).join('')}</div>`)}`;
  }
  function openPO(D, id) {
    const p = D.pos.find(x => x.id === id);
    const ap = D.approvals.find(a => a.ref === id);
    ABM.sheet('Purchase order ' + p.id, `<dl class="dl2"><dt>Supplier</dt><dd>${esc(p.supplier)}</dd><dt>Date</dt><dd>${date(p.date)}</dd><dt>Prepared by</dt><dd>${esc(p.by)}</dd><dt>Status</dt><dd>${esc(p.status)}</dd></dl>
      <table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Total</th></tr></thead><tbody>${p.lines.map(l => `<tr><td>${esc(l.name)}</td><td class="r">${esc(q(l.qty, l.unit))}</td><td class="r">${esc(D.money(l.qty * l.price))}</td></tr>`).join('')}<tr class="total"><td>Total</td><td></td><td class="r">${esc(D.money(p.total))}</td></tr></tbody></table>
      ${ap && ap.status === 'pending' ? ABM.approvalCard(ap) : ''}`, { onMount: b => b.addEventListener('click', e => { if (e.target.closest('[data-approve],[data-decline]')) setTimeout(ABM.closeSheet, 50); }) });
  }
  function openSupplier(D, id) {
    const s = D.suppliers.find(x => x.id === id);
    const pos = D.pos.filter(p => p.supplier === s.name);
    ABM.sheet(s.name, `<dl class="dl2"><dt>Contact</dt><dd>${esc(s.contact)}</dd><dt>Phone</dt><dd>${esc(s.phone)}</dd><dt>Email</dt><dd>${esc(s.email)}</dd><dt>Lead time</dt><dd>${s.lead} day${s.lead > 1 ? 's' : ''}</dd><dt>On-time delivery</dt><dd>${s.onTime}%</dd><dt>Last delivery</dt><dd>${date(s.lastDelivery)}</dd></dl>
      <h4>Supplies</h4><ul class="plain">${s.items.map(i => `<li>${esc(i.name)} <b>${esc(D.money(i.price))}/${i.unit}</b></li>`).join('')}</ul>
      <h4>Purchase history</h4>${pos.length ? `<ul class="plain">${pos.map(p => `<li>${p.id} · ${date(p.date)} · ${esc(D.money(p.total))} <small>${esc(p.status)}</small></li>`).join('')}</ul>` : '<p class="muted sm">No orders in the demo period.</p>'}`);
  }

  /* ---------- food cost & waste ---------- */
  function food(D) {
    const w = D.foodWeeks, last = w[w.length - 1];
    const wasteVal = D.waste.reduce((s, x) => s + x.value, 0);
    const byReason = {}; D.waste.forEach(x => byReason[x.reason] = (byReason[x.reason] || 0) + x.value);
    const byItem = {}; D.waste.forEach(x => byItem[x.item] = (byItem[x.item] || 0) + x.value);
    const fc = p => Math.round(D.products.find(x => x === p) && Object.entries(p.recipe).reduce((s, [k, v]) => s + v * D.inventory.find(i => i.id === k).price, 0));
    return `
    <div class="kpis k4">
      ${kpi('Food cost (this week)', (last.actual * 100).toFixed(1) + '%', null, { sub: 'target ' + Math.round(D.T.foodCost * 100) + '%', cls: last.actual > D.T.foodCost * 1.03 ? 'warn' : '' })}
      ${kpi('Theoretical food cost', (last.theoretical * 100).toFixed(1) + '%', null, { sub: 'from recipes' })}
      ${kpi('Gap', ((last.actual - last.theoretical) * 100).toFixed(1) + ' pts', null, { sub: 'waste, portions, unrecorded use' })}
      ${kpi('Waste (14 days)', D.moneyShort(wasteVal), null, { sub: D.waste.length + ' records' })}
    </div>
    <div class="grid g-2-1">
      ${card('Actual vs. theoretical food cost', `<span class="legend"><i style="background:${col.NAVY}"></i>Actual <i style="background:${col.TQD}"></i>Theoretical</span>` + ch.line({ series: [{ values: w.map(x => x.theoretical * 100), color: col.TQD, dot: false, name: 'Theoretical' }, { values: w.map(x => x.actual * 100), color: col.NAVY, name: 'Actual' }], labels: w.map(x => x.label), fmt: v => v.toFixed(0) + '%', min0: false, h: 230, every: 2 }), { cls: 'span2' })}
      ${card('Waste by reason', ch.rows(Object.entries(byReason).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value })), { fmt: D.moneyShort }))}
    </div>
    <div class="grid g-2">
      ${card('Most wasted items', ch.rows(Object.entries(byItem).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([label, value]) => ({ label, value })), { fmt: D.moneyShort, color: 'var(--tqd)' }))}
      ${card('Plate cost per product', `<div class="scroll"><table class="tbl"><thead><tr><th>Product</th><th class="r">Price</th><th class="r">Ingredient cost</th><th class="r">Food cost</th></tr></thead><tbody>${D.products.map(p => { const c = fc(p); return `<tr><td>${esc(p.name)}</td><td class="r">${esc(D.money(p.price))}</td><td class="r">${esc(D.money(c))}</td><td class="r">${Math.round(c / p.price * 100)}%</td></tr>`; }).join('')}</tbody></table></div>`)}
    </div>
    ${aiNote('The gap between actual and theoretical cost is usually waste, larger portions or sales that were not rung up. Your top waste reason is <b>' + esc(Object.entries(byReason).sort((a, b) => b[1] - a[1])[0][0].toLowerCase()) + '</b>.', 'How can we reduce food waste?')}`;
  }
})();
