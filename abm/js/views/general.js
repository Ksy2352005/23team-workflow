/* ABM — General Management: the owner's command centre. */
(function () {
  const { esc, $, $$, pct, num, date } = ABM.h;
  const { kpi, card, seg, pill, aiNote, demo } = ABM.ui;
  const ch = ABM.chart, col = ABM.colors;
  const st = { range: '30', report: 'daily' };

  ABM.views.general = {
    render(D) {
      const P = D.profile, ti = D.todayInfo;
      const todayVs = ti.sofar / ti.yesterdaySameTime - 1;
      const weekVs = D.week.cur / D.week.prevSame - 1, monthVs = D.month.cur / D.month.prevSame - 1;
      const pend = ABM.pending();
      const top = D.products.slice(0, 5);
      const range = +st.range;
      const days = D.daily.slice(90 - range);
      const lbl = days.map(d => range > 14 ? date(d.date) : d.date.toLocaleDateString('en-GB', { weekday: 'short' }));
      const prev = D.daily.slice(90 - range * 2 < 0 ? 0 : 90 - range * 2, 90 - range).map(d => d.revenue);
      const alerts = D.notifications.slice(0, 5);
      const h = new Date().getHours();
      const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

      return `
      <div class="page-head">
        <div><h2>${greet}, ${esc(P.fullName.split(' ')[0])}</h2><p class="muted">${esc(P.businessName)} at a glance · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
        ${demo()}
      </div>

      <section class="brief">
        <div class="brief-h">${ABM.icon('spark')}<h3>AI briefing</h3><span>updated ${ABM.h.time(new Date(Date.now() - 6 * 60000))}</span></div>
        <ul>
          <li>Revenue is <b>${pct(todayVs)}</b> ahead of yesterday at the same time (${esc(D.money(ti.sofar))} so far).</li>
          <li><b>${esc(D.hero.name)}</b> will run short tomorrow: ${esc(ABM.util.q(D.hero.stock, D.hero.unit))} in stock, about ${esc(ABM.util.q(D.hero.tomorrow, D.hero.unit))} needed.</li>
          ${D.absent ? `<li><b>${esc(D.absent.name)}</b> (${esc(D.absent.title.toLowerCase())}) has not arrived for today’s shift.</li>` : ''}
          <li>Customers mention <b>${esc(D.T.complaints[0].toLowerCase())}</b> more often this month. Details in Customer Management.</li>
          <li>You have <b>${pend.length} item${pend.length === 1 ? '' : 's'}</b> waiting for your approval.</li>
        </ul>
        <div class="brief-a"><button class="btn tq" data-ask="Give me today's business summary">${ABM.icon('chat')} Ask about today</button><button class="btn on-dark" data-ask="Do we have enough ${esc(D.hero.name.toLowerCase())} for tomorrow?">Check ${esc(D.hero.name.toLowerCase())}</button></div>
      </section>

      <div class="kpis k4">
        ${kpi('Today so far', D.moneyShort(ti.sofar), todayVs, { sub: 'vs. yesterday at ' + ABM.util.pad(D.asOfHour) + ':00', tag: 'Actual', tagCls: 'act' })}
        ${kpi('This week', D.moneyShort(D.week.cur), weekVs, { sub: D.week.days + ' days vs. same days last week', tag: 'Actual', tagCls: 'act' })}
        ${kpi('This month', D.moneyShort(D.month.cur), monthVs, { sub: D.month.days + ' days vs. same days last month', tag: 'Actual', tagCls: 'act' })}
        ${kpi('Est. profit (30 days)', D.moneyShort(D.profitEst), null, { sub: Math.round(D.profitEst / D.revenue30 * 100) + '% margin · costs partly estimated', tag: 'Estimate', tagCls: 'est', cls: 'est' })}
      </div>

      <div class="grid g-2-1">
        ${card('Revenue', `
          <div class="chart-top">${seg([['7', '7 days'], ['30', '30 days'], ['90', '90 days']], st.range, 'range')}<span class="legend"><i style="background:${col.NAVY}"></i>This period <i class="dash"></i>Previous period</span></div>
          ${ch.line({ series: [{ values: prev.length === days.length ? prev : days.map(() => null), color: col.MUTED, dash: true, dot: false, width: 1.6, name: 'Previous' }, { values: days.map(d => d.revenue), color: col.NAVY, area: true, name: 'This period' }], labels: lbl, fmt: D.moneyShort, every: range > 30 ? 14 : range > 7 ? 5 : 1, h: 250 })}
          <p class="fine">Today is shown up to ${ABM.util.pad(D.asOfHour)}:00 (day not finished).</p>`, { cls: 'span2' })}
        ${card('Pending approvals', pend.length ? `<div class="appr-list">${pend.slice(0, 4).map(a => ABM.approvalCard(a, true)).join('')}</div>${pend.length > 4 ? `<button class="btn link sm" data-showall>Show all ${pend.length}</button>` : ''}` : ABM.ui.empty('Nothing waiting. Nice.'), { icon: 'check', action: pend.length ? `<span class="badge">${pend.length}</span>` : '' })}
      </div>

      <div class="grid g-3">
        ${card('Today by hour', ch.bars({ values: D.hourly.map(x => x.today), labels: D.hourly.map(x => ABM.util.pad(x.h)), fmt: D.moneyShort, every: 2, h: 190, highlight: D.hourly.findLastIndex(x => x.today != null) }) + `<p class="fine">Yesterday’s total: ${esc(D.money(ti.yesterdayFull))}</p>`)}
        ${card('Sales by channel', channelBlock(D))}
        ${card('Important alerts', `<ul class="alerts">${alerts.map(n => `<li class="${n.level}" data-go="${n.link}" role="button" tabindex="0">${ABM.icon(n.level === 'warn' ? 'alert' : 'info')}<div><b>${esc(n.title)}</b><span>${esc(ABM.NAV.find(x => x.id === n.dept).label)}</span></div></li>`).join('')}</ul>`, { icon: 'bell' })}
      </div>

      <div class="grid g-2">
        ${card('Expenses & profit (last 30 days)', financeBlock(D), { icon: 'wallet' })}
        ${card('Best sellers (30 days)', `<table class="tbl"><thead><tr><th>Product</th><th class="r">Units</th><th class="r">Revenue</th><th class="r">Trend</th></tr></thead><tbody>${top.map(p => `<tr><td>${esc(p.name)}<small>${esc(p.cat)}</small></td><td class="r">${num(p.units30)}</td><td class="r">${esc(D.moneyShort(p.rev30))}</td><td class="r"><span class="delta ${p.trend >= 0 ? 'pos' : 'neg'}">${pct(p.trend, 0)}</span></td></tr>`).join('')}</tbody></table>`, { icon: 'general' })}
      </div>

      ${card('Reports', reportBlock(D), { icon: 'doc', action: seg([['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']], st.report, 'report') })}

      <div class="grid g-2">
        ${card('From the departments', `<div class="dept-links">
          ${deptLink('operations', 'Operations', D.orders.filter(o => o.status !== 'Completed').length + ' open orders · ' + D.inventory.filter(i => i.statusKey !== 'ok').length + ' stock warnings')}
          ${deptLink('customers', 'Customers', 'Google ' + D.reviewStats.rating.toFixed(1) + ' ★ · ' + D.reviewStats.newMonth + ' new reviews this month')}
          ${deptLink('staff', 'Staff', D.attendance.filter(a => a.status === 'Clocked in').length + ' on shift now' + (D.absent ? ' · 1 absence' : ''))}
        </div>`)}
        ${card('Ask ABM', `<div class="ask-grid">${['How much revenue did we make today?', 'Compare this month with last month', 'What are my biggest costs?', 'Which products sell best?'].map(q => `<button class="ask-chip" data-ask="${esc(q)}">${ABM.icon('spark')}${esc(q)}</button>`).join('')}</div>`, { icon: 'chat' })}
      </div>`;
    },
    mount(el, D) {
      $$('[data-range]', el).forEach(b => b.addEventListener('click', () => { st.range = b.dataset.range; ABM.render(); }));
      $$('[data-report]', el).forEach(b => b.addEventListener('click', () => { st.report = b.dataset.report; ABM.render(); }));
      $('[data-showall]', el)?.addEventListener('click', () => ABM.sheet('All pending approvals', `<div class="appr-list">${ABM.pending().map(a => ABM.approvalCard(a)).join('')}</div>`));
      $('[data-export]', el)?.addEventListener('click', () => ABM.toast('PDF export comes in a later phase. This is a prototype.', 'info'));
    }
  };

  function deptLink(id, label, text) { return `<button class="dl" data-go="${id}">${ABM.icon(id)}<span><b>${label}</b><small>${esc(text)}</small></span>${ABM.icon('arrow')}</button>`; }

  function channelBlock(D) {
    const c = D.channels, parts = [['dine', 'Dine-in', col.NAVY], ['take', 'Takeaway', col.TQ], ['deliv', 'Delivery', '#7C93A6']].filter(([k]) => c[k] > 0);
    if (parts.length === 1) return `<p class="big">${parts[0][1]} 100%</p><p class="muted sm">${esc(D.T.label)}: all sales are event orders delivered to the venue.</p>`;
    const tot = D.todayInfo.sofar;
    return `<div class="donut-row">${ch.donut(parts.map(([k, l, color]) => ({ value: c[k], color, label: l })), { center: D.moneyShort(tot), sub: 'today' })}<ul class="leg">${parts.map(([k, l, color]) => `<li><i style="background:${color}"></i>${l}<b>${Math.round(c[k] * 100)}%</b><small>${esc(D.moneyShort(tot * c[k]))}</small></li>`).join('')}</ul></div>`;
  }

  function financeBlock(D) {
    const rows = D.expenses.map(e => `<tr><td>${esc(e.name)}</td><td>${pill(e.status === 'actual' ? 'Actual' : 'Estimate', e.status === 'actual' ? 'act' : 'est')}</td><td class="r">${esc(D.money(e.value))}</td></tr>`).join('');
    return `<table class="tbl fin"><tbody>
      <tr class="strong"><td>Revenue</td><td>${pill('Actual', 'act')}</td><td class="r">${esc(D.money(D.revenue30))}</td></tr>
      ${rows}
      <tr class="strong"><td>Total costs</td><td>${pill('Partly estimated', 'est')}</td><td class="r">${esc(D.money(D.expenseTotal))}</td></tr>
      <tr class="total"><td>Estimated profit</td><td>${pill('Estimate', 'est')}</td><td class="r">${esc(D.money(D.profitEst))}</td></tr>
    </tbody></table>
    <p class="fine">Estimated profit is not confirmed profit. Salaries and utilities are estimates until payroll and invoices are final; confirmed figures will come from your accounting system.</p>`;
  }

  function reportBlock(D) {
    const r = st.report;
    let rows, title, sum;
    if (r === 'daily') {
      const d = D.daily.slice(83, 89);
      title = 'Last 6 closed days';
      rows = d.map(x => [x.date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), D.money(x.revenue), num(x.orders), D.money(x.revenue / x.orders)]);
      const best = d.reduce((a, b) => b.revenue > a.revenue ? b : a);
      sum = 'Best day: ' + ABM.util.dayName(best.date) + ' with ' + D.money(best.revenue) + '. Yesterday closed at ' + D.money(D.todayInfo.yesterdayFull) + '.';
    } else if (r === 'weekly') {
      const w = []; for (let k = 0; k < 6; k++) { const s = D.daily.slice(90 - 7 * (k + 1) - 1, 90 - 7 * k - 1); w.push(s); }
      title = 'Last 6 weeks (rolling 7 days)';
      rows = w.map(s => { const rev = s.reduce((a, b) => a + b.revenue, 0), o = s.reduce((a, b) => a + b.orders, 0); return [date(s[0].date) + ' – ' + date(s[s.length - 1].date), D.money(rev), num(o), D.money(rev / o)]; });
      sum = 'The last 7 days are ' + pct(D.last7 / D.prev7 - 1) + ' compared with the 7 days before.';
    } else {
      const m = [D.daily.slice(60, 90), D.daily.slice(30, 60), D.daily.slice(0, 30)];
      title = 'Rolling 30-day periods';
      rows = m.map(s => { const rev = s.reduce((a, b) => a + b.revenue, 0), o = s.reduce((a, b) => a + b.orders, 0); return [date(s[0].date) + ' – ' + date(s[s.length - 1].date), D.money(rev), num(o), D.money(rev / o)]; });
      sum = 'Last 30 days: ' + D.money(D.last30) + ' (' + pct(D.last30 / D.prev30 - 1) + ' vs. the 30 days before). Estimated profit ' + D.money(D.profitEst) + '.';
    }
    return `${aiNote(esc(sum))}<div class="scroll"><table class="tbl"><thead><tr><th>${esc(title)}</th><th class="r">Revenue</th><th class="r">Orders</th><th class="r">Avg. order</th></tr></thead><tbody>${rows.map(x => `<tr>${x.map((c, i) => `<td class="${i ? 'r' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="row-btns"><button class="btn ghost sm" data-export>${ABM.icon('doc')} Export PDF</button><button class="btn link sm" data-ask="Generate a ${r} report">Ask ABM to explain this report</button></div>`;
  }
})();
