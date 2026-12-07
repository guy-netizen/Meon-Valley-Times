{
const { sections, villages, articles, events, partners } = window.MVT;
const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const TODAY = new Date(2026, 11, 6); // prototype "today", matches scraped content
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mvt:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mvt:' + k, JSON.stringify(v)); } catch {} },
};
let saved = new Set(store.get('saved', []));
let village = store.get('village', '');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const secOf = id => sections.find(s => s.id === id) || { id, name: id };
const byId = id => articles.find(a => a.id === id);
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const when = a => { const d = parseD(a.date), diff = Math.round((TODAY - d) / 864e5); return diff <= 0 ? a.time : diff === 1 ? 'Yesterday' : diff < 7 ? diff + ' days ago' : d.getDate() + ' ' + MONTHS[d.getMonth()]; };
const shortWhen = a => { const d = parseD(a.date), diff = Math.round((TODAY - d) / 864e5); return diff <= 0 ? a.time : d.getDate() + ' ' + MONTHS[d.getMonth()]; };
const sorted = list => [...list].sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time));
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const pic = (a, badge = '') => `<div class="ph">${a.photo ? `<img src="${esc(a.photo)}" alt="" loading="lazy">` : ''}${badge}</div>`;
document.addEventListener('error', e => { const ph = e.target.tagName === 'IMG' && e.target.closest('.ph'); if (!ph) return; const card = ph.closest('.card'); if (card) { card.classList.add('no-img'); (ph.closest('a') || ph).remove(); } else ph.closest('figure')?.remove() ?? ph.remove(); }, true);

/* ---------- Story building blocks ---------- */
const saveBtn = a => `<button class="save" data-save="${a.id}" aria-pressed="${saved.has(a.id)}" aria-label="Save story"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>`;
const kicker = a => `<span class="kicker">${esc(secOf(a.sec).name)}<span class="v">${esc(a.village)}</span></span>`;
const link = a => `#a-${a.id}`;
const card = (a, opts = {}) => a.partner ? partnerCard(a, opts) : `<article class="card${a.photo && !opts.noImg ? '' : ' no-img'}">${opts.noImg || !a.photo ? '' : `<a href="${link(a)}" tabindex="-1" aria-hidden="true">${pic(a, a.video ? '<span class="badge">&#9654; Video</span>' : '')}</a>`}${kicker(a)}<a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a>${opts.ex ? `<p class="ex">${esc(a.excerpt)}</p>` : ''}<div class="meta"><time>${when(a)}</time>${saveBtn(a)}</div></article>`;
const partnerKicker = a => `<span class="kicker partner-k"><span class="tag-pc">Advertisement feature</span><span class="v">for ${esc(a.partner)}</span></span>`;
const partnerCard = (a, opts = {}) => `<article class="card partner-card${a.photo ? '' : ' no-img'}">${a.photo ? `<a href="${link(a)}" tabindex="-1" aria-hidden="true">${pic(a)}</a>` : ''}${partnerKicker(a)}<a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a>${opts.ex ? `<p class="ex">${esc(a.excerpt)}</p>` : ''}<div class="meta"><span>Paid for by ${esc(a.partner)}</span></div></article>`;
const listItem = a => `<li><a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a><div class="meta"><span>${esc(a.village)}</span><time>${when(a)}</time></div></li>`;
const secHead = (title, href, extra = '') => `<div class="sec-head"><h2>${href ? `<a href="${href}">${title}</a>` : title}</h2>${extra}${href ? `<a class="more" href="${href}">More &rsaquo;</a>` : ''}</div>`;
const sponsor = name => `<p class="sponsor-line">Supported by <b>${esc(name)}</b> <span class="tag-ad">Feature partner</span></p>`;
const inSec = id => sorted(articles.filter(a => a.sec === id && !a.brief));

const mpu = () => `<div class="mpu"><span class="ad-label">Advertisement</span><div class="mpu-in"><small>Sample advert</small><b>Square Flowers</b><span>Hand-tied Christmas wreaths, made in Wickham.</span><span class="btn-lime sm">Order for collection</span></div></div>`;
const leaderboard = () => `<aside class="ad" aria-label="Advertisement"><div class="wrap"><span class="ad-label">Advertisement</span><a class="board" href="#advertise"><div><b>Sunday roasts by the river</b><br><span>Chalk Stream Kitchen &middot; sample advert</span></div><span class="btn-lime">Book a table</span></a></div></aside>`;

function eventCard(e, wide) {
  const d = parseD(e.when);
  return `<article class="ev"><div class="date"><span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span></div><div><h3>${esc(e.title)}</h3><p>${esc(e.time)} &middot; ${esc(e.where)}</p><p>${esc(e.cat)}${e.free ? ' &middot; <span class="free">Free</span>' : ''}</p></div>${wide ? '<a class="btn-line" href="#whats-on">Add to calendar</a>' : ''}</article>`;
}
const evSorted = () => [...events].sort((a, b) => a.when.localeCompare(b.when));

/* ---------- Views ---------- */
function nearBox() {
  const list = village ? sorted(articles.filter(a => a.village === village)) : [];
  const chips = ["Bishop's Waltham", 'Wickham', 'Droxford', 'Swanmore', 'Soberton', 'Hambledon'].map(v => `<button class="chip" data-village="${esc(v)}" aria-pressed="${v === village}">${esc(v)}</button>`).join('') + `<button class="chip" data-open="villageSheet">All 21 villages&hellip;</button>`;
  const body = !village ? `<div class="empty">Pick your village and we&rsquo;ll keep its stories, events and alerts at the top of your front page.</div>`
    : list.length ? `<div class="grid4">${list.slice(0, 4).map(a => card(a)).join('')}</div>`
    : `<div class="empty">No stories from ${esc(village)} this week yet. <a href="#newsletter"><b>Send us a tip</b></a> or browse <a href="#s-news"><b>all news</b></a>.</div>`;
  return `<section class="near-box" id="near"><div class="sec-head"><h2>${village ? 'Near you: ' + esc(village) : 'News near you'}</h2></div><div class="chips-row">${chips}</div>${body}</section>`;
}

