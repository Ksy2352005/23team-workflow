/* Mia Valentina – staff bookings page. Refreshes itself every 30 s. */
(function () {
  'use strict';
  var T = {
    hu: {
      sub: 'Foglalások · személyzet', loginTitle: 'Személyzeti belépés', user: 'Azonosító', pass: 'Jelszó', login: 'Belépés',
      badLogin: 'Hibás azonosító vagy jelszó.', tooMany: 'Túl sok próbálkozás. Próbáld újra egy óra múlva.', logout: 'Kilépés',
      all: 'Mind', restaurant: 'Étterem', bar: 'Bár', today: 'Ma', tomorrow: 'Holnap', week: 'Következő 7 nap', date: 'Dátum',
      search: 'Keresés: név, telefon, kód, asztal', bookings: 'Foglalás', guests: 'Vendég', updated: 'Frissítve', refresh: 'Frissítés',
      none: 'Erre az időszakra nincs foglalás.', table: 'Asztal', persons: 'fő', booked: 'Foglalva', code: 'Kód', web: 'online', staff: 'személyzet',
      test: 'TESZT', testBanner: 'TESZT ADATBÁZIS – a foglalások tesztadatok', offline: 'Nincs kapcsolat – újrapróbálom…', nw: 'ÚJ', of: 'ebből',
      prev: 'Előző nap', next: 'Következő nap', seatsOf: '{a} / {b} fő'
    },
    en: {
      sub: 'Bookings · staff', loginTitle: 'Staff login', user: 'Login ID', pass: 'Password', login: 'Log in',
      badLogin: 'Wrong login ID or password.', tooMany: 'Too many attempts. Try again in an hour.', logout: 'Log out',
      all: 'All', restaurant: 'Restaurant', bar: 'Bar', today: 'Today', tomorrow: 'Tomorrow', week: 'Next 7 days', date: 'Date',
      search: 'Search: name, phone, code, table', bookings: 'Bookings', guests: 'Guests', updated: 'Updated', refresh: 'Refresh',
      none: 'No bookings for this period.', table: 'Table', persons: 'guests', booked: 'Booked', code: 'Code', web: 'online', staff: 'staff',
      test: 'TEST', testBanner: 'TEST DATABASE – these bookings are test data', offline: 'No connection – retrying…', nw: 'NEW', of: 'of which',
      prev: 'Previous day', next: 'Next day', seatsOf: '{a} / {b} guests'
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

  // ---------- main ----------
  function shell() {
    app.innerHTML = '<div id="testbar"></div><header class="top"><div class="brand"><span class="script">Mia Valentina</span><span class="small">' + esc(t('sub')) + '</span></div>' +
      '<div class="tools"><span class="live" id="live"><i></i><span id="stamp"></span></span><button class="ghost" id="rf" type="button">' + esc(t('refresh')) + '</button>' + langSwitch() + '<button class="ghost" id="lo" type="button">' + esc(t('logout')) + '</button></div></header>' +
      '<section class="filters" aria-label="Filters"><div class="seg" role="group" aria-label="Venue">' +
      ['all', 'restaurant', 'bar'].map(function (v) { return '<button type="button" data-v="' + v + '" class="v-' + v + '" aria-pressed="' + (S.venue === v) + '">' + esc(t(v)) + '</button>'; }).join('') + '</div>' +
      '<div class="dates"><button type="button" class="ghost sq" id="pd" aria-label="' + esc(t('prev')) + '">‹</button><input type="date" class="input" id="dt" aria-label="' + esc(t('date')) + '"><button type="button" class="ghost sq" id="nd" aria-label="' + esc(t('next')) + '">›</button>' +
      '<div class="quick"><button type="button" class="chip" data-q="today">' + esc(t('today')) + '</button><button type="button" class="chip" data-q="tomorrow">' + esc(t('tomorrow')) + '</button><button type="button" class="chip" data-q="week">' + esc(t('week')) + '</button></div></div>' +
      '<input type="search" class="input search" id="q" placeholder="' + esc(t('search')) + '" value="' + esc(S.q) + '"></section>' +
      '<section class="stats" id="stats" aria-live="polite"></section><section id="list" class="list"></section>';
    bindLang();
    app.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { S.venue = b.dataset.v; try { localStorage.setItem('mv_bk_venue', S.venue); } catch (e) {} app.querySelectorAll('[data-v]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); load(); }); });
    $('#dt').addEventListener('change', function (e) { if (e.target.value) { S.from = S.to = e.target.value; S.mode = 'day'; load(); } });
    $('#pd').addEventListener('click', function () { S.from = S.to = addDays(S.from, -1); S.mode = 'day'; load(); });
    $('#nd').addEventListener('click', function () { S.from = S.to = addDays(S.mode === 'week' ? S.to : S.from, 1); S.mode = 'day'; load(); });
    app.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var td = S.today; if (b.dataset.q === 'today') { S.from = S.to = td; S.mode = 'day'; } else if (b.dataset.q === 'tomorrow') { S.from = S.to = addDays(td, 1); S.mode = 'day'; } else { S.from = td; S.to = addDays(td, 6); S.mode = 'week'; } load(); }); });
    var qt; $('#q').addEventListener('input', function (e) { clearTimeout(qt); qt = setTimeout(function () { S.q = e.target.value; load(); }, 250); });
    $('#rf').addEventListener('click', function () { load(); });
    $('#lo').addEventListener('click', function () { call('logout', null, {}).then(function () { location.reload(); }, function () { location.reload(); }); });
    load();
  }

  function load() {
    syncFilters();
    var want = [S.venue, S.from, S.to, S.q].join('|');
    return call('list', { venue: S.venue, from: S.from, to: S.to, q: S.q }).then(function (j) {
      if (want !== [S.venue, S.from, S.to, S.q].join('|')) return;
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

  function syncFilters() {
    var d = $('#dt'); if (d) d.value = S.from;
    app.querySelectorAll('[data-q]').forEach(function (b) {
      var on = (b.dataset.q === 'week' && S.mode === 'week') || (S.mode === 'day' && ((b.dataset.q === 'today' && S.from === S.today) || (b.dataset.q === 'tomorrow' && S.from === addDays(S.today || '', 1))));
      b.setAttribute('aria-pressed', String(!!on));
    });
  }

  function render() {
    var j = S.data, list = j.bookings;
    $('#testbar').innerHTML = j.test ? '<div class="testbar">' + esc(t('testBanner')) + '</div>' : '';
    $('#stamp').textContent = t('updated') + ' ' + j.now.slice(11, 16); $('#live').classList.remove('off');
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
    if (!list.length) { $('#list').innerHTML = '<p class="empty">' + esc(t('none')) + '</p>'; return; }
    var days = {}, order = [];
    list.forEach(function (b) { if (!days[b.date]) { days[b.date] = []; order.push(b.date); } days[b.date].push(b); });
    var now = Date.now();
    $('#list').innerHTML = order.map(function (d) {
      var ds = days[d], dg = ds.reduce(function (s, b) { return s + b.guests; }, 0);
      return '<section class="day"><h2>' + esc(fmtDay(d)) + (d === S.today ? ' <span class="tag">' + esc(t('today')) + '</span>' : '') + '<small>' + ds.length + ' ' + esc(t('bookings').toLowerCase()) + ' · ' + dg + ' ' + esc(t('persons')) + '</small></h2>' +
        '<ul class="rows">' + ds.map(function (b) {
          var isNew = S.fresh[b.id] && now - S.fresh[b.id] < 10 * 60 * 1000;
          return '<li class="row v-' + b.venue + (isNew ? ' new' : '') + '">' +
            '<div class="time"><b>' + esc(b.time) + '</b><span>– ' + esc(b.end) + '</span></div>' +
            '<div class="where"><span class="venue">' + esc(t(b.venue)) + '</span><span class="tbl">' + esc(t('table')) + ' <b>' + esc(b.table) + '</b></span></div>' +
            '<div class="party"><b>' + b.guests + '</b><span>' + esc(t('persons')) + '</span></div>' +
            '<div class="who"><b>' + esc(b.name) + '</b><a href="tel:' + esc(b.phone) + '">' + esc(b.phone) + '</a></div>' +
            '<div class="meta"><span>' + esc(t('code')) + ' <b>' + esc(b.code) + '</b></span><span>' + esc(t('booked')) + ' ' + esc(fmtStamp(b.created_at)) + ' · ' + esc(t(b.source === 'staff' ? 'staff' : 'web')) + '</span>' +
            (isNew ? '<span class="badge new">' + esc(t('nw')) + '</span>' : '') + (b.is_test ? '<span class="badge">' + esc(t('test')) + '</span>' : '') + '</div></li>';
        }).join('') + '</ul></section>';
    }).join('');
  }

  function start() {
    shell();
    clearInterval(S.timer);
    S.timer = setInterval(function () { if (!document.hidden) load(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && body.dataset.authed === '1') load(); });
  }

  // first load: today's date from the server
  var d0 = new Date(); S.today = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
  S.from = S.to = S.today;
  if (body.dataset.authed === '1') start(); else loginView();
})();
