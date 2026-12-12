/* ABM — application shell: routing, navigation, notifications, approvals. */
(function () {
  const { esc, $, $$, ago } = ABM.h;
  ABM.views = ABM.views || {};

  const NAV = [
    { id: 'general', label: 'General', full: 'General Management', icon: 'general' },
    { id: 'operations', label: 'Operations', full: 'Operations Management', icon: 'operations' },
    { id: 'chat', label: 'AI Chat', full: 'AI Chatbot', icon: 'chat', ai: true },
    { id: 'customers', label: 'Customers', full: 'Customer Management', icon: 'customers' },
    { id: 'staff', label: 'Staff', full: 'Staff Management', icon: 'staff' }
  ];
  ABM.NAV = NAV;

  ABM.setProfile = p => { ABM.state.profile = p; ABM.state.D = ABM.buildDemo(p); ABM.state.chat = null; ABM.state.sub = {}; ABM.store.save({ profile: p }); };

  /* ---------- approvals ---------- */
  ABM.decide = (id, ok) => {
    const D = ABM.state.D, a = D.approvals.find(x => x.id === id);
    if (!a || a.status !== 'pending') return;
    a.status = ok ? 'approved' : 'declined';
    a.decided = new Date();
    if (a.kind === 'po') {
      const po = D.pos.find(p => p.id === a.ref);
      if (po) po.status = ok ? 'Approved (not sent: demo)' : 'Declined';
    }
    if (a.kind === 'review' && ok) { const r = D.reviews.find(x => x.id === a.ref); if (r) { r.replied = true; r.replyApproved = true; } }
    if (a.kind === 'timeoff') { const t = D.timeoff.find(x => x.id === a.ref); if (t) t.status = ok ? 'Approved' : 'Declined'; }
    if (a.kind === 'inventory' && ok) D.lastCount.approvedBy = D.manager.name;
    ABM.emit('decided', a);
    ABM.toast(ok ? 'Approved: ' + a.title : 'Declined: ' + a.title, ok ? 'ok' : 'info');
    ABM.emit('change');
  };
  ABM.pending = () => ABM.state.D.approvals.filter(a => a.status === 'pending');

  ABM.approvalCard = (a, compact) => `<div class="appr ${a.status}" data-ap="${a.id}">
    <span class="appr-ic">${ABM.icon({ po: 'truck', inventory: 'box', review: 'star', timeoff: 'calendar', expense: 'wallet' }[a.kind] || 'check')}</span>
    <div class="appr-t"><b>${esc(a.title)}</b>${compact ? '' : `<p>${esc(a.detail)}</p>`}${a.value ? `<span class="appr-v">${esc(ABM.state.D.money(a.value))}</span>` : ''}</div>
    <div class="appr-a">${a.status === 'pending' ? `<button class="btn primary sm" data-approve="${a.id}">Approve</button><button class="btn ghost sm" data-decline="${a.id}">Decline</button>${a.link && compact ? `<button class="btn link sm" data-go="${a.link}">Details</button>` : ''}` : `<span class="pill ${a.status === 'approved' ? 'ok' : 'muted'}">${a.status === 'approved' ? 'Approved' : 'Declined'}</span>`}</div>
  </div>`;

  /* ---------- routing ---------- */
  const ENTRY = ['start', 'setup', 'preparing'];
  function route() {
    const h = location.hash.replace('#', '');
    const [dept, ...rest] = h.split('-');
    return { h, dept, sub: rest.join('-') };
  }

  ABM.go = h => { if (location.hash === '#' + h) ABM.render(); else location.hash = h; };

  ABM.render = () => {
    const app = $('#app');
    const { h, dept, sub } = route();
    if (h === 'reset') { ABM.store.clear(); ABM.state.profile = null; ABM.state.D = null; ABM.entry.resetDraft(); app.innerHTML = ''; location.replace('#start'); return; }
    const P = ABM.state.profile;
    document.body.classList.toggle('in-app', false);
    if (!P && !ENTRY.includes(h) && dept !== 'soon') { location.replace('#start'); return; }
    if (h === 'start' || h === '') { if (P && h === '') { location.replace('#general'); return; } app.innerHTML = ABM.entry.start(); ABM.entry.mountStart(app); return focusTop(); }
    if (dept === 'soon') { app.innerHTML = ABM.entry.soon(sub); ABM.entry.mountSoon(app); return focusTop(); }
    if (h === 'setup') { app.innerHTML = ABM.entry.setup(); ABM.entry.mountSetup(app); return focusTop(); }
    if (h === 'preparing') { if (!P) { location.replace('#setup'); return; } app.innerHTML = ABM.entry.preparing(); ABM.entry.mountPreparing(app); return; }

    const v = ABM.views[dept];
    if (!v) { location.replace('#general'); return; }
    document.body.classList.add('in-app');
    if (!$('.shell', app)) app.innerHTML = shell();
    const D = ABM.state.D;
    // nav state
    $$('[data-nav]').forEach(b => { const on = b.dataset.nav === dept; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    const n = NAV.find(x => x.id === dept);
    $('#top-title').textContent = n.full;
    updateBadges();
    const view = $('#view');
    view.className = 'view v-' + dept;
    const s = sub || ABM.state.sub[dept] || v.defaultSub || '';
    ABM.state.sub[dept] = s;
    view.innerHTML = v.render(D, s);
    if (v.mount) v.mount(view, D, s);
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    if (ABM.state.lastDept !== dept) { window.scrollTo(0, 0); $('.main')?.scrollTo?.(0, 0); }
    ABM.state.lastDept = dept;
    if (ABM.state.welcome && dept === 'general') { ABM.state.welcome = false; setTimeout(welcome, 350); }
  };
  function focusTop() { window.scrollTo(0, 0); }

  function shell() {
    const P = ABM.state.profile, D = ABM.state.D;
    const navBtn = (n, kind) => `<button class="nav-i ${n.ai ? 'ai' : ''}" data-nav="${n.id}" aria-label="${esc(n.full)}"><span class="nav-ic">${ABM.icon(n.icon)}</span><span class="nav-l" data-short="${esc(n.label)}">${esc(kind === 'side' ? n.full : n.label)}</span>${n.id === 'general' ? '<span class="nav-b" data-badge="appr" hidden></span>' : ''}</button>`;
    return `<div class="shell">
      <aside class="side">
        <a class="side-logo" href="#general" aria-label="ABM home"><img src="assets/abm-logo.png" alt="ABM"></a>
        <nav class="side-nav" aria-label="Main">${NAV.map(n => navBtn(n, 'side')).join('')}</nav>
        <div class="side-biz">
          <img src="assets/abm-icon.png" alt="" class="biz-ic">
          <div><b>${esc(P.businessName)}</b><span>${esc(D.T.label)} · ${esc(P.city)}</span></div>
        </div>
        <button class="btn ghost sm side-reset" data-reset>${ABM.icon('logout')} Restart demo</button>
      </aside>
      <div class="main">
        <header class="top">
          <img src="assets/abm-logo.png" alt="ABM" class="top-logo">
          <div class="top-t"><h1 id="top-title"></h1><span class="top-biz">${esc(P.businessName)}</span></div>
          <span class="demo-banner" title="Everything you see is sample data, not your real business">DEMO · sample data</span>
          <button class="btn ghost sm restart" data-reset title="Clear this demo and start again from industry selection">Start over</button>
          <button class="icon-btn bell" data-bell aria-label="Notifications">${ABM.icon('bell')}<span class="dot" data-badge="notif" hidden></span></button>
          <button class="icon-btn only-m" data-more aria-label="Menu">${ABM.icon('menu')}</button>
        </header>
        <main id="view" class="view" tabindex="-1"></main>
      </div>
      <nav class="bnav" aria-label="Main">${NAV.map(n => navBtn(n, 'bottom')).join('')}</nav>
    </div>`;
  }

  function updateBadges() {
    const D = ABM.state.D; if (!D) return;
    const p = ABM.pending().length, u = D.notifications.filter(n => !n.read).length;
    $$('[data-badge="appr"]').forEach(b => { b.hidden = !p; b.textContent = p; });
    $$('[data-badge="notif"]').forEach(b => { b.hidden = !u; });
  }
  ABM.updateBadges = updateBadges;

  /* ---------- notifications panel ---------- */
  function openNotifications() {
    const D = ABM.state.D;
    const html = `<p class="muted sm">ABM watches all four departments and tells you when something needs attention.</p>
      <ul class="notifs">${D.notifications.map(n => `<li class="${n.read ? '' : 'unread'} ${n.level}">
        <span class="n-ic">${ABM.icon(n.level === 'warn' ? 'alert' : 'spark')}</span>
        <div><b>${esc(n.title)}</b><p>${esc(n.text)}</p><span class="n-meta">${esc(ABM.NAV.find(x => x.id === n.dept).full)} · ${ago(n.time)}</span>
        <div class="n-act"><button class="btn ghost sm" data-go="${n.link}">Open</button>${n.ask ? `<button class="btn link sm" data-ask="${esc(n.ask)}">Ask ABM</button>` : ''}</div></div></li>`).join('')}</ul>`;
    D.notifications.forEach(n => n.read = true);
    updateBadges();
    ABM.sheet('Notifications', html);
  }

  function openMore() {
    const P = ABM.state.profile, D = ABM.state.D;
    ABM.sheet('Your demo', `<div class="biz-card"><img src="assets/abm-icon.png" alt="" class="biz-ic lg"><div><b>${esc(P.businessName)}</b><span>${esc(D.T.label)} · ${esc(P.city)}, ${esc(P.country)}</span><span>${esc(D.size.label)} employees · ${esc(P.fullName)}</span></div></div>
      <p class="muted">This is a demo environment with sample data. Nothing here is connected to a real POS, Google, Meta, supplier or payroll system.</p>
      <button class="btn ghost" data-reset>${ABM.icon('logout')} Restart demo with another business</button>`);
  }

  function welcome() {
    const P = ABM.state.profile;
    ABM.sheet('Welcome to ABM', `<div class="welcome"><div class="bubble ai">${ABM.icon('spark')}<p>Welcome${P.fullName ? ', ' + esc(P.fullName.split(' ')[0]) : ''}! I’ve prepared a demo environment for your business. You can explore your business performance, check inventory, review staff operations and ask me questions. What would you like to explore first?</p></div>
      <div class="welcome-opts">
        <button class="wopt" data-close data-go="general">${ABM.icon('general')}<span>Business performance</span></button>
        <button class="wopt" data-close data-go="operations-inventory">${ABM.icon('box')}<span>Check inventory</span></button>
        <button class="wopt" data-close data-go="staff-attendance">${ABM.icon('staff')}<span>Review staff operations</span></button>
        <button class="wopt ai" data-close data-go="chat">${ABM.icon('chat')}<span>Ask me a question</span></button>
      </div><p class="fine">Demo environment: every figure is sample data, not your real business.</p></div>`);
  }

  /* ---------- global events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-nav],[data-go],[data-goto],[data-ask],[data-approve],[data-decline],[data-bell],[data-more],[data-reset],[data-sub]');
    if (!t) return;
    if (t.dataset.nav) return ABM.go(t.dataset.nav === 'chat' ? 'chat' : t.dataset.nav + (ABM.state.sub[t.dataset.nav] ? '-' + ABM.state.sub[t.dataset.nav] : ''));
    if (t.dataset.go) { ABM.closeSheet(); return ABM.go(t.dataset.go); }
    if (t.dataset.goto) return ABM.go(t.dataset.goto);
    if (t.dataset.ask) { ABM.closeSheet(); ABM.state.pendingAsk = t.dataset.ask; return ABM.go('chat'); }
    if (t.dataset.approve) return ABM.decide(t.dataset.approve, true);
    if (t.dataset.decline) return ABM.decide(t.dataset.decline, false);
    if (t.hasAttribute('data-bell')) return openNotifications();
    if (t.hasAttribute('data-more')) return openMore();
    if (t.hasAttribute('data-reset')) { ABM.closeSheet(); ABM.store.clear(); ABM.state.profile = null; ABM.state.D = null; ABM.entry.resetDraft(); $('#app').innerHTML = ''; location.hash = 'start'; return; }
    if (t.dataset.sub && t.closest('#view')) { const { dept } = route(); return ABM.go(dept + '-' + t.dataset.sub); }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-go][role=button]')) { e.preventDefault(); e.target.click(); } });

  ABM.on('change', () => { updateBadges(); const { dept } = route(); if (dept === 'chat') ABM.views.chat.refreshCards?.(); else if (ABM.views[dept]) ABM.render(); });
  window.addEventListener('hashchange', ABM.render);

  /* ---------- boot ---------- */
  window.addEventListener('DOMContentLoaded', () => {
    const saved = ABM.store.load();
    if (saved.profile) { try { ABM.setProfile(saved.profile); } catch (e) { ABM.store.clear(); } }
    ABM.render();
    // one proactive nudge per session
    setTimeout(() => { const D = ABM.state.D; if (D && document.body.classList.contains('in-app')) ABM.toast('ABM noticed: ' + D.notifications[0].title, 'ai'); updateBadges(); }, 7000);
  });
})();