function home() {
  const all = sorted(articles.filter(a => !a.brief && !a.partner));
  const pc = articles.find(a => a.partner);
  const lead = byId('bw-robbery-charge');
  const seconds = [byId('planning-rules'), byId('stalking-funding')];
  const used = new Set([lead.id, ...seconds.map(a => a.id)]);
  const latest = sorted(articles.filter(a => !a.partner)).slice(0, 8);
  const most = ['bw-arrest-video', 'soberton-fire', 'drone-calendar', 'wickham-burglary', 'swanmore-head'].map(byId);
  const block = (id, sp) => { const l = inSec(id); if (!l.length) return ''; return `<div>${secHead(secOf(id).name, '#s-' + id, sp ? sponsor(sp) : '')}<div class="block-in"><div class="big">${card(l[0], { ex: true })}</div><ul class="list">${l.slice(1, 4).map(listItem).join('')}</ul></div></div>`; };
  const nost = inSec('nostalgia');
  return `
  <div class="wrap">
    <section class="top" aria-label="Top stories">
      <div class="lead-grid">
        <article class="lead">${`<a href="${link(lead)}" tabindex="-1" aria-hidden="true">${pic(lead, '<span class="badge"><span class="pill" style="color:#fff">Live</span> Updates</span>')}</a>`}
          ${kicker(lead)}<a href="${link(lead)}"><h2 class="hl">${esc(lead.title)}</h2></a><p class="ex">${esc(lead.excerpt)}</p>
          <ul>${lead.related.map(byId).map(r => `<li><a href="${link(r)}">${esc(r.title)}</a></li>`).join('')}</ul>
        </article>
        <div class="second">${seconds.map(a => card(a, { ex: true })).join('')}</div>
      </div>
      <aside class="latest" aria-label="Latest"><h2><span class="pill">Latest</span></h2><ol>${latest.map(a => `<li><time>${shortWhen(a)}</time><div><a href="${link(a)}">${esc(a.title)}</a><span class="v">${esc(secOf(a.sec).name)} &middot; ${esc(a.village)}</span></div></li>`).join('')}</ol></aside>
    </section>
    ${nearBox()}
  </div>
  ${leaderboard()}
  <div class="wrap">
    <section class="sec two-col">
      <div>
        ${secHead('More top stories', '#s-news')}
        <div class="grid3">${(l => [...l.slice(0, 2), pc, ...l.slice(2, 5)])(all.filter(a => !used.has(a.id) && !['nostalgia', 'opinion'].includes(a.sec))).map(a => card(a)).join('')}</div>
      </div>
      <div class="rail">
        <section class="most">${secHead('Most read')}<ol>${most.map(a => `<li><a href="${link(a)}">${esc(a.title)}</a></li>`).join('')}</ol></section>
        ${mpu()}
      </div>
    </section>
    <section class="sec blocks">${block('crime')}${block('council')}</section>
    <section class="sec blocks">${block('environment', 'Hillside Builders')}
      <div>${secHead('In brief')}<ul class="list briefs">${articles.filter(a => a.brief).map(a => `<li><div><a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a><div class="meta">${esc(a.village)} &middot; ${when(a)}</div></div></li>`).join('')}</ul>
      ${secHead('Opinion', '#s-opinion')}${inSec('opinion').map(a => card(a, { noImg: true, ex: true })).join('')}</div>
    </section>
    <section class="sec" id="whats-on-home">
      ${secHead("What's On", '#whats-on', '<p class="sponsor-line">Presented by <b>Brew House</b> <span class="tag-ad">Feature partner</span></p><div class="car-ctl"><button data-car="-1" aria-label="Previous">&lsaquo;</button><button data-car="1" aria-label="Next">&rsaquo;</button></div>')}
      <div class="events" id="evCar" tabindex="0" aria-label="Upcoming events">${evSorted().map(e => eventCard(e)).join('')}</div>
    </section>
    <section class="sec grid-wrap">
      ${secHead('Good News &amp; Sport', '#s-goodnews', sponsor('Valley Vets'))}
      <div class="grid4">${sorted(articles.filter(a => ['goodnews', 'sport', 'education', 'business'].includes(a.sec))).slice(0, 4).map(a => card(a)).join('')}</div>
    </section>
  </div>
  <section class="band nost" style="margin-top:44px"><div class="wrap">
    ${secHead('Nostalgia', '#s-nostalgia', '<p class="sponsor-line">The valley as it was. Send us your old photos.</p>')}
    <div class="grid3">${nost.map(a => card(a, { ex: true })).join('')}<article class="card"><div class="empty photo-cta"><b>Got a box of old photos?</b><span>Scan them on your phone and we&rsquo;ll share the best with the valley.</span><a class="btn-dark sm" href="#newsletter">Share them with us</a></div></article></div>
  </div></section>
  <div class="wrap">
    <section class="sec" id="local">
      ${secHead('Discover local', '#discover-local', '<p class="sponsor-line">Business supporters who help fund independent news in the valley</p>')}
      <div class="partners">${partners.slice(0, 6).map(p => `<a class="pcard" href="#discover-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div><span class="cat">${esc(p.cat)}</span></a>`).join('')}</div>
      <div class="list-biz"><span><b>Run a local business?</b> Grow your local presence, or become a community partner.</span><a class="btn-dark" href="#work-with-us">Work with us</a></div>
    </section>
  </div>`;
}

function sectionView(id) {
  const s = secOf(id);
  const l = id === 'news' ? sorted(articles.filter(a => !a.brief)) : inSec(id);
  const sp = { environment: 'Hillside Builders', goodnews: 'Valley Vets', sport: 'Downland Motors', business: 'Meon Accountancy' }[id];
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Section</p><h1>${esc(s.name)}</h1><p>${esc(s.desc || '')}</p>${sp ? sponsor(sp) : ''}</header>
  ${l.length ? `<section class="top" style="grid-template-columns:minmax(0,1fr)"><div class="lead-grid" style="border:0;padding:0"><article class="lead">${card(l[0], { ex: true }).replace('class="card"', 'class="card"')}</article><div class="second">${l.slice(1, 3).map(a => card(a, { ex: true })).join('')}</div></div></section>
  <section class="sec two-col"><div><div class="grid3">${l.slice(3).map(a => card(a)).join('') || '<p class="muted">More stories coming soon.</p>'}</div></div><div class="rail">${mpu()}</div></section>`
  : `<div class="empty" style="margin-top:24px">Sample section: stories will appear here once published.</div>`}</div>`;
}

