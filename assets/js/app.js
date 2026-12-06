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

/* ---------- Drawn fallback pictures: the logo's three hills, one subject per section ---------- */
const SKY = { crime: ['#2a3550', '#6c7c9c'], council: ['#dbe7f0', '#f7f3e4'], environment: ['#cfe3bd', '#f4f6e6'], education: ['#e1ebf6', '#fbf6e6'], business: ['#f3e2c6', '#fbf4e6'], sport: ['#d2eaf4', '#eef7df'], goodnews: ['#ffe3a6', '#fff6df'], nostalgia: ['#ecd9b0', '#f8efdc'], opinion: ['#e6e3da', '#f5f3ee'], news: ['#d9e6ee', '#f5f4e9'] };
function hill(seed, base, amp, w = 320) {
  let p = `M0 ${base}`, x = 0, r = seed;
  const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 4294967296);
  while (x < w) { const nx = x + 60 + rnd() * 70, cy = base - amp * (0.4 + rnd() * 0.8); p += ` Q${(x + nx) / 2} ${cy} ${Math.min(nx, w + 40)} ${base - amp * 0.15 * rnd()}`; x = nx; }
  return p + ` V180 H0Z`;
}
function subject(sec, s) {
  const x = 60 + (s % 160);
  switch (sec) {
    case 'crime': return `<circle cx="${x + 18}" cy="62" r="26" fill="#5aa0ff" opacity=".35"/><rect x="${x + 6}" y="56" width="24" height="12" rx="3" fill="#2d6ae0"/><rect x="${x - 20}" y="66" width="76" height="26" rx="6" fill="#f4f6fb"/><rect x="${x - 20}" y="78" width="76" height="6" fill="#2d6ae0"/><circle cx="${x - 4}" cy="94" r="7" fill="#1b1f2a"/><circle cx="${x + 40}" cy="94" r="7" fill="#1b1f2a"/>`;
    case 'council': return `<path d="M${x - 40} 70 L${x + 10} 46 L${x + 60} 70Z" fill="#e9e3d2"/><rect x="${x - 36}" y="70" width="92" height="44" fill="#f3efe3"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${x - 30 + i * 18}" y="74" width="7" height="40" fill="#d8d0bb"/>`).join('')}`;
    case 'environment': return [0, 1, 2, 3].map(i => `<path d="M${x - 30 + i * 30} 112 v-24" stroke="#5b4a2a" stroke-width="4"/><circle cx="${x - 30 + i * 30}" cy="${76 - (i % 2) * 8}" r="${16 + (i % 2) * 4}" fill="${i % 2 ? '#3f6a2c' : '#58893a'}"/>`).join('');
    case 'education': return `<rect x="${x - 30}" y="66" width="90" height="46" fill="#c9603f"/><path d="M${x - 36} 68 L${x + 15} 44 L${x + 66} 68Z" fill="#7a3a28"/><rect x="${x + 8}" y="86" width="14" height="26" fill="#3a2418"/>${[0, 1].map(i => `<rect x="${x - 20 + i * 62}" y="76" width="14" height="12" fill="#f3efe3"/>`).join('')}`;
    case 'business': return `<rect x="${x - 34}" y="62" width="96" height="52" fill="#f6f1e6"/><path d="M${x - 40} 62 h108 l-6 14 h-96z" fill="#2f4f24"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${x - 34 + i * 16}" y="62" width="8" height="14" fill="#b0d236"/>`).join('')}<rect x="${x - 24}" y="84" width="34" height="24" fill="#cfe0ea"/><rect x="${x + 22}" y="84" width="18" height="30" fill="#5e4d18"/>`;
    case 'sport': return `${[0, 1, 2].map(i => `<rect x="${x + i * 9}" y="70" width="4" height="40" fill="#f3efe3"/>`).join('')}<rect x="${x - 2}" y="67" width="26" height="3" fill="#f3efe3"/><circle cx="${x + 64}" cy="96" r="7" fill="#b3261e"/>`;
    case 'goodnews': return `<circle cx="${x + 20}" cy="74" r="26" fill="#ffcf4a"/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${x + 20 + Math.cos(a) * 34} ${74 + Math.sin(a) * 34} L${x + 20 + Math.cos(a) * 44} ${74 + Math.sin(a) * 44}" stroke="#ffcf4a" stroke-width="4"/>`; }).join('')}`;
    case 'nostalgia': return `<rect x="${x - 40}" y="78" width="70" height="26" rx="4" fill="#3b3326"/><rect x="${x + 30}" y="64" width="34" height="40" fill="#3b3326"/><rect x="${x - 26}" y="62" width="10" height="16" fill="#3b3326"/><circle cx="${x - 22}" cy="48" r="9" fill="#fff" opacity=".7"/><circle cx="${x - 10}" cy="36" r="12" fill="#fff" opacity=".55"/>${[0, 1, 2, 3].map(i => `<circle cx="${x - 28 + i * 24}" cy="106" r="7" fill="#1e1a12"/>`).join('')}`;
    case 'opinion': return `<text x="${x}" y="110" font-family="Georgia,serif" font-size="110" font-weight="700" fill="#2f4f24" opacity=".85">&#8220;</text>`;
    default: return `<rect x="${x}" y="66" width="44" height="48" fill="#ece6d4"/><rect x="${x + 44}" y="50" width="16" height="64" fill="#e0d8c2"/><path d="M${x + 44} 50 L${x + 52} 22 L${x + 60} 50Z" fill="#b9ae92"/><path d="M${x - 4} 66 L${x + 22} 46 L${x + 48} 66Z" fill="#8f8467"/>`;
  }
}
function art(sec, id) {
  const s = hash(id), [a, b] = SKY[sec] || SKY.news, g = 'g' + s;
  return `<svg class="drawn" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="stroke:none"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${g})"/><path d="${hill(s, 120, 46)}" fill="#9e842f"/>${subject(sec, s)}<path d="${hill(s + 7, 140, 34)}" fill="#b0d236" stroke="#fff" stroke-width="3"/><path d="${hill(s + 13, 160, 26)}" fill="#35401a" stroke="#fff" stroke-width="3"/></svg>`;
}
const pic = (a, badge = '') => `<div class="ph">${a.photo ? `<img src="${esc(a.photo)}" alt="" loading="lazy">` : ''}${badge}</div>`;
document.addEventListener('error', e => { const ph = e.target.tagName === 'IMG' && e.target.closest('.ph'); if (!ph) return; const card = ph.closest('.card'); if (card) { card.classList.add('no-img'); (ph.closest('a') || ph).remove(); } else ph.closest('figure')?.remove() ?? ph.remove(); }, true);

