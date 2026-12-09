{
const { sections, areas, villages, slug, articles, events, partners, commercial, themes, initiatives, guides, tools, contacts } = window.MVT;
const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const TODAY = new Date(2026, 11, 9); // prototype "today", matches scraped content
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
document.addEventListener('error', e => { const im = e.target; if (im.tagName === 'IMG' && im.dataset.fb) { im.src = im.dataset.fb; delete im.dataset.fb; return; } if (im.tagName === 'IMG' && im.closest('.ph-fig')) { im.closest('.ph-fig').remove(); return; } const ph = e.target.tagName === 'IMG' && e.target.closest('.ph'); if (!ph) return; const card = ph.closest('.card'); if (card) { card.classList.add('no-img'); (ph.closest('a') || ph).remove(); } else ph.closest('figure')?.remove() ?? ph.remove(); }, true);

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
/* ---------- Warm building blocks (Dec 9 iteration) ----------
   Section heads carry the three hills from Steve's logo instead of a heavy rule.
   Photographs are photo-real AI images, captioned as such. If a newer photo has not been
   added to the repo yet, the image quietly falls back to an existing one (data-fb). */
const AI = 'Illustrative image, generated with AI for this prototype.';
const P = n => `assets/img/photos/${n}.jpg`;
const FB = { street: 'chalk-stream', lens: 'drone', carols: 'volunteers', goodnews: 'volunteers', village: 'drone', contribute: 'support' };
const photo = (n, alt, cls = '', cap = AI) => `<figure class="ph-fig ${cls}"><img src="${P(n)}"${FB[n] ? ` data-fb="${P(FB[n])}"` : ''} alt="${esc(alt)}" loading="lazy">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const hills = '<span class="hills" aria-hidden="true"><i></i><i></i><i></i></span>';
const wHead = (title, href, extra = '', more = 'See more') => `<div class="w-head">${hills}<h2>${href ? `<a href="${href}">${title}</a>` : title}</h2>${extra}${href ? `<a class="more" href="${href}">${more} &rsaquo;</a>` : ''}</div>`;
const themeOf = id => themes.find(t => t.id === id);
const liveThemes = () => themes.filter(t => t.status === 'live' && articles.some(a => a.themes.includes(t.id)));
const inTheme = id => sorted(articles.filter(a => a.themes.includes(id)));
const inVillage = v => sorted(articles.filter(a => a.villages.includes(v) && !a.partner));
const inCat = id => sorted(articles.filter(a => a.cats.includes(id) && (id === 'brief' || !a.brief)));
const areaOf = v => areas.find(x => x.villages.includes(v));
const vLink = v => `#v-${slug(v)}`;
const mail = (to, subject) => `mailto:${to}?subject=${encodeURIComponent(subject)}`;
const nlInline = (src = '') => `<form class="nl-inline" data-nl="${src}"><div><h3>Get the free weekly newsletter</h3><p>Local news, straight to your inbox every Friday. Free, and you can leave any time.</p></div><label class="vh" for="nl-${src}">Email address</label><div class="row"><input id="nl-${src}" type="email" placeholder="you@example.com" required autocomplete="email"><button class="btn-dark">Sign up</button></div><p class="form-msg" role="status"></p></form>`;
const contributeBox = (title, text, subject, cta = 'Send it to us') => `<div class="give"><h3>${title}</h3><p>${text}</p><a class="btn-dark sm" href="${mail(contacts.news, subject)}">${cta}</a></div>`;
const tallySlot = t => t.tally ? `<iframe class="tally" src="https://tally.so/embed/${esc(t.tally)}?hideTitle=1&transparentBackground=1" title="${esc(t.name)} contribution form" loading="lazy"></iframe>`
  : `<div class="tally-slot" role="note"><b>Contribution form</b><span>A Tally form for ${esc(t.name.toLowerCase())} will be embedded here when it is ready. Until then, readers can email the newsdesk.</span></div>`;

function home() {
  const news = sorted(articles.filter(a => !a.brief && !a.partner && !a.themes.includes('nostalgia') && a.sec !== 'opinion'));
  const lead = news.find(a => a.photo), seconds = news.filter(a => a !== lead).slice(0, 2);
  const briefs = inCat('brief');
  const most = ['bw-arrest-video', 'bw-knife-arrest', 'bw-robbery-charge', 'visa-sponsorship', 'planning-rules'].map(byId);
  const spot = inCat('spotlight')[0];
  const seen = new Set([lead.photo, ...seconds.map(a => a.photo)]);
  const more = news.filter(a => ![lead, ...seconds].includes(a) && !a.themes.includes('good-news') && (!a.photo || !seen.has(a.photo) && seen.add(a.photo))).slice(0, 4);
  const good = [...inTheme('good-news')].sort((x, y) => !!y.photo - !!x.photo).slice(0, 4);
  const nost = inTheme('nostalgia');
  const areaChips = areas.map(x => `<div class="area"><h3>${esc(x.name)}</h3><p>${x.villages.map(v => `<a href="${vLink(v)}">${esc(v)}</a>`).join('')}</p></div>`).join('');
  return `
  <div class="wrap">
    <section class="w-top" aria-label="Latest news">
      <div class="w-lead">
        <article class="lead">${lead.photo ? `<a href="${link(lead)}" tabindex="-1" aria-hidden="true">${pic(lead)}</a>` : ''}${kicker(lead)}<a href="${link(lead)}"><h2 class="hl">${esc(lead.title)}</h2></a><p class="ex">${esc(lead.excerpt)}</p><div class="meta"><time>${when(lead)}</time>${saveBtn(lead)}</div></article>
        <div class="second">${seconds.map(a => card(a, { ex: true })).join('')}</div>
      </div>
      <aside class="w-brief" aria-labelledby="nib">
        <h2 id="nib">News in brief</h2>
        <ul>${briefs.map(a => `<li><a href="${link(a)}">${esc(a.title)}</a><span>${esc(a.village)} &middot; ${when(a)}</span></li>`).join('')}</ul>
        <a class="more" href="#s-brief">All news in brief &rsaquo;</a>
        <div class="w-most"><h2>Most read</h2><ol>${most.map(a => `<li><a href="${link(a)}">${esc(a.title)}</a></li>`).join('')}</ol></div>
      </aside>
    </section>

    <section class="w-sec">
      ${wHead('More local news', '#news', '', 'All news')}
      <div class="w-more">
        <div class="grid4 cards-soft">${more.map(a => card(a)).join('')}</div>
      </div>
    </section>
  </div>

  <section class="w-band cream" aria-labelledby="hSpot"><div class="wrap w-spot">
    ${spot ? `<article class="spot"><a href="${link(spot)}" tabindex="-1" aria-hidden="true">${pic(spot)}</a><div><p class="eyebrow">In the Spotlight</p><a href="${link(spot)}"><h2 id="hSpot" class="hl">${esc(spot.title)}</h2></a><p class="ex">${esc(spot.excerpt)}</p><a class="more" href="#s-spotlight">More from In the Spotlight &rsaquo;</a></div></article>` : ''}
    <div class="purpose"><p class="eyebrow">In the heart of your community</p>
      <ul><li><b>Inform</b> Independent local journalism you can trust.</li><li><b>Connect</b> Local people, businesses and communities.</li><li><b>Champion</b> The people and places that make local life special.</li></ul>
      <a class="more" href="#about">About the Meon Valley Times &rsaquo;</a></div>
  </div></section>

  <div class="wrap">
    <section class="w-sec w-villages" aria-labelledby="hVil">
      ${wHead('<span id="hVil">Find your village</span>', '#villages', '', 'Our villages')}
      <div class="vil-grid">
        ${photo('village', 'Neighbours chatting over a garden gate in a flint-cottage village lane', 'vil-img')}
        <div><p class="lede">News, events and businesses from the 21 villages and towns we cover. Choose yours and we&rsquo;ll put it first.</p>
          <div class="areas">${areaChips}</div>
          <button class="btn-line" data-open="villageSheet">${village ? 'Change my village' : 'Choose my village'}</button></div>
      </div>
    </section>
  </div>

  <section class="w-life" aria-labelledby="hLife">
    ${photo('street', 'Neighbours sharing a laugh outside a greengrocer on a market town high street', 'life-bg')}
    <div class="wrap life-in"><div class="life-card">
      <p class="eyebrow">Local life</p><h2 id="hLife">Life in the Meon Valley</h2>
      <p>The stories that sit alongside the news: good news, heritage, the people who make a difference and the places we love.</p>
      <ul class="life-links">${liveThemes().map(t => `<li><a href="#t-${t.id}"><b>${esc(t.name)}</b><span>${t.intro}</span></a></li>`).join('')}</ul>
      <a class="btn-lime" href="#local-life">Explore local life</a>
    </div></div>
  </section>

  <div class="wrap">
    <section class="w-sec w-good" aria-labelledby="hGood">
      ${wHead('<span id="hGood">Good news</span>', '#t-good-news')}
      <div class="grid4 cards-soft">${good.map(a => card(a)).join('')}</div>
    </section>

    <section class="w-sec w-events" aria-labelledby="hEv">
      ${wHead('<span id="hEv">Upcoming events</span>', '#whats-on', '<div class="car-ctl"><button data-car="-1" aria-label="Previous">&lsaquo;</button><button data-car="1" aria-label="Next">&rsaquo;</button></div>', "What's on")}
      <div class="ev-wrap">${photo('carols', 'Families singing carols on a village square at dusk', 'ev-img')}
        <div><div class="events" id="evCar" tabindex="0" aria-label="Upcoming events">${evSorted().map(e => eventCard(e)).join('')}</div>
        <p class="ev-add">Organising something? <a href="${mail(contacts.news, "What's on: event listing")}">Send us your event</a> and we&rsquo;ll list it for free.</p></div>
      </div>
    </section>
  </div>

  <section class="band nost" aria-labelledby="hNost"><div class="wrap">
    ${wHead('<span id="hNost">Nostalgia and heritage</span>', '#t-nostalgia')}
    <div class="grid3">${nost.map(a => card(a, { ex: true })).join('')}<article class="card give-card"><div class="give"><h3>Got a box of old photos?</h3><p>Scan them on your phone and we&rsquo;ll share the best with the valley.</p><a class="btn-dark sm" href="${mail(contacts.news, 'Nostalgia: old photographs')}">Share them with us</a></div></article></div>
  </div></section>

  <div class="wrap">
    <section class="w-sec w-lens" aria-labelledby="hLens">
      ${wHead('<span id="hLens">Reader photographs</span>')}
      <div class="lens">
        ${photo('lens', 'A woman photographing misty downland at sunrise while her son points at the view', 'lens-img')}
        <div><h3>The valley through your lens</h3><p>Sunrise over the Downs, a heron on the Meon, the village fête in full swing. We&rsquo;d love to see the valley as you see it and share the best of your photographs with readers.</p>
          <p class="note">We&rsquo;re planning a regular showcase of readers&rsquo; photographs. Until it launches, send yours to the newsdesk with your name and where it was taken.</p>
          <a class="btn-dark" href="${mail(contacts.news, 'Reader photograph')}">Send us a photograph</a></div>
      </div>
    </section>
  </div>
  ${leaderboard()}
  <div class="wrap">
    <section class="w-sec w-local" aria-labelledby="hLocal">
      ${wHead('<span id="hLocal">Discover local businesses</span>', '#discover-local', '<p class="w-sub">Helping local businesses thrive</p>', 'Discover local')}
      <div class="guide-row">${guides.map(g => `<a class="guide-chip" href="#discover-local" data-guide="${g.id}"><b>${esc(g.name)}</b><span>${esc(g.desc)}</span></a>`).join('')}</div>
      <div class="partners">${partners.slice(0, 6).map(p => `<a class="pcard" href="#discover-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div><span class="cat">${esc(p.village)}</span></a>`).join('')}</div>
      <div class="list-biz"><span><b>Run a local business?</b> Make sure local people can find you. Adding your business to Discover local is free.</span><span class="list-biz-btns"><a class="btn-lime" href="#add-business" data-src="homepage">Add your business for free</a><a class="list-biz-more" href="#work-with-us">Other ways to work with us</a></span></div>
    </section>

    <section class="w-sec w-contrib" aria-labelledby="hCon">
      ${wHead('<span id="hCon">Community contributions</span>')}
      <div class="contrib">
        ${photo('contribute', 'An older woman sharing a family photo album with a young man taking notes on a laptop', 'con-img')}
        <div><h3>Your stories, your valley</h3><p>The Meon Valley Times is written for the community and, often, with it. Tell us what&rsquo;s happening where you live.</p>
          <ul class="ways">
            <li><a href="${mail(contacts.news, 'News tip')}"><b>Share a news tip</b><span>In confidence, to the newsdesk</span></a></li>
            <li><a href="${mail(contacts.news, 'Community news')}"><b>Send community news</b><span>Clubs, schools, churches and groups</span></a></li>
            <li><a href="${mail(contacts.editor, 'Letter to the editor')}"><b>Write a letter</b><span>Have your say on local issues</span></a></li>
            <li><a href="${mail(contacts.news, "What's on: event listing")}"><b>List an event</b><span>Free listings in What&rsquo;s on</span></a></li>
          </ul>
          <p class="note">Contributions are edited and checked under our <a href="${contacts.guidelines}" rel="noopener">editorial guidelines</a>.</p></div>
      </div>
    </section>
  </div>`;
}

/* ---------- News: all categories live here, not in the main navigation ---------- */
const catBar = cur => `<nav class="cat-bar" aria-label="News categories"><div class="scroll">${[['news', 'All news'], ...sections.filter(s => !s.hidden && s.id !== 'news').map(s => [s.id, s.name])].map(([id, n]) => `<a href="${id === 'news' ? '#news' : '#s-' + id}"${id === cur ? ' aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</div></nav>`;
function newsView() {
  const l = sorted(articles.filter(a => !a.brief && !a.partner && a.sec !== 'nostalgia'));
  const block = id => { const x = inCat(id); if (!x.length) return ''; return `<div>${wHead(esc(secOf(id).name), '#s-' + id)}<ul class="list">${x.slice(0, 4).map(listItem).join('')}</ul></div>`; };
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; News</p><h1>News</h1><p>Independent local journalism from across the Meon Valley.</p></header>
  ${catBar('news')}
  <section class="w-top" style="padding-top:24px"><div class="w-lead"><article class="lead">${card(l[0], { ex: true })}</article><div class="second">${l.slice(1, 3).map(a => card(a, { ex: true })).join('')}</div></div>
    <aside class="w-brief"><h2>News in brief</h2><ul>${inCat('brief').map(a => `<li><a href="${link(a)}">${esc(a.title)}</a><span>${esc(a.village)} &middot; ${when(a)}</span></li>`).join('')}</ul></aside></section>
  <section class="w-sec"><div class="cat-blocks">${['crime', 'environment', 'business', 'education', 'sport', 'opinion'].map(block).join('')}</div></section></div>`;
}

/* ---------- Our villages ---------- */
function villagesView() {
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Our villages</p><h1>Our villages</h1><p>The Meon Valley is a collection of individual communities, each with its own character. Find news, events and businesses from yours.</p>
    <p class="pg-btns"><button class="btn-dark" data-open="villageSheet">${village ? 'Change my village' : 'Choose my village'}</button>${village ? `<a class="btn-line" href="${vLink(village)}">Go to ${esc(village)}</a>` : ''}</p></div>
    ${photo('village', 'Neighbours chatting over a garden gate in a flint-cottage village lane')}</header>
  <section class="w-sec"><div class="area-cards">${areas.map(x => `<section class="area-card"><h2>${esc(x.name)}</h2><ul>${x.villages.map(v => { const n = inVillage(v).length; return `<li><a href="${vLink(v)}"><span>${esc(v)}</span>${n ? `<small>${n} recent ${n === 1 ? 'story' : 'stories'}</small>` : ''}</a></li>`; }).join('')}</ul></section>`).join('')}</div>
  <p class="pg-note">Area groupings are a proposal for this prototype. Each village keeps its own page; stories are tagged with every village they concern, so one story can appear on several village pages without being duplicated.</p></section>
  <section class="w-sec">${wHead('Village in focus')}<div class="planned"><p class="tag-dev">In development</p><p>${initiatives[0].intro} Each edition will appear on the village&rsquo;s own page and in the newsletter. It isn&rsquo;t running yet.</p><a class="btn-line sm" href="${mail(contacts.news, 'Village in focus suggestion')}">Suggest your village</a></div></section></div>`;
}

function villageView(s) {
  const v = villages.find(x => slug(x) === s); if (!v) return villagesView();
  const area = areaOf(v), l = inVillage(v);
  const near = sorted(articles.filter(a => !a.partner && a.villages.some(x => area.villages.includes(x) && x !== v) && !l.includes(a))).slice(0, 4);
  const ev = evSorted().filter(e => e.where === v);
  const biz = partners.filter(p => p.village === v);
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#villages">Our villages</a> &rsaquo; ${esc(area.name)}</p><h1>${esc(v)}</h1><p>News, events and local businesses from ${esc(v)}.</p>
    <p class="pg-btns">${village === v ? `<span class="chip" aria-pressed="true">Your village</span>` : `<button class="btn-line sm" data-village="${esc(v)}" data-set-home>Make ${esc(v)} my village</button>`}</p></header>
  ${l.length ? `<section class="w-sec">${wHead('Latest from ' + esc(v))}<div class="grid4 cards-soft">${l.slice(0, 8).map(a => card(a)).join('')}</div></section>` : ''}
  ${near.length ? `<section class="w-sec">${wHead(l.length ? 'Nearby' : 'Latest from nearby villages')}<div class="grid4 cards-soft">${near.map(a => card(a)).join('')}</div></section>` : ''}
  ${ev.length ? `<section class="w-sec">${wHead("What's on in " + esc(v), '#whats-on')}<div class="ev-list">${ev.map(e => eventCard(e, true)).join('')}</div></section>` : ''}
  ${biz.length ? `<section class="w-sec">${wHead('Local businesses', '#discover-local')}<div class="partners">${biz.map(p => `<a class="pcard" href="#discover-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div></a>`).join('')}</div></section>` : ''}
  <section class="w-sec">${contributeBox('Something happening in ' + esc(v) + '?', 'Send us your news, photos and events. We read everything.', 'News from ' + v)}</section></div>`;
}

/* ---------- Local life hub ---------- */
function localLifeView() {
  const live = liveThemes(), planned = themes.filter(t => !live.includes(t));
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Local life</p><h1>Local life</h1><p>Good news, heritage and the people and places that make the Meon Valley special.</p></div>
    ${photo('street', 'Neighbours sharing a laugh outside a greengrocer on a market town high street')}</header>
  <section class="w-sec"><div class="theme-cards">${live.map(t => { const a = inTheme(t.id); return `<a class="theme-card ${t.tone || ''}" href="#t-${t.id}">${t.img ? `<img src="${P(t.img)}"${FB[t.img] ? ` data-fb="${P(FB[t.img])}"` : ''} alt="" loading="lazy">` : ''}<div><h2>${esc(t.name)}</h2><p>${t.intro}</p><small>${a.length} ${a.length === 1 ? 'story' : 'stories'}</small></div></a>`; }).join('')}</div>
  <p class="pg-note">Pictures are illustrative images, generated with AI for this prototype.</p></section>
  <section class="w-sec">${wHead('In development')}<div class="planned"><p>We&rsquo;re developing more regular features for Local life. They aren&rsquo;t running yet, and each will appear here once it has its first stories.</p><ul class="dev-list">${planned.map(t => `<li><b>${esc(t.name)}</b><span>${t.intro}</span></li>`).join('')}</ul><a class="btn-line sm" href="${mail(contacts.news, 'Local life idea')}">Suggest a story or idea</a></div></section></div>`;
}

/* ---------- Reusable thematic landing page ----------
   One template for every Local life theme and community initiative:
   introduction, image, automatically populated stories, partner recognition or advertising (optional, kept to the side),
   calls to action, Tally contribution form (when available) and newsletter sign-up. */
function themeView(id) {
  const t = themeOf(id); if (!t) return localLifeView();
  const l = [...inTheme(id)].sort((x, y) => !!y.photo - !!x.photo), live = t.status === 'live' && l.length;
  return `<div class="wrap theme ${t.tone || ''}"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#local-life">Local life</a> &rsaquo; ${esc(t.name)}</p><h1>${esc(t.name)}</h1><p>${t.intro}</p>
    ${t.partner ? `<p class="sponsor-line">Supported by <b>${esc(t.partner)}</b> <span class="tag-ad">Feature partner</span></p>` : ''}</div>
    ${t.img ? photo(t.img, t.alt || '') : ''}</header>
  ${live ? `<section class="two-col w-sec"><div>
      <div class="theme-lead">${card(l[0], { ex: true })}</div>
      <div class="grid3 cards-soft">${l.slice(1).map(a => card(a)).join('')}</div>
    </div>
    <aside class="rail">${t.cta ? contributeBox(t.cta[0], t.cta[1], t.name) : ''}${mpu()}</aside></section>
    ${t.form ? `<section class="w-sec">${wHead('Share yours')}${tallySlot(t)}</section>` : ''}`
  : `<section class="w-sec"><div class="planned"><p class="tag-dev">In development</p><p>This section isn&rsquo;t running yet. It will open once it has its first stories.</p><a class="btn-line sm" href="#local-life">Back to Local life</a></div></section>`}
  <section class="w-sec">${nlInline('t')}</section></div>`;
}

/* ---------- Support MVT (readers only; kept apart from business partnerships) ---------- */
function supportView() {
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Support MVT</p><h1>Support independent local news</h1><p>The Meon Valley Times is free to read. If you value it, there are lots of ways to help, and not all of them cost anything.</p></div>
    ${photo('support', 'A neighbour sharing a cup of tea with an older resident at her kitchen table')}</header>
  <section class="w-sec support-grid">
    <div class="sup-card main"><h2>Make a voluntary contribution</h2><p>A few pounds a month from readers helps us keep reporting from parish meetings, courts and community events across the valley.</p>
      <div class="amounts" role="radiogroup" aria-label="Monthly amount"><button aria-pressed="false">&pound;3</button><button aria-pressed="true">&pound;5</button><button aria-pressed="false">&pound;10</button></div>
      <p class="pg-btns"><a class="btn-dark" href="#support">Contribute monthly</a><a class="btn-line" href="#support">Give once</a></p><small class="muted">Prototype: no payment is taken. Reader contributions are voluntary and separate from advertising and business partnerships.</small></div>
    <div class="sup-card"><h2>Share your stories</h2><p>Tips, photographs and community news are the lifeblood of a local paper.</p><a class="btn-line sm" href="${mail(contacts.news, 'Story for the Meon Valley Times')}">Contact the newsdesk</a></div>
    <div class="sup-card"><h2>Recommend us</h2><p>Tell a neighbour, share a story you enjoyed, or forward the newsletter to a friend.</p><button class="btn-line sm" data-share>Copy a link to share</button></div>
    <div class="sup-card"><h2>Volunteer</h2><p>Help with events, distribution, photography or community reporting. Tell us what you&rsquo;d like to do.</p><a class="btn-line sm" href="${mail(contacts.editor, 'Volunteering')}">Offer to help</a></div>
  </section>
  <p class="pg-note">Businesses interested in advertising or partnerships: please see <a href="#work-with-us">Work with us</a>.</p></div>`;
}

function contactView() {
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; Contact</p><h1>Contact us</h1><p>We&rsquo;d love to hear from you.</p></header>
  <section class="w-sec contact-grid">
    <div class="sup-card"><h2>News and stories</h2><p>Tips, community news, photographs and events.</p><a href="mailto:${contacts.news}">${contacts.news}</a></div>
    <div class="sup-card"><h2>The editor</h2><p>Letters, corrections and editorial matters.</p><a href="mailto:${contacts.editor}">${contacts.editor}</a></div>
    <div class="sup-card"><h2>Advertising and partnerships</h2><p>Andrea Wilcox, commercial partnerships.</p><a href="mailto:${contacts.commercial}">${contacts.commercial}</a><a class="more" href="#work-with-us">Work with us &rsaquo;</a></div>
    <div class="sup-card"><h2>Search the site</h2><p>Stories, villages and events.</p><button class="btn-line sm" data-open-search>Search</button></div>
  </section>
  <p class="pg-note"><a href="${contacts.guidelines}" rel="noopener">Editorial guidelines</a> &middot; <a href="#about">About us</a></p></div>`;
}

/* ---------- Discover local: helping local businesses thrive ---------- */
const guideOf = p => guides.find(g => g.cats.includes(p.cat));
function directoryView(gid = 'all') {
  const mono = n => esc(n.split(' ').map(w => w[0]).join('').slice(0, 2));
  const g = guides.find(x => x.id === gid);
  const l = partners.filter(p => !g || guideOf(p) === g);
  const enh = commercial.packages.find(k => k.id === 'enhanced');
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Discover local</p><h1>Discover local</h1><p class="lede">Helping local businesses thrive. Independent shops, trades, food and drink, services and things to do across the valley.</p>
    <p class="pg-btns"><a class="btn-lime" href="#add-business" data-src="directory-top">Add your business for free</a><a class="btn-line" href="#work-with-us">Work with us</a></p></div>
    ${photo('chalk-stream', 'Staff serving Sunday lunch at a riverside village restaurant')}</header>
  <section class="w-sec">${wHead('Guides')}<div class="guide-row big">${guides.map(x => { const n = partners.filter(p => guideOf(p) === x).length; return `<button class="guide-chip" data-dirg="${x.id}" aria-pressed="${x.id === gid}"><b>${esc(x.name)}</b><span>${esc(x.desc)}</span>${n ? `<small>${n} listing${n === 1 ? '' : 's'}</small>` : '<small class="tag-dev">In development</small>'}</button>`; }).join('')}</div>
    ${g ? `<p class="pg-btns"><button class="btn-line sm" data-dirg="all">Show all businesses</button></p>` : ''}</section>
  ${g && !l.length ? `<section class="w-sec"><div class="planned"><p class="tag-dev">In development</p><p>The ${esc(g.name.toLowerCase())} guide isn&rsquo;t live yet. It will open once local businesses have listed with us.</p><a class="btn-lime sm" href="#add-business" data-src="directory-guide">Add your business for free</a></div></section>` : ''}
  ${l.length ? `<section class="w-sec">${wHead(g ? esc(g.name) : 'All businesses')}<div class="dir">${l.map(p => `<article class="dir-card${p.featured ? ' enhanced' : ''}"><span class="mono">${mono(p.name)}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><ul><li><a href="${vLink(p.village)}">${esc(p.village)}</a></li><li>${esc(p.hours)}</li>${p.featured && p.offer ? `<li class="offer">${esc(p.offer)}</li>` : ''}</ul></div><span class="badge-local">${p.charity ? 'Charity' : p.featured ? 'Enhanced profile' : 'Free listing'}</span></article>`).join('')}</div>
    <p class="pg-note">Sample businesses for the prototype.</p></section>` : ''}
  <section class="add-cta" aria-labelledby="addCtaH"><div><h2 id="addCtaH">Is your business listed?</h2><p>Whether you&rsquo;re an independent retailer, a sole trader, a home-based business or an established local employer, we&rsquo;d love to include you. Free listings include your contact details, opening hours, areas served and a logo or photograph.</p><p class="add-small">No charge. No obligation. Checked by our team before publication.</p></div><a class="btn-lime" href="#add-business" data-src="directory-bottom">Add your business for free</a></section>
  <section class="w-sec two-up">
    <div class="sup-card"><h2>${esc(enh.name)}</h2><p>Stand out with a longer description, a photo gallery, offers and news on your profile.</p><a class="btn-line sm" href="#work-with-us" data-jumpto="wk-packages">See business options</a></div>
    <div class="sup-card"><h2>Want to reach more local people?</h2><p>Advertising, business partnerships and feature partnerships are on our Work with us page.</p><a class="btn-dark sm" href="#work-with-us">Work with us</a></div>
  </section></div>`;
}

function sectionView(id) {
  const s = secOf(id); if (s.hidden) return themeView(id === 'nostalgia' ? 'nostalgia' : id);
  const l = inCat(id);
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#news">News</a> &rsaquo; ${esc(s.name)}</p><h1>${esc(s.name)}</h1><p>${esc(s.desc || '')}</p></header>
  ${catBar(id)}
  ${l.length ? `<section class="two-col w-sec"><div><div class="theme-lead">${card(l[0], { ex: true })}</div><div class="grid3 cards-soft">${l.slice(1).map(a => card(a)).join('')}</div></div><div class="rail">${mpu()}</div></section>`
  : `<div class="planned" style="margin-top:24px"><p>No recent stories in ${esc(s.name)}. <a href="#news"><b>See all news</b></a>.</p></div>`}</div>`;
}

function articleView(id) {
  const a = byId(id); if (!a) return home();
  const s = secOf(a.sec);
  const rel = sorted(articles.filter(x => x.id !== a.id && (x.village === a.village || x.sec === a.sec) && !x.brief && !x.partner)).slice(0, 4);
  const mins = Math.max(2, Math.round((a.partnerBody || a.body).join(' ').split(' ').length / 200) + 1);
  return `<div class="progress" id="prog"></div><div class="wrap"><div class="art"><article class="art-main">
    <p class="crumb"><a href="#news">News</a> &rsaquo; <a href="#s-${s.id}">${esc(s.name)}</a> &rsaquo; ${a.villages.length ? a.villages.map(v => `<a href="${vLink(v)}">${esc(v)}</a>`).join(', ') : esc(a.village)}</p>
    ${a.live ? '<span class="pill">Live updates</span>' : ''}
    ${a.partner ? '' : ''}<h1>${esc(a.title)}</h1><p class="standfirst">${esc(a.excerpt)}</p>
    ${a.partner ? `<div class="pc-banner"><span class="tag-pc">Advertisement feature</span><p><b>Paid for by ${esc(a.partner)}.</b> This is advertising. It was written with the business and produced separately from the Meon Valley Times newsroom. <a href="#work-with-us">How we label paid content</a></p></div>` : ''}
    <div class="byline"><span class="av">${a.partner ? esc(a.partner.split(' ').map(w => w[0]).join('').slice(0, 2)) : 'MV'}</span><div><b>${a.partner ? 'Advertisement feature for ' + esc(a.partner) : 'Meon Valley Times reporter'}</b><br><span class="muted">${parseD(a.date).getDate()} ${MONTHS[parseD(a.date).getMonth()]} 2026, ${a.time} &middot; ${mins} min read</span></div>
      <div class="tools"><button data-share>Share</button><button data-save="${a.id}" aria-pressed="${saved.has(a.id)}">${saved.has(a.id) ? 'Saved' : 'Save'}</button></div></div>
    ${a.photo ? `<figure>${pic(a)}<figcaption>Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}
    ${a.partner ? `${a.photo ? `<figure>${pic(a)}<figcaption>Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}<div class="prose">${a.partnerBody.map(p => `<p>${esc(p)}</p>`).join('')}</div>`
    : `<div class="prose"><p>${esc(a.excerpt)}</p><p>${esc(a.body[0])}</p><p>${esc(a.body[1])}</p>
      <aside class="inline-partner" aria-label="Advertisement"><span class="mono">MA</span><div><span class="tag-ad">Advertisement</span><p><b>Meon Accountancy</b>, a community partner of the Meon Valley Times. Self-assessment due on 31 January? Book a free 20-minute tax review at our Wickham office.</p><a class="btn-line sm" href="#discover-local">Book a free review</a><small>This is paid advertising from a local business. It is kept separate from our reporting.</small></div></aside>
      <blockquote>Local news works best when readers can follow the places and topics they care about.</blockquote><p>${esc(a.body[2])}</p><p>${esc(a.body[3])}</p></div>`}
    <p class="also-in">Also in: ${[...a.cats.filter(c => c !== a.sec).map(c => `<a href="#s-${c}">${esc(secOf(c).name)}</a>`), ...a.themes.map(t => `<a href="#t-${t}">${esc(themeOf(t).name)}</a>`), ...a.villages.map(v => `<a href="${vLink(v)}">${esc(v)}</a>`)].join('') || '<span>News</span>'}</p>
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
    <p class="pg-btns"><button class="btn-dark" type="button">Approve and publish</button><button class="btn-line" type="button">Request more information</button><button class="btn-line" type="button">Reject</button></p>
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

/* ---------- About us and Work with us ----------
   Built from the site's own article and section patterns: page header, a 700px reading column,
   section rules like the homepage, and a slim sidebar. Copy from Guy's briefs (7 Dec).
   References: Manchester Mill (About, Partner with us), The Guardian and FT about/advertise pages. */
const AI_CAP = 'Illustrative image, generated with AI for this prototype.';
const pg = {
  fig: (src, alt, cap = AI_CAP) => `<figure class="pg-fig"><img src="${src}" alt="${alt}" loading="lazy"><figcaption>${cap}</figcaption></figure>`,
  sec: (id, title, body) => `<section class="pg-sec" id="${id}"><h2 class="pg-h">${title}</h2>${body}</section>`,
  P: t => `<p>${t}</p>`,
  items: l => `<div class="pg-items">${l.map(([t, d, x = '']) => `<div><h3>${t}</h3><p>${d}</p>${x}</div>`).join('')}</div>`,
  ticks: l => `<ul class="pg-ticks">${l.map(x => `<li>${x}</li>`).join('')}</ul>`,
  links: l => `<ul class="pg-links">${l.map(([t, h]) => `<li><a href="${h}"${h.startsWith('http') ? ' rel="noopener"' : ''}>${t}</a></li>`).join('')}</ul>`,
  side: (toc, box) => `<aside class="pg-side"><nav class="pg-toc" aria-label="On this page"><h2>On this page</h2><ol>${toc.map(([id, t]) => `<li><a href="#" data-jump="${id}">${t}</a></li>`).join('')}</ol></nav>${box}</aside>`,
  page: (crumb, title, stand, main, side) => `<div class="wrap"><header class="pg-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; ${crumb}</p><h1>${title}</h1><p class="standfirst">${stand}</p></header><div class="art pg">${'<div class="art-main prose pg-main">' + main + '</div>'}${side}</div></div>`,
};

function workView() {
  const C = commercial;
  const jump = (id, t, cls = 'btn-line') => `<a class="${cls}" href="#" data-jump="${id}">${t}</a>`;
  const gbp = n => '£' + n.toLocaleString('en-GB');
  const price = k => k.monthly == null ? `<p class="wk3-price"><b>${k.priceLabel}</b><span class="wk3-or">No charge, no obligation</span></p>`
    : `<p class="wk3-price"><b>${gbp(k.monthly)}</b><span>a month</span><span class="wk3-or">or ${gbp(k.annual)} a year</span></p>`;
  const faq = [
    ['Do I need to commit to an annual partnership?', 'No. You can start with a free listing, a monthly package or a single promotion, as well as longer-term partnerships.'],
    ['Can small independent businesses get involved?', 'Absolutely. We want the Meon Valley Times to be open to businesses of every size.'],
    ['Does becoming a partner influence editorial coverage?', 'No. Editorial decisions remain independent, and paid promotional content is always clearly identified.'],
    ['How will I know whether my partnership is working?', 'We will agree objectives and reporting arrangements to suit your partnership.'],
  ];
  const notes = `<p class="wk3-notes"><span>${C.vatNote}</span> <span>${C.status}</span></p>`;
  return `<div class="wrap wk2 wk3">
  <header class="wk3-hero"><div class="wk3-hero-txt"><p class="crumb"><a href="#home">Home</a> &rsaquo; Work with us</p>
    <h1>Good for local business. Good for our community.</h1>
    <p class="standfirst">Reach local people, grow your business and be part of something that makes a difference.</p>
    <p class="wk3-lede">We believe thriving local businesses and thriving local communities go hand in hand. From free business listings to meaningful community partnerships, there are many ways to work with the Meon Valley Times.</p>
    <p class="pg-btns">${jump('wk-packages', 'Explore business partnerships', 'btn-dark')}${jump('wk-contact', 'Get in touch')}</p></div>
    <figure class="wk3-hero-img"><img src="assets/img/photos/chalk-stream.jpg" alt="Staff serving Sunday lunch at a riverside village restaurant"><figcaption>${AI_CAP}</figcaption></figure>
  </header>

  <ul class="wk3-values" aria-label="Why work with us">
    <li><b>Grow your business</b><span>Connect with local customers and strengthen your reputation.</span></li>
    <li><b>Strengthen our community</b><span>Take part in projects that make a positive local difference.</span></li>
    <li><b>Be seen in trusted local media</b><span>Appear alongside independent local journalism, with advertising always clearly labelled.</span></li>
  </ul>

  <section class="wk3-stats" aria-label="Our audience"><ul>
    <li><b>19,800</b> monthly website users</li><li><b>10,681</b> Facebook followers</li><li><b>1,100</b> email subscribers</li><li><b>33,000</b> Facebook engagements</li><li><b>145,000</b> Facebook post reach</li></ul>
    <p class="pg-note">Website users are the average monthly active users, September to November 2026. Facebook figures are for November 2026; post reach is cumulative, not unique people.</p>
  </section>

  <section class="wk-routes" aria-labelledby="wkRoutesH"><h2 class="pg-h" id="wkRoutesH">Ways to work with us</h2>
    <div class="route-grid">
      <a class="route" href="#" data-jump="wk-promote"><b>Advertising and promotions</b><span>One-off adverts, newsletter placements, featured events and jobs.</span></a>
      <a class="route" href="#" data-jump="wk-packages"><b>Business partnerships</b><span>From a free listing to a year-round partnership.</span></a>
      <a class="route" href="#" data-jump="wk-features"><b>Feature partnerships</b><span>Be the named partner of a regular feature readers use.</span></a>
      <a class="route" href="#" data-jump="wk-together"><b>Community project partnerships</b><span>Work with us on projects that bring the valley together.</span></a>
      <a class="route tool" href="${tools.base}${tools.builder}" target="_blank" rel="noopener"><span class="tool-tag">Partnership builder</span><b>Find the right partnership</b><span>Five quick questions and a suggested plan. Opens our partnership builder.</span></a>
      <a class="route tool" href="${tools.base}${tools.visualiser}" target="_blank" rel="noopener"><span class="tool-tag">Partnership visualiser</span><b>See your business in the Meon Valley Times</b><span>Preview your own branding on our website, app and newsletter.</span></a>
    </div>
    <p class="pg-note">The partnership builder and visualiser are separate tools, linked here until they are integrated into the website.</p>
  </section>

  <nav class="wk2-jump wk3-jump" aria-label="On this page">${[['wk-packages', 'Business partnerships'], ['wk-features', 'Feature partnerships'], ['wk-together', 'Community projects'], ['wk-promote', 'Promote your business'], ['wk-contact', 'Get in touch']].map(([id, t]) => `<a href="#" data-jump="${id}">${t}</a>`).join('')}</nav>

  <section class="wk2-sec" id="wk-packages"><h2 class="pg-h">Business partnerships</h2>
    <p class="wk2-intro">Whether you&rsquo;re a sole trader, an independent shop or an established local employer, there&rsquo;s a way to suit your ambitions and budget. Start free and grow at your own pace.</p>
    <div class="wk3-pkgs">${C.packages.map(k => `<article class="wk3-pkg wk3-${k.id}">${k.tag ? `<p class="wk2-tag">${k.tag}</p>` : ''}<h3>${k.name}</h3>${price(k)}<p class="wk2-who"><b>Best for:</b> ${k.who}</p><ul class="wk3-inc">${k.inc.map(i => `<li>${i}</li>`).join('')}</ul><div class="wk2-cta">${k.cta ? `<a class="btn-lime" href="${k.cta.href}" data-src="work-with-us">${k.cta.label}</a>` : jump('wk-contact', 'Enquire', k.id === 'principal' || k.id === 'community' ? 'btn-dark' : 'btn-line')}</div></article>`).join('')}</div>
    ${notes}
  </section>

  <section class="wk2-sec" id="wk-features"><h2 class="pg-h">Support something useful</h2>
    <p class="wk2-intro">Help us provide the everyday information and features that local people value, whilst building a consistent presence for your business.</p>
    <div class="wk3-feats">${C.features.map(f => `<article><h3>${f.name}</h3><p>${f.desc}</p><p class="wk3-fprice"><b>${gbp(f.monthly)}</b> a month</p>${jump('wk-contact', 'Enquire', 'btn-line sm')}</article>`).join('')}</div>
    <p class="wk3-notes"><span>${C.featureNote}</span> <span>${C.vatNote}</span> <span>${C.status}</span></p>
  </section>

  <section class="wk2-sec" id="wk-together"><h2 class="pg-h">Together, we could make something happen</h2>
    <p class="wk2-intro">Work with us on projects that bring local people and businesses together around shared interests and the things that matter to our communities.</p>
    <p class="wk2-dev">Proposed initiatives in development. None of these is confirmed yet.</p>
    <div class="wk3-projects">${C.projects.map(p => `<article class="${p.img ? '' : 'noimg'}">${p.img ? `<img src="assets/img/photos/${p.img}.jpg" alt="${p.alt}" loading="lazy">` : ''}<div><p class="wk3-prop">Proposed initiative</p><h3>${p.name}</h3><p>${p.desc}</p><dl>${p.prices.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></article>`).join('')}</div>
    <p class="pg-note">Photographs are illustrative images, generated with AI for this prototype. ${C.vatNote}</p>
    <p class="pg-btns">${jump('wk-contact', 'Talk to us about a project', 'btn-dark')}</p>
  </section>

  <section class="wk2-sec" id="wk-promote"><h2 class="pg-h">Promote your business</h2>
    <p class="wk2-intro">One-off opportunities to reach local people, with no ongoing partnership needed.</p>
    <ul class="wk2-list wk3-promo">${C.promotions.map(([t, p]) => `<li><div><b>${t}</b></div><em>${p}</em></li>`).join('')}</ul>
    ${notes}
    <p class="pg-btns">${jump('wk-contact', 'Book a promotion', 'btn-dark')}</p>
  </section>

  <section class="wk2-sec" id="wk-faq"><h2 class="pg-h">Frequently asked questions</h2>
    <div class="pg-faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </section>

  <section class="wk2-sec wk2-split" id="wk-contact"><div><h2 class="pg-h">Have something else in mind? Let&rsquo;s talk.</h2>
    <p>Every business is different. We&rsquo;d love to understand what you&rsquo;re looking to achieve and explore the opportunities that are right for you.</p>
    <div class="wk2-person"><b>Andrea Wilcox</b><span>Commercial partnerships, Meon Valley Times</span><a href="mailto:andrea.wilcox@meonvalleytimes.co.uk">andrea.wilcox@meonvalleytimes.co.uk</a></div>
    <p class="wk2-ind">Commercial relationships never influence our editorial decisions, and paid content is always clearly labelled as advertising. <a href="#about">About us and our independence</a> &middot; <a href="https://meonvalleytimes.co.uk/editorial-guidelines/" rel="noopener">Editorial guidelines</a></p></div>
    <form class="pg-form" id="wkForm" name="work-enquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="work-enquiry"><p class="hp"><label>Leave this empty <input name="bot-field"></label></p>
      <label for="wkName">Name</label><input id="wkName" name="name" required autocomplete="name">
      <label for="wkOrg">Business or organisation</label><input id="wkOrg" name="organisation" required autocomplete="organization">
      <label for="wkEmail">Email address</label><input id="wkEmail" name="email" type="email" required autocomplete="email">
      <label for="wkTel">Telephone number <span>(optional)</span></label><input id="wkTel" name="telephone" type="tel" autocomplete="tel">
      <label for="wkAim">What would you like to achieve?</label><textarea id="wkAim" name="aims" rows="4" required></textarea>
      <label for="wkHeard">How did you hear about us? <span>(optional)</span></label><input id="wkHeard" name="heard">
      <p class="pg-btns"><button class="btn-dark" type="submit">Get in touch</button></p><p class="form-msg" id="wkMsg" role="status"></p>
    </form>
  </section>
  </div>`;
}

function aboutView() {
  const { P, sec, items, links, fig } = pg;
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
  const team = [['Steve Clark', 'Editor', 'editor@meonvalleytimes.co.uk'], ['Marie', '<span class="tbc">[Job title to be confirmed]</span>', ''], ['Andrea Wilcox', 'Commercial partnerships', 'andrea.wilcox@meonvalleytimes.co.uk']];
  const toc = [['ab-purpose', 'Our purpose'], ['ab-more', 'More than local news'], ['ab-why', 'Why local journalism matters'], ['ab-future', 'A sustainable future'], ['ab-independence', 'Our independence'], ['ab-team', 'Meet the team'], ['ab-transparency', 'Ownership and funding'], ['ab-involved', 'Get involved']];
  const main = `
  <p class="pg-lede">Independent local news. Connected communities. Thriving local businesses.</p>
  ${fig('assets/img/photos/drone.jpg', 'Rolling green downland and a chalk path above a valley village')}
  ${P('The Meon Valley is home to a collection of individual communities, each with its own character, history and stories to tell. The Meon Valley Times exists to inform, connect and champion those communities.')}
  ${P('We are an independent online newspaper, keeping local people informed, celebrating local achievements, asking important questions and giving a voice to the people, businesses and organisations that make this such a special place to live, work and visit.')}
  ${P('Our journalism is free to read because we believe everyone should have access to reliable local news.')}

  ${sec('ab-purpose', 'Our purpose', items([['Inform', 'Providing independent, relevant and accessible local journalism, keeping people informed about the issues and decisions that affect their everyday lives.'], ['Connect', 'Bringing people, businesses and community organisations together, helping residents discover more of what&rsquo;s happening on their doorstep.'], ['Champion', 'Celebrating local life, supporting our local economy and giving a voice to the people and organisations making a positive difference in our communities.']]))}

  ${sec('ab-more', 'More than local news', `${fig('assets/img/photos/volunteers.jpg', 'Volunteers planting trees together on a misty hillside')}
    ${P('Being part of a community is about more than knowing what&rsquo;s happening. It&rsquo;s about feeling connected to the place you live and the people around you.')}
    ${P('Our ambition is to make the Meon Valley Times an everyday resource for local life: somewhere you can discover what&rsquo;s happening in your village, find local businesses and services, explore places to visit, celebrate our heritage and get involved in community activities.')}
    ${P('We want to help people discover more of what&rsquo;s on their doorstep and create more opportunities for residents, businesses and community organisations to connect.')}
    ${links([['Discover local', '#discover-local'], ['What&rsquo;s on', '#whats-on'], ['Our villages', '#near-me'], ['Community news', '#s-goodnews']])}`)}

  ${sec('ab-why', 'Why independent local journalism matters', `${P('Local journalism plays an important role in the life of a community. It helps people understand the decisions that affect them, holds those in positions of responsibility to account and shines a light on stories that might otherwise go untold.')}
    ${P('It also celebrates the good things happening around us, from the achievements of local young people to the extraordinary contributions made by ordinary people every day. Without dedicated local journalism, many of these stories would never be told.')}
    <blockquote>We believe our communities deserve an independent local voice and that everyone should be able to access it.</blockquote>`)}

  ${sec('ab-future', 'Building a sustainable future', `${P('Producing independent local journalism takes time, expertise and resources. As an independent business, the Meon Valley Times is developing a sustainable model that brings together reader support, business partnerships and community initiatives.')}
    ${P('We believe thriving local businesses and thriving local communities go hand in hand. By working together, we can create opportunities that help businesses grow, enrich local life and secure the future of independent journalism in the Meon Valley.')}
    ${P('There are many ways to be part of that future, whether you&rsquo;re a reader who values local news, a small independent business looking to reach more customers or an established organisation wanting to make a meaningful contribution to the community.')}
    <p class="pg-kicker">Good for local business. Good for our community.</p>
    <p class="pg-btns"><a class="btn-dark" href="#support">Support local news</a><a class="btn-line" href="#work-with-us">Work with us</a></p>`)}

  ${sec('ab-independence', 'Our commitment to independence', `${P('Editorial independence is fundamental to everything we do. Our editor is responsible for the stories we publish and the way they are reported. Our commercial partners, funding organisations and reader supporters do not determine our editorial decisions.')}
    ${P('We are committed to accuracy, fairness, transparency and accountability. Paid promotional content is clearly identified and distinguished from independent editorial coverage. We welcome feedback from our readers and are committed to addressing concerns and correcting mistakes.')}
    ${links([['Editorial guidelines', 'https://meonvalleytimes.co.uk/editorial-guidelines/'], ['Corrections and complaints', 'https://meonvalleytimes.co.uk/editorial-guidelines/'], ['Commercial content and sponsorship policy', '#work-with-us'], ['Contact the editorial team', 'mailto:editor@meonvalleytimes.co.uk']])}`)}

  ${sec('ab-team', 'Meet the team', `${P('Behind the Meon Valley Times is a small, dedicated team with a shared passion for local journalism and community life. Together, we&rsquo;re working to build a publication that reflects the communities it serves, champions local life and secures a sustainable future for independent local journalism.')}
    <div class="pg-team">${team.map(([n, r, e]) => `<div><div class="pg-portrait" role="img" aria-label="Photograph of ${n} to be supplied"></div><h3>${n}</h3><p class="pg-role">${r}</p><p class="tbc">[Biography to be supplied]</p>${e ? `<p class="pg-mail"><a href="mailto:${e}">${e}</a></p>` : ''}</div>`).join('')}</div>`)}

  ${sec('ab-transparency', 'Ownership, funding and transparency', `${P('The Meon Valley Times is operated as an independent commercial publication. Our income comes from a combination of commercial partnerships, promotional opportunities, reader contributions and grant funding where available.')}
    ${P('This income helps support the production of local journalism, the development of community resources and the ongoing operation of the publication. We believe transparency about how we operate and how we are funded is an important part of maintaining the trust of our readers and partners.')}
    <dl class="pg-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`)}

  ${sec('ab-involved', 'Be part of local life', `${P('The Meon Valley Times is here for everyone who lives, works, visits or runs a business in our communities. There are many ways to get involved.')}
    ${items([['Stay informed', 'Sign up for our free newsletter and keep up to date with the stories that matter to you.', '<a class="btn-line sm" href="#newsletter">Sign up for free</a>'], ['Share your story', 'Tell us what&rsquo;s happening in your village, school, business or community organisation.', '<a class="btn-line sm" href="mailto:newsdesk@meonvalleytimes.co.uk">Get in touch</a>'], ['Discover local', 'Explore the businesses, places, events and experiences on your doorstep.', '<a class="btn-line sm" href="#discover-local">Explore the Meon Valley</a>'], ['Support local news', 'Help us keep independent local journalism accessible to everyone.', '<a class="btn-line sm" href="#support">Become a reader supporter</a>'], ['Work with us', 'Explore how your business or organisation can connect with local people, strengthen its presence and contribute to community life.', '<a class="btn-line sm" href="#work-with-us">Explore business partnerships</a>']])}
    ${fig('assets/img/photos/nostalgia.jpg', 'A historic black and white photograph of a village market with families and a horse and cart', 'Illustrative image, generated with AI for this prototype.')}
    <p class="pg-kicker">Together, we can help local life thrive.<br><span>Meon Valley Times &ndash; In the heart of your community.</span></p>`)}`;
  const box = `<div class="pg-box"><h2>Got a story?</h2><p>Tell us what&rsquo;s happening in your village. We treat every tip in confidence.</p><p><a href="mailto:newsdesk@meonvalleytimes.co.uk">newsdesk@meonvalleytimes.co.uk</a></p><a class="btn-dark sm" href="#support">Support local news</a></div>`;
  return pg.page('About us', 'About the Meon Valley Times', 'In the heart of your community. The independent local newspaper for the villages of the Meon Valley.', main, pg.side(toc, box));
}

/* ---------- Chrome: nav, menu, footer ---------- */
const NAV = [['home', 'Home'], ['news', 'News'], ['villages', 'Our villages'], ['local-life', 'Local life'], ['whats-on', "What's on"], ['discover-local', 'Discover local']];
const NAV_OF = h => h.startsWith('s-') || h.startsWith('a-') ? 'news' : h.startsWith('v-') ? 'villages' : h.startsWith('t-') ? 'local-life' : h === 'add-business' ? 'discover-local' : h;
$('#secLinks').innerHTML = NAV.map(([h, n]) => `<a href="#${h}" data-nav="${h}">${n}</a>`).join('');

$('#drawerBody').innerHTML = `
  <ul class="drawer-main">${NAV.map(([h, n]) => `<li><a href="#${h}">${n}<small>&rsaquo;</small></a></li>`).join('')}</ul>
  <h3>News categories</h3><ul class="vgrid">${sections.filter(s => !s.hidden && s.id !== 'news').map(s => `<li><a href="#s-${s.id}">${s.name}</a></li>`).join('')}</ul>
  <h3>Our villages</h3><ul class="vgrid">${villages.map(v => `<li><a href="${vLink(v)}">${esc(v)}</a></li>`).join('')}</ul>
  <h3>Local life</h3><ul>${liveThemes().map(t => `<li><a href="#t-${t.id}">${esc(t.name)}</a></li>`).join('')}</ul>
  <h3>More</h3><ul><li><a href="#newsletter">Newsletter</a></li><li><a href="#about">About us</a></li><li><a href="#work-with-us">Work with us</a></li><li><a href="#support">Support MVT</a></li><li><a href="#contact">Contact</a></li><li><a href="${contacts.guidelines}" rel="noopener">Editorial guidelines</a></li></ul>`;

$('#footGrid').innerHTML = [
  ['News', [['All news', '#news'], ...sections.filter(s => !s.hidden && s.id !== 'news').slice(0, 7).map(s => [s.name, '#s-' + s.id])]],
  ['Our villages', [...areas.map(x => [x.name, '#villages']), ['All 21 villages', '#villages']]],
  ['Local life', [...liveThemes().map(t => [t.name, '#t-' + t.id]), ["What's on", '#whats-on'], ['Reader photographs', '#home']]],
  ['Discover local', [['Business directory', '#discover-local'], ['Add your business free', '#add-business'], ['Work with us', '#work-with-us'], ['Advertising', '#work-with-us']]],
  ['About', [['About us', '#about'], ['Editorial guidelines', contacts.guidelines], ['Support MVT', '#support'], ['Newsletter', '#newsletter'], ['Contact', '#contact']]],
].map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul></div>`).join('');

$('#villageGrid').innerHTML = villages.map(v => `<button class="chip" data-village="${esc(v)}">${esc(v)}</button>`).join('');
const d = TODAY; $('#today').textContent = `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]} ${d.getDate()} December 2026`;

function setVillageLabel() {
  $('#villageLabel').textContent = village || 'Choose your village';
  $('#villageBtn').classList.toggle('set', !!village);
  document.querySelectorAll('#villageGrid .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.village === village));
}

/* ---------- Router ---------- */
let pendingGuide = null;
const ANCHORS = ['newsletter', 'local', 'top'];
function render() {
  const h = location.hash.slice(1) || 'home';
  if (ANCHORS.includes(h)) { if (!main.innerHTML) main.innerHTML = home(); $('#newsletter').hidden = false; document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }); return; }
  let html;
  if (h === 'home') html = home();
  else if (h === 'news') html = newsView();
  else if (h === 'villages') html = villagesView();
  else if (h === 'near-me') html = village ? villageView(slug(village)) : villagesView();
  else if (h.startsWith('v-')) html = villageView(h.slice(2));
  else if (h === 'local-life') html = localLifeView();
  else if (h.startsWith('t-')) html = themeView(h.slice(2));
  else if (h === 'whats-on') html = eventsView();
  else if (h === 'saved') html = savedView();
  else if (h === 'support') html = supportView();
  else if (h === 'contact') html = contactView();
  else if (h === 'work-with-us' || h === 'advertise') html = workView();
  else if (h === 'discover-local' || h === 'support-local') { html = directoryView(pendingGuide || 'all'); pendingGuide = null; }
  else if (h === 'briefing') html = briefingView();
  else if (h === 'about') html = aboutView();
  else if (h === 'add-business') html = addBusinessView();
  else if (h === 'admin-listings') html = adminView();
  else if (h.startsWith('s-')) html = sectionView(h.slice(2));
  else if (h.startsWith('a-')) html = articleView(h.slice(2));
  else html = home();
  main.innerHTML = html;
  $('#newsletter').hidden = !!main.querySelector('.nl-inline');
  $('#support-band').hidden = h === 'support';
  const nk = NAV_OF(h); document.querySelectorAll('[data-nav],[data-tab]').forEach(el => { const k = el.dataset.nav || el.dataset.tab; el.toggleAttribute('aria-current', k === nk); if (k === nk) el.setAttribute('aria-current', 'page'); });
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
$('#searchBtn').onclick = $('#searchBtn2').onclick = () => { open('searchSheet'); $('#q').focus(); };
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
    if (t.closest('#villageGrid')) { closeAll(); toast(`${village} is now your village`); location.hash = vLink(village); }
    else if ('setHome' in t.dataset) { toast(`${village} is now your village`); render(); }
  } else if (t.dataset.villageLink) {
    village = t.dataset.villageLink; store.set('village', village); setVillageLabel();
    if (location.hash === '#near-me') render();
  } else if (t.dataset.open) open(t.dataset.open);
  else if (t.dataset.car) { const c = $('#evCar'); c.scrollBy({ left: Number(t.dataset.car) * c.clientWidth * 0.8, behavior: 'smooth' }); }
  else if (t.dataset.evf) main.innerHTML = eventsView(t.dataset.evf);
  else if (t.dataset.dirg) main.innerHTML = directoryView(t.dataset.dirg);
  else if ('openSearch' in t.dataset) { open('searchSheet'); $('#q').focus(); }
  else if (t.dataset.guide) { e.preventDefault(); pendingGuide = t.dataset.guide; if (location.hash === '#discover-local') render(); else location.hash = 'discover-local'; }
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
document.addEventListener('submit', e => { if (!e.target.matches('.nl-inline')) return; e.preventDefault(); e.target.querySelector('.form-msg').textContent = 'Thanks! This is a prototype, so no email was stored.'; });

/* sticky header state + reading progress */
const secnav = $('#secnav');
function navFade() { const sl = $('#secLinks'); sl.classList.toggle('fade-l', sl.scrollLeft > 4); sl.classList.toggle('fade-r', sl.scrollLeft + sl.clientWidth < sl.scrollWidth - 4); }
$('#secLinks').addEventListener('scroll', navFade, { passive: true });
new ResizeObserver(navFade).observe($('#secLinks'));
const io = new IntersectionObserver(([en]) => secnav.classList.toggle('stuck', !en.isIntersecting), { rootMargin: '-1px 0px 0px 0px' });
io.observe($('.mast'));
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