function articleView(id) {
  const a = byId(id); if (!a) return home();
  const s = secOf(a.sec);
  const rel = sorted(articles.filter(x => x.id !== a.id && (x.village === a.village || x.sec === a.sec) && !x.brief && !x.partner)).slice(0, 4);
  const mins = Math.max(2, Math.round((a.partnerBody || a.body).join(' ').split(' ').length / 200) + 1);
  return `<div class="progress" id="prog"></div><div class="wrap"><div class="art"><article class="art-main">
    <p class="crumb"><a href="#s-${s.id}">${esc(s.name)}</a> &rsaquo; <a href="#near-me" data-village-link="${esc(a.village)}">${esc(a.village)}</a></p>
    ${a.live ? '<span class="pill">Live updates</span>' : ''}
    ${a.partner ? '' : ''}<h1>${esc(a.title)}</h1><p class="standfirst">${esc(a.excerpt)}</p>
    ${a.partner ? `<div class="pc-banner"><span class="tag-pc">Advertisement feature</span><p><b>Paid for by ${esc(a.partner)}.</b> This is advertising. It was written with the business and produced separately from the Meon Valley Times newsroom. <a href="#work-with-us">How we label paid content</a></p></div>` : ''}
    <div class="byline"><span class="av">${a.partner ? esc(a.partner.split(' ').map(w => w[0]).join('').slice(0, 2)) : 'MV'}</span><div><b>${a.partner ? 'Advertisement feature for ' + esc(a.partner) : 'Meon Valley Times reporter'}</b><br><span class="muted">${parseD(a.date).getDate()} ${MONTHS[parseD(a.date).getMonth()]} 2026, ${a.time} &middot; ${mins} min read</span></div>
      <div class="tools"><button data-share>Share</button><button data-save="${a.id}" aria-pressed="${saved.has(a.id)}">${saved.has(a.id) ? 'Saved' : 'Save'}</button></div></div>
    ${a.photo ? `<figure>${pic(a)}<figcaption>Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}
    ${a.partner ? `${a.photo ? `<figure>${pic(a)}<figcaption>Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}<div class="prose">${a.partnerBody.map(p => `<p>${esc(p)}</p>`).join('')}</div>`
    : `<div class="prose"><p>${esc(a.excerpt)}</p><p>${esc(a.body[0])}</p><p>${esc(a.body[1])}</p>
      <aside class="inline-partner" aria-label="Advertisement"><span class="mono">MA</span><div><span class="tag-ad">Advertisement</span><p><b>Meon Accountancy</b>, a community partner of the Meon Valley Times. Self-assessment due on 31 January? Book a free 20-minute tax review at our Wickham office.</p><a class="btn-line sm" href="#discover-local">Book a free review</a><small>Why am I seeing this? Paid advertising from local businesses helps keep this story free to read.</small></div></aside>
      <blockquote>Local news works best when readers can follow the places and topics they care about.</blockquote><p>${esc(a.body[2])}</p><p>${esc(a.body[3])}</p></div>`}
    <div class="tagrow"><button class="chip" data-follow="${esc(a.village)}">+ Follow ${esc(a.village)}</button><button class="chip" data-follow="${esc(s.name)}">+ Follow ${esc(s.name)}</button></div>
    ${a.partner ? '' : `<div class="tips"><h3>Know more about this story?</h3><p class="muted" style="margin:0 0 12px">Send us information, photos or video in confidence.</p><a class="btn-dark" href="#newsletter">Contact the newsroom</a></div>`}
  </article>
  <aside class="rail">${mpu()}<section>${secHead('Related')}<ul class="list">${rel.map(listItem).join('')}</ul></section></aside></div>
  ${leaderboard().replace('<div class="wrap">', '<div>')}
  <section class="sec">${secHead('More from the valley', '#home')}<div class="grid4">${sorted(articles.filter(x => x.id !== a.id && !rel.includes(x) && !x.brief && !x.partner)).slice(0, 4).map(x => card(x)).join('')}</div></section></div>`;
}

