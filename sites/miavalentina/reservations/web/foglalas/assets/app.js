/* Mia Valentina – table reservation (Phase 1: no email). */
(function () {
  'use strict';

  var T = {
    hu: {
      brandSub: 'Asztalfoglalás', manage: 'Foglalásom kezelése',
      steps: ['Helyszín', 'Részletek', 'Asztal', 'Adatok', 'Összegzés'], stepOf: 'Lépés {n}/{m}',
      h1: 'Foglalj asztalt', chooseVenue: 'Hová szeretnél jönni?', venueMeta: 'Maximális létszám: {g} fő',
      details: 'Mikor és hányan jöttök?', guests: 'Vendégek száma', persons: 'fő', date: 'Dátum', time: 'Időpont',
      bigGroup: 'Nagyobb társaság? Hívj minket: {p}', otherDate: 'Másik dátum', today: 'Ma', tomorrow: 'Holnap',
      dayClosed: 'Ezen a napon zárva vagyunk. Válassz másik napot.', dayWalkin: 'Ezen a napon nem lehet asztalt foglalni: csak érkezési sorrendben fogadunk vendégeket. Gyere be bátran, szeretettel várunk!',
      noSlots: 'Erre a napra nincs szabad időpont. Válassz másik napot.', full: 'betelt', free: '{n} szabad',
      loading: 'Betöltés…', tableTitle: 'Válaszd ki az asztalod', tableLead: 'Koppints egy zöld asztalra a térképen, vagy válaszd ki a listából.',
      legendAv: 'Szabad', legendSel: 'Kiválasztva', legendBk: 'Foglalt', legendUn: 'Nem megfelelő létszám',
      tableWord: 'Asztal', tableList: 'Szabad asztalok', choose: '– Válassz asztalt –', chosen: 'Kiválasztott asztal:',
      noneChosen: 'Még nem választottál asztalt.', noTables: 'Ebben az időpontban nincs szabad asztal ennyi főre. Válassz másik időpontot.',
      zoomIn: 'Nagyítás', zoomOut: 'Kicsinyítés', zoomFit: 'Teljes nézet',
      info: 'Kire foglalhatunk?', name: 'Teljes név', phone: 'Telefonszám', phoneHint: 'Pl. +36 30 123 4567 vagy 06 30 123 4567',
      privacyLink: 'Adatkezelési tájékoztató', termsLink: 'Foglalási feltételek',
      privacy: 'Nevedet és telefonszámodat csak a foglalásod kezeléséhez használjuk, és {d} nappal a foglalás után töröljük.',
      review: 'Ellenőrizd a foglalást', venue: 'Helyszín', when: 'Dátum és idő', party: 'Vendégek', table: 'Asztal', who: 'Név', tel: 'Telefon',
      until: '{a}–{b}', confirm: 'Foglalás megerősítése', saving: 'Mentés…', back: 'Vissza', next: 'Tovább',
      doneTitle: 'Foglalásod rögzítettük!', doneLead: 'Ez a foglalási kódod. Mentsd el: ezzel és a telefonszámoddal tudod módosítani vagy lemondani.',
      newBooking: 'Új foglalás', yourCode: 'Foglalási kód',
      manageTitle: 'Foglalásom kezelése', manageLead: 'Add meg a foglalási kódot és a telefonszámot, amivel foglaltál.',
      code: 'Foglalási kód', find: 'Keresés', notFound: 'Nem találunk ilyen foglalást. Ellenőrizd a kódot és a telefonszámot.',
      status: 'Állapot', st_confirmed: 'Érvényes', st_cancelled: 'Lemondva', modify: 'Módosítás', cancel: 'Foglalás lemondása',
      cancelQ: 'Biztosan lemondod ezt a foglalást?', cancelled: 'A foglalást lemondtuk.', modified: 'A foglalást módosítottuk.',
      saveChanges: 'Módosítás mentése', modifying: 'Foglalás módosítása: {c}',
      e_table_taken: 'Ezt az asztalt közben valaki lefoglalta. Kérlek, válassz másikat.',
      e_time_unavailable: 'Ez az időpont már nem foglalható. Válassz másikat.',
      e_table_unsuitable: 'Ez az asztal nem megfelelő ennyi főre.', e_bad_name: 'Add meg a teljes neved (2–80 karakter).',
      e_bad_phone: 'Adj meg egy érvényes telefonszámot.',
      alreadyTitle: 'Erre a napra már van foglalásod', alreadyLead: 'Ezzel a telefonszámmal naponta egy foglalás lehetséges. A meglévő foglalásod:', alreadyHow: 'Ha más időpontot, asztalt vagy létszámot szeretnél, módosítsd a meglévő foglalásodat a foglalási kóddal. Ha több asztalra van szükséged, hívj minket: {p}.', changeMine: 'Foglalásom módosítása', e_already_booked: 'Erre a napra már van foglalásod ezzel a telefonszámmal.', e_rate_limited: 'Túl sok próbálkozás. Kérlek, próbáld újra később.',
      e_not_active: 'Ez a foglalás már nem aktív.', e_server: 'Hiba történt a mentéskor. A foglalás NEM jött létre. Próbáld újra, vagy hívj minket: {p}',
      e_network: 'Nincs kapcsolat a szerverrel. A foglalás NEM jött létre. Próbáld újra.', e_generic: 'Hiba történt. Próbáld újra.'
    },
    en: {
      brandSub: 'Table reservation', manage: 'Manage my booking',
      steps: ['Venue', 'Details', 'Table', 'Your details', 'Summary'], stepOf: 'Step {n} of {m}',
      h1: 'Book a table', chooseVenue: 'Where would you like to go?', venueMeta: 'Maximum guests: {g}',
      details: 'When, and how many of you?', guests: 'Guests', persons: 'guests', date: 'Date', time: 'Time',
      bigGroup: 'Bigger group? Call us: {p}', otherDate: 'Other date', today: 'Today', tomorrow: 'Tomorrow',
      dayClosed: 'We are closed on this day. Please pick another day.', dayWalkin: 'No bookings on this day: walk-ins only, first come, first served. Just come by, we look forward to seeing you!',
      noSlots: 'No free times on this day. Please pick another day.', full: 'full', free: '{n} free',
      loading: 'Loading…', tableTitle: 'Choose your table', tableLead: 'Tap a green table on the floor plan, or pick one from the list.',
      legendAv: 'Available', legendSel: 'Selected', legendBk: 'Booked', legendUn: 'Wrong party size',
      tableWord: 'Table', tableList: 'Available tables', choose: '– Choose a table –', chosen: 'Selected table:',
      noneChosen: 'No table selected yet.', noTables: 'No free table for this party size at this time. Please pick another time.',
      zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomFit: 'Fit',
      info: 'Who is the booking for?', name: 'Full name', phone: 'Phone number', phoneHint: 'E.g. +36 30 123 4567',
      privacyLink: 'Privacy policy', termsLink: 'Booking terms',
      privacy: 'We use your name and phone number only to manage your booking, and delete them {d} days after the reservation.',
      review: 'Check your booking', venue: 'Venue', when: 'Date and time', party: 'Guests', table: 'Table', who: 'Name', tel: 'Phone',
      until: '{a}–{b}', confirm: 'Confirm booking', saving: 'Saving…', back: 'Back', next: 'Continue',
      doneTitle: 'Your table is booked!', doneLead: 'This is your booking code. Keep it: with it and your phone number you can change or cancel the booking.',
      newBooking: 'New booking', yourCode: 'Booking code',
      manageTitle: 'Manage my booking', manageLead: 'Enter your booking code and the phone number you booked with.',
      code: 'Booking code', find: 'Find', notFound: 'We cannot find this booking. Please check the code and phone number.',
      status: 'Status', st_confirmed: 'Confirmed', st_cancelled: 'Cancelled', modify: 'Change', cancel: 'Cancel booking',
      cancelQ: 'Do you really want to cancel this booking?', cancelled: 'Your booking has been cancelled.', modified: 'Your booking has been changed.',
      saveChanges: 'Save changes', modifying: 'Changing booking {c}',
      e_table_taken: 'Someone has just booked this table. Please choose another one.',
      e_time_unavailable: 'This time can no longer be booked. Please choose another.',
      e_table_unsuitable: 'This table does not fit this party size.', e_bad_name: 'Please enter your full name (2–80 characters).',
      e_bad_phone: 'Please enter a valid phone number.',
      alreadyTitle: 'You already have a booking that day', alreadyLead: 'Each phone number can make one booking per day. Your existing booking:', alreadyHow: 'To change the time, table or party size, change your existing booking with your booking code. If you need more tables, call us: {p}.', changeMine: 'Change my booking', e_already_booked: 'You already have a booking that day with this phone number.', e_rate_limited: 'Too many attempts. Please try again later.',
      e_not_active: 'This booking is no longer active.', e_server: 'Something went wrong while saving. The booking was NOT made. Please try again or call us: {p}',
      e_network: 'No connection to the server. The booking was NOT made. Please try again.', e_generic: 'Something went wrong. Please try again.'
    }
  };

  var S = {
    lang: 'hu', cfg: null, view: 'venue', venue: null, guests: 2, date: null, time: null, table: null,
    name: '', phone: '', mode: 'new', code: null, mphone: null, res: null, slots: null, states: null,
    zoom: 1, msg: null, busy: false
  };
  var app = document.getElementById('app');
  var plan = null;
  var phone = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };
  // Embedded in the homepage (iframe): no own logo/language switch, report height to the parent page.
  var EMBED = window.parent !== window && /[?&]embed=1/.test(location.search);
  var LOCK = /[?&]lock=1/.test(location.search);   // venue fixed by the page (no venue step)
  if (EMBED) document.documentElement.classList.add('embedded');
  function tellParent(msg) { if (EMBED) try { window.parent.postMessage(msg, location.origin); } catch (e) {} }
  function reportHeight() { tellParent({ type: 'mv-booking-height', height: Math.ceil(app.getBoundingClientRect().height) + 8 }); }
  if (EMBED) {
    if (window.ResizeObserver) new ResizeObserver(reportHeight).observe(app);
    window.addEventListener('load', reportHeight);
  }

  // ---------- utils ----------
  function t(k, vars) {
    var s = (T[S.lang][k] !== undefined ? T[S.lang][k] : T.hu[k]) || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel) { return app.querySelector(sel); }
  function vname(v) { return S.cfg.venues[v].name[S.lang]; }
  function fmtDate(d) {
    var p = d.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    return new Intl.DateTimeFormat(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(dt);
  }
  function addDays(d, n) {
    var p = d.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function endTime(time) {
    var m = +time.slice(0, 2) * 60 + +time.slice(3) + S.cfg.venues[S.venue].duration;
    return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function errText(code) {
    var k = 'e_' + code;
    return (T[S.lang][k] ? t(k, { p: S.cfg ? S.cfg.phone : '' }) : t('e_generic'));
  }

  function api(action, params, body) {
    var q = 'api?a=' + encodeURIComponent(action);
    if (params) Object.keys(params).forEach(function (k) { if (params[k] !== null && params[k] !== undefined) q += '&' + k + '=' + encodeURIComponent(params[k]); });
    var opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    opt.credentials = 'same-origin';
    return fetch(q, opt).then(function (r) {
      return r.json().catch(function () { return { error: 'server' }; }).then(function (j) {
        if (!r.ok || j.error) { var e = new Error(j.error || 'server'); e.code = j.error || 'server'; e.data = j; throw e; }
        return j;
      });
    }, function () { var e = new Error('network'); e.code = 'network'; throw e; });
  }

  function modifyParams() { return S.mode === 'modify' ? { code: S.code, phone: S.mphone } : {}; }

  // ---------- chrome ----------
  function header() {
    var stepIdx = { venue: 0, details: 1, table: 2, info: 3, review: 4, done: 5 }[S.view];
    var steps = '';
    if (stepIdx !== undefined && S.view !== 'done') {
      var names = T[S.lang].steps;
      steps = '<nav class="progress" aria-label="' + esc(S.lang === 'hu' ? 'Foglalás lépései' : 'Booking steps') + '"><ol class="steps">' + names.map(function (s, i) {
        var cls = i < stepIdx ? 'done' : (i === stepIdx ? 'cur' : '');
        if (S.mode === 'modify' && (i === 0 || i === 3) && i !== stepIdx) cls = 'done';
        if (LOCK && i === 0) cls = 'done';
        var mark = cls === 'done' ? '✓' : String(i + 1);
        return '<li class="' + cls + '"' + (i === stepIdx ? ' aria-current="step"' : '') + '><span class="dot" aria-hidden="true">' + mark + '</span><span class="lbl">' + esc(s) + '</span></li>';
      }).join('') + '</ol><p class="stepnow">' + esc(t('stepOf', { n: stepIdx + 1, m: names.length })) + ' · <b>' + esc(names[stepIdx]) + '</b></p></nav>';
    }
    return '<div class="wrap"><div class="top"><a class="brand" href="./"><span class="script">Mia Valentina</span><span class="small">' + esc(t('brandSub')) + '</span></a>' +
      '<div class="tools"><button class="linkbtn" data-go="manage" type="button">' + esc(t('manage')) + '</button>' +
      '<div class="lang" role="group" aria-label="Nyelv / Language"><button type="button" data-lang="hu" aria-pressed="' + (S.lang === 'hu') + '">HU</button><button type="button" data-lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button></div></div></div>' +
      steps + (S.mode === 'modify' && stepIdx !== undefined && S.view !== 'done' ? '<p class="notice">' + esc(t('modifying', { c: S.code })) + '</p>' : '');
  }

  function render(focus) {
    var body = views[S.view]();
    var anim = S.view !== S.shown; S.shown = S.view;   // fade in only when the step changes, not on every re-render (date, guests)
    app.innerHTML = header() + '<main id="main" class="view' + (anim ? ' anim' : '') + '" tabindex="-1">' + (S.msg ? '<p class="notice ' + (S.msg.bad ? 'bad' : '') + '" role="alert">' + esc(S.msg.text) + '</p>' : '') + body + '</main></div>';
    S.msg = null;
    bindCommon();
    if (binders[S.view]) binders[S.view]();
    if (focus !== false) { var h = $('main h1, main h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } if (EMBED) tellParent({ type: 'mv-booking-top' }); else window.scrollTo(0, 0); }
    reportHeight();
  }

  function go(view, msg) { S.view = view; if (msg) S.msg = msg; render(); }

  function bindCommon() {
    app.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () { S.lang = b.dataset.lang; document.documentElement.lang = S.lang; try { localStorage.setItem('mv_lang', S.lang); } catch (e) {} render(false); });
    });
    app.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { if (b.dataset.go === 'manage') { S.mode = 'new'; } go(b.dataset.go); });
    });
  }

  // ---------- views ----------
  var views = {
    venue: function () {
      return '<h1 class="h-venue">' + esc(t('h1')) + '</h1><p class="lead">' + esc(t('chooseVenue')) + '</p><div class="venues">' +
        Object.keys(S.cfg.venues).map(function (k) {
          var v = S.cfg.venues[k];
          return '<button type="button" class="venue ' + (k === 'bar' ? 'bar-card' : 'rest-card') + '" data-venue="' + k + '">' +
            '<span class="vname">' + esc(v.name[S.lang]) + '</span><span class="vsub">' + esc(v.sub[S.lang]) + '</span>' +
            '<span class="vmeta">' + esc(t('venueMeta', { n: v.tables.length, g: v.totalSeats })) + '</span><span class="arrow" aria-hidden="true">→</span></button>';
        }).join('') + '</div>';
    },
    details: function () {
      var v = S.cfg.venues[S.venue];
      var chips = '';
      for (var i = 0; i < 7; i++) {
        var d = addDays(S.cfg.today, i), p = d.split('-');
        var lbl = i === 0 ? t('today') : i === 1 ? t('tomorrow') : new Intl.DateTimeFormat(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(+p[0], +p[1] - 1, +p[2]));
        chips += '<button type="button" class="time" data-day="' + d + '" aria-pressed="' + (S.date === d) + '">' + esc(lbl) + '</button>';
      }
      return '<h2>' + esc(vname(S.venue)) + ' · ' + esc(t('details')) + '</h2><div class="panel"><div class="grid2">' +
        '<div class="field"><span class="flabel" id="gl">' + esc(t('guests')) + '</span><div class="stepper" role="group" aria-labelledby="gl">' +
        '<button type="button" data-g="-1" aria-label="−1" ' + (S.guests <= 1 ? 'disabled' : '') + '>−</button><output aria-live="polite">' + S.guests + ' ' + esc(t('persons')) + '</output>' +
        '<button type="button" data-g="1" aria-label="+1" ' + (S.guests >= v.maxGuests ? 'disabled' : '') + '>+</button></div>' +
        '<span class="hint">' + esc(t('bigGroup', { p: S.cfg.phone })) + '</span></div>' +
        '<div class="field"><span class="flabel">' + esc(t('date')) + '</span><div class="times" role="group" aria-label="' + esc(t('date')) + '">' + chips + '</div>' +
        '<label class="hint" for="date">' + esc(t('otherDate')) + '</label><input class="input" type="date" id="date" value="' + esc(S.date) + '" min="' + S.cfg.today + '" max="' + addDays(S.cfg.today, S.cfg.maxDays) + '"></div></div>' +
        '<div class="field mt"><span class="flabel">' + esc(t('time')) + ' · <span class="hint plain" id="slotday">' + esc(fmtDate(S.date)) + '</span></span><div id="slots" aria-live="polite">' + (S.slotsHtml ? '<div class="stale" aria-hidden="true">' + S.slotsHtml + '</div>' : '<p class="hint">' + esc(t('loading')) + '</p>') + '</div></div></div>' +
        '<div class="actions sticky">' + (LOCK && S.mode !== 'modify' ? '<span></span>' : '<button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button>') + '<button type="button" class="btn" id="next" ' + (S.time ? '' : 'disabled') + '>' + esc(t('next')) + '</button></div>';
    },
    table: function () {
      return '<h2>' + esc(t('tableTitle')) + '</h2><p class="lead">' + esc(vname(S.venue)) + ' · ' + esc(fmtDate(S.date)) + ' · ' + esc(S.time) + ' · ' + S.guests + ' ' + esc(t('persons')) + '<br>' + esc(t('tableLead')) + '</p>' +
        '<div class="plan-head"><ul class="legend"><li><i class="l-av"></i>' + esc(t('legendAv')) + '</li><li><i class="l-sel"></i>' + esc(t('legendSel')) + '</li><li><i class="l-bk"></i>' + esc(t('legendBk')) + '</li><li><i class="l-un"></i>' + esc(t('legendUn')) + '</li></ul>' +
        '<div class="zoom" role="group" aria-label="Zoom"><button type="button" id="zout" aria-label="' + esc(t('zoomOut')) + '">−</button><button type="button" id="zfit">' + esc(t('zoomFit')) + '</button><button type="button" id="zin" aria-label="' + esc(t('zoomIn')) + '">+</button></div></div>' +
        '<div class="planbox"><div class="planscroll" id="planscroll"></div></div>' +
        '<div class="pick-row"><div class="field"><label for="tsel">' + esc(t('tableList')) + '</label><select class="input" id="tsel"></select></div><p class="chosen" id="chosen" aria-live="polite"></p></div>' +
        '<div class="actions sticky"><button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button><button type="button" class="btn" id="next" disabled>' + esc(t('next')) + '</button></div>';
    },
    info: function () {
      return '<h2>' + esc(t('info')) + '</h2><form class="panel" id="f" novalidate><div class="grid2">' +
        '<div class="field"><label for="name">' + esc(t('name')) + '</label><input class="input" id="name" name="name" autocomplete="name" maxlength="80" required value="' + esc(S.name) + '"><span class="err" id="name-e"></span></div>' +
        '<div class="field"><label for="phone">' + esc(t('phone')) + '</label><input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required value="' + esc(S.phone) + '" aria-describedby="ph-h"><span class="hint" id="ph-h">' + esc(t('phoneHint')) + '</span><span class="err" id="phone-e"></span></div></div>' +
        '<div class="hp" aria-hidden="true"><label>Website<input id="website" tabindex="-1" autocomplete="off"></label></div>' +
        '<p class="tiny">' + esc(t('privacy', { d: S.cfg.retention || 90 })) + ' <a href="/adatvedelem' + (S.lang === 'en' ? '?lang=en' : '') + '" target="_top">' + esc(t('privacyLink')) + '</a> · <a href="/aszf' + (S.lang === 'en' ? '?lang=en' : '') + '" target="_top">' + esc(t('termsLink')) + '</a></p>' +
        '<div class="actions sticky"><button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button><button type="submit" class="btn">' + esc(t('next')) + '</button></div></form>';
    },
    review: function () {
      return '<h2>' + esc(t('review')) + '</h2><div class="panel">' + summary({ venue: S.venue, date: S.date, time: S.time, end: endTime(S.time), guests: S.guests, table: S.table, name: S.name, phone: S.phone }) + '</div>' +
        '<div class="actions sticky"><button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button><button type="button" class="btn green" id="confirm">' + esc(S.mode === 'modify' ? t('saveChanges') : t('confirm')) + '</button></div>';
    },
    done: function () {
      var r = S.res;
      return '<div class="panel center"><div class="okmark" aria-hidden="true">✓</div><h2>' + esc(S.mode === 'modify' ? t('modified') : t('doneTitle')) + '</h2>' +
        '<p class="hint">' + esc(t('yourCode')) + '</p><div class="code">' + esc(r.code) + '</div><p class="lead">' + esc(t('doneLead')) + '</p></div>' +
        '<div class="panel mt">' + summary(r) + '</div>' +
        '<div class="actions"><button type="button" class="btn ghost" data-go="manage">' + esc(t('manage')) + '</button><button type="button" class="btn" id="again">' + esc(t('newBooking')) + '</button></div>';
    },
    already: function () {
      var x = S.existing;
      return '<div class="panel center"><h2>' + esc(t('alreadyTitle')) + '</h2><p class="lead">' + esc(t('alreadyLead')) + '</p>' +
        '<p class="existing"><b>' + esc(vname(x.venue)) + '</b><br>' + esc(fmtDate(x.date)) + ' · ' + esc(x.time) + '</p>' +
        '<p class="hint">' + esc(t('alreadyHow', { p: S.cfg.phone || '' })) + '</p></div>' +
        '<div class="actions"><button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button><button type="button" class="btn" id="changemine">' + esc(t('changeMine')) + '</button></div>';
    },
    manage: function () {
      return '<h1>' + esc(t('manageTitle')) + '</h1><p class="lead">' + esc(t('manageLead')) + '</p><form class="panel" id="mf" novalidate><div class="grid2">' +
        '<div class="field"><label for="mcode">' + esc(t('code')) + '</label><input class="input" id="mcode" autocomplete="off" autocapitalize="characters" placeholder="MV-XXXXXXX" maxlength="12" value="' + esc(S.code || '') + '"></div>' +
        '<div class="field"><label for="mphone">' + esc(t('phone')) + '</label><input class="input" id="mphone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" value="' + esc(S.mphone || '') + '"></div></div>' +
        '<div class="actions"><button type="button" class="btn ghost" id="back">' + esc(t('back')) + '</button><button class="btn" type="submit">' + esc(t('find')) + '</button></div></form>';
    },
    managed: function () {
      var r = S.res, active = r.status === 'confirmed';
      return '<h1>' + esc(t('manageTitle')) + '</h1><div class="panel"><p><span class="hint">' + esc(t('yourCode')) + '</span><br><span class="code">' + esc(r.code) + '</span></p>' + summary(r, true) + '</div>' +
        '<div class="actions">' + (active ? '<button type="button" class="btn danger" id="mcancel">' + esc(t('cancel')) + '</button><button type="button" class="btn" id="mmodify">' + esc(t('modify')) + '</button>' : '<button type="button" class="btn" id="again">' + esc(t('newBooking')) + '</button>') + '</div>';
    }
  };

  function summary(r, withStatus) {
    var rows = [[t('venue'), vname(r.venue)], [t('when'), fmtDate(r.date) + ', ' + t('until', { a: r.time, b: r.end })], [t('party'), r.guests + ' ' + t('persons')],
      [t('table'), r.table], [t('who'), r.name], [t('tel'), r.phone]];
    if (withStatus) rows.push([t('status'), t('st_' + r.status)]);
    return '<dl class="summary">' + rows.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>';
  }

  // ---------- behaviour ----------
  var binders = {
    venue: function () {
      app.querySelectorAll('[data-venue]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (S.venue !== b.dataset.venue) { S.time = null; S.table = null; }
          S.venue = b.dataset.venue;
          S.guests = Math.min(S.guests, S.cfg.venues[S.venue].maxGuests);
          go('details');
        });
      });
    },
    details: function () {
      loadSlots();
      app.querySelectorAll('[data-g]').forEach(function (b) {
        b.addEventListener('click', function () {
          var max = S.cfg.venues[S.venue].maxGuests;
          S.guests = Math.max(1, Math.min(max, S.guests + +b.dataset.g));
          // update in place (no re-render, so nothing blinks)
          $('.stepper output').textContent = S.guests + ' ' + t('persons');
          $('[data-g="-1"]').disabled = S.guests <= 1; $('[data-g="1"]').disabled = S.guests >= max;
          if (b.disabled) { var o = $('[data-g="' + (b.dataset.g === '1' ? '-1' : '1') + '"]'); if (o) o.focus(); }
          loadSlots();
        });
      });
      app.querySelectorAll('[data-day]').forEach(function (b) {
        b.addEventListener('click', function () { setDay(b.dataset.day); });
      });
      $('#date').addEventListener('change', function (e) { if (e.target.value) setDay(e.target.value); });
      if ($('#back')) $('#back').addEventListener('click', function () { if (S.mode === 'modify') { go('managed'); } else go('venue'); });
      $('#next').addEventListener('click', function () { if (S.time) go('table'); });
    },
    table: function () {
      drawPlan();
      $('#zin').addEventListener('click', function () { S.zoom = Math.min(3, S.zoom + 0.6); applyZoom(true); });
      $('#zout').addEventListener('click', function () { S.zoom = Math.max(1, S.zoom - 0.6); applyZoom(true); });
      $('#zfit').addEventListener('click', function () { S.zoom = 1; applyZoom(); });
      $('#tsel').addEventListener('change', function (e) { pickTable(e.target.value || null, true); });
      $('#back').addEventListener('click', function () { go('details'); });
      $('#next').addEventListener('click', function () { if (S.table) go(S.mode === 'modify' ? 'review' : 'info'); });
      loadTables();
    },
    info: function () {
      $('#back').addEventListener('click', function () { go('table'); });
      $('#f').addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, name = $('#name').value.trim().replace(/\s+/g, ' '), phone = $('#phone').value.trim();
        var nOk = name.length >= 2 && name.length <= 80, pOk = /^\+?[0-9 ()\-.\/]{7,24}$/.test(phone) && phone.replace(/\D/g, '').length >= 8;
        [['name', nOk, 'e_bad_name'], ['phone', pOk, 'e_bad_phone']].forEach(function (f) {
          $('#' + f[0]).setAttribute('aria-invalid', f[1] ? 'false' : 'true');
          $('#' + f[0] + '-e').textContent = f[1] ? '' : t(f[2]);
          if (!f[1] && ok) { $('#' + f[0]).focus(); ok = false; }
        });
        if (!ok) return;
        S.name = name; S.phone = phone; S.hp = $('#website').value;
        go('review');
      });
    },
    review: function () {
      $('#back').addEventListener('click', function () { go(S.mode === 'modify' ? 'table' : 'info'); });
      $('#confirm').addEventListener('click', submit);
    },
    done: function () { $('#again').addEventListener('click', reset); },
    already: function () {
      $('#back').addEventListener('click', function () { go('info'); });
      $('#changemine').addEventListener('click', function () { S.mode = 'new'; S.code = null; S.mphone = S.phone; go('manage'); });
    },
    manage: function () {
      $('#back').addEventListener('click', function () { go(LOCK && S.venue ? 'details' : 'venue'); });
      $('#mf').addEventListener('submit', function (e) {
        e.preventDefault();
        var code = $('#mcode').value.trim(), phone = $('#mphone').value.trim();
        api('lookup', null, { code: code, phone: phone }).then(function (j) {
          S.res = j.reservation; S.code = j.reservation.code; S.mphone = phone; go('managed');
        }, function (err) { S.msg = { bad: true, text: err.code === 'not_found' ? t('notFound') : errText(err.code) }; S.code = code; S.mphone = phone; render(); });
      });
    },
    managed: function () {
      var c = $('#mcancel'), m = $('#mmodify'), a = $('#again');
      if (a) a.addEventListener('click', reset);
      if (c) c.addEventListener('click', function () {
        if (!window.confirm(t('cancelQ'))) return;
        c.disabled = true;
        api('cancel', null, { code: S.code, phone: S.mphone }).then(function (j) { S.res = j.reservation; go('managed', { text: t('cancelled') }); },
          function (err) { c.disabled = false; go('managed', { bad: true, text: errText(err.code) }); });
      });
      if (m) m.addEventListener('click', function () {
        var r = S.res;
        S.mode = 'modify'; S.venue = r.venue; S.guests = r.guests; S.date = r.date; S.time = r.time; S.table = r.table; S.name = r.name; S.phone = r.phone;
        go('details');
      });
    }
  };

  // Phones get the portrait version of the plan (same layout, a quarter turn, bigger tables and numbers).
  function drawPlan() {
    var v = S.cfg.venues[S.venue];
    plan = MVPlan.render($('#planscroll'), v, {
      lang: S.lang, seatsWord: t('persons'), tableWord: t('tableWord'), label: vname(S.venue),
      stateWords: { available: t('legendAv'), selected: t('legendSel'), booked: t('legendBk'), unsuitable: t('legendUn') },
      onPick: pickTable, tall: phone.matches, big: phone.matches
    });
    S.zoom = 1; applyZoom();
    if (S.states) syncPick();
  }
  if (phone.addEventListener) phone.addEventListener('change', function () { if (S.view === 'table' && $('#planscroll')) drawPlan(); });

  // change the day in place: only the chips, the date label and the times change (no re-render, no blink)
  function setDay(d) {
    S.date = d; S.time = null;
    app.querySelectorAll('[data-day]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.day === d)); });
    var inp = $('#date'); if (inp && inp.value !== d) inp.value = d;
    var lbl = $('#slotday'); if (lbl) lbl.textContent = fmtDate(d);
    var nx = $('#next'); if (nx) nx.disabled = true;
    loadSlots();
  }

  function loadSlots() {
    var box = $('#slots'), want = S.venue + S.date + S.guests;
    if (box) box.classList.add('pending');
    api('slots', Object.assign({ venue: S.venue, date: S.date, guests: S.guests }, modifyParams())).then(function (j) {
      if (S.view !== 'details' || want !== S.venue + S.date + S.guests) return;
      box.classList.remove('pending');
      S.slots = j.slots;
      if (!j.slots.length) { S.slotsHtml = null; box.innerHTML = j.notice ? '<p class="notice daynote">' + esc(t(j.notice === 'closed' ? 'dayClosed' : 'dayWalkin')) + '</p>' : '<p class="empty">' + esc(t('noSlots')) + '</p>'; reportHeight(); return; }
      if (S.time && !j.slots.some(function (s) { return s.time === S.time && s.free > 0; })) {
        if (!(S.mode === 'modify' && j.slots.some(function (s) { return s.time === S.time; }))) S.time = null;
      }
      box.innerHTML = '<div class="times" role="group" aria-label="' + esc(t('time')) + '">' + j.slots.map(function (s) {
        return '<button type="button" class="time" data-time="' + s.time + '" aria-pressed="' + (S.time === s.time) + '" ' + (s.free > 0 ? '' : 'disabled') + '>' + s.time +
          '<small>' + esc(s.free > 0 ? t('free', { n: s.free }) : t('full')) + '</small></button>';
      }).join('') + '</div>';
      S.slotsHtml = box.innerHTML.replace(/ aria-pressed="true"/g, ' aria-pressed="false"');
      box.querySelectorAll('[data-time]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.time = b.dataset.time;
          box.querySelectorAll('[data-time]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          $('#next').disabled = false;
        });
      });
      $('#next').disabled = !S.time;
    }, function (err) { box.classList.remove('pending'); box.innerHTML = '<p class="notice bad">' + esc(errText(err.code)) + '</p>'; });
  }

  function loadTables() {
    api('tables', Object.assign({ venue: S.venue, date: S.date, time: S.time, guests: S.guests }, modifyParams())).then(function (j) {
      if (S.view !== 'table') return;
      var map = {};
      j.tables.forEach(function (x) { map[x.id] = x.state; });
      S.states = map;
      if (S.table && map[S.table] !== 'available') S.table = null;
      var avail = j.tables.filter(function (x) { return x.state === 'available'; });
      var sel = $('#tsel');
      sel.innerHTML = '<option value="">' + esc(t('choose')) + '</option>' + avail.map(function (x) {
        return '<option value="' + esc(x.id) + '">' + esc(t('tableWord') + ' ' + x.id + ' · ' + x.seats + ' ' + t('persons')) + '</option>';
      }).join('');
      if (!avail.length) { $('#chosen').innerHTML = '<span class="err">' + esc(t('noTables')) + '</span>'; }
      syncPick();
    }, function (err) { $('#chosen').innerHTML = '<span class="err">' + esc(errText(err.code)) + '</span>'; });
  }

  function pickTable(id, fromSelect) {
    if (id && S.states && S.states[id] !== 'available') return;
    S.table = id || null;
    syncPick();
    if (fromSelect && S.table) scrollToTable(S.table);
  }

  function syncPick() {
    if (plan) plan.update(S.states, S.table);
    var sel = $('#tsel'); if (sel) sel.value = S.table || '';
    var ch = $('#chosen');
    if (ch && S.states && Object.keys(S.states).some(function (k) { return S.states[k] === 'available'; })) {
      ch.innerHTML = S.table ? esc(t('chosen')) + ' <b>' + esc(S.table) + '</b>' : esc(t('noneChosen'));
    }
    var n = $('#next'); if (n) n.disabled = !S.table;
  }

  function applyZoom(keepCentre) {
    var box = $('#planscroll'), svg = box && box.querySelector('svg');
    if (!svg) return;
    var cx = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth, cy = (box.scrollTop + box.clientHeight / 2) / box.scrollHeight;
    svg.style.width = (S.zoom * 100) + '%';
    svg.style.maxHeight = phone.matches ? 'none' : '';
    box.classList.toggle('zoomed', S.zoom > 1);
    if (keepCentre) { box.scrollLeft = cx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = cy * box.scrollHeight - box.clientHeight / 2; }
    $('#zout').disabled = S.zoom <= 1; $('#zin').disabled = S.zoom >= 3;
  }

  function scrollToTable(id) {
    var box = $('#planscroll'), g = box && box.querySelector('.tbl[data-id="' + id + '"]');
    if (!g || S.zoom <= 1) return;
    var r = g.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollBy({ left: r.left + r.width / 2 - b.left - box.clientWidth / 2, top: r.top + r.height / 2 - b.top - box.clientHeight / 2, behavior: 'smooth' });
  }

  function submit() {
    var b = $('#confirm');
    if (S.busy) return;
    S.busy = true; b.disabled = true; b.textContent = t('saving');
    var p = S.mode === 'modify'
      ? api('modify', null, { code: S.code, phone: S.mphone, date: S.date, time: S.time, guests: S.guests, table: S.table })
      : api('create', null, { venue: S.venue, date: S.date, time: S.time, guests: S.guests, table: S.table, name: S.name, phone: S.phone, lang: S.lang, website: S.hp || '' });
    p.then(function (j) {
      S.busy = false; S.res = j.reservation; S.code = j.reservation.code;
      if (S.mode === 'new') S.mphone = S.phone;
      go('done');
    }, function (err) {
      S.busy = false;
      var c = err.code;
      if (c === 'already_booked' && err.data && err.data.existing) { S.existing = err.data.existing; go('already'); }
      else if (c === 'table_taken' || c === 'table_unsuitable') { S.table = null; go('table', { bad: true, text: errText(c) }); }
      else if (c === 'time_unavailable') { S.time = null; S.table = null; go('details', { bad: true, text: errText(c) }); }
      else if (c === 'bad_name' || c === 'bad_phone') { go('info', { bad: true, text: errText(c) }); }
      else { go('review', { bad: true, text: errText(c) }); }
    });
  }

  function reset() {
    S.mode = 'new'; if (!LOCK) S.venue = null; S.time = null; S.table = null; S.res = null; S.code = null; S.mphone = null; S.date = S.cfg.today;
    go(LOCK && S.venue ? 'details' : 'venue');
  }

  // ---------- start ----------
  try { var l = new URLSearchParams(location.search).get('lang') || localStorage.getItem('mv_lang'); if (l === 'en' || l === 'hu') S.lang = l; } catch (e) {}
  document.documentElement.lang = S.lang;
  api('config').then(function (cfg) {
    S.cfg = cfg; S.date = cfg.today;
    var q = new URLSearchParams(location.search).get('venue');
    if (location.hash === '#manage') S.view = 'manage';
    else if (q && cfg.venues[q]) {
      S.venue = q; S.view = 'details';
      // a page can pre-select a day and time (e.g. "book a table for this match")
      var pd = new URLSearchParams(location.search).get('date'), pt = new URLSearchParams(location.search).get('time');
      if (pd && /^\d{4}-\d{2}-\d{2}$/.test(pd) && pd >= cfg.today && pd <= addDays(cfg.today, cfg.maxDays)) {
        S.date = pd;
        if (pt && /^\d{2}:\d{2}$/.test(pt)) S.time = pt;   // kept only if that time is bookable (checked when slots load)
      }
    }
    render(false);
  }, function () { app.innerHTML = '<div class="wrap"><p class="notice bad" role="alert">' + esc(t('e_network')) + '</p></div>'; });
})();
