/* =====================================================================
   Commercial placements: the one place to configure advertising and partnerships.
   ---------------------------------------------------------------------
   PROTOTYPE ONLY. Every advertiser and partner below is a fictional sample business,
   shown to demonstrate the inventory. No real business has agreed to advertise.

   Three lists, designed to map onto a CMS or an ad server later:
     formats     standard display sizes, with the separate mobile size used for each
     placements  every commercial position on the site, each with a unique reference (id)
     bookings    what is booked into a placement: display adverts and section partners

   Rules applied by the site (assets/js/app.js, slot() and partnerBox()):
     - a booking shows only if active, inside its start/end dates and matching the page
       (section, village, article category);
     - the same advertiser is never shown twice on one page (a later position falls back to
       its house promotion, or collapses);
     - "exclusive" placements show their highest-priority booking; "rotating" placements
       pick one eligible booking per page view, weighted by priority;
     - no advertising appears on articles marked sensitive (serious crime, abuse,
       bereavement, safeguarding), whatever the booking says;
     - an unsold placement shows its house promotion if it has one, otherwise collapses.
   Not built yet: impression and click reporting, scheduling from a booking system, payment.
   ===================================================================== */
window.MVT_ADS = (() => {
  /* desktop / mobile: the size the creative is built to, [width, height] in pixels, or null where the
     format has no fixed size. creative: what an advertiser or partner supplies. */
  const formats = {
    'super-leaderboard': { name: 'Super leaderboard', desktop: [970, 90], mobile: [320, 100],
      creative: 'Two artworks: 970×90 for desktop and 320×100 for mobile. JPG, PNG or GIF, up to 150 KB each, plus a link. Or send a photo, headline, short line and button text and we build it in our template.' },
    leaderboard: { name: 'Leaderboard', desktop: [728, 90], mobile: [320, 100],
      creative: 'Two artworks: 728×90 for desktop and 320×100 for mobile. JPG, PNG or GIF, up to 150 KB each, plus a link. Or send a photo, headline, short line and button text and we build it in our template.' },
    mrec: { name: 'Medium rectangle', desktop: [300, 250], mobile: [300, 250],
      creative: 'One 300×250 artwork, used on desktop and mobile. JPG, PNG or GIF, up to 150 KB, plus a link. Or send a photo, headline, short line and button text and we build it in our template.' },
    'mobile-banner': { name: 'Mobile banner', desktop: null, mobile: [320, 50],
      creative: 'One 320×50 artwork. JPG, PNG or GIF, up to 50 KB, plus a link.' },
    partner: { name: 'Section partner recognition', desktop: null, mobile: null, note: 'Logo, name, short description and link. No fixed pixel size.',
      creative: 'Logo (SVG, or PNG at least 400 pixels wide), business name, a description of up to 120 characters and a link. Shown as "Supported by". Partners have no say over editorial content.' },
    profile: { name: 'Enhanced business profile', desktop: null, mobile: null, note: 'A directory card in the standard layout. No fixed pixel size.',
      creative: 'Business name, a one-line description, opening hours, village, an offer for readers (optional) and a link. Labelled "Enhanced profile".' },
    'featured-listing': { name: 'Featured listing', desktop: null, mobile: null, note: 'An event card in the standard layout. No fixed pixel size.',
      creative: 'Event name, date, time, venue, price and a link. Labelled "Featured listing" and "Advertisement".' },
    'ad-feature': { name: 'Advertisement feature', desktop: null, mobile: null, note: 'A full article page. No fixed pixel size.',
      creative: 'A brief, facts and photographs (at least 1600 pixels wide). Written with the business and produced separately from the newsroom. Labelled "Advertisement feature" and "Paid for by".' },
  };

  /* The four kinds of opportunity, kept distinct everywhere the inventory is shown. */
  const opportunities = {
    advertising: { name: 'Advertising', desc: 'Display adverts, featured listings and advertisement features, labelled "Advertisement".' },
    profile: { name: 'Enhanced business profiles', desc: 'A fuller listing in Discover local, the business directory.' },
    section: { name: 'Section partnerships', desc: 'One partner recognised on a section, guide or village page, labelled "Supported by".' },
    initiative: { name: 'Initiative sponsorship', desc: 'Supporting a community initiative, campaign or competition, labelled "Supported by".' },
  };

  const SITE = window.MVT;
  const slug = SITE.slug;

  /* ---------- Placements ----------
     id        unique reference used everywhere (site markup, inventory, visualiser)
     page      the page or page template it belongs to
     section   website section (home, news, villages, local-life, whats-on, discover-local, article)
     village / category   set where the placement is tied to one
     position  where it sits on the page
     type      exclusive or rotating
     house     house promotion shown when unsold (newsletter, listing, contribute), or null to collapse */
  const placements = [];
  const add = (id, o) => placements.push({ id, type: 'rotating', house: null, ...o });

  // Homepage
  add('HOME-TOP-SLB', { name: 'Homepage premium leaderboard', page: 'Home', section: 'home', position: 'Top of the homepage, above the Meon Valley Times masthead', format: 'super-leaderboard', type: 'exclusive' });
  add('HOME-RAIL-MREC-1', { name: 'Homepage sidebar rectangle', page: 'Home', section: 'home', position: 'Right-hand column, between News in brief and Most read', format: 'mrec' });
  add('HOME-MID-LB', { name: 'Homepage mid-page banner', page: 'Home', section: 'home', position: 'Between the news and the Local life and community sections', format: 'leaderboard' });
  add('HOME-RAIL-MREC-2', { name: 'Homepage lower sidebar rectangle', page: 'Home', section: 'home', position: 'Beside Discover local businesses, lower down the page', format: 'mrec', house: 'newsletter' });

  // Article template (applies to every article unless it is marked sensitive)
  add('ART-RAIL-MREC', { name: 'Article sidebar rectangle', page: 'Article', section: 'article', position: 'Right-hand column on desktop, after the article on mobile', format: 'mrec', house: 'app' });
  add('ART-INLINE-MREC', { name: 'In-article advertisement', page: 'Article', section: 'article', position: 'Between paragraphs, after the third paragraph of longer articles', format: 'mrec' });
  add('ART-AFTER-LB', { name: 'After-article banner', page: 'Article', section: 'article', position: 'Below the article, before More from the valley', format: 'leaderboard', house: 'contribute' });

  // Section template: every News category, Local life theme, Discover local guide and What's on
  const sectionSet = (prefix, key, name, section, extra = {}) => {
    add(`${prefix}-${key}-PARTNER`, { name: `${name}: headline partner`, page: name, section, position: 'Under the page introduction', format: 'partner', type: 'exclusive', ...extra });
    add(`${prefix}-${key}-LB`, { name: `${name}: banner`, page: name, section, position: 'After the first block of stories or listings', format: 'leaderboard', ...extra });
    add(`${prefix}-${key}-MREC`, { name: `${name}: sidebar rectangle`, page: name, section, position: 'Right-hand column on desktop', format: 'mrec', house: 'app', ...extra });
    add(`${prefix}-${key}-LB-2`, { name: `${name}: lower banner`, page: name, section, position: 'Further down longer pages', format: 'leaderboard', ...extra });
  };
  for (const s of SITE.sections.filter(s => !s.hidden)) sectionSet('NEWS', s.id.toUpperCase(), s.name, 'news', { category: s.id });
  for (const t of SITE.themes) sectionSet('LL', t.id.toUpperCase(), t.name, 'local-life', { theme: t.id });
  for (const g of SITE.guides) sectionSet('DL', g.id.toUpperCase(), g.name, 'discover-local', { guide: g.id });
  sectionSet('DL', 'HUB', 'Discover local', 'discover-local');
  sectionSet('WO', 'HUB', "What's on", 'whats-on');
  // Villages: each of the 21 village pages has its own independently bookable set
  for (const v of SITE.villages) sectionSet('VIL', slug(v).toUpperCase(), v, 'villages', { village: v });
  add('VIL-HUB-LB', { name: 'Our villages: banner', page: 'Our villages', section: 'villages', position: 'Below the list of villages', format: 'leaderboard', house: 'listing' });
  add('VIF-PARTNER', { name: 'Village in focus: partner', page: 'Village in focus', section: 'villages', position: 'With each Village in focus feature', format: 'partner', type: 'exclusive' });

  // Meon Moments: one founding supporter, recognised under the introduction and credited in the homepage feature.
  // A community contribution, not display advertising: no banners or rectangles on Meon Moments.
  add('MOMENTS-PARTNER', { name: 'Meon Moments: founding supporter', page: 'Meon Moments', section: 'moments', position: 'Under the Meon Moments introduction, with a credit line in the homepage Meon Moments feature', format: 'partner', type: 'exclusive' });

  // Calendar photography competition: category and prize partners (the headline partner is LL-CALENDAR-PARTNER)
  for (const [k, n] of [['U16', 'Under-16 category partner'], ['16PLUS', 'Age 16 and over category partner'], ['PRIZE', 'Prize partner']])
    add(`LL-CALENDAR-${k}-PARTNER`, { name: `Calendar competition: ${n}`, page: SITE.themes.find(t => t.id === 'calendar').name, section: 'local-life', position: k === 'PRIZE' ? 'With the prizes' : 'With the category details', format: 'partner', type: 'exclusive', theme: 'calendar' });

  // Seasonal campaigns: one partner, banner and rectangle per campaign, using the same components.
  // Remembrance (ads: false) has none. Positions only appear while a campaign is launched.
  for (const c of SITE.campaigns.filter(c => c.ads)) {
    const k = `CAMP-${c.id.toUpperCase()}`, o = { page: c.name, section: 'campaigns', campaign: c.id };
    add(`${k}-PARTNER`, { name: `${c.name}: campaign partner`, position: 'Under the campaign introduction', format: 'partner', type: 'exclusive', ...o });
    add(`${k}-LB`, { name: `${c.name}: banner`, position: 'Between the campaign content blocks', format: 'leaderboard', ...o });
    add(`${k}-MREC`, { name: `${c.name}: sidebar rectangle`, position: 'Right-hand column on desktop', format: 'mrec', house: 'app', ...o });
  }

  // Directory, What's on and article products that appear in the page's own layout rather than as a slot.
  add('DL-LISTING-ENHANCED', { name: 'Enhanced business profile', page: 'Discover local', section: 'discover-local', position: 'In the Discover local directory and its guides, marked Enhanced profile, with an offer for readers', format: 'profile', type: 'rotating' });
  add('WO-FEATURED-EVENT', { name: "What's on: featured event listing", page: "What's on", section: 'whats-on', position: 'In the Featured events row near the top of What\u2019s on', format: 'featured-listing' });
  add('ART-AD-FEATURE', { name: 'Advertisement feature', page: 'Article', section: 'article', position: 'A full article page, listed with the news and clearly labelled as paid content', format: 'ad-feature' });

  /* ---------- What each placement is, where it shows and when ----------
     opportunity  one of the four kinds above
     route        the page the visualiser and inventory open to show it (site address after #)
     devices      where it appears: both, desktop or mobile
     conditions   when it appears, where that is not always */
  const initiativeThemes = ['greener', 'heroes', 'calendar', 'young', 'awards']; // community initiatives with their own partner
  const sampleArticle = 'bw-lidl', sampleAdFeature = 'partner-chalk-stream';
  for (const p of placements) {
    const f = p.format, partnerish = f === 'partner';
    p.opportunity = f === 'profile' ? 'profile'
      : !partnerish ? 'advertising'
      : (p.section === 'campaigns' || p.section === 'moments' || p.id === 'VIF-PARTNER' || initiativeThemes.includes(p.theme)) ? 'initiative' : 'section';
    p.route = p.id === 'ART-AD-FEATURE' ? 'a-' + sampleAdFeature
      : p.section === 'home' ? 'home'
      : p.section === 'article' ? 'a-' + sampleArticle
      : p.category ? 's-' + p.category
      : p.theme ? 't-' + p.theme
      : p.guide ? 'g-' + p.guide
      : p.section === 'discover-local' ? 'discover-local'
      : p.section === 'whats-on' ? 'whats-on'
      : p.village ? 'v-' + slug(p.village)
      : p.id === 'VIF-PARTNER' ? 'village-in-focus'
      : p.section === 'villages' ? 'villages'
      : p.section === 'moments' ? 'moments'
      : p.campaign ? 'c-' + p.campaign : 'home';
    const fm = formats[f];
    p.devices = fm.desktop || !fm.mobile ? (fm.mobile || !fm.desktop ? 'both' : 'desktop') : 'mobile';
    const c = [];
    if (/-LB-2$/.test(p.id)) c.push('Only on longer pages (more than six stories or listings)');
    if (p.id === 'ART-INLINE-MREC') c.push('Only in longer articles');
    if (p.section === 'article' && p.id !== 'ART-AD-FEATURE') c.push('Never on sensitive stories (serious crime, abuse, bereavement, safeguarding)');
    if (p.campaign) c.push('Only while the campaign is running');
    if (p.category && f !== 'partner' && !SITE.sections.find(s => s.id === p.category)?.aggregate && !SITE.articles.some(x => x.cats.includes(p.category))) c.push('Appears once this category has stories of its own');
    if (p.id === 'MOMENTS-PARTNER') c.push('No display advertising on Meon Moments');
    if (p.theme && (t => t.status !== 'live' && !t.group)(SITE.themes.find(t => t.id === p.theme))) c.push('Section in development: appears when it launches');
    p.conditions = c;
  }

  /* ---------- Customer-facing showcase ----------
     The simple "See your business on our website" page (visualiser.html) presents the inventory above as a
     few understandable opportunities. Each example points at an existing placement id, so the simple page and
     the detailed internal view (placements.html) always use the same configuration. Nothing here adds,
     renames or changes a placement; examples whose placement does not exist are left out.
     pick      optional second choice (village, section, guide or campaign): [key, label, group?]
     examples  (key) => [[placement id, plain-English name], ...] */
  const VKEY = v => slug(v).toUpperCase();
  const showcase = [
    { id: 'front-page', name: 'Front page advertising', img: 'assets/img/photos/street.jpg',
      short: 'Be seen on our homepage, where most readers start.',
      desc: 'Your advert on the Meon Valley Times homepage, alongside the latest local news. Choose the banner at the very top, above our masthead, or a position further down the page.',
      examples: () => [['HOME-TOP-SLB', 'Banner at the top of the homepage'], ['HOME-MID-LB', 'Banner between the news'], ['HOME-RAIL-MREC-1', 'Advert beside the news']] },
    { id: 'village', name: 'Village page advertising', img: 'assets/img/photos/village.jpg',
      short: 'Reach people following news from your own village.',
      desc: 'Each of our 21 villages has its own page of local news, events and businesses. Advertise on the page for your village, or the villages you serve.',
      pick: { label: 'Choose a village', def: 'BISHOPS-WALTHAM', options: SITE.villages.map(v => [VKEY(v), v]) },
      examples: k => [[`VIL-${k}-LB`, 'Banner on the village page'], [`VIL-${k}-MREC`, 'Advert beside the village news']] },
    { id: 'news', name: 'News and section advertising', img: 'assets/img/photos/council.jpg',
      short: 'Appear alongside the news and sections readers follow.',
      desc: 'Advertise on a news section or on What&rsquo;s on, or within our news stories. Adverts never appear on sensitive stories.',
      pick: { label: 'Choose a section', def: 'NEWS-NEWS', options: [...SITE.sections.filter(s => !s.hidden && s.id !== 'crime').map(s => ['NEWS-' + s.id.toUpperCase(), s.name]), ['WO-HUB', "What's on"]] },
      examples: k => [[`${k}-LB`, 'Banner on the section page'], [`${k}-MREC`, 'Advert beside the stories'], ['ART-INLINE-MREC', 'Advert within a news story']] },
    { id: 'guide', name: 'Guide sponsorship', img: 'assets/img/photos/chalk-stream.jpg',
      short: 'Support a Discover local guide that readers use to find local businesses.',
      desc: 'Become the named supporter of one of our Discover local guides. Your business is recognised under the guide introduction as &ldquo;Supported by&rdquo;. One supporter per guide.',
      pick: { label: 'Choose a guide', def: 'FOOD', options: [...SITE.guides.map(g => [g.id.toUpperCase(), g.name]), ['HUB', 'Discover local (all guides)']] },
      examples: k => [[`DL-${k}-PARTNER`, 'Guide supporter'], [`DL-${k}-LB`, 'Banner in the guide']] },
    { id: 'moments', name: 'Meon Moments sponsorship', img: 'assets/img/photos/moment-volunteer.jpg',
      short: 'Help celebrate the thank-yous and milestones of valley life.',
      desc: 'Meon Moments shares readers&rsquo; thank-yous, milestones and little moments of valley life. One founding supporter is recognised under the introduction and credited in the homepage feature. There is no display advertising on Meon Moments.',
      examples: () => [['MOMENTS-PARTNER', 'Founding supporter']] },
    { id: 'campaigns', name: 'Seasonal campaigns and community initiatives', img: 'assets/img/photos/carols.jpg',
      short: 'Get behind a seasonal campaign or a community initiative.',
      desc: 'Support one of our seasonal campaigns, such as Christmas dining, or a community initiative such as A greener Meon Valley. Partners are recognised as &ldquo;Supported by&rdquo; and have no say over our journalism.',
      pick: { label: 'Choose a campaign or initiative', def: 'CAMP-CHRISTMAS-DINING', options: [
        ...SITE.campaigns.filter(c => c.ads).map(c => ['CAMP-' + c.id.toUpperCase(), c.name, 'Seasonal campaigns']),
        ...initiativeThemes.map(t => SITE.themes.find(x => x.id === t)).filter(Boolean).map(t => ['LL-' + t.id.toUpperCase(), t.name, 'Community initiatives']),
        ['VIF', 'Village in focus', 'Community initiatives']] },
      examples: k => [[`${k}-PARTNER`, 'Campaign or initiative partner'], [`${k}-LB`, 'Banner on the page']] },
    { id: 'profile', name: 'Enhanced business profiles', img: 'assets/img/ads/bakery.jpg',
      short: 'Stand out in Discover local, our business directory.',
      desc: 'A fuller listing in Discover local, with your opening hours, village and an offer for readers. Every business can list for free; an enhanced profile helps you stand out.',
      examples: () => [['DL-LISTING-ENHANCED', 'Enhanced profile in the directory']] },
  ].map(o => ({ ...o, examplesFor(k) { return o.examples(k).filter(([id]) => placements.some(p => p.id === id)); } }));

  /* ---------- Bookings (fictional samples) ----------
     kind        display (labelled Advertisement) or partner (labelled Supported by)
     placements  placement ids this booking can fill
     categories / villages   optional extra targeting by article category or village
     desktopArt / mobileArt  finished artwork files when supplied; otherwise the creative fields
                             below are composed into a banner in the site's ad template */
  const img = n => `assets/img/ads/${n}.jpg`;
  const b = (o) => ({ kind: 'display', label: 'Advertisement', active: true, priority: 1, start: '2026-12-01', end: '2027-01-31', sample: true, desktopArt: null, mobileArt: null, url: '#', ...o });
  const bookings = [
    b({ id: 'BK-001', advertiser: 'Chalk Stream Kitchen', placements: ['HOME-TOP-SLB', 'DL-FOOD-LB'], priority: 3, creative: { img: img('chalk-stream'), head: 'Sunday roasts by the river', sub: 'Local beef, Hambledon veg, Swanmore bread. Book for Sundays in December.', cta: 'Book a table', tone: 'green' } }),
    b({ id: 'BK-002', advertiser: 'Square Flowers', placements: ['HOME-RAIL-MREC-1', 'WO-HUB-LB', 'VIL-WICKHAM-LB', 'CAMP-FESTIVE-EVENTS-LB'], priority: 2, creative: { img: img('florist'), head: 'Christmas wreaths, made in Wickham', sub: 'Order by 18 December for collection.', cta: 'Order a wreath', tone: 'red' } }),
    b({ id: 'BK-003', advertiser: 'Hillside Builders', placements: ['HOME-MID-LB', 'DL-HOMES-LB', 'DL-HUB-LB-2', 'LL-HEROES-LB'], priority: 2, creative: { img: img('builder'), head: 'Extensions and restorations, done properly', sub: 'Flint, brick and oak. Free home survey across the valley.', cta: 'Book a survey', tone: 'slate' } }),
    b({ id: 'BK-004', advertiser: 'Meon Accountancy', placements: ['ART-RAIL-MREC', 'VIL-WICKHAM-MREC', 'LL-HEROES-MREC'], categories: ['business', 'council', 'news', 'education', 'environment', 'sport', 'opinion', 'goodnews'], creative: { img: img('accountant'), head: 'Self-assessment, sorted', sub: 'Free 20-minute tax review in Wickham before 31 January.', cta: 'Book a review', tone: 'navy' } }),
    b({ id: 'BK-005', advertiser: 'Downland Motors', placements: ['ART-INLINE-MREC', 'DL-HUB-LB'], creative: { img: img('garage'), head: 'Winter car check, £25', sub: 'Tyres, battery, lights and fluids. Droxford.', cta: 'Book your check', tone: 'slate' } }),
    b({ id: 'BK-006', advertiser: 'The Corner Bakehouse', placements: ['ART-AFTER-LB', 'DL-FOOD-MREC'], priority: 1, creative: { img: img('bakery'), head: 'Sourdough since 1976', sub: 'Fresh every morning, Tuesday to Saturday, Swanmore.', cta: 'See this week’s bakes', tone: 'olive' } }),
    b({ id: 'BK-007', advertiser: 'Meon Garden Centre', placements: ['LL-NOSTALGIA-LB', 'DL-HOMES-MREC', 'VIL-DROXFORD-LB'], priority: 2, creative: { img: img('garden'), head: 'Real Christmas trees, delivered free locally', sub: 'Nordmann firs, logs and wreaths. West Meon.', cta: 'Choose your tree', tone: 'green' } }),
    b({ id: 'BK-008', advertiser: 'The Drovers Arms', placements: ['DL-FOOD-LB', 'WO-HUB-MREC', 'VIL-WEST-MEON-LB', 'LL-NOSTALGIA-LB'], priority: 2, creative: { img: img('pub'), head: 'Log fires, local ales, quiz on Thursdays', sub: 'Village pub with rooms, West Meon.', cta: 'See our menu', tone: 'olive' } }),
    b({ id: 'BK-009', advertiser: 'Valley Vets', placements: ['DL-HUB-MREC'], creative: { img: img('vet'), head: 'New puppy? First health check free', sub: 'Small animal and equine care, 24-hour emergency line.', cta: 'Register your pet', tone: 'navy' } }),
    // An expired booking, to show that dates are respected (it never displays).
    b({ id: 'BK-010', advertiser: 'Square Flowers', placements: ['HOME-TOP-SLB'], start: '2026-11-01', end: '2026-11-30', priority: 9, creative: { img: img('florist'), head: 'Autumn bouquets', sub: '', cta: 'Shop', tone: 'red' } }),

    // Section and initiative partners (labelled "Supported by"; editorially independent)
    b({ id: 'PT-001', kind: 'partner', label: 'Supported by', advertiser: 'The Corner Bakehouse', placements: ['LL-NOSTALGIA-PARTNER'], logo: { text: 'The Corner Bakehouse', sub: 'Swanmore · since 1976', tone: 'olive' }, desc: 'A family bakery in Swanmore, baking for the village for fifty years.' }),
    b({ id: 'PT-002', kind: 'partner', label: 'Supported by', advertiser: 'Chalk Stream Kitchen', placements: ['DL-FOOD-PARTNER'], logo: { text: 'Chalk Stream Kitchen', sub: 'Droxford', tone: 'green' }, desc: 'Riverside kitchen serving food sourced within ten miles of the Meon.' }),
    b({ id: 'PT-003', kind: 'partner', label: 'Supported by', advertiser: 'Meon Garden Centre', placements: ['DL-HOMES-PARTNER'], logo: { text: 'Meon Garden Centre', sub: 'West Meon', tone: 'green' }, desc: 'Plants, logs and garden advice from a family-run nursery.' }),
    b({ id: 'PT-004', kind: 'partner', label: 'Supported by', advertiser: 'Valley Vets', placements: ['LL-HEROES-PARTNER'], logo: { text: 'Valley Vets', sub: 'Swanmore', tone: 'navy' }, desc: 'Small animal and equine vets based in Swanmore.' }),
    b({ id: 'PT-005', kind: 'partner', label: 'Supported by', advertiser: 'The Drovers Arms', placements: ['WO-HUB-PARTNER'], logo: { text: 'The Drovers Arms', sub: 'West Meon', tone: 'olive' }, desc: 'Village pub and community venue.' }),
    b({ id: 'PT-006', kind: 'partner', label: 'Supported by', advertiser: 'Meon Accountancy', placements: ['DL-HUB-PARTNER'], logo: { text: 'Meon Accountancy', sub: 'Wickham', tone: 'navy' }, desc: 'Accountants to local sole traders and family firms.' }),
    b({ id: 'PT-007', kind: 'partner', label: 'Supported by', advertiser: 'Hillside Builders', placements: ['VIF-PARTNER'], logo: { text: 'Hillside Builders', sub: "Bishop's Waltham", tone: 'slate' }, desc: 'Builders restoring flint and brick homes across the valley.' }),
    b({ id: 'PT-008', kind: 'partner', label: 'Supported by', advertiser: 'The Drovers Arms', placements: ['CAMP-CHRISTMAS-DINING-PARTNER'], start: '2026-11-01', end: '2026-12-31', logo: { text: 'The Drovers Arms', sub: 'West Meon', tone: 'olive' }, desc: 'Village pub serving Christmas lunches through December.' }),
    b({ id: 'PT-009', kind: 'partner', label: 'Supported by', advertiser: 'Valley Vets', placements: ['MOMENTS-PARTNER'], start: '2026-12-01', end: '2027-11-30', logo: { text: 'Valley Vets', sub: 'Swanmore', tone: 'navy' }, desc: 'Founding supporter of Meon Moments.' }),
  ];

  const house = {
    newsletter: { head: 'Local news, straight to your inbox', sub: 'Our free weekly newsletter arrives every Friday.', cta: 'Subscribe free', href: '#newsletter' },
    listing: { head: 'Add your business for free', sub: 'Help local people find you in Discover local.', cta: 'Add your business', href: 'https://tally.so/r/xVdEeE?source=our-villages' },
    app: { head: 'Get the Meon Valley Times app', sub: 'Free. Local news one tap from your home screen, with stories saved to read offline.', cta: 'Get the app', href: '#app', install: true },
    contribute: { head: 'Got a story?', sub: 'Tell us what’s happening in your village. We read everything.', cta: 'Contact the newsdesk', href: 'mailto:newsdesk@meonvalleytimes.co.uk' },
  };

  const reporting = { impressions: false, clicks: false, note: 'Not built. Placement and booking ids are written onto each slot (data-placement, data-booking) so an analytics or ad server can count them later.' };

  return { formats, opportunities, placements, bookings, house, reporting, showcase };
})();