function eventsView(filter = 'all') {
  const f = { all: () => true, free: e => e.free, weekend: e => [0, 6].includes(parseD(e.when).getDay()), family: e => e.cat === 'Family' };
  const l = evSorted().filter(f[filter]);
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Listings</p><h1>What&rsquo;s On</h1><p>Pantomimes, markets, walks and gigs across the valley.</p><p class="sponsor-line">Presented by <b>Brew House</b> <span class="tag-ad">Sample partner</span></p></header>
  <div class="ev-filters" role="group" aria-label="Filter events">${[['all', 'All'], ['weekend', 'This weekend'], ['free', 'Free'], ['family', 'Family']].map(([k, n]) => `<button class="chip" data-evf="${k}" aria-pressed="${k === filter}">${n}</button>`).join('')}<a class="btn-lime" href="#whats-on" style="margin-left:auto">+ Add your event</a></div>
  <section class="two-col"><div class="ev-list">${l.map(e => eventCard(e, true)).join('') || '<div class="empty">Nothing matches that filter yet.</div>'}</div><div class="rail">${mpu()}</div></section></div>`;
}

function savedView() {
  const l = articles.filter(a => saved.has(a.id));
  return `<div class="wrap"><header class="page-head"><h1>Saved stories</h1><p>Read later, even offline once the app is installed.</p></header>
  ${l.length ? `<div class="grid4" style="margin-top:24px">${l.map(a => card(a)).join('')}</div>` : `<div class="empty" style="margin-top:24px">Tap the bookmark on any story to save it here.</div>`}</div>`;
}

function nearView() {
  return `<div class="wrap"><header class="page-head"><h1>Near me</h1><p>Your village first, then the rest of the valley.</p></header>
  <section class="wx-card" aria-label="Weather"><div class="wx-now"><span class="wx-ico" aria-hidden="true">&#9730;</span><div><b>7&deg;C, light rain</b><span>${esc(village || 'Meon Valley')} &middot; dry from 3pm, 4&deg;C tonight</span></div></div><div class="wx-days">${[['Mon', '8&deg;', '&#9729;'], ['Tue', '6&deg;', '&#9728;'], ['Wed', '5&deg;', '&#9730;']].map(([d, t, i]) => `<span><small>${d}</small><i aria-hidden="true">${i}</i>${t}</span>`).join('')}</div><p class="sponsor-line">Weather supported by <b>Downland Motors</b>: winter car checks in Droxford <span class="tag-ad">Sample partner</span></p></section>
  ${nearBox()}
  <section class="sec">${secHead('Across the valley', '#s-news')}<div class="grid4">${sorted(articles.filter(a => a.village !== village && !a.brief)).slice(0, 8).map(a => card(a)).join('')}</div></section></div>`;
}

function directoryView(cat = 'All') {
  const cats = ['All', ...new Set(partners.map(p => p.cat))];
  const l = partners.filter(p => cat === 'All' || p.cat === cat);
  const mono = n => esc(n.split(' ').map(w => w[0]).join('').slice(0, 2));
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Business</p><h1>Discover local</h1><p>Independent businesses, charities and local guides across the valley. Every business supporter helps fund independent local news.</p></header>
  <div class="ev-filters" role="group" aria-label="Filter by category">${cats.map(c => `<button class="chip" data-dirf="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('')}</div>
  ${cat === 'All' ? `<section class="sec" style="margin-top:8px">${secHead('Community partners')}<div class="feat">${partners.filter(p => p.featured).map(p => `<article class="feat-card"><span class="tag-ad">Community partner</span><span class="mono">${mono(p.name)}</span><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><p class="offer">${esc(p.offer)}</p><span class="muted small">${esc(p.village)} &middot; ${esc(p.cat)}</span></article>`).join('')}</div></section>` : ''}
  <section class="sec">${secHead(cat === 'All' ? 'All listings' : esc(cat))}<div class="dir">${l.map(p => `<article class="dir-card${p.charity ? ' charity' : ''}"><span class="mono">${mono(p.name)}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><ul><li>${esc(p.village)}</li><li>${esc(p.hours)}</li>${p.offer ? `<li class="offer">${esc(p.offer)}</li>` : ''}</ul></div><span class="badge-local">${p.charity ? 'Charity &middot; free listing' : 'Business supporter'}</span></article>`).join('')}</div></section>
  <section class="list-cta"><div><h2>Grow your local presence</h2><p>Be discovered by readers across 21 villages, with your logo, opening hours, offers and a map. Options from around &pound;100 a year, and registered charities list free.</p></div><a class="btn-lime" href="#work-with-us">Work with us</a></section></div>`;
}

function briefingView() {
  const top = sorted(articles.filter(a => !a.brief && !a.partner)).slice(0, 4);
  const ev = evSorted().slice(0, 3);
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Newsletters</p><h1>The Valley Briefing</h1><p>A sample of the 7am email, with this week&rsquo;s advertising slot.</p></header>
  <div class="mail"><div class="mail-head"><span><b>From</b> The Valley Briefing</span><span><b>Subject</b> Bishop&rsquo;s Waltham charge, panto week and your weekend</span></div>
  <div class="mail-body"><img src="assets/img/logo.png" alt="Meon Valley Times" class="mail-logo"><p class="mail-date">Sunday 6 December &middot; 7&deg;C, light rain</p><p>Good morning. Here&rsquo;s what&rsquo;s happening across the valley today.</p>
  ${top.slice(0, 2).map(a => `<div class="mail-story"><span class="kicker">${esc(secOf(a.sec).name)} &middot; ${esc(a.village)}</span><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p></div>`).join('')}
  <div class="mail-partner"><span class="tag-ad">Advertisement</span><div><span class="mono">MA</span><p><b>Meon Accountancy</b> &middot; Self-assessment due 31 January. Book a free 20-minute review in Wickham and file stress-free.</p></div><a class="btn-dark sm" href="#discover-local">Book a review</a></div>
  ${top.slice(2, 4).map(a => `<div class="mail-story"><span class="kicker">${esc(secOf(a.sec).name)} &middot; ${esc(a.village)}</span><h3>${esc(a.title)}</h3></div>`).join('')}
  <div class="mail-ev"><h3>This weekend, presented by Brew House</h3>${ev.map(e => `<p><b>${esc(e.title)}</b> &middot; ${esc(e.time)}, ${esc(e.where)}</p>`).join('')}</div>
  <div class="mail-charity"><span class="tag-ad">Charity of the month</span><p><b>Meon Valley Foodbank</b> needs tins, toiletries and volunteers before Christmas. Donation points in six villages.</p></div>
  <p class="mail-foot">You&rsquo;re getting this because you signed up at meonvalleytimes.co.uk. <a href="#support">Become a reader supporter</a> &middot; Unsubscribe</p></div></div></div>`;
}

