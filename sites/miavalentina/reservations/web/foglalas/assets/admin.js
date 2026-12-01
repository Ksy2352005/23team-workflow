/* Mia Valentina – staff test page (Phase 1). Hungarian UI. */
(function () {
  'use strict';
  var app = document.getElementById('app'), body = document.body;
  var csrf = body.dataset.csrf, cfg = null, plan = null;
  var S = { venue: 'restaurant', date: null, time: null, all: false, list: [] };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || app).querySelector(s); }
  var ERR = { table_taken: 'Ez az asztal ebben az időszakban már foglalt.', time_unavailable: 'Ez az időpont nem foglalható (nyitvatartás).', table_unsuitable: 'Az asztal nem megfelelő ennyi főre.',
    bad_name: 'Hibás név.', bad_phone: 'Hibás telefonszám.', bad_guests: 'Hibás létszám.', not_active: 'A foglalás már nem aktív.', bad_login: 'Hibás jelszó.', auth: 'Lejárt a bejelentkezés.', rate_limited: 'Túl sok próbálkozás, várj egy kicsit.' };
  function errText(c) { return ERR[c] || ('Hiba: ' + c); }

  function call(action, params, data) {
    var q = 'admin?a=' + action;
    if (params) Object.keys(params).forEach(function (k) { if (params[k] != null) q += '&' + k + '=' + encodeURIComponent(params[k]); });
    var opt = { credentials: 'same-origin' };
    if (data) opt = { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf }, body: JSON.stringify(data) };
    return fetch(q, opt).then(function (r) {
      return r.json().catch(function () { return { error: 'server' }; }).then(function (j) {
        if (!r.ok || j.error) { var e = new Error(j.error); e.code = j.error || 'server'; if (e.code === 'auth') location.reload(); throw e; }
        return j;
      });
    });
  }

  function login() {
    var haspw = body.dataset.haspw === '1';
    app.innerHTML = '<div class="top"><span class="brand"><span class="script">Mia Valentina</span><span class="small">Személyzet · foglalások</span></span></div>' +
      (haspw ? '<form class="panel" id="lf"><div class="field"><label for="pw">Jelszó</label><input class="input" id="pw" type="password" autocomplete="current-password"></div><p class="err" id="le"></p><div class="actions"><span></span><button class="btn">Belépés</button></div></form>'
        : '<p class="notice bad">Nincs beállítva személyzeti jelszó (config.local.php → admin_password_hash).</p>');
    if (!haspw) return;
    $('#pw').focus();
    $('#lf').addEventListener('submit', function (e) {
      e.preventDefault();
      fetch('admin?a=login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j.ok) location.reload(); else $('#le').textContent = errText(j.error); });
    });
  }

  function shell() {
    var test = body.dataset.test === '1';
    app.innerHTML = (test ? '<div class="testbar">TESZT ADATBÁZIS – minden foglalás tesztadat</div>' : '') +
      '<div class="top"><span class="brand"><span class="script">Mia Valentina</span><span class="small">Személyzet · foglalások</span></span><div class="tools"><a class="linkbtn" href="./" target="_blank" rel="noopener">Vendégoldal ↗</a><button class="linkbtn" id="logout" type="button">Kilépés</button></div></div>' +
      '<div class="toolbar"><div class="tabs" role="group" aria-label="Helyszín"><button type="button" data-v="restaurant">Étterem</button><button type="button" data-v="bar">Bár</button></div>' +
      '<div class="field"><label for="d">Dátum</label><input class="input" type="date" id="d"></div>' +
      '<div class="field"><label for="tm">Térkép időpont</label><select class="input" id="tm"></select></div>' +
      '<label class="hint"><input type="checkbox" id="all"> lemondottak is</label></div>' +
      '<div class="toolbar"><button class="btn" id="new" type="button">+ Új foglalás</button>' +
      (test ? '<button class="btn ghost" id="seed" type="button">8 tesztfoglalás erre a napra</button><button class="btn ghost" id="wipe" type="button">Összes tesztadat törlése</button>' : '') + '</div>' +
      '<div class="planbox"><div class="planscroll" id="ps"></div></div><p class="hint">A térkép a kiválasztott időpontban foglalt asztalokat mutatja (piros = foglalt).</p>' +
      '<div class="panel mt"><h2 id="lt"></h2><div id="list"></div></div><dialog id="dlg"></dialog>';
    app.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { S.venue = b.dataset.v; S.time = null; refresh(); }); });
    $('#d').addEventListener('change', function (e) { if (e.target.value) { S.date = e.target.value; S.time = null; refresh(); } });
    $('#tm').addEventListener('change', function (e) { S.time = e.target.value; drawStates(); });
    $('#all').addEventListener('change', function (e) { S.all = e.target.checked; loadList(); });
    $('#new').addEventListener('click', function () { edit(null); });
    $('#logout').addEventListener('click', function () { call('logout', null, {}).then(function () { location.reload(); }); });
    if ($('#seed')) $('#seed').addEventListener('click', function () { call('seed', null, { venue: S.venue, date: S.date, count: 8 }).then(function (j) { alert(j.made + ' tesztfoglalás létrehozva.'); refresh(); }, function (e) { alert(errText(e.code)); }); });
    if ($('#wipe')) $('#wipe').addEventListener('click', function () { if (confirm('Biztosan törlöd az összes tesztfoglalást?')) call('wipe_test', null, {}).then(function (j) { alert(j.deleted + ' törölve.'); refresh(); }); });
    refresh();
  }

  function refresh() {
    app.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.venue)); });
    $('#d').value = S.date;
    plan = MVPlan.render($('#ps'), cfg.venues[S.venue], { lang: 'hu', seatsWord: 'fő', tableWord: 'Asztal', stateWords: { booked: 'foglalt' }, onPick: function () {} });
    call('slots', { venue: S.venue, date: S.date }).then(function (j) {
      var tm = $('#tm');
      tm.innerHTML = j.slots.length ? j.slots.map(function (s) { return '<option>' + s + '</option>'; }).join('') : '<option value="">zárva</option>';
      if (!S.time || j.slots.indexOf(S.time) < 0) S.time = j.slots[0] || null;
      tm.value = S.time || '';
      drawStates();
    });
    loadList();
  }

  function drawStates() {
    if (!S.time) { plan.update({}, null); return; }
    call('states', { venue: S.venue, date: S.date, time: S.time, guests: 1 }).then(function (j) {
      var m = {}; j.tables.forEach(function (x) { m[x.id] = x.state === 'booked' ? 'booked' : 'available'; }); plan.update(m, null);
    });
  }

  function loadList() {
    $('#lt').textContent = (S.venue === 'bar' ? 'Mia Bár' : 'Mia Étterem') + ' – ' + S.date;
    call('list', { venue: S.venue, date: S.date, all: S.all ? 1 : null }).then(function (j) {
      S.list = j.reservations;
      if (!j.reservations.length) { $('#list').innerHTML = '<p class="empty">Erre a napra nincs foglalás.</p>'; return; }
      $('#list').innerHTML = '<table class="rtable"><thead><tr><th>Idő</th><th>Asztal</th><th>Fő</th><th>Név</th><th>Telefon</th><th>Kód</th><th>Állapot</th><th></th></tr></thead><tbody>' +
        j.reservations.map(function (r) {
          return '<tr class="' + (r.status === 'cancelled' ? 'cancelled' : '') + '"><td data-h="Idő">' + esc(r.time + '–' + r.end) + '</td><td data-h="Asztal"><b>' + esc(r.table) + '</b></td><td data-h="Fő">' + r.guests + '</td><td data-h="Név">' + esc(r.name) +
            '</td><td data-h="Telefon"><a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a></td><td data-h="Kód">' + esc(r.code) + '</td><td data-h="Állapot"><span class="badge ' + (r.status === 'confirmed' ? 'ok' : 'no') + '">' + (r.status === 'confirmed' ? 'érvényes' : 'lemondva') + '</span> <span class="badge">' + esc(r.source) + '</span></td><td>' +
            (r.status === 'confirmed' ? '<button class="btn ghost" data-edit="' + r.id + '" type="button">Módosít</button> <button class="btn danger" data-cancel="' + r.id + '" type="button">Lemond</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
      app.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { edit(S.list.filter(function (r) { return r.id === +b.dataset.edit; })[0]); }); });
      app.querySelectorAll('[data-cancel]').forEach(function (b) {
        b.addEventListener('click', function () { if (confirm('Lemondod ezt a foglalást?')) call('cancel', null, { id: +b.dataset.cancel }).then(refresh, function (e) { alert(errText(e.code)); }); });
      });
    });
  }

  function edit(r) {
    var d = $('#dlg'), v = cfg.venues[S.venue], max = v.maxGuests;
    var f = r ? { date: r.date, time: r.time, guests: r.guests, table: r.table, name: r.name, phone: r.phone } : { date: S.date, time: S.time, guests: 2, table: '', name: '', phone: '' };
    d.innerHTML = '<form method="dialog" id="ef"><h2>' + (r ? 'Foglalás módosítása · ' + esc(r.code) : 'Új foglalás · ' + esc(v.name.hu)) + '</h2><div class="grid2">' +
      '<div class="field"><label for="ed">Dátum</label><input class="input" type="date" id="ed" value="' + esc(f.date) + '"></div>' +
      '<div class="field"><label for="et">Időpont</label><select class="input" id="et"></select></div>' +
      '<div class="field"><label for="eg">Fő</label><select class="input" id="eg">' + Array.from({ length: max }, function (_, i) { return '<option' + (i + 1 === f.guests ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="eb">Asztal</label><select class="input" id="eb"></select></div>' +
      '<div class="field"><label for="en">Név</label><input class="input" id="en" value="' + esc(f.name) + '"></div>' +
      '<div class="field"><label for="ep">Telefon</label><input class="input" id="ep" type="tel" value="' + esc(f.phone) + '"></div></div>' +
      '<p class="err" id="ee"></p><div class="actions"><button class="btn ghost" value="cancel" type="button" id="ex">Mégse</button><button class="btn green" type="submit">Mentés</button></div></form>';
    d.showModal();
    function loadTimes() {
      return call('slots', { venue: S.venue, date: $('#ed', d).value }).then(function (j) {
        $('#et', d).innerHTML = j.slots.map(function (s) { return '<option>' + s + '</option>'; }).join('');
        if (j.slots.indexOf(f.time) >= 0) $('#et', d).value = f.time;
      });
    }
    function loadTables() {
      var time = $('#et', d).value; if (!time) { $('#eb', d).innerHTML = ''; return; }
      call('states', { venue: S.venue, date: $('#ed', d).value, time: time, guests: $('#eg', d).value, exclude: r ? r.id : null }).then(function (j) {
        var cur = $('#eb', d).value || f.table;
        $('#eb', d).innerHTML = j.tables.map(function (x) {
          var lab = x.id + ' · ' + x.seats + ' fő' + (x.state === 'booked' ? ' (foglalt)' : x.state === 'unsuitable' ? ' (nem megfelelő)' : '');
          return '<option value="' + esc(x.id) + '"' + (x.state !== 'available' ? ' disabled' : '') + (x.id === cur && x.state === 'available' ? ' selected' : '') + '>' + esc(lab) + '</option>';
        }).join('');
      });
    }
    loadTimes().then(loadTables);
    $('#ed', d).addEventListener('change', function () { loadTimes().then(loadTables); });
    $('#et', d).addEventListener('change', loadTables);
    $('#eg', d).addEventListener('change', loadTables);
    $('#ex', d).addEventListener('click', function () { d.close(); });
    $('#ef', d).addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { date: $('#ed', d).value, time: $('#et', d).value, guests: +$('#eg', d).value, table: $('#eb', d).value, name: $('#en', d).value, phone: $('#ep', d).value };
      var p = r ? call('modify', null, Object.assign({ id: r.id }, data)) : call('create', null, Object.assign({ venue: S.venue }, data));
      p.then(function () { d.close(); S.date = data.date; refresh(); }, function (err) { $('#ee', d).textContent = errText(err.code); });
    });
  }

  fetch('api?a=config').then(function (r) { return r.json(); }).then(function (c) {
    cfg = c; S.date = c.today;
    if (body.dataset.authed === '1') shell(); else login();
  });
})();
