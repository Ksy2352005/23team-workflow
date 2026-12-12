/* ABM — Customer Management: reviews & reputation, social media performance, customer feedback. */
(function () {
  const { esc, $, $$, pct, num, date } = ABM.h;
  const { kpi, card, seg, pill, aiNote, tabs, demo } = ABM.ui;
  const ch = ABM.chart, col = ABM.colors;
  const st = { rf: 'all', platform: 'ig', period: '30', ff: 'all' };
  const stars = n => `<span class="stars" aria-label="${n} stars">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">${ABM.icon('star')}</i>`).join('')}</span>`;

  ABM.views.customers = {
    defaultSub: 'overview',
    render(D, sub) {
      const body = { overview, reviews, social, feedback }[sub] || overview;
      return `<div class="page-head"><div><h2>Customers</h2><p class="muted">Reputation, social media and what customers tell you</p></div>${demo()}</div>
      ${tabs([['overview', 'Overview'], ['reviews', 'Reviews & Reputation', D.reviews.filter(r => r.rating <= 3 && !r.replied).length || ''], ['social', 'Social Media Performance'], ['feedback', 'Customer Feedback', D.feedback.filter(f => f.status === 'New').length || '']], sub)}
      <div class="sub-body">${body(D)}</div>`;
    },
    mount(el, D) {
      $$('[data-rf]', el).forEach(b => b.addEventListener('click', () => { st.rf = b.dataset.rf; ABM.render(); }));
      $$('[data-platform]', el).forEach(b => b.addEventListener('click', () => { st.platform = b.dataset.platform; ABM.render(); }));
      $$('[data-period]', el).forEach(b => b.addEventListener('click', () => { st.period = b.dataset.period; ABM.render(); }));
      $$('[data-ff]', el).forEach(b => b.addEventListener('click', () => { st.ff = b.dataset.ff; ABM.render(); }));
      $$('[data-reply]', el).forEach(b => b.addEventListener('click', () => replySheet(D, b.dataset.reply)));
      $$('[data-post]', el).forEach(b => b.addEventListener('click', () => openPost(D, b.dataset.post)));
      $$('[data-fbst]', el).forEach(b => b.addEventListener('click', () => { const f = D.feedback.find(x => x.id === b.dataset.fbst); f.status = f.status === 'New' ? 'In progress' : 'Resolved'; ABM.toast('Feedback marked ' + f.status.toLowerCase()); ABM.render(); }));
    }
  };

  function overview(D) {
    const ig = D.social.ig, fb = D.social.fb, rs = D.reviewStats;
    const last30 = s => s.series.slice(60).reduce((a, x) => a + x.interactions, 0), reach30 = s => s.series.slice(60).reduce((a, x) => a + x.reach, 0);
    return `
    <div class="kpis k4">
      ${kpi('Google rating', rs.rating.toFixed(1) + ' ★', null, { sub: num(rs.total) + ' reviews · ' + rs.newMonth + ' new this month', link: 'customers-reviews' })}
      ${kpi('Instagram followers', num(ig.followers), null, { sub: '+' + num(ig.growth) + ' this month', link: 'customers-social', spark: ch.spark(ig.series.slice(60).map(x => x.followers), { color: col.TQD }) })}
      ${kpi('Facebook followers', num(fb.followers), null, { sub: '+' + num(fb.growth) + ' this month', link: 'customers-social', spark: ch.spark(fb.series.slice(60).map(x => x.followers)) })}
      ${kpi('Open feedback', num(D.feedback.filter(f => f.status !== 'Resolved').length), null, { sub: D.feedback.filter(f => f.type === 'Complaint').length + ' complaints in total', link: 'customers-feedback' })}
    </div>
    <div class="grid g-2">
      ${card('What customers say', `${aiNote('<b>' + esc(D.themes.complaints[0].label) + '</b> came up in ' + D.themes.complaints[0].n + ' reviews this month, more than any other issue. The most praised thing is: <b>' + esc(D.themes.praise[0].label.toLowerCase()) + '</b>.', 'What are customers complaining about?')}
        <div class="two"><div><h4>Common complaints</h4>${ch.rows(D.themes.complaints.map(t => ({ label: t.label, value: t.n })), { color: 'var(--bad)' })}</div><div><h4>Most praised</h4>${ch.rows(D.themes.praise.map(t => ({ label: t.label, value: t.n })), { color: 'var(--tqd)' })}</div></div>`, { icon: 'spark' })}
      ${card('Social media, last 30 days', `<table class="tbl"><thead><tr><th></th><th class="r">Instagram</th><th class="r">Facebook</th></tr></thead><tbody>
        <tr><td>Followers</td><td class="r">${num(ig.followers)}</td><td class="r">${num(fb.followers)}</td></tr>
        <tr><td>New followers</td><td class="r">+${num(ig.growth)}</td><td class="r">+${num(fb.growth)}</td></tr>
        <tr><td>Reach</td><td class="r">${num(reach30(ig))}</td><td class="r">${num(reach30(fb))}</td></tr>
        <tr><td>Interactions</td><td class="r">${num(last30(ig))}</td><td class="r">${num(last30(fb))}</td></tr>
        <tr><td>Engagement rate</td><td class="r">${(last30(ig) / reach30(ig) * 100).toFixed(1)}%</td><td class="r">${(last30(fb) / reach30(fb) * 100).toFixed(1)}%</td></tr>
      </tbody></table><button class="btn link sm" data-go="customers-social">Open social media performance ${ABM.icon('arrow')}</button>`, { icon: 'insta' })}
    </div>
    <p class="fine">Demo: no live Google Business Profile or Meta connection. Figures are illustrative.</p>`;
  }

  /* ---------- reviews ---------- */
  function reviews(D) {
    const rs = D.reviewStats;
    const list = D.reviews.filter(r => st.rf === 'all' || (st.rf === 'pos' ? r.rating >= 4 : st.rf === 'neg' ? r.rating <= 3 : !r.replied));
    const posShare = rs.dist[0] + rs.dist[1], negShare = rs.dist[3] + rs.dist[4];
    return `
    <div class="grid g-1-2">
      ${card('', `<div class="rating-big"><strong>${rs.rating.toFixed(1)}</strong>${stars(rs.rating)}<span>${num(rs.total)} Google reviews</span><span class="pill tq">+${rs.newMonth} this month</span></div>
        <div class="dist">${[5, 4, 3, 2, 1].map((s, k) => `<div class="dr"><span>${s}★</span><div class="rb"><i style="width:${rs.dist[k] * 100}%"></i></div><b>${Math.round(rs.dist[k] * 100)}%</b></div>`).join('')}</div>
        <div class="posneg"><span><b>${Math.round(posShare * 100)}%</b> positive</span><span><b>${Math.round(negShare * 100)}%</b> negative</span></div>`)}
      ${card('Rating trend (12 months)', ch.line({ series: [{ values: D.ratingTrend.map(x => +x.avg.toFixed(2)), color: col.NAVY, area: true, name: 'Avg. rating' }], labels: D.ratingTrend.map(x => x.d.toLocaleDateString('en-GB', { month: 'short' })), fmt: v => v.toFixed(1), min0: false, h: 210, every: 2 }) + `<p class="fine">This month’s average is lower, driven by ${esc(D.T.complaints[0].toLowerCase())}.</p>`)}
    </div>
    <section class="brief light">
      <div class="brief-h">${ABM.icon('spark')}<h3>AI review analysis</h3></div>
      <p>Several customers mentioned <b>${esc(D.T.complaints[0].toLowerCase())}</b> (${D.themes.complaints[0].n} reviews this month, up from 3 last month). Most of them visited on Friday or Saturday evening. Food quality is rarely criticised: the problem is waiting.</p>
      <p><b>Suggested improvements:</b> add one extra ${esc((D.staff.find(s => s.pay === 'hourly') || D.staff[0]).title.toLowerCase())} on Friday and Saturday evenings, set a target time for first contact with a table, and reply to the negative reviews so future guests see that you listened.</p>
      <div class="brief-a"><button class="btn tq" data-ask="Summarise our reviews this month">${ABM.icon('chat')} Ask about reviews</button></div>
    </section>
    <div class="grid g-2">
      ${card('Common complaints', ch.rows(D.themes.complaints.map(t => ({ label: t.label, value: t.n })), { color: 'var(--bad)' }))}
      ${card('Frequently praised', ch.rows(D.themes.praise.map(t => ({ label: t.label, value: t.n })), { color: 'var(--tqd)' }))}
    </div>
    ${card('Reviews', `<div class="filters">${seg([['all', 'All'], ['pos', 'Positive'], ['neg', 'Negative'], ['noreply', 'Needs reply']], st.rf, 'rf')}</div>
      <ul class="reviews">${list.map(r => {
        const ap = D.approvals.find(a => a.kind === 'review' && a.ref === r.id);
        return `<li><div class="rv-h"><b>${esc(r.author)}</b>${stars(r.rating)}<span class="muted sm">${date(r.date)} · Google</span></div><p>${esc(r.text)}</p>
        <div class="rv-a">${r.replyApproved ? pill('Reply approved · not published (demo)', 'ok') : r.replied ? pill('Replied', 'muted') : ap && ap.status === 'pending' ? pill('Reply waiting for approval', 'warn') : `<button class="btn ghost sm" data-reply="${r.id}">${ABM.icon('spark')} Suggest reply</button>`}</div></li>`;
      }).join('') || `<li>${ABM.ui.empty('No reviews here.')}</li>`}</ul>`)}
    <p class="fine">Demo: simulated Google review data. Replies always need owner or manager approval before they are published.</p>`;
  }
  function replySheet(D, id) {
    const r = D.reviews.find(x => x.id === id);
    const draft = r.rating >= 4 ? 'Dear ' + r.author.split(' ')[0] + ', thank you so much for your kind words! We are happy you enjoyed your visit and we look forward to seeing you again at ' + D.profile.businessName + '.' : ABM.draftReply(r, D.profile);
    ABM.sheet('Reply to ' + r.author, `<div class="quote">${stars(r.rating)}<p>${esc(r.text)}</p></div>
      <label class="form">AI suggested reply (you can edit it)<textarea id="rp" rows="6">${esc(draft)}</textarea></label>
      <div class="row-btns"><button class="btn primary" data-sendreply>Send for approval</button><button class="btn ghost" data-close>Cancel</button></div>
      <p class="fine">Public replies are never published without an owner or manager approving them.</p>`, {
      onMount: b => $('[data-sendreply]', b).addEventListener('click', () => {
        D.addApproval({ kind: 'review', dept: 'customers', ref: r.id, title: 'Reply to ' + r.author + '’s ' + r.rating + '-star Google review', detail: 'Draft: “' + $('#rp', b).value + '”', link: 'customers-reviews' });
        ABM.closeSheet(); ABM.toast('Reply sent for approval'); ABM.emit('change');
      })
    });
  }

  /* ---------- social ---------- */
  function social(D) {
    const P = D.social[st.platform], days = +st.period;
    const cur = P.series.slice(90 - days), prev = P.series.slice(Math.max(0, 90 - days * 2), 90 - days);
    const s = (a, k) => a.reduce((x, y) => x + y[k], 0);
    const reach = s(cur, 'reach'), inter = s(cur, 'interactions'), preach = s(prev, 'reach'), pinter = s(prev, 'interactions');
    const fGrowth = cur[cur.length - 1].followers - cur[0].followers, pGrowth = prev.length ? prev[prev.length - 1].followers - prev[0].followers : 0;
    const posts = P.posts.filter(p => (D.today - p.date) / 86400000 < days).sort((a, b) => b.er - a.er);
    const likes = posts.reduce((a, p) => a + p.likes, 0), comments = posts.reduce((a, p) => a + p.comments, 0), shares = posts.reduce((a, p) => a + p.shares, 0), views = posts.reduce((a, p) => a + p.views, 0);
    const reels = P.posts.filter(p => p.type === 'Reel' || p.type === 'Video');
    const name = st.platform === 'ig' ? 'Instagram' : 'Facebook';
    const every = days > 30 ? 14 : days > 7 ? 5 : 1;
    // weekly reach bars
    const wk = []; for (let k = 0; k < 12; k++) wk.unshift(P.series.slice(90 - 7 * (k + 1), 90 - 7 * k).reduce((a, x) => a + x.reach, 0));
    return `
    <div class="filters spread">${seg([['ig', 'Instagram'], ['fb', 'Facebook']], st.platform, 'platform')}${seg([['7', '7 days'], ['30', '30 days'], ['90', '90 days']], st.period, 'period')}</div>
    <div class="kpis k4">
      ${kpi(name + ' followers', num(P.followers), null, { sub: (fGrowth >= 0 ? '+' : '') + num(fGrowth) + ' in ' + days + ' days' })}
      ${kpi('Reach', num(reach), preach ? reach / preach - 1 : null, { sub: 'vs. previous ' + days + ' days' })}
      ${kpi('Interactions', num(inter), pinter ? inter / pinter - 1 : null, { sub: 'likes, comments, shares, saves' })}
      ${kpi('Engagement rate', (inter / reach * 100).toFixed(1) + '%', null, { sub: 'illustrative demo figure' })}
    </div>
    <div class="kpis k4 small">
      ${kpi('Likes', num(likes))}${kpi('Comments', num(comments))}${kpi('Shares', num(shares))}${kpi(st.platform === 'ig' ? 'Views' : 'Video views', num(views))}
    </div>
    <div class="grid g-2">
      ${card('Follower growth', ch.line({ series: [{ values: cur.map(x => x.followers), color: st.platform === 'ig' ? col.TQD : col.NAVY, area: true, name: 'Followers' }], labels: cur.map(x => date(x.d)), min0: false, h: 210, every }))}
      ${card('Engagement over time', ch.line({ series: [{ values: cur.map(x => x.interactions), color: col.NAVY, area: true, name: 'Interactions' }], labels: cur.map(x => date(x.d)), h: 210, every }))}
    </div>
    <div class="grid g-2-1">
      ${card('Post performance (' + days + ' days, best first)', posts.length ? `<div class="scroll"><table class="tbl click stack"><thead><tr><th>Post</th><th class="r">Reach</th><th class="r">Likes</th><th class="r">Comments</th><th class="r">Shares</th><th class="r">Eng.</th></tr></thead><tbody>${posts.map(p => `<tr data-post="${p.id}" tabindex="0"><td><b>${esc(p.title.replace(/^\w+: /, ''))}</b><small>${esc(p.type)} · ${date(p.date)}</small></td><td class="r">${num(p.reach)}</td><td class="r">${num(p.likes)}</td><td class="r">${num(p.comments)}</td><td class="r">${num(p.shares)}</td><td class="r">${(p.er * 100).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>` : ABM.ui.empty('No posts in this period.'), { cls: 'span2' })}
      ${card(st.platform === 'ig' ? 'Reels performance' : 'Video performance', `${ch.rows(reels.map(p => ({ label: p.title.replace(/^\w+: /, ''), value: p.views })), { color: 'var(--tqd)' })}<p class="fine">Views per ${st.platform === 'ig' ? 'reel' : 'video'}. ${st.platform === 'ig' ? 'Reels reach about ' + (reels.reduce((a, p) => a + p.reach, 0) / Math.max(1, reels.length) / (P.posts.filter(p => p.type !== 'Reel').reduce((a, p) => a + p.reach, 0) / Math.max(1, P.posts.filter(p => p.type !== 'Reel').length))).toFixed(1) + '× more people than photos.' : ''}</p>`)}
    </div>
    ${card('Weekly reach (12 weeks)', ch.bars({ values: wk, labels: wk.map((_, k) => k === 11 ? 'This wk' : 'W-' + (11 - k)), highlight: 10, h: 190, every: 2 }) + aiNote('Reach fell last week (highlighted): only 1 post was published, against 3 the week before. Weeks with a reel reach more people.', 'Why did engagement decrease last week?'))}
    <p class="fine">Social media monitoring and analysis only. Content creation and advertising are separate 23 Team services. Demo: no live Meta connection.</p>`;
  }
  function openPost(D, id) {
    const p = [...D.social.ig.posts, ...D.social.fb.posts].find(x => x.id === id);
    ABM.sheet(p.title.replace(/^\w+: /, ''), `<div class="post-prev"><span>${esc(p.type)}</span></div>
      <div class="kpis k2">${kpi('Reach', num(p.reach))}${kpi('Views', num(p.views))}${kpi('Likes', num(p.likes))}${kpi('Comments', num(p.comments))}${kpi('Shares', num(p.shares))}${kpi('Saves', num(p.saves))}</div>
      <p class="sm">Published ${date(p.date)} · engagement rate ${(p.er * 100).toFixed(1)}%</p>`);
  }

  /* ---------- feedback ---------- */
  function feedback(D) {
    const list = D.feedback.filter(f => st.ff === 'all' || f.type === st.ff);
    const cats = {}; D.feedback.forEach(f => cats[f.cat] = (cats[f.cat] || 0) + 1);
    return `
    <div class="kpis k3">${kpi('Feedback (30 days)', num(D.feedback.length))}${kpi('Open', num(D.feedback.filter(f => f.status !== 'Resolved').length), null, { cls: 'warn' })}${kpi('Compliments', num(D.feedback.filter(f => f.type === 'Compliment').length))}</div>
    <div class="grid g-2-1">
      ${card('Feedback, complaints and suggestions', `<div class="filters">${seg([['all', 'All'], ['Complaint', 'Complaints'], ['Suggestion', 'Suggestions'], ['Compliment', 'Compliments']], st.ff, 'ff')}</div>
        <ul class="fb-list">${list.map(f => `<li><div class="rv-h">${pill(f.type, f.type === 'Complaint' ? 'bad' : f.type === 'Suggestion' ? 'tq' : 'ok')}<span class="muted sm">${esc(f.cat)} · ${esc(f.source)} · ${date(f.date)}</span></div><p>${esc(f.text)}</p><div class="rv-a">${pill(f.status, f.status === 'Resolved' ? 'muted' : 'warn')}${f.status !== 'Resolved' ? `<button class="btn ghost sm" data-fbst="${f.id}">${f.status === 'New' ? 'Start handling' : 'Mark resolved'}</button>` : ''}</div></li>`).join('')}</ul>`, { cls: 'span2' })}
      ${card('Recurring themes', ch.rows(Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))) + aiNote('Service speed is the theme that repeats across reviews and direct feedback.'))}
    </div>
    <p class="fine">Only feedback customers chose to give. ABM does not identify or track individual customers.</p>`;
  }
})();