function workView() {
  const routes = [
    ['Become a community partner', 'Long-term relationships with established businesses that want to build their reputation, contribute to local life and support independent journalism.', 'Indicative annual value: £3,000–£6,000+', 'Community partners'],
    ['Grow your local presence', 'Accessible opportunities for smaller businesses to be discovered, promote their services and connect with local customers, starting with a listing in Discover local.', 'Indicative annual value: £100–£600+', 'Business supporters'],
    ['Make something happen', 'Support a specific community initiative, campaign, event or project that aligns with your organisation&rsquo;s ambitions and values.', 'Individually costed projects', 'Project partners'],
    ['Support something useful', 'Become the recognised partner of a regular feature such as the weather, newsletter, What&rsquo;s On, local sport or heritage.', 'Recurring feature partnerships', 'Feature partners'],
    ['Support independent local news', 'Voluntary monthly or annual contributions from readers who value having an independent voice for their community.', 'Illustrative contributions: £3, £5 or £10 a month', 'Reader supporters'],
  ];
  const ads = [
    ['Display advertising', 'One banner and one side panel per page, never inside the story text. Labelled &ldquo;Advertisement&rdquo;.'],
    ['Advertisement features', 'A feature written with your business, labelled &ldquo;Advertisement feature&rdquo; and produced separately from the newsroom.'],
    ['Newsletter advertising', 'One slot a week in the 7am Valley Briefing, labelled &ldquo;Advertisement&rdquo;.'],
  ];
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Work with us</p><h1>Work with the Meon Valley Times</h1><p>Business partnerships for organisations that want to be part of local life in the valley, and support the independent journalism that serves it.</p></header>
  <section class="sec"><div class="grid3">${routes.map(([t, d, v, who], i) => `<article class="pcard" style="display:block"><span class="tag-ad" style="margin:0 0 10px">${who}</span><h3 class="hl" style="font-size:20px">${t}</h3><p class="ex">${d}</p><p style="margin:12px 0 0;font-weight:700;color:var(--green)">${v}</p>${i === 4 ? '<p style="margin:12px 0 0"><a class="btn-line sm" href="#support">Become a reader supporter</a></p>' : ''}</article>`).join('')}</div>
  <p class="muted small" style="margin-top:14px">These are proposed routes rather than final packages. Values are indicative while we cost them and test demand.</p></section>
  <section class="sec">${secHead('Promotional opportunities and advertising')}<p class="muted" style="margin:0 0 14px;max-width:62ch">When you are paying to promote your business, we call it advertising and label it that way, so readers can always tell it apart from our journalism.</p>
  <div class="grid3">${ads.map(([t, d]) => `<article class="pcard" style="display:block"><span class="tag-ad" style="margin:0 0 10px">Advertising</span><h3 class="hl" style="font-size:20px">${t}</h3><p class="ex">${d}</p></article>`).join('')}</div></section>
  <div class="community"><div><span class="tag-ad">Community rate</span><h3>Charities and community groups</h3><p>Free event listings and a free Discover local listing for registered charities, a monthly Charity of the month slot in the Valley Briefing, and reduced rates for project partnerships.</p></div><a class="btn-line" href="#discover-local">Discover local</a></div>
  <div class="tips"><h3>How we label paid content</h3><p class="muted" style="margin:0">UK advertising rules (the CAP Code) say paid advertising must be obviously identifiable. So anything a business pays to promote is labelled &ldquo;Advertisement&rdquo; or &ldquo;Advertisement feature&rdquo;, shown upfront. We don&rsquo;t use &ldquo;Sponsored&rdquo;. &ldquo;Partner&rdquo; and &ldquo;Supporter&rdquo; only describe who backs a feature or the publication, never a paid promotion. Adverts never sit inside a headline or interrupt the first paragraphs, and none of them autoplay.</p></div>
  <a class="btn-dark" href="#newsletter">Talk to our team</a></div>`;
}

/* About us page. Copy from Guy's brief (7 Dec). Photos are placeholders until real Meon Valley Times photography is supplied. */
const photoSlot = (what, cls = '') => `<div class="ab-ph ${cls}" role="img" aria-label="Photograph to come: ${what}"><span>Photograph to come</span><b>${what}</b></div>`;
function aboutView() {
  const P = t => `<p>${t}</p>`;
  const team = [
    ['Steve Clark', 'Editor', 'editor@meonvalleytimes.co.uk'],
    ['Marie', '[Job title to be confirmed]', ''],
    ['Andrea Wilcox', 'Commercial partnerships', ''],
  ];
  const facts = [
    ['Registered company name', 'Meon Valley Times Ltd'],
    ['Company registration number', '<span class="tbc">[To be confirmed]</span>'],
    ['Registered office address', '<span class="tbc">[To be confirmed]</span> Based in Bishop&rsquo;s Waltham.'],
    ['Ownership', 'An independent commercial publication, founded and funded by its two founders. <span class="tbc">[Names to be confirmed]</span>'],
    ['Local News Fund award', '<span class="tbc">[Details to be confirmed]</span>'],
    ['Editorial responsibility', 'Steve Clark, Editor, has final responsibility for editorial decisions.'],
    ['Editorial standards', 'We are not currently a member of the Independent Press Standards Organisation (IPSO). Our standards are informed by the Editors&rsquo; Code of Practice.'],
    ['Editorial and commercial policies', '<a href="https://meonvalleytimes.co.uk/editorial-guidelines/">Editorial guidelines</a> &middot; <a href="#work-with-us">Commercial content and sponsorship policy</a>'],
    ['Contact details', 'News and stories: <a href="mailto:newsdesk@meonvalleytimes.co.uk">newsdesk@meonvalleytimes.co.uk</a><br>Editor: <a href="mailto:editor@meonvalleytimes.co.uk">editor@meonvalleytimes.co.uk</a>'],
  ];
  const ways = [
    ['Stay informed', 'Sign up for our free newsletter and keep up to date with the stories that matter to you.', 'Sign up for free', '#newsletter'],
    ['Share your story', 'Tell us what&rsquo;s happening in your village, school, business or community organisation.', 'Get in touch', 'mailto:newsdesk@meonvalleytimes.co.uk'],
    ['Discover local', 'Explore the businesses, places, events and experiences on your doorstep.', 'Explore the Meon Valley', '#discover-local'],
    ['Support local news', 'Help us keep independent local journalism accessible to everyone.', 'Become a reader supporter', '#support'],
    ['Work with us', 'Explore how your business or organisation can connect with local people, strengthen its presence and contribute to community life.', 'Explore business partnerships', '#work-with-us'],
  ];
  return `<article class="about">
  <header class="ab-hero">${photoSlot('A panoramic view of the Meon Valley and the South Downs', 'hero')}
    <div class="ab-hero-in wrap"><p class="ab-eyebrow">About the Meon Valley Times</p><h1>In the heart of your community</h1><p>Independent local news. Connected communities. Thriving local businesses.</p></div></header>

  <section class="ab-sec"><div class="ab-text">
    <h2>Bringing our communities together</h2>
    ${P('The Meon Valley is home to a collection of individual communities, each with its own character, history and stories to tell.')}
    ${P('The Meon Valley Times exists to inform, connect and champion those communities.')}
    ${P('We are an independent online newspaper, keeping local people informed, celebrating local achievements, asking important questions and giving a voice to the people, businesses and organisations that make this such a special place to live, work and visit.')}
    ${P('Our journalism is free to read because we believe everyone should have access to reliable local news.')}
  </div></section>

  <section class="ab-band"><div class="wrap">
    <h2 class="ab-center">Our purpose</h2>
    <div class="ab-pillars">
      <div><h3>Inform</h3><p>Providing independent, relevant and accessible local journalism, keeping people informed about the issues and decisions that affect their everyday lives.</p></div>
      <div><h3>Connect</h3><p>Bringing people, businesses and community organisations together, helping residents discover more of what&rsquo;s happening on their doorstep.</p></div>
      <div><h3>Champion</h3><p>Celebrating local life, supporting our local economy and giving a voice to the people and organisations making a positive difference in our communities.</p></div>
    </div>
  </div></section>

  <section class="ab-split"><figure>${photoSlot('A local high street, independent business or village event')}</figure>
    <div><h2>More than local news</h2>
    ${P('Being part of a community is about more than knowing what&rsquo;s happening. It&rsquo;s about feeling connected to the place you live and the people around you.')}
    ${P('Our ambition is to make the Meon Valley Times an everyday resource for local life.')}
    ${P('Somewhere you can discover what&rsquo;s happening in your village, find local businesses and services, explore places to visit, celebrate our heritage and get involved in community activities.')}
    ${P('We want to help people discover more of what&rsquo;s on their doorstep and create more opportunities for residents, businesses and community organisations to connect.')}
    <ul class="ab-links"><li><a href="#discover-local">Discover local</a></li><li><a href="#whats-on">What&rsquo;s on</a></li><li><a href="#near-me">Our villages</a></li><li><a href="#s-goodnews">Community news</a></li></ul></div></section>

  <section class="ab-sec ab-rule"><div class="ab-text">
    <h2>Why independent local journalism matters</h2>
    ${P('Local journalism plays an important role in the life of a community.')}
    ${P('It helps people understand the decisions that affect them, holds those in positions of responsibility to account and shines a light on stories that might otherwise go untold.')}
    ${P('It also celebrates the good things happening around us, from the achievements of local young people to the extraordinary contributions made by ordinary people every day.')}
    ${P('Without dedicated local journalism, many of these stories would never be told.')}
    <p class="ab-pull">We believe our communities deserve an independent local voice and that everyone should be able to access it.</p>
  </div></section>

  <section class="ab-band"><div class="ab-text">
    <h2>Building a sustainable future</h2>
    ${P('Producing independent local journalism takes time, expertise and resources.')}
    ${P('As an independent business, the Meon Valley Times is developing a sustainable model that brings together reader support, business partnerships and community initiatives.')}
    ${P('We believe thriving local businesses and thriving local communities go hand in hand.')}
    ${P('By working together, we can create opportunities that help businesses grow, enrich local life and secure the future of independent journalism in the Meon Valley.')}
    ${P('There are many ways to be part of that future, whether you&rsquo;re a reader who values local news, a small independent business looking to reach more customers or an established organisation wanting to make a meaningful contribution to the community.')}
    <p class="ab-pull">Good for local business. Good for our community.</p>
    <p class="ab-btns"><a class="btn-dark" href="#support">Support local news</a><a class="btn-line" href="#work-with-us">Work with us</a></p>
  </div></section>

  <section class="ab-sec"><div class="ab-text">
    <h2>Our commitment to independence</h2>
    ${P('Editorial independence is fundamental to everything we do.')}
    ${P('Our editor is responsible for the stories we publish and the way they are reported. Our commercial partners, funding organisations and reader supporters do not determine our editorial decisions.')}
    ${P('We are committed to accuracy, fairness, transparency and accountability.')}
    ${P('Paid promotional content is clearly identified and distinguished from independent editorial coverage.')}
    ${P('We welcome feedback from our readers and are committed to addressing concerns and correcting mistakes.')}
    <ul class="ab-links"><li><a href="https://meonvalleytimes.co.uk/editorial-guidelines/">Editorial guidelines</a></li><li><a href="https://meonvalleytimes.co.uk/editorial-guidelines/">Corrections and complaints</a></li><li><a href="#work-with-us">Commercial content and sponsorship policy</a></li><li><a href="mailto:editor@meonvalleytimes.co.uk">Contact the editorial team</a></li></ul>
  </div></section>

  <section class="ab-band"><div class="wrap">
    <div class="ab-text ab-flush"><h2>Meet the team</h2>
    ${P('Behind the Meon Valley Times is a small, dedicated team with a shared passion for local journalism and community life.')}
    ${P('Together, we&rsquo;re working to build a publication that reflects the communities it serves, champions local life and secures a sustainable future for independent local journalism.')}</div>
    <div class="ab-team">${team.map(([n, r, e]) => `<div><div class="ab-portrait" role="img" aria-label="Portrait of ${n} to come"><span>Photograph to be supplied</span></div><h3>${n}</h3><p class="ab-role">${r}</p><p class="tbc">[Biography to be supplied]</p>${e ? `<p><a href="mailto:${e}">${e}</a></p>` : ''}</div>`).join('')}</div>
  </div></section>

  <section class="ab-sec"><div class="ab-text">
    <h2>Ownership, funding and transparency</h2>
    ${P('The Meon Valley Times is operated as an independent commercial publication.')}
    ${P('Our income comes from a combination of commercial partnerships, promotional opportunities, reader contributions and grant funding where available.')}
    ${P('This income helps support the production of local journalism, the development of community resources and the ongoing operation of the publication.')}
    ${P('We believe transparency about how we operate and how we are funded is an important part of maintaining the trust of our readers and partners.')}
    <dl class="ab-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
  </div></section>

  <section class="ab-band"><div class="wrap">
    <div class="ab-text ab-flush"><h2>Be part of local life</h2>
    ${P('The Meon Valley Times is here for everyone who lives, works, visits or runs a business in our communities.')}
    ${P('There are many ways to get involved.')}</div>
    <div class="ab-ways">${ways.map(([t, d, b, h]) => `<div><h3>${t}</h3><p>${d}</p><a class="btn-dark" href="${h}">${b}</a></div>`).join('')}</div>
  </div></section>

  <section class="ab-close">${photoSlot('The Meon Valley countryside, or a local community gathering', 'close')}
    <div class="ab-close-in"><p class="ab-big">Together, we can help local life thrive.</p><p>Meon Valley Times &ndash; In the heart of your community.</p></div></section>
  </article>`;
}

/* ---------- Chrome: nav, menu, footer ---------- */
const NAV = [['home', 'Home'], ['near-me', 'Near you'], ['s-news', 'News'], ['s-crime', 'Crime'], ['s-council', 'Council'], ['s-environment', 'Environment'], ['s-education', 'Schools'], ['s-business', 'Business'], ['s-sport', 'Sport'], ['whats-on', "What's On"], ['s-goodnews', 'Good News'], ['s-nostalgia', 'Nostalgia'], ['s-opinion', 'Opinion'], ['about', 'About us']];
$('#secLinks').innerHTML = NAV.map(([h, n]) => `<a href="#${h}" data-nav="${h}"${h === 'near-me' ? ' class="near"' : ''}>${n}</a>`).join('');

$('#drawerBody').innerHTML = `
  <h3>Sections</h3><ul>${sections.map(s => `<li><a href="#s-${s.id}">${s.name}<small>&rsaquo;</small></a></li>`).join('')}</ul>
  <h3>Your village</h3><ul class="vgrid">${villages.map(v => `<li><a href="#near-me" data-village-link="${esc(v)}">${esc(v)}</a></li>`).join('')}</ul>
  <h3>Listings &amp; community</h3><ul><li><a href="#whats-on">What&rsquo;s On</a></li><li><a href="#discover-local">Discover local</a></li><li><a href="#newsletter">Send us a story</a></li><li><a href="#s-opinion">Letters</a></li></ul>
  <h3>About us</h3><ul><li><a href="#work-with-us">Work with us</a></li><li><a href="#support">Become a reader supporter</a></li><li><a href="#newsletter">Newsletters</a></li><li><a href="#about">About us</a></li></ul>`;

$('#footGrid').innerHTML = [
  ['News', sections.slice(0, 6).map(s => [s.name, '#s-' + s.id])],
  ['Community', [["What's On", '#whats-on'], ['Good News', '#s-goodnews'], ['Nostalgia', '#s-nostalgia'], ['Opinion & letters', '#s-opinion'], ['Sport', '#s-sport']]],
  ['Villages', ["Bishop's Waltham", 'Wickham', 'Droxford', 'Swanmore', 'Denmead', 'All 21 villages'].map(v => [v, '#near-me'])],
  ['Work with us', [['Business partnerships', '#work-with-us'], ['Discover local', '#discover-local'], ['Community partners', '#discover-local'], ['Advertising', '#work-with-us'], ['Reader supporters', '#support']]],
  ['About', [['About us', '#about'], ['Write for us', '#newsletter'], ['Submit a story', '#newsletter'], ['Contact', '#newsletter'], ['Support us', '#support']]],
].map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul></div>`).join('');

