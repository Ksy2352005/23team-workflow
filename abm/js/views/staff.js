/* ABM — Staff Management: employees, shifts, attendance, payroll, roles & permissions. */
(function () {
  const { esc, $, $$, num, time, date } = ABM.h;
  const { kpi, card, seg, pill, aiNote, tabs, demo } = ABM.ui;
  const pad = ABM.util.pad;
  const st = { search: '', week: 0 };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const ROLE = { owner: 'Owner', manager: 'Manager', inventory: 'Inventory employee', staff: 'Staff' };

  ABM.views.staff = {
    defaultSub: 'overview',
    render(D, sub) {
      const body = { overview, employees, shifts, attendance, payroll, roles }[sub] || overview;
      return `<div class="page-head"><div><h2>Staff</h2><p class="muted">${D.staff.length} employees · managed by ${esc(D.manager.name)}</p></div>${demo()}</div>
      ${tabs([['overview', 'Overview'], ['employees', 'Employees'], ['shifts', 'Shifts & Scheduling', D.timeoff.filter(t => t.status === 'Pending').length || ''], ['attendance', 'Attendance'], ['payroll', 'Salaries & Payroll'], ['roles', 'Roles & Permissions']], sub)}
      <div class="sub-body">${body(D)}</div>`;
    },
    mount(el, D) {
      const s = $('#emp-search', el);
      if (s) s.addEventListener('input', () => { st.search = s.value; const v = s.value.toLowerCase(); $$('tr[data-emp]', el).forEach(tr => tr.hidden = !tr.dataset.name.includes(v)); });
      $$('[data-emp]', el).forEach(b => b.addEventListener('click', () => openEmp(D, b.dataset.emp)));
      $$('[data-week]', el).forEach(b => b.addEventListener('click', () => { st.week = +b.dataset.week; ABM.render(); }));
      $$('[data-to]', el).forEach(b => b.addEventListener('click', () => { const t = D.timeoff.find(x => x.id === b.dataset.to); const ap = D.approvals.find(a => a.kind === 'timeoff' && a.ref === t.id && a.status === 'pending'); if (ap) ABM.decide(ap.id, b.dataset.ok === '1'); else { t.status = b.dataset.ok === '1' ? 'Approved' : 'Declined'; ABM.toast('Time off ' + t.status.toLowerCase()); ABM.render(); } }));
      $$('[data-clock]', el).forEach(b => b.addEventListener('click', () => clock(D, b.dataset.clock, b.dataset.kind)));
      $$('[data-editatt]', el).forEach(b => b.addEventListener('click', () => editAtt(D, b.dataset.editatt)));
      $('[data-newto]', el)?.addEventListener('click', () => newTimeoff(D));
    }
  };

  function overview(D) {
    const on = D.attendance.filter(a => a.status === 'Clocked in');
    const hoursWeek = D.staff.reduce((s, x) => s + D.shifts[x.id].filter(Boolean).reduce((a, sh) => a + ((sh.to - sh.from + 24) % 24 || 24), 0), 0);
    const payroll = D.staff.reduce((s, x) => s + x.estGross, 0);
    const depts = {}; D.staff.forEach(s => depts[s.dept] = (depts[s.dept] || 0) + 1);
    return `
    <div class="kpis k4">
      ${kpi('On shift now', num(on.length), null, { sub: 'of ' + D.attendance.length + ' scheduled today', link: 'staff-attendance' })}
      ${kpi('Absences today', num(D.attendance.filter(a => a.status === 'Absent').length), null, { cls: D.absent ? 'warn' : '', sub: D.absent ? D.absent.name : 'none', link: 'staff-attendance' })}
      ${kpi('Scheduled hours', num(hoursWeek), null, { sub: 'this week', link: 'staff-shifts' })}
      ${kpi('Payroll (month)', D.moneyShort(payroll), null, { tag: 'Estimate', tagCls: 'est', sub: 'gross, before taxes', link: 'staff-payroll' })}
    </div>
    <div class="grid g-2-1">
      ${card('Today', `<ul class="att-mini">${D.attendance.map(a => `<li><span class="av">${initials(a.name)}</span><div><b>${esc(a.name)}</b><small>${esc(a.title)} · ${pad(a.shift.from)}:00–${pad(a.shift.to)}:00</small></div>${attPill(a)}</li>`).join('')}</ul>`, { cls: 'span2' })}
      ${card('Team', ABM.chart.rows(Object.entries(depts).map(([label, value]) => ({ label, value }))) + `<h4>Pending requests</h4>${D.timeoff.filter(t => t.status === 'Pending').map(t => `<p class="sm">${esc(t.name)}: ${date(t.from)} – ${date(t.to)} <button class="btn link sm" data-go="staff-shifts">Review</button></p>`).join('') || '<p class="muted sm">None</p>'}`)}
    </div>
    ${D.absent ? aiNote('<b>' + esc(D.absent.name) + '</b> was due at ' + pad(D.absent.shift.from) + ':00 and has not been clocked in. ' + esc(firstFree(D)) + ' is off today and has covered this role before.', 'Who is working today?') : ''}`;
  }
  const firstFree = D => { const wd = (D.today.getDay() + 6) % 7; const f = D.staff.find(s => !D.shifts[s.id][wd] && s.title === D.absent.title) || D.staff.find(s => !D.shifts[s.id][wd]); return f ? f.name : 'Another colleague'; };
  const initials = n => esc(n.split(' ').map(x => x[0]).join('').slice(0, 2));
  const attPill = a => a.status === 'Clocked in' ? pill(a.late ? 'In · ' + a.late + ' min late' : 'In', a.late ? 'warn' : 'ok') : a.status === 'Clocked out' ? pill('Out', 'muted') : a.status === 'Absent' ? pill('Absent', 'bad') : pill('Not started', 'muted');

  function employees(D) {
    return card('', `<div class="filters"><label class="search">${ABM.icon('search')}<input id="emp-search" placeholder="Search employees" value="${esc(st.search)}" aria-label="Search employees"></label></div>
    <div class="scroll"><table class="tbl click stack"><thead><tr><th>Name</th><th>Position</th><th>Department</th><th class="r">Agreed pay</th><th class="r">Contract hours</th><th>Access</th></tr></thead><tbody>
    ${D.staff.map(s => `<tr data-emp="${s.id}" data-name="${esc(s.name.toLowerCase())}" tabindex="0" ${st.search && !s.name.toLowerCase().includes(st.search.toLowerCase()) ? 'hidden' : ''}><td><span class="who"><span class="av">${initials(s.name)}</span><b>${esc(s.name)}</b></span></td><td>${esc(s.title)}</td><td>${esc(s.dept)}</td><td class="r">${esc(D.money(s.rate))}${s.pay === 'hourly' ? '/h' : '/mo'}</td><td class="r">${s.hours} h/wk</td><td>${pill(ROLE[s.role], s.role === 'manager' ? 'navy' : s.role === 'inventory' ? 'tq' : 'muted')}</td></tr>`).join('')}
    </tbody></table></div>`);
  }
  function openEmp(D, id) {
    const s = D.staff.find(x => x.id === id);
    const sh = D.shifts[s.id];
    ABM.sheet(s.name, `<div class="emp-h"><span class="av lg">${initials(s.name)}</span><div><b>${esc(s.title)}</b><span>${esc(s.dept)} · ${pill(ROLE[s.role], s.role === 'manager' ? 'navy' : s.role === 'inventory' ? 'tq' : 'muted')}</span></div></div>
      <dl class="dl2"><dt>Agreed pay</dt><dd>${esc(D.money(s.rate))}${s.pay === 'hourly' ? ' per hour' : ' per month'}</dd><dt>Contract</dt><dd>${s.contract}, ${s.hours} h/week</dd><dt>Started</dt><dd>${s.start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</dd><dt>Phone</dt><dd>${esc(s.phone)}</dd><dt>Verified hours (month)</dt><dd>${s.verifiedHours} h</dd></dl>
      <h4>This week</h4><div class="wk-mini">${DAYS.map((d, k) => `<span class="${sh[k] ? 'on' : ''}"><b>${d}</b>${sh[k] ? pad(sh[k].from) + '–' + pad(sh[k].to) : 'Off'}</span>`).join('')}</div>`);
  }

  function shifts(D) {
    const mon = new Date(D.monday.getTime() + st.week * 7 * 86400000);
    const wd = (D.today.getDay() + 6) % 7;
    const depts = [...new Set(D.staff.map(s => s.dept))];
    const toOf = (s, k) => { const day = new Date(mon.getTime() + k * 86400000); return D.timeoff.find(t => t.staff === s.id && t.status === 'Approved' && day >= new Date(t.from.toDateString()) && day <= t.to); };
    return `
    <div class="filters spread"><div class="seg"><button data-week="${st.week - 1}" aria-label="Previous week">${ABM.icon('back')}</button><button class="on" disabled>Week of ${date(mon)}</button><button data-week="${st.week + 1}" aria-label="Next week">${ABM.icon('arrow')}</button></div><button class="btn ghost sm" data-newto>${ABM.icon('plus')} Time-off request (as employee)</button></div>
    ${card('', `<div class="scroll"><table class="sched"><thead><tr><th>Employee</th>${DAYS.map((d, k) => `<th class="${st.week === 0 && k === wd ? 'today' : ''}">${d}<small>${new Date(mon.getTime() + k * 86400000).getDate()}</small></th>`).join('')}</tr></thead><tbody>
      ${depts.map(dp => `<tr class="grp"><td colspan="8">${esc(dp)}</td></tr>` + D.staff.filter(s => s.dept === dp).map(s => `<tr><td><b>${esc(s.name)}</b><small>${esc(s.title)}</small></td>${D.shifts[s.id].map((sh, k) => { const to = toOf(s, k); return `<td class="${st.week === 0 && k === wd ? 'today' : ''}">${to ? '<span class="shift off">Time off</span>' : sh ? `<span class="shift d${depts.indexOf(dp) % 4}">${pad(sh.from)}–${pad(sh.to)}</span>` : ''}</td>`; }).join('')}</tr>`).join('')).join('')}
    </tbody></table></div>`)}
    ${card('Time-off requests', `<ul class="to-list">${D.timeoff.map(t => `<li><div><b>${esc(t.name)}</b><small>${date(t.from)} – ${date(t.to)} · ${esc(t.reason)}</small></div>${t.status === 'Pending' ? `<span class="row-btns"><button class="btn primary sm" data-to="${t.id}" data-ok="1">Approve</button><button class="btn ghost sm" data-to="${t.id}" data-ok="0">Decline</button></span>` : pill(t.status, t.status === 'Approved' ? 'ok' : 'muted')}</li>`).join('')}</ul><p class="fine">Employees submit requests; managers approve or decline them.</p>`, { icon: 'calendar' })}`;
  }
  function newTimeoff(D) {
    const staff = D.staff.filter(s => s.role !== 'manager');
    ABM.sheet('Request time off', `<form class="form" id="tof"><label>Employee<select id="t-emp">${staff.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><label>From<input id="t-from" type="date" required></label><label>To<input id="t-to" type="date" required></label><label>Reason<input id="t-r" placeholder="e.g. Family event"></label><p class="err" hidden>Choose valid dates (the end cannot be before the start).</p><button class="btn primary">Submit request</button></form>`, {
      onMount: b => $('#tof', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = $('#t-from', b).value, t = $('#t-to', b).value;
        if (!f || !t || t < f) { $('.err', b).hidden = false; return; }
        const s = D.staff.find(x => x.id === $('#t-emp', b).value);
        const [fy, fm, fd] = f.split('-').map(Number), [ty, tm, td] = t.split('-').map(Number);
        const req = { id: 'to' + Date.now(), staff: s.id, name: s.name, from: new Date(fy, fm - 1, fd), to: new Date(ty, tm - 1, td), reason: $('#t-r', b).value || 'Personal', status: 'Pending' };
        D.timeoff.unshift(req);
        D.addApproval({ kind: 'timeoff', dept: 'staff', ref: req.id, title: 'Time off: ' + s.name, detail: date(req.from) + ' – ' + date(req.to) + ' · ' + req.reason, link: 'staff-shifts' });
        ABM.closeSheet(); ABM.toast('Request sent to the manager'); ABM.emit('change');
      })
    });
  }

  function attendance(D) {
    return `
    <div class="notice">${ABM.icon('lock')}<p><b>Managers control attendance.</b> ${esc(D.manager.name)} records and verifies clock-in and clock-out. Employees cannot edit their own records. Every change is logged for the owner.</p></div>
    ${card('Today · recording as ' + D.manager.name + ' (manager)', `<div class="scroll"><table class="tbl stack"><thead><tr><th>Employee</th><th>Shift</th><th>Clock-in</th><th>Clock-out</th><th>Status</th><th>Recorded by</th><th></th></tr></thead><tbody>
      ${D.attendance.map(a => `<tr><td><b>${esc(a.name)}</b><small>${esc(a.title)}</small></td><td>${pad(a.shift.from)}:00–${pad(a.shift.to)}:00</td><td>${a.in ? time(a.in) : '—'}</td><td>${a.out ? time(a.out) : '—'}</td><td>${attPill(a)}</td><td>${a.recordedBy ? esc(a.recordedBy) + '<small>' + time(a.recordedAt) + '</small>' : '—'}</td><td class="r nowrap">${a.status === 'Clocked in' ? `<button class="btn ghost sm" data-clock="${a.id}" data-kind="out">Clock out</button>` : a.status !== 'Clocked out' ? `<button class="btn primary sm" data-clock="${a.id}" data-kind="in">Clock in</button>` : ''}${a.in ? ` <button class="icon-btn sm" data-editatt="${a.id}" aria-label="Edit record">${ABM.icon('edit')}</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div>`)}
    ${card('Audit log', `<div class="scroll"><table class="tbl stack"><thead><tr><th>When</th><th>Changed by</th><th>Employee</th><th>Field</th><th>Original</th><th>New</th><th>Reason</th></tr></thead><tbody>
      ${D.audit.map(x => `<tr><td>${date(x.at)} ${time(x.at)}</td><td>${esc(x.who)}</td><td>${esc(x.emp)}</td><td>${esc(x.field)}</td><td>${esc(x.from)}</td><td><b>${esc(x.to)}</b></td><td>${esc(x.reason)}</td></tr>`).join('')}
    </tbody></table></div>`, { icon: 'shield' })}`;
  }
  function clock(D, id, kind) {
    const a = D.attendance.find(x => x.id === id), now = new Date();
    if (kind === 'in') { a.in = now; a.status = 'Clocked in'; a.late = Math.max(0, Math.round((now - new Date(D.today.getTime() + a.shift.from * 3600000)) / 60000)); if (a.late > 600) a.late = 0; }
    else { a.out = now; a.status = 'Clocked out'; }
    a.recordedBy = D.manager.name; a.recordedAt = now;
    if (D.absent && D.absent.id === id) D.absent = null;
    D.audit.unshift({ at: now, who: D.manager.name, emp: a.name, field: kind === 'in' ? 'Clock-in' : 'Clock-out', from: '—', to: time(now), reason: 'Recorded by manager' });
    ABM.toast(a.name + (kind === 'in' ? ' clocked in' : ' clocked out') + ' · logged');
    ABM.render();
  }
  function editAtt(D, id) {
    const a = D.attendance.find(x => x.id === id);
    ABM.sheet('Edit attendance · ' + a.name, `<form class="form" id="ea"><label>Field<select id="e-f"><option value="in">Clock-in</option>${a.out ? '<option value="out">Clock-out</option>' : ''}</select></label><label>Correct time<input id="e-t" type="time" value="${time(a.in)}" required></label><label>Reason (required)<input id="e-r" placeholder="e.g. Arrived earlier for a delivery" required></label><p class="err" hidden>A reason is required for every edit.</p><button class="btn primary">Save and log change</button></form><p class="fine">The original value, the new value, who changed it and when are kept in the audit log.</p>`, {
      onMount: b => {
        $('#e-f', b).addEventListener('change', () => { $('#e-t', b).value = time($('#e-f', b).value === 'in' ? a.in : a.out); });
        $('#ea', b).addEventListener('submit', e => {
          e.preventDefault();
          const f = $('#e-f', b).value, t = $('#e-t', b).value, r = $('#e-r', b).value.trim();
          if (!r || !t) { $('.err', b).hidden = false; return; }
          const [hh, mm] = t.split(':').map(Number), d = new Date(D.today); d.setHours(hh, mm, 0, 0);
          const old = f === 'in' ? a.in : a.out;
          if (f === 'in') a.in = d; else a.out = d;
          D.audit.unshift({ at: new Date(), who: D.manager.name, emp: a.name, field: f === 'in' ? 'Clock-in' : 'Clock-out', from: time(old), to: t, reason: r });
          ABM.closeSheet(); ABM.toast('Change saved and logged'); ABM.render();
        });
      }
    });
  }

  function payroll(D) {
    const tot = D.staff.reduce((s, x) => s + x.estGross, 0), toDate = D.staff.reduce((s, x) => s + x.estToDate, 0);
    return `
    <div class="kpis k3">${kpi('Estimated gross payroll (month)', D.moneyShort(tot), null, { tag: 'Estimate', tagCls: 'est' })}${kpi('Earned to date', D.moneyShort(toDate), null, { sub: 'from verified attendance', tag: 'Estimate', tagCls: 'est' })}${kpi('Verified hours', num(D.staff.reduce((s, x) => s + x.verifiedHours, 0)), null, { sub: 'this month, hourly staff' })}</div>
    ${card('Salary summary', `<div class="scroll"><table class="tbl stack"><thead><tr><th>Employee</th><th>Pay type</th><th class="r">Agreed rate</th><th class="r">Verified hours</th><th class="r">Earned to date</th><th class="r">Month estimate</th></tr></thead><tbody>
      ${D.staff.map(s => `<tr><td><b>${esc(s.name)}</b><small>${esc(s.title)}</small></td><td>${s.pay === 'hourly' ? 'Hourly' : 'Monthly'}</td><td class="r">${esc(D.money(s.rate))}</td><td class="r">${s.verifiedHours}</td><td class="r">${esc(D.money(s.estToDate))}</td><td class="r">${esc(D.money(s.estGross))}</td></tr>`).join('')}
      <tr class="total"><td>Total</td><td></td><td></td><td></td><td class="r">${esc(D.money(toDate))}</td><td class="r">${esc(D.money(tot))}</td></tr>
    </tbody></table></div>`)}
    <div class="notice">${ABM.icon('info')}<p>Illustrative figures: agreed rates × verified attendance. Taxes, contributions and net pay are not calculated here. Real Hungarian payroll will come from a compliant payroll or accounting system.</p></div>`;
  }

  function roles(D) {
    const perms = [
      ['Financial information', 'full', 'limited', 'none', 'none'],
      ['All departments', 'full', 'full', 'limited', 'limited'],
      ['Approvals', 'full', 'limited', 'none', 'none'],
      ['Reports & audit trails', 'full', 'limited', 'none', 'none'],
      ['Employee permissions', 'full', 'none', 'none', 'none'],
      ['Scheduling', 'full', 'full', 'view', 'view'],
      ['Attendance recording', 'full', 'full', 'none', 'none'],
      ['Payroll', 'full', 'limited', 'none', 'none'],
      ['Inventory discrepancy review', 'full', 'full', 'none', 'none'],
      ['Weekly physical count', 'full', 'full', 'full', 'none'],
      ['Waste & delivery recording', 'full', 'full', 'full', 'none'],
      ['POS functions', 'full', 'full', 'limited', 'limited'],
      ['Notifications', 'full', 'full', 'view', 'view']
    ];
    const lab = { full: ['Full', 'ok'], limited: ['Limited', 'warn'], view: ['View', 'tq'], none: ['—', 'none'] };
    const who = r => r === 'owner' ? [D.owner.name] : D.staff.filter(s => s.role === r).map(s => s.name);
    const cards = [['owner', 'Full access to everything: finances, all departments, permissions, approvals, reports and audit trails.'], ['manager', 'Daily operations, scheduling, attendance recording, inventory discrepancy reviews. Financial access depends on permissions.'], ['inventory', 'One designated person: weekly physical counts, waste and damaged goods, deliveries, discrepancies.'], ['staff', 'Schedules, relevant notifications and authorised POS functions. No payroll, no attendance editing, no broad inventory management.']];
    return `
    <div class="role-grid">${cards.map(([r, t]) => { const w = who(r); return `<div class="role r-${r}"><h4>${ROLE[r]}</h4><p>${esc(t)}</p><span class="role-who">${w.length > 3 ? esc(w.slice(0, 2).join(', ')) + ' +' + (w.length - 2) : esc(w.join(', '))}</span></div>`; }).join('')}</div>
    ${card('Permissions', `<div class="scroll"><table class="tbl perm"><thead><tr><th>Permission</th><th>Owner</th><th>Manager</th><th>Inventory employee</th><th>Other staff</th></tr></thead><tbody>${perms.map(p => `<tr><td>${esc(p[0])}</td>${p.slice(1).map(v => `<td><span class="perm-${lab[v][1]}">${v === 'full' ? ABM.icon('check') : ''}${lab[v][0]}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">Illustrative permissions screen. Real accounts and logins come in a later phase.</p>`, { icon: 'shield' })}`;
  }
})();
