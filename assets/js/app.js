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
      <div class="list-biz"><span><b>Run a local business?</b> Make sure local people can find you. Add your business to our directory for free.</span><span class="list-biz-btns"><a class="btn-dark" href="#add-business" data-src="homepage">Add your business for free</a><a class="list-biz-more" href="#work-with-us">Other ways to work with us</a></span></div>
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
  <section class="add-cta top" aria-labelledby="addTopH"><div><h2 id="addTopH">Is your business missing?</h2><p>We&rsquo;re building a comprehensive guide to our local business community. Make sure you&rsquo;re part of it.</p><p class="add-small">No charge. No obligation. Open to all eligible local businesses.</p></div><a class="btn-lime" href="#add-business" data-src="directory-top">Add your business for free</a></section>
  <div class="ev-filters" role="group" aria-label="Filter by category">${cats.map(c => `<button class="chip" data-dirf="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('')}</div>
  ${cat === 'All' ? `<section class="sec" style="margin-top:8px">${secHead('Community partners')}<div class="feat">${partners.filter(p => p.featured).map(p => `<article class="feat-card"><span class="tag-ad">Community partner</span><span class="mono">${mono(p.name)}</span><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><p class="offer">${esc(p.offer)}</p><span class="muted small">${esc(p.village)} &middot; ${esc(p.cat)}</span></article>`).join('')}</div></section>` : ''}
  <section class="sec">${secHead(cat === 'All' ? 'All listings' : esc(cat))}<div class="dir">${l.map(p => `<article class="dir-card${p.charity ? ' charity' : ''}"><span class="mono">${mono(p.name)}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><ul><li>${esc(p.village)}</li><li>${esc(p.hours)}</li>${p.offer ? `<li class="offer">${esc(p.offer)}</li>` : ''}</ul></div><span class="badge-local">${p.charity ? 'Charity &middot; free listing' : 'Business supporter'}</span></article>`).join('')}</div></section>
  <section class="add-cta" aria-labelledby="addCtaH"><div><h2 id="addCtaH">Do you run a local business?</h2><p>Help us build the most comprehensive guide to local businesses, services and experiences across the Meon Valley.</p><p>Whether you&rsquo;re an independent retailer, a sole trader, a home-based business or an established local employer, we&rsquo;d love to include you.</p><p><b>Adding your business to our directory is completely free.</b></p></div><a class="btn-lime" href="#add-business" data-src="directory-bottom">Add your business for free</a></section>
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

/* Admin review screen: a visual mock-up only. No real data, login or actions yet (see BACKEND.md). */
function adminView() {
  const rows = [
    ['MVT-261207-K4QZ', 'Sample Bakery', 'Food & drink', 'Wickham', '7 Dec 2026', 'Pending approval', 'homepage', 'Enhanced business profiles', 'Yes', ''],
    ['MVT-261206-P2LA', 'Sample Garden Services', 'Gardens & outdoors', 'Droxford', '6 Dec 2026', 'Pending approval', 'directory-top', '', 'No', 'Possible duplicate of an existing listing'],
    ['MVT-261205-T9WE', 'Sample Yoga Studio', 'Sport & fitness', "Bishop's Waltham", '5 Dec 2026', 'More information requested', 'work-with-us', 'Community partnerships', 'Yes', ''],
  ];
  return `<div class="wrap admin"><header class="page-head"><p class="crumb">Admin &rsaquo; Directory submissions</p><h1>Directory submissions</h1><p class="mock-note"><b>Mock-up only.</b> This shows how the review screen could work. It has no login, no real submissions and the buttons do nothing. Sample entries are invented for illustration.</p></header>
  <div class="adm-filters"><label>Search<input placeholder="Business name or reference"></label><label>Status<select><option>Pending approval</option><option>More information requested</option><option>Approved</option><option>Rejected</option><option>All</option></select></label><label>Category<select><option>All categories</option>${BIZ_CATS.map(c => `<option>${esc(c)}</option>`).join('')}</select></label><label>Village<select><option>All villages</option>${villages.map(v => `<option>${esc(v)}</option>`).join('')}</select></label><label>Submitted<select><option>Last 30 days</option><option>Last 7 days</option><option>All time</option></select></label><button class="btn-line sm" type="button">Export CSV</button></div>
  <div class="adm-table" role="region" aria-label="Submissions" tabindex="0"><table><thead><tr><th>Reference</th><th>Business</th><th>Category</th><th>Village</th><th>Submitted</th><th>Status</th><th>Source</th><th>Commercial interest</th><th>Marketing consent</th><th></th></tr></thead><tbody>
  ${rows.map(r => `<tr><td>${r[0]}</td><td><b>${esc(r[1])}</b>${r[9] ? `<br><span class="adm-dup">${r[9]}</span>` : ''}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${r[4]}</td><td><span class="adm-st">${r[5]}</span></td><td>${r[6]}</td><td>${r[7] || '&ndash;'}</td><td>${r[8]}</td><td><button class="btn-line sm" type="button">Review</button></td></tr>`).join('')}
  </tbody></table></div>
  <section class="adm-detail"><h2>Reviewing: Sample Bakery <span class="adm-st">Pending approval</span></h2>
    <div class="adm-cols"><div><h3>Public listing (editable)</h3><p><b>Category:</b> Food & drink &middot; <b>Village:</b> Wickham</p><p><b>Description:</b> Sample description text as submitted, editable before approval.</p><p><b>Contact:</b> phone and website as submitted</p><p><b>Address shown publicly:</b> No (home-based)</p></div>
    <div class="adm-private"><h3>Private (never published)</h3><p><b>Submitted by:</b> sample name, owner</p><p><b>Verification email:</b> shown here only</p><p><b>Commercial interest:</b> Enhanced business profiles</p><p><b>Marketing consent:</b> Yes, with date and wording stored</p><label>Internal verification notes<textarea rows="3" placeholder="For example: checked Companies House and website"></textarea></label></div></div>
    <p class="ab-btns"><button class="btn-dark" type="button">Approve and publish</button><button class="btn-line" type="button">Request more information</button><button class="btn-line" type="button">Reject</button></p>
  </section></div>`;
}

/* Free business listing submission (Guy's brief, 7 Dec). Netlify Forms, front-end only. */
const BIZ_CATS = ['Arts & crafts', 'Beauty & wellbeing', 'Building & trades', 'Childcare & education', 'Food & drink', 'Gardens & outdoors', 'Gifts & retail', 'Health & care', 'Home & interiors', 'Hospitality & accommodation', 'Leisure & attractions', 'Motoring', 'Pets & animals', 'Professional services', 'Sport & fitness', 'Other'];
function addBusinessView() {
  const opt = l => l.map(c => `<option>${esc(c)}</option>`).join('');
  const f = (id, label, type = 'text', extra = '') => `<label for="ab-${id}">${label}</label><input id="ab-${id}" name="${id}" type="${type}" ${extra}>`;
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#discover-local">Discover local</a> &rsaquo; Add your business</p><h1>Add your business for free</h1><p>Tell us about your business and we&rsquo;ll add it to Discover local, our guide to businesses, services and experiences across the Meon Valley. Fields marked <span class="req">required</span> must be filled in.</p></header>
  <form class="biz-form" id="bizForm" name="business-listing" method="POST" enctype="multipart/form-data" data-netlify="true" netlify-honeypot="bot-field" novalidate>
    <input type="hidden" name="form-name" value="business-listing"><p class="hp"><label>Leave this empty <input name="bot-field"></label></p>

    <fieldset><legend>Public business information</legend><p class="fs-note">This is what readers will see in the directory.</p>
      ${f('business-name', 'Business name <span class="req">required</span>', 'text', 'required autocomplete="organization"')}
      <label for="ab-category">Business category <span class="req">required</span></label><select id="ab-category" name="category" required><option value="">Choose a category</option>${opt(BIZ_CATS)}</select>
      <label for="ab-category2">Secondary business category <span class="opt">(optional)</span></label><select id="ab-category2" name="category-secondary"><option value="">None</option>${opt(BIZ_CATS)}</select>
      <label for="ab-village">Village or town <span class="req">required</span></label><select id="ab-village" name="village" required><option value="">Choose a village or town</option>${opt([...villages, 'Other'])}</select>
      <label for="ab-desc">Business description <span class="req">required</span></label><p class="hint" id="ab-desc-hint">Up to 100 words about what you do.</p><textarea id="ab-desc" name="description" rows="5" required aria-describedby="ab-desc-hint ab-desc-count"></textarea><p class="hint" id="ab-desc-count" aria-live="polite">0 of 100 words</p>
      ${f('address', 'Business address <span class="opt">(optional)</span>', 'text', 'autocomplete="street-address"')}
      <label class="check"><input type="checkbox" name="hide-address" value="yes"> Don&rsquo;t show my street address publicly (for example, if you work from home)</label>
      ${f('areas-served', 'Areas served', 'text', 'placeholder="For example, Wickham, Droxford and Soberton"')}
      ${f('opening-hours', 'Opening hours', 'text', 'placeholder="For example, Mon to Fri 9am to 5pm"')}
      <h3 class="fs-sub">Public contact details</h3><p class="hint" id="ab-contact-hint">Please give at least one way for customers to contact you.</p>
      <div class="contact-grid" role="group" aria-describedby="ab-contact-hint">
        <div>${f('phone', 'Business telephone number', 'tel', 'autocomplete="tel"')}</div>
        <div>${f('business-email', 'Business email address', 'email')}</div>
        <div>${f('website', 'Website URL', 'url', 'placeholder="https://"')}</div>
        <div>${f('facebook', 'Facebook page URL', 'url', 'placeholder="https://facebook.com/"')}</div>
        <div>${f('instagram', 'Instagram profile URL', 'url', 'placeholder="https://instagram.com/"')}</div>
        <div>${f('linkedin', 'LinkedIn page URL', 'url', 'placeholder="https://linkedin.com/company/"')}</div>
      </div>
      <p class="form-err" id="ab-contact-err" role="alert"></p>
      <label for="ab-logo">Business logo or photograph</label><p class="hint">JPG or PNG, up to 5MB.</p><input id="ab-logo" name="logo" type="file" accept="image/jpeg,image/png" aria-describedby="ab-logo-err"><p class="form-err" id="ab-logo-err" role="alert"></p>
    </fieldset>

    <fieldset><legend>Private verification information</legend><p class="fs-note private">This information is for verification and administration purposes only. It will not be published.</p>
      ${f('submitter-name', 'Your name <span class="req">required</span>', 'text', 'required autocomplete="name"')}
      ${f('submitter-role', 'Your position or relationship to the business <span class="req">required</span>', 'text', 'required placeholder="For example, owner, manager or marketing lead"')}
      ${f('submitter-email', 'Your contact email address <span class="req">required</span>', 'email', 'required autocomplete="email"')}
      ${f('submitter-phone', 'Your contact telephone number <span class="opt">(optional)</span>', 'tel', 'autocomplete="tel"')}
    </fieldset>

    <fieldset><legend>Optional: other ways we could work together</legend><p class="fs-note">Tick any you&rsquo;d like to hear more about. This is entirely optional and doesn&rsquo;t affect your free listing.</p>
      <label class="check"><input type="checkbox" name="interest" value="Enhanced business profiles"> Enhanced business profiles</label>
      <label class="check"><input type="checkbox" name="interest" value="Promoting their business locally"> Promoting my business locally</label>
      <label class="check"><input type="checkbox" name="interest" value="Community partnerships"> Community partnerships</label>
      <label class="check"><input type="checkbox" name="interest" value="Supporting local projects and initiatives"> Supporting local projects and initiatives</label>
    </fieldset>

    <fieldset><legend>Keeping in touch</legend>
      <label class="check"><input type="checkbox" name="marketing-consent" value="yes" id="ab-consent"> <span id="ab-consent-text">I&rsquo;d like to receive occasional Meon Valley Times business updates and marketing emails. I can unsubscribe at any time.</span></label>
      <p class="hint">Optional. Your free listing does not depend on this.</p>
      <input type="hidden" name="consent-wording"><input type="hidden" name="consent-date">
    </fieldset>

    <fieldset><legend>Confirm and submit</legend>
      <p class="fs-note private">Every listing is reviewed by our team before it is published. We may contact you if we need more information.</p>
      <label class="check"><input type="checkbox" name="confirm-authorised" value="yes" required> I am authorised to submit information on behalf of this business. <span class="req">required</span></label>
      <label class="check"><input type="checkbox" name="confirm-accurate" value="yes" required> The information provided for publication is accurate. <span class="req">required</span></label>
      <label class="check"><input type="checkbox" name="confirm-terms" value="yes" required> I accept the <a href="https://meonvalleytimes.co.uk/terms-conditions/" target="_blank" rel="noopener">directory listing terms</a> and acknowledge the <a href="https://meonvalleytimes.co.uk/privacy-policy/" target="_blank" rel="noopener">privacy notice</a>. <span class="req">required</span></label>
      <label class="check"><input type="checkbox" name="confirm-images" value="yes" required> I have permission to provide any photographs or logos submitted for publication. <span class="req">required</span></label>
    </fieldset>
    <input type="hidden" name="reference"><input type="hidden" name="source"><input type="hidden" name="status" value="Pending approval">

    <p class="form-err" id="ab-err" role="alert"></p>
    <button class="btn-dark" type="submit">Submit my free listing</button>
    <p class="form-msg" id="ab-msg" role="status"></p>
  </form></div>`;
}

/* Work with us page. Copy from Guy's brief (7 Dec). Packages and values are unchanged; photos are placeholders. */
function workView() {
  const P = t => `<p>${t}</p>`;
  const routes = [
    ['Become a community partner', 'Long-term relationships with established businesses that want to build their reputation, contribute to local life and support independent journalism.', 'Indicative annual value: £3,000–£6,000+', 'Community partners', 'Established local employers and organisations wanting a lasting, visible role in local life.'],
    ['Grow your local presence', 'Accessible opportunities for smaller businesses to be discovered, promote their services and connect with local customers, starting with a listing in Discover local.', 'Indicative annual value: £100–£600+', 'Business supporters', 'Independent shops, trades and services wanting more local customers.'],
    ['Make something happen', 'Support a specific community initiative, campaign, event or project that aligns with your organisation&rsquo;s ambitions and values.', 'Individually costed projects', 'Project partners', 'Organisations with a cause, campaign or event they want to bring to life.'],
    ['Support something useful', 'Become the recognised partner of a regular feature such as the weather, newsletter, What&rsquo;s On, local sport or heritage.', 'Recurring feature partnerships', 'Feature partners', 'Businesses wanting regular, trusted visibility alongside features readers use every week.'],
  ];
  const ads = [
    ['Display advertising', 'One banner and one side panel per page, never inside the story text. Labelled &ldquo;Advertisement&rdquo;.'],
    ['Advertisement features', 'A feature written with your business, labelled &ldquo;Advertisement feature&rdquo; and produced separately from the newsroom.'],
    ['Newsletter advertising', 'One slot a week in the 7am Valley Briefing, labelled &ldquo;Advertisement&rdquo;.'],
  ];
  const stats = [['19,800', 'monthly active website users'], ['10,681', 'Facebook followers'], ['1,100', 'email edition subscribers'], ['33,000', 'Facebook engagements in November'], ['145,000', 'combined Facebook post reach in November']];
  const themes = [
    ['A greener Meon Valley', 'Explore opportunities to support environmental awareness, conservation, sustainability and greener living across our communities.', 'Meon Valley countryside or a local conservation project'],
    ['Championing local businesses', 'Help residents discover independent shops, local food and drink, services and experiences, encouraging more people to spend locally.', 'An independent shop or local market'],
    ['The next generation', 'Explore initiatives that celebrate young people, amplify their voices and connect them with educational, skills and career opportunities.', 'Young people at a local school or community event'],
    ['Celebrating our heritage', 'Help preserve and celebrate the stories, places, traditions and people that make the Meon Valley distinctive.', 'A recognisable Meon Valley landmark'],
  ];
  const faq = [
    ['Do I need to commit to an annual partnership?', 'No. There are different ways to work with us, from free business listings and individual promotional opportunities to longer-term commercial partnerships.'],
    ['Can small independent businesses get involved?', 'Absolutely. We want the Meon Valley Times to be accessible to businesses of all sizes.'],
    ['Can we develop a partnership around a particular cause or project?', 'Yes. We welcome conversations with organisations interested in supporting community initiatives that align with their priorities and values.'],
    ['Does becoming a partner influence editorial coverage?', 'No. Editorial decisions remain independent. Paid promotional content is clearly identified.'],
    ['How will I know whether my partnership is delivering value?', 'We will agree appropriate objectives and reporting arrangements depending on the nature of your partnership.'],
  ];
  return `<article class="about work">
  <header class="ab-hero">${photoSlot('A vibrant Meon Valley high street, local business or community event', 'hero')}
    <div class="ab-hero-in wrap"><p class="ab-eyebrow">Work with us</p><h1>Good for local business. Good for our community.</h1><p>Connect with local people. Grow your presence. Make a difference.</p>
    <p class="ab-btns"><a class="btn-lime" href="#work-with-us" data-jump="wk-contact">Let&rsquo;s talk</a><a class="btn-ghost" href="#work-with-us" data-jump="wk-options">Explore our opportunities</a></p></div></header>

  <section class="ab-sec"><div class="ab-text">
    ${P('The Meon Valley is home to a thriving network of independent businesses, established employers, entrepreneurs and organisations that contribute to the character and success of our communities.')}
    ${P('At the Meon Valley Times, we believe local businesses and local communities thrive together.')}
    ${P('As an independent local newspaper, we bring people together through the stories we tell, the information we share and our understanding of local life.')}
    ${P('We want to help businesses build meaningful connections with the people who live, work and spend their money here.')}
    ${P('Whether you&rsquo;re looking to attract new customers, strengthen your local reputation or make a positive contribution to the community, there are many ways we can work together.')}
  </div></section>

  <section class="wk-stats-band"><div class="wrap">
    <h2>Your connection to local life</h2>
    <p class="wk-lede">The Meon Valley Times reaches an established and engaged audience across our website, email edition and social media channels.</p>
    <ul class="wk-stats">${stats.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
    <p class="wk-note">Website figures are based on average monthly active users from September to November 2026. Social media figures relate to November 2026. Combined post reach is cumulative and does not represent unique individuals.</p>
  </div></section>

  <section class="ab-sec"><div class="wrap">
    <div class="ab-text ab-flush"><h2>More than advertising</h2>
    ${P('We believe the most valuable commercial relationships start with understanding what a business wants to achieve.')}
    ${P('Our approach brings together three complementary opportunities.')}</div>
    <div class="ab-pillars">
      <div><h3>Grow your business</h3><p>Reach local customers, increase awareness of your products and services, and strengthen your reputation within the communities you serve.</p></div>
      <div><h3>Strengthen our community</h3><p>Be part of meaningful projects, campaigns and initiatives that enrich local life and align with the things that matter to your organisation.</p></div>
      <div><h3>Support independent local journalism</h3><p>Help secure the future of a trusted local voice, keeping reliable local news accessible to everyone.</p></div>
    </div>
  </div></section>

  <section class="ab-split"><figure>${photoSlot('A local business owner serving customers in the Meon Valley')}</figure>
    <div><h2>What matters to your business?</h2>
    ${P('Every business is different. You might be looking to:')}
    <ul class="wk-ticks"><li>Attract more local customers.</li><li>Increase footfall or generate enquiries.</li><li>Build awareness and strengthen your reputation.</li><li>Promote a new product, service or event.</li><li>Attract and recruit local talent.</li><li>Demonstrate your commitment to sustainability.</li><li>Support local causes and community initiatives.</li><li>Establish a stronger presence within the Meon Valley.</li></ul>
    ${P('Whatever your ambitions, we&rsquo;d like to understand what matters to you and explore how we can help.')}</div></section>

  <section class="ab-sec wk-free"><div class="ab-text">
    <h2>Start with a free business listing</h2>
    <p>You don&rsquo;t need a marketing budget to be part of the Meon Valley Times business community. Add your business to our local directory and help more people discover what you do.</p>
    <p class="ab-btns"><a class="btn-dark" href="#add-business" data-src="work-with-us">Claim your free business listing</a></p>
  </div></section>

  <section class="ab-band" id="wk-options"><div class="wrap">
    <div class="ab-text ab-flush"><h2>Find the right opportunity for your business</h2>
    ${P('From accessible opportunities for independent businesses to longer-term partnerships with established organisations, there are many ways to work with the Meon Valley Times.')}
    ${P('You can start with a free business directory listing, develop your local presence through promotional opportunities, support a regular feature or work with us on a wider community initiative.')}</div>
    <div class="wk-routes">${routes.map(([t, d, v, who, best]) => `<div class="wk-route"><p class="wk-who">${who}</p><h3>${t}</h3><p>${d}</p><p class="wk-best"><b>Best for:</b> ${best}</p><p class="wk-val">${v}</p></div>`).join('')}</div>
    <h3 class="wk-sub">Promotional opportunities and advertising</h3>
    <p class="wk-subp">When you are paying to promote your business, we call it advertising and label it that way, so readers can always tell it apart from our journalism.</p>
    <div class="wk-ads">${ads.map(([t, d]) => `<div><p class="wk-who">Advertising</p><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
    <div class="wk-tailored"><div><h3>Charities and community groups</h3><p>Free event listings and a free Discover local listing for registered charities, a monthly Charity of the month slot in the Valley Briefing, and reduced rates for project partnerships.</p></div>
      <div><h3>Need something different?</h3><p>If none of these fit, we&rsquo;d be happy to talk about a tailored partnership built around what you want to achieve.</p><a class="btn-dark" href="#work-with-us" data-jump="wk-contact">Talk to us about a tailored partnership</a></div></div>
    <p class="wk-note">These are proposed routes rather than final packages. Values are indicative while we cost them and test demand. Readers can also <a href="#support">become reader supporters</a>.</p>
  </div></section>

  <section class="ab-sec"><div class="wrap">
    <div class="ab-text ab-flush"><h2>Together, we could make something happen</h2>
    ${P('We want to develop opportunities that bring local businesses, residents and community organisations together around shared interests.')}
    ${P('From sustainability and education to local heritage and independent businesses, there are many ways to make a positive contribution to local life.')}</div>
    <div class="wk-themes">${themes.map(([t, d, img]) => `<div>${photoSlot(img)}<p class="wk-who">Potential future initiative</p><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
    <p class="wk-note ab-center">These are examples of potential future initiatives. We welcome conversations with businesses and organisations interested in helping bring them to life.</p>
    <p class="ab-btns" style="justify-content:center"><a class="btn-dark" href="#work-with-us" data-jump="wk-contact">Explore a community partnership</a></p>
  </div></section>

  <section class="ab-band"><div class="ab-text">
    <h2>A partnership that works for your business</h2>
    ${P('We want our commercial relationships to deliver meaningful, ongoing value.')}
    ${P('We&rsquo;ll work with you to understand your business, identify relevant opportunities and agree an approach that reflects your objectives, interests and budget.')}
    ${P('Depending on the type of partnership, this could include:')}
    <ul class="wk-ticks"><li>Visibility across our website, newsletter and social media channels.</li><li>Enhanced business profiles and promotional opportunities.</li><li>Opportunities to share your business stories and expertise.</li><li>Involvement in relevant community campaigns and initiatives.</li><li>Regular communication, reviews and performance reporting.</li></ul>
    <p class="ab-pull">Our ambition is to build long-term relationships that benefit both your business and the wider community.</p>
  </div></section>

  <section class="ab-sec"><div class="ab-text">
    <h2>Our independence matters</h2>
    ${P('The trust of our readers is fundamental to the value of the Meon Valley Times.')}
    ${P('Our commercial partnerships help support the future of independent local journalism, but they do not influence editorial decisions.')}
    ${P('Paid promotional content is clearly identified and distinguished from independent editorial coverage.')}
    ${P('We believe this transparency protects our readers, our publication and the businesses that choose to work with us.')}
    <details class="wk-label"><summary>Commercial content policy: how we label paid content</summary><p>UK advertising rules (the CAP Code) say paid advertising must be obviously identifiable. Anything a business pays to promote is labelled &ldquo;Advertisement&rdquo; or &ldquo;Advertisement feature&rdquo;, shown upfront. We don&rsquo;t use &ldquo;Sponsored&rdquo;. &ldquo;Partner&rdquo; and &ldquo;Supporter&rdquo; only describe who backs a feature or the publication, never a paid promotion. Adverts never sit inside a headline or interrupt the first paragraphs, and none of them autoplay.</p></details>
    <ul class="ab-links"><li><a href="#about">About us</a></li><li><a href="https://meonvalleytimes.co.uk/editorial-guidelines/">Editorial guidelines</a></li></ul>
  </div></section>

  <section class="ab-band" id="wk-contact"><div class="wrap wk-contact">
    <div><h2>Let&rsquo;s start a conversation</h2>
    ${P('Whether you&rsquo;re an independent business looking to reach more customers, an established local employer or an organisation with an idea for a community initiative, we&rsquo;d love to hear from you.')}
    ${P('Tell us a little about your business and what you&rsquo;re looking to achieve. Together, we can explore the opportunities that are right for you.')}
    <div class="wk-person"><b>Andrea Wilcox</b><span>Commercial partnerships</span><span>Meon Valley Times</span><a href="mailto:andrea.wilcox@meonvalleytimes.co.uk">andrea.wilcox@meonvalleytimes.co.uk</a></div>
    <p class="ab-btns"><a class="btn-dark" href="mailto:andrea.wilcox@meonvalleytimes.co.uk">Get in touch</a><a class="btn-line" href="#work-with-us" data-jump="wk-options">Explore partnership opportunities</a></p></div>
    <form class="wk-form" id="wkForm" name="work-enquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="work-enquiry"><p class="hp"><label>Leave this empty <input name="bot-field"></label></p>
      <label for="wkName">Name</label><input id="wkName" name="name" required autocomplete="name">
      <label for="wkOrg">Business or organisation</label><input id="wkOrg" name="organisation" required autocomplete="organization">
      <label for="wkEmail">Email address</label><input id="wkEmail" name="email" type="email" required autocomplete="email">
      <label for="wkTel">Telephone number <span>(optional)</span></label><input id="wkTel" name="telephone" type="tel" autocomplete="tel">
      <label for="wkAim">What would you like to achieve?</label><textarea id="wkAim" name="aims" rows="5" required></textarea>
      <label for="wkHeard">How did you hear about us? <span>(optional)</span></label><input id="wkHeard" name="heard">
      <button class="btn-dark" type="submit">Send enquiry</button><p class="form-msg" id="wkMsg" role="status"></p>
    </form>
  </div></section>

  <section class="ab-sec"><div class="ab-text">
    <h2>Frequently asked questions</h2>
    <div class="wk-faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div></section>
  </article>`;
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
  else if (h === 'add-business') html = addBusinessView();
  else if (h === 'admin-listings') html = adminView();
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

document.addEventListener('input', e => {
  if (e.target.id !== 'ab-desc') return;
  const n = e.target.value.trim().split(/\s+/).filter(Boolean).length, c = $('#ab-desc-count');
  c.textContent = `${n} of 100 words`; c.classList.toggle('over', n > 100);
});
document.addEventListener('click', e => { const t = e.target.closest('[data-src]'); if (t) sessionStorage.setItem('mvtSrc', t.dataset.src); });
document.addEventListener('submit', e => {
  if (e.target.id !== 'bizForm') return;
  e.preventDefault();
  const f = e.target, err = $('#ab-err'), cerr = $('#ab-contact-err'), lerr = $('#ab-logo-err');
  err.textContent = cerr.textContent = lerr.textContent = '';
  const words = f.description.value.trim().split(/\s+/).filter(Boolean).length;
  const contact = ['phone', 'business-email', 'website', 'facebook', 'instagram', 'linkedin'].some(n => f.elements[n].value.trim());
  const file = f.logo.files[0];
  const fileOk = !file || (['image/jpeg', 'image/png'].includes(file.type) && file.size <= 5 * 1024 * 1024);
  if (!contact) cerr.textContent = 'Please add at least one public contact method.';
  if (!fileOk) lerr.textContent = 'Please choose a JPG or PNG image of 5MB or less.';
  const msgs = [];
  if (!f.checkValidity()) msgs.push('Please complete the required fields and confirmations.');
  if (words > 100) msgs.push('Please keep the business description to 100 words or fewer.');
  if (!contact) msgs.push('Add at least one public contact method.');
  if (msgs.length || !fileOk) {
    err.textContent = msgs.join(' ');
    (f.querySelector(':invalid') || (!contact && f.elements.phone) || (!fileOk && f.logo) || f.description).focus(); return;
  }
  const d = new Date(), ref = `MVT-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  f.reference.value = ref;
  f.source.value = sessionStorage.getItem('mvtSrc') || 'direct';
  f['consent-wording'].value = f['marketing-consent'].checked ? $('#ab-consent-text').textContent : '';
  f['consent-date'].value = f['marketing-consent'].checked ? d.toISOString() : '';
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  fetch('/', { method: 'POST', body: new FormData(f) })
    .then(r => { if (!r.ok) throw 0; sessionStorage.removeItem('mvtSrc'); f.outerHTML = `<div class="biz-done" role="status" tabindex="-1" id="bizDone"><h2>Thank you, we&rsquo;ve received your listing</h2><p>Your reference is <b>${ref}</b>.</p><p>Our team reviews every listing before it is published. We may contact you if we need any further information.</p><p class="hint">Prototype note: the submission is stored in Netlify Forms. Confirmation and approval emails are not set up yet.</p><p><a class="btn-dark" href="#discover-local">Back to Discover local</a></p></div>`; $('#bizDone').focus(); })
    .catch(() => { btn.disabled = false; err.textContent = 'Sorry, your listing could not be sent. Please try again, or email andrea.wilcox@meonvalleytimes.co.uk.'; });
});
document.addEventListener('click', e => { const j = e.target.closest('[data-jump]'); if (!j) return; e.preventDefault(); document.getElementById(j.dataset.jump)?.scrollIntoView({ behavior: 'smooth' }); });
document.addEventListener('submit', e => {
  if (e.target.id !== 'wkForm') return;
  e.preventDefault();
  const f = e.target, msg = $('#wkMsg');
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
    .then(r => { if (!r.ok) throw 0; f.reset(); msg.textContent = 'Thank you. Andrea will be in touch soon.'; })
    .catch(() => { msg.textContent = 'Sorry, that didn\u2019t send. Please email andrea.wilcox@meonvalleytimes.co.uk.'; });
});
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