$('#villageGrid').innerHTML = villages.map(v => `<button class="chip" data-village="${esc(v)}">${esc(v)}</button>`).join('');
const d = TODAY; $('#today').textContent = `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]} ${d.getDate()} December 2026`;
$('#live').innerHTML = `<a href="#a-bw-robbery-charge"><span class="pill">Live</span><span>Bishop&rsquo;s Waltham armed police incident: man, 21, charged with robbery</span></a>`;

function setVillageLabel() {
  $('#villageLabel').textContent = village || 'Choose your village';
  $('#villageBtn').classList.toggle('set', !!village);
  document.querySelectorAll('#villageGrid .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.village === village));
}

/* ---------- Router ---------- */
const ANCHORS = ['newsletter', 'support', 'local', 'near', 'top'];
function render() {
  const h = location.hash.slice(1) || 'home';
  if (ANCHORS.includes(h)) { if (!main.innerHTML) main.innerHTML = home(); document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }); return; }
  let html;
  if (h === 'home') html = home();
  else if (h === 'near-me') html = nearView();
  else if (h === 'whats-on') html = eventsView();
  else if (h === 'saved') html = savedView();
  else if (h === 'work-with-us' || h === 'advertise') html = workView();
  else if (h === 'discover-local' || h === 'support-local') html = directoryView();
  else if (h === 'briefing') html = briefingView();
  else if (h === 'about') html = aboutView();
  else if (h.startsWith('s-')) html = sectionView(h.slice(2));
  else if (h.startsWith('a-')) html = articleView(h.slice(2));
  else html = home();
  main.innerHTML = html;
  $('#live').hidden = h !== 'home';
  document.querySelectorAll('[data-nav],[data-tab]').forEach(el => { const k = el.dataset.nav || el.dataset.tab; el.toggleAttribute('aria-current', k === h); if (k === h) el.setAttribute('aria-current', 'page'); });
  const cur = document.querySelector('[data-nav][aria-current]'), sl = $('#secLinks');
  if (cur && sl.scrollWidth > sl.clientWidth) { const l = cur.offsetLeft - sl.offsetLeft; if (l < sl.scrollLeft || l + cur.offsetWidth > sl.scrollLeft + sl.clientWidth) sl.scrollLeft = l - 24; }
  navFade();
  const t = h.startsWith('a-') ? byId(h.slice(2))?.title : null;
  document.title = t ? t + ' | Meon Valley Times' : 'Meon Valley Times';
  window.scrollTo(0, 0);
  closeAll();
}
window.addEventListener('hashchange', render);

