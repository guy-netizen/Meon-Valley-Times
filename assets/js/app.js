{
const { sections, areas, villages, slug, articles, events, partners, commercial, themes, initiatives, vifSchedule, lens, competition, campaigns, guides, tools, contacts, bizTypes, groupCats, groups, findPeople } = window.MVT;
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

const mpu = () => `<div class="mpu"><span class="ad-label">Advertisement</span><div class="mpu-in"><small class="dev-only">Sample advert</small><b>Square Flowers</b><span>Hand-tied Christmas wreaths, made in Wickham.</span><span class="btn-lime sm">Order for collection</span></div></div>`;
const leaderboard = () => `<aside class="ad" aria-label="Advertisement"><div class="wrap"><span class="ad-label">Advertisement</span><a class="board" href="#advertise"><div><b>Sunday roasts by the river</b><br><span>Chalk Stream Kitchen<span class="dev-only"> &middot; sample advert</span></span></div><span class="btn-lime">Book a table</span></a></div></aside>`;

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
const photo = (n, alt, cls = '', cap = AI) => `<figure class="ph-fig ${cls}"><img src="${P(n)}"${FB[n] ? ` data-fb="${P(FB[n])}"` : ''} alt="${esc(alt)}" loading="lazy">${cap ? `<figcaption${cap === AI ? ' class="dev-only"' : ''}>${cap}</figcaption>` : ''}</figure>`;
const hills = '<span class="hills" aria-hidden="true"><i></i><i></i><i></i></span>';
const wHead = (title, href, extra = '', more = 'See more') => `<div class="w-head">${hills}<h2>${href ? `<a href="${href}">${title}</a>` : title}</h2>${extra}${href ? `<a class="more" href="${href}">${more} &rsaquo;</a>` : ''}</div>`;
const themeOf = id => themes.find(t => t.id === id);
const liveThemes = () => themes.filter(t => t.status === 'live' && articles.some(a => a.themes.includes(t.id)));
const inTheme = id => sorted(articles.filter(a => a.themes.includes(id)));
const inVillage = v => sorted(articles.filter(a => a.villages.includes(v) && !a.partner));
const inCat = id => secOf(id).aggregate
  ? sorted(articles.filter(a => !a.brief && !a.partner && !secOf(a.sec).hidden)) // Latest news: the newest stories from every news category
  : sorted(articles.filter(a => a.cats.includes(id) && (id === 'brief' || !a.brief)));
const areaOf = v => areas.find(x => x.villages.includes(v));
const vLink = v => `#v-${slug(v)}`;
const mail = (to, subject) => `mailto:${to}?subject=${encodeURIComponent(subject)}`;
const nlInline = (src = '') => `<form class="nl-inline" data-nl="${src}"><div><h3>Get the free weekly newsletter</h3><p>Local news, straight to your inbox every Friday. Free, and you can leave any time.</p></div><label class="vh" for="nl-${src}">Email address</label><div class="row"><input id="nl-${src}" type="email" placeholder="you@example.com" required autocomplete="email"><button class="btn-dark">Sign up</button></div><p class="form-msg" role="status"></p></form>`;
/* Reader contributions: one in-page form, opened where the invitation appears (no separate page, no email client). */
const CT = {
  tip: { n: 'News tip', h: 'What happened, where and when. Tips reach the newsdesk in confidence.', m: 'What do you know?', b: 'Send your tip' },
  news: { n: 'Community news', h: 'Clubs, schools, churches, groups and good news from your village.', m: 'Your news', b: 'Send your news' },
  letter: { n: 'Letter to the editor', h: 'Have your say on a local issue. Letters may be edited for length.', m: 'Your letter', b: 'Send your letter' },
  event: { n: 'Event listing', h: 'Listing a community event in What&rsquo;s on is free.', m: 'Short description', b: 'Send your event' },
  moment: { n: 'Moment', h: 'Thank someone, celebrate a milestone, remember someone special or share something that made you smile.', m: 'Your moment', b: 'Share your moment' },
  photo: { n: 'Photograph', h: 'Tell us where and when it was taken. We&rsquo;ll credit you if we use it.', m: 'Where and when was it taken?', b: 'Send your photograph' },
};
const CT_ONLY = { event: ['event'], photo: ['news', 'event', 'photo', 'letter', 'tip'] };
let cfN = 0;
const contribForm = (type = 'news', { types = Object.keys(CT).filter(k => k !== 'moment'), topic = '' } = {}) => {
  const i = 'cf' + (++cfN), c = CT[type], only = (k, h) => `data-only="${CT_ONLY[k].join(' ')}"${CT_ONLY[k].includes(type) ? '' : ' hidden'}`;
  const dis = k => CT_ONLY[k].includes(type) ? '' : ' disabled';
  return `<form class="cf" data-contrib data-type="${type}" name="reader-contribution" method="POST" enctype="multipart/form-data" novalidate>
  <input type="hidden" name="form-name" value="reader-contribution"><input type="hidden" name="topic" value="${esc(topic)}"><p class="hp"><label>Leave this empty <input name="bot-field" tabindex="-1"></label></p>
  ${types.length > 1 ? `<fieldset class="cf-kinds"><legend>What are you sending?</legend>${types.map(k => `<label><input type="radio" name="kind" value="${k}"${k === type ? ' checked' : ''}><span>${CT[k].n}</span></label>`).join('')}</fieldset>` : `<input type="hidden" name="kind" value="${type}">`}
  <p class="cf-hint">${c.h}</p>
  <div class="cf-grid">
    <div class="cf-f"><label for="${i}n">Your name</label><input id="${i}n" name="name" required autocomplete="name"></div>
    <div class="cf-f"><label for="${i}e">Email address <span>(so we can reply)</span></label><input id="${i}e" name="email" type="email" required autocomplete="email"></div>
    <div class="cf-f"><label for="${i}v">Village or town</label><select id="${i}v" name="village"><option value="">Choose</option>${villages.map(v => `<option${v === village ? ' selected' : ''}>${esc(v)}</option>`).join('')}<option>Elsewhere</option></select></div>
    ${type === 'moment' ? `<div class="cf-f"><label for="${i}k">Type of moment</label><select id="${i}k" name="moment-type" required><option value="">Choose</option>${MVT.moments.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
    <div class="cf-f"><label for="${i}s">Sign it from <span>(for example, Ellie, Bishop&rsquo;s Waltham)</span></label><input id="${i}s" name="signed"></div>
    <div class="cf-f cf-wide"><label for="${i}t">A short headline <span>(optional)</span></label><input id="${i}t" name="headline"></div>` : ''}
    <div class="cf-f" ${only('event')}><label for="${i}t">Event name</label><input id="${i}t" name="event-name" required${dis('event')}></div>
    <div class="cf-f" ${only('event')}><label for="${i}d">Date</label><input id="${i}d" name="event-date" type="date" required${dis('event')}></div>
    <div class="cf-f" ${only('event')}><label for="${i}h">Start time <span>(optional)</span></label><input id="${i}h" name="event-time" type="time"${dis('event')}></div>
    <div class="cf-f" ${only('event')}><label for="${i}p">Venue</label><input id="${i}p" name="venue" required${dis('event')}></div>
    <div class="cf-f cf-wide"><label for="${i}m" data-cf-m>${c.m}</label><textarea id="${i}m" name="message" rows="4" required></textarea></div>
    <div class="cf-f cf-wide"><label for="${i}f" data-cf-f>${type === 'photo' ? 'Your photograph' : 'Add a photo <span>(optional)</span>'}</label><input id="${i}f" name="photo" type="file" accept="image/jpeg,image/png"${type === 'photo' ? ' required' : ''}><small>JPG or PNG, up to 8MB.</small></div>
  </div>
  <label class="cf-ok"><input type="checkbox" name="permission" required> <span>This is my own work, or I have permission to share it, and the Meon Valley Times may edit and publish it under its <a href="${contacts.guidelines}" rel="noopener" target="_blank">editorial guidelines</a>.</span></label>
  <p class="cf-err" role="alert"></p>
  <p class="cf-actions"><button class="btn-dark" type="submit" data-cf-b>${c.b}</button><button class="cf-cancel" type="button" data-cf-close>Cancel</button></p>
</form>`;
};
/* A button that opens the form in place, directly below it. */
const cfOpen = (label, type, opts = {}, cls = 'btn-dark sm') => { const id = 'cfw' + (++cfN); return `<button type="button" class="${cls}" data-cf="${type}" aria-expanded="false" aria-controls="${id}">${label}</button><div class="cf-wrap" id="${id}" hidden>${contribForm(type, opts)}</div>`; };
const contributeBox = (title, text, topic, cta = 'Send it to us', type = 'news') => `<div class="give"><h3>${title}</h3><p>${text}</p>${cfOpen(cta, type, { topic })}</div>`;
const tallySlot = t => t.tally ? `<iframe class="tally" src="https://tally.so/embed/${esc(t.tally)}?hideTitle=1&transparentBackground=1" title="${esc(t.name)} contribution form" loading="lazy"></iframe>`
  : `<div class="cf-panel">${contribForm(t.id === 'nostalgia' || t.id === 'lens' ? 'photo' : 'news', { topic: t.name })}</div>`;
/* Business registrations go to the live Tally form, which feeds the Business and Partnerships Hub.
   source tags where the registration came from; village pre-selects the village (the business can change it). */
const BIZ_FORM = 'https://tally.so/r/xVdEeE';
const bizForm = (src, v) => `${BIZ_FORM}?source=${encodeURIComponent(src)}${v ? '&village=' + encodeURIComponent(v) : ''}`;
/* Community group listings (free) use their own Tally form, which feeds the Hub's community group tabs, never the business records. */
const GROUP_FORM = 'https://tally.so/r/Eq1Mjr';
const groupForm = (src, v) => `${GROUP_FORM}?source=${encodeURIComponent(src)}${v ? '&village=' + encodeURIComponent(v) : ''}`;

/* ---------- Commercial placements ----------
   All advertising and partner recognition is drawn by slot() and partnerBox() from the central
   configuration in assets/js/ads.js. Nothing is hard-coded into pages beyond the placement id.
   Preview mode (?preview=ads, or the footer switch) outlines every position with its reference. */
const ADS = window.MVT_ADS;
const pad = n => String(n).padStart(2, '0');
const TODAY_S = `${TODAY.getFullYear()}-${pad(TODAY.getMonth() + 1)}-${pad(TODAY.getDate())}`;
let usedAdv = new Set();
let topAd = ''; // the header banner (HOME-TOP-SLB), set by home() and drawn above the masthead
const preview = () => document.documentElement.classList.contains('inv');
/* Placement visualiser (visualiser.html loads the site with ?viz): conditional positions are always drawn,
   so a prospect can see where they sit, and prompts that would cover the page stay hidden. */
const VIZ = /[?&]viz\b/.test(location.search);
// Pages behave as in the development view (so planned sections and campaigns can be shown), without its markings.
if (VIZ) document.documentElement.classList.add('viz', 'inv');
const plOf = id => ADS.placements.find(p => p.id === id);
/* Already running as the installed app? Then never promote the app. */
const isApp = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
/* "Get the app": a calm, dismissible strip for prominent pages (never a pop-up). */
const appStrip = (src = '') => VIZ || isApp() || store.get('appStripHidden', false) ? '' : `<aside class="app-strip" aria-label="Get the app"><img src="assets/img/icon-192.png" alt="" width="56" height="56"><div><b>Get the Meon Valley Times app</b><span>Free. Local news one tap from your home screen, with stories saved to read offline.</span></div><p class="app-btns"><a class="btn-dark sm" href="#app" data-install data-src="${src}">Get the app</a><a class="app-how" href="#app">How it works</a></p><button class="app-x" type="button" data-app-hide aria-label="Hide this">&times;</button></aside>`;
const dims = f => [f.desktop && `${f.desktop[0]}×${f.desktop[1]}`, f.mobile && `mobile ${f.mobile[0]}×${f.mobile[1]}`].filter(Boolean).join(', ') || 'flexible';
const eligible = (pl, ctx = {}) => ADS.bookings.filter(b => b.active && b.placements.includes(pl.id) && b.start <= TODAY_S && TODAY_S <= b.end
  && (!b.categories || !ctx.category || b.categories.includes(ctx.category))
  && (!b.villages || !ctx.village || b.villages.includes(ctx.village)));
function pickBooking(pl, list) {
  if (!list.length) return null;
  list = list.filter(b => !usedAdv.has(b.advertiser)).sort((x, y) => y.priority - x.priority); // never the same advertiser twice on one page
  if (!list.length) return null;
  if (pl.type === 'exclusive') return list[0];
  let r = Math.random() * list.reduce((s, b) => s + b.priority, 0);
  for (const b of list) { r -= b.priority; if (r <= 0) return b; }
  return list[0];
}
const invTag = (pl, state) => `<span class="inv-tag"><b>${pl.id}</b> ${esc(ADS.formats[pl.format].name)} · ${dims(ADS.formats[pl.format])} · ${pl.type} · ${state}</span>`;
function creative(b, fmt) {
  const c = b.creative, name = esc(b.advertiser);
  if (b.desktopArt) return `<a class="ad-art" href="${esc(b.url)}" rel="sponsored noopener"><picture>${b.mobileArt ? `<source media="(max-width:640px)" srcset="${esc(b.mobileArt)}">` : ''}<img src="${esc(b.desktopArt)}" alt="Advertisement from ${name}"></picture></a>`;
  return `<a class="cr cr-${fmt} tone-${c.tone}" href="${esc(b.url)}" rel="sponsored noopener" aria-label="Advertisement from ${name}: ${esc(c.head)}">
    <span class="cr-img" style="background-image:url('${c.img}')"></span>
    ${c.logo ? `<span class="cr-logo"><img src="${esc(c.logo)}" alt="${name} logo"></span>` : ''}<span class="cr-txt"><span class="cr-brand">${name}</span><span class="cr-head">${esc(c.head)}</span>${c.sub ? `<span class="cr-sub">${esc(c.sub)}</span>` : ''}</span>
    <span class="cr-cta">${esc(c.cta)}</span>${b.sample ? '<span class="cr-sample">Illustrative sample</span>' : ''}</a>`;
}
function slot(id, ctx = {}) {
  const pl = plOf(id); if (!pl) return '';
  const f = pl.format;
  if (ctx.sensitive) return preview() ? `<div class="slot slot-${f} slot-off" data-placement="${id}"><div class="slot-box"><span>Advertising switched off on this sensitive article</span></div>${invTag(pl, 'off')}</div>` : '';
  const b = pickBooking(pl, eligible(pl, ctx).filter(x => x.kind === 'display'));
  if (b) { usedAdv.add(b.advertiser); return `<aside class="slot slot-${f}" data-placement="${id}" data-booking="${b.id}" aria-label="Advertisement"><span class="ad-label">${esc(b.label)}</span><div class="slot-box">${creative(b, f)}</div>${invTag(pl, 'booked: ' + esc(b.advertiser))}</aside>`; }
  const h = pl.house && ADS.house[pl.house] && !(ADS.house[pl.house].install && isApp()) ? ADS.house[pl.house] : null;
  if (h) return `<aside class="slot slot-${f} slot-house" data-placement="${id}" data-house="${pl.house}" aria-label="From the Meon Valley Times"><span class="ad-label">From the Meon Valley Times</span><div class="slot-box"><a class="cr cr-${f} house${h.install ? ' house-app' : ''}" href="${h.href}"${h.install ? ' data-install' : ''}>${h.install ? '<img class="cr-app" src="assets/img/icon-192.png" alt="" width="52" height="52">' : ''}<span class="cr-txt"><span class="cr-brand">Meon Valley Times</span><span class="cr-head">${h.head}</span><span class="cr-sub">${h.sub}</span></span><span class="cr-cta">${h.cta}</span></a></div>${invTag(pl, 'unsold, house promotion')}</aside>`;
  return preview() ? `<div class="slot slot-${f} slot-empty" data-placement="${id}"><div class="slot-box"><span><b>${id}</b><br>${esc(ADS.formats[f].name)} · available</span></div>${invTag(pl, 'unsold, collapses')}</div>` : '';
}
function partnerBox(id, ctx = {}) {
  const pl = plOf(id); if (!pl) return '';
  const b = pickBooking(pl, eligible(pl, ctx).filter(x => x.kind === 'partner'));
  if (!b) return preview() ? `<div class="partner-box pb-empty" data-placement="${id}"><span><b>${id}</b> · section partner · available</span>${invTag(pl, 'unsold, collapses')}</div>` : '';
  usedAdv.add(b.advertiser);
  const n = esc(b.advertiser);
  return `<aside class="partner-box" data-placement="${id}" data-booking="${b.id}" aria-label="Section partner">
    <div class="pb-logo tone-${b.logo.tone}" role="img" aria-label="${n} logo"><b>${esc(b.logo.text)}</b><small>${esc(b.logo.sub)}</small></div>
    <div class="pb-txt"><p class="pb-label">${esc(b.label)} <b>${n}</b></p>${b.desc ? `<p class="pb-desc">${esc(b.desc)}</p>` : ''}<p class="pb-note">Partners support this section. Our journalism is independent and partners have no say over it. <a href="#advertise-with-us">About partnerships</a></p></div>
    <a class="btn-line sm" href="${esc(b.url)}" rel="sponsored noopener">Visit ${n}</a>${b.sample ? '<span class="cr-sample">Illustrative sample</span>' : ''}${invTag(pl, 'booked: ' + n)}</aside>`;
}
const S = key => ({ partner: (c) => partnerBox(`${key}-PARTNER`, c), lb: (c) => slot(`${key}-LB`, c), mrec: (c) => slot(`${key}-MREC`, c), lb2: (c) => slot(`${key}-LB-2`, c) });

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
  topAd = slot('HOME-TOP-SLB'); // header banner: drawn above the masthead by render()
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
        ${slot('HOME-RAIL-MREC-1')}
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
  <div class="wrap">${campStrip()}${slot('HOME-MID-LB')}</div>

  <div class="wrap">
    <section class="w-sec w-villages" aria-labelledby="hVil">
      ${wHead('<span id="hVil">Find your village</span>', '#villages', '', 'Our villages')}
      <div class="vil-grid">
        ${photo('village', 'Neighbours chatting over a garden gate in a flint-cottage village lane', 'vil-img')}
        <div><p class="lede">News, events and businesses from the 21 villages and towns we cover. Choose yours and we&rsquo;ll put it first.</p>
          <div class="areas">${areaChips}</div>
          <button class="btn-line" data-open="villageSheet">${village ? 'Change my village' : 'Choose my village'}</button></div>
      </div>
      ${vifNow().cur || vifNow().next ? `<div class="vif-home">${wHead('Village in focus', '#village-in-focus', '', 'About Village in focus')}${vifBlock()}</div>` : ''}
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

    ${momentsHome()}

    <section class="w-sec w-events" aria-labelledby="hEv">
      ${wHead('<span id="hEv">Upcoming events</span>', '#whats-on', '<div class="car-ctl"><button data-car="-1" aria-label="Previous">&lsaquo;</button><button data-car="1" aria-label="Next">&rsaquo;</button></div>', "What's on")}
      <div class="ev-wrap">${photo('carols', 'Families singing carols on a village square at dusk', 'ev-img')}
        <div><div class="events" id="evCar" tabindex="0" aria-label="Upcoming events">${evSorted().map(e => eventCard(e)).join('')}</div>
        <p class="ev-add">Organising something? <a href="#wo-submit" data-jump="wo-submit">Send us your event</a> and we&rsquo;ll list it for free.</p></div>
      </div>
    </section>
  </div>

  <section class="band nost" aria-labelledby="hNost"><div class="wrap">
    ${wHead('<span id="hNost">Nostalgia and heritage</span>', '#t-nostalgia')}
    <div class="grid3">${nost.map(a => card(a, { ex: true })).join('')}<article class="card give-card"><div class="give"><h3>Got a box of old photos?</h3><p>Scan them on your phone and we&rsquo;ll share the best with the valley.</p><button type="button" class="btn-dark sm" data-cf="photo" aria-expanded="false" aria-controls="cfNost">Share them with us</button></div></article></div>
    <div class="cf-wrap cf-panel" id="cfNost" hidden>${contribForm('photo', { types: ['photo'], topic: 'Nostalgia: old photographs' })}</div>
  </div></section>

  <div class="wrap">
    <section class="w-sec w-lens" aria-labelledby="hLens">
      ${wHead('<span id="hLens">Reader photographs</span>', '#photography', '', 'Photography')}
      <div class="lens">
        ${photo('lens', 'A woman photographing misty downland at sunrise while her son points at the view', 'lens-img')}
        <div><h3>The valley through your lens</h3><p>Sunrise over the Downs, a heron on the Meon, the village fête in full swing. We&rsquo;d love to see the valley as you see it and share the best of your photographs with readers.</p>
          <p class="note">Through your lens is open all year: no competition and no deadlines. Our annual <a href="#t-calendar">calendar photography competition</a> is separate, with its own entry form.</p>
          <p class="pg-btns">${cfOpen('Share your photographs', 'photo', { types: ['photo'], topic: 'Through your lens' }, 'btn-dark')}<a class="btn-line" href="#t-lens">See readers&rsquo; photographs</a></p></div>
      </div>
    </section>
  </div>
  <div class="wrap">
    <section class="w-sec w-local" aria-labelledby="hLocal">
      ${wHead('<span id="hLocal">Discover local businesses</span>', '#discover-local', '<p class="w-sub">Helping local businesses thrive</p>', 'Discover local')}
      <div class="two-col local-cols"><div>
      <div class="guide-row">${guides.filter(guideLive).map(g => `<a class="guide-chip" href="#g-${g.id}"><b>${esc(g.name)}</b><span>${esc(g.desc)}</span></a>`).join('')}</div>
      <div class="partners">${partners.slice(0, 6).map(p => `<a class="pcard" href="#discover-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div><span class="cat">${esc(p.village)}</span></a>`).join('')}</div>
      <div class="list-biz"><span><b>Run a local business?</b> Make sure local people can find you. Adding your business to Discover local is free.</span><span class="list-biz-btns"><a class="btn-lime" href="${bizForm('homepage')}" rel="noopener">Add your business for free</a><a class="list-biz-more" href="#advertise-with-us">Explore more ways to grow your local presence</a></span></div>
      </div><div class="rail">${slot('HOME-RAIL-MREC-2')}</div></div>
    </section>

    <section class="w-sec w-contrib" aria-labelledby="hCon">
      ${wHead('<span id="hCon">Community contributions</span>')}
      <div class="contrib">
        ${photo('contribute', 'An older woman sharing a family photo album with a young man taking notes on a laptop', 'con-img')}
        <div><h3>Your stories, your valley</h3><p>The Meon Valley Times is written for the community and, often, with it. Tell us what&rsquo;s happening where you live.</p>
          <ul class="ways">
            <li><button type="button" data-cf="tip" aria-expanded="false" aria-controls="cfHome"><b>Share a news tip</b><span>In confidence, to the newsdesk</span></button></li>
            <li><button type="button" data-cf="news" aria-expanded="false" aria-controls="cfHome"><b>Send community news</b><span>Clubs, schools, churches and groups</span></button></li>
            <li><button type="button" data-cf="letter" aria-expanded="false" aria-controls="cfHome"><b>Write a letter</b><span>Have your say on local issues</span></button></li>
            <li><button type="button" data-cf="event" aria-expanded="false" aria-controls="cfHome"><b>List an event</b><span>Free listings in What&rsquo;s on</span></button></li>
          </ul>
          <div class="cf-wrap" id="cfHome" hidden>${contribForm('news', { types: ['tip', 'news', 'letter', 'event', 'photo'], topic: 'Homepage' })}</div>
          <p class="note">Contributions are edited and checked under our <a href="${contacts.guidelines}" rel="noopener">editorial guidelines</a>.</p></div>
      </div>
    </section>
    ${appStrip('homepage')}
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
  const az = [...villages].sort((a, b) => a.localeCompare(b));
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; Our villages</p><h1>Our villages</h1>
    <p class="lede">We cover ${az.length} villages and towns across the Meon Valley. Each has its own page with local news, events and businesses.</p></header>
  <section class="w-sec"><ul class="village-az">${az.map(v => `<li><a href="${vLink(v)}">${esc(v)}</a></li>`).join('')}</ul></section>
  ${slot('VIL-HUB-LB')}</div>`;
}

function villageView(s) {
  const v = villages.find(x => slug(x) === s); if (!v) return villagesView();
  const area = areaOf(v), l = inVillage(v), ctx = { village: v }, ads = S('VIL-' + slug(v).toUpperCase());
  const near = sorted(articles.filter(a => !a.partner && a.villages.some(x => area.villages.includes(x) && x !== v) && !l.includes(a))).slice(0, 4);
  const ev = evSorted().filter(e => e.where === v);
  const biz = partners.filter(p => p.village === v);
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#villages">Our villages</a> &rsaquo; ${esc(area.name)}</p><h1>${esc(v)}</h1><p>News, events and local businesses from ${esc(v)}.</p>
    <p class="pg-btns">${village === v ? `<span class="chip" aria-pressed="true">Your village</span>` : `<button class="btn-line sm" data-village="${esc(v)}" data-set-home>Make ${esc(v)} my village</button>`}</p></header>
  ${(() => { const { cur, next } = vifNow(); return cur && cur.village === v ? `<section class="vif-banner"><p class="kicker">Village in focus &middot; ${monthName(cur.month)}</p><h2>${esc(v)} is this month&rsquo;s Village in focus ${vifState(cur)}</h2><a class="btn-line sm" href="#village-in-focus">About Village in focus</a></section>` : next && next.village === v ? `<section class="vif-banner next"><div class="vif-pair one">${vifInvite(next)}</div></section>` : ''; })()}
  ${ads.partner(ctx)}
  <section class="two-col w-sec"><div>
    ${l.length ? `${wHead('Latest from ' + esc(v))}<div class="grid3 cards-soft">${l.slice(0, 6).map(a => card(a)).join('')}</div>` : ''}
    ${ads.lb(ctx)}
    ${near.length ? `${wHead(l.length ? 'Nearby' : 'Latest from nearby villages')}<div class="grid3 cards-soft">${near.slice(0, 3).map(a => card(a)).join('')}</div>` : ''}
  </div><aside class="rail">${ads.mrec(ctx)}${contributeBox('Something happening in ' + esc(v) + '?', 'Send us your news, photos and events. We read everything.', 'News from ' + v)}</aside></section>
  ${vifSchedule.some(e => e.village === v && e.articles.length && e.month < TODAY_S.slice(0, 7)) ? `<section class="w-sec">${wHead('Village in focus archive')}${vifArchive(vifNow().past, v)}</section>` : ''}
  ${ev.length ? `<section class="w-sec">${wHead("What's on in " + esc(v), '#whats-on')}<div class="ev-list">${ev.map(e => eventCard(e, true)).join('')}</div></section>` : ''}
  ${biz.length ? `<section class="w-sec">${wHead('Local businesses', '#discover-local')}<div class="partners">${biz.map(p => `<a class="pcard" href="#discover-local"><span class="mono">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span></div></a>`).join('')}</div></section>` : ''}
  ${(gl => gl.length ? `<section class="w-sec">${wHead('Community groups', '#community-groups')}<div class="partners">${gl.map(x => `<a class="pcard" href="#community-groups"><span class="mono">${mono(x.name).toUpperCase()}</span><div><b>${esc(x.name)}</b><span>${esc(catOf(x)?.name || '')}</span></div></a>`).join('')}</div></section>` : '')(groups.filter(x => x.village === v))}
  <section class="w-sec"><div class="list-biz"><span><b>Run a business in ${esc(v)}?</b> Make sure local people can find you. Adding your business to Discover local is free.</span><span class="list-biz-btns"><a class="btn-lime" href="${bizForm('village-page', v)}" rel="noopener">Add your business for free</a></span></div></section>
  ${ads.lb2(ctx)}
  <p class="pg-note">Village pages show what we&rsquo;ve published about ${esc(v)}. Adverts here are chosen by page, not by tracking where readers are.</p></div>`;
}

/* ---------- Local life hub ---------- */
function localLifeView() {
  const live = liveThemes().filter(t => !t.group), planned = themes.filter(t => !live.includes(t) && !t.group);
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Local life</p><h1>Local life</h1><p>Good news, heritage and the people and places that make the Meon Valley special.</p></div>
    ${photo('street', 'Neighbours sharing a laugh outside a greengrocer on a market town high street')}</header>
  ${campStrip('local-life')}<section class="w-sec"><div class="theme-cards"><a class="theme-card" href="#photography"><img src="${P('lens')}" alt="" loading="lazy"><div><h2>Photography</h2><p>Through your lens, open all year, and the annual calendar photography competition.</p><small>${lens.gallery.length} recent photographs</small></div></a>${live.map(t => { const a = inTheme(t.id); return `<a class="theme-card ${t.tone || ''}" href="#t-${t.id}">${t.img ? `<img src="${P(t.img)}"${FB[t.img] ? ` data-fb="${P(FB[t.img])}"` : ''} alt="" loading="lazy">` : ''}<div><h2>${esc(t.name)}</h2><p>${t.intro}</p><small>${a.length} ${a.length === 1 ? 'story' : 'stories'}</small></div></a>`; }).join('')}</div>
  <p class="pg-note dev-only">Pictures are illustrative images, generated with AI for this prototype.</p></section>
  ${preview() ? `<section class="w-sec dev-only">${wHead('In development')}<div class="planned"><p>We&rsquo;re developing more regular features for Local life. They aren&rsquo;t running yet, and each will appear here once it has its first stories.</p><ul class="dev-list">${planned.map(t => `<li><b>${esc(t.name)}</b><span>${t.intro}</span></li>`).join('')}</ul>${cfOpen('Suggest a story or idea', 'news', { types: ['news', 'tip'], topic: 'Local life idea' }, 'btn-line sm')}</div></section>` : ''}</div>`;
}

/* ---------- Reusable thematic landing page ----------
   One template for every Local life theme and community initiative:
   introduction, image, automatically populated stories, partner recognition or advertising (optional, kept to the side),
   calls to action, Tally contribution form (when available) and newsletter sign-up. */
function themeView(id) {
  if (id === 'lens') return lensView();
  if (id === 'calendar') return competitionView();
  const t = themeOf(id); if (!t) return localLifeView();
  const l = [...inTheme(id)].sort((x, y) => !!y.photo - !!x.photo), live = t.status === 'live' && l.length;
  const ads = S('LL-' + id.toUpperCase()), ctx = { theme: id };
  if (!live && !preview()) { location.replace('#local-life'); return ''; }
  return `<div class="wrap theme ${t.tone || ''}">${!live ? `<p class="preview-note"><b>Preview of an unlaunched section.</b> Readers see an &ldquo;in development&rdquo; notice here until the first stories are published. Shown to demonstrate the template and its commercial positions.</p>` : ''}
  <header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#local-life">Local life</a> &rsaquo; ${esc(t.name)}</p><h1>${esc(t.name)}</h1><p>${t.intro}</p></div>
    ${t.img ? photo(t.img, t.alt || '') : ''}</header>
  ${ads.partner(ctx)}
  ${live ? sectionBody(l, ads, ctx, t.cta ? contributeBox(t.cta[0], t.cta[1], t.name) : '')
    : `<section class="two-col w-sec"><div><div class="planned"><p>The first stories will appear here, filled automatically from articles tagged ${esc(t.name)}.</p></div>${ads.lb(ctx)}</div><aside class="rail">${ads.mrec(ctx)}</aside></section>`}
  ${t.form || !live ? `<section class="w-sec">${wHead('Share yours')}${tallySlot(t)}</section>` : ''}
  <section class="w-sec">${nlInline('t')}</section></div>`;
}


/* ---------- Annual programme: Village in focus, photography and seasonal campaigns ---------- */
const MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthName = m => `${MONTHS_L[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const fmtD = (d, tbc = '') => d ? `${+d.slice(8, 10)} ${MONTHS_L[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : tbc;
const daysTo = d => Math.round((new Date(d + 'T12:00') - new Date(TODAY_S + 'T12:00')) / 864e5);
const propTag = (t = 'Proposed, not yet confirmed') => `<span class="tag-prop dev-only">${t}</span>`;

/* Village in focus */
const vifNow = () => { const m = TODAY_S.slice(0, 7), i = vifSchedule.findIndex(x => x.month === m); return { cur: vifSchedule[i], next: vifSchedule[i + 1], later: vifSchedule.slice(i + 2), past: vifSchedule.filter(x => x.month < m) }; };
const vifState = e => e.status === 'proposed' ? propTag() : '';
const vifInvite = (e, full = true) => `<div class="vif-card next"><p class="vif-when">Next month &middot; ${monthName(e.month)} ${vifState(e)}</p><h3><a href="${vLink(e.village)}">${esc(e.village)} in focus</a></h3>
  <p>Live, work or volunteer in ${esc(e.village)}? Help shape the feature: tell us about the people, groups, places and stories we shouldn&rsquo;t miss.</p>
  <p class="pg-btns">${cfOpen('Contribute to the feature', 'news', { types: ['news', 'photo', 'tip', 'event'], topic: `Village in focus: ${e.village}, ${monthName(e.month)}` }, 'btn-dark sm')}</p>
  ${full ? `<ul class="vif-more"><li><a href="${bizForm('village-in-focus', e.village)}" rel="noopener">Run a business in ${esc(e.village)}? List it free</a></li><li><a href="#advertise-with-us">Support the ${esc(e.village)} feature as a partner</a></li></ul>` : ''}</div>`;
const vifCur = e => `<div class="vif-card"><p class="vif-when">This month &middot; ${monthName(e.month)} ${vifState(e)}</p><h3><a href="${vLink(e.village)}">${esc(e.village)} in focus</a></h3>
  <p>${e.articles.length ? `${e.articles.length} stories from ${esc(e.village)} this month.` : `Stories, people and places from ${esc(e.village)} will appear here and on the village page as the feature is published.`}</p><a class="btn-line sm" href="${vLink(e.village)}">Go to ${esc(e.village)}</a></div>`;
const vifArchive = (list, v) => { const l = list.filter(e => e.articles.length && (!v || e.village === v)); return l.length ? `<ul class="vif-arch">${l.map(e => `<li><b>${esc(e.village)}, ${monthName(e.month)}</b>${e.articles.map(id => articles.find(a => a.id === id)).filter(Boolean).map(a => `<a href="${link(a)}">${esc(a.title)}</a>`).join('')}</li>`).join('')}</ul>` : `<p class="muted">Past features will be kept here and on each village&rsquo;s own page, so they stay part of the village archive.</p>`; };
const vifBlock = () => { const { cur, next } = vifNow(); if (!cur && !next) return ''; return `<div class="vif-pair">${cur ? vifCur(cur) : ''}${next ? vifInvite(next, false) : ''}</div>`; };
function vifView() {
  const { cur, next, later, past } = vifNow(), ctx = cur ? { village: cur.village } : {};
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#villages">Our villages</a> &rsaquo; Village in focus</p><h1>Village in focus</h1><p>${initiatives[0].intro} A new village each month, chosen with the community.</p></div>${photo('village', 'Neighbours chatting over a garden gate in a flint-cottage village lane')}</header>
  ${partnerBox('VIF-PARTNER', ctx)}
  <section class="w-sec"><div class="vif-pair">${cur ? vifCur(cur) : ''}${next ? vifInvite(next) : ''}</div><p class="pg-note dev-only">Featured villages and months are a proposed schedule and may change.</p></section>
  ${later.length && preview() ? `<section class="w-sec dev-only">${wHead('Coming up')}<ul class="vif-list">${later.map(e => `<li><span>${monthName(e.month)}</span><a href="${vLink(e.village)}">${esc(e.village)}</a>${vifState(e)}</li>`).join('')}</ul></section>` : ''}
  <section class="w-sec">${wHead('Previous features')}${vifArchive(past)}</section>
  <section class="w-sec">${wHead('How it works')}<div class="pg-items vif-how"><div><h3>Announced a month ahead</h3><p>Each month we name the next village, so residents, groups and businesses can get involved early.</p></div><div><h3>Written with the village</h3><p>Send us stories, photographs, events and people to meet. Everything is checked and edited by our journalists.</p></div><div><h3>Kept for good</h3><p>Every feature stays on the village&rsquo;s page as part of its permanent archive.</p></div></div></section></div>`;
}

/* Photography: two separate activities */
const PHOTO_CREDIT = 'Reader&rsquo;s name';
const lensFig = (g, cls = '') => `<figure class="lens-fig ${cls}"><img src="${P(g.img)}"${FB[g.img] ? ` data-fb="${P(FB[g.img])}"` : ''} alt="${esc(g.caption)}" loading="lazy"><figcaption><b>${esc(g.caption)}</b><span>${esc(g.place)}<span class="dev-only"> &middot; Photo: ${PHOTO_CREDIT}</span></span></figcaption></figure>`;
const lensSample = '<p class="pg-note dev-only">Sample gallery: illustrative AI images standing in for readers&rsquo; photographs. Real entries will show the photographer&rsquo;s name.</p>';
const compPromo = () => `<div class="give cross"><p class="kicker">Separate annual competition</p><h3>${esc(competition.name)}</h3><p>Once a year we choose twelve photographs for the printed Meon Valley calendar. It has its own entry form, rules and permissions. Photographs shared through Through your lens aren&rsquo;t entered automatically.</p><a class="btn-line sm" href="#t-calendar">About the competition</a></div>`;
const lensPromo = () => `<div class="give cross"><p class="kicker">Open all year</p><h3>Through your lens</h3><p>Share any photograph of the valley, any time. No competition, no deadlines and no forms to sign.</p><a class="btn-line sm" href="#t-lens">Share your photographs</a></div>`;
function photographyView() {
  const c = competition;
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#local-life">Local life</a> &rsaquo; Photography</p><h1>Photography</h1><p>The Meon Valley through readers&rsquo; eyes. Share photographs with us all year round, and look out for our annual calendar competition.</p></div>${photo('lens', 'A woman photographing misty downland at sunrise while her son points at the view')}</header>
  <section class="w-sec"><div class="photo-routes">
    <a class="photo-route" href="#t-lens"><span class="stp on">Open all year</span><h2>Through your lens</h2><p>Share your photographs of the valley whenever you like. We publish the best with your name, and choose a photograph of the month.</p><ul><li>No competition or deadline</li><li>Published online with your credit</li></ul><span class="btn-dark sm">Share your photographs</span></a>
    <a class="photo-route" href="#t-calendar">${c.dates.opens ? `<span class="stp">Opens ${fmtD(c.dates.opens)}</span>` : ''}<h2>Calendar photography competition</h2><p>A time-bound annual competition to choose twelve photographs for the ${c.calendarYear} printed Meon Valley calendar, in two age categories.</p><ul><li>Opening and closing dates</li><li>Separate entry form and calendar permissions</li></ul><span class="btn-line sm">About the competition</span></a>
  </div><p class="pg-note">The two are separate. Photographs sent to Through your lens are never entered into the competition.</p></section>
  <section class="w-sec">${wHead('Recently shared', '#t-lens')}<div class="lens-grid">${lens.gallery.slice(0, 3).map(g => lensFig(g)).join('')}</div>${lensSample}</section></div>`;
}
function lensView() {
  const t = themeOf('lens'), ads = S('LL-LENS'), ctx = { theme: 'lens' }, m = lens.ofTheMonth;
  return `<div class="wrap theme"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#local-life">Local life</a> &rsaquo; <a href="#photography">Photography</a> &rsaquo; Through your lens</p><h1>Through your lens</h1><p>${t.intro} Send us the valley as you see it, and we&rsquo;ll share the best with readers.</p>
    <p class="pg-btns"><a class="btn-dark" href="#lens-submit" data-jump="lens-submit">Share your photographs</a></p></div>${photo('lens', t.alt)}</header>
  ${ads.partner(ctx)}
  <section class="w-sec">${wHead('Photograph of the month')}<div class="potm">${lensFig(m, 'big')}<div><p class="kicker">${m.month}</p><h3>${esc(m.caption)}</h3><p>Chosen by our editors from the photographs readers shared this month. ${esc(m.place)}.</p><p class="muted dev-only">Photo: ${PHOTO_CREDIT}</p></div></div></section>
  <section class="two-col w-sec"><div>${wHead('Recently shared')}<div class="lens-grid">${lens.gallery.map(g => lensFig(g)).join('')}</div>${lensSample}${ads.lb(ctx)}</div>
    <aside class="rail">${ads.mrec(ctx)}<div class="give"><h3>How it works</h3><ul class="pg-ticks sm"><li>Any photograph of the Meon Valley, any time of year.</li><li>No competition, deadline or entry rules.</li><li>We check every photograph before it appears.</li><li>If we publish it, we credit you by name.</li></ul></div></aside></section>
  <section class="w-sec" id="lens-submit">${wHead('Share your photographs')}
    <div class="tally-note dev-only"><b>Photograph submission form</b> <span>The Tally photograph form will sit here once it is built. The form below shows how it will work.</span></div>
    <div class="cf-panel">${contribForm('photo', { types: ['photo'], topic: 'Through your lens' })}</div>
    <p class="pg-note">By sharing a photograph you agree we may publish it on our website, newsletter and social media with your credit. It isn&rsquo;t entered into the calendar competition, and we won&rsquo;t print it in the calendar.</p></section>
  <section class="w-sec">${compPromo()}</section>
  ${ads.lb2(ctx)}<section class="w-sec">${nlInline('lens')}</section></div>`;
}
function competitionView() {
  const c = competition, t = themeOf('calendar'), ads = S('LL-CALENDAR'), ctx = { theme: 'calendar' }, d = c.dates;
  const open = d.opens && d.closes && d.opens <= TODAY_S && TODAY_S <= d.closes;
  const dates = [['Entries open', d.opens], ['Entries close', d.closes], ['Shortlist announced', d.shortlist], ['Winners announced', d.winners], [`${c.calendarYear} calendar available`, d.calendarOnSale]];
  return `<div class="wrap theme"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#local-life">Local life</a> &rsaquo; <a href="#photography">Photography</a> &rsaquo; Calendar competition</p><h1>${esc(c.name)}</h1><p>${t.intro} Twelve winning photographs, six from each age category, become the ${c.calendarYear} Meon Valley calendar.</p>
    <p class="pg-btns">${open ? `<a class="btn-dark" href="#comp-enter" data-jump="comp-enter">Enter the competition</a>` : `<span class="stp">Entries not open yet</span><a class="btn-line sm" href="#newsletter">Hear when it opens</a>`}</p></div>${photo(t.img, t.alt)}</header>
  ${ads.partner(ctx)}
  <section class="two-col w-sec"><div>
    ${dates.some(([, v]) => v) ? `${wHead('Key dates')}<div class="adm-table"><table><tbody>${dates.filter(([, v]) => v).map(([n, v]) => `<tr><th>${n}</th><td>${fmtD(v)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${wHead('Two categories')}<div class="cat-pair">${c.categories.map(k => `<div class="give"><h3>${esc(k.name)}</h3><p>${k.winners} winning photographs.${k.note ? ' ' + esc(k.note) : ''}</p>${partnerBox(`LL-CALENDAR-${k.id.toUpperCase()}-PARTNER`, ctx)}</div>`).join('')}</div>
    ${ads.lb(ctx)}
    ${c.status === 'proposed' && !preview() ? '' : `<div>${wHead('Rules')}<p class="muted dev-only">Draft rules, to be confirmed before the competition opens.</p><ul class="pg-ticks"><li>Photographs must be taken in the Meon Valley and be the entrant&rsquo;s own work.</li><li>Up to an agreed number of entries per person, sent through the competition entry form only.</li><li>Landscape format, at a resolution suitable for print (to be specified).</li><li>Enter the category for your age on the closing date.</li><li>Entrants under 16 need permission from a parent or guardian, who completes part of the entry form.</li><li>No heavy editing or composites. Recognisable people need to have agreed to be photographed.</li><li>Photographs shared through Through your lens are not entries. Enter them through this competition separately if you&rsquo;d like them considered.</li></ul></div>`}
    ${wHead('Judging')}<p>A shortlist will be chosen by the Meon Valley Times editorial team and published here. A judging panel then picks six winners in each category, considering the valley, composition, the season and how the twelve months work together. Judges&rsquo; decisions are final.</p>
    ${wHead('Prizes')}<p>${c.prizes ? esc(c.prizes) + ' ' : ''}Every winner&rsquo;s photograph appears in the printed calendar with their name.</p>${partnerBox('LL-CALENDAR-PRIZE-PARTNER', ctx)}
  </div><aside class="rail">${ads.mrec(ctx)}${lensPromo()}</aside></section>
  ${open || preview() ? `<section class="w-sec" id="comp-enter">${wHead('Enter the competition')}
    <div class="tally-note big dev-only"><b>Competition entry form placeholder</b><span>The dedicated competition entry form (Tally) will appear here when entries open. It is separate from the Through your lens form and will ask for:</span>
    <ul class="pg-ticks sm"><li>Name, email and village</li><li>Category: under 16, or 16 and over</li><li>For under-16s: the parent or guardian&rsquo;s name, email and permission</li><li>The photograph, where and when it was taken, and a title</li><li>Calendar reproduction permission (below)</li></ul></div></section>` : ''}
  <section class="w-sec">${wHead('Calendar reproduction permission')}<p>Competition entries need a separate permission from ordinary reader photographs. Entrants (or a parent or guardian for under-16s) will be asked to agree that, if their photograph is shortlisted or wins, the Meon Valley Times may:</p><ul class="pg-ticks"><li>print it in the ${c.calendarYear} Meon Valley calendar, which will be sold;</li><li>use it to publicise the competition and the calendar, with credit;</li><li>publish the shortlist and winners online.</li></ul><p class="muted">The entrant keeps copyright.<span class="dev-only"> Wording to be confirmed.</span></p></section>
  <section class="w-sec">${wHead('Shortlist and winners')}${c.winners.length || c.shortlist.length ? '' : `<p>The shortlist and the twelve winning photographs will be announced here${d.shortlist ? ' from ' + fmtD(d.shortlist) : ''}.</p>`}</section>
  <section class="w-sec">${wHead(`The ${c.calendarYear} calendar`)}${c.calendar.available ? '' : '<p>Details of where to buy the calendar, and its price, will appear here once it is available.</p>'}</section>
  ${ads.lb2(ctx)}<section class="w-sec">${nlInline('comp')}</section></div>`;
}

/* Seasonal campaigns: time-bound, hosted inside existing sections */
const campState = c => TODAY_S < c.start ? (daysTo(c.start) <= 14 ? 'soon' : 'future') : TODAY_S <= c.end ? 'active' : 'ended';
const campPublic = c => c.launched && campState(c) !== 'future' && (campState(c) !== 'ended' || c.archive);
const campDates = c => `${fmtD(c.start).replace(/ \d{4}$/, c.start.slice(0, 4) === c.end.slice(0, 4) ? '' : ' ' + c.start.slice(0, 4))} to ${fmtD(c.end)}`;
const campLabel = c => ({ active: 'On now', soon: 'Coming up', ended: 'Ended', future: 'Planned' })[campState(c)];
const campCard = c => `<a class="camp-card ${campState(c)}" href="#c-${c.id}"><span class="stp${campState(c) === 'active' ? ' on' : ''}">${campLabel(c)}</span><h3>${esc(c.name)}</h3><p>${c.intro}</p><small>${campDates(c)}</small></a>`;
const campLive = () => campaigns.filter(c => campPublic(c) && campState(c) !== 'ended').sort((a, b) => a.start.localeCompare(b.start));
const campStrip = host => { const l = campLive().filter(c => !host || c.host === host); return l.length ? `<section class="camp-strip" aria-label="Seasonal"><p class="kicker">This season</p><div class="camp-cards">${l.map(campCard).join('')}</div></section>` : ''; };
function campaignView(id) {
  const c = campaigns.find(x => x.id === id); if (!c) return localLifeView();
  if (!campPublic(c) && !preview()) { location.replace('#' + c.host); return ''; }
  const st = campState(c), k = `CAMP-${c.id.toUpperCase()}`, ctx = {}, ads = c.ads ? { partner: () => partnerBox(k + '-PARTNER'), lb: () => slot(k + '-LB'), mrec: () => slot(k + '-MREC') } : { partner: () => '', lb: () => '', mrec: () => '' };
  const host = c.host.startsWith('g-') ? guides.find(g => g.id === c.host.slice(2))?.name : c.host.startsWith('t-') ? themeOf(c.host.slice(2))?.name : c.host.startsWith('s-') ? sections.find(s => s.id === c.host.slice(2))?.name : ({ 'whats-on': "What's on", 'local-life': 'Local life' })[c.host];
  const ev = c.events === 'seasonal' ? evSorted().filter(e => e.seasonal && e.when >= TODAY_S) : c.events ? evSorted().filter(e => (e.tags || []).includes(c.events)) : [];
  const biz = c.guide ? partners.filter(p => guideOf(p) === guides.find(g => g.id === c.guide)) : [];
  return `<div class="wrap">${!campPublic(c) ? `<p class="preview-note"><b>Preview of a campaign that isn&rsquo;t launched.</b> Readers don&rsquo;t see this page. Dates are indicative.</p>` : ''}
  <header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#${c.host}">${esc(host || '')}</a> &rsaquo; ${esc(c.name)}</p><span class="stp${st === 'active' ? ' on' : ''}">${campLabel(c)}</span><h1>${esc(c.name)}</h1><p>${c.intro}</p><p class="muted">${campDates(c)}</p>
    ${st === 'ended' ? `<p class="camp-ended">This campaign has ended. The stories and listings below are kept for reference.</p>` : `<p class="pg-btns"><a class="btn-dark sm" href="${c.cta[1]}"${c.cta[1] === '#wo-submit' ? '' : ''}>${c.cta[0]}</a></p>`}</header>
  ${ads.partner()}
  <section class="two-col w-sec"><div>
    ${ev.length ? `${wHead('Events', '#whats-on')}<div class="ev-list">${ev.map(e => eventCard(e, true)).join('')}</div>` : ''}
    ${biz.length ? `${wHead('Local places', '#' + c.host)}${dirCards(biz)}` : ''}
    ${!ev.length && !biz.length ? '<div class="planned dev-only"><p>Related events, listings and stories appear here automatically while the campaign runs.</p></div>' : ''}
    ${ads.lb()}
  </div><aside class="rail">${ads.mrec()}${st === 'ended' ? '' : contributeBox('Part of ' + esc(c.name) + '?', 'Tell us about your event, offer or story and we&rsquo;ll consider it for the campaign.', c.name, 'Send it to us', 'event')}</aside></section></div>`;
}

/* ---------- Commercial inventory (for Andrea and the partnership visualiser) ---------- */
function inventoryView(sec = 'home') {
  const F = ADS.formats, secs = [['home', 'Homepage'], ['article', 'Articles'], ['news', 'News sections'], ['villages', 'Our villages'], ['local-life', 'Local life'], ['whats-on', "What's on"], ['discover-local', 'Discover local'], ['moments', 'Meon Moments'], ['campaigns', 'Seasonal campaigns']];
  const bookedOn = id => ADS.bookings.filter(b => b.placements.includes(id));
  const live = b => b.active && b.start <= TODAY_S && TODAY_S <= b.end;
  const rows = ADS.placements.filter(p => p.section === sec);
  const status = p => { const bs = bookedOn(p.id).filter(live); return bs.length ? `<span class="st on">Booked</span> ${bs.map(b => esc(b.advertiser)).join(', ')}` : p.house ? `<span class="st house">House promotion</span> ${p.house}` : '<span class="st">Available</span>'; };
  const view = p => '#' + p.route; // set for every placement in ads.js
  const tree = [
    ['Home', '#home', 'live', ['Latest news', 'News in brief', 'Most read', 'In the Spotlight', 'Local life highlights', 'Village discovery', 'Meon Moments', 'Upcoming events', 'Discover local', 'Newsletter registration', 'Reader contribution invitations']],
    ['News', '#news', 'live', sections.filter(s => !s.hidden).map(s => s.name)],
    ['Our villages', '#villages', 'live', [...villages, 'Village in focus (in development)']],
    ['Local life', '#local-life', 'live', themes.map(t => t.name + (liveThemes().includes(t) ? '' : ' (in development)'))],
    ['Meon Moments', '#moments', 'live', [...MVT.moments.categories.map(c => plain(c.name)), 'Share your moment (moderated)', 'Founding supporter']],
    ["What's on", '#whats-on', 'live', ['Events calendar', 'Upcoming events', 'Seasonal events', 'Submit an event', 'Featured events']],
    ['Discover local', '#discover-local', 'live', ['Local business directory', 'Community groups directory', ...guides.map(g => g.name + (guideLive(g) ? '' : ' (in development)')), 'A guide to community groups', 'Free business registration', 'Free community group listings', 'Enhanced business profiles']],
  ];
  return `<div class="wrap inv-page"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#advertise-with-us">Advertise with us</a> &rsaquo; Advertising inventory</p><h1>Advertising and partnership inventory</h1>
    <p>Every commercial position on the website, with its unique reference. Prototype only: advertisers shown are fictional samples. Configure everything in <code>assets/js/ads.js</code>; the <a href="placements.html">placement visualiser</a> (internal) shows each one on desktop and mobile side by side, and <a href="visualiser.html">See your business on our website</a> is the simple version for prospective advertisers, and the <a href="assets/data/placements.csv" download="mvt-placements.csv">downloadable inventory (CSV)</a> and <a href="assets/data/placements.json"><code>placements.json</code></a> are written from the same file by <code>node tools/export-placements.js</code>.</p>
    <p class="pg-btns"><button class="btn-dark sm" data-preview-toggle>${preview() ? 'Hide' : 'Show'} positions on the site</button><a class="btn-line sm" href="placements.html">Placement visualiser (internal)</a><a class="btn-line sm" href="#advertise-with-us">Advertise with us</a></p></header>
  <section class="w-sec">${wHead('Formats')}<div class="adm-table"><table><thead><tr><th>Format</th><th>Desktop</th><th>Mobile</th><th>Notes</th></tr></thead><tbody>${Object.entries(F).map(([k, f]) => `<tr><td><b>${esc(f.name)}</b><br><code>${k}</code></td><td>${f.desktop ? f.desktop.join(' × ') : '&ndash;'}</td><td>${f.mobile ? f.mobile.join(' × ') : '&ndash;'}</td><td>${f.note || (k === 'mrec' ? 'Same artwork on mobile.' : f.desktop ? 'Separate mobile artwork, not a shrunk desktop banner.' : 'Mobile only.')}</td></tr>`).join('')}</tbody></table></div>
    <p class="pg-note">No pop-ups, interstitials, autoplay video or adverts over text or navigation. Space is reserved at the right size so pages don&rsquo;t jump; unsold positions collapse or show a house promotion.</p></section>
  <section class="w-sec">${wHead('Placements')}<div class="ev-filters">${secs.map(([k, n]) => `<button class="chip" data-invsec="${k}" aria-pressed="${k === sec}">${n} <small>${ADS.placements.filter(p => p.section === k).length}</small></button>`).join('')}</div>
    <div class="adm-table"><table><thead><tr><th>Reference</th><th>Placement</th><th>Position</th><th>Format</th><th>Type</th><th>Status today</th><th></th></tr></thead><tbody>${rows.map(p => `<tr><td><code>${p.id}</code></td><td>${esc(p.name)}${p.village ? `<br><small>Village: ${esc(p.village)}</small>` : ''}${p.category ? `<br><small>Category: ${esc(p.category)}</small>` : ''}</td><td>${esc(p.position)}</td><td>${esc(F[p.format].name)}<br><small>${dims(F[p.format])}</small></td><td>${p.type}</td><td>${status(p)}</td><td><a class="more" href="${view(p)}">View</a> <a class="more" href="visualiser.html#${p.id}">Desktop and mobile</a></td></tr>`).join('')}</tbody></table></div></section>
  <section class="w-sec">${wHead('Sample bookings')}<div class="adm-table"><table><thead><tr><th>Booking</th><th>Advertiser or partner</th><th>Label</th><th>Placements</th><th>Dates</th><th>Priority</th><th>Status</th></tr></thead><tbody>${ADS.bookings.map(b => `<tr><td><code>${b.id}</code></td><td>${esc(b.advertiser)}<br><small>Fictional sample</small></td><td>${esc(b.label)}</td><td>${b.placements.map(x => `<code>${x}</code>`).join(' ')}${b.categories ? `<br><small>Categories: ${b.categories.join(', ')}</small>` : ''}</td><td>${b.start} to ${b.end}</td><td>${b.priority}</td><td>${live(b) ? 'Running' : b.active ? 'Outside dates' : 'Inactive'}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="w-sec">${wHead('Site architecture')}<div class="arch">${tree.map(([n, h, st, kids]) => `<div class="arch-col"><h3><a href="${h}">${n}</a></h3><ul>${kids.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>`).join('')}</div>
    <p class="pg-note">Sections marked &ldquo;in development&rdquo; exist in the structure and have their own placements, but readers don&rsquo;t see them until they have content. Turn on &ldquo;Show positions on the site&rdquo; to preview them.</p></section>
  <section class="w-sec" id="inv-programme">${wHead('Annual programme')}
    <p class="pg-note">Seasonal campaigns are hosted inside existing sections, never in the navigation. Only launched campaigns reach readers; after their end date, archived campaigns stay readable with no call to action. Dates are indicative until agreed.</p>
    <div class="adm-table"><table><thead><tr><th>Campaign</th><th>Hosted in</th><th>Indicative dates</th><th>Launched</th><th>Today</th><th>Positions</th></tr></thead><tbody>${[...campaigns].sort((a, b) => a.start.localeCompare(b.start)).map(c => `<tr><td><a href="#c-${c.id}"><b>${esc(c.name)}</b></a></td><td><a href="#${c.host}">#${c.host}</a></td><td>${campDates(c)}</td><td>${c.launched ? 'Yes' : 'No'}</td><td>${campLabel(c)}</td><td>${c.ads ? `<code>CAMP-${c.id.toUpperCase()}-*</code>` : 'None (no advertising)'}</td></tr>`).join('')}</tbody></table></div>
    <h3 class="inv-sub">Village in focus schedule</h3><div class="adm-table"><table><thead><tr><th>Month</th><th>Village</th><th>Status</th></tr></thead><tbody>${vifSchedule.map(e => `<tr><td>${monthName(e.month)}</td><td><a href="${vLink(e.village)}">${esc(e.village)}</a></td><td>${e.status}</td></tr>`).join('')}</tbody></table></div>
    <h3 class="inv-sub">Calendar photography competition</h3><p>${esc(competition.name)} for the ${competition.calendarYear} calendar: ${competition.status}. Opens ${fmtD(competition.dates.opens).toLowerCase()}, closes ${fmtD(competition.dates.closes).toLowerCase()}. Partner positions <code>LL-CALENDAR-PARTNER</code>, <code>LL-CALENDAR-U16-PARTNER</code>, <code>LL-CALENDAR-16PLUS-PARTNER</code>, <code>LL-CALENDAR-PRIZE-PARTNER</code>.</p></section>
  <section class="w-sec">${wHead('Not built yet')}<ul class="pg-ticks"><li>Impression and click reporting (each slot carries <code>data-placement</code> and <code>data-booking</code> for it).</li><li>Booking, scheduling and payment. Dates and priorities are read from the configuration file.</li><li>Uploading artwork. Sample adverts are composed from a photo and text; finished artwork files can be set per booking (<code>desktopArt</code>, <code>mobileArt</code>).</li><li>Geographical targeting is by page only. Nothing tracks where readers are.</li></ul></section></div>`;
}

/* ---------- Support MVT (readers only; kept apart from business partnerships) ---------- */
function supportView() {
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; Support MVT</p><h1>Support independent local news</h1><p>The Meon Valley Times is free to read. If you value it, there are lots of ways to help, and not all of them cost anything.</p></div>
    ${photo('support', 'A neighbour sharing a cup of tea with an older resident at her kitchen table')}</header>
  <section class="w-sec support-grid">
    <div class="sup-card main"><h2>Make a voluntary contribution</h2><p>A few pounds a month from readers helps us keep reporting from parish meetings, courts and community events across the valley.</p>
      <div class="amounts" role="radiogroup" aria-label="Monthly amount"><button aria-pressed="false">&pound;3</button><button aria-pressed="true">&pound;5</button><button aria-pressed="false">&pound;10</button></div>
      <p class="pg-btns"><a class="btn-dark" href="#support">Contribute monthly</a><a class="btn-line" href="#support">Give once</a></p><small class="muted"><span class="dev-only">Prototype: no payment is taken. </span>Reader contributions are voluntary and separate from advertising and business partnerships.</small></div>
    <div class="sup-card"><h2>Share your stories</h2><p>Tips, photographs and community news are the lifeblood of a local paper.</p>${cfOpen('Send us your story', 'news', { types: ['tip', 'news', 'letter', 'event', 'photo'], topic: 'Support page' }, 'btn-line sm')}</div>
    <div class="sup-card"><h2>Recommend us</h2><p>Tell a neighbour, share a story you enjoyed, or forward the newsletter to a friend.</p><button class="btn-line sm" data-share>Copy a link to share</button></div>
    <div class="sup-card"><h2>Volunteer</h2><p>Help with events, distribution, photography or community reporting. Tell us what you&rsquo;d like to do.</p>${cfOpen('Offer to help', 'news', { types: ['news'], topic: 'Volunteering' }, 'btn-line sm')}</div>
  </section>
  <p class="pg-note">Businesses interested in advertising or partnerships: please see <a href="#advertise-with-us">Advertise with us</a>.</p></div>`;
}

function contactView() {
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; Contact</p><h1>Contact us</h1><p>We&rsquo;d love to hear from you.</p></header>
  <section class="w-sec contact-grid">
    <div class="sup-card"><h2>News and stories</h2><p>Tips, community news, photographs and events.</p><a href="mailto:${contacts.news}">${contacts.news}</a></div>
    <div class="sup-card"><h2>The editor</h2><p>Letters, corrections and editorial matters.</p><a href="mailto:${contacts.editor}">${contacts.editor}</a></div>
    <div class="sup-card"><h2>Advertising and partnerships</h2><p>Andrea Wilcox, commercial partnerships.</p><a href="mailto:${contacts.commercial}">${contacts.commercial}</a><a class="more" href="#advertise-with-us">Advertise with us &rsaquo;</a></div>
    <div class="sup-card"><h2>Search the site</h2><p>Stories, villages and events.</p><button class="btn-line sm" data-open-search>Search</button></div>
  </section>
  <p class="pg-note"><a href="${contacts.guidelines}" rel="noopener">Editorial guidelines</a> &middot; <a href="#about">About us</a></p></div>`;
}

/* ---------- Discover local: helping local businesses thrive ---------- */
const guideOf = p => guides.find(g => g.cats.includes(p.cat));
const guideLive = g => partners.some(p => guideOf(p) === g);
const mono = n => esc(n.split(' ').map(w => w[0]).join('').slice(0, 2));
const typeOf = p => bizTypes.find(t => t.id === p.type);
const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '');
const dirHay = p => { const t = typeOf(p), g = guideOf(p); return fold([p.name, p.line, p.tags, p.cat, p.village, p.offer, t && t.name, t && t.one, g && g.name, p.area === 'valley' ? 'meon valley' : ''].join(' ')); };
const byName = (a, b) => a.name.localeCompare(b.name, 'en-GB', { sensitivity: 'base' });
const dirCards = l => `<div class="dir">${l.map(p => `<article class="dir-card${p.featured ? ' enhanced' : ''}${p.charity ? ' charity' : ''}"${p.featured ? ' data-placement="DL-LISTING-ENHANCED"' : ''} data-name="${esc(p.name)}" data-type="${esc(p.type || '')}" data-guide="${esc(guideOf(p)?.id || '')}" data-village="${esc(p.village)}" data-area="${p.area || ''}" data-q="${esc(dirHay(p))}">${p.logo ? `<span class="mono has-logo"><img src="${esc(p.logo)}" alt="${esc(p.name)} logo"></span>` : `<span class="mono">${mono(p.name)}</span>`}<div>${typeOf(p) ? `<p class="dir-type">${esc(typeOf(p).one.charAt(0).toUpperCase() + typeOf(p).one.slice(1))}</p>` : ''}<h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><ul><li><a href="${vLink(p.village)}">${esc(p.village)}</a></li>${p.area === 'valley' ? '<li>Serves the whole Meon Valley</li>' : ''}<li>${esc(p.hours)}</li>${p.featured && p.offer ? `<li class="offer">${esc(p.offer)}</li>` : ''}</ul></div><span class="badge-local">${p.charity ? 'Charity' : p.featured ? 'Enhanced profile' : 'Free listing'}</span></article>`).join('')}</div><p class="pg-note dev-only">Sample businesses for the prototype.</p>`;
/* Directory search and filters (Guy, 10 Dec). Everything runs in the browser over the listings on the page; filters combine. */
let dirState = { q: '', type: '', vil: '', sort: 'az' };
function dirTools(g) {
  const used = new Set(partners.map(p => p.type)), groups = [...guides.filter(x => !g || x === g).map(x => [x.name, x.id]), ...(g ? [] : [['Community', '']])];
  const typeOpts = groups.map(([label, id]) => { const ts = bizTypes.filter(t => t.guide === id && used.has(t.id)); return ts.length ? `<optgroup label="${esc(label)}">${ts.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
  return `<form class="dir-tools" role="search" aria-label="Search the business directory" onsubmit="return false">
    <label class="dt-q"><span>Search</span><input type="search" id="dirQ" placeholder="Business name, service, trade or keyword" autocomplete="off"></label>
    <label><span>Business type</span><select id="dirType"><option value="">All business types</option>${typeOpts}</select></label>
    <label><span>Village or area</span><select id="dirVil"><option value="">All villages</option><option value="valley">Serving the whole Meon Valley</option><optgroup label="Villages">${villages.map(v => `<option>${esc(v)}</option>`).join('')}</optgroup></select></label>
    <label><span>Sort by</span><select id="dirSort"><option value="az">Name A to Z</option><option value="za">Name Z to A</option></select></label>
    <button type="button" class="btn-line sm" id="dirClear">Clear filters</button>
  </form>
  <p class="dir-count" id="dirCount" aria-live="polite"></p>
  <div class="dir-empty" id="dirEmpty" hidden><p><b>No businesses match your search.</b> Try a different word, choose another village or <button type="button" class="linkish" data-dirclear>clear the filters</button>.</p><p>Know a local business that should be here? <a href="${bizForm('discover-local')}" rel="noopener">Listing is free</a>.</p></div>`;
}
function dirFilter(save = true) {
  const box = $('#dirList'); if (!box) return;
  const q = $('#dirQ').value, type = $('#dirType').value, vil = $('#dirVil').value, sort = $('#dirSort').value, g = box.dataset.guide || '';
  if (save) dirState = { q, type, vil, sort };
  const words = fold(q).split(/\s+/).filter(Boolean), cards = [...box.querySelectorAll('.dir-card')];
  let n = 0;
  cards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, 'en-GB', { sensitivity: 'base' }) * (sort === 'za' ? -1 : 1)).forEach(c => {
    const d = c.dataset, ok = (!g || d.guide === g) && (!type || d.type === type) && (!vil || (vil === 'valley' ? d.area === 'valley' : d.village === vil || d.area === 'valley')) && words.every(w => d.q.includes(w));
    c.hidden = !ok; if (ok) n++; c.parentNode.appendChild(c);
  });
  const gName = g ? guides.find(x => x.id === g)?.name : '', where = vil === 'valley' ? ' serving the whole Meon Valley' : vil ? ` in or serving ${vil}` : '';
  $('#dirCount').textContent = `${n} ${n === 1 ? 'business' : 'businesses'}${gName ? ' in ' + gName : ''}${where}`;
  $('#dirEmpty').hidden = n > 0;
  $('#dirClear').disabled = !(q || type || vil || sort !== 'az' || g);
}
function dirInit() {
  if (!$('#dirList')) return;
  const ok = v => [...$('#dirType').options].some(o => o.value === v);
  $('#dirQ').value = dirState.q; $('#dirType').value = ok(dirState.type) ? dirState.type : ''; $('#dirVil').value = dirState.vil; $('#dirSort').value = dirState.sort;
  dirFilter();
}
let dirJump = false;
function dirClear() {
  dirState = { q: '', type: '', vil: '', sort: 'az' };
  if ($('#dirList')?.dataset.guide) { dirJump = true; location.hash = '#discover-local'; } else { dirInit(); $('#dirQ').focus(); }
}
document.addEventListener('input', e => { if (e.target.id === 'dirQ') dirFilter(); });
document.addEventListener('change', e => { if (['dirType', 'dirVil', 'dirSort'].includes(e.target.id)) dirFilter(); });
document.addEventListener('click', e => {
  if (e.target.closest('#dirClear,[data-dirclear]')) { dirClear(); return; }
  if (e.target.closest('#dl-guides .guide-chip:not(.guide-groups)')) dirJump = true;
});
/* Business-facing invitation, below the reader-led directory. */
const growCta = `<section class="w-sec dl-biz" aria-labelledby="dlBizH"><div class="dl-biz-in">
    <h2 id="dlBizH">Proud to be a local business?</h2>
    <p class="lede">Let us help more people discover what you do.</p>
    <p>Add your business to our directory for free or explore the many other ways you can grow your local presence and be part of something you can be proud of.</p>
    <p class="pg-btns"><a class="btn-lime" href="${bizForm('discover-local')}" rel="noopener">Add your business for free</a><a class="btn-line" href="#advertise-with-us">Explore ways to advertise with us</a></p>
  </div></section>`;
/* ---------- Community groups directory (Guy, 18 Dec) ----------
   A second tab in Discover local with its own search, categories and village filter, in the same visual style. */
const catOf = x => groupCats.find(c => c.id === x.cat);
const cat2Of = x => groupCats.find(c => c.id === x.cat2);
const WELCOME = { yes: 'New members welcome', contact: 'New members welcome: please get in touch first', no: 'Not taking new members at the moment' };
const grpHay = x => fold([x.name, x.desc, x.who, x.meets, x.tags, x.village, catOf(x)?.name, cat2Of(x)?.name, x.area === 'valley' ? 'meon valley' : ''].join(' '));
const extUrl = u => /^https?:\/\//i.test(u) ? u : 'https://' + u;
const grpLinks = x => [x.web && `<a href="${esc(extUrl(x.web))}" rel="noopener" target="_blank">Website</a>`, x.facebook && `<a href="${esc(extUrl(x.facebook))}" rel="noopener" target="_blank">Facebook</a>`, x.instagram && `<a href="${esc(extUrl(x.instagram))}" rel="noopener" target="_blank">Instagram</a>`, x.email && `<a href="mailto:${esc(x.email)}">Email</a>`, x.phone && `<a href="tel:${esc(x.phone.replace(/[^\d+]/g, ''))}">${esc(x.phone)}</a>`].filter(Boolean);
const grpCards = l => `<div class="dir">${l.map(x => { const c = catOf(x), links = grpLinks(x); return `<article class="dir-card grp-card" data-name="${esc(x.name)}" data-cat="${esc([x.cat, x.cat2].filter(Boolean).join(' '))}" data-village="${esc(x.village || '')}" data-area="${x.area || ''}" data-q="${esc(grpHay(x))}">${x.photo ? `<img class="mono grp-logo" src="${esc(x.photo)}" alt="" loading="lazy">` : `<span class="mono">${mono(x.name).toUpperCase()}</span>`}<div>${c ? `<p class="dir-type">${esc(c.name)}${cat2Of(x) ? ' &middot; ' + esc(cat2Of(x).name) : ''}</p>` : ''}<h3>${esc(x.name)}</h3>${x.desc ? `<p>${esc(x.desc)}</p>` : ''}<dl class="grp-facts">${x.who ? `<dt>Who it&rsquo;s for</dt><dd>${esc(x.who)}</dd>` : ''}${x.meets ? `<dt>When and where</dt><dd>${esc(x.meets)}</dd>` : ''}${x.cost ? `<dt>Cost</dt><dd>${esc(x.cost)}</dd>` : ''}</dl>${WELCOME[x.welcome] ? `<p class="grp-welcome${x.welcome === 'no' ? ' no' : ''}">${WELCOME[x.welcome]}</p>` : ''}<ul>${x.village ? `<li><a href="${vLink(x.village)}">${esc(x.village)}</a></li>` : ''}${x.area === 'valley' ? '<li>Across the Meon Valley</li>' : ''}</ul>${links.length ? `<p class="grp-links">${links.join('')}</p>` : ''}</div><span class="badge-local">Community group</span></article>`; }).join('')}</div><p class="pg-note dev-only">Sample community groups for the prototype. Live listings come from approved rows on the Hub&rsquo;s Community groups tab.</p>`;
let grpState = { q: '', cat: '', vil: '', sort: 'az' };
function grpTools() {
  const used = new Set(groups.flatMap(x => [x.cat, x.cat2]));
  return `<form class="dir-tools" role="search" aria-label="Search community groups" onsubmit="return false">
    <label class="dt-q"><span>Search</span><input type="search" id="grpQ" placeholder="Group name, activity or keyword" autocomplete="off"></label>
    <label><span>Type of group</span><select id="grpCat"><option value="">All types of group</option>${groupCats.filter(c => used.has(c.id)).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    <label><span>Village or area</span><select id="grpVil"><option value="">All villages</option><option value="valley">Across the whole Meon Valley</option><optgroup label="Villages">${villages.map(v => `<option>${esc(v)}</option>`).join('')}</optgroup></select></label>
    <label><span>Sort by</span><select id="grpSort"><option value="az">Name A to Z</option><option value="za">Name Z to A</option></select></label>
    <button type="button" class="btn-line sm" id="grpClear">Clear filters</button>
  </form>
  <p class="dir-count" id="grpCount" aria-live="polite"></p>
  <div class="dir-empty" id="grpEmpty" hidden><p><b>No community groups match your search.</b> Try a different word, choose another village or <button type="button" class="linkish" data-grpclear>clear the filters</button>.</p><p>Run a group that should be here? <a href="${groupForm('discover-local-empty')}" rel="noopener">Listing is free</a>.</p></div>`;
}
function grpFilter(save = true) {
  const box = $('#grpList'); if (!box) return;
  const q = $('#grpQ').value, cat = $('#grpCat').value, vil = $('#grpVil').value, sort = $('#grpSort').value;
  if (save) grpState = { q, cat, vil, sort };
  const words = fold(q).split(/\s+/).filter(Boolean), cards = [...box.querySelectorAll('.dir-card')];
  let n = 0;
  cards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, 'en-GB', { sensitivity: 'base' }) * (sort === 'za' ? -1 : 1)).forEach(c => {
    const d = c.dataset, ok = (!cat || d.cat.split(' ').includes(cat)) && (!vil || (vil === 'valley' ? d.area === 'valley' : d.village === vil || d.area === 'valley')) && words.every(w => d.q.includes(w));
    c.hidden = !ok; if (ok) n++; c.parentNode.appendChild(c);
  });
  const cName = cat ? groupCats.find(c => c.id === cat)?.name.toLowerCase() : '', where = vil === 'valley' ? ' across the whole Meon Valley' : vil ? ` in or serving ${vil}` : '';
  $('#grpCount').textContent = `${n} community ${n === 1 ? 'group' : 'groups'}${cName ? ': ' + cName : ''}${where}`;
  $('#grpEmpty').hidden = n > 0;
  $('#grpClear').disabled = !(q || cat || vil || sort !== 'az');
}
function grpInit() {
  if (!$('#grpList')) return;
  const ok = v => [...$('#grpCat').options].some(o => o.value === v);
  $('#grpQ').value = grpState.q; $('#grpCat').value = ok(grpState.cat) ? grpState.cat : ''; $('#grpVil').value = grpState.vil; $('#grpSort').value = grpState.sort;
  grpFilter();
}
document.addEventListener('input', e => { if (e.target.id === 'grpQ') grpFilter(); });
document.addEventListener('change', e => { if (['grpCat', 'grpVil', 'grpSort'].includes(e.target.id)) grpFilter(); });
document.addEventListener('click', e => {
  if (e.target.closest('#grpClear,[data-grpclear]')) { grpState = { q: '', cat: '', vil: '', sort: 'az' }; grpInit(); $('#grpQ').focus(); }
  if (e.target.closest('.dl-tabs a')) tabJump = true;
});
let tabJump = false;
const groupCta = `<section class="w-sec dl-biz" aria-labelledby="dlGrpH"><div class="dl-biz-in">
    <h2 id="dlGrpH">Run a local club or community group?</h2>
    <p class="lede">Help more people find you and get involved.</p>
    <p>Listing your group in Discover local is free. Tell us about your club, society or voluntary organisation and we&rsquo;ll add it once we&rsquo;ve checked the details.</p>
    <p class="pg-btns"><a class="btn-lime" href="${groupForm('discover-local')}" rel="noopener">Add your community group</a></p>
  </div></section>`;
/* ---------- Find your people: editorial guide to getting involved (data: MVT.findPeople) ----------
   Separate from the directory: it inspires and points to filtered directory results, stories, events and forms.
   Sections, featured stories and extra entries all come from data, so new content needs no page changes. */
function fypView() {
  const F = findPeople, live = x => !x.sample || preview();
  const item = x => `<a class="fyp-item${x.sample ? ' dev-only' : ''}" href="${esc(x.href)}">${x.sample ? '<span class="tag-dev">Prototype content</span>' : ''}<b>${esc(x.title)}</b><span>${esc(x.summary)}</span></a>`;
  const sec = s => {
    const st = (s.stories || []).map(id => articles.find(a => a.id === id)).filter(Boolean), it = F.items.filter(x => x.section === s.id && live(x));
    const btns = s.links.map(([t, h]) => `<a class="btn-line sm" href="${h}">${esc(t)}</a>`).join('')
      + (s.share ? `<a class="btn-line sm" href="${groupForm('find-your-people')}" rel="noopener">Tell us about your community group</a>${cfOpen('Share your community story', 'news', { types: ['news', 'tip', 'event'], topic: 'Community story' }, 'btn-line sm')}` : '');
    return `<section class="w-sec fyp-sec${st.length || it.length ? '' : ' solo'}" id="fyp-${s.id}"><div class="fyp-txt">${wHead(esc(s.title))}<p>${esc(s.intro)}</p><p class="pg-btns">${btns}</p></div>
      ${st.length || it.length ? `<div class="fyp-more">${st.length ? `<div class="grid2 cards-soft">${st.map(a => card(a)).join('')}</div>` : ''}${it.map(item).join('')}</div>` : ''}</section>`;
  };
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#discover-local">Discover local</a> &rsaquo; ${esc(F.name)}</p><h1>${esc(F.name)}</h1><p class="lede">${esc(F.desc)}</p><p>${esc(F.intro)}</p>
    <p class="pg-btns"><a class="btn-lime" href="#community-groups">Explore community groups</a><a class="btn-line" href="#community-groups/charity">Find a volunteering opportunity</a></p></div>
    ${photo(F.img, F.alt)}</header>
  <nav class="fyp-nav" aria-label="In this guide"><b>In this guide</b>${F.sections.map(s => `<button type="button" data-fyp="${s.id}">${esc(s.title)}</button>`).join('')}</nav>
  ${F.sections.map(sec).join('')}
  <section class="w-sec dl-biz" aria-labelledby="fypH"><div class="dl-biz-in"><h2 id="fypH">Part of a local group?</h2>
    <p class="lede">Tell us about it, and share your news.</p>
    <p>Listing your group in our community groups directory is free. We&rsquo;re also always looking for stories about the people and projects bringing the valley together.</p>
    <p class="pg-btns"><a class="btn-lime" href="${groupForm('find-your-people')}" rel="noopener">Tell us about your community group</a>${cfOpen('Share your community story', 'news', { types: ['news', 'tip', 'event'], topic: 'Community story' }, 'btn-line')}</p></div></section>
  <section class="w-sec dev-only"><div class="planned"><p><b>How this page is updated.</b> Each section, its links, its featured stories and any extra entries come from one list (MVT.findPeople in data.js), so Marie can add stories, opportunities and profiles without changing the page. Links can open the directory already filtered by type of group. Entries marked as prototype content are shown in development view only. On the rebuilt site this becomes a page and a content collection in the CMS.</p></div></section>
  <section class="w-sec">${nlInline('fyp')}</section></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-fyp]'); if (b) $('#fyp-' + b.dataset.fyp)?.scrollIntoView({ behavior: 'smooth' }); });
function directoryView(gid = '', tab = 'business') {
  const g = guides.find(x => x.id === gid), ads = S(g ? 'DL-' + g.id.toUpperCase() : 'DL-HUB'), ctx = g ? { guide: g.id } : {}, grp = tab === 'groups';
  const tabs = `<div class="dl-tabs" role="tablist" aria-label="Discover local directories"><a role="tab" href="#discover-local" aria-selected="${!grp}"${grp ? ' tabindex="-1"' : ''}>Business directory</a><a role="tab" href="#community-groups" aria-selected="${grp}"${grp ? '' : ' tabindex="-1"'}>Community groups</a></div>`;
  const body = grp
    ? `<section class="two-col w-sec" id="dl-directory" role="tabpanel" aria-label="Community groups">${tabs}<div><div class="dl-dir-head">${wHead('Community groups')}<a class="btn-lime sm" href="${groupForm('directory-header')}" rel="noopener">Add your community group</a></div>${grpTools()}<div id="grpList">${grpCards([...groups].sort(byName))}</div>${ads.lb(ctx)}</div><aside class="rail">${ads.mrec(ctx)}</aside></section>${groupCta}`
    : `<section class="two-col w-sec" id="dl-directory" role="tabpanel" aria-label="Business directory">${tabs}<div><div class="dl-dir-head">${wHead(g ? `Local business directory: ${esc(g.name)}` : 'Local business directory')}<a class="btn-lime sm" href="${bizForm('directory-header')}" rel="noopener">Add your business</a></div>${dirTools(g)}<div id="dirList" data-guide="${g ? g.id : ''}">${dirCards([...partners].sort(byName))}</div>${ads.lb(ctx)}</div><aside class="rail">${ads.mrec(ctx)}</aside></section>${growCta}`;
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; ${g ? `<a href="#discover-local">Discover local</a> &rsaquo; ${esc(g.name)}` : grp ? '<a href="#discover-local">Discover local</a> &rsaquo; Community groups' : 'Discover local'}</p><h1>Discover local</h1><p class="lede">Discover more of what&rsquo;s on your doorstep.</p>
    <div class="dl-intro"><p>From independent shops, welcoming pubs and local trades to clubs, societies and volunteer groups, there&rsquo;s so much to discover across the Meon Valley.</p>
    <p>Every time we shop locally, join a club or lend a hand, we&rsquo;re helping our communities thrive.</p>
    <p>Explore our local businesses and community groups, discover something new and meet the people who make the Meon Valley such a special place to live.</p></div></div>
    ${photo('chalk-stream', 'Staff serving Sunday lunch at a riverside village restaurant')}</header>
  ${ads.partner(ctx)}
  <section class="w-sec" id="dl-guides">${wHead('Guides')}<div class="guide-row big">${guides.map(x => { const n = partners.filter(p => guideOf(p) === x).length, on = x === g; return n ? `<a class="guide-chip" href="${on ? '#discover-local' : '#g-' + x.id}" aria-pressed="${on}"><b>${esc(x.name)}</b><span>${esc(x.desc)}</span><small>${on ? 'Showing below. Tap to see all' : `${n} listing${n === 1 ? '' : 's'}`}</small></a>` : preview() ? `<div class="guide-chip off dev-only"><b>${esc(x.name)}</b><span>${esc(x.desc)}</span><small class="tag-dev">In development</small></div>` : ''; }).join('')}<a class="guide-chip guide-groups" href="#find-your-people"><b>${esc(findPeople.name)}</b><span>${esc(findPeople.desc)}</span><small>Read the guide</small></a></div></section>
  ${body}${ads.lb2(ctx)}</div>`;
}
function guideView(id) {
  const g = guides.find(x => x.id === id); if (!g) return directoryView();
  const l = partners.filter(p => guideOf(p) === g), ads = S('DL-' + id.toUpperCase()), ctx = { guide: id };
  if (l.length) return directoryView(id);
  if (!preview()) return directoryView();
  return `<div class="wrap"><p class="preview-note"><b>Preview of an unlaunched guide.</b> Readers don&rsquo;t see this page until businesses have listed.</p>
  <header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#discover-local">Discover local</a> &rsaquo; ${esc(g.name)}</p><h1>${esc(g.name)}</h1><p>${esc(g.desc)} across the Meon Valley.</p></header>
  ${ads.partner(ctx)}
  <section class="two-col w-sec"><div><div class="planned"><p>Listings will appear here.</p></div>${ads.lb(ctx)}</div><aside class="rail">${ads.mrec(ctx)}</aside></section>
  ${growCta}${ads.lb2(ctx)}</div>`;
}

/* Shared section page body: lead story, grid, sidebar rectangle, banner after the first block and a lower banner on longer pages. */
function sectionBody(l, ads, ctx = {}, side = '') {
  return `<section class="two-col w-sec"><div><div class="theme-lead">${card(l[0], { ex: true })}</div>
    <div class="grid3 cards-soft">${l.slice(1, 4).map(a => card(a)).join('')}</div>
    ${ads.lb(ctx)}
    ${l.length > 4 ? `<div class="grid3 cards-soft">${l.slice(4).map(a => card(a)).join('')}</div>` : ''}
    ${l.length > 6 || VIZ ? ads.lb2(ctx) : ''}</div>
    <aside class="rail">${side}${ads.mrec(ctx)}</aside></section>`;
}
function sectionView(id) {
  const s = secOf(id); if (s.hidden) return id === 'nostalgia' ? themeView('nostalgia') : newsView();
  const l = inCat(id), ads = S('NEWS-' + id.toUpperCase()), ctx = { category: id };
  return `<div class="wrap"><header class="page-head soft"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#news">News</a> &rsaquo; ${esc(s.name)}</p><h1>${esc(s.name)}</h1><p>${esc(s.desc || '')}</p></header>
  ${ads.partner(ctx)}
  ${catBar(id)}
  ${l.length ? sectionBody(l, ads, ctx) : `<div class="planned" style="margin-top:24px"><p>No recent stories in ${esc(s.name)}. <a href="#news"><b>See all news</b></a>.</p></div>`}</div>`;
}

/* ---------- What's on: calendar, upcoming, featured, seasonal, submit ---------- */
function eventsView(filter = 'all') {
  const f = { all: () => true, free: e => e.free, weekend: e => [0, 6].includes(parseD(e.when).getDay()), family: e => e.cat === 'Family', seasonal: e => e.seasonal };
  const l = evSorted().filter(f[filter]);
  const ads = S('WO-HUB'), feat = evSorted().filter(e => e.featured);
  const byDay = l.reduce((m, e) => ((m[e.when] = m[e.when] || []).push(e), m), {});
  const dayHead = d => { const x = parseD(d); return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][x.getDay()]} ${x.getDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][x.getMonth()]}`; };
  return `<div class="wrap"><header class="page-head soft hero-head"><div><p class="crumb"><a href="#home">Home</a> &rsaquo; What&rsquo;s on</p><h1>What&rsquo;s on</h1><p>Pantomimes, markets, walks and gigs across the valley.</p>
    <nav class="sub-links" aria-label="What's on"><a href="#" data-jump="wo-cal">Events calendar</a><a href="#" data-jump="wo-feat">Featured events</a><button data-evf="seasonal">Seasonal events</button><a href="#" data-jump="wo-submit">Submit an event</a></nav></div>
    ${photo('carols', 'Families singing carols on a village square at dusk')}</header>
  ${ads.partner()}
  ${feat.length ? `<section class="w-sec" id="wo-feat">${wHead('Featured events')}<div class="feat-ev">${feat.map(e => `<div class="feat-ev-card" data-placement="WO-FEATURED-EVENT"><span class="ad-label">Featured listing &middot; Advertisement</span>${eventCard(e, true)}<small>Promoted by ${esc(e.featured)}. <span class="cr-sample-inline">Illustrative sample</span></small></div>`).join('')}</div></section>` : ''}
  <section class="two-col w-sec" id="wo-cal"><div>
    ${wHead('Events calendar')}
    <div class="ev-filters" role="group" aria-label="Filter events">${[['all', 'Upcoming'], ['weekend', 'Weekends'], ['free', 'Free'], ['family', 'Family'], ['seasonal', 'Seasonal']].map(([k, n]) => `<button class="chip" data-evf="${k}" aria-pressed="${k === filter}">${n}</button>`).join('')}</div>
    <div class="ev-days">${Object.entries(byDay).map(([d, es], i) => `<h3 class="ev-day">${dayHead(d)}</h3><div class="ev-list">${es.map(e => eventCard(e, true)).join('')}</div>${i === 1 ? ads.lb() : ''}`).join('') || '<div class="empty">Nothing matches that filter yet.</div>'}</div>
    ${l.length > 6 || VIZ ? ads.lb2() : ''}
  </div><aside class="rail">${ads.mrec()}</aside></section>
  <section class="w-sec" id="wo-submit"><div class="give wide"><h3>Submit an event</h3><p>Tell us about your community event and we&rsquo;ll add it to the calendar. Businesses can also <a href="#advertise-with-us">pay for a featured listing</a>.</p><div class="cf-panel">${contribForm('event', { types: ['event'], topic: "What's on" })}</div></div></section></div>`;
}

function articleView(id) {
  const a = byId(id); if (!a) return home();
  const s = secOf(a.sec);
  const rel = sorted(articles.filter(x => x.id !== a.id && (x.village === a.village || x.sec === a.sec) && !x.brief && !x.partner)).slice(0, 4);
  const actx = { category: a.sec, village: a.village, sensitive: a.sensitive || !!a.partner };
  const mins = Math.max(2, Math.round((a.partnerBody || a.body).join(' ').split(' ').length / 200) + 1);
  return `<div class="progress" id="prog"></div><div class="wrap"><div class="art"><article class="art-main"${a.partner ? ' data-placement="ART-AD-FEATURE"' : ''}>
    <p class="crumb"><a href="#news">News</a> &rsaquo; <a href="#s-${s.id}">${esc(s.name)}</a> &rsaquo; ${a.villages.length ? a.villages.map(v => `<a href="${vLink(v)}">${esc(v)}</a>`).join(', ') : esc(a.village)}</p>
    ${a.live ? '<span class="pill">Live updates</span>' : ''}
    ${a.partner ? '' : ''}<h1>${esc(a.title)}</h1><p class="standfirst">${esc(a.excerpt)}</p>
    ${a.partner ? `<div class="pc-banner"><span class="tag-pc">Advertisement feature</span><p><b>Paid for by ${esc(a.partner)}.</b> This is advertising. It was written with the business and produced separately from the Meon Valley Times newsroom. <a href="#advertise-with-us">How we label paid content</a></p></div>` : ''}
    <div class="byline"><span class="av">${a.partner ? esc(a.partner.split(' ').map(w => w[0]).join('').slice(0, 2)) : 'MV'}</span><div><b>${a.partner ? 'Advertisement feature for ' + esc(a.partner) : 'Meon Valley Times reporter'}</b><br><span class="muted">${parseD(a.date).getDate()} ${MONTHS[parseD(a.date).getMonth()]} 2026, ${a.time} &middot; ${mins} min read</span></div>
      <div class="tools"><button data-share>Share</button><button data-save="${a.id}" aria-pressed="${saved.has(a.id)}">${saved.has(a.id) ? 'Saved' : 'Save'}</button></div></div>
    ${a.photo ? `<figure>${pic(a)}<figcaption class="dev-only">Illustrative image, generated with AI for this prototype.</figcaption></figure>` : ''}
    ${a.partner ? `<div class="prose">${a.partnerBody.map(p => `<p${/^This is a sample/.test(p) ? ' class="dev-only"' : ''}>${esc(p)}</p>`).join('')}</div>`
    : `<div class="prose"><p>${esc(a.excerpt)}</p>${a.body === MVT.sampleBody ? '<div class="dev-only">' : '<div>'}<p>${esc(a.body[0])}</p><p>${esc(a.body[1])}</p></div>
      ${a.body.length + 1 >= 4 || VIZ ? slot('ART-INLINE-MREC', actx) : ''}
      <div${a.body === MVT.sampleBody ? ' class="dev-only"' : ''}><blockquote>Local news works best when readers can follow the places and topics they care about.</blockquote><p>${esc(a.body[2])}</p><p>${esc(a.body[3])}</p></div></div>`}
    <p class="also-in">Also in: ${[...a.cats.filter(c => c !== a.sec).map(c => `<a href="#s-${c}">${esc(secOf(c).name)}</a>`), ...a.themes.map(t => `<a href="#t-${t}">${esc(themeOf(t).name)}</a>`), ...a.villages.map(v => `<a href="${vLink(v)}">${esc(v)}</a>`)].join('') || '<span>News</span>'}</p>
    <div class="tagrow"><button class="chip" data-follow="${esc(a.village)}">+ Follow ${esc(a.village)}</button><button class="chip" data-follow="${esc(s.name)}">+ Follow ${esc(s.name)}</button></div>
    ${a.partner ? '' : `<div class="tips"><h3>Know more about this story?</h3><p class="muted" style="margin:0 0 12px">Send us information, photos or video in confidence.</p><a class="btn-dark" href="#newsletter">Contact the newsroom</a></div>`}
  </article>
  <aside class="rail">${slot('ART-RAIL-MREC', actx)}<section>${secHead('Related')}<ul class="list">${rel.map(listItem).join('')}</ul></section></aside></div>
  ${slot('ART-AFTER-LB', actx)}
  <section class="sec">${secHead('More from the valley', '#home')}<div class="grid4">${sorted(articles.filter(x => x.id !== a.id && !rel.includes(x) && !x.brief && !x.partner)).slice(0, 4).map(x => card(x)).join('')}</div></section></div>`;
}

function savedView() {
  const l = articles.filter(a => saved.has(a.id));
  return `<div class="wrap"><header class="page-head"><h1>Saved stories</h1><p>Read later, even offline once the app is installed.</p></header>${appStrip('saved')}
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
  <div class="mail-ev"><h3>This weekend</h3>${ev.map(e => `<p><b>${esc(e.title)}</b> &middot; ${esc(e.time)}, ${esc(e.where)}</p>`).join('')}</div>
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

/* ---------- About us and Advertise with us ----------
   Built from the site's own article and section patterns: page header, a 700px reading column,
   section rules like the homepage, and a slim sidebar. Copy from Guy's briefs (7 Dec).
   References: Manchester Mill (About, Partner with us), The Guardian and FT about/advertise pages. */
const AI_CAP = 'Illustrative image, generated with AI for this prototype.';
const pg = {
  fig: (src, alt, cap = AI_CAP) => `<figure class="pg-fig"><img src="${src}" alt="${alt}" loading="lazy"><figcaption${cap === AI_CAP ? ' class="dev-only"' : ''}>${cap}</figcaption></figure>`,
  sec: (id, title, body) => `<section class="pg-sec" id="${id}"><h2 class="pg-h">${title}</h2>${body}</section>`,
  P: t => `<p>${t}</p>`,
  items: l => `<div class="pg-items">${l.map(([t, d, x = '']) => `<div><h3>${t}</h3><p>${d}</p>${x}</div>`).join('')}</div>`,
  ticks: l => `<ul class="pg-ticks">${l.map(x => `<li>${x}</li>`).join('')}</ul>`,
  links: l => `<ul class="pg-links">${l.map(([t, h]) => `<li><a href="${h}"${h.startsWith('http') ? ' rel="noopener"' : ''}>${t}</a></li>`).join('')}</ul>`,
  side: (toc, box) => `<aside class="pg-side"><nav class="pg-toc" aria-label="On this page"><h2>On this page</h2><ol>${toc.map(([id, t]) => `<li><a href="#${id}" data-jump="${id}">${t}</a></li>`).join('')}</ol></nav>${box}</aside>`,
  page: (crumb, title, stand, main, side) => `<div class="wrap"><header class="pg-head"><p class="crumb"><a href="#home">Home</a> &rsaquo; ${crumb}</p><h1>${title}</h1><p class="standfirst">${stand}</p></header><div class="art pg">${'<div class="art-main prose pg-main">' + main + '</div>'}${side}</div></div>`,
};

/* Advertise with us (named "Work with us" until 18 Dec; #work-with-us still opens it, and the source tags
   "work-with-us" on Tally and form links are kept so existing reports and workflows carry on working).
   Four customer journeys on the main page, with detail on secondary pages.
   #advertise-with-us   main page: hero, audience, four journeys, "See your business on our website", contact
   #advertise      formats, prices and how to book an advert
   #partnerships   business partnership packages and section or feature partnerships
   #community-projects  community projects, including Meon Moments
   All packages, features, projects, promotions and prices still come from MVT.commercial. The partnership builder
   (tools.builder) is kept for internal planning and sales conversations, and is no longer linked from these pages. */
const gbp = n => '£' + n.toLocaleString('en-GB');
const VIZ_URL = 'visualiser.html';
const wkCrumb = t => `<p class="crumb"><a href="#home">Home</a> &rsaquo; ${t ? `<a href="#advertise-with-us">Advertise with us</a> &rsaquo; ${t}` : 'Advertise with us'}</p>`;
const wkVizBand = (compact = false) => `<section class="wk4-viz${compact ? ' compact' : ''}" aria-labelledby="wkVizH">
    <div class="wk4-viz-txt"><h2 id="wkVizH">See your business on our website</h2>
    <p>Ever wondered how your business could look in the Meon Valley Times? Choose an opportunity and see an example on a computer and on a phone, then try it with your own business.</p>
    <p><a class="btn-lime" href="${VIZ_URL}" data-src="work-with-us">See how it could look</a></p></div>
    ${compact ? '' : `<div class="wk4-viz-shots" aria-hidden="true"><img class="d" src="assets/img/wk-preview-desktop.jpg" alt="" loading="lazy"><img class="m" src="assets/img/wk-preview-mobile.png" alt="" loading="lazy"></div>`}
  </section>`;
const wkContact = (title = 'Talk to Andrea', intro = 'Not sure where to start, or have something else in mind? Andrea will be happy to help.', pre = {}) => `<section class="wk2-sec wk2-split wk4-contact" id="wk-contact"><div><h2 class="pg-h">${title}</h2>
    <p>${intro}</p>
    <div class="wk2-person"><b>Andrea Wilcox</b><span>Commercial partnerships, Meon Valley Times</span><a href="mailto:${contacts.commercial}">${contacts.commercial}</a></div>
    <p class="wk2-ind">Advertisers and partners never influence our journalism, and paid content is always clearly labelled. <a href="#about">Our independence</a></p></div>
    <form class="pg-form" id="wkForm" name="work-enquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="work-enquiry"><input type="hidden" name="topic" value="${title}"><input type="hidden" name="interest" value="${esc(pre.interest || '')}"><input type="hidden" name="source" value="${esc(pre.source || 'advertise-with-us')}"><p class="hp"><label>Leave this empty <input name="bot-field"></label></p>
      <label for="wkName">Name</label><input id="wkName" name="name" required autocomplete="name">
      <label for="wkOrg">Business</label><input id="wkOrg" name="organisation" required autocomplete="organization" value="${esc(pre.business || '')}">
      <label for="wkEmail">Email address</label><input id="wkEmail" name="email" type="email" required autocomplete="email">
      <label for="wkTel">Phone <span>(optional)</span></label><input id="wkTel" name="telephone" type="tel" autocomplete="tel">
      <label for="wkAim">How can we help?</label>${pre.interest ? `<p class="wk-interest"><span>You&rsquo;re asking about</span> <b>${esc(pre.interest)}</b></p>` : ''}<textarea id="wkAim" name="aims" rows="4" required${pre.interest ? ' placeholder="Anything you&rsquo;d like us to know: your business, your plans and any timings"' : ''}></textarea>
      <p class="pg-btns"><button class="btn-dark" type="submit">Send</button></p><p class="form-msg" id="wkMsg" role="status"></p>
    </form>
  </section>`;
const wkSub = (crumb, title, stand, body) => `<div class="wrap wk2 wk3 wk4"><header class="wk4-subhead">${wkCrumb(crumb)}<h1>${title}</h1><p class="standfirst">${stand}</p></header>${body}</div>`;

/* #enquire: the enquiry form on its own, reached from "Enquire about this opportunity" in visualiser.html.
   The opportunity the visitor was looking at arrives in the address (?interest=...&source=visualiser) and is sent
   with the enquiry as the "interest" field, so the team knows what the business is interested in. */
function enquireView() {
  const q = new URLSearchParams(location.search), clip = (v, n) => (v || '').slice(0, n);
  const pre = { interest: clip(q.get('interest'), 160), business: clip(q.get('business'), 60), source: clip(q.get('source'), 40) || 'enquire' };
  return wkSub('Enquire', 'Enquire about advertising', 'Tell us a little about your business and what you&rsquo;re interested in. Andrea will get back to you with the options and prices. There&rsquo;s no obligation.', `
  ${wkContact('Enquire about this opportunity', 'Andrea Wilcox looks after advertising and partnerships at the Meon Valley Times.', pre)}
  <p class="pg-btns wk-enq-more"><a class="btn-line" href="${VIZ_URL}">Explore another opportunity</a><a class="btn-line" href="#advertise-with-us">More about advertising with us</a></p>`);
}

function workView() {
  const C = commercial, enh = C.packages.find(k => k.id === 'enhanced'), sup = C.packages.find(k => k.id === 'supporter');
  const J = [
    ['advertise', 'Advertise your business', 'Promote your products, services, events, offers or vacancies to local people. See what&rsquo;s available, what it costs and book.', '#advertise', 'See adverts and prices', 'btn-lime'],
    ['listed', 'Get your business listed', `A free listing in Discover local, so local people can find you. Want to stand out? Upgrade to an enhanced profile for ${gbp(enh.monthly)} a month.`, bizForm('work-with-us'), 'Add your business for free', 'btn-dark'],
    ['partner', 'Become a local partner', `A regular presence across the Meon Valley Times and a longer-term relationship with us, from ${gbp(sup.monthly)} a month. Or partner a section or feature readers use every day.`, '#partnerships', 'Explore partnerships', 'btn-dark'],
    ['projects', 'Support a community project', 'Back local initiatives that reflect your interests and values, from Meon Moments to A greener Meon Valley.', '#community-projects', 'See community projects', 'btn-dark'],
  ];
  return `<div class="wrap wk2 wk3 wk4">
  <header class="wk3-hero"><div class="wk3-hero-txt">${wkCrumb()}
    <h1>Good for local business. Good for our community.</h1>
    <div class="wk-intro">
      <p class="standfirst">The Meon Valley is more than a place to do business. It&rsquo;s where we live, work, raise our families and build relationships.</p>
      <p>Our local businesses are part of what makes this area special. They provide employment, bring people together, support local causes and contribute to the character of our villages and towns.</p>
      <p>At the Meon Valley Times, we want to help those businesses thrive.</p>
      <p>Whether you&rsquo;re looking to reach new customers, strengthen your local presence or play a more active role in your community, we offer opportunities to make that happen.</p>
      <p>From advertising and business promotion to community partnerships and local initiatives, there are plenty of ways to get involved.</p>
      <p class="wk-strap">Be seen. Be connected. Be part of something you can be proud of.</p>
    </div></div>
    <figure class="wk3-hero-img"><img src="assets/img/photos/chalk-stream.jpg" alt="Staff serving Sunday lunch at a riverside village restaurant"><figcaption class="dev-only">${AI_CAP}</figcaption></figure>
  </header>


  <section class="wk4-ways" aria-labelledby="wkWaysH"><h2 class="pg-h" id="wkWaysH">How would you like to get involved?</h2>
    <div class="wk4-grid">${J.map(([id, t, d, h, c, cls], i) => `<article class="wk4-way wk4-${id}"><span class="wk4-n">${i + 1}</span><h3><a href="${h}">${t}</a></h3><p>${d}</p><p class="wk4-cta"><a class="${cls}" href="${h}"${h === '#add-business' ? ' data-src="work-with-us"' : ''}>${c}</a></p></article>`).join('')}</div>
  </section>

  <section class="wk3-stats" aria-label="Our audience"><ul>
    <li><b>19,800</b> monthly website users</li><li><b>10,681</b> Facebook followers</li><li><b>1,100</b> email subscribers</li><li><b>33,000</b> Facebook engagements</li><li><b>145,000</b> Facebook post reach</li></ul>
    <p class="pg-note">Website users are the average monthly active users, September to November 2026. Facebook figures are for November 2026; post reach is cumulative, not unique people.</p>
  </section>

  ${wkVizBand()}
  ${wkContact()}
  <p class="pg-note dev-only">The partnership builder (${tools.base}${tools.builder}) is kept for internal planning and sales conversations and is not linked from these pages. Full package, feature and project detail is on #partnerships and #community-projects; advert formats and prices are on #advertise.</p>
  </div>`;
}

function advertiseView() {
  const C = commercial, P = Object.fromEntries(C.promotions), enh = C.packages.find(k => k.id === 'enhanced');
  const rows = (l) => `<ul class="wk2-list wk3-promo">${l.map(([t, p]) => `<li><div><b>${t}</b></div><em>${p}</em></li>`).join('')}</ul>`;
  const ways = [
    ['Website advertising', 'Banners and rectangles on the homepage, articles, news sections, guides and our 21 village pages. Choose the whole site, a section or the page for your own village.', `<p class="wk4-price">Rates on request<span class="dev-only"> (placeholder: website display rates not yet agreed)</span></p><p class="wk4-small">Standard sizes: 970&times;90, 728&times;90 and 300&times;250, with 320&times;100 or 320&times;50 for phones.</p>`],
    ['Newsletter promotions', 'A promotional placement in our email newsletter, sent straight to local subscribers.', rows([['Single newsletter placement', P['Single newsletter promotional placement']]])],
    ['Featured listings', 'Put your event, job or business at the top of the page where local people are already looking.', rows([['Featured event, 7 days', P['Featured event listing for seven days']], ['Featured job, 30 days', P['Featured job listing for 30 days']], ['Enhanced business profile', `${gbp(enh.monthly)} a month or ${gbp(enh.annual)} a year`]])],
    ['Paid business features', 'Tell your story in more depth. Always labelled as an advertisement feature, with your name on it.', rows([['Business announcement, your copy', P['Business announcement using supplied copy']], ['Business feature, written by us', P['Professionally written business feature']], ['Business launch campaign', P['Business launch campaign']], ['Seasonal campaign', P['Seasonal promotional campaign']]])],
  ];
  return wkSub('Advertise', 'Advertise your business', 'Promote your products, services, events, offers or vacancies to people across the Meon Valley. Every advert is clearly labelled.', `
  <section class="wk2-sec wk4-ads"><div class="wk4-adgrid">${ways.map(([t, d, x]) => `<article class="wk4-ad"><h2>${t}</h2><p>${d}</p>${x}</article>`).join('')}</div>
    <p class="wk3-notes"><span>${C.vatNote}</span> <span>Event listings are free.</span> <span class="dev-only">${C.status}</span></p></section>
  ${wkVizBand(true)}
  <section class="wk2-sec" id="wk-book"><h2 class="pg-h">How to book</h2>
    <ol class="wk4-steps"><li><b>Choose your advert</b><span>Pick from the options above, or ask us what would suit you.</span></li><li><b>Tell us what you need</b><span>Send the form below with the advert you&rsquo;d like and your dates.</span></li><li><b>We confirm and publish</b><span>We confirm the price and dates, you send your artwork or copy, and we do the rest.</span></li></ol>
  </section>
  ${wkContact('Book an advert', 'Tell us which advert you&rsquo;d like and when, and Andrea will confirm the details.')}`);
}

function partnershipsView() {
  const C = commercial;
  const price = k => k.monthly == null ? `<p class="wk3-price"><b>${k.priceLabel}</b><span class="wk3-or">No charge, no obligation</span></p>`
    : `<p class="wk3-price"><b>${gbp(k.monthly)}</b><span>a month</span><span class="wk3-or">or ${gbp(k.annual)} a year</span></p>`;
  const faq = [
    ['Do I need to commit to an annual partnership?', 'No. You can start with a free listing, a monthly package or a single promotion, as well as longer-term partnerships.'],
    ['Can small independent businesses get involved?', 'Absolutely. We want the Meon Valley Times to be open to businesses of every size.'],
    ['How will I know whether my partnership is working?', 'We will agree objectives and reporting arrangements to suit your partnership.'],
  ];
  const pk = C.packages.filter(k => k.id !== 'basic');
  return wkSub('Become a local partner', 'Become a local partner', 'A consistent local presence and a longer-term relationship with the Meon Valley Times. Start small and grow at your own pace.', `
  <section class="wk2-sec" id="wk-packages"><h2 class="pg-h">Business partnerships</h2>
    <div class="wk3-pkgs wk4-pkgs">${pk.map(k => `<article class="wk3-pkg wk3-${k.id}">${k.tag ? `<p class="wk2-tag">${k.tag}</p>` : ''}<h3>${k.name}</h3>${price(k)}<p class="wk2-who"><b>Best for:</b> ${k.who}</p><details class="wk4-inc"><summary>What&rsquo;s included</summary><ul class="wk3-inc">${k.inc.map(i => `<li>${i}</li>`).join('')}</ul></details></article>`).join('')}</div>
    <p class="wk3-notes"><span>Every partnership starts with a <a href="${bizForm('partnerships')}" rel="noopener">free business listing</a>.</span> <span>${C.vatNote}</span> <span class="dev-only">${C.status}</span></p>
  </section>
  <section class="wk2-sec" id="wk-features"><h2 class="pg-h">Section and feature partnerships</h2>
    <p class="wk2-intro">Be the named partner of something local people use every day. One partner per feature.</p>
    <ul class="wk2-list wk3-promo wk4-feats">${C.features.map(f => `<li><div><b>${f.name}</b><span>${f.desc}</span></div><em>${gbp(f.monthly)} a month</em></li>`).join('')}</ul>
    <p class="wk3-notes"><span>${C.featureNote}</span> <span>${C.vatNote}</span></p>
  </section>
  <section class="wk2-sec" id="wk-faq"><h2 class="pg-h">Questions</h2><div class="pg-faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  ${wkContact('Talk to us about a partnership', 'Tell us a little about your business and what you&rsquo;d like to achieve, and Andrea will suggest the right fit.')}`);
}

function projectsView() {
  const C = commercial;
  const mm = { name: 'Meon Moments', desc: 'Help celebrate the thank-yous, milestones and little moments of valley life, as the founding supporter of Meon Moments.', img: 'moment-volunteer', alt: 'A smiling volunteer in a high-visibility vest planting bulbs on a village verge', prices: [['Founding supporter', 'One partner']], link: '#moments' };
  const list = [mm, ...C.projects];
  return wkSub('Support a community project', 'Support a community project', 'Back local initiatives that reflect your interests and values, and help bring the valley together.', `
  <section class="wk2-sec" id="wk-together">
    <p class="wk2-dev dev-only">Proposed initiatives in development. None of these is confirmed yet. Meon Moments founding supporter price not yet agreed.</p>
    <div class="wk3-projects">${list.map(p => `<article class="${p.img ? '' : 'noimg'}">${p.img ? `<img src="assets/img/photos/${p.img}.jpg" alt="${p.alt}" loading="lazy">` : ''}<div>${p.link ? '' : '<p class="wk3-prop">Proposed initiative</p>'}<h3>${p.link ? `<a href="${p.link}">${p.name}</a>` : p.name}</h3><p>${p.desc}</p><dl>${p.prices.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></article>`).join('')}</div>
    <p class="pg-note"><span class="dev-only">Photographs are illustrative images, generated with AI for this prototype. </span>${C.vatNote}</p>
  </section>
  ${wkContact('Talk to us about a project', 'Tell us what matters to your business, and we&rsquo;ll find a project that fits.')}`);
}

/* ---------- Coverage map: reusable on About us and Our villages ----------
   A label-led local map. Leaflet (assets/vendor/leaflet, BSD-2) is loaded only when a map is on the page;
   there are no map tiles. The base map (coastline, River Meon, neighbouring towns) is drawn from
   assets/data/meon-map.json and the 21 communities from MVT.villageGeo. Every name is a link to its
   village page. Labels are re-placed at each zoom to avoid overlaps, with leader lines where needed.
   The A to Z list underneath is the accessible alternative and works without the map. */
let leafletP = null, mapDataP = null;
const loadLeaflet = () => leafletP || (leafletP = new Promise((ok, no) => {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/vendor/leaflet/leaflet.css'; document.head.appendChild(css);
  const s = document.createElement('script'); s.src = 'assets/vendor/leaflet/leaflet.js'; s.onload = () => ok(window.L); s.onerror = no; document.head.appendChild(s);
}));
const loadMapData = () => mapDataP || (mapDataP = fetch('assets/data/meon-map.json?v=23').then(r => { if (!r.ok) throw new Error('map data'); return r.json(); }));
const coverageMap = (id, title = 'Map of the villages and towns we cover') => `<figure class="cov">
  <div class="cov-map" id="${id}" data-cov-map role="region" aria-label="${esc(title)}. Select a name to go to its page."></div>
  <figcaption class="cov-key" aria-hidden="true"><span><i class="k-our"></i>Villages and towns we cover</span><span><i class="k-par"></i>Their parishes</span><span><i class="k-oth"></i>Neighbouring towns</span><span><i class="k-riv"></i>River Meon</span></figcaption>
  <nav class="cov-list" aria-label="Villages and towns we cover, A to Z"><h3>Villages and towns A to Z</h3><ul>${[...villages].sort((a, b) => a.localeCompare(b)).map(v => `<li><a href="${vLink(v)}">${esc(v)}</a></li>`).join('')}</ul></nav></figure>`;

// Smooth a line through points (Catmull-Rom), so the river reads as a river rather than a zigzag.
const smoothLine = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; for (let t = 0; t < 1; t += 0.1) { const t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } } out.push(pts[pts.length - 1]); return out; };

function initMaps() {
  const els = [...document.querySelectorAll('[data-cov-map]:not(.ready)')]; if (!els.length) return;
  Promise.all([loadLeaflet(), loadMapData()]).then(([L, D]) => els.forEach(el => {
    if (!el.isConnected || el.classList.contains('ready')) return;
    el.classList.add('ready'); buildMap(L, D, el);
  })).catch(() => els.forEach(el => { el.hidden = true; el.closest('.cov')?.querySelector('.cov-key')?.setAttribute('hidden', ''); }));
}

function buildMap(L, D, el) {
  const touch = L.Browser.mobile;
  const map = L.map(el, { scrollWheelZoom: false, dragging: !touch, zoomSnap: 0.25, zoomDelta: 0.5, maxZoom: 14, attributionControl: true });
  map.attributionControl.setPrefix(false).addAttribution('Parish boundaries: <a href="https://geoportal.statistics.gov.uk/">ONS</a>, OGL v3.0. Contains OS data &copy; Crown copyright and database right 2024. Coastline &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors');
  L.polygon(D.land, { color: '#c9cfbf', weight: 1, fillColor: '#f6f3ea', fillOpacity: 1, interactive: false }).addTo(map);
  // Parish outlines (ONS, Open Government Licence). The parishes of the communities we cover are tinted;
  // neighbouring parishes are outlined only, so the map has texture without competing with our villages.
  const TINTS = ['#e4ecd0', '#f1e8cf', '#dbe6d6', '#ece3d9'];
  (D.parishes || []).forEach(q => {
    const pg = L.polygon(q.g, q.o ? { color: '#8e9a62', weight: 1.3, opacity: 0.9, fillColor: TINTS[q.c % TINTS.length], fillOpacity: 1, interactive: true }
      : { color: '#d3cbb5', weight: 0.8, opacity: 1, fillColor: '#f6f3ea', fillOpacity: 1, interactive: false }).addTo(map);
    if (q.o) {
      pg.bindTooltip(`Parish of ${esc(q.n)}`, { sticky: true, direction: 'top', className: 'cm-ptip', opacity: 1 });
      pg.on('mouseover', () => pg.setStyle({ fillColor: '#d6e4a8' })).on('mouseout', () => pg.setStyle({ fillColor: TINTS[q.c % TINTS.length] }));
    }
  });
  const river = smoothLine(D.river);
  L.polyline(river, { color: '#f6f3ea', weight: 7, opacity: 1, interactive: false }).addTo(map);
  L.polyline(river, { color: '#4c8db6', weight: 2.6, opacity: 1, lineCap: 'round', interactive: false }).addTo(map);
  const icon = html => L.divIcon({ className: 'cm-icon', html, iconSize: [0, 0], iconAnchor: [0, 0] });
  // Neighbouring towns: quieter, not links, hidden where they would collide with our labels.
  const towns = D.towns.map(([n, lat, lng]) => { const m = L.marker([lat, lng], { icon: icon(`<span class="cm-t" aria-hidden="true"><i class="cm-tdot"></i><span class="cm-lab">${esc(n)}</span></span>`), keyboard: false, interactive: false, zIndexOffset: -100 }).addTo(map); return { m, ll: L.latLng(lat, lng) }; });
  const waters = (D.water || []).map(([n, lat, lng]) => L.marker([lat, lng], { icon: icon(`<span class="cm-water" aria-hidden="true">${esc(n)}</span>`), keyboard: false, interactive: false, zIndexOffset: -200 }).addTo(map));
  const rl = L.marker(river[Math.round(river.length * 0.9)], { icon: icon('<span class="cm-riv" aria-hidden="true">River Meon</span>'), keyboard: false, interactive: false }).addTo(map);
  // Our 21 communities, A to Z so the tab order follows the list below.
  const V = [...villages].sort((a, b) => a.localeCompare(b)).filter(v => MVT.villageGeo[v]).map(v => {
    const g = MVT.villageGeo[v];
    const m = L.marker([g.lat, g.lng], { icon: icon(`<a class="cm-v" href="${vLink(v)}"><svg class="cm-lead" width="1" height="1" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg><i class="cm-dot" aria-hidden="true"></i><span class="cm-lab">${esc(v)}</span></a>`), keyboard: false, interactive: false, zIndexOffset: 500 }).addTo(map);
    return { v, m, ll: L.latLng(g.lat, g.lng) };
  });
  let lastDrag = 0; map.on('dragend', () => { lastDrag = Date.now(); });
  el.addEventListener('click', e => { if (e.target.closest('.cm-v') && Date.now() - lastDrag < 250) e.preventDefault(); }, true);

  const DIRS = [[1, 0], [-1, 0], [0.75, -0.75], [0.75, 0.75], [-0.75, -0.75], [-0.75, 0.75], [0, -1], [0, 1]];
  function layout() {
    const size = map.getSize(), placed = [];
    const hit = r => placed.some(q => r.x1 < q.x2 && r.x2 > q.x1 && r.y1 < q.y2 && r.y2 > q.y1);
    const outside = r => r.x1 < 4 || r.y1 < 4 || r.x2 > size.x - 4 || r.y2 > size.y - 20;
    placed.push({ x1: 0, y1: 0, x2: 50, y2: 84 }); // zoom buttons
    V.forEach(o => { o.p = map.latLngToContainerPoint(o.ll); placed.push({ x1: o.p.x - 6, y1: o.p.y - 6, x2: o.p.x + 6, y2: o.p.y + 6 }); });
    // River label, turned to follow the river.
    const rp = map.latLngToContainerPoint(rl.getLatLng()), ri = Math.round(river.length * 0.9), ra = map.latLngToContainerPoint(river[ri - 3]), rb = map.latLngToContainerPoint(river[Math.min(ri + 3, river.length - 1)]);
    let ang = Math.atan2(rb.y - ra.y, rb.x - ra.x) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const re = rl.getElement()?.firstChild; if (re) { re.style.transform = `translate(-50%, -50%) rotate(${ang}deg) translateY(-11px)`; placed.push({ x1: rp.x - 44, y1: rp.y - 30, x2: rp.x + 44, y2: rp.y + 10 }); }
    // Most crowded first, so the hardest labels get the best spots.
    const crowd = o => V.filter(q => q !== o && Math.hypot(q.p.x - o.p.x, q.p.y - o.p.y) < 90).length;
    [...V].sort((a, b) => crowd(b) - crowd(a)).forEach(o => {
      const a = o.m.getElement()?.firstChild; if (!a) return;
      const lab = a.querySelector('.cm-lab'), ln = a.querySelector('line'), w = lab.offsetWidth, h = lab.offsetHeight;
      let best = null, fallback = null;
      for (const R of (el.clientWidth < 600 ? [0, 9, 18, 28, 40] : [0, 12, 24, 36, 50])) { for (const [dx, dy] of DIRS) {
        const g = 7 + R, ax = o.p.x + dx * g, ay = o.p.y + dy * g;
        const x1 = dx > 0.1 ? ax : dx < -0.1 ? ax - w : ax - w / 2, y1 = dy > 0.1 ? ay : dy < -0.1 ? ay - h : ay - h / 2;
        const c = { x1: x1 - 2, y1: y1 - 1, x2: x1 + w + 2, y2: y1 + h + 1, lx: x1, ly: y1, ax, ay, R };
        if (!hit(c) && !outside(c)) { best = c; break; }
        // Otherwise remember the least-bad spot: overlap with other labels, then running off the map.
        const ov = placed.reduce((t, q) => t + Math.max(0, Math.min(c.x2, q.x2) - Math.max(c.x1, q.x1)) * Math.max(0, Math.min(c.y2, q.y2) - Math.max(c.y1, q.y1)), 0);
        const off = Math.max(0, 4 - c.x1) + Math.max(0, c.x2 - size.x + 4) + Math.max(0, 4 - c.y1) + Math.max(0, c.y2 - size.y + 20);
        const score = ov * 3 + off * h * 4 + R * 2; if (!fallback || score < fallback.score) fallback = { ...c, score };
      } if (best) break; }
      best = best || fallback;
      placed.push(best);
      lab.style.left = (best.lx - o.p.x) + 'px'; lab.style.top = (best.ly - o.p.y) + 'px';
      const lead = best.R > 0, d = Math.hypot(best.ax - o.p.x, best.ay - o.p.y) || 1;
      ln.setAttribute('x1', lead ? (best.ax - o.p.x) * 5 / d : 0); ln.setAttribute('y1', lead ? (best.ay - o.p.y) * 5 / d : 0);
      ln.setAttribute('x2', lead ? best.ax - o.p.x : 0); ln.setAttribute('y2', lead ? best.ay - o.p.y : 0);
    });
    // Water names only when they fit inside the map.
    waters.forEach(w => { const e = w.getElement()?.firstChild; if (!e) return; const p = map.latLngToContainerPoint(w.getLatLng()), hw = e.offsetWidth / 2; e.style.visibility = p.x - hw < 4 || p.x + hw > size.x - 4 || p.y < 8 || p.y > size.y - 8 ? 'hidden' : ''; });
    // Neighbouring towns only where there is room.
    towns.forEach(t => {
      const s = t.m.getElement()?.firstChild; if (!s) return; const lab = s.querySelector('.cm-lab'), p = map.latLngToContainerPoint(t.ll), w = lab.offsetWidth, h = lab.offsetHeight;
      const c = [[p.x + 6, p.y - h / 2], [p.x - 6 - w, p.y - h / 2], [p.x - w / 2, p.y - 5 - h], [p.x - w / 2, p.y + 5]].map(([x, y]) => ({ x1: x - 2, y1: y - 1, x2: x + w + 2, y2: y + h + 1, lx: x, ly: y })).find(r => !hit(r) && !outside(r) && !hit({ x1: p.x - 4, y1: p.y - 4, x2: p.x + 4, y2: p.y + 4 }));
      s.style.visibility = c ? '' : 'hidden'; if (c) { placed.push(c); lab.style.left = (c.lx - p.x) + 'px'; lab.style.top = (c.ly - p.y) + 'px'; }
    });
  }
  const bounds = L.latLngBounds(V.map(o => o.ll)), small = el.clientWidth < 600;
  // Desktop: every community plus the river from source to sea. Phones: the communities, then pan for more.
  const view = small ? bounds : L.latLngBounds([...V.map(o => o.ll), D.river[0], D.river[D.river.length - 1]]);
  map.fitBounds(view, small ? { paddingTopLeft: [58, 18], paddingBottomRight: [58, 24] } : { paddingTopLeft: [80, 44], paddingBottomRight: [80, 30] });
  const fitZoom = map.getZoom();
  map.setMinZoom(fitZoom - 1); map.setMaxBounds(bounds.pad(1.2));
  map.on('zoomend moveend resize', layout);
  if (document.fonts?.ready) document.fonts.ready.then(layout);
  layout();
  // On phones, one finger scrolls the page; the map pans once someone has zoomed in.
  if (touch) map.on('zoomend', () => map.getZoom() > fitZoom + 0.1 ? map.dragging.enable() : map.dragging.disable());
  map.on('focus click', () => map.scrollWheelZoom.enable()); map.on('blur', () => map.scrollWheelZoom.disable());
}

function aboutView() {
  const { P, sec } = pg;
  const toc = [['ab-who', 'Who we are'], ['ab-matters', 'What matters to us'], ['ab-area', 'Our coverage area'], ['ab-more', 'More than local news'], ['ab-funded', 'How we&rsquo;re funded'], ['ab-business', 'Good for local business'], ['ab-involved', 'Get involved'], ['ab-standards', 'Our editorial standards']];
  const btn = (href, t, cls = 'btn-line') => `<a class="${cls}" href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${t}</a>`;
  const ways = [
    ['Share your stories and photographs', 'Tell us what&rsquo;s happening in your village, share your memories or send us a photograph that captures life in the Meon Valley.', btn(mail(contacts.news, 'My story for the Meon Valley Times'), 'Share your story') + btn(mail(contacts.news, 'My photographs for the Meon Valley Times'), 'Share your photographs')],
    ['Contribute to the newspaper', 'If you&rsquo;re interested in writing, reporting on your community, sharing your expertise or volunteering your time, we&rsquo;d love to hear from you.', btn(mail(contacts.editor, 'Contributing to the Meon Valley Times'), 'Get in touch')],
    ['What&rsquo;s happening locally?', 'Tell us about your community group, upcoming event or local activity.', btn(mail(contacts.news, 'Event for the Meon Valley Times'), 'Submit an event')],
    ['Run a local business?', 'Help more people discover your business by adding a free listing to our local business directory.', btn(bizForm('about-us'), 'Add your business for free')],
    ['Stay connected', 'Sign up for our free weekly newsletter and keep up to date with what&rsquo;s happening across the Meon Valley.', `<a class="btn-line" href="#" data-jump="newsletter">Subscribe to our newsletter</a>`],
  ];
  const main = `
  ${sec('ab-who', 'Who we are', `${P('The Meon Valley Times is an independent online local newspaper for the Meon Valley and the surrounding communities, based in Bishop&rsquo;s Waltham.')}
    ${P('We&rsquo;re owned and run by people who live and work locally, with a genuine interest in the people, places and issues that shape life in this part of Hampshire.')}
    ${P('We&rsquo;re not part of a national newspaper group and we have no political agenda. We&rsquo;re committed to fair, accurate and independent reporting, investigating the issues that matter to local people and holding those in positions of responsibility to account.')}
    ${P('But local news is about more than reporting what happens. It&rsquo;s also about celebrating achievements, sharing experiences, connecting people and discovering more about the place we call home.')}
    <p class="home-too">This is our home too.</p>`)}

  ${sec('ab-matters', 'What matters to us', `${P('We believe a local newspaper has an important role to play in the life of its community.')}
    <div class="principles"><div><h3>Inform</h3><p>Keeping local people informed about what&rsquo;s happening on their doorstep, reporting on the decisions that affect their lives and asking important questions on behalf of our communities.</p></div>
    <div><h3>Connect</h3><p>Bringing people, villages, community groups, schools and local organisations closer together, making it easier to discover what&rsquo;s happening and get involved.</p></div>
    <div><h3>Champion</h3><p>Celebrating the people, places, stories and local businesses that make the Meon Valley such a special place to live.</p></div></div>`)}

  ${sec('ab-area', 'Our coverage area', `${P('We cover 21 villages and towns in and around the Meon Valley, as well as stories from further afield that matter to our communities.')}
    ${P('Explore the map to discover local news, stories, events and businesses in each of the places we cover.')}
    ${coverageMap('aboutMap')}`)}

  ${sec('ab-more', 'More than local news', `${P('Every village has its own identity, history, traditions and stories to tell.')}
    ${P('Alongside our independent news coverage, we want to help people discover more about their local area, celebrate the achievements of others and support the businesses and organisations that make our communities thrive.')}
    ${P('Whether it&rsquo;s sharing a treasured family photograph, discovering the history of your village, celebrating an inspirational neighbour or finding somewhere new to eat, there&rsquo;s always something more to discover about the Meon Valley.')}
    ${P('And we&rsquo;d love you to be part of it.')}`)}

  ${sec('ab-funded', 'How we&rsquo;re funded', `${P('The Meon Valley Times was established by its founders with the ambition of creating an independent, sustainable local newspaper.')}
    ${P('Support from the Local News Fund is helping us develop the newspaper, strengthen our relationships with local communities and businesses, and build a sustainable future.')}
    ${P('Our long-term ambition is to sustain the newspaper through local advertising, commercial partnerships, sponsorship and voluntary contributions from readers.')}
    ${P('We&rsquo;re committed to keeping our news free to read, without paywalls, intrusive pop-up advertising or clickbait.')}
    ${P('Our editorial independence is fundamental to everything we do. Our advertisers, partners and funders do not determine what we report, and paid-for content is clearly identified.')}
    <p class="ab-link"><a href="https://meonvalleytimes.co.uk/local-news-fund-your-questions-answered/" rel="noopener">Find out more about the Local News Fund &rsaquo;</a></p>`)}

  ${sec('ab-business', 'Good for local business. Good for our community.', `${P('Local businesses are an important part of community life. They provide jobs, bring people together, offer valuable services and contribute to the character of the places we live.')}
    ${P('We want to help more people discover and support them.')}
    ${P('Through advertising, partnerships and sponsorship, we offer businesses opportunities to connect with local people, build their presence and get involved in the communities they serve.')}
    <p class="pg-btns">${btn('#advertise-with-us', 'Advertise with us', 'btn-dark')}</p>
    ${P('Readers who value independent local journalism can also help support the Meon Valley Times through voluntary contributions.')}
    <p class="pg-btns">${btn('#support', 'Support MVT')}</p>`)}

  ${sec('ab-involved', 'Get involved', `${P('The Meon Valley Times is your local newspaper, and we&rsquo;d love to hear from you.')}
    ${P('Perhaps you have a story to tell, an old photograph to share, someone you&rsquo;d like to celebrate or an event you&rsquo;d like more people to know about.')}
    ${P('You might have specialist knowledge, an interest in local history or simply a passion for the place you live.')}
    ${P('Whatever your interests, there are lots of ways to get involved.')}
    <div class="ab-ways">${ways.map(([t, d, l]) => `<div><h3>${t}</h3><p>${d}</p><p class="pg-btns">${l}</p></div>`).join('')}</div>`)}

  ${sec('ab-standards', 'Our editorial standards', `${P('We&rsquo;re committed to accurate, fair, responsible and independent local journalism.')}
    ${P('We welcome feedback from our readers and take our responsibilities towards the people and communities we report on seriously.')}
    ${P('Our editorial guidelines explain our approach to reporting, corrections, complaints, reader comments and copyright.')}
    <p class="pg-btns">${btn(contacts.guidelines, 'Read our editorial guidelines', 'btn-dark')}</p>`)}`;
  const box = `<div class="pg-box"><h2>Contact us</h2><p>News and stories<br><a href="mailto:${contacts.news}">${contacts.news}</a></p><p>The editor<br><a href="mailto:${contacts.editor}">${contacts.editor}</a></p></div>`;
  return pg.page('About us', 'About the Meon Valley Times', 'In the heart of your community.', main, pg.side(toc, box)).replace('class="wrap"', 'class="wrap about"');
}

/* ---------- Get the app (reached from the strip, house promotions, menu and footer) ---------- */
function appView() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), installed = isApp();
  const main = `${installed ? `<div class="app-done"><b>You&rsquo;re using the app.</b> Thanks for reading the Meon Valley Times.</div>` : `<p class="pg-btns"><button class="btn-dark" type="button" data-install-now>Install the app</button></p><p class="app-msg" role="status" hidden></p>`}
    ${pg.sec('app-why', 'Why install it?', pg.ticks(['It&rsquo;s free, and there&rsquo;s nothing to download from an app store.', 'The Meon Valley Times opens from your home screen like any other app, full screen.', 'Stories you save are kept on your phone to read without a signal.', 'It takes up almost no space, and you can remove it like any other app.']))}
    ${pg.sec('app-iphone', 'On an iPhone or iPad', `<ol class="app-steps"><li>Open this site in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow pointing up).</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>`)}
    ${pg.sec('app-android', 'On an Android phone', `<ol class="app-steps"><li>Open this site in <b>Chrome</b>.</li><li>Tap <b>Install the app</b> above, or open the <b>&#8942;</b> menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>`)}
    ${pg.sec('app-desktop', 'On a computer', `<p>In Chrome or Edge, click the install icon at the right of the address bar, or choose <b>Install Meon Valley Times</b> from the browser menu.</p>`)}`;
  const box = `<div class="pg-box"><img src="assets/img/icon-192.png" alt="" width="64" height="64"><h2>Also free</h2><p>Prefer email? Our weekly newsletter arrives every Friday.</p><a class="btn-line sm" href="#newsletter">Get the newsletter</a></div>`;
  return pg.page('Get the app', 'Get the Meon Valley Times app', ios ? 'Add the Meon Valley Times to your home screen in three taps.' : 'Local news one tap from your home screen. Free, with no app store needed.', main, pg.side([['app-why', 'Why install it?'], ['app-iphone', 'iPhone or iPad'], ['app-android', 'Android'], ['app-desktop', 'Computer']], box));
}

/* ---------- Meon Moments: "Celebrating valley life, one little moment at a time." ----------
   Reader thank-yous, milestones, achievements and tributes. Every moment is moderated before it
   appears: no automatic publishing, no comments, no accounts. One founding supporter (MOMENTS-PARTNER);
   no display advertising on the feature. #moments (landing), #m-<id> (one moment, for sharing),
   #share-moment (landing, scrolled to the submission form). */
const MM = () => MVT.moments;
const mmCat = id => MM().categories.find(c => c.id === id);
const mmSorted = () => [...MM().items].sort((a, b) => b.date.localeCompare(a.date));
const mmDate = d => `${+d.slice(8, 10)} ${MONTHS_L[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const plain = h => { const t = document.createElement('textarea'); t.innerHTML = h; return t.value; };
const mmUrl = m => location.href.split('#')[0] + '#m-' + m.id;
const mmShare = m => { const u = encodeURIComponent(mmUrl(m)), t = encodeURIComponent(plain(m.title) + ' | Meon Moments');
  return `<details class="mm-share"><summary>Share<span class="vh"> this moment</span></summary><div class="mm-share-menu">
    <a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a><a href="https://x.com/intent/post?url=${u}&amp;text=${t}" target="_blank" rel="noopener">X</a><button type="button" data-copy="${esc(mmUrl(m))}">Copy link</button></div></details>`; };
const mmCard = (m, big = false) => `<article class="mm-card mm-c-${m.cat}${m.img ? ' has-img' : ''}${big ? ' big' : ''}" data-cat="${m.cat}" data-village="${esc(m.village)}">
  ${m.img ? `<a class="mm-img" href="#m-${m.id}" tabindex="-1"><img src="${P(m.img)}" alt="${esc(m.alt || '')}" loading="lazy"></a>` : ''}
  <div class="mm-body"><p class="mm-cat"><span>${mmCat(m.cat).name}</span></p>
    <h3>${big ? m.title : `<a href="#m-${m.id}">${m.title}</a>`}</h3><p class="mm-text">${m.text}</p><p class="mm-from">${m.from}</p>
    <div class="mm-meta"><span class="mm-vil">${esc(m.village)}</span><time datetime="${m.date}">${mmDate(m.date)}</time>${mmShare(m)}</div>
    ${m.example ? '<p class="dev-only mm-ex">Fictional example moment, written to demonstrate the layout.</p>' : ''}</div></article>`;
// The founding supporter: full recognition on the landing page, a credit line elsewhere. Same placement.
function momentsPartner(compact = false) {
  const pl = plOf('MOMENTS-PARTNER'); if (!pl) return '';
  const b = pickBooking(pl, eligible(pl, {}).filter(x => x.kind === 'partner' && !usedAdv.has(x.advertiser)));
  if (!b) return preview() && !compact ? `<div class="partner-box pb-empty" data-placement="MOMENTS-PARTNER"><span><b>MOMENTS-PARTNER</b> · founding supporter · available</span>${invTag(pl, 'unsold, collapses')}</div>` : '';
  usedAdv.add(b.advertiser); const n = esc(b.advertiser);
  if (compact) return `<p class="mm-credit" data-placement="MOMENTS-PARTNER" data-booking="${b.id}">Meon Moments is proudly supported by <a href="${esc(b.url)}" rel="sponsored noopener">${n}</a>.${b.sample ? '<span class="cr-sample-inline">Illustrative sample</span>' : ''}</p>`;
  return `<aside class="mm-partner" data-placement="MOMENTS-PARTNER" data-booking="${b.id}" aria-label="Founding supporter">
    <div class="pb-logo tone-${b.logo.tone}" role="img" aria-label="${n} logo"><b>${esc(b.logo.text)}</b><small>${esc(b.logo.sub)}</small></div>
    <div class="mm-p-txt"><p class="pb-label">Supported by <b>${n}</b></p><p>Meon Moments is proudly supported by ${n}, helping us celebrate the people and communities that make the Meon Valley special.</p>
    <p class="pb-note">Our supporters have no say over which moments we publish. <a href="#advertise-with-us">About partnerships</a></p></div>
    <a class="btn-line sm" href="${esc(b.url)}" rel="sponsored noopener">Visit ${n}</a>${b.sample ? '<span class="cr-sample">Illustrative sample</span>' : ''}${invTag(pl, 'booked: ' + n)}</aside>`;
}
function momentsView() {
  const M = MM(), items = mmSorted();
  return `<div class="wrap mm-page"><header class="mm-hero"><div class="mm-hero-txt"><p class="crumb"><a href="#home">Home</a> &rsaquo; Meon Moments</p>
    <h1>Meon Moments</h1><p class="mm-strap">${M.strap}</p>
    <div class="mm-intro"><p>Life isn&rsquo;t always about the big headlines. Sometimes it&rsquo;s the little things that matter most.</p>
    <p>Perhaps someone returned your lost wallet, a neighbour went out of their way to help, your dog won first prize at the village show or someone special is celebrating a milestone.</p>
    <p>Whatever your moment, we&rsquo;d love to hear about it.</p><p class="mm-space">This is your space to celebrate, thank, recognise and remember.</p></div>
    <p class="pg-btns"><a class="btn-dark" href="#mm-share" data-jump="mm-share">Share your moment</a></p></div>
    ${photo('moment-anniversary', 'A couple in their late seventies laughing together over tea and cake in a cottage garden', 'mm-hero-img')}</header>
  ${momentsPartner()}
  <section class="w-sec mm-list" aria-label="Moments">
    <div class="mm-filters"><div class="mm-chips" role="group" aria-label="Filter by type of moment"><button type="button" class="chip" data-mmcat="" aria-pressed="true">All moments</button>${M.categories.map(c => `<button type="button" class="chip mm-chip mm-c-${c.id}" data-mmcat="${c.id}" aria-pressed="false">${c.name}</button>`).join('')}</div>
      <label class="mm-vsel"><span>Village</span><select id="mmVillage"><option value="">All villages</option>${villages.map(v => `<option>${esc(v)}</option>`).join('')}</select></label></div>
    <p class="mm-count" role="status" aria-live="polite">${items.length} moments</p>
    <div class="mm-grid">${items.map(m => mmCard(m)).join('')}</div>
    <div class="mm-none" hidden><p>No moments here yet.</p><a class="btn-line sm" href="#mm-share" data-jump="mm-share">Be the first to share one</a></div></section>
  <section class="w-sec mm-submit" id="mm-share">${wHead('Share your moment')}<div class="mm-submit-in">
    <div class="mm-submit-txt"><p>Thank someone, celebrate a milestone, remember someone special or share something that made you smile.</p>
      <dl class="mm-catlist">${M.categories.map(c => `<div class="mm-c-${c.id}"><dt>${c.name}</dt><dd>${c.desc}</dd></div>`).join('')}</dl>
      <p class="mm-mod">Every moment is read by our team before it appears, and we may edit it for length or clarity. Sharing a moment is free.</p>
      <div class="tally-note dev-only"><b>Tally form placeholder</b><span>The dedicated Meon Moments Tally form will sit here, feeding the Airtable MVT community content hub, where the newsroom moderates each moment before publication. The form beside this shows the fields it will collect.</span></div></div>
    <div class="cf-panel">${contribForm('moment', { types: ['moment'], topic: 'Meon Moments' })}</div></div></section></div>`;
}
function momentView(id) {
  const m = MM().items.find(x => x.id === id); if (!m) return momentsView();
  const same = mmSorted().filter(x => x !== m && x.cat === m.cat), more = [...same, ...mmSorted().filter(x => x !== m && x.cat !== m.cat)].slice(0, 3);
  return `<div class="wrap mm-page mm-single"><p class="crumb"><a href="#home">Home</a> &rsaquo; <a href="#moments">Meon Moments</a> &rsaquo; ${mmCat(m.cat).name}</p>
    <div class="mm-one">${mmCard(m, true)}</div>${momentsPartner(true)}
    <p class="pg-btns mm-one-btns"><a class="btn-dark" href="#share-moment">Share your moment</a><a class="btn-line" href="#moments">See all Meon Moments</a></p>
    <section class="w-sec">${wHead('More Meon Moments', '#moments', '', 'See all')}<div class="mm-grid">${more.map(x => mmCard(x)).join('')}</div></section></div>`;
}
const momentsHome = () => `<section class="w-sec mm-home" aria-labelledby="hMm"><div class="mm-home-head">
    <div><p class="eyebrow">Meon Moments</p><h2 id="hMm"><a href="#moments">${MM().strap}</a></h2><p>Thank-yous, milestones, proud moments and tributes from across the valley.</p></div>
    <p class="pg-btns"><a class="btn-dark sm" href="#share-moment">Share your moment</a><a class="btn-line sm" href="#moments">See all moments</a></p></div>
  <div class="mm-grid mm-grid-home">${mmSorted().slice(0, 4).map(m => mmCard(m)).join('')}</div>${momentsPartner(true)}</section>`;
function mmFilter() {
  const pg = main.querySelector('.mm-list'); if (!pg) return;
  const cat = pg.querySelector('[data-mmcat][aria-pressed="true"]')?.dataset.mmcat || '', v = $('#mmVillage')?.value || '';
  let n = 0; pg.querySelectorAll('.mm-card').forEach(c => { const on = (!cat || c.dataset.cat === cat) && (!v || c.dataset.village === v); c.hidden = !on; n += on; });
  pg.querySelector('.mm-count').textContent = `${n} ${n === 1 ? 'moment' : 'moments'}`; pg.querySelector('.mm-none').hidden = n > 0;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-mmcat]'); if (c) { c.parentNode.querySelectorAll('[data-mmcat]').forEach(b => b.setAttribute('aria-pressed', b === c)); mmFilter(); return; }
  const k = e.target.closest('[data-copy]'); if (k) { navigator.clipboard?.writeText(k.dataset.copy).then(() => toast('Link copied'), () => toast('Copy the address bar to share')); k.closest('details')?.removeAttribute('open'); }
});
document.addEventListener('change', e => { if (e.target.id === 'mmVillage') mmFilter(); });

/* ---------- Chrome: nav, menu, footer ---------- */
const NAV = [['home', 'Home'], ['news', 'News'], ['villages', 'Our villages'], ['local-life', 'Local life'], ['moments', 'Meon Moments'], ['whats-on', "What's on"], ['discover-local', 'Discover local']];
const NAV_OF = h => ['advertise', 'partnerships', 'community-projects', 'enquire', 'work-with-us'].includes(h) ? 'advertise-with-us' : h.startsWith('m-') || h === 'share-moment' ? 'moments' : h.startsWith('c-') ? NAV_OF(campaigns.find(c => c.id === h.slice(2))?.host || 'home') : h === 'photography' ? 'local-life' : h === 'village-in-focus' ? 'villages' : h.startsWith('s-') || h.startsWith('a-') ? 'news' : h.startsWith('v-') ? 'villages' : h.startsWith('t-') ? 'local-life' : h === 'add-business' || h.startsWith('community-groups') || h === 'find-your-people' || h.startsWith('g-') ? 'discover-local' : h;
$('#secLinks').innerHTML = NAV.map(([h, n]) => `<a href="#${h}" data-nav="${h}">${n}</a>`).join('');

$('#drawerBody').innerHTML = `
  <ul class="drawer-main">${NAV.map(([h, n]) => `<li><a href="#${h}">${n}<small>&rsaquo;</small></a></li>`).join('')}</ul>
  <h3>News categories</h3><ul class="vgrid">${sections.filter(s => !s.hidden && s.id !== 'news').map(s => `<li><a href="#s-${s.id}">${s.name}</a></li>`).join('')}</ul>
  <h3>Our villages</h3><ul class="vgrid">${villages.map(v => `<li><a href="${vLink(v)}">${esc(v)}</a></li>`).join('')}</ul>
  <h3>Local life</h3><ul>${liveThemes().map(t => `<li><a href="#t-${t.id}">${esc(t.name)}</a></li>`).join('')}<li><a href="#photography">Photography</a></li><li><a href="#village-in-focus">Village in focus</a></li></ul>
  <h3>Meon Moments</h3><ul><li><a href="#moments">All moments</a></li><li><a href="#share-moment">Share your moment</a></li></ul>
  <h3>More</h3><ul><li><a href="#newsletter">Newsletter</a></li><li><a href="#about">About us</a></li><li><a href="#advertise-with-us">Advertise with us</a></li><li><a href="#support">Support MVT</a></li><li><a href="#contact">Contact</a></li><li><a href="${contacts.guidelines}" rel="noopener">Editorial guidelines</a></li><li><a href="#app" data-install>Get the app</a></li></ul>`;

$('#footGrid').innerHTML = [
  ['News', [['All news', '#news'], ...sections.filter(s => !s.hidden && s.id !== 'news').slice(0, 7).map(s => [s.name, '#s-' + s.id])]],
  ['Our villages', [...areas.map(x => [x.name, '#villages']), ['All 21 villages', '#villages']]],
  ['Local life', [...liveThemes().map(t => [t.name, '#t-' + t.id]), ['Meon Moments', '#moments'], ['Photography', '#photography'], ['Village in focus', '#village-in-focus'], ["What's on", '#whats-on']]],
  ['Discover local', [['Business directory', '#discover-local'], ['Community groups', '#community-groups'], ['Find your people', '#find-your-people'], ['Add your business free', bizForm('menu')], ['Add your community group', groupForm('menu')], ['Advertise with us', '#advertise-with-us'], ['See your business on our website', 'visualiser.html']]],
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
const ANCHORS = ['newsletter', 'local', 'top'];
function render() {
  const h = location.hash.slice(1) || 'home';
  if (ANCHORS.includes(h)) { if (!main.innerHTML) main.innerHTML = home(); $('#newsletter').hidden = false; document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }); return; }
  // A link to a section on the page being read scrolls to it rather than changing page.
  const onPage = h && main.innerHTML && document.getElementById(h); if (onPage && main.contains(onPage) && onPage.matches('section[id]')) { onPage.scrollIntoView({ behavior: 'smooth' }); return; }
  // The old prototype form is retired: old links go straight to the live form.
  if (h === 'add-business') { location.replace(bizForm('old-link')); return; }
  let html; usedAdv = new Set(); topAd = '';
  if (h === 'home') html = home();
  else if (h === 'news') html = newsView();
  else if (h === 'villages') html = villagesView();
  else if (h === 'near-me') html = village ? villageView(slug(village)) : villagesView();
  else if (h.startsWith('v-')) html = villageView(h.slice(2));
  else if (h === 'local-life') html = localLifeView();
  else if (h.startsWith('t-')) html = themeView(h.slice(2));
  else if (h === 'photography') html = photographyView();
  else if (h === 'village-in-focus') html = vifView();
  else if (h.startsWith('c-')) html = campaignView(h.slice(2));
  else if (h === 'moments' || h === 'share-moment') html = momentsView();
  else if (h.startsWith('m-')) html = momentView(h.slice(2));
  else if (h === 'whats-on') html = eventsView();
  else if (h === 'saved') html = savedView();
  else if (h === 'app') html = appView();
  else if (h === 'support') html = supportView();
  else if (h === 'contact') html = contactView();
  // "Work with us" was renamed "Advertise with us" (Dec 2026); the old address still opens the page.
  else if (h === 'advertise-with-us' || h === 'work-with-us') html = workView();
  else if (h === 'enquire') html = enquireView();
  else if (h === 'advertise') html = advertiseView();
  else if (h === 'partnerships') html = partnershipsView();
  else if (h === 'community-projects') html = projectsView();
  else if (h === 'discover-local' || h === 'support-local') html = directoryView();
  else if (h === 'community-groups') html = directoryView('', 'groups');
  else if (h.startsWith('community-groups/')) { const c = h.slice(17); grpState = { q: '', cat: groupCats.some(x => x.id === c) ? c : '', vil: '', sort: 'az' }; html = directoryView('', 'groups'); }
  else if (h === 'find-your-people') html = fypView();
  else if (h.startsWith('g-')) html = guideView(h.slice(2));
  else if (h === 'inventory') html = inventoryView();
  else if (h === 'briefing') html = briefingView();
  else if (h === 'about') html = aboutView();
  else if (h === 'admin-listings') html = adminView();
  else if (h.startsWith('s-')) html = sectionView(h.slice(2));
  else if (h.startsWith('a-')) html = articleView(h.slice(2));
  else html = home();
  // Launched seasonal campaigns are highlighted on the page that hosts them.
  if (!h.startsWith('c-') && h !== 'home' && h !== 'local-life') { const cs = campStrip(h); if (cs) html = html.replace(/<\/header>/, '</header>' + cs.replace('camp-strip', 'camp-strip in-page')); }
  $('#topAd').innerHTML = topAd;
  main.innerHTML = html;
  initMaps();
  dirInit(); grpInit();
  $('#newsletter').hidden = !!main.querySelector('.nl-inline');
  $('#support-band').hidden = h === 'support' || h === 'about';
  const nk = NAV_OF(h); document.querySelectorAll('[data-nav],[data-tab]').forEach(el => { const k = el.dataset.nav || el.dataset.tab; el.toggleAttribute('aria-current', k === nk); if (k === nk) el.setAttribute('aria-current', 'page'); });
  const cur = document.querySelector('[data-nav][aria-current]'), sl = $('#secLinks');
  if (cur && sl.scrollWidth > sl.clientWidth) { const l = cur.offsetLeft - sl.offsetLeft; if (l < sl.scrollLeft || l + cur.offsetWidth > sl.scrollLeft + sl.clientWidth) sl.scrollLeft = l - 24; }
  navFade();
  const t = h.startsWith('a-') ? byId(h.slice(2))?.title : null;
  document.title = t ? t + ' | Meon Valley Times' : h === 'moments' ? 'Meon Moments | Meon Valley Times' : 'Meon Valley Times';
  window.scrollTo(0, 0);
  if (h === 'share-moment') setTimeout(() => document.getElementById('mm-share')?.scrollIntoView(), 80);
  if ((h.startsWith('g-') || dirJump) && $('#dl-guides')) setTimeout(() => $('#dl-guides').scrollIntoView(), 80);
  else if ((tabJump || h.startsWith('community-groups/')) && $('#dl-directory')) setTimeout(() => $('#dl-directory').scrollIntoView(), 80);
  dirJump = false; tabJump = false;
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
  else if (t.dataset.evf) { usedAdv = new Set(); main.innerHTML = eventsView(t.dataset.evf); }
  else if ('previewToggle' in t.dataset) { setPreview(!preview()); }
  else if (t.dataset.invsec) { usedAdv = new Set(); main.innerHTML = inventoryView(t.dataset.invsec); }
  else if ('openSearch' in t.dataset) { open('searchSheet'); $('#q').focus(); }
  else if (t.dataset.follow) { t.setAttribute('aria-pressed', 'true'); t.textContent = 'Following ' + t.dataset.follow; toast(`You'll get ${t.dataset.follow} stories first`); }
  else if ('share' in t.dataset) { navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => toast('Copy the address bar to share')); }
  else if (t.closest('.amounts')) { t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); e.preventDefault(); }
});
document.addEventListener('keydown', e => { const c = e.target.closest?.('#evCar'); if (c && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) c.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 260, behavior: 'smooth' }); });

