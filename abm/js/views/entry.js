/* ABM — entry flow: industry selection, Coming Soon, 4-step onboarding, preparation. */
(function () {
  const { esc, $, $$ } = ABM.h;
  const C = ABM.catalog;
  ABM.entry = {};

  /* ---------- industry selection ---------- */
  ABM.entry.start = () => `
  <div class="entry">
    <header class="entry-top"><img src="assets/abm-logo.png" alt="ABM" class="logo-main"><span class="entry-by">AI Business Manager · by 23 Team</span></header>
    <section class="hero">
      <div class="hero-text">
        <h1>Your whole business, one manager that never sleeps.</h1>
        <p>ABM brings your finances, operations, customers and staff into one place, with an AI assistant that understands all of it. Choose your industry to open a personalised demo.</p>
      </div>
      <div class="hero-art" aria-hidden="true">${heroArt()}</div>
    </section>
    <h2 class="entry-h">Choose your industry</h2>
    <div class="ind-grid">
      ${C.industries.map(i => `
        <button class="ind ${i.status === 'available' ? 'avail' : ''}" data-ind="${i.id}">
          <span class="ind-ic">${ABM.icon(i.icon)}</span>
          <span class="ind-name">${esc(i.name)}</span>
          <span class="ind-blurb">${esc(i.blurb)}</span>
          <span class="ind-status ${i.status}">${i.status === 'available' ? 'Available now' : 'Coming soon'}</span>
          ${i.status === 'available' ? `<span class="ind-go">${ABM.icon('arrow')}</span>` : ''}
        </button>`).join('')}
    </div>
    <footer class="entry-foot">Version 1 prototype · All figures inside the demo are sample data.</footer>
  </div>`;

  function heroArt() {
    // a miniature of the app: four department tiles around the AI
    const tiles = [['general', 'General'], ['operations', 'Operations'], ['customers', 'Customers'], ['staff', 'Staff']];
    return `<div class="mini">
      ${tiles.map(([ic, l], k) => `<div class="mini-t t${k}">${ABM.icon(ic)}<span>${l}</span><i style="width:${[72, 54, 86, 63][k]}%"></i></div>`).join('')}
      <div class="mini-ai">${ABM.icon('chat')}<span>ABM AI</span></div>
      <svg class="mini-lines" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M200 150L90 70M200 150L310 70M200 150L90 230M200 150L310 230"/></svg>
    </div>`;
  }

  ABM.entry.mountStart = el => {
    $$('[data-ind]', el).forEach(b => b.addEventListener('click', () => {
      const ind = C.industries.find(i => i.id === b.dataset.ind);
      location.hash = ind.status === 'available' ? 'setup' : 'soon-' + ind.id;
    }));
  };

  /* ---------- coming soon ---------- */
  ABM.entry.soon = id => {
    const i = C.industries.find(x => x.id === id) || C.industries[1];
    return `<div class="entry soon">
      <header class="entry-top"><button class="btn ghost sm" data-goto="start">${ABM.icon('back')} All industries</button><img src="assets/abm-logo.png" alt="ABM" class="logo-sm"></header>
      <div class="soon-card">
        <span class="soon-ic">${ABM.icon(i.icon)}</span>
        <span class="ind-status soon">Coming soon</span>
        <h1>${esc(i.name)}</h1>
        <p>We are preparing ABM for ${esc(i.name.toLowerCase())}: the same four departments and AI assistant, with terminology, data and workflows built for your type of business.</p>
        <h4>Will include</h4>
        <ul class="chips">${i.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <form class="notify" novalidate>
          <label for="nmail">Get notified when it launches</label>
          <div class="inline"><input id="nmail" type="email" placeholder="you@business.com" autocomplete="email"><button class="btn primary">Notify me</button></div>
          <small class="err" hidden>Please enter a valid email address.</small>
          <small class="ok" hidden>Thank you. In this demo nothing is sent; your request is noted for the 23 Team.</small>
        </form>
        <button class="btn link" data-goto="setup">Try the Food & Beverage demo instead ${ABM.icon('arrow')}</button>
      </div>
    </div>`;
  };
  ABM.entry.mountSoon = el => {
    const f = $('form', el);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const ok = validEmail($('#nmail', f).value);
      $('.err', f).hidden = ok; $('.ok', f).hidden = !ok;
    });
  };

  const validEmail = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

  /* ---------- onboarding ---------- */
  const draft = { step: 1, type: null, businessName: '', country: 'Hungary', city: '', size: null, fullName: '', email: '' };
  const steps = ['Establishment', 'Business', 'Team size', 'Contact'];

  ABM.entry.setup = () => {
    const s = draft.step;
    let body = '';
    if (s === 1) body = `
      <h1>What type of food business do you operate?</h1>
      <div class="opt-grid">${Object.entries(C.types).map(([id, t]) => `<button class="opt ${draft.type === id ? 'on' : ''}" data-type="${id}" aria-pressed="${draft.type === id}"><span class="opt-ic">${ABM.icon(t.icon)}</span><span>${esc(t.label)}</span><span class="tick">${ABM.icon('check')}</span></button>`).join('')}</div>`;
    if (s === 2) body = `
      <h1>Tell us about your business</h1>
      <div class="form">
        <label>Business name<input id="f-name" value="${esc(draft.businessName)}" placeholder="e.g. Kert Bistro" autocomplete="organization"></label>
        <label>Country<select id="f-country">${C.countries.map(c => `<option ${c.name === draft.country ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label>City<input id="f-city" value="${esc(draft.city)}" placeholder="e.g. Budapest" autocomplete="address-level2"></label>
      </div>`;
    if (s === 3) body = `
      <h1>How many employees work in your business?</h1>
      <div class="opt-grid size">${C.sizes.map(z => `<button class="opt ${draft.size === z.id ? 'on' : ''}" data-size="${z.id}" aria-pressed="${draft.size === z.id}"><strong>${esc(z.label)}</strong><span>employees</span><span class="tick">${ABM.icon('check')}</span></button>`).join('')}</div>`;
    if (s === 4) body = `
      <h1>Who should we prepare this for?</h1>
      <div class="form">
        <label>Full name<input id="f-full" value="${esc(draft.fullName)}" placeholder="Your name" autocomplete="name"></label>
        <label>Email address<input id="f-email" type="email" value="${esc(draft.email)}" placeholder="you@business.com" autocomplete="email"></label>
        <p class="fine">Used only to personalise this demo. Nothing is sent anywhere in this prototype.</p>
      </div>`;
    return `<div class="entry onb">
      <header class="entry-top"><button class="btn ghost sm" data-back>${ABM.icon('back')} ${s === 1 ? 'Industries' : 'Back'}</button><img src="assets/abm-logo.png" alt="ABM" class="logo-sm"></header>
      <div class="onb-card">
        <ol class="steps">${steps.map((l, k) => `<li class="${k + 1 < s ? 'done' : k + 1 === s ? 'on' : ''}"><span>${k + 1 < s ? ABM.icon('check') : k + 1}</span>${l}</li>`).join('')}</ol>
        <div class="onb-body">${body}<p class="err" id="onb-err" hidden></p></div>
        <footer class="onb-foot"><span class="step-n">Step ${s} of 4</span><button class="btn primary lg" data-next>${s === 4 ? 'Prepare my demo' : 'Continue'} ${ABM.icon('arrow')}</button></footer>
      </div>
    </div>`;
  };

  ABM.entry.mountSetup = el => {
    const rerender = () => ABM.render();
    const err = m => { const e = $('#onb-err', el); e.textContent = m; e.hidden = !m; };
    $$('[data-type]', el).forEach(b => b.addEventListener('click', () => { draft.type = b.dataset.type; rerender(); }));
    $$('[data-size]', el).forEach(b => b.addEventListener('click', () => { draft.size = b.dataset.size; rerender(); }));
    const keep = () => {
      if (draft.step === 2) { draft.businessName = $('#f-name', el).value.trim(); draft.country = $('#f-country', el).value; draft.city = $('#f-city', el).value.trim(); }
      if (draft.step === 4) { draft.fullName = $('#f-full', el).value.trim(); draft.email = $('#f-email', el).value.trim(); }
    };
    $('[data-back]', el).addEventListener('click', () => { keep(); if (draft.step === 1) location.hash = 'start'; else { draft.step--; rerender(); } });
    $('[data-next]', el).addEventListener('click', () => {
      keep();
      const s = draft.step;
      if (s === 1 && !draft.type) return err('Choose the type that fits your business best.');
      if (s === 2 && (!draft.businessName || !draft.city)) return err('Please fill in the business name and city.');
      if (s === 3 && !draft.size) return err('Choose a team size.');
      if (s === 4) {
        if (!draft.fullName) return err('Please enter your full name.');
        if (!validEmail(draft.email)) return err('Please enter a valid email address, like name@business.com.');
        const profile = { type: draft.type, businessName: draft.businessName, country: draft.country, city: draft.city, size: draft.size, fullName: draft.fullName, email: draft.email, industry: 'food', created: Date.now() };
        ABM.setProfile(profile);
        location.hash = 'preparing';
        return;
      }
      draft.step++; rerender();
    });
    $$('input', el).forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-next]', el).click(); }));
  };
  ABM.entry.resetDraft = () => Object.assign(draft, { step: 1, type: null, businessName: '', country: 'Hungary', city: '', size: null, fullName: '', email: '' });

  /* ---------- preparation ---------- */
  ABM.entry.preparing = () => {
    const p = ABM.state.profile;
    const t = C.types[p.type];
    const tasks = ['Loading sample ' + (p.type === 'cafe' ? 'café' : t.label.toLowerCase().split(' ')[0]) + ' menu and recipes', 'Building inventory and suppliers', 'Setting up staff, shifts and roles', 'Connecting reviews and social media (demo)', 'Teaching your AI assistant about ' + p.businessName];
    return `<div class="prep">
      <img src="assets/abm-logo.png" alt="ABM" class="logo-main">
      <h1>Preparing your business environment…</h1>
      <p>${esc(p.businessName)} · ${esc(t.label)} · ${esc(p.city)}, ${esc(p.country)}</p>
      <div class="prep-bar"><i></i></div>
      <ul class="prep-list">${tasks.map((x, k) => `<li style="--d:${k * 0.55}s">${ABM.icon('check')}${esc(x)}</li>`).join('')}</ul>
    </div>`;
  };
  ABM.entry.mountPreparing = () => {
    setTimeout(() => { if (location.hash === '#preparing') { ABM.state.welcome = true; location.hash = 'general'; } }, 3400);
  };
})();