/* ---------- Interactions ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function open(id) { const el = $('#' + id); el.hidden = false; el.querySelector('input,button')?.focus(); if (id === 'drawer') $('#menuBtn').setAttribute('aria-expanded', 'true'); }
function closeAll() { document.querySelectorAll('.drawer').forEach(d => d.hidden = true); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
$('#menuBtn').onclick = () => open('drawer');
$('#tabMenu').onclick = () => open('drawer');
$('#searchBtn').onclick = () => { open('searchSheet'); $('#q').focus(); };
$('#villageBtn').onclick = () => open('villageSheet');
document.querySelectorAll('.drawer').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeAll(); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); if (e.key === '/' && !e.target.closest('input')) { e.preventDefault(); $('#searchBtn').click(); } });

$('#q').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  const hits = q.length < 2 ? [] : articles.filter(a => (a.title + ' ' + a.village + ' ' + secOf(a.sec).name).toLowerCase().includes(q)).slice(0, 8);
  const evs = q.length < 2 ? [] : events.filter(ev => (ev.title + ev.where).toLowerCase().includes(q));
  $('#qResults').innerHTML = hits.map(a => `<a href="${link(a)}">${kicker(a)}<div class="hl" style="font-size:18px">${esc(a.title)}</div></a>`).join('') + evs.map(ev => `<a href="#whats-on"><span class="kicker">What's On</span><div class="hl" style="font-size:18px">${esc(ev.title)}</div></a>`).join('') || (q.length >= 2 ? '<p class="muted">No matches. Try a village name.</p>' : '<p class="muted">Try &ldquo;Wickham&rdquo;, &ldquo;police&rdquo; or &ldquo;panto&rdquo;.</p>');
});

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.save) {
    const id = t.dataset.save; saved.has(id) ? saved.delete(id) : saved.add(id); store.set('saved', [...saved]);
    document.querySelectorAll(`[data-save="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', saved.has(id)); if (!b.classList.contains('save')) b.textContent = saved.has(id) ? 'Saved' : 'Save'; });
    toast(saved.has(id) ? 'Saved for later' : 'Removed from saved');
  } else if (t.dataset.village) {
    village = t.dataset.village === village && !t.closest('#villageGrid') ? '' : t.dataset.village; store.set('village', village); setVillageLabel();
    const nb = $('#near'); if (nb) nb.outerHTML = nearBox();
    if (t.closest('#villageGrid')) { closeAll(); toast(`Showing ${village} first`); }
  } else if (t.dataset.villageLink) {
    village = t.dataset.villageLink; store.set('village', village); setVillageLabel();
    if (location.hash === '#near-me') render();
  } else if (t.dataset.open) open(t.dataset.open);
  else if (t.dataset.car) { const c = $('#evCar'); c.scrollBy({ left: Number(t.dataset.car) * c.clientWidth * 0.8, behavior: 'smooth' }); }
  else if (t.dataset.evf) main.innerHTML = eventsView(t.dataset.evf);
  else if (t.dataset.dirf) main.innerHTML = directoryView(t.dataset.dirf);
  else if (t.dataset.follow) { t.setAttribute('aria-pressed', 'true'); t.textContent = 'Following ' + t.dataset.follow; toast(`You'll get ${t.dataset.follow} stories first`); }
  else if ('share' in t.dataset) { navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => toast('Copy the address bar to share')); }
  else if (t.closest('.amounts')) { t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); e.preventDefault(); }
});
document.addEventListener('keydown', e => { const c = e.target.closest?.('#evCar'); if (c && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) c.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 260, behavior: 'smooth' }); });

$('#nlForm').addEventListener('submit', e => { e.preventDefault(); $('#nlMsg').textContent = 'Thanks! This is a prototype, so no email was stored.'; });

/* sticky header state + reading progress */
const secnav = $('#secnav');
function navFade() { const sl = $('#secLinks'); sl.classList.toggle('fade-l', sl.scrollLeft > 4); sl.classList.toggle('fade-r', sl.scrollLeft + sl.clientWidth < sl.scrollWidth - 4); }
$('#secLinks').addEventListener('scroll', navFade, { passive: true });
new ResizeObserver(navFade).observe($('#secLinks'));
const io = new IntersectionObserver(([en]) => secnav.classList.toggle('stuck', !en.isIntersecting), { rootMargin: '-1px 0px 0px 0px' });
io.observe($('.tagline'));
window.addEventListener('scroll', () => { const p = $('#prog'); if (!p) return; const h = document.documentElement; p.style.width = Math.min(100, h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive: true });

/* PWA: install prompt + service worker (both fail quietly where not allowed) */
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!store.get('installDismissed', false)) $('#install').hidden = false; });
const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
if (!standalone && !store.get('installDismissed', false) && window.innerWidth < 641) setTimeout(() => { $('#install').hidden = false; }, 2500);
$('#installX').onclick = () => { $('#install').hidden = true; store.set('installDismissed', true); };
$('#installGo').onclick = async () => { if (deferred) { deferred.prompt(); deferred = null; } else toast('On iPhone: tap Share, then Add to Home Screen'); $('#install').hidden = true; };
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}

setVillageLabel();
render();
}