/* Reader contribution form: open in place, switch type, send via Netlify Forms (same as the other prototype forms). */
const cfSync = f => {
  const k = f.querySelector('input[name=kind]:checked')?.value || f.elements.kind.value, c = CT[k];
  f.dataset.type = k; f.querySelector('.cf-hint').innerHTML = c.h; f.querySelector('[data-cf-m]').innerHTML = c.m; f.querySelector('[data-cf-b]').textContent = c.b;
  f.querySelectorAll('[data-only]').forEach(el => { const on = el.dataset.only.split(' ').includes(k); el.hidden = !on; el.querySelectorAll('input').forEach(i => i.disabled = !on); });
  const ph = f.elements.photo; ph.required = k === 'photo'; f.querySelector('[data-cf-f]').innerHTML = k === 'photo' ? 'Your photograph' : 'Add a photo <span>(optional)</span>';
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cf],[data-cf-close]'); if (!b) return;
  if ('cfClose' in b.dataset) { const w = b.closest('.cf-wrap'); if (w) { w.hidden = true; document.querySelectorAll(`[aria-controls="${w.id}"]`).forEach(x => x.setAttribute('aria-expanded', 'false')); document.querySelector(`[aria-controls="${w.id}"]`)?.focus(); } else b.closest('form').reset(); return; }
  const w = document.getElementById(b.getAttribute('aria-controls')); if (!w) return;
  const f = w.querySelector('form'), same = !w.hidden && b.getAttribute('aria-expanded') === 'true';
  document.querySelectorAll(`[aria-controls="${w.id}"]`).forEach(x => x.setAttribute('aria-expanded', String(x === b && !same)));
  if (same) { w.hidden = true; return; }
  if (f) { const r = f.querySelector(`input[name=kind][value="${b.dataset.cf}"]`); if (r) r.checked = true; cfSync(f); }
  w.hidden = false; w.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); (w.querySelector('input[name=kind]:checked') || w.querySelector('input:not([type=hidden]),textarea'))?.focus({ preventScroll: true });
});
document.addEventListener('change', e => {
  if (e.target.name !== 'kind' || !e.target.closest('[data-contrib]')) return;
  const f = e.target.closest('form'), w = f.closest('.cf-wrap'); cfSync(f);
  if (w) document.querySelectorAll(`[aria-controls="${w.id}"]`).forEach(x => x.setAttribute('aria-expanded', String(x.dataset.cf === e.target.value)));
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.matches('[data-contrib]')) return;
  e.preventDefault();
  const err = f.querySelector('.cf-err'), file = f.elements.photo.files[0];
  err.textContent = '';
  if (file && (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 8 * 1024 * 1024)) { err.textContent = 'Please choose a JPG or PNG photo of 8MB or less.'; f.elements.photo.focus(); return; }
  if (!f.checkValidity()) { err.textContent = 'Please fill in the highlighted fields and tick the permission box.'; f.classList.add('tried'); f.querySelector(':invalid')?.focus(); return; }
  const k = f.dataset.type, btn = f.querySelector('[data-cf-b]'); btn.disabled = true; btn.textContent = 'Sending…';
  const done = ok => { f.outerHTML = `<div class="cf-done" role="status" tabindex="-1"><h3>${ok ? 'Thank you, it&rsquo;s with the newsdesk' : 'Thank you'}</h3><p>${ok ? `We read everything that comes in. If we use your ${CT[k].n.toLowerCase()}, we may get in touch first using the email address you gave.` : `Sorry, we couldn&rsquo;t send your message just now. Please email it to <a href="mailto:${contacts.news}">${contacts.news}</a> instead.`}</p></div>`; };
  fetch('/', { method: 'POST', body: new FormData(f) }).then(r => done(r.ok)).catch(() => done(false));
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
/* Newsletter sign-ups are sent to the Netlify form "newsletter-signup" (no mailing-list service is connected yet).
   The thank-you message only shows once the sign-up has been received. */
function nlSend(f, msg, src) {
  const email = f.querySelector('input[type=email]').value, lists = [...f.querySelectorAll('.chips label')].filter(l => l.querySelector('input').checked).map(l => l.textContent.trim()).join(', ');
  const btn = f.querySelector('button'); if (btn) btn.disabled = true;
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'newsletter-signup', email, lists: lists || 'Weekly newsletter (Fridays)', source: src || 'footer' }).toString() })
    .then(r => { if (!r.ok) throw 0; f.reset(); msg.textContent = 'Thank you. You’re signed up.'; })
    .catch(() => { msg.textContent = 'Sorry, that didn’t work. Please try again later.'; })
    .finally(() => { if (btn) btn.disabled = false; });
}
$('#nlForm').addEventListener('submit', e => { e.preventDefault(); nlSend(e.target, $('#nlMsg'), 'footer'); });
document.addEventListener('submit', e => { if (!e.target.matches('.nl-inline')) return; e.preventDefault(); nlSend(e.target, e.target.querySelector('.form-msg'), e.target.dataset.nl); });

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
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
// Install prompt: phones only, never on the first page view, never over the article being read on desktop.
window.addEventListener('hashchange', () => { const n = Number(sessionStorage.getItem('mvtViews') || 0) + 1; sessionStorage.setItem('mvtViews', n); if (n === 3 && !VIZ && !standalone && !store.get('installDismissed', false) && window.innerWidth < 641) $('#install').hidden = false; });
// Any "Get the app" link: use the browser's own install prompt where it exists, otherwise show the how-to page.
const doInstall = () => { if (deferred) { deferred.prompt(); deferred.userChoice?.then(c => { if (c.outcome === 'accepted') toast('Installing the Meon Valley Times'); }); deferred = null; return true; } return false; };
document.addEventListener('click', e => {
  if (e.target.closest('[data-app-hide]')) { store.set('appStripHidden', true); e.target.closest('.app-strip').remove(); toast('Hidden. You can always find the app in the menu.'); return; }
  if (e.target.closest('[data-install-now]')) { if (!doInstall()) { const m = $('.app-msg'); m.hidden = false; m.textContent = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'On iPhone, follow the three steps below in Safari.' : 'Your browser didn\u2019t offer an install button here. Follow the steps below for your device.'; } return; }
  const a = e.target.closest('[data-install]'); if (!a) return;
  e.preventDefault(); if (!doInstall()) location.hash = '#app';
});
window.addEventListener('appinstalled', () => { deferred = null; document.querySelectorAll('.app-strip,.slot-house[data-house="app"]').forEach(x => x.remove()); });
$('#installX').onclick = () => { $('#install').hidden = true; store.set('installDismissed', true); };
$('#installGo').onclick = () => { if (!doInstall()) location.hash = '#app'; $('#install').hidden = true; };
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}

/* Preview mode: outlines every commercial position with its reference (for demonstrating the inventory). */
function setPreview(on) { document.documentElement.classList.toggle('inv', on); try { sessionStorage.setItem('mvtPreview', on ? '1' : ''); } catch {} $('#previewBtn').textContent = on ? 'Hide development view' : 'Show development view'; render(); }
if (/[?&]preview=(ads|dev)/.test(location.search) || sessionStorage.getItem('mvtPreview')) document.documentElement.classList.add('inv');
$('#previewBtn').textContent = preview() ? 'Hide development view' : 'Show development view';
$('#previewBtn').onclick = () => setPreview(!preview());

setVillageLabel();
render();
// The placement visualiser redraws the page after adding a preview booking.
window.MVT_RENDER = render;
}