/* ---------- Story building blocks ---------- */
const saveBtn = a => `<button class="save" data-save="${a.id}" aria-pressed="${saved.has(a.id)}" aria-label="Save story"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>`;
const kicker = a => `<span class="kicker">${esc(secOf(a.sec).name)}<span class="v">${esc(a.village)}</span></span>`;
const link = a => `#a-${a.id}`;
const card = (a, opts = {}) => a.partner ? partnerCard(a, opts) : `<article class="card${a.photo && !opts.noImg ? '' : ' no-img'}">${opts.noImg || !a.photo ? '' : `<a href="${link(a)}" tabindex="-1" aria-hidden="true">${pic(a, a.video ? '<span class="badge">&#9654; Video</span>' : '')}</a>`}${kicker(a)}<a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a>${opts.ex ? `<p class="ex">${esc(a.excerpt)}</p>` : ''}<div class="meta"><time>${when(a)}</time>${saveBtn(a)}</div></article>`;
const partnerKicker = a => `<span class="kicker partner-k"><span class="tag-pc">Partner content</span><span class="v">with ${esc(a.partner)}</span></span>`;
const partnerCard = (a, opts = {}) => `<article class="card partner-card"><a href="${link(a)}" tabindex="-1" aria-hidden="true"><div class="ph">${art(a.sec, a.id)}</div></a>${partnerKicker(a)}<a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a>${opts.ex ? `<p class="ex">${esc(a.excerpt)}</p>` : ''}<div class="meta"><span>Paid for by ${esc(a.partner)}</span></div></article>`;
const listItem = a => `<li><a href="${link(a)}"><h3 class="hl">${esc(a.title)}</h3></a><div class="meta"><span>${esc(a.village)}</span><time>${when(a)}</time></div></li>`;
const secHead = (title, href, extra = '') => `<div class="sec-head"><h2>${href ? `<a href="${href}">${title}</a>` : title}</h2>${extra}${href ? `<a class="more" href="${href}">More &rsaquo;</a>` : ''}</div>`;
const sponsor = name => `<p class="sponsor-line">Supported by <b>${esc(name)}</b> <span class="tag-ad">Sample partner</span></p>`;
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
      ${secHead("What's On", '#whats-on', '<p class="sponsor-line">Presented by <b>Brew House</b> <span class="tag-ad">Sample partner</span></p><div class="car-ctl"><button data-car="-1" aria-label="Previous">&lsaquo;</button><button data-car="1" aria-label="Next">&rsaquo;</button></div>')}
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
      ${secHead('Support local', '#support-local', '<p class="sponsor-line">Businesses that help fund independent news in the valley</p>')}
      <div class="partners">${partners.slice(0, 6).map(p => `<a class="pcard" href="#support-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div><span class="cat">${esc(p.cat)}</span></a>`).join('')}</div>
      <div class="list-biz"><span><b>Run a local business?</b> Get listed in the directory or sponsor a section readers love.</span><a class="btn-dark" href="#advertise">See packages</a></div>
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
    ${a.partner ? `<div class="pc-banner"><span class="tag-pc">Partner content</span><p><b>Written with ${esc(a.partner)}.</b> This feature was paid for by our partner and produced separately from the Meon Valley Times newsroom. <a href="#advertise">How partner content works</a></p></div>` : ''}
    <div class="byline"><span class="av">${a.partner ? esc(a.partner.split(' ').map(w => w[0]).join('').slice(0, 2)) : 'MV'}</span><div><b>${a.partner ? 'In partnership with ' + esc(a.partner) : 'Meon Valley Times reporter'}</b><br><span class="muted">${parseD(a.date).getDate()} ${MONTHS[parseD(a.date).getMonth()]} 2026, ${a.time} &middot; ${mins} min read</span></div>
      <div class="tools"><button data-share>Share</button><button data-save="${a.id}" aria-pressed="${saved.has(a.id)}">${saved.has(a.id) ? 'Saved' : 'Save'}</button></div></div>
    ${a.photo ? `<figure>${pic(a)}<figcaption>Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}
    ${a.partner ? `<figure><div class="ph">${art(a.sec, a.id)}</div><figcaption>Illustration for the prototype.</figcaption></figure><div class="prose">${a.partnerBody.map(p => `<p>${esc(p)}</p>`).join('')}</div>`
    : `<div class="prose"><p>${esc(a.excerpt)}</p><p>${esc(a.body[0])}</p><p>${esc(a.body[1])}</p>
      <aside class="inline-partner" aria-label="Partner message"><span class="mono">MA</span><div><span class="tag-ad">Partner message</span><p><b>Meon Accountancy</b> supports independent local journalism in the Meon Valley. Self-assessment due on 31 January? Book a free 20-minute tax review at our Wickham office.</p><a class="btn-line sm" href="#support-local">Book a free review</a><small>Why am I seeing this? Local partners help keep this story free to read.</small></div></aside>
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
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Business</p><h1>Support local</h1><p>Independent businesses and charities across the valley. Every paid listing helps fund local journalism.</p></header>
  <div class="ev-filters" role="group" aria-label="Filter by category">${cats.map(c => `<button class="chip" data-dirf="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('')}</div>
  ${cat === 'All' ? `<section class="sec" style="margin-top:8px">${secHead('Featured partners')}<div class="feat">${partners.filter(p => p.featured).map(p => `<article class="feat-card"><span class="tag-ad">Featured partner</span><span class="mono">${mono(p.name)}</span><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><p class="offer">${esc(p.offer)}</p><span class="muted small">${esc(p.village)} &middot; ${esc(p.cat)}</span></article>`).join('')}</div></section>` : ''}
  <section class="sec">${secHead(cat === 'All' ? 'All listings' : esc(cat))}<div class="dir">${l.map(p => `<article class="dir-card${p.charity ? ' charity' : ''}"><span class="mono">${mono(p.name)}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><ul><li>${esc(p.village)}</li><li>${esc(p.hours)}</li>${p.offer ? `<li class="offer">${esc(p.offer)}</li>` : ''}</ul></div><span class="badge-local">${p.charity ? 'Charity &middot; free listing' : 'Supports local news'}</span></article>`).join('')}</div></section>
  <section class="list-cta"><div><h2>List your business from &pound;15 a month</h2><p>Add your logo, opening hours, offers and a map. Live within two working days, cancel any month. Registered charities list free.</p></div><a class="btn-lime" href="#advertise">Get listed</a></section></div>`;
}

function briefingView() {
  const top = sorted(articles.filter(a => !a.brief && !a.partner)).slice(0, 4);
  const ev = evSorted().slice(0, 3);
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Newsletters</p><h1>The Valley Briefing</h1><p>A sample of the 7am email, with this week&rsquo;s partner slot.</p></header>
  <div class="mail"><div class="mail-head"><span><b>From</b> The Valley Briefing</span><span><b>Subject</b> Bishop&rsquo;s Waltham charge, panto week and your weekend</span></div>
  <div class="mail-body"><img src="assets/img/logo.png" alt="Meon Valley Times" class="mail-logo"><p class="mail-date">Sunday 6 December &middot; 7&deg;C, light rain</p><p>Good morning. Here&rsquo;s what&rsquo;s happening across the valley today.</p>
  ${top.slice(0, 2).map(a => `<div class="mail-story"><span class="kicker">${esc(secOf(a.sec).name)} &middot; ${esc(a.village)}</span><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p></div>`).join('')}
  <div class="mail-partner"><span class="tag-ad">This week&rsquo;s partner</span><div><span class="mono">MA</span><p><b>Meon Accountancy</b> &middot; Self-assessment due 31 January. Book a free 20-minute review in Wickham and file stress-free.</p></div><a class="btn-dark sm" href="#support-local">Book a review</a></div>
  ${top.slice(2, 4).map(a => `<div class="mail-story"><span class="kicker">${esc(secOf(a.sec).name)} &middot; ${esc(a.village)}</span><h3>${esc(a.title)}</h3></div>`).join('')}
  <div class="mail-ev"><h3>This weekend, presented by Brew House</h3>${ev.map(e => `<p><b>${esc(e.title)}</b> &middot; ${esc(e.time)}, ${esc(e.where)}</p>`).join('')}</div>
  <div class="mail-charity"><span class="tag-ad">Charity of the month</span><p><b>Meon Valley Foodbank</b> needs tins, toiletries and volunteers before Christmas. Donation points in six villages.</p></div>
  <p class="mail-foot">You&rsquo;re getting this because you signed up at meonvalleytimes.co.uk. <a href="#support">Become a supporter</a> &middot; Unsubscribe</p></div></div></div>`;
}

function advertiseView() {
  const pk = [
    ['Section sponsorship', 'Own a section readers return to, such as Good News, Sport or Nostalgia. Your name sits beside the section title on web, app and newsletter.', 'From £150 / month'],
    ['Newsletter partner', 'One partner a week in the 7am Valley Briefing, with a short message and link.', 'From £95 / week'],
    ["What's On presenter", 'Present the listings page and weekend round-up. Ideal for venues, pubs and attractions.', 'From £120 / month'],
    ['Partner content', 'A clearly labelled feature written with you, promoted on the front page for a week.', 'From £250'],
    ['Business directory', 'A listing in Support Local with your logo, opening hours, offers and map.', 'From £15 / month'],
    ['Display advertising', 'One leaderboard and one side panel per page, never inside the story text.', 'From £9 CPM'],
  ];
  return `<div class="wrap"><header class="page-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; Business</p><h1>Advertise with the Meon Valley Times</h1><p>Reach the households of 21 villages, on a site readers trust.</p></header>
  <section class="sec"><div class="grid3">${pk.map(([t, d, p]) => `<article class="pcard" style="display:block"><h3 class="hl" style="font-size:20px">${t}</h3><p class="ex">${d}</p><p style="margin:12px 0 0;font-weight:700;color:var(--green)">${p}</p></article>`).join('')}</div>
  <div class="how"><h2>Get started in five minutes</h2><ol><li><b>Choose a package</b><span>From a &pound;15 listing to a section sponsorship.</span></li><li><b>Send your details</b><span>Logo, 40 words, a link, your village and category.</span></li><li><b>Pay by card or direct debit</b><span>Monthly, cancel any time.</span></li><li><b>Go live in two working days</b><span>With a simple monthly report on views and clicks.</span></li></ol></div>
  <div class="community"><div><span class="tag-ad">Community rate</span><h3>Charities and community groups</h3><p>Free event listings and a free directory listing for registered charities, a monthly Charity of the month slot in the Valley Briefing, and 50% off sponsorship and partner features.</p></div><a class="btn-line" href="#support-local">See the directory</a></div>
  <div class="tips"><h3>Our advertising promises to readers</h3><p class="muted" style="margin:0">Every paid placement is labelled. Adverts never sit inside a headline or interrupt the first paragraphs. At most one advert is in view at a time, and none of them autoplay. Prices above are sample figures for the prototype.</p></div>
  <a class="btn-dark" href="#newsletter">Talk to our team</a></section></div>`;
}

/* ---------- Chrome: nav, menu, footer ---------- */
const NAV = [['home', 'Home'], ['near-me', 'Near you'], ['s-news', 'News'], ['s-crime', 'Crime'], ['s-council', 'Council'], ['s-environment', 'Environment'], ['s-education', 'Schools'], ['s-business', 'Business'], ['s-sport', 'Sport'], ['whats-on', "What's On"], ['s-goodnews', 'Good News'], ['s-nostalgia', 'Nostalgia'], ['s-opinion', 'Opinion']];
$('#secLinks').innerHTML = NAV.map(([h, n]) => `<a href="#${h}" data-nav="${h}"${h === 'near-me' ? ' class="near"' : ''}>${n}</a>`).join('');

$('#drawerBody').innerHTML = `
  <h3>Sections</h3><ul>${sections.map(s => `<li><a href="#s-${s.id}">${s.name}<small>&rsaquo;</small></a></li>`).join('')}</ul>
  <h3>Your village</h3><ul class="vgrid">${villages.map(v => `<li><a href="#near-me" data-village-link="${esc(v)}">${esc(v)}</a></li>`).join('')}</ul>
  <h3>Listings &amp; community</h3><ul><li><a href="#whats-on">What&rsquo;s On</a></li><li><a href="#support-local">Support local directory</a></li><li><a href="#newsletter">Send us a story</a></li><li><a href="#s-opinion">Letters</a></li></ul>
  <h3>About us</h3><ul><li><a href="#advertise">Advertise</a></li><li><a href="#support">Support us</a></li><li><a href="#newsletter">Newsletters</a></li><li><a href="#home">About &amp; contact</a></li></ul>`;

$('#footGrid').innerHTML = [
  ['News', sections.slice(0, 6).map(s => [s.name, '#s-' + s.id])],
  ['Community', [["What's On", '#whats-on'], ['Good News', '#s-goodnews'], ['Nostalgia', '#s-nostalgia'], ['Opinion & letters', '#s-opinion'], ['Sport', '#s-sport']]],
  ['Villages', ["Bishop's Waltham", 'Wickham', 'Droxford', 'Swanmore', 'Denmead', 'All 21 villages'].map(v => [v, '#near-me'])],
  ['Business', [['Support local directory', '#support-local'], ['Advertise', '#advertise'], ['Partner content', '#advertise'], ['Sponsorship', '#advertise']]],
  ['About', [['About us', '#home'], ['Write for us', '#newsletter'], ['Submit a story', '#newsletter'], ['Contact', '#newsletter'], ['Support us', '#support']]],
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
  else if (h === 'advertise') html = advertiseView();
  else if (h === 'support-local') html = directoryView();
  else if (h === 'briefing') html = briefingView();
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
