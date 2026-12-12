/* ABM — demo data generator.
   Builds one business workspace from the onboarding profile. All figures are illustrative
   sample data. In production this module is replaced by API calls per workspace (tenant). */
(function () {
  const C = ABM.catalog;

  function rng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    const r = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.between = (lo, hi) => lo + r() * (hi - lo);
    r.int = (lo, hi) => Math.floor(lo + r() * (hi - lo + 1));
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }

  const DAY = 86400000;
  const dayStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const weekdayFactor = (type, wd) => {
    const f = {
      restaurant: [0.78, 0.82, 0.88, 0.95, 1.22, 1.38, 1.08], cafe: [0.92, 1.02, 1.0, 1.0, 1.06, 1.18, 1.02],
      bar: [0.55, 0.6, 0.7, 0.92, 1.45, 1.7, 0.75], bakery: [0.95, 0.98, 0.97, 1.0, 1.08, 1.32, 1.12],
      fastfood: [0.86, 0.88, 0.9, 0.98, 1.2, 1.3, 1.08], catering: [0.6, 0.95, 1.05, 1.1, 1.3, 1.55, 0.5]
    }[type];
    return f[(wd + 6) % 7]; // Monday first
  };

  ABM.buildDemo = function (profile) {
    const T = C.types[profile.type];
    const size = C.sizes.find(s => s.id === profile.size) || C.sizes[2];
    const country = C.countries.find(c => c.name === profile.country) || C.countries[0];
    const r = rng(profile.businessName + profile.type + profile.size);
    const scale = size.scale;
    const now = new Date();
    const today = dayStart(now);
    const asOf = 0.62; // share of today's trading already done in the demo clock
    const [open, close] = T.hours;
    const asOfHour = Math.round(open + (close - open) * asOf);
    const D = { profile, T, size, country, now, today, asOf, asOfHour };

    /* ---------- money ---------- */
    D.cur = country.cur;
    D.money = huf => {
      const v = huf * country.rate;
      if (country.cur === 'HUF') return Math.round(v).toLocaleString('en-US') + ' HUF';
      const dec = Math.abs(v) < 100 ? 2 : 0;
      return new Intl.NumberFormat('en-GB', { style: 'currency', currency: country.cur, maximumFractionDigits: dec, minimumFractionDigits: dec }).format(v);
    };
    D.moneyShort = huf => {
      const v = huf * country.rate, a = Math.abs(v);
      const s = a >= 1e6 ? (v / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M' : a >= 1e4 ? Math.round(v / 1e3) + 'k' : Math.round(v).toLocaleString('en-US');
      return country.cur === 'HUF' ? s + ' HUF' : (new Intl.NumberFormat('en-GB', { style: 'currency', currency: country.cur }).formatToParts(0).find(p => p.type === 'currency').value) + s;
    };

    /* ---------- names ---------- */
    const pool = (country.name === 'Hungary' ? C.names.hu : C.names.intl).slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    let ni = 0;
    const nextName = () => { const n = pool[ni % pool.length]; ni++; return ni > pool.length ? n.split(' ')[0] + ' ' + String.fromCharCode(65 + (ni % 26)) + '.' : n; };
    const guestNames = (country.name === 'Hungary' ? C.names.hu : C.names.intl).map(n => n.split(' ')[0] + ' ' + n.split(' ')[1][0] + '.');

    /* ---------- revenue history (90 days) ---------- */
    const baseDaily = T.base * scale;
    D.daily = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today.getTime() - i * DAY);
      const trend = 0.9 + 0.1 * (89 - i) / 89;
      let rev = baseDaily * weekdayFactor(profile.type, d.getDay()) * trend * r.between(0.9, 1.1);
      if (i === 9) rev *= 0.78; // a visible dip the AI can explain
      const avgTicket = T.products.reduce((s, p) => s + p[2] * p[3], 0) / T.products.reduce((s, p) => s + p[3], 0) * (profile.type === 'catering' ? 60 : 2.1);
      D.daily.push({ date: d, revenue: Math.round(rev), orders: Math.max(1, Math.round(rev / avgTicket)) });
    }
    const todayFull = D.daily[89].revenue;
    D.daily[89].projected = todayFull;
    D.daily[89].revenue = Math.round(todayFull * asOf);
    D.daily[89].orders = Math.round(D.daily[89].orders * asOf);
    const y = D.daily[88];
    // force a clear "today ahead of yesterday" story like the brief
    const yCut = Math.round(D.daily[89].revenue / 1.124);
    D.todayInfo = { sofar: D.daily[89].revenue, yesterdayFull: y.revenue, yesterdaySameTime: yCut };

    // hourly profile for today and yesterday
    const hours = []; for (let h = open; h < close; h++) hours.push(h);
    const curve = hours.map((h, i) => { const x = i / (hours.length - 1); return 0.35 + Math.exp(-((x - 0.25) ** 2) / 0.02) * 0.6 + Math.exp(-((x - 0.72) ** 2) / 0.025) * 0.9; });
    const cs = curve.reduce((a, b) => a + b, 0);
    D.hourly = hours.map((h, i) => ({ h: h % 24, today: h < asOfHour ? Math.round(todayFull * curve[i] / cs * r.between(0.9, 1.1)) : null, yesterday: Math.round(y.revenue * curve[i] / cs * r.between(0.9, 1.1)) }));
    const hsum = D.hourly.reduce((s, x) => s + (x.today || 0), 0);
    D.hourly.forEach(x => { if (x.today != null) x.today = Math.round(x.today * D.todayInfo.sofar / hsum); });

    const sum = (a, b) => D.daily.slice(a, b).reduce((s, d) => s + d.revenue, 0);
    const wdToday = (today.getDay() + 6) % 7; // 0 = Monday
    D.week = { cur: sum(89 - wdToday, 90), prevSame: sum(82 - wdToday, 83), days: wdToday + 1 };
    D.last7 = sum(83, 90); D.prev7 = sum(76, 83);
    const dom = today.getDate();
    D.month = { cur: sum(90 - dom, 90), prevSame: sum(60 - dom, 60), days: dom };
    D.last30 = sum(60, 90); D.prev30 = sum(30, 60);

    /* ---------- products & channels ---------- */
    const wsum = T.products.reduce((s, p) => s + p[3], 0);
    const avgDay = D.daily.slice(60, 89).reduce((s, d) => s + d.revenue, 0) / 29;
    D.products = T.products.map(([name, cat, price, w, recipe], i) => {
      const daily = avgDay * (w / wsum) / price;
      return { id: 'p' + i, name, cat, price, recipe, dailyUnits: daily, units30: Math.round(daily * 30 * r.between(0.9, 1.1)), unitsToday: Math.round(daily * asOf * r.between(0.8, 1.2)), trend: r.between(-0.12, 0.22) };
    });
    D.products.forEach(p => { p.rev30 = p.units30 * p.price; });
    D.products.sort((a, b) => b.rev30 - a.rev30);
    D.channels = T.channels;

    /* ---------- finance ---------- */
    const monthRevenueEst = D.last30;
    D.staffCount = size.staff;
    D.finance = { revenue: D.month.cur, days: dom };

    /* ---------- staff ---------- */
    const roles = [];
    T.roles.forEach(([title, dept, n, pay, rate]) => roles.push({ title, dept, n, pay, rate }));
    const baseN = roles.reduce((s, x) => s + x.n, 0);
    const want = Math.max(2, size.staff - 1); // owner is not in the list
    D.staff = [];
    roles.forEach((ro, idx) => {
      let n = ro.pay === 'monthly' ? Math.max(1, Math.round(ro.n * Math.sqrt(want / baseN))) : Math.max(idx < 3 ? 1 : 0, Math.round(ro.n * want / baseN));
      if (size.staff <= 5 && ro.pay === 'monthly' && idx > 1) n = 0;
      for (let k = 0; k < n; k++) {
        const name = nextName();
        const hrs = ro.pay === 'monthly' ? 40 : r.pick([20, 30, 40, 40, 40]);
        D.staff.push({ id: 's' + D.staff.length, name, title: ro.title, dept: ro.dept, pay: ro.pay, rate: Math.round(ro.rate * r.between(0.95, 1.08) / (ro.pay === 'monthly' ? 1000 : 10)) * (ro.pay === 'monthly' ? 1000 : 10), hours: hrs, start: new Date(today.getTime() - r.int(60, 2200) * DAY), contract: hrs >= 40 ? 'Full-time' : 'Part-time', phone: '+36 30 ' + r.int(100, 999) + ' ' + r.int(1000, 9999) });
      }
    });
    while (D.staff.length > want) { const i = D.staff.findLastIndex(s => s.pay === 'hourly'); D.staff.splice(i, 1); }
    // managers and inventory employee
    const mgr = D.staff.find(s => s.pay === 'monthly' && /manager|supervisor/i.test(s.title)) || D.staff.find(s => s.pay === 'monthly') || D.staff[0];
    mgr.role = 'manager';
    let inv = D.staff.find(s => s.title === T.invRole && s !== mgr) || D.staff.find(s => s !== mgr);
    inv.role = 'inventory';
    D.staff.forEach(s => { s.role = s.role || 'staff'; });
    D.manager = mgr; D.invEmployee = inv;
    D.owner = { name: profile.fullName, email: profile.email };

    // monthly payroll estimate
    D.staff.forEach(s => { s.monthHours = Math.round(s.hours * 4.33 * r.between(0.92, 1.04)); s.verifiedHours = Math.round(s.monthHours * dom / 30.4 * r.between(0.94, 1.02)); s.estGross = s.pay === 'monthly' ? s.rate : s.rate * s.monthHours; s.estToDate = s.pay === 'monthly' ? Math.round(s.rate * dom / 30.4) : s.rate * s.verifiedHours; });
    const payroll = D.staff.reduce((s, x) => s + x.estGross, 0);

    // expenses (month estimate, HUF). Actual = invoices/records in, Estimated = not yet confirmed.
    const foodCostPct = T.foodCost * r.between(0.97, 1.06);
    D.expenses = [
      { name: 'Food & drink purchases', value: Math.round(monthRevenueEst * foodCostPct), status: 'actual' },
      { name: 'Salaries (estimated, gross)', value: Math.round(payroll * 1.13), status: 'estimate' },
      { name: 'Rent', value: Math.round(1400000 * Math.sqrt(scale) / 100) * 100, status: 'actual' },
      { name: 'Utilities', value: Math.round(monthRevenueEst * 0.045 / 100) * 100, status: 'estimate' },
      { name: 'Delivery platform fees', value: Math.round(monthRevenueEst * T.channels.deliv * 0.27 / 100) * 100, status: 'actual' },
      { name: 'Other operating costs', value: Math.round(monthRevenueEst * 0.04 / 100) * 100, status: 'actual' }
    ].filter(e => e.value > 0);
    D.expenseTotal = D.expenses.reduce((s, e) => s + e.value, 0);
    D.profitEst = monthRevenueEst - D.expenseTotal;
    D.foodCostPct = foodCostPct;
    D.revenue30 = monthRevenueEst;

    /* ---------- inventory ---------- */
    const tomorrow = new Date(today.getTime() + DAY);
    const tf = weekdayFactor(profile.type, tomorrow.getDay()) / weekdayFactor(profile.type, today.getDay());
    D.inventory = Object.entries(T.ingredients).map(([id, [name, unit, price, cat]]) => {
      let daily = D.products.reduce((s, p) => s + (p.recipe[id] || 0) * p.dailyUnits, 0);
      if (!daily) daily = avgDay / 400000 * (unit === 'pcs' ? 60 : 1.5); // consumables not in recipes
      const tomorrowNeed = daily * weekdayFactor(profile.type, tomorrow.getDay()) / (D.daily.slice(60, 89).reduce((s, d) => s + weekdayFactor(profile.type, d.date.getDay()), 0) / 29);
      let stock = daily * r.between(2.2, 6.5);
      if (id === T.hero) stock = tomorrowNeed * 0.57;
      const rd = v => unit === 'pcs' ? Math.round(v) : Math.round(v * 10) / 10;
      return { id, name, unit, price, cat, supplier: T.suppliers[cat], daily: rd(daily), tomorrow: rd(tomorrowNeed), stock: rd(stock), par: rd(daily * 4), usedBy: D.products.filter(p => p.recipe[id]).map(p => ({ name: p.name, qty: p.recipe[id] })) };
    });
    // a second low item
    const others = D.inventory.filter(i => i.id !== T.hero && i.usedBy.length);
    const low2 = others[Math.floor(r() * others.length)];
    low2.stock = Math.round(low2.daily * 1.3 * (low2.unit === 'pcs' ? 1 : 10)) / (low2.unit === 'pcs' ? 1 : 10);
    D.hero = D.inventory.find(i => i.id === T.hero);
    D.inventory.forEach(i => { i.days = i.stock / Math.max(i.daily, 0.0001); i.statusKey = i.stock < i.tomorrow ? 'short' : i.days < 2 ? 'low' : 'ok'; });

    // last weekly physical count (by the designated inventory employee)
    const lastCountDate = new Date(today.getTime() - ((wdToday + 1) % 7 + 1) * DAY);
    lastCountDate.setHours(21, 40, 0, 0);
    D.lastCount = { date: lastCountDate, by: inv.name, approvedBy: null, lines: D.inventory.map((i, k) => {
      const expected = Math.round(i.par * r.between(0.8, 1.3) * 10) / 10;
      let varPct = r.between(-0.05, 0.03);
      if (k === 1 || k === 4) varPct = -r.between(0.12, 0.19);
      const counted = i.unit === 'pcs' ? Math.round(expected * (1 + varPct)) : Math.round(expected * (1 + varPct) * 10) / 10;
      const diff = counted - expected;
      return { id: i.id, name: i.name, unit: i.unit, expected: i.unit === 'pcs' ? Math.round(expected) : expected, counted, diff, value: Math.round(diff * i.price), pct: diff / expected };
    }) };
    D.lastCount.significant = D.lastCount.lines.filter(l => Math.abs(l.pct) >= 0.1);

    // waste log
    const reasons = ['Expired', 'Damaged on delivery', 'Kitchen error', 'Dropped / spilled', 'Customer return'];
    D.waste = [];
    for (let k = 0; k < 9; k++) {
      const it = r.pick(D.inventory.filter(i => i.usedBy.length));
      const qty = it.unit === 'pcs' ? r.int(1, 8) : Math.round(r.between(0.2, 2.2) * 10) / 10;
      D.waste.push({ date: new Date(today.getTime() - r.int(0, 13) * DAY - r.int(1, 10) * 3600000), item: it.name, unit: it.unit, qty, reason: r.pick(reasons), value: Math.round(qty * it.price), by: r() < 0.6 ? inv.name : mgr.name });
    }
    D.waste.sort((a, b) => b.date - a.date);

    // inventory change history
    D.invHistory = [
      { at: lastCountDate, who: inv.name, what: 'Weekly physical count recorded (' + D.inventory.length + ' items)' },
      { at: new Date(lastCountDate.getTime() + 13 * 3600000), who: mgr.name, what: 'Reviewed count; ' + D.lastCount.significant.length + ' discrepancies waiting for approval' },
      { at: new Date(today.getTime() - 2 * DAY + 9 * 3600000), who: inv.name, what: 'Delivery recorded: ' + D.inventory[0].name + ' +' + Math.round(D.inventory[0].par) + ' ' + D.inventory[0].unit },
      { at: new Date(today.getTime() - DAY + 15 * 3600000), who: mgr.name, what: 'Waste recorded: ' + D.waste[0].item + ' ' + D.waste[0].qty + ' ' + D.waste[0].unit },
      { at: new Date(today.getTime() + 8 * 3600000), who: 'ABM (automatic)', what: 'Theoretical stock updated from ' + D.daily[88].orders + ' POS sales and recipes' }
    ].sort((a, b) => b.at - a.at);

    /* ---------- suppliers & purchase orders ---------- */
    const supNames = [...new Set(Object.values(T.suppliers))];
    D.suppliers = supNames.map((name, k) => {
      const items = D.inventory.filter(i => i.supplier === name);
      const spend = items.reduce((s, i) => s + i.daily * 30 * i.price, 0);
      return { id: 'sup' + k, name, items, lead: r.pick([1, 1, 2, 2, 3]), contact: nextNameContact(r, pool, k), phone: '+36 1 ' + r.int(200, 999) + ' ' + r.int(1000, 9999), email: 'orders@' + name.toLowerCase().replace(/[^a-z]+/g, '') + '.example', spend: Math.round(spend), lastDelivery: new Date(today.getTime() - r.int(1, 6) * DAY), rating: Math.round(r.between(4.1, 4.9) * 10) / 10, onTime: r.int(86, 99) };
    }).filter(s => s.items.length);
    D.pos = [];
    D.suppliers.slice(0, 4).forEach((s, k) => {
      const lines = s.items.slice(0, 3).map(i => ({ id: i.id, name: i.name, unit: i.unit, qty: i.unit === 'pcs' ? Math.round(i.par) : Math.round(i.par * 10) / 10, price: i.price }));
      D.pos.push({ id: 'PO-' + (2040 + k), supplier: s.name, lines, total: lines.reduce((a, l) => a + l.qty * l.price, 0), status: ['Delivered', 'Delivered', 'Sent (simulated)', 'Delivered'][k], date: new Date(today.getTime() - (k * 2 + 1) * DAY), by: mgr.name });
    });

    // weekly food cost & waste trend
    D.foodWeeks = []; for (let k = 11; k >= 0; k--) D.foodWeeks.push({ label: 'W-' + k, actual: foodCostPct * r.between(0.94, 1.08), theoretical: T.foodCost * r.between(0.97, 1.01), waste: r.between(0.012, 0.03) });
    D.foodWeeks[11].label = 'This week';

    /* ---------- orders today ---------- */
    const statuses = ['New', 'Preparing', 'Ready', 'Completed'];
    const chanKeys = Object.entries(T.channels).filter(([, v]) => v > 0);
    D.orders = [];
    const nOrders = Math.min(60, Math.max(14, Math.round(D.daily[89].orders)));
    for (let k = 0; k < nOrders; k++) {
      const t = new Date(today.getTime() + (open + (asOfHour - open) * (k / nOrders)) * 3600000 + r.int(0, 50) * 60000);
      let x = r(), ch = chanKeys[0][0];
      for (const [key, v] of chanKeys) { if (x < v) { ch = key; break; } x -= v; }
      const items = []; const n = profile.type === 'catering' ? 1 : r.int(1, 4);
      for (let j = 0; j < n; j++) { const p = r.pick(D.products.slice(0, 8)); const q = profile.type === 'catering' ? r.int(20, 180) : r.int(1, 2); items.push({ name: p.name, qty: q, price: p.price }); }
      const age = nOrders - k;
      const st = age <= 3 ? 'New' : age <= 7 ? 'Preparing' : age <= 9 ? 'Ready' : 'Completed';
      D.orders.push({ id: '#' + (4100 + k), time: t, channel: ch, items, total: items.reduce((a, i) => a + i.qty * i.price, 0), status: st, table: ch === 'dine' && T.tables ? 'T' + r.int(1, T.tables) : null, platform: ch === 'deliv' ? r.pick(['Wolt', 'Foodora', 'Own website']) : null });
    }
    D.orders.reverse();
    D.orderStatuses = statuses;

    /* ---------- tables & reservations / events ---------- */
    D.tables = [];
    for (let k = 1; k <= Math.round(T.tables * Math.min(1.8, Math.sqrt(scale))); k++) {
      const seats = r.pick([2, 2, 4, 4, 4, 6]);
      D.tables.push({ id: 'T' + k, seats, zone: k % 5 === 0 ? 'Terrace' : k % 3 === 0 ? 'Window' : 'Main room', status: r.pick(['free', 'free', 'occupied', 'occupied', 'reserved', 'cleaning']) });
    }
    D.reservations = [];
    if (T.events) {
      const evTypes = ['Wedding', 'Corporate lunch', 'Birthday party', 'Conference coffee break', 'Gala dinner', 'Christening'];
      for (let k = 0; k < 9; k++) {
        const d = new Date(today.getTime() + r.int(0, 20) * DAY); d.setHours(r.pick([10, 12, 13, 17, 18, 19]), 0, 0, 0);
        const guests = r.int(25, 220);
        const pk = r.pick(D.products);
        D.reservations.push({ id: 'EV' + k, name: r.pick(evTypes), client: r.pick(guestNames), time: d, size: guests, menu: pk.name, value: guests * pk.price, status: r.pick(['Confirmed', 'Confirmed', 'Deposit paid', 'Enquiry']), venue: r.pick(['Client office, District V', 'Garden venue, Szentendre', 'Hotel ballroom', 'Community hall, District XI']) });
      }
      D.reservations.sort((a, b) => a.time - b.time);
    } else {
      const nRes = T.reservations ? Math.round(10 * Math.sqrt(scale)) : 3;
      for (let k = 0; k < nRes; k++) {
        const d = new Date(today); d.setHours(r.int(Math.max(open, asOfHour - 1), Math.min(close, 24) - 1), r.pick([0, 15, 30, 45]), 0, 0);
        D.reservations.push({ id: 'R' + k, name: r.pick(guestNames), time: d, size: r.pick([2, 2, 3, 4, 4, 5, 6, 8]), table: null, status: d.getHours() < asOfHour ? 'Seated' : 'Booked', note: r() < 0.3 ? r.pick(['Birthday', 'Window seat please', 'High chair', 'Vegetarian', 'Anniversary']) : '' });
      }
      D.reservations.sort((a, b) => a.time - b.time);
      const free = D.tables.filter(t => t.status !== 'occupied');
      D.reservations.forEach((rv, k) => { const t = free[k % Math.max(1, free.length)]; rv.table = t ? t.id : null; });
    }

    /* ---------- reviews ---------- */
    const months = []; for (let k = 11; k >= 0; k--) { const d = new Date(today.getFullYear(), today.getMonth() - k, 1); months.push(d); }
    D.ratingTrend = months.map((d, k) => ({ d, avg: Math.min(4.9, 4.25 + k * 0.025 + r.between(-0.08, 0.08) - (k === 11 ? 0.12 : 0)), n: r.int(8, 22) }));
    const totalReviews = Math.round(260 * Math.sqrt(scale) + r.int(0, 40));
    D.reviewStats = { rating: 4.5, total: totalReviews, newMonth: r.int(14, 26), dist: [0.64, 0.19, 0.07, 0.04, 0.06] };
    const revTexts = [];
    T.praise.forEach(p => revTexts.push({ rating: r.pick([5, 5, 4]), text: p + '. ' + r.pick(['Will definitely come back!', 'Highly recommended.', 'One of our favourites.', 'Thank you!', '']) }));
    T.complaints.forEach(c => revTexts.push({ rating: r.pick([2, 3, 2, 1]), text: c + '. ' + r.pick(['Disappointing this time.', 'Otherwise it was fine.', 'Please improve this.', 'Expected better.']) }));
    revTexts.push({ rating: 2, text: T.complaints[0] + ' again — we waited a long time. Food was good though.' });
    revTexts.push({ rating: 3, text: T.complaints[0] + '. Staff seemed overwhelmed on Saturday.' });
    D.reviews = revTexts.map((x, k) => ({ id: 'rv' + k, author: r.pick(guestNames), rating: x.rating, text: x.text.trim(), date: new Date(today.getTime() - r.int(0, 27) * DAY - r.int(1, 20) * 3600000), replied: x.rating >= 4 ? r() < 0.5 : false, source: 'Google' }));
    D.reviews.sort((a, b) => b.date - a.date);
    D.themes = {
      complaints: T.complaints.map((c, k) => ({ label: c, n: [9, 6, 4, 3][k] || 2 })),
      praise: T.praise.slice(0, 4).map((c, k) => ({ label: c, n: [31, 24, 18, 12][k] }))
    };

    /* ---------- social ---------- */
    const igF = Math.round(8450 * Math.pow(scale, 0.6)), fbF = Math.round(5200 * Math.pow(scale, 0.6));
    const mkPlatform = (followers, growth, kind) => {
      const series = []; let f = followers - growth * 3;
      for (let k = 89; k >= 0; k--) { f += growth / 30 * r.between(0.4, 1.6); series.push({ d: new Date(today.getTime() - k * DAY), followers: Math.round(f), reach: Math.round(followers * r.between(0.18, 0.42) * (k === 8 || k === 9 || k === 10 ? 0.55 : 1)), interactions: 0 }); }
      series.forEach(s => { s.interactions = Math.round(s.reach * r.between(0.055, 0.085)); });
      series[89].followers = followers;
      const posts = T.posts.map((title, k) => {
        const isReel = /^Reel/.test(title) && kind === 'ig';
        const reach = Math.round(followers * (isReel ? r.between(0.9, 3.2) : r.between(0.25, 0.8)));
        const likes = Math.round(reach * r.between(0.04, 0.09)), comments = Math.round(likes * r.between(0.03, 0.08)), shares = Math.round(likes * r.between(0.05, 0.2)), saves = Math.round(likes * r.between(0.05, 0.25));
        return { id: kind + k, title: kind === 'fb' ? title.replace(/^Reel/, 'Video') : title, type: title.split(':')[0].replace('Reel', kind === 'fb' ? 'Video' : 'Reel'), date: new Date(today.getTime() - (k * 4 + r.int(0, 3)) * DAY), reach, views: Math.round(reach * (isReel ? 1.6 : 1.1)), likes, comments, shares, saves, er: (likes + comments + shares + saves) / reach };
      });
      return { followers, growth, series, posts };
    };
    D.social = { ig: mkPlatform(igF, Math.round(420 * Math.pow(scale, 0.5)), 'ig'), fb: mkPlatform(fbF, Math.round(160 * Math.pow(scale, 0.5)), 'fb') };

    /* ---------- feedback ---------- */
    const fbSources = ['QR code at table', 'Email', 'Noted by staff', 'Website form'];
    D.feedback = [
      ...T.complaints.slice(0, 3).map((c, k) => ({ text: c + '.', type: 'Complaint', cat: ['Service speed', 'Capacity', 'Quality'][k] })),
      { text: 'Could you add more vegan options?', type: 'Suggestion', cat: 'Menu' },
      { text: 'Please accept card payments for small amounts at the counter.', type: 'Suggestion', cat: 'Payment' },
      { text: T.praise[1] + ' — thank you!', type: 'Compliment', cat: 'Staff' },
      { text: T.praise[0] + '.', type: 'Compliment', cat: 'Quality' },
      { text: T.complaints[0] + ' — second time this month.', type: 'Complaint', cat: 'Service speed' }
    ].map((f, k) => ({ ...f, id: 'fb' + k, source: r.pick(fbSources), date: new Date(today.getTime() - r.int(0, 20) * DAY), status: k < 3 ? 'New' : k < 5 ? 'In progress' : 'Resolved' }));
    D.feedback.sort((a, b) => b.date - a.date);

    /* ---------- schedule, attendance, time off ---------- */
    const monday = new Date(today.getTime() - wdToday * DAY);
    D.monday = monday;
    const shiftTemplates = [[open, open + 8], [Math.max(open, close - 8), close], [open + 2, open + 8], [close - 6, close]];
    D.shifts = {};
    D.staff.forEach((s, k) => {
      const days = s.hours >= 40 ? 5 : s.hours >= 30 ? 4 : 3;
      const off = new Set(); while (off.size < 7 - days) off.add(r.int(0, 6));
      D.shifts[s.id] = [0, 1, 2, 3, 4, 5, 6].map(d => off.has(d) ? null : (() => { const t = shiftTemplates[(k + d) % shiftTemplates.length]; return { from: t[0] % 24, to: t[1] % 24 }; })());
    });
    // make sure today has people, and one absence
    const onToday = D.staff.filter(s => D.shifts[s.id][wdToday]);
    D.attendance = onToday.map((s, k) => {
      const sh = D.shifts[s.id][wdToday];
      const started = sh.from < asOfHour || (sh.from > sh.to && false);
      const late = k === 1 ? r.int(9, 18) : 0;
      const absent = k === 3 && onToday.length > 5;
      const inT = new Date(today.getTime() + sh.from * 3600000 + (late - r.int(0, 6)) * 60000);
      return { id: s.id, name: s.name, title: s.title, shift: sh, status: absent ? 'Absent' : started ? 'Clocked in' : 'Not started', in: started && !absent ? inT : null, out: null, late, recordedBy: started && !absent ? mgr.name : null, recordedAt: started && !absent ? new Date(inT.getTime() + r.int(1, 4) * 60000) : null };
    });
    D.absent = D.attendance.find(a => a.status === 'Absent');
    D.audit = [
      { at: new Date(today.getTime() - DAY + 23 * 3600000), who: mgr.name, emp: D.staff[2 % D.staff.length].name, field: 'Clock-out', from: '22:00', to: '22:45', reason: 'Stayed to close the kitchen' },
      { at: new Date(today.getTime() - 2 * DAY + 10 * 3600000), who: mgr.name, emp: D.staff[4 % D.staff.length].name, field: 'Clock-in', from: '—', to: '09:05', reason: 'Forgot to record at arrival; confirmed on CCTV log' },
      { at: new Date(today.getTime() - 4 * DAY + 18 * 3600000), who: profile.fullName, emp: D.staff[1 % D.staff.length].name, field: 'Clock-in', from: '14:20', to: '14:00', reason: 'Owner correction: shift started early for delivery' }
    ];
    D.attendance.filter(a => a.recordedBy).forEach(a => D.audit.unshift({ at: a.recordedAt, who: mgr.name, emp: a.name, field: 'Clock-in', from: '—', to: hhmm(a.in), reason: 'Recorded at arrival' }));
    D.audit.sort((a, b) => b.at - a.at);
    const toReq = D.staff.filter(s => s.role === 'staff').slice(0, 3);
    D.timeoff = toReq.map((s, k) => { const f = new Date(today.getTime() + (k * 5 + 6) * DAY); return { id: 'to' + k, staff: s.id, name: s.name, from: f, to: new Date(f.getTime() + (k + 1) * DAY), reason: ['Family event', 'Exam', 'Holiday'][k], status: k === 2 ? 'Approved' : 'Pending' }; });

    /* ---------- approvals (shared across departments) ---------- */
    const heroOrderQty = D.hero.unit === 'pcs' ? Math.ceil(D.hero.tomorrow - D.hero.stock) : Math.ceil((D.hero.tomorrow - D.hero.stock) * 10) / 10;
    D.approvals = [];
    D.addApproval = a => { a.id = a.id || 'ap' + Math.random().toString(36).slice(2, 8); a.created = a.created || new Date(); a.status = 'pending'; D.approvals.unshift(a); return a; };
    D.addApproval({ kind: 'inventory', dept: 'operations', title: D.lastCount.significant.length + ' stock discrepancies from the weekly count', detail: 'Counted by ' + inv.name + '. ' + D.lastCount.significant.map(l => l.name + ' ' + Math.round(l.pct * 100) + '%').join(', ') + '.', value: D.lastCount.significant.reduce((s, l) => s + l.value, 0), link: 'operations-inventory' });
    const negRev = D.reviews.find(x => x.rating <= 2 && !x.replied);
    if (negRev) D.addApproval({ kind: 'review', dept: 'customers', ref: negRev.id, title: 'Reply to ' + negRev.author + '’s ' + negRev.rating + '-star Google review', detail: 'Draft by ABM: “' + draftReply(negRev, profile) + '”', link: 'customers-reviews' });
    const to0 = D.timeoff.find(t => t.status === 'Pending');
    if (to0) D.addApproval({ kind: 'timeoff', dept: 'staff', ref: to0.id, title: 'Time off: ' + to0.name, detail: fmtD(to0.from) + ' – ' + fmtD(to0.to) + ' · ' + to0.reason, link: 'staff-shifts' });
    D.addApproval({ kind: 'expense', dept: 'general', title: 'Unusual expense: equipment repair', detail: 'Invoice from a service company, ' + D.money(Math.round(186000 * Math.sqrt(scale) / 1000) * 1000) + ', 2.4× the usual monthly repair spend. Confirm it is expected.', value: Math.round(186000 * Math.sqrt(scale) / 1000) * 1000, link: 'general' });
    D.heroOrderQty = heroOrderQty;

    /* ---------- proactive notifications ---------- */
    const heroSup = D.suppliers.find(s => s.name === D.hero.supplier);
    D.notifications = [
      { dept: 'operations', level: 'warn', title: D.hero.name + ' will run short tomorrow', text: 'Stock ' + q(D.hero.stock, D.hero.unit) + ', expected need ' + q(D.hero.tomorrow, D.hero.unit) + '. ' + (heroSup ? heroSup.name + ' delivers in ' + heroSup.lead + ' day' + (heroSup.lead > 1 ? 's' : '') + '.' : ''), link: 'operations-inventory', ask: 'Do we have enough ' + D.hero.name.toLowerCase() + ' for tomorrow?' },
      { dept: 'operations', level: 'warn', title: D.lastCount.significant.length + ' stock discrepancies need review', text: 'From the weekly count by ' + inv.name + '.', link: 'operations-inventory' },
      D.absent ? { dept: 'staff', level: 'warn', title: D.absent.name + ' has not arrived', text: 'Scheduled ' + pad(D.absent.shift.from) + ':00–' + pad(D.absent.shift.to) + ':00 as ' + D.absent.title.toLowerCase() + '.', link: 'staff-attendance', ask: 'Who is working today?' } : null,
      { dept: 'customers', level: 'info', title: 'More negative reviews this month', text: '“' + T.complaints[0] + '” mentioned in ' + D.themes.complaints[0].n + ' reviews.', link: 'customers-reviews', ask: 'What are customers complaining about?' },
      { dept: 'general', level: 'info', title: 'Revenue dip 9 days ago explained', text: 'Revenue was 22% under the usual ' + dayName(D.daily[80].date) + '. Fewer orders between 18:00 and 21:00.', link: 'general' },
      { dept: 'customers', level: 'info', title: 'Instagram reach fell last week', text: 'Fewer posts were published (1 vs. 3 the week before).', link: 'customers-social', ask: 'Why did engagement decrease last week?' }
    ].filter(Boolean).map((n, k) => ({ ...n, id: 'n' + k, time: new Date(now.getTime() - (k * 47 + 6) * 60000), read: false }));

    return D;
  };

  function nextNameContact(r, pool, k) { return pool[(pool.length - 1 - k) % pool.length].split(' ')[0]; }
  function pad(n) { return String(n % 24).padStart(2, '0'); }
  function hhmm(d) { return pad(d.getHours()) + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function fmtD(d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function dayName(d) { return d.toLocaleDateString('en-GB', { weekday: 'long' }); }
  function q(v, u) { return (u === 'pcs' ? Math.round(v) : (Math.round(v * 10) / 10)) + ' ' + u; }
  function draftReply(rv, p) {
    return 'Dear ' + rv.author.split(' ')[0] + ', thank you for your honest feedback, and we are sorry your visit was not what you expected. We have shared your comments with the team and are working on it. We would love to welcome you back at ' + p.businessName + '.';
  }
  ABM.draftReply = draftReply;
  ABM.util = { pad, hhmm, fmtD, dayName, q };
})();
