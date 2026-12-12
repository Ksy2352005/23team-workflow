/* ABM — the central AI Chatbot.
   Version 1 simulates the assistant with a rule-based engine over the demo data, with
   conversational context (follow-ups like "what about yesterday?"). The engine's interface
   (ask(text) -> messages) is where a real AI service plugs in later. */
(function () {
  const { esc, $, $$, pct, num, time, date } = ABM.h;
  const q = (v, u) => ABM.util.q(v, u);

  function chatState() {
    const D = ABM.state.D;
    if (!ABM.state.chat) {
      ABM.state.chat = { msgs: [], ctx: {}, voiceN: 0 };
      ABM.state.chat.msgs.push({ role: 'ai', html: 'Welcome! I’ve prepared a demo environment for your business. You can explore your business performance, check inventory, review staff operations and ask me questions. What would you like to explore first?', chips: ['How much revenue did we make today?', 'Do we have enough ' + D.hero.name.toLowerCase() + ' for tomorrow?', 'Who is working today?', 'Which Instagram posts performed best this month?'] });
    }
    return ABM.state.chat;
  }

  ABM.views.chat = {
    render(D) {
      const C = chatState();
      return `<div class="chat">
        <header class="chat-h">
          <span class="ai-orb">${ABM.icon('spark')}</span>
          <div><h2>ABM Assistant</h2><p>Connected to <span class="conn"><i></i>General</span><span class="conn"><i></i>Operations</span><span class="conn"><i></i>Customers</span><span class="conn"><i></i>Staff</span></p></div>
          <button class="btn ghost sm" data-showappr>${ABM.icon('check')} Approvals <span class="badge" data-badge-chat>${ABM.pending().length}</span></button>
        </header>
        <div class="msgs" id="msgs" aria-live="polite">${C.msgs.map(msgHtml).join('')}</div>
        <div class="composer">
          <div class="rec" hidden><span class="rec-dot"></span><span class="rec-t">0:00</span><span class="wave">${Array.from({ length: 28 }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</span><button class="icon-btn" data-reccancel aria-label="Cancel recording">${ABM.icon('x')}</button><button class="send rec-stop" data-recstop aria-label="Stop and send voice note">${ABM.icon('send')}</button></div>
          <form class="cmp" autocomplete="off">
            <button type="button" class="icon-btn mic" data-mic aria-label="Record a voice note">${ABM.icon('mic')}</button>
            <textarea id="cmp-in" rows="1" placeholder="Ask anything about ${esc(D.profile.businessName)}…" aria-label="Message"></textarea>
            <button class="send" aria-label="Send">${ABM.icon('send')}</button>
          </form>
          <p class="fine c">Demo assistant with simulated answers from sample data. It never performs real external actions.</p>
        </div>
      </div>`;
    },
    mount(el, D) {
      const C = chatState();
      const box = $('#msgs', el), inp = $('#cmp-in', el), form = $('.cmp', el);
      scroll(box);
      form.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; grow(inp); send(t); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
      inp.addEventListener('input', () => grow(inp));
      el.addEventListener('click', e => { const c = e.target.closest('[data-chip]'); if (c) send(c.dataset.chip); });
      $('[data-showappr]', el).addEventListener('click', () => send('Show pending approvals'));
      // voice note (simulated)
      const rec = $('.rec', el); let timer, t0;
      $('[data-mic]', el).addEventListener('click', () => {
        rec.hidden = false; form.hidden = true; t0 = Date.now();
        timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('.rec-t', rec).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 250);
        $('[data-recstop]', rec).focus();
      });
      const stopRec = () => { clearInterval(timer); rec.hidden = true; form.hidden = false; };
      $('[data-reccancel]', el).addEventListener('click', () => { stopRec(); inp.focus(); });
      $('[data-recstop]', el).addEventListener('click', () => {
        const dur = Math.max(2, Math.round((Date.now() - t0) / 1000) + 2);
        stopRec();
        const samples = ['Do we have enough ' + D.hero.name.toLowerCase() + ' for tomorrow?', 'How much revenue did we make today?', 'Who is working today?', 'What are customers complaining about?', 'Which Instagram posts performed best this month?'];
        const text = samples[C.voiceN++ % samples.length];
        const m = { role: 'me', voice: dur, transcribing: true, html: '' };
        C.msgs.push(m); box.insertAdjacentHTML('beforeend', msgHtml(m)); scroll(box);
        setTimeout(() => { m.transcribing = false; m.html = esc(text); rerenderLast(box, C, true); respond(text, box); }, 1100);
      });
      if (ABM.state.pendingAsk) { const a = ABM.state.pendingAsk; ABM.state.pendingAsk = null; setTimeout(() => send(a), 250); }
      else if (matchMedia('(min-width: 900px)').matches) inp.focus();

      function send(text) {
        const m = { role: 'me', html: esc(text) };
        C.msgs.push(m); box.insertAdjacentHTML('beforeend', msgHtml(m)); scroll(box);
        respond(text, box);
      }
    },
    refreshCards() {
      const box = $('#msgs'); if (!box) return;
      $$('[data-ap]', box).forEach(n => { const a = ABM.state.D.approvals.find(x => x.id === n.dataset.ap); if (a) n.outerHTML = ABM.approvalCard(a); });
      const b = $('[data-badge-chat]'); if (b) b.textContent = ABM.pending().length;
    }
  };

  ABM.on('decided', a => {
    if (!ABM.state.chat || !document.querySelector('#msgs')) return;
    const D = ABM.state.D;
    const txt = a.status === 'approved'
      ? ({ po: 'Approved. In production, ' + (D.pos.find(p => p.id === a.ref)?.supplier || 'the supplier') + ' would now receive this order. In the demo, nothing is sent.', review: 'Approved. The reply would now be published on Google (not in the demo).', timeoff: 'Approved. The schedule is updated and the employee would be notified.', inventory: 'Approved. The counted quantities are now the official stock.', expense: 'Thanks, I’ve marked this expense as expected.' }[a.kind] || 'Approved.')
      : 'Declined. Nothing will happen with “' + a.title + '”.';
    const m = { role: 'ai', html: esc(txt) };
    ABM.state.chat.msgs.push(m);
    const box = $('#msgs'); box.insertAdjacentHTML('beforeend', msgHtml(m)); scroll(box);
  });

  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }
  function scroll(box) { requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; const last = box.lastElementChild; if (last && window.innerWidth < 900) last.scrollIntoView({ block: 'end' }); }); }
  function rerenderLast(box, C, isMe) { const nodes = $$('.msg.me', box); const n = nodes[nodes.length - 1]; const m = [...C.msgs].reverse().find(x => x.role === 'me'); if (n && m) n.outerHTML = msgHtml(m); }

  function msgHtml(m) {
    if (m.role === 'me') {
      if (m.voice) return `<div class="msg me"><div class="bubble voice"><span class="vplay">${ABM.icon('play')}</span><span class="vwave">${Array.from({ length: 22 }, (_, k) => `<i style="height:${6 + Math.abs(Math.sin(k * 1.7)) * 16}px"></i>`).join('')}</span><span class="vdur">0:${String(m.voice).padStart(2, '0')}</span>${m.transcribing ? '<span class="vtx muted">Transcribing…</span>' : `<span class="vtx">“${m.html}”</span><small class="vnote">Simulated transcription</small>`}</div></div>`;
      return `<div class="msg me"><div class="bubble">${m.html}</div></div>`;
    }
    const D = ABM.state.D;
    return `<div class="msg ai"><span class="ai-av">${ABM.icon('spark')}</span><div class="bubble">${m.html}${(m.cards || []).map(id => { const a = D.approvals.find(x => x.id === id); return a ? ABM.approvalCard(a) : ''; }).join('')}${m.block || ''}${m.chips ? `<div class="chips-row">${m.chips.map(c => `<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}</div></div>`;
  }

  function respond(text, box) {
    const C = ABM.state.chat;
    const typing = document.createElement('div');
    typing.className = 'msg ai typing'; typing.innerHTML = `<span class="ai-av">${ABM.icon('spark')}</span><div class="bubble"><i></i><i></i><i></i></div>`;
    box.appendChild(typing); scroll(box);
    const out = ABM.ai.ask(text, C.ctx);
    let delay = 650 + Math.min(900, text.length * 12);
    out.forEach((m, k) => {
      setTimeout(() => {
        if (k === 0) typing.remove();
        C.msgs.push(m);
        box.insertAdjacentHTML('beforeend', msgHtml(m));
        if (k < out.length - 1) box.appendChild(typing);
        scroll(box);
      }, delay + k * 900);
    });
  }

  /* =================== the simulated assistant =================== */
  ABM.ai = {};
  ABM.ai.ask = (raw, ctx) => {
    const D = ABM.state.D, t = raw.toLowerCase().replace(/[’']/g, "'").trim();
    const has = (...re) => re.some(r => r.test(t));
    const say = (html, extra = {}) => ({ role: 'ai', html, ...extra });

    let period = /yesterday/.test(t) ? 'yesterday' : /last week|previous week/.test(t) ? 'lastweek' : /this week|\bweek\b|weekly/.test(t) ? 'week' : /last month|previous month/.test(t) ? 'lastmonth' : /this month|\bmonth\b|monthly/.test(t) ? 'month' : /today|so far|tonight/.test(t) ? 'today' : null;
    let metric = has(/revenue|sales|turnover|made|make|earn|income|takings/) ? 'revenue' : has(/profit|margin/) ? 'profit' : has(/food cost|waste/) ? 'food' : has(/expense|costs?\b|spend|spending/) ? 'expenses' : null;
    if (has(/compare|compared|vs\.?|versus/) && period) { if (/month/.test(t)) period = 'month'; else if (/week/.test(t)) period = 'week'; }
    const followUp = !metric && period && /^(and |what about|how about|and what|compared|vs|what of|ok,? )|^(yesterday|last week|last month|this week|this month)\??$/.test(t);
    if (!metric && followUp && ctx.metric) metric = ctx.metric;

    // 0. navigation chips
    const nav = { 'open reviews': 'customers-reviews', 'open attendance': 'staff-attendance', 'open the floor plan': 'operations-reservations', 'open reports': 'general' };
    if (nav[t]) { setTimeout(() => ABM.go(nav[t]), 900); return [say('Opening it for you…')]; }

    // 1. confirm a pending suggestion
    if (ctx.pending && has(/^(yes|yeah|ok|okay|sure|do it|go ahead|please do|prepare|create|place|order it)|prepare (the |an |a )?order|place (the |an |a )?order|order it/)) {
      const p = ctx.pending; ctx.pending = null;
      const a = ABM.prepareOrder(D, p.item, p.qty);
      return [say('I’ve prepared the purchase order. Please review and approve it before submission.', { cards: [a.id], chips: ['Show pending approvals', 'Which other ingredients are running low?'] })];
    }

    // 2. stock of a specific ingredient
    const item = findItem(D, t) || (has(/\bit\b|that/) && /enough|stock|left|have/.test(t) && ctx.item ? D.inventory.find(i => i.id === ctx.item) : null);
    if (item && has(/enough|stock|left|have|how much|how many|run out|need|order/)) {
      ctx.item = item.id; ctx.metric = null;
      const short = item.stock < item.tomorrow;
      const out = [say(`You currently have <b>${esc(q(item.stock, item.unit))}</b> of ${esc(item.name.toLowerCase())}. Based on recent sales, tomorrow’s estimated requirement is <b>${esc(q(item.tomorrow, item.unit))}</b>.${short ? '' : ' That covers tomorrow, and you have about ' + item.days.toFixed(1) + ' days of stock at the current pace.'}`)];
      if (short || has(/order/)) {
        const need = short ? item.tomorrow - item.stock : item.daily;
        const qty = item.unit === 'pcs' ? Math.ceil(need) : Math.ceil(need * 10) / 10;
        ctx.pending = { item: item.id, qty };
        out.push(say(`I recommend preparing a purchase order for an additional <b>${esc(q(qty, item.unit))}</b> from ${esc(item.supplier.replace(/\.$/, ''))}.`, { chips: ['Prepare the order', 'Which other ingredients are running low?'] }));
        if (has(/order/) && !has(/enough|stock|left|how much/)) { ctx.pending = null; const a = ABM.prepareOrder(D, item.id, qty); out.push(say('I’ve prepared the purchase order. Please review and approve it before submission.', { cards: [a.id] })); }
      }
      return out;
    }

    // 3. approvals
    if (has(/approv|pending|waiting for me|to sign/)) {
      const p = ABM.pending();
      return [say(p.length ? `You have <b>${p.length}</b> item${p.length > 1 ? 's' : ''} waiting for your approval:` : 'Nothing is waiting for your approval right now.', { cards: p.map(a => a.id) })];
    }

    // 4. revenue / profit / expenses
    if (metric === 'revenue' && has(/why|drop|dip|down|lower|decrease|fell/)) {
      const d = D.daily[80];
      return [say(`The clearest dip was on <b>${ABM.util.dayName(d.date)}, ${date(d.date)}</b>: ${esc(D.money(d.revenue))}, about 22% under a normal ${ABM.util.dayName(d.date)}. Orders fell between 18:00 and 21:00, while lunch was normal. In the same week Instagram reach was also lower. If you know of something that evening (weather, an event nearby, a staff shortage), I can note it for future comparisons.`, { chips: ['Compare this week with last week', 'Why did engagement decrease last week?'] })];
    }
    if (metric === 'revenue' || (has(/compare/) && period && !has(/social|instagram|facebook|engagement|review|follower/))) {
      ctx.metric = 'revenue';
      const prevP = ctx.period; ctx.period = period || 'today';
      const ti = D.todayInfo;
      const P = ctx.period;
      if (P === 'today') return [say(`Your revenue today is <b>${esc(D.money(ti.sofar))}</b> so far (up to ${ABM.util.pad(D.asOfHour)}:00).`, { chips: ['What about yesterday?', 'And this week?', 'Which products sell best?'] })];
      if (P === 'yesterday') {
        const diff = ti.sofar / ti.yesterdaySameTime - 1;
        return [say(`Yesterday’s revenue was <b>${esc(D.money(ti.yesterdayFull))}</b>.${prevP === 'today' || !prevP ? ` At this time yesterday you had ${esc(D.money(ti.yesterdaySameTime))}, so today is approximately <b>${Math.abs(diff*100).toFixed(1)}%</b> ${diff >= 0 ? 'higher' : 'lower'}.` : ''}`, { chips: ['And last week?', 'Compare this month with last month'] })];
      }
      if (P === 'week') { const d = D.week.cur / D.week.prevSame - 1; return [say(`This week so far (${D.week.days} day${D.week.days > 1 ? 's' : ''}) you made <b>${esc(D.money(D.week.cur))}</b>. That is <b>${pct(d)}</b> compared with the same days last week (${esc(D.money(D.week.prevSame))}).`, { chips: ['What about last month?', 'Show me the weekly report'] })]; }
      if (P === 'lastweek') { const wd = (D.today.getDay() + 6) % 7; const s = D.daily.slice(82 - wd, 89 - wd), tot = s.reduce((a, b) => a + b.revenue, 0); const best = s.reduce((a, b) => b.revenue > a.revenue ? b : a); return [say(`Last week (${date(s[0].date)} – ${date(s[6].date)}) revenue was <b>${esc(D.money(tot))}</b>. The best day was ${ABM.util.dayName(best.date)} with ${esc(D.money(best.revenue))}.`, { chips: ['And this week?', 'Why did revenue drop?'] })]; }
      if (P === 'month') { const d = D.month.cur / D.month.prevSame - 1; return [say(`This month so far (${D.month.days} days) revenue is <b>${esc(D.money(D.month.cur))}</b>, <b>${pct(d)}</b> compared with the same ${D.month.days} days last month (${esc(D.money(D.month.prevSame))}).`, { chips: ['What about profit?', 'What are my biggest costs?'] })]; }
      if (P === 'lastmonth') { const m = new Date(D.today.getFullYear(), D.today.getMonth() - 1, 1); const s = D.daily.filter(x => x.date.getMonth() === m.getMonth() && x.date.getFullYear() === m.getFullYear()); const tot = s.reduce((a, b) => a + b.revenue, 0); return [say(`Last month (${m.toLocaleDateString('en-GB', { month: 'long' })}) revenue was <b>${esc(D.money(tot))}</b> over ${s.length} days, an average of ${esc(D.money(tot / s.length))} a day.`, { chips: ['And this month?', 'What about profit?'] })]; }
    }
    if (metric === 'profit') {
      ctx.metric = 'profit';
      return [say(`Estimated profit for the last 30 days is <b>${esc(D.money(D.profitEst))}</b> (${Math.round(D.profitEst / D.revenue30 * 100)}% of ${esc(D.money(D.revenue30))} revenue). <br><small class="muted">This is an estimate, not confirmed profit: salaries and utilities are still estimated until payroll and invoices are final.</small>`, { chips: ['What are my biggest costs?', 'What is our food cost?'] })];
    }
    if (metric === 'expenses') {
      ctx.metric = 'expenses';
      const e = [...D.expenses].sort((a, b) => b.value - a.value);
      return [say(`Costs for the last 30 days come to about <b>${esc(D.money(D.expenseTotal))}</b>. The biggest are:<ul>${e.slice(0, 4).map(x => `<li>${esc(x.name)}: ${esc(D.money(x.value))}${x.status === 'estimate' ? ' <small class="muted">(estimate)</small>' : ''}</li>`).join('')}</ul>There is also one unusual expense waiting for your confirmation (equipment repair).`, { chips: ['Show pending approvals', 'What about profit?'] })];
    }
    if (metric === 'food') {
      const w = D.foodWeeks[11]; const wv = D.waste.reduce((s, x) => s + x.value, 0);
      return [say(`Food cost this week is <b>${(w.actual * 100).toFixed(1)}%</b> of sales, against a theoretical ${(w.theoretical * 100).toFixed(1)}% from your recipes. Waste in the last 14 days was ${esc(D.money(wv))}, mostly “${esc(D.waste[0].reason.toLowerCase())}”. To reduce it: order smaller quantities more often for short-life items, and check portion sizes on your best sellers.`, { chips: ['Which ingredients are running low?', 'What are my biggest costs?'] })];
    }

    // 5. low stock in general
    if (has(/\blow\b|running out|run out|\bshort\b|reorder|\bstock\b|inventory|ingredient/)) {
      const w = D.inventory.filter(i => i.statusKey !== 'ok');
      ctx.metric = null;
      if (!w.length) return [say('All ingredients cover at least the next two days.')];
      ctx.pending = null;
      return [say(`${w.length} item${w.length > 1 ? 's are' : ' is'} running low:<ul>${w.map(i => `<li><b>${esc(i.name)}</b>: ${esc(q(i.stock, i.unit))} left, ${esc(q(i.tomorrow, i.unit))} needed tomorrow</li>`).join('')}</ul>Shall I prepare purchase orders for these?`, { chips: ['Prepare orders for all of them', 'Do we have enough ' + w[0].name.toLowerCase() + ' for tomorrow?'] })];
    }
    if (has(/prepare orders|order (all|everything)|orders for all/)) {
      const a = ABM.prepareOrder(D, null);
      const ids = ABM.pending().filter(x => x.kind === 'po').map(x => x.id);
      return [say('I’ve prepared the purchase orders, grouped by supplier. Please review and approve them before submission.', { cards: ids.length ? ids : [a.id] })];
    }

    // 6. customers
    if (has(/review|rating|google|complain|reputation|stars?\b/)) {
      const c = D.themes.complaints, p = D.themes.praise;
      return [say(`Your Google rating is <b>${D.reviewStats.rating.toFixed(1)} ★</b> from ${num(D.reviewStats.total)} reviews, with ${D.reviewStats.newMonth} new this month.<br>Several customers mentioned <b>${esc(c[0].label.toLowerCase())}</b> (${c[0].n} reviews), followed by ${esc(c[1].label.toLowerCase())} (${c[1].n}). The most praised: ${esc(p[0].label.toLowerCase())}.<br>I recommend adding staff for the busiest evenings and replying to the negative reviews. I’ve drafted one reply for your approval.`, { chips: ['Show pending approvals', 'Open reviews'] })];
    }
    if (has(/instagram|facebook|social|engagement|followers|reach|reel|post/)) {
      const fb = /facebook/.test(t), P = fb ? D.social.fb : D.social.ig, name = fb ? 'Facebook' : 'Instagram';
      if (has(/why|decrease|drop|down|lower|fell|less/)) return [say(`Engagement on ${name} fell last week mainly because <b>only 1 post was published</b>, against 3 the week before, and there was no reel. Reach dropped by about 40% on those days. Reels reach the most people for you, so one reel a week would likely bring reach back up.`, { chips: ['Which Instagram posts performed best this month?', 'How is our social media compared with last month?'] })];
      if (has(/best|top|perform|most/)) { const top = P.posts.filter(p => (D.today - p.date) / 864e5 < 30).sort((a, b) => b.er - a.er).slice(0, 3); return [say(`Your best ${name} posts this month:<ol>${top.map(p => `<li><b>${esc(p.title.replace(/^\w+: /, ''))}</b> (${esc(p.type.toLowerCase())}): reach ${num(p.reach)}, ${num(p.likes)} likes, ${(p.er * 100).toFixed(1)}% engagement</li>`).join('')}</ol>${top.some(p => p.type === 'Reel') ? 'Reels lead: they reach far beyond your followers.' : ''}`, { chips: ['Why did engagement decrease last week?', 'How is Facebook doing?'] })]; }
      const cur = P.series.slice(60), prev = P.series.slice(30, 60), s = (a, k) => a.reduce((x, y) => x + y[k], 0);
      return [say(`${name} in the last 30 days: <b>${num(P.followers)}</b> followers (+${num(P.growth)}), reach ${num(s(cur, 'reach'))} (${pct(s(cur, 'reach') / s(prev, 'reach') - 1)} vs. the 30 days before) and ${num(s(cur, 'interactions'))} interactions.`, { chips: ['Which posts performed best this month?', 'Why did engagement decrease last week?'] })];
    }

    // 7. staff
    if (has(/who('s| is)? (is )?work|staff|shift|absent|late|employee|team today|on duty|schedule/)) {
      const a = D.attendance, on = a.filter(x => x.status === 'Clocked in');
      return [say(`Today ${a.length} people are scheduled. <b>${on.length}</b> are clocked in now${on.filter(x => x.late).length ? ', ' + on.filter(x => x.late).map(x => esc(x.name) + ' arrived ' + x.late + ' minutes late').join(', ') : ''}.${D.absent ? ` <b>${esc(D.absent.name)}</b> (${esc(D.absent.title.toLowerCase())}) has not arrived for the ${ABM.util.pad(D.absent.shift.from)}:00 shift.` : ''}${a.filter(x => x.status === 'Not started').length ? ' ' + a.filter(x => x.status === 'Not started').length + ' more start later today.' : ''}`, { chips: ['What is our payroll this month?', 'Open attendance'] })];
    }
    if (has(/payroll|salar|wage|pay\b/)) {
      const tot = D.staff.reduce((s, x) => s + x.estGross, 0);
      return [say(`Estimated gross payroll for this month is <b>${esc(D.money(tot))}</b> for ${D.staff.length} employees, based on agreed rates and verified attendance. <br><small class="muted">Illustrative only: taxes and contributions must come from a compliant payroll system.</small>`)];
    }

    // 8. operations
    if (has(/reserv|booking|table|event/)) {
      if (D.T.events) { const n = D.reservations[0]; return [say(`You have <b>${D.reservations.length}</b> events in the next three weeks. The next is a <b>${esc(n.name.toLowerCase())}</b> for ${n.size} guests on ${date(n.time)} (${esc(n.menu)}).`)]; }
      const up = D.reservations.filter(r => r.status !== 'Seated');
      return [say(`There are <b>${D.reservations.length}</b> bookings today; ${up.length} still to arrive (${up.reduce((s, r) => s + r.size, 0)} ${D.T.guest}). ${D.tables.filter(x => x.status === 'free').length} tables are free right now.`, { chips: ['Open the floor plan'] })];
    }
    if (has(/\borders?\b/)) {
      const o = D.orders, open = o.filter(x => x.status !== 'Completed');
      return [say(`Today you have <b>${o.length}</b> orders so far: ${['dine', 'take', 'deliv'].filter(k => D.channels[k] > 0).map(k => o.filter(x => x.channel === k).length + ' ' + { dine: 'dine-in', take: 'takeaway', deliv: 'delivery' }[k]).join(', ')}. ${open.length} are still open.`)];
    }
    if (has(/best.?sell|top (product|item|dish|seller)|popular|sell(s|ing)? best/)) {
      const p = D.products.slice(0, 3);
      return [say(`Your best sellers over the last 30 days:<ol>${p.map(x => `<li><b>${esc(x.name)}</b>: ${num(x.units30)} sold, ${esc(D.money(x.rev30))}</li>`).join('')}</ol>`)];
    }
    if (has(/summary|brief|overview|how are we|how is (the )?business|how('s| is) it going|today'?s business/)) {
      const ti = D.todayInfo;
      return [say(`Here is today’s summary:<ul><li>Revenue ${esc(D.money(ti.sofar))} so far, ${pct(ti.sofar / ti.yesterdaySameTime - 1)} vs. yesterday at this time.</li><li>${D.orders.length} orders, ${D.orders.filter(o => o.status !== 'Completed').length} open.</li><li>${esc(D.hero.name)} is short for tomorrow.</li>${D.absent ? `<li>${esc(D.absent.name)} has not arrived.</li>` : ''}<li>${ABM.pending().length} approvals waiting.</li></ul>`, { chips: ['Do we have enough ' + D.hero.name.toLowerCase() + ' for tomorrow?', 'Show pending approvals'] })];
    }
    if (has(/report/)) {
      const per = /month/.test(t) ? 'monthly' : /week/.test(t) ? 'weekly' : 'daily';
      const val = per === 'monthly' ? D.last30 : per === 'weekly' ? D.last7 : D.todayInfo.yesterdayFull;
      const cmp = per === 'monthly' ? D.last30 / D.prev30 - 1 : per === 'weekly' ? D.last7 / D.prev7 - 1 : D.daily[88].revenue / D.daily[81].revenue - 1;
      return [say(`<b>${per[0].toUpperCase() + per.slice(1)} report</b>: revenue ${esc(D.money(val))} (${pct(cmp)} vs. the previous ${per === 'daily' ? 'same weekday' : 'period'}). Top seller: ${esc(D.products[0].name)}. Food cost ${(D.foodWeeks[11].actual * 100).toFixed(1)}%. Open issues: ${D.inventory.filter(i => i.statusKey !== 'ok').length} stock warnings, ${ABM.pending().length} approvals.`, { chips: ['Open reports'] })];
    }


    if (has(/^(hi|hello|hey|good (morning|afternoon|evening)|szia|hello there)/)) return [say(`Hello ${esc(D.profile.fullName.split(' ')[0])}! What would you like to know about ${esc(D.profile.businessName)}?`, { chips: ['Give me today’s business summary', 'Show pending approvals'] })];
    if (has(/thank|great|perfect|nice/)) return [say('You’re welcome. I’ll keep an eye on things and let you know if anything needs your attention.')];
    if (has(/what can you|help|how do (i|you)|capabilit/)) return [say('I can answer questions about your whole business and prepare actions for your approval. For example:', { chips: ['How much revenue did we make today?', 'Do we have enough ' + D.hero.name.toLowerCase() + ' for tomorrow?', 'What are customers complaining about?', 'Who is working today?', 'What is our food cost?', 'Show pending approvals'] })];

    return [say('In this demo I can answer questions about revenue, costs, inventory, orders, reservations, reviews, social media, staff and approvals. Try one of these:', { chips: ['Give me today’s business summary', 'Which ingredients are running low?', 'Summarise our reviews', 'Who is working today?'] })];
  };

  function findItem(D, t) {
    let best = null;
    D.inventory.forEach(i => {
      const words = i.name.toLowerCase().replace(/\(.*?\)/g, '').split(/[\s&/-]+/).filter(w => w.length > 3);
      const hit = words.some(w => t.includes(w) || t.includes(w.replace(/s$/, ''))) || t.includes(i.id);
      if (hit && (!best || i.statusKey !== 'ok')) best = i;
    });
    return best;
  }
})();
