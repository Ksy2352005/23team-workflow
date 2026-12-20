/* Mia Valentina – staff bookings page. Refreshes itself every 30 s. */
(function () {
  'use strict';
  var T = {
    hu: {
      sub: 'Foglalások · személyzet', loginTitle: 'Személyzeti belépés', user: 'Azonosító', pass: 'Jelszó', login: 'Belépés',
      badLogin: 'Hibás azonosító vagy jelszó.', tooMany: 'Túl sok próbálkozás. Próbáld újra egy óra múlva.', logout: 'Kilépés',
      all: 'Mind', restaurant: 'Étterem', bar: 'Bár', today: 'Ma', tomorrow: 'Holnap', week: 'Következő 7 nap', date: 'Dátum',
      search: 'Keresés: név, telefon, kód, asztal', bookings: 'Foglalás', guests: 'Vendég', updated: 'Frissítve', refresh: 'Frissítés', refreshing: 'Frissítés…', refreshed: 'Frissítve',
      none: 'Erre az időszakra nincs foglalás.', table: 'Asztal', persons: 'fő', booked: 'Foglalva', code: 'Kód', web: 'online', staff: 'személyzet',
      offline: 'Nincs kapcsolat – újrapróbálom…', nw: 'ÚJ', of: 'ebből',
      prev: 'Előző nap', next: 'Következő nap', seatsOf: '{a} / {b} fő',
      pgBookings: 'Foglalások', pgMatches: 'Meccsek', addMatch: '+ Új meccs', edit: 'Szerkesztés', hide: 'Elrejtés', show: 'Megjelenítés', del: 'Törlés',
      competition: 'Sorozat', home: 'Hazai', away: 'Vendég', time: 'Kezdés', duration: 'Hossz (perc)', save: 'Mentés', cancel: 'Mégse',
      hidden: 'rejtve', auto: 'automatikus', manual: 'kézi', locked: 'kézzel módosítva', noMatches: 'Nincs meccs a következő 45 napban.',
      lastImport: 'Utolsó automatikus frissítés: {at} · {a} új, {u} módosult, {r} törölve', noImport: 'Még nem volt automatikus frissítés.',
      matchesHelp: 'Ezek a meccsek jelennek meg a weboldalon (a rejtettek nem). Amit itt módosítasz, azt a havi automatikus frissítés nem írja felül.',
      ovTitle: 'Összesítés', ovSince: '{d} óta', ovTotal: 'Összes foglalás', ovPast: 'Lezajlott', ovUp: 'Közelgő', ovMonth: 'Ebben a hónapban', ovLast: 'előző hónap: {n}', ovSplit: 'Étterem / Bár', ovOnline: 'Online foglalás', ovCancelled: 'Lemondva', ovGuests: '{n} vendég', ovOf: 'az összesből',
      allUp: 'Minden közelgő', showCancelled: 'Lemondottak is', cancelBk: 'Lemondás', cancelledBadge: 'LEMONDVA', editTitle: 'Foglalás szerkesztése', timeLbl: 'Időpont', nameLbl: 'Név', phoneLbl: 'Telefon',
      cancelQ: 'Biztosan lemondod {n} foglalását ({d}, {t})?', stBooked: 'foglalt', stSize: 'kevés hely', noTable: 'Ebben az időben nincs szabad asztal ennyi főre.', noTimes: 'Erre a napra nincs foglalható időpont.',
      dayClosed: 'Ezen a napon zárva vagyunk.', dayWalkin: 'Ezen a napon csak érkezési sorrendben fogadunk vendéget (nincs foglalás).',
      e_table_taken: 'Ez az asztal ebben az időben foglalt.', e_time_unavailable: 'Ez az időpont nem foglalható.', e_bad_name: 'Adj meg egy nevet (2–80 karakter).', e_bad_phone: 'Érvénytelen telefonszám.',
      e_bad_guests: 'Érvénytelen létszám.', e_table_unsuitable: 'Ez az asztal nem megfelelő ennyi főre.', e_not_active: 'Ez a foglalás már nem érvényes.', e_already_booked: 'Ennek a vendégnek már van foglalása aznap.', e_generic: 'Hiba történt. Próbáld újra.',
      ruleTip: 'Legkésőbbi kezdés: {a}, nagyon fontos meccsnél {b}.', delQ: 'Biztosan törlöd ezt a meccset?', tooLate: 'Ez a kezdés {a} utáni – biztosan?'
    },
    en: {
      sub: 'Bookings · staff', loginTitle: 'Staff login', user: 'Login ID', pass: 'Password', login: 'Log in',
      badLogin: 'Wrong login ID or password.', tooMany: 'Too many attempts. Try again in an hour.', logout: 'Log out',
      all: 'All', restaurant: 'Restaurant', bar: 'Bar', today: 'Today', tomorrow: 'Tomorrow', week: 'Next 7 days', date: 'Date',
      search: 'Search: name, phone, code, table', bookings: 'Bookings', guests: 'Guests', updated: 'Updated', refresh: 'Refresh', refreshing: 'Refreshing…', refreshed: 'Updated',
      none: 'No bookings for this period.', table: 'Table', persons: 'guests', booked: 'Booked', code: 'Code', web: 'online', staff: 'staff',
      offline: 'No connection – retrying…', nw: 'NEW', of: 'of which',
      prev: 'Previous day', next: 'Next day', seatsOf: '{a} / {b} guests',
      pgBookings: 'Bookings', pgMatches: 'Matches', addMatch: '+ New match', edit: 'Edit', hide: 'Hide', show: 'Show', del: 'Delete',
      competition: 'Competition', home: 'Home', away: 'Away', time: 'Kick-off', duration: 'Length (min)', save: 'Save', cancel: 'Cancel',
      hidden: 'hidden', auto: 'automatic', manual: 'manual', locked: 'changed by staff', noMatches: 'No matches in the next 45 days.',
      lastImport: 'Last automatic update: {at} · {a} new, {u} changed, {r} removed', noImport: 'No automatic update yet.',
      matchesHelp: 'These matches are shown on the website (hidden ones are not). What you change here is never overwritten by the monthly automatic update.',
      ovTitle: 'Overview', ovSince: 'since {d}', ovTotal: 'Total bookings', ovPast: 'Completed', ovUp: 'Upcoming', ovMonth: 'This month', ovLast: 'last month: {n}', ovSplit: 'Restaurant / Bar', ovOnline: 'Booked online', ovCancelled: 'Cancelled', ovGuests: '{n} guests', ovOf: 'of all',
      allUp: 'All upcoming', showCancelled: 'Show cancelled', cancelBk: 'Cancel', cancelledBadge: 'CANCELLED', editTitle: 'Edit booking', timeLbl: 'Time', nameLbl: 'Name', phoneLbl: 'Phone',
      cancelQ: 'Cancel the booking of {n} ({d}, {t})?', stBooked: 'booked', stSize: 'too small', noTable: 'No free table for this party size at this time.', noTimes: 'No bookable times on this day.',
      dayClosed: 'We are closed on this day.', dayWalkin: 'Walk-ins only on this day (no bookings).',
      e_table_taken: 'This table is booked at that time.', e_time_unavailable: 'This time cannot be booked.', e_bad_name: 'Enter a name (2–80 characters).', e_bad_phone: 'Invalid phone number.',
      e_bad_guests: 'Invalid number of guests.', e_table_unsuitable: 'This table does not fit this party size.', e_not_active: 'This booking is no longer active.', e_already_booked: 'This guest already has a booking that day.', e_generic: 'Something went wrong. Please try again.',
      ruleTip: 'Latest kick-off: {a}, {b} for a very important match.', delQ: 'Delete this match?', tooLate: 'This kick-off is after {a} – are you sure?'
    }
  };
  var app = document.getElementById('app'), body = document.body, csrf = body.dataset.csrf;
  var S = { lang: 'hu', venue: 'all', from: null, to: null, mode: 'day', q: '', data: null, seen: null, fresh: {}, err: false, timer: null };
  try { var l = localStorage.getItem('mv_bk_lang'); if (l === 'en' || l === 'hu') S.lang = l; var v = localStorage.getItem('mv_bk_venue'); if (v) S.venue = v; } catch (e) {}

  function t(k, o) { var s = T[S.lang][k] || k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s) { return app.querySelector(s); }
  function addDays(d, n) { var p = d.split('-'), x = new Date(+p[0], +p[1] - 1, +p[2] + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function fmtDay(d) { var p = d.split('-'); return new Intl.DateTimeFormat(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(+p[0], +p[1] - 1, +p[2])); }
  function fmtStamp(s) { if (!s) return ''; var p = s.split(/[- :]/); return new Intl.DateTimeFormat(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(+p[0], +p[1] - 1, +p[2], +p[3], +p[4])); }

  function call(a, params, body) {
    var q = './?a=' + a;
    if (params) Object.keys(params).forEach(function (k) { if (params[k] !== null && params[k] !== '') q += '&' + k + '=' + encodeURIComponent(params[k]); });
    var o = { credentials: 'same-origin', cache: 'no-store' };
    if (body) o = { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf }, body: JSON.stringify(body) };
    return fetch(q, o).then(function (r) {
      return r.json().catch(function () { return { error: 'server' }; }).then(function (j) {
        if (!r.ok || j.error) { var e = new Error(j.error); e.code = j.error || 'server'; e.status = r.status; throw e; }
        return j;
      });
    });
  }

  // ---------- login ----------
  function loginView(msg) {
    app.innerHTML = '<main class="login"><div class="brand"><span class="script">Mia Valentina</span><span class="small">' + esc(t('sub')) + '</span></div>' +
      '<form class="card" id="lf" novalidate><h1>' + esc(t('loginTitle')) + '</h1>' +
      '<label for="u">' + esc(t('user')) + '</label><input id="u" class="input" autocomplete="username" autocapitalize="off" spellcheck="false" required>' +
      '<label for="p">' + esc(t('pass')) + '</label><input id="p" class="input" type="password" autocomplete="current-password" required>' +
      '<p class="err" role="alert">' + esc(msg || '') + '</p><button class="btn" type="submit">' + esc(t('login')) + '</button></form>' + langSwitch() + '</main>';
    bindLang();
    $('#u').focus();
    $('#lf').addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('#lf .btn'); b.disabled = true;
      call('login', null, { user: $('#u').value, password: $('#p').value }).then(function (j) { csrf = j.csrf; body.dataset.authed = '1'; start(); },
        function (er) { loginView(er.code === 'rate_limited' ? t('tooMany') : t('badLogin')); });
    });
  }

  function langSwitch() {
    return '<div class="lang" role="group" aria-label="Nyelv / Language"><button type="button" data-lang="hu" aria-pressed="' + (S.lang === 'hu') + '">HU</button><button type="button" data-lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button></div>';
  }
  function bindLang() {
    app.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { S.lang = b.dataset.lang; try { localStorage.setItem('mv_bk_lang', S.lang); } catch (e) {} if (body.dataset.authed === '1') shell(); else loginView(); }); });
  }

  // ---------- matches ----------
  function loadMatches() {
    return call('fx_list', { from: S.today }).then(function (j) { S.fx = j; renderMatches(); }, function (e) { if (e.status === 401) { body.dataset.authed = '0'; loginView(); } });
  }
  function renderMatches() {
    var j = S.fx, box = $('#matches'); if (!box) return;
    var li = j.lastImport, info = li ? t('lastImport', { at: fmtStamp(li.at), a: li.added, u: li.updated, r: li.removed }) : t('noImport');
    $('#stamp').textContent = t('updated') + ' ' + new Date().toTimeString().slice(0, 5);
    var days = {}, order = [];
    j.fixtures.forEach(function (f) { if (!days[f.date]) { days[f.date] = []; order.push(f.date); } days[f.date].push(f); });
    box.innerHTML = '<div class="mhead"><p class="help">' + esc(t('matchesHelp')) + '<br><small>' + esc(info) + ' · ' + esc(t('ruleTip', { a: j.rule.latest_kickoff, b: j.rule.latest_kickoff_important })) + '</small></p><button type="button" class="btn" id="addm">' + esc(t('addMatch')) + '</button></div>' +
      (order.length ? order.map(function (d) {
        return '<section class="day"><h2>' + esc(fmtDay(d)) + (d === S.today ? ' <span class="tag">' + esc(t('today')) + '</span>' : '') + '<small>' + days[d].length + '</small></h2><ul class="rows">' + days[d].map(function (f) {
          return '<li class="row match' + (f.hidden ? ' is-hidden' : '') + '"><div class="time"><b>' + esc(f.time) + '</b><span>' + f.duration + ' min</span></div>' +
            '<div class="where"><span class="venue">' + esc(f.competition) + '</span><span class="teams"><b>' + esc(f.home) + '</b> – <b>' + esc(f.away) + '</b></span></div>' +
            '<div class="meta"><span class="badge">' + esc(t(f.source === 'auto' ? 'auto' : 'manual')) + '</span>' + (f.locked && f.source === 'auto' ? '<span class="badge">' + esc(t('locked')) + '</span>' : '') + (f.hidden ? '<span class="badge no">' + esc(t('hidden')) + '</span>' : '') + '</div>' +
            '<div class="acts"><button type="button" class="ghost" data-edit="' + f.id + '">' + esc(t('edit')) + '</button><button type="button" class="ghost" data-hide="' + f.id + '" data-h="' + (f.hidden ? 0 : 1) + '">' + esc(t(f.hidden ? 'show' : 'hide')) + '</button><button type="button" class="ghost danger" data-del="' + f.id + '">' + esc(t('del')) + '</button></div></li>';
        }).join('') + '</ul></section>';
      }).join('') : '<p class="empty">' + esc(t('noMatches')) + '</p>') + '<dialog id="md"></dialog>';
    $('#addm').addEventListener('click', function () { editMatch(null); });
    box.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { editMatch(j.fixtures.filter(function (f) { return f.id === +b.dataset.edit; })[0]); }); });
    box.querySelectorAll('[data-hide]').forEach(function (b) { b.addEventListener('click', function () { call('fx_hide', null, { id: +b.dataset.hide, hidden: b.dataset.h === '1' }).then(loadMatches); }); });
    box.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { if (confirm(t('delQ'))) call('fx_delete', null, { id: +b.dataset.del }).then(loadMatches); }); });
  }
  function editMatch(f) {
    var d = $('#md'), comps = {};
    S.fx.fixtures.forEach(function (x) { comps[x.competition] = 1; });
    ['Champions League', 'Europa League', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga'].forEach(function (c) { comps[c] = 1; });
    f = f || { competition: '', home: '', away: '', date: S.today, time: '21:00', duration: 120 };
    d.innerHTML = '<form method="dialog" id="mf" class="card"><h1>' + esc(f.id ? t('edit') : t('addMatch').replace('+ ', '')) + '</h1>' +
      '<label for="mc">' + esc(t('competition')) + '</label><input id="mc" class="input" list="mcl" required maxlength="60" value="' + esc(f.competition) + '"><datalist id="mcl">' + Object.keys(comps).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
      '<label for="mh">' + esc(t('home')) + '</label><input id="mh" class="input" required maxlength="60" value="' + esc(f.home) + '">' +
      '<label for="ma">' + esc(t('away')) + '</label><input id="ma" class="input" required maxlength="60" value="' + esc(f.away) + '">' +
      '<div class="two"><div><label for="mdt">' + esc(t('date')) + '</label><input id="mdt" class="input" type="date" required value="' + esc(f.date) + '"></div><div><label for="mt">' + esc(t('time')) + '</label><input id="mt" class="input" type="time" required step="300" value="' + esc(f.time) + '"></div></div>' +
      '<label for="mdu">' + esc(t('duration')) + '</label><input id="mdu" class="input" type="number" min="30" max="300" step="5" value="' + f.duration + '">' +
      '<p class="err" id="me"></p><div class="two"><button type="button" class="ghost" id="mx">' + esc(t('cancel')) + '</button><button type="submit" class="btn">' + esc(t('save')) + '</button></div></form>';
    d.showModal();
    $('#mx').addEventListener('click', function () { d.close(); });
    $('#mf').addEventListener('submit', function (e) {
      e.preventDefault();
      var time = $('#mt').value;
      if (time > S.fx.rule.latest_kickoff_important && !confirm(t('tooLate', { a: S.fx.rule.latest_kickoff_important }))) return;
      var data = { id: f.id || 0, competition: $('#mc').value, home: $('#mh').value, away: $('#ma').value, date: $('#mdt').value, time: time, duration: +$('#mdu').value, hidden: f.hidden ? 1 : 0 };
      call('fx_save', null, data).then(function () { d.close(); loadMatches(); }, function (er) { $('#me').textContent = er.code; });
    });
  }

  // ---------- main ----------
  function shell() {
    app.innerHTML = '<header class="top"><div class="brand"><span class="script">Mia Valentina</span><span class="small">' + esc(t('sub')) + '</span></div>' +
      '<div class="tools"><span class="live" id="live"><i></i><span id="stamp"></span></span><button class="ghost" id="rf" type="button">' + esc(t('refresh')) + '</button>' + langSwitch() + '<button class="ghost" id="lo" type="button">' + esc(t('logout')) + '</button></div></header>' +
      '<nav class="pages" role="tablist"><button type="button" role="tab" data-page="bookings" aria-selected="' + (S.page !== 'matches') + '">' + esc(t('pgBookings')) + '</button><button type="button" role="tab" data-page="matches" aria-selected="' + (S.page === 'matches') + '">' + esc(t('pgMatches')) + '</button></nav>' +
      (S.page === 'matches' ? '<section id="matches"></section>' : '') +
      '<section class="overview" id="ov" aria-live="polite"></section>' +
      '<section class="filters" aria-label="Filters"><div class="seg" role="group" aria-label="Venue">' +
      ['all', 'restaurant', 'bar'].map(function (v) { return '<button type="button" data-v="' + v + '" class="v-' + v + '" aria-pressed="' + (S.venue === v) + '">' + esc(t(v)) + '</button>'; }).join('') + '</div>' +
      '<div class="dates"><button type="button" class="ghost sq" id="pd" aria-label="' + esc(t('prev')) + '">‹</button><input type="date" class="input" id="dt" aria-label="' + esc(t('date')) + '"><button type="button" class="ghost sq" id="nd" aria-label="' + esc(t('next')) + '">›</button>' +
      '<div class="quick"><button type="button" class="chip" data-q="today">' + esc(t('today')) + '</button><button type="button" class="chip" data-q="tomorrow">' + esc(t('tomorrow')) + '</button><button type="button" class="chip" data-q="week">' + esc(t('week')) + '</button><button type="button" class="chip" data-q="all">' + esc(t('allUp')) + '</button></div>' +
      '<label class="chk"><input type="checkbox" id="cx"' + (S.cancelled ? ' checked' : '') + '> ' + esc(t('showCancelled')) + '</label></div>' +
      '<input type="search" class="input search" id="q" placeholder="' + esc(t('search')) + '" value="' + esc(S.q) + '"></section>' +
      '<section class="stats" id="stats" aria-live="polite"></section><section id="list" class="list"></section>';
    bindLang();
    app.querySelectorAll('[data-page]').forEach(function (b) { b.addEventListener('click', function () { S.page = b.dataset.page; shell(); }); });
    if (S.page === 'matches') { app.querySelectorAll('.filters,.stats,#list,#ov').forEach(function (x) { x.remove(); }); $('#rf').addEventListener('click', manualRefresh); $('#lo').addEventListener('click', function () { call('logout', null, {}).then(function () { location.reload(); }); }); loadMatches(); return; }
    app.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { S.venue = b.dataset.v; try { localStorage.setItem('mv_bk_venue', S.venue); } catch (e) {} app.querySelectorAll('[data-v]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); load(); }); });
    $('#dt').addEventListener('change', function (e) { if (e.target.value) { S.from = S.to = e.target.value; S.mode = 'day'; load(); } });
    $('#pd').addEventListener('click', function () { S.from = S.to = addDays(S.from, -1); S.mode = 'day'; load(); });
    $('#nd').addEventListener('click', function () { S.from = S.to = addDays(S.mode === 'week' ? S.to : S.from, 1); S.mode = 'day'; load(); });
    app.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var td = S.today; if (b.dataset.q === 'today') { S.from = S.to = td; S.mode = 'day'; } else if (b.dataset.q === 'tomorrow') { S.from = S.to = addDays(td, 1); S.mode = 'day'; } else if (b.dataset.q === 'week') { S.from = td; S.to = addDays(td, 6); S.mode = 'week'; } else { S.from = td; S.to = addDays(td, 365); S.mode = 'all'; } load(); }); });
    $('#cx').addEventListener('change', function (e) { S.cancelled = e.target.checked; load(); });
    var qt; $('#q').addEventListener('input', function (e) { clearTimeout(qt); qt = setTimeout(function () { S.q = e.target.value; load(); }, 250); });
    $('#rf').addEventListener('click', manualRefresh);
    $('#lo').addEventListener('click', function () { call('logout', null, {}).then(function () { location.reload(); }, function () { location.reload(); }); });
    load();
  }

  // visible feedback for the Refresh button (the data reloads every 30 s anyway)
  function manualRefresh() {
    var b = $('#rf'); if (!b || b.disabled) return;
    b.disabled = true; b.classList.add('spin'); b.textContent = t('refreshing');
    var started = Date.now();
    var p = S.page === 'matches' ? loadMatches() : load();
    Promise.resolve(p).catch(function () {}).then(function () {
      setTimeout(function () {
        var x = $('#rf'); if (!x) return;
        x.classList.remove('spin'); x.textContent = '✓ ' + t('refreshed'); x.classList.add('ok');
        setTimeout(function () { var y = $('#rf'); if (y) { y.disabled = false; y.classList.remove('ok'); y.textContent = t('refresh'); } }, 1400);
      }, Math.max(0, 450 - (Date.now() - started)));
    });
  }

  function load() {
    syncFilters();
    var want = [S.venue, S.from, S.to, S.q, S.cancelled ? 1 : 0].join('|');
    loadOverview();
    return call('list', { venue: S.venue, from: S.from, to: S.to, q: S.q, cancelled: S.cancelled ? 1 : '' }).then(function (j) {
      if (want !== [S.venue, S.from, S.to, S.q, S.cancelled ? 1 : 0].join('|')) return;
      S.err = false; S.today = j.today;
      var ids = {};
      j.bookings.forEach(function (b) { ids[b.id] = 1; if (S.seen && S.seenKey === want && !S.seen[b.id]) S.fresh[b.id] = Date.now(); });
      S.seen = ids; S.seenKey = want; S.data = j;
      render();
    }, function (e) {
      if (e.status === 401) { body.dataset.authed = '0'; loginView(); return; }
      S.err = true; var st = $('#stamp'); if (st) { st.textContent = t('offline'); $('#live').classList.add('off'); }
    });
  }

  // all-time overview for the owner
  function loadOverview() {
    if (S.ovBusy) return; S.ovBusy = true;
    call('overview').then(function (o) { S.ovBusy = false; S.ov = o; renderOverview(); }, function () { S.ovBusy = false; });
  }
  function renderOverview() {
    var o = S.ov, box = $('#ov'); if (!o || !box) return;
    var tile = function (cls, big, label, sub) { return '<div class="ovt ' + cls + '"><b>' + big + '</b><span>' + esc(label) + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>'; };
    var pct = o.total.bookings ? Math.round(100 * o.online.bookings / o.total.bookings) : 0;
    box.innerHTML = '<h2>' + esc(t('ovTitle')) + (o.since ? ' <small>' + esc(t('ovSince', { d: (function (d) { var p = d.split('-'); return new Intl.DateTimeFormat(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(+p[0], +p[1] - 1, +p[2])); })(o.since) })) + '</small>' : '') + '</h2><div class="ovg">' +
      tile('main', o.total.bookings, t('ovTotal'), t('ovGuests', { n: o.total.guests })) +
      tile('', o.past.bookings, t('ovPast'), t('ovGuests', { n: o.past.guests })) +
      tile('', o.upcoming.bookings, t('ovUp'), t('ovGuests', { n: o.upcoming.guests })) +
      tile('', o.thisMonth.bookings, t('ovMonth'), t('ovLast', { n: o.lastMonth.bookings })) +
      tile('split', o.restaurant.bookings + ' <i>/</i> ' + o.bar.bookings, t('ovSplit'), t('ovGuests', { n: o.restaurant.guests }) + ' / ' + t('ovGuests', { n: o.bar.guests })) +
      tile('', pct + '%', t('ovOnline'), o.online.bookings + ' ' + t('ovOf')) +
      tile('muted', o.cancelled, t('ovCancelled'), '') + '</div>';
  }

  function syncFilters() {
    var d = $('#dt'); if (d) d.value = S.from;
    app.querySelectorAll('[data-q]').forEach(function (b) {
      var on = (b.dataset.q === 'week' && S.mode === 'week') || (b.dataset.q === 'all' && S.mode === 'all') || (S.mode === 'day' && ((b.dataset.q === 'today' && S.from === S.today) || (b.dataset.q === 'tomorrow' && S.from === addDays(S.today || '', 1))));
      b.setAttribute('aria-pressed', String(!!on));
    });
  }

  function render() {
    var j = S.data, all = j.bookings, list = all.filter(function (b) { return b.status === 'confirmed'; });
    $('#stamp').textContent = t('updated') + ' ' + j.now.slice(11, 19); $('#live').classList.remove('off');
    syncFilters();
    // stats
    var g = 0, per = { restaurant: { n: 0, g: 0 }, bar: { n: 0, g: 0 } };
    list.forEach(function (b) { g += b.guests; per[b.venue].n++; per[b.venue].g += b.guests; });
    var html = '<div class="stat"><b>' + list.length + '</b><span>' + esc(t('bookings')) + '</span></div><div class="stat"><b>' + g + '</b><span>' + esc(t('guests')) + '</span></div>';
    ['restaurant', 'bar'].forEach(function (v) {
      if (S.venue !== 'all' && S.venue !== v) return;
      html += '<div class="stat v-' + v + '"><b>' + per[v].n + '</b><span>' + esc(t(v)) + ' · ' + (S.mode === 'day' ? esc(t('seatsOf', { a: per[v].g, b: j.venues[v].seats })) : per[v].g + ' ' + esc(t('persons'))) + '</span></div>';
    });
    $('#stats').innerHTML = html;
    // list grouped by day
    list = all;
    if (!list.length) { $('#list').innerHTML = '<p class="empty">' + esc(t('none')) + '</p>'; return; }
    var days = {}, order = [];
    list.forEach(function (b) { if (!days[b.date]) { days[b.date] = []; order.push(b.date); } days[b.date].push(b); });
    var now = Date.now();
    $('#list').innerHTML = order.map(function (d) {
      var ds = days[d], live = ds.filter(function (b) { return b.status === 'confirmed'; }), dg = live.reduce(function (s, b) { return s + b.guests; }, 0);
      return '<section class="day"><h2>' + esc(fmtDay(d)) + (d === S.today ? ' <span class="tag">' + esc(t('today')) + '</span>' : '') + '<small>' + live.length + ' ' + esc(t('bookings').toLowerCase()) + ' · ' + dg + ' ' + esc(t('persons')) + '</small></h2>' +
        '<ul class="rows">' + ds.map(function (b) {
          var isNew = S.fresh[b.id] && now - S.fresh[b.id] < 10 * 60 * 1000;
          return '<li class="row v-' + b.venue + (isNew ? ' new' : '') + (b.status !== 'confirmed' ? ' is-cancelled' : '') + '">' +
            '<div class="time"><b>' + esc(b.time) + '</b><span>– ' + esc(b.end) + '</span></div>' +
            '<div class="where"><span class="venue">' + esc(t(b.venue)) + '</span><span class="tbl">' + esc(t('table')) + ' <b>' + esc(b.table) + '</b></span></div>' +
            '<div class="party"><b>' + b.guests + '</b><span>' + esc(t('persons')) + '</span></div>' +
            '<div class="who"><b>' + esc(b.name) + '</b><a href="tel:' + esc(b.phone) + '">' + esc(b.phone) + '</a></div>' +
            '<div class="meta"><span>' + esc(t('code')) + ' <b>' + esc(b.code) + '</b></span><span>' + esc(t('booked')) + ' ' + esc(fmtStamp(b.created_at)) + ' · ' + esc(t(b.source === 'staff' ? 'staff' : 'web')) + '</span>' +
            (isNew ? '<span class="badge new">' + esc(t('nw')) + '</span>' : '') + (b.status !== 'confirmed' ? '<span class="badge no">' + esc(t('cancelledBadge')) + '</span>' : '') + '</div>' + rowActions(b) + '</li>';
        }).join('') + '</ul></section>';
    }).join('');
    bindRowActions();
  }

  // ---------- owner/staff: edit or cancel a booking ----------
  function rowActions(b) {
    if (b.status !== 'confirmed') return '';
    return '<div class="acts"><button type="button" class="ghost sm" data-bedit="' + b.id + '">' + esc(t('edit')) + '</button><button type="button" class="ghost sm danger" data-bcancel="' + b.id + '">' + esc(t('cancelBk')) + '</button></div>';
  }
  function bindRowActions() {
    var byId = {}; S.data.bookings.forEach(function (b) { byId[b.id] = b; });
    app.querySelectorAll('[data-bcancel]').forEach(function (x) { x.addEventListener('click', function () {
      var b = byId[x.dataset.bcancel];
      if (!confirm(t('cancelQ', { n: b.name, d: fmtDay(b.date), t: b.time }))) return;
      x.disabled = true;
      call('cancel', null, { id: b.id }).then(load, function (e) { x.disabled = false; alert(errMsg(e)); });
    }); });
    app.querySelectorAll('[data-bedit]').forEach(function (x) { x.addEventListener('click', function () { editBooking(byId[x.dataset.bedit]); }); });
  }
  function errMsg(e) { var k = 'e_' + (e && e.code); return T[S.lang][k] ? t(k) : t('e_generic'); }
  function editBooking(b) {
    var d = document.getElementById('bd'); if (!d) { d = document.createElement('dialog'); d.id = 'bd'; document.body.appendChild(d); }
    var q = function (sel) { return d.querySelector(sel); };
    var max = (S.data.venues[b.venue] || {}).maxGuests || 12;
    d.innerHTML = '<form method="dialog" id="bf" class="card"><h1>' + esc(t('editTitle')) + ' · ' + esc(b.code) + '</h1><p class="sub">' + esc(t(b.venue)) + '</p>' +
      '<div class="two"><div><label for="bdt">' + esc(t('date')) + '</label><input id="bdt" class="input" type="date" required value="' + esc(b.date) + '"></div>' +
      '<div><label for="bg">' + esc(t('guests')) + '</label><input id="bg" class="input" type="number" min="1" max="' + max + '" required value="' + b.guests + '"></div></div>' +
      '<div class="two"><div><label for="btm">' + esc(t('timeLbl')) + '</label><select id="btm" class="input" required></select></div>' +
      '<div><label for="btb">' + esc(t('table')) + '</label><select id="btb" class="input" required></select></div></div>' +
      '<label for="bn">' + esc(t('nameLbl')) + '</label><input id="bn" class="input" required maxlength="80" value="' + esc(b.name) + '">' +
      '<label for="bp">' + esc(t('phoneLbl')) + '</label><input id="bp" class="input" type="tel" required maxlength="24" value="' + esc(b.phone) + '">' +
      '<p class="err" id="be" role="alert"></p><div class="two"><button type="button" class="ghost" id="bx">' + esc(t('cancel')) + '</button><button type="submit" class="btn" id="bs">' + esc(t('save')) + '</button></div></form>';
    d.showModal();
    var dt = q('#bdt'), g = q('#bg'), tm = q('#btm'), tb = q('#btb'), er = q('#be'), pending = null;
    function loadTables() {
      if (!tm.value) { tb.innerHTML = ''; return; }   // otherwise keep the current list until the new one arrives (an empty list would block Save)
      return pending = call('tables', { venue: b.venue, date: dt.value, time: tm.value, guests: g.value, id: b.id }).then(function (j) {
        var cur = tb.dataset.want || b.table;
        tb.innerHTML = j.tables.map(function (x) {
          var lbl = x.id + ' · ' + x.seats + ' ' + t('persons') + (x.state === 'booked' ? ' – ' + t('stBooked') : x.state === 'unsuitable' ? ' – ' + t('stSize') : '');
          return '<option value="' + esc(x.id) + '"' + (x.state !== 'available' ? ' disabled' : '') + (x.id === cur && x.state === 'available' ? ' selected' : '') + '>' + esc(lbl) + '</option>';
        }).join('');
        var sel = tb.selectedOptions[0];
        if (!sel || sel.disabled || sel.value !== cur) {   // wanted table not free / too small: smallest free table that fits
          var fit = j.tables.filter(function (x) { return x.state === 'available'; }).sort(function (a, c) { return a.seats - c.seats; })[0];
          if (fit) tb.value = fit.id; else er.textContent = t('noTable');
        }
      }, function (e) { er.textContent = errMsg(e); });
    }
    function loadTimes() {
      er.textContent = '';
      call('slots', { venue: b.venue, date: dt.value, id: b.id }).then(function (j) {
        if (!j.times.length) { tm.innerHTML = '<option value="">—</option>'; tb.innerHTML = ''; er.textContent = j.notice === 'closed' ? t('dayClosed') : j.notice === 'walkin' ? t('dayWalkin') : t('noTimes'); return; }
        var want = tm.value || b.time;
        tm.innerHTML = j.times.map(function (x) { return '<option' + (x === want ? ' selected' : '') + '>' + x + '</option>'; }).join('');
        loadTables();
      }, function (e) { er.textContent = errMsg(e); });
    }
    dt.addEventListener('change', loadTimes);
    tm.addEventListener('change', loadTables);
    g.addEventListener('change', function () { tb.dataset.want = tb.value; loadTables(); });
    tb.addEventListener('change', function () { tb.dataset.want = tb.value; });
    q('#bx').addEventListener('click', function () { d.close(); });
    q('#bf').addEventListener('submit', function (e) {
      e.preventDefault(); er.textContent = '';
      var s = q('#bs'); s.disabled = true;
      Promise.resolve(pending).then(function () { return call('modify', null, { id: b.id, date: dt.value, time: tm.value, guests: +g.value, table: tb.value, name: q('#bn').value, phone: q('#bp').value }); }).then(function () { d.close(); load(); }, function (x) { s.disabled = false; er.textContent = errMsg(x); });
    });
    loadTimes();
  }

  function start() {
    shell();
    clearInterval(S.timer);
    S.timer = setInterval(function () { if (!document.hidden && S.page !== 'matches') load(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && body.dataset.authed === '1') load(); });
  }

  // first load: today's date from the server
  var d0 = new Date(); S.today = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
  S.from = S.to = S.today;
  if (body.dataset.authed === '1') start(); else loginView();
})();
