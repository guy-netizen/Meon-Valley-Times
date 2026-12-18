/* Prototype content.
   Headlines, dates and excerpts are taken from meonvalleytimes.co.uk (6 Dec 2026).
   Article bodies, events beyond the first three, partners and adverts are sample copy. */
window.MVT = (() => {
  const SITE = 'https://meonvalleytimes.co.uk';

  // News categories, as on the live site (Business, Crime, Education, Environment, Good News, Leisure,
  // Opinion, Spotlight, Sport, News in Brief). They live inside News, not in the main navigation.
  const sections = [
    // aggregate: Latest news has no stories of its own; it lists the newest stories from every news category.
    { id: 'news', name: 'Latest news', desc: 'Everything happening across the Meon Valley', aggregate: true },
    { id: 'crime', name: 'Crime and courts', desc: 'Police, courts and community safety' },
    { id: 'council', name: 'Council and planning', desc: 'Decisions that shape where we live' },
    { id: 'environment', name: 'Environment', desc: 'Downs, rivers, wildlife and climate' },
    { id: 'education', name: 'Schools and education', desc: 'Schools, colleges and young people' },
    { id: 'business', name: 'Business news', desc: 'Local firms, jobs and the high street' },
    { id: 'sport', name: 'Sport', desc: 'Clubs, fixtures and results' },
    { id: 'opinion', name: 'Opinion', desc: 'Columns and letters from readers' },
    { id: 'spotlight', name: 'In the Spotlight', desc: 'Our pick of the stories worth your time' },
    { id: 'brief', name: 'News in brief', desc: 'The shorter stories, at a glance' },
    // Live-site categories kept as tags; their stories appear under Local life and in News.
    { id: 'goodnews', name: 'Good news', desc: 'Kindness, milestones and community wins', hidden: true },
    { id: 'leisure', name: 'Leisure', desc: 'Days out, clubs, arts and entertainment', hidden: true },
    { id: 'nostalgia', name: 'Nostalgia', desc: 'The valley as it was', hidden: true },
  ];

  // Coverage areas (the live site's "News by Area" list), grouped for Our villages.
  // The groupings are a proposal for discussion with the editor.
  const areas = [
    { id: 'upper-meon', name: 'Upper Meon', villages: ['East Meon', 'West Meon', 'Warnford', 'Exton'] },
    { id: 'meon-centre', name: 'Droxford, Soberton and Hambledon', villages: ['Droxford', 'Meonstoke', 'Corhampton', 'Soberton', 'Newtown', 'Hambledon', 'Denmead'] },
    { id: 'bishops-waltham', name: "Bishop's Waltham and around", villages: ["Bishop's Waltham", 'Upham', 'Swanmore', 'Waltham Chase', 'Shirrell Heath', 'Shedfield', 'Curdridge'] },
    { id: 'wickham', name: 'Wickham, Botley and Southwick', villages: ['Wickham', 'Botley', 'Southwick'] },
  ];
  const villages = areas.flatMap(x => x.villages).sort((x, y) => x.localeCompare(y));
  const slug = v => v.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const body = [
    'This is sample article text for the prototype. The full story would appear here, set in a comfortable reading measure with generous line spacing so it reads well on a phone at the school gate or on a laptop at lunch.',
    'Pull quotes, photographs and embedded maps sit inside the column at natural breaks. Related coverage is linked in context rather than piled up at the end, so readers can follow a story as it develops over several days.',
    'Each article carries its village and topic tags. Readers can follow either with one tap, and the app will surface new stories that match on their home screen and, if they opt in, as a notification.',
    'At the foot of the article we ask readers for tips and photos, offer the daily newsletter and show a single clearly labelled partner message, keeping commercial content well away from the reporting itself.',
  ];

  const a = (id, title, sec, village, date, time, img, excerpt, extra = {}) => ({ id, title, sec, village, date, time, img: img ? SITE + '/wp-content/uploads/' + img : '', excerpt, body, ...extra });

  const articles = [
    a('bw-lidl', "Plans submitted for Lidl supermarket in Bishop's Waltham", 'council', "Bishop's Waltham", '2026-12-08', '15:20', 'LIdl-969x438.jpg', 'A proposal for a supermarket on farmland near the town has gone to Winchester City Council despite opposition from some residents.'),
    a('bw-robbery-charge', "Man charged with robbery following Bishop's Waltham armed police incident", 'crime', "Bishop's Waltham", '2026-12-03', '09:12', 'Police-1030x438.jpg', "A 21-year-old man has been charged with robbery and a series of other offences following an armed police operation in Bishop's Waltham.", { live: true, related: ['bw-arrest-video', 'bw-knife-arrest'] }),
    a('stalking-funding', 'More than £2.5m to tackle stalking and domestic abuse across Hampshire', 'crime', 'Hampshire', '2026-12-05', '07:40', 'Domestic-violence-Medium-1030x438.jpg', 'Government funding will be invested in two projects aimed at protecting stalking victims and tackling abuse within families across the county.'),
    a('planning-rules', 'Major developments could bypass elected councillors under new planning rules', 'council', 'Hampshire', '2026-12-04', '16:05', 'hampshire-county-council-regulatory-committee-1030x438.jpg', 'Applications for industrial plants, recycling facilities and quarry works are among the first set to be decided by council officers without a committee vote.'),
    a('visa-sponsorship', 'County council spends almost £390,000 on work visa sponsorship for overseas staff', 'council', 'Hampshire', '2026-12-02', '14:30', 'hampshire-county-council-ldrs-678x509.jpg', 'Hampshire County Council recorded almost £390,000 in payments for sponsorship arrangements allowing overseas workers to take up or remain in jobs.'),
    a('bw-arrest-video', "Caught on camera: the moment armed police arrest knife suspect in Bishop's Waltham", 'crime', "Bishop's Waltham", '2026-12-02', '18:20', 'bishops-waltham-armed-police-arrest-inset-2-december-2026-326x245.png', 'These pictures show the moment armed police arrested a man following knife incidents at two businesses in the town.', { video: true }),
    a('bw-knife-arrest', "Armed police arrest man, 21, after knife incidents in Bishop's Waltham", 'crime', "Bishop's Waltham", '2026-12-02', '12:05', 'Police-678x509.jpg', "Officers were called at 11.16am to reports of incidents at the Co-op and Josie's café."),
    a('drone-calendar', "See the world from above with award-winning drone photographer's charity calendar", 'goodnews', 'Petersfield', '2026-12-01', '10:00', 'crowded-beach-summer-heatwave-chris-gorman-2026-678x509.webp', 'From horses wading through floodwater to sunbathers in the summer heat, Chris Gorman has captured some of the most striking images of the year.'),
    a('soberton-fire', 'Soberton fire row reaches Parliament as MP demands action', 'environment', 'Soberton', '2026-11-30', '11:45', 'soberton-fire-danny-chambers-larger-inset-326x245.png', 'Repeated fires at a site residents fear is releasing toxic fumes have now been raised in the House of Commons.'),
    a('council-cuts', 'Deadline approaches for views on Hampshire council cuts and tax rises', 'council', 'Hampshire', '2026-11-30', '08:30', 'hampshire-county-council-ldrs-678x509.jpg', 'Residents have until the end of the week to respond to the consultation on savings and council tax.'),
    a('wickham-burglary', 'Jewellery, cash and air rifle stolen in Wickham burglary', 'crime', 'Wickham', '2026-11-29', '15:10', 'Police-678x509.jpg', 'Police are appealing for witnesses after a house was broken into on Thursday afternoon.'),
    a('woodland-scheme', 'Major South Downs woodland scheme launched as four local sites set for tree planting', 'environment', 'South Downs', '2026-11-28', '09:00', 'Autumn-oaks-by-Eunice-Bergin-678x509.jpg', 'Thousands of native trees will be planted this winter as part of a landscape-scale project across the national park.'),
    a('swanmore-head', "Former deputy to become Swanmore College's next headteacher", 'education', 'Swanmore', '2026-11-27', '13:00', 'New-head-326x245.png', 'The college has confirmed its new headteacher will take up the post after Easter.'),
    a('mobile-police', 'Four mobile police stations to visit Hampshire communities', 'crime', 'Hampshire', '2026-11-26', '10:20', 'mobile-police-stations-user-exact-1200x675-1-678x509.jpg', 'Residents will be able to speak to officers face to face as the vans tour rural villages.'),
    a('amazon-spend', 'County council spends more than £500,000 on Amazon purchases', 'council', 'Hampshire', '2026-11-25', '12:00', 'Amazon-delivery-Medium-678x509.jpg', 'Figures show what the authority bought through the online retailer over the past year.'),
    a('droxford-wildlife', 'Dozens turn out for Droxford wildlife event', 'goodnews', 'Droxford', '2026-11-24', '17:30', 'Droxford-Wild-2-678x509.jpg', 'Families joined volunteers for a morning of bug hunting, bird ringing and river dipping.'),
    a('bw-clubhouse', "£200,000 awarded to replace outdated Bishop's Waltham clubhouse", 'sport', "Bishop's Waltham", '2026-11-23', '11:00', 'Priory-Park-Pavilion-CIL-photo76_1008x672-678x509.jpg', 'The Priory Park pavilion will be rebuilt with changing rooms fit for girls’ and women’s teams.'),
    a('ai-chatbot', 'Police AI chatbot handles more than 10,000 enquiries', 'crime', 'Hampshire', '2026-11-20', '09:00', '', 'The force says the tool has freed up call handlers for emergencies.', { brief: true }),
    a('solar-homes', 'Solar panels fitted to 100 council homes', 'environment', 'Winchester district', '2026-11-20', '08:00', '', 'Tenants are expected to save on energy bills this winter.', { brief: true }),
    a('fareham-school', "Plans to demolish Fareham school for secure children's home revealed", 'council', 'Fareham', '2026-11-17', '15:00', '', 'The proposal will go before planners in the new year.', { brief: true }),
    a('nostalgia-droxford-station', 'Droxford station and the summer of 1944', 'nostalgia', 'Droxford', '2026-11-22', '10:00', '', 'How a quiet branch-line halt found itself at the centre of history.'),
    a('nostalgia-wickham-square', 'Market day in Wickham Square, a century ago', 'nostalgia', 'Wickham', '2026-11-15', '10:00', '', 'Readers share photographs from family albums.'),
    a('opinion-high-street', 'Our village high streets need us more than ever this Christmas', 'opinion', "Bishop's Waltham", '2026-12-04', '07:00', '', 'Why spending a little locally goes a long way.'),
    a('sport-cricket-nets', 'Hambledon cricket club opens new winter nets', 'sport', 'Hambledon', '2026-12-01', '19:00', '', 'The cradle of cricket gets an all-weather training space.'),
    a('partner-chalk-stream', 'Fifty years by the river: how Chalk Stream Kitchen keeps Sunday lunch local', 'business', 'Droxford', '2026-12-05', '10:00', '', 'The family behind the riverside kitchen on sourcing from farms within ten miles of the Meon.', { partner: 'Chalk Stream Kitchen', partnerBody: [
      'When the Hall family opened their kitchen beside the Meon in 1976, Sunday lunch was the only meal they served. Fifty years on it is still the busiest day of the week, and almost everything on the plate comes from within ten miles of the river.',
      'The beef is from a farm above Exton, the vegetables from growers in Hambledon and the bread from a bakehouse in Swanmore. "If we can see it from the Downs, we will buy it," says head chef Sam Hall.',
      'This winter the kitchen is marking its anniversary with a set Sunday menu and a donation from every table to the Meon Valley Foodbank.',
      'This is a sample advertisement feature for the prototype. In the live product it would be written with the partner, labelled clearly and kept separate from the newsroom’s own reporting.',
    ] }),
    a('business-bakery', 'Family bakery celebrates 50 years in Swanmore', 'business', 'Swanmore', '2026-11-29', '09:30', '', 'Three generations behind the counter.'),
  ];

  // The first three are from the live What's On calendar (12 Dec); the rest are sample listings.
  const events = [
    { title: 'Aladdin – The Pantomime', when: '2026-12-12', time: '1.30pm', where: 'Meon Valley', cat: 'Theatre', free: false },
    { title: 'Meon Voices sings in Christmas', when: '2026-12-12', time: '7pm', where: 'Meon Valley', cat: 'Music', free: false },
    { title: "Brew House Santa's after party DJ night", when: '2026-12-12', time: '7pm', where: "Bishop's Waltham", cat: 'Music', free: false },
    { title: 'Winter work party on the Meon Valley Trail', when: '2026-12-10', time: '9.30am', where: 'Droxford', cat: 'Outdoors', free: true, sample: true },
    { title: 'Christmas tree festival', when: '2026-12-13', time: '10am', where: "Bishop's Waltham", cat: 'Family', free: true, sample: true, seasonal: true },
    { title: 'Carols on the square', when: '2026-12-20', time: '6pm', where: 'Wickham', cat: 'Family', free: true, sample: true, seasonal: true },
    { title: 'Wreath-making evening', when: '2026-12-16', time: '7pm', where: 'Wickham', cat: 'Workshop', free: false, sample: true, seasonal: true, featured: 'Square Flowers' },
    { title: 'New Year walk on the Meon Valley Trail', when: '2027-01-01', time: '10am', where: 'West Meon', cat: 'Outdoors', free: true, sample: true, seasonal: true, tags: ['new-year'] },
  ];

  // All partners and adverts are sample placements for the prototype.
  // Each listing has a specific business type (bizTypes below), optional search keywords, and area: 'valley' when it serves the wider Meon Valley.
  const partners = [
    { name: 'Chalk Stream Kitchen', line: 'Sunday roasts by the river', cat: 'Food & drink', type: 'restaurant', tags: 'sunday lunch roast dinner riverside dining', village: 'Droxford', hours: 'Wed to Sun, 12 to 10pm', offer: 'Free dessert with Sunday lunch for supporters', featured: true },
    { name: 'Downland Motors', line: 'MOTs and servicing, Droxford', cat: 'Motoring', type: 'garage', tags: 'mot service servicing repairs car mechanic tyres', village: 'Droxford', hours: 'Mon to Sat, 8am to 5.30pm', offer: 'Winter car check £25' },
    { name: 'Square Flowers', line: 'Christmas wreaths, made locally', cat: 'Gifts', type: 'florist', tags: 'flowers bouquets wreaths weddings funerals', village: 'Wickham', hours: 'Tue to Sat, 9am to 5pm', offer: 'Order wreaths by 18 Dec', featured: true },
    { name: 'Hillside Builders', line: 'Extensions and restorations', cat: 'Home', type: 'builder', tags: 'building extensions renovations restoration loft conversions', village: "Bishop's Waltham", area: 'valley', hours: 'Mon to Fri, 8am to 6pm', offer: 'Free home survey' },
    { name: 'Valley Vets', line: 'Small animal and equine care', cat: 'Pets', type: 'vet', tags: 'veterinary pets dogs cats horses equine emergency', village: 'Swanmore', hours: 'Daily, 24-hour emergency line', offer: 'New puppy health check free', featured: true },
    { name: 'Meon Accountancy', line: 'Self-assessment made simple', cat: 'Services', type: 'accountant', tags: 'tax returns self-assessment bookkeeping payroll vat', village: 'Wickham', area: 'valley', hours: 'Mon to Fri, 9am to 5pm', offer: 'Free 20-minute tax review' },
    { name: 'The Corner Bakehouse', line: 'Sourdough and pastries since 1976', cat: 'Food & drink', type: 'bakery', tags: 'bread sourdough cakes pastries', village: 'Swanmore', hours: 'Tue to Sat, 7am to 2pm', offer: '' },
    { name: 'The Drovers Arms', line: 'Village pub with rooms and a log fire', cat: 'Food & drink', type: 'pub', tags: 'pub food rooms accommodation quiz', village: 'West Meon', hours: 'Daily, 12 to 11pm', offer: 'Quiz night every Thursday' },
    { name: 'Meon Garden Centre', line: 'Plants, logs and Christmas trees', cat: 'Home', type: 'garden-centre', tags: 'plants gardening logs firewood christmas trees', village: 'West Meon', hours: 'Daily, 9am to 5pm', offer: 'Trees delivered free locally' },
    { name: 'Kingfisher Plumbing and Heating', line: 'Boilers, bathrooms and emergency call-outs', cat: 'Home', type: 'plumber', tags: 'plumbing heating boiler servicing bathrooms leaks', village: 'Soberton', area: 'valley', hours: 'Mon to Sat, 8am to 6pm', offer: '' },
    { name: 'Brightwire Electrical', line: 'Rewiring, EV chargers and safety checks', cat: 'Home', type: 'electrician', tags: 'electrics rewiring ev charger lighting fuse board', village: 'Denmead', area: 'valley', hours: 'Mon to Fri, 8am to 5pm', offer: '' },
    { name: 'The Old Forge Café', line: 'Breakfasts, light lunches and homemade cakes', cat: 'Food & drink', type: 'cafe', tags: 'coffee tea breakfast lunch cakes', village: 'Hambledon', hours: 'Tue to Sun, 8.30am to 4pm', offer: '' },
    { name: 'The Hair Loft', line: 'Cuts, colour and blow-dries', cat: 'Services', type: 'hairdresser', tags: 'hair salon haircut barber colour', village: 'Waltham Chase', hours: 'Tue to Sat, 9am to 5.30pm', offer: '' },
  ];

  // Specific business types for the directory filter, grouped by guide. Only types with listings are offered to readers.
  const bizTypes = [
    { id: 'restaurant', name: 'Restaurants', one: 'restaurant', guide: 'food' }, { id: 'pub', name: 'Pubs', one: 'pub', guide: 'food' }, { id: 'cafe', name: 'Cafés', one: 'café', guide: 'food' },
    { id: 'bakery', name: 'Bakeries', one: 'bakery', guide: 'food' }, { id: 'farm-shop', name: 'Farm shops', one: 'farm shop', guide: 'food' },
    { id: 'builder', name: 'Builders', one: 'builder', guide: 'homes' }, { id: 'plumber', name: 'Plumbers', one: 'plumber', guide: 'homes' }, { id: 'electrician', name: 'Electricians', one: 'electrician', guide: 'homes' },
    { id: 'garden-centre', name: 'Garden centres', one: 'garden centre', guide: 'homes' }, { id: 'gardener', name: 'Gardeners', one: 'gardener', guide: 'homes' },
    { id: 'florist', name: 'Florists', one: 'florist', guide: 'shopping' }, { id: 'accountant', name: 'Accountants', one: 'accountant', guide: 'shopping' }, { id: 'garage', name: 'Garages', one: 'garage', guide: 'shopping' },
    { id: 'hairdresser', name: 'Hairdressers', one: 'hairdresser', guide: 'shopping' }, { id: 'shop', name: 'Shops', one: 'shop', guide: 'shopping' },
    { id: 'vet', name: 'Veterinary practices', one: 'vet', guide: 'health' }, { id: 'fitness', name: 'Fitness', one: 'gym', guide: 'health' },
    { id: 'charity', name: 'Charity shops', one: 'charity shop', guide: 'shopping' },
  ];

  /* ---------- Discover local: community groups (Guy, 18 Dec) ----------
     Free listings for clubs, societies and voluntary groups, kept separate from the business directory.
     Each listing mirrors a row of the Hub's "Community groups" tab: only approved, published groups appear.
     Fields: id (GRP-####), name, cat (groupCats id), cat2 (optional second type), welcome (new members: 'yes', 'contact' or 'no'), village (one of the 21 villages), area 'valley' when it serves
     the wider valley, desc, who (who it's for), meets (where and when), cost, web, facebook, instagram, email, phone, photo.
     Any field can be left out; the card only shows what has been provided. All entries below are samples. */
  const groupCats = [
    { id: 'sport', name: 'Sports and fitness' }, { id: 'arts', name: 'Arts, crafts and creativity' }, { id: 'music', name: 'Music and performing arts' },
    { id: 'young', name: 'Children and young people' }, { id: 'social', name: 'Social and friendship groups' }, { id: 'charity', name: 'Charities and volunteering' },
    { id: 'nature', name: 'Environment and nature' }, { id: 'health', name: 'Health and wellbeing' }, { id: 'faith', name: 'Faith and worship' },
    { id: 'history', name: 'History and heritage' }, { id: 'hobbies', name: 'Hobbies and special interests' }, { id: 'residents', name: "Community and residents' groups" },
    { id: 'other', name: 'Other' },
  ];
  const groups = [
    { id: 'GRP-0001', name: 'Meon Valley Walkers', cat: 'sport', village: 'West Meon', area: 'valley', desc: 'Friendly guided walks of four to eight miles on the South Downs Way and the Meon Valley Trail.', who: 'Adults of all ages with a reasonable level of fitness', meets: 'Saturdays at 9.30am, starting points vary', cost: 'Free', tags: 'walking rambling hiking countryside', cat2: 'health', welcome: 'yes', sample: true },
    { id: 'GRP-0002', name: "Bishop's Waltham Community Choir", cat: 'music', village: "Bishop's Waltham", desc: 'A welcoming choir singing everything from folk to pop. No auditions and no need to read music.', who: 'Anyone who enjoys singing', meets: "Tuesdays, 7.30 to 9pm, St Peter's church hall", cost: '£5 a session', tags: 'singing choir songs', welcome: 'yes', sample: true },
    { id: 'GRP-0003', name: 'Wickham Youth Football Club', cat: 'young', village: 'Wickham', desc: 'Grassroots football with teams from under-7s to under-16s, run by volunteer coaches.', who: 'Boys and girls aged 6 to 16', meets: 'Saturday mornings, Wickham recreation ground', cost: 'Termly subscription', tags: 'football soccer kids juniors sport', cat2: 'sport', welcome: 'contact', sample: true },
    { id: 'GRP-0004', name: 'Droxford Village Craft Circle', cat: 'arts', village: 'Droxford', desc: 'Knitting, sewing and crafting over tea and cake. Bring your own project or learn something new.', who: 'Adults, beginners welcome', meets: 'Second Wednesday of the month, 2 to 4pm, village hall', cost: '£2 towards refreshments', tags: 'knitting sewing quilting crafts', cat2: 'social', welcome: 'yes', sample: true },
    { id: 'GRP-0005', name: 'Hambledon Local History Society', cat: 'history', village: 'Hambledon', desc: 'Talks, research and walks exploring the history of Hambledon and the surrounding parishes.', who: 'Anyone interested in local history', meets: 'Monthly talks, September to May', cost: 'Annual membership, visitors welcome', tags: 'history heritage archive talks', welcome: 'yes', sample: true },
    { id: 'GRP-0006', name: 'Friends of the River Meon', cat: 'nature', village: 'Soberton', area: 'valley', desc: 'Volunteers caring for the chalk stream through litter picks, planting days and wildlife surveys.', who: 'Volunteers of all ages, under-16s with an adult', meets: 'Monthly work parties at different sites along the river', cost: 'Free', tags: 'river conservation wildlife volunteering chalk stream', cat2: 'charity', welcome: 'yes', sample: true },
    { id: 'GRP-0007', name: 'Swanmore Lunch Club', cat: 'social', village: 'Swanmore', desc: 'A hot two-course lunch and good company for older residents, with transport available on request.', who: 'Older residents and anyone living alone', meets: 'Thursdays at 12.30pm, Swanmore village hall', cost: '£6 including lunch', tags: 'lunch older people companionship loneliness', cat2: 'charity', welcome: 'yes', sample: true },
    { id: 'GRP-0008', name: 'Denmead Bowls Club', cat: 'sport', village: 'Denmead', desc: 'Outdoor flat green bowls in summer and short mat bowls through the winter. Free taster sessions.', who: 'All ages and abilities', meets: 'Daily in season, club nights Wednesday and Friday', cost: 'Annual membership', tags: 'bowls lawn bowls', welcome: 'yes', sample: true },
    { id: 'GRP-0009', name: 'Upper Meon Gardening Club', cat: 'hobbies', village: 'East Meon', desc: 'Talks, plant swaps, garden visits and an annual summer show.', who: 'Gardeners of every level', meets: 'Third Thursday of the month, 7.30pm, East Meon village hall', cost: 'Annual membership', tags: 'gardening plants horticulture flower show', welcome: 'yes', sample: true },
    { id: 'GRP-0010', name: 'Waltham Chase Residents Association', cat: 'residents', village: 'Waltham Chase', desc: 'Representing residents on local issues and organising community events through the year.', who: 'Residents of Waltham Chase', meets: 'Open meetings every quarter', cost: 'Free', tags: 'residents association neighbourhood planning', welcome: 'yes', sample: true },
    { id: 'GRP-0011', name: 'Meon Valley Carers Café', cat: 'health', village: 'Wickham', area: 'valley', desc: 'An informal drop-in where unpaid carers can relax, share experiences and find support.', who: 'Unpaid carers and the people they care for', meets: 'First Monday of the month, 10am to 12pm', cost: 'Free', tags: 'carers support wellbeing dementia', cat2: 'social', welcome: 'yes', sample: true },
    { id: 'GRP-0012', name: 'Botley Players', cat: 'music', village: 'Botley', desc: 'Amateur dramatics group staging a spring play and a family pantomime each year.', who: 'Actors, backstage crew and helpers aged 14 and over', meets: 'Rehearsals on Monday and Thursday evenings', cost: 'Annual membership', tags: 'drama theatre panto pantomime acting', welcome: 'contact', sample: true },
    { id: 'GRP-0013', name: 'Meon Valley Foodbank', cat: 'charity', village: "Bishop's Waltham", area: 'valley', desc: 'Food parcels and support for local families, with donation points in six villages.', meets: 'Tuesdays and Fridays, 10am to 12pm', cost: 'Free', tags: 'food parcels donations volunteering support', welcome: 'contact', sample: true },
  ];

  /* ---------- Discover local: "Find your people" guide (Guy, 18 Dec) ----------
     An editorial page, separate from the community groups directory, that Marie develops over time.
     Content lives here as plain entries so it can be updated without changing the page code:
     - sections: the six themes, each with an introduction and calls to action. A link can open the
       directory already filtered, e.g. '#community-groups/charity' (any groupCats id).
     - stories: ids of published articles to feature in that section.
     - items: extra entries Marie adds (opportunities, profiles, projects). Each needs a title, a summary
       and a link. Anything marked sample: true is prototype content, shown in development view only.
     On the rebuilt site the same fields become a page and a content collection in the CMS. */
  const findPeople = {
    name: 'Find your people',
    desc: 'Discover new interests, meet local people, volunteer and get more involved in life across the Meon Valley.',
    intro: 'Clubs, volunteers, neighbours and newcomers all help make the Meon Valley a good place to live. Whether you have an hour a month or want to try something completely new, here are some ways to get involved.',
    img: 'village', alt: 'Neighbours chatting over a garden gate in a flint-cottage village lane',
    sections: [
      { id: 'give-time', title: 'Give a little time', intro: 'Local charities, environmental groups and community organisations rely on volunteers. Even a couple of hours can make a real difference.',
        links: [['Find a volunteering opportunity', '#community-groups/charity'], ['Environment and nature groups', '#community-groups/nature']], stories: ['droxford-wildlife'] },
      { id: 'try-new', title: 'Try something new', intro: 'From choirs and drama groups to walking, crafts and sport, there are clubs across the valley for every age and ability.',
        links: [['Hobbies and special interests', '#community-groups/hobbies'], ['Music and performing arts', '#community-groups/music'], ['Sports and fitness', '#community-groups/sport']], stories: ['bw-clubhouse'] },
      { id: 'connections', title: 'Make new connections', intro: 'New to the area, or simply want to meet more people? Social clubs, lunch clubs and local events are a friendly place to start.',
        links: [['Social and friendship groups', '#community-groups/social'], ["See what's on", '#whats-on']] },
      { id: 'difference', title: 'Make a difference', intro: 'Fundraising, community projects and local causes all need people to give their time, ideas or support.',
        links: [['Charities and volunteering', '#community-groups/charity'], ['Community and residents\u2019 groups', '#community-groups/residents']], stories: ['drone-calendar'] },
      { id: 'people', title: 'Meet the people behind our community', intro: 'Stories about the volunteers, organisers and groups who make things happen in our villages.',
        links: [['Read more good news', '#t-good-news']] },
      { id: 'village-life', title: 'Get involved in village life', intro: 'Share your news, tell us about your group or help us shape our monthly Village in focus feature.',
        links: [['Village in focus', '#village-in-focus'], ['Our villages', '#villages']], share: true },
    ],
    items: [
      { section: 'people', title: 'Example: a profile of a local volunteer', summary: 'How a profile would appear here once Marie has written and published it.', href: '#t-good-news', sample: true },
      { section: 'give-time', title: 'Example: a volunteering opportunity', summary: 'Opportunities are added only once the organisation has confirmed the details.', href: '#community-groups/charity', sample: true },
    ],
  };

  // Photo-real illustrative images generated with AI for the prototype (assets/img/photos).
  const photos = {
    police: ['bw-robbery-charge', 'bw-knife-arrest', 'bw-arrest-video', 'mobile-police', 'wickham-burglary'],
    council: ['planning-rules', 'visa-sponsorship', 'council-cuts', 'amazon-spend'],
    support: ['stalking-funding'],
    drone: ['drone-calendar'],
    smoke: ['soberton-fire'],
    volunteers: ['woodland-scheme', 'droxford-wildlife'],
    nostalgia: ['nostalgia-droxford-station', 'nostalgia-wickham-square'],
    'chalk-stream': ['partner-chalk-stream'],
    goodnews: ['bw-clubhouse'],
  };
  for (const [file, ids] of Object.entries(photos)) for (const id of ids) { const x = articles.find(a => a.id === id); if (x) x.photo = 'assets/img/photos/' + file + '.jpg'; }

  /* ---------- Taxonomy ----------
     Every article is published once, at one permanent address (#a-<id>), and appears wherever its tags say:
     cats (news categories), villages (village pages), themes (Local life sections) and initiatives.
     Nothing is duplicated: pages are built by filtering this one list. */
  const tag = (id, t) => { const x = articles.find(a => a.id === id); if (x) for (const k in t) x[k] = [...new Set([...(x[k] || []), ...t[k]])]; };
  for (const x of articles) { x.cats = [x.sec]; if (x.brief) x.cats.push('brief'); x.villages = villages.includes(x.village) ? [x.village] : []; x.themes = []; }
  tag('drone-calendar', { cats: ['spotlight'], themes: ['good-news'] });
  tag('droxford-wildlife', { themes: ['good-news', 'greener'] });
  tag('woodland-scheme', { themes: ['greener'] });
  tag('solar-homes', { themes: ['greener'] });
  tag('bw-clubhouse', { cats: ['spotlight'], themes: ['good-news'] });
  tag('business-bakery', { themes: ['good-news'] });
  tag('sport-cricket-nets', { themes: ['good-news'] });
  tag('nostalgia-droxford-station', { themes: ['nostalgia'] });
  tag('nostalgia-wickham-square', { themes: ['nostalgia'] });
  tag('swanmore-head', { cats: ['spotlight'] });
  // Sensitive stories (serious crime, abuse, bereavement, safeguarding): no advertising is shown on them.
  for (const id of ['bw-robbery-charge', 'bw-knife-arrest', 'bw-arrest-video', 'stalking-funding', 'wickham-burglary', 'fareham-school']) { const x = articles.find(a => a.id === id); if (x) x.sensitive = true; }

  /* ---------- Local life ----------
     One permanent section with room for every theme. Only themes with published stories ("live") are shown
     to readers as sections; the rest are listed as in development and never presented as running. */
  const themes = [
    { id: 'good-news', name: 'Good news', status: 'live', img: 'goodnews', alt: 'Volunteers celebrating with tea and cake in a village hall',
      intro: 'Kindness, milestones and the everyday achievements that make the valley a good place to live.',
      cta: ['Know some good news?', 'Tell us about a milestone, a kind act or a community win and we&rsquo;ll share it.'], form: true },
    { id: 'nostalgia', name: 'Nostalgia and heritage', status: 'live', img: 'nostalgia', alt: 'A historic black and white photograph of a village market with families and a horse and cart',
      intro: 'The valley as it was: old photographs, village histories and the memories readers share with us.',
      cta: ['Got a box of old photos?', 'Scan them on your phone and send them in. We&rsquo;ll share the best with the valley.'], tone: 'sepia' },
    { id: 'greener', name: 'A greener Meon Valley', status: 'live', img: 'volunteers', alt: 'Volunteers planting trees together on a misty hillside',
      intro: 'Rivers, downland, wildlife and the people working to look after them.',
      cta: ['Running a green project?', 'Tell us about clean-ups, planting days and wildlife groups near you.'] },
    { id: 'heroes', name: 'Meon Valley Heroes', status: 'planned', img: 'support', alt: 'A neighbour sharing a cup of tea with an older resident at her kitchen table', intro: 'Celebrating the people who quietly make a difference.' },
    { id: 'our-stories', name: 'Our valley, our stories', status: 'planned', intro: 'Readers&rsquo; own stories, in their own words.' },
    { id: 'why-we-love', name: 'Why we love the Meon Valley', status: 'planned', intro: 'The places, people and moments that make it home.' },
    { id: 'lens', name: 'Through your lens', status: 'live', group: 'photography', img: 'lens', alt: 'A woman photographing misty downland at sunrise while her son points at the view', intro: 'Readers&rsquo; photographs of the valley, shared all year round. No competition, no deadlines.' },
    { id: 'calendar', name: 'Meon Valley calendar photography competition', status: 'planned', group: 'photography', img: 'drone', alt: 'Aerial view of the Meon Valley in morning mist', intro: 'An annual competition to choose the photographs for next year&rsquo;s printed Meon Valley calendar.' },
    { id: 'young', name: 'Young Meon Valley', status: 'planned', intro: 'A voice for young people, and a route into local opportunities.' },
    { id: 'awards', name: 'Community awards', status: 'planned', intro: 'Recognising the people, businesses and groups making a positive local contribution.' },
    { id: 'groups', name: 'Community groups and volunteering', status: 'planned', intro: 'Clubs, societies and volunteering opportunities across the valley.' },
  ];
  const initiatives = [
    { id: 'village-in-focus', name: 'Village in focus', status: 'planned', intro: 'A recurring feature spending time in one village: its people, places, history and businesses.' },
  ];


  /* ---------- Village locations for the coverage map ----------
     Village centres converted from Ordnance Survey grid references (OSGB36 to WGS84, accurate to a few metres;
     a 4-figure reference marks the centre of its 1 km square). src: 'wp' = the village's Wikipedia article,
     'bpn' = BritishPlaceNames.uk. Checked 9 Dec 2026. They mark villages, not a formal coverage boundary. */
  const villageGeo = {
    "Bishop's Waltham": { lat: 50.95382, lng: -1.21195, grid: 'SU554174', src: 'wp' },
    "Botley": { lat: 50.91278, lng: -1.261, grid: 'SU520128', src: 'wp' },
    "Corhampton": { lat: 50.98074, lng: -1.13955, grid: 'SU6020', src: 'wp' },
    "Curdridge": { lat: 50.92118, lng: -1.25061, grid: 'SU5277113792', src: 'wp' },
    "Denmead": { lat: 50.90508, lng: -1.06486, grid: 'SU658121', src: 'wp' },
    "Droxford": { lat: 50.96419, lng: -1.13647, grid: 'SU6073818662', src: 'wp' },
    "East Meon": { lat: 50.99473, lng: -1.03171, grid: 'SU680221', src: 'wp' },
    "Exton": { lat: 50.98472, lng: -1.13022, grid: 'SU611209', src: 'wp' },
    "Hambledon": { lat: 50.93129, lng: -1.08141, grid: 'SU646150', src: 'wp' },
    "Meonstoke": { lat: 50.97931, lng: -1.12889, grid: 'SU612203', src: 'wp' },
    "Newtown": { lat: 50.91345, lng: -1.13234, grid: 'E461094 N113023', src: 'bpn' },
    "Shedfield": { lat: 50.915, lng: -1.20913, grid: 'SU5569413135', src: 'wp' },
    "Shirrell Heath": { lat: 50.92538, lng: -1.18617, grid: 'SU5729514307', src: 'wp' },
    "Soberton": { lat: 50.94573, lng: -1.13021, grid: 'SU6120216615', src: 'wp' },
    "Southwick": { lat: 50.8757, lng: -1.11117, grid: 'E462633 N108843', src: 'bpn' },
    "Swanmore": { lat: 50.94282, lng: -1.18082, grid: 'SU576162', src: 'wp' },
    "Upham": { lat: 50.97921, lng: -1.24428, grid: 'SU531202', src: 'wp' },
    "Waltham Chase": { lat: 50.93663, lng: -1.19658, grid: 'SU565155', src: 'wp' },
    "Warnford": { lat: 51.00436, lng: -1.11132, grid: 'SU624231', src: 'wp' },
    "West Meon": { lat: 51.01227, lng: -1.08836, grid: 'SU640240', src: 'wp' },
    "Wickham": { lat: 50.9006, lng: -1.18725, grid: 'SU572115', src: 'wp' },
  };
  /* The coverage map needs no map tiles: its base map (coastline, River Meon, neighbouring towns) is in assets/data/meon-map.json. */

  /* ---------- Village in focus: rolling monthly feature ----------
     One entry per month. status: 'proposed' (not agreed, always labelled as such), 'confirmed', or 'published'.
     articles: ids of the published feature's stories; they stay on the village page permanently as its archive. */
  const vifSchedule = [
    { month: '2026-12', village: 'Wickham', status: 'proposed', articles: [] },
    { month: '2027-01', village: 'Droxford', status: 'proposed', articles: [] },
    { month: '2027-02', village: 'Denmead', status: 'proposed', articles: [] },
    { month: '2027-03', village: 'West Meon', status: 'proposed', articles: [] },
  ];

  /* ---------- Photography: two separate activities ----------
     Through your lens is ongoing reader participation (online publication permission only).
     The calendar competition is time-bound, has its own entry journey and separate reproduction permission.
     Nothing sent to Through your lens is entered into the competition. */
  const lens = {
    tally: null, // Tally form id for photograph submissions, once built
    // Sample gallery for the prototype: AI images standing in for approved reader photographs.
    gallery: [
      { img: 'drone', caption: 'Flying the drone above the frost', place: 'Old Winchester Hill', month: 'December 2026', approved: '2026-12-07' },
      { img: 'chalk-stream', caption: 'Sunday lunch being plated by the river', place: 'Droxford', month: 'December 2026', approved: '2026-12-05' },
      { img: 'carols', caption: 'Lights going up on the square', place: 'Wickham', month: 'December 2026', approved: '2026-12-03' },
      { img: 'village', caption: 'Neighbours stopping for a chat in the lane', place: 'West Meon', month: 'November 2026', approved: '2026-11-28' },
      { img: 'volunteers', caption: 'Planting day on the downs', place: 'Exton', month: 'November 2026', approved: '2026-11-24' },
      { img: 'street', caption: 'Saturday morning on the high street', place: "Bishop's Waltham", month: 'November 2026', approved: '2026-11-20' },
    ],
    ofTheMonth: { img: 'drone', month: 'December 2026', caption: 'Flying the drone above the frost', place: 'Old Winchester Hill' },
  };
  const competition = {
    id: 'calendar-2028', name: 'Meon Valley calendar photography competition', calendarYear: 2028, status: 'proposed',
    // All dates are placeholders until agreed. null shows as "date to be confirmed".
    dates: { opens: null, closes: null, shortlist: null, winners: null, calendarOnSale: null },
    categories: [
      { id: 'u16', name: 'Under 16', winners: 6, note: 'Entries need permission from a parent or guardian.' },
      { id: '16plus', name: 'Age 16 and over', winners: 6, note: '' },
    ],
    prizes: null,        // to be confirmed
    tally: null,         // dedicated entry form, once built
    shortlist: [], winners: [],
    calendar: { available: false, price: null, where: null },
  };

  /* ---------- Seasonal campaigns: the annual programme ----------
     Time-bound and hosted inside existing sections (never new navigation).
     launched: false keeps a campaign off the public site entirely. Dates are indicative until agreed;
     moveable dates (Mothering Sunday, Easter, Father's Day) are set for 2027 and change each year.
     ads: false means no advertising or partner positions (used for Remembrance).
     After `end`, a launched campaign with archive: true stays readable but its call to action is removed. */
  const campaigns = [
    { id: 'new-year-wellbeing', name: 'New Year and wellbeing', host: 'g-health', start: '2027-01-01', end: '2027-01-31', intro: 'Fresh starts: walks, classes, local practitioners and ways to feel well this winter.', cta: ['Find local wellbeing', '#g-health'] },
    { id: 'valentines', name: "Valentine's Day", host: 'g-food', start: '2027-02-01', end: '2027-02-14', intro: 'Somewhere local for a meal, and gifts from independent shops.', cta: ['Book somewhere local', '#g-food'] },
    { id: 'mothers-day', name: "Mother's Day", host: 'g-shopping', start: '2027-02-21', end: '2027-03-07', intro: 'Mothering Sunday ideas from local florists, cafés and shops.', cta: ['Find a local gift', '#g-shopping'] },
    { id: 'easter', name: 'Easter', host: 'whats-on', start: '2027-03-15', end: '2027-03-29', intro: 'Egg hunts, services and family days out across the valley.', cta: ['See Easter events', '#whats-on'] },
    { id: 'spring-homes', name: 'Spring homes and gardens', host: 'g-homes', start: '2027-03-01', end: '2027-04-30', intro: 'Gardens, trades and home projects as the days get longer.', cta: ['Find local trades', '#g-homes'] },
    { id: 'may-bank-holidays', name: 'May bank holidays', host: 'whats-on', start: '2027-04-26', end: '2027-05-31', intro: 'What&rsquo;s on over the two May bank holiday weekends.', cta: ['See what&rsquo;s on', '#whats-on'] },
    { id: 'fathers-day', name: "Father's Day", host: 'g-shopping', start: '2027-06-06', end: '2027-06-20', intro: 'Gifts, pub lunches and days out for Father&rsquo;s Day.', cta: ['Find a local gift', '#g-shopping'] },
    { id: 'fetes-festivals', name: 'Village fêtes and festivals', host: 'whats-on', start: '2027-06-01', end: '2027-09-15', intro: 'Every fête, show and festival we know about, village by village.', cta: ['List your fête', '#wo-submit'] },
    { id: 'summer-holidays', name: 'Summer holidays', host: 'g-things-to-do', start: '2027-07-19', end: '2027-09-01', intro: 'Things to do with children over the long summer break.', cta: ['Plan a day out', '#g-things-to-do'] },
    { id: 'back-to-school', name: 'Back to school', host: 's-education', start: '2027-08-16', end: '2027-09-15', intro: 'School news, uniforms, clubs and the new term across the valley.', cta: ['Read school news', '#s-education'] },
    { id: 'harvest-autumn', name: 'Harvest and autumn', host: 'local-life', start: '2027-09-15', end: '2027-10-31', intro: 'Harvest festivals, farm shops and autumn walks.', cta: ['Share your harvest news', '#local-life'] },
    { id: 'halloween', name: 'Halloween', host: 'whats-on', start: '2027-10-15', end: '2027-10-31', intro: 'Pumpkin picking, trails and family events.', cta: ['See Halloween events', '#whats-on'] },
    { id: 'bonfire-night', name: 'Bonfire Night', host: 'whats-on', start: '2027-10-25', end: '2027-11-06', intro: 'Organised firework displays and bonfires near you.', cta: ['Find a display', '#whats-on'] },
    { id: 'remembrance', name: 'Remembrance', host: 't-nostalgia', start: '2027-11-01', end: '2027-11-14', intro: 'Services, parades and the stories of those the valley remembers.', cta: ['Share a family story', '#t-nostalgia'], ads: false },
    { id: 'christmas-shopping', name: 'Christmas shopping', host: 'g-shopping', start: '2026-11-15', end: '2026-12-24', intro: 'Shop local this Christmas: independent shops, makers and markets.', cta: ['Find local shops', '#g-shopping'] },
    { id: 'christmas-dining', name: 'Christmas dining', host: 'g-food', start: '2026-11-01', end: '2026-12-31', intro: 'Christmas lunches, festive menus and places to book across the valley.', cta: ['Book Christmas dining', '#g-food'], launched: true, archive: true, guide: 'food' },
    { id: 'festive-events', name: 'Festive events', host: 'whats-on', start: '2026-11-20', end: '2027-01-01', intro: 'Carols, lights, markets and pantomimes across the Meon Valley.', cta: ['List a festive event', '#wo-submit'], launched: true, archive: true, events: 'seasonal' },
    { id: 'new-years-eve', name: "New Year's Eve", host: 'whats-on', start: '2026-12-20', end: '2027-01-01', intro: 'Parties, quiet pub nights and New Year&rsquo;s Day walks.', cta: ['List a New Year event', '#wo-submit'], launched: true, archive: true, events: 'new-year' },
  ].map(c => ({ launched: false, archive: false, ads: true, indicative: true, ...c }));


  /* ---------- Discover local guides ---------- */
  const guides = [
    { id: 'food', name: 'Food and drink', desc: 'Pubs, cafés, farm shops and places to eat', cats: ['Food & drink'] },
    { id: 'homes', name: 'Homes and gardens', desc: 'Trades, builders, garden centres and interiors', cats: ['Home'] },
    { id: 'shopping', name: 'Shopping and services', desc: 'Independent shops and everyday services', cats: ['Gifts', 'Services', 'Motoring'] },
    { id: 'health', name: 'Health and wellbeing', desc: 'Practitioners, fitness, care and pets', cats: ['Health', 'Pets'] },
    { id: 'jobs', name: 'Local jobs and careers', desc: 'Work close to home with local employers', cats: [] },
    { id: 'things-to-do', name: 'Things to do', desc: 'Attractions, activities and days out', cats: [] },
  ];

  // The partnership builder and personalised visualiser are a separate site (mvt-commercial-proposition/business).
  // Linked here as integration points only. Change the address once its final home is agreed.
  const tools = { base: 'https://mvt-work-with-us.netlify.app/', builder: '#guide/1', visualiser: '#see', browse: '#browse' };

  const contacts = { news: 'newsdesk@meonvalleytimes.co.uk', editor: 'editor@meonvalleytimes.co.uk', commercial: 'andrea.wilcox@meonvalleytimes.co.uk', guidelines: 'https://meonvalleytimes.co.uk/editorial-guidelines/' };

  // Commercial proposition and pricing for Work with us.
  // Working proposals only: every price here is to be approved before publication or payment.
  // Edit prices in this one place. All prices exclude VAT.
  const commercial = {
    status: 'Proposed prices for this prototype, to be approved before publication.',
    vatNote: 'All prices exclude VAT.',
    packages: [
      { id: 'basic', name: 'Basic business listing', monthly: null, annual: null, priceLabel: 'Free', tag: 'Start here',
        who: 'Any local business, sole trader or home-based business',
        inc: ['Business name, category and short description', 'Contact details, website and social links', 'Opening hours and areas served', 'Your logo or photograph', 'Checked by our team before publication'],
        cta: { label: 'Add your business for free', href: 'https://tally.so/r/xVdEeE?source=packages' } },
      { id: 'enhanced', name: 'Enhanced business profile', monthly: 12, annual: 120,
        who: 'Businesses that want to stand out in Discover local',
        inc: ['Everything in the basic listing', 'Longer description and photo gallery', 'Featured offers and news on your profile', 'Higher placement in your category'] },
      { id: 'supporter', name: 'Local business supporter', monthly: 60, annual: 600,
        who: 'Independent shops, trades and services wanting more local customers',
        inc: ['Everything in the enhanced profile', 'Business supporter badge', 'Regular promotional placements in our newsletter and on social media', 'Recognition as a supporter of independent local news'] },
      { id: 'community', name: 'Community partner', monthly: 300, annual: 3000, tag: 'Partnership',
        who: 'Established local employers and organisations',
        inc: ['Everything in the business supporter package', 'Recognition as a community partner across our website and newsletter', 'Opportunities to share your stories and expertise', 'Involvement in community campaigns and initiatives', 'Regular reviews and performance reporting'] },
      { id: 'principal', name: 'Principal partner', monthly: 600, annual: 6000, tag: 'Limited availability',
        who: 'Organisations wanting the most prominent long-term presence',
        inc: ['Everything in the community partner package', 'Principal partner recognition across the Meon Valley Times', 'A dedicated partnership plan agreed each year', 'First choice of feature and project partnerships', 'Quarterly reviews and reporting'] },
    ],
    features: [
      { name: 'Weather', monthly: 100, desc: 'Be part of a daily check-in. Local weather appears on every page and in the app.' },
      { name: 'The Valley Briefing', monthly: 125, desc: 'Start the day with local readers. Our 7am email edition goes straight to subscribers&rsquo; inboxes.' },
      { name: 'What&rsquo;s on', monthly: 100, desc: 'Be there when people plan their week, on the listings page and the weekend round-up.' },
      { name: 'Local sport', monthly: 100, desc: 'Back the clubs and teams at the heart of village life, with results, fixtures and stories.' },
      { name: 'Nostalgia and heritage', monthly: 75, desc: 'Share in one of our most loved features: readers&rsquo; old photos and the valley&rsquo;s history.' },
      { name: 'Local jobs and careers', monthly: 100, desc: 'Help local people find good work close to home, and be seen as a local employer.' },
      { name: 'Discover local directory', monthly: 150, desc: 'Champion the whole local economy as the partner of our business directory.' },
      { name: 'Meon Valley Heroes', monthly: 150, desc: 'Celebrate the people who make a difference, alongside stories readers love to share.' },
    ],
    featureNote: 'One exclusive partner per feature, subject to availability and agreed terms.',
    projects: [
      { name: 'A greener Meon Valley', desc: 'Support sustainability, environmental awareness and conservation in our communities.', img: 'volunteers', alt: 'Volunteers planting trees together on a misty hillside',
        prices: [['Project partner', 'from £1,500'], ['Annual headline partner', 'from £3,000']] },
      { name: 'Meon Valley Heroes', desc: 'Help celebrate the extraordinary people who make a difference to local life.', img: 'support', alt: 'A neighbour sharing a cup of tea with an older resident at her kitchen table',
        prices: [['Annual feature partnership', '£1,800']] },
      { name: 'Meon Valley calendar', desc: 'Celebrate the beauty and character of the Meon Valley through the eyes of local residents.', img: 'drone', alt: 'Rolling green downland and a chalk path above a valley village',
        prices: [['Headline partner', 'from £500'], ['Supporting partner', 'from £100']] },
      { name: 'Village in focus', desc: 'Celebrate the people, places and businesses that make our villages distinctive.',
        prices: [['Village partner', 'from £350 per monthly feature'], ['Supporting opportunities', 'from £75']] },
      { name: 'Meon Valley community awards', desc: 'Recognise the people, businesses and organisations making a positive local contribution.',
        prices: [['Headline partner', '£2,500 (indicative)'], ['Category partnerships', 'from £350']] },
      { name: 'Young Meon Valley', desc: 'Help give young people a voice and connect them with education, skills and career opportunities.',
        prices: [['Project partner', 'from £1,000'], ['Annual programme partner', 'from £3,000']] },
    ],
    promotions: [
      ['Basic event listing', 'Free'],
      ['Featured event listing for seven days', '£25'],
      ['Featured job listing for 30 days', '£50'],
      ['Single newsletter promotional placement', '£35'],
      ['Business announcement using supplied copy', '£95'],
      ['Professionally written business feature', '£225'],
      ['Business launch campaign', 'From £350'],
      ['Seasonal promotional campaign', 'From £250'],
    ],
  };


  /* ---------- Meon Moments: "Celebrating valley life, one little moment at a time." ----------
     Short reader messages: thanks, achievements, milestones, tributes. Not a news category.
     Every moment is moderated by the newsroom before it appears; there is no automatic publishing,
     commenting or reader account. Submissions will come from a Tally form feeding the Airtable
     community content hub (tally: null until it exists).
     The example moments below are FICTIONAL, written to demonstrate the layout (example: true). */
  const moments = {
    strap: 'Celebrating valley life, one little moment at a time.',
    tally: null,
    categories: [
      { id: 'thanks', name: 'Meon Thanks', desc: 'Acts of kindness, thank-yous and good deeds.' },
      { id: 'proud', name: 'Proud moments', desc: 'Achievements, sporting and school successes, and prize-winning pets.' },
      { id: 'milestones', name: 'Life&rsquo;s milestones', desc: 'Births, birthdays, engagements, weddings and anniversaries.' },
      { id: 'remembering', name: 'Remembering', desc: 'Personal tributes, remembrance messages and celebrating lives.' },
      { id: 'just-because', name: 'Just because', desc: 'Everyday moments that made someone smile.' },
    ],
    items: [
      { id: 'lost-keys', cat: 'thanks', village: "Bishop's Waltham", date: '2026-12-08', img: 'moment-keys', alt: 'An older man handing a bunch of keys back to a smiling young woman at a cottage door',
        title: 'Thank you for bringing my keys home', text: 'To the kind gentleman who found my keys by the bus stop on Tuesday and walked them all the way round to my door: you saved my day, and probably my week. I didn&rsquo;t catch your name, but I hope you see this. Thank you.', from: 'Ellie, Bishop&rsquo;s Waltham', example: true },
      { id: 'bramble', cat: 'proud', village: 'Droxford', date: '2026-12-06', img: 'moment-dog', alt: 'A woman kneeling beside her springer spaniel, which wears a red first-prize rosette',
        title: 'Bramble takes first prize', text: 'Our rescue springer, Bramble, won Best in Show at the winter dog show. Two years ago she was too nervous to leave the house. We couldn&rsquo;t be prouder of her, and she&rsquo;s been very smug about her rosette ever since.', from: 'The Harris family, Droxford', example: true },
      { id: 'diamond-anniversary', cat: 'milestones', village: 'Wickham', date: '2026-12-05', img: 'moment-anniversary', alt: 'A couple in their late seventies laughing together over tea and cake in a cottage garden',
        title: 'Sixty years: happy diamond anniversary, Pat and Ken', text: 'Married at St Nicholas&rsquo; on a snowy December morning in 1966, and still making each other laugh every day. Happy anniversary to the best mum and dad, nan and grandad. All our love.', from: 'Your children and grandchildren', example: true },
      { id: 'bulb-planter', cat: 'thanks', village: 'Soberton', date: '2026-12-03', img: 'moment-volunteer', alt: 'A smiling volunteer in a high-visibility vest planting bulbs on a village verge',
        title: 'Thank you, Margaret, for two thousand bulbs', text: 'For the third autumn running, Margaret has planted bulbs along the verges on her own time and with her own trowel, over two thousand this year. Come spring, the whole village will see what she&rsquo;s been up to. Thank you, Margaret.', from: 'Your neighbours in Soberton', example: true },
      { id: 'remembering-joan', cat: 'remembering', village: 'West Meon', date: '2026-12-01', img: null,
        title: 'Remembering Joan', text: 'Joan loved her garden, the church choir and a proper cup of tea. For forty years she welcomed everyone to the Thursday coffee morning as if they were family. We miss her laugh and her lemon drizzle. Remembered with love.', from: 'Friends at the Thursday coffee morning', example: true },
      { id: 'carol-singers', cat: 'just-because', village: 'Hambledon', date: '2026-12-07', img: null,
        title: 'Carols at the window', text: 'To the children who sang carols outside our window on Sunday evening: my husband hasn&rsquo;t been well enough to get out this winter, and you brought Christmas to us. We&rsquo;re still humming.', from: 'Ann, Hambledon', example: true },
      { id: 'welcome-isla', cat: 'milestones', village: 'Swanmore', date: '2026-11-28', img: null,
        title: 'Welcome to the world, Isla', text: 'Isla arrived on 21 November weighing 7lb 2oz, and has already wrapped her big brother round her little finger. Thank you to the midwives and to everyone who has dropped round with meals.', from: 'Sophie and Tom, Swanmore', example: true },
      { id: 'roadside-help', cat: 'thanks', village: 'Denmead', date: '2026-11-30', img: null,
        title: 'To the driver who stopped', text: 'When my car broke down in the rain on the Hambledon road, you stopped, lent me your phone and waited with me for the recovery van. You didn&rsquo;t have to. Thank you.', from: 'Mark, Denmead', example: true },
    ],
  };
  return { SITE, sections, areas, villages, slug, articles, events, partners, commercial, themes, initiatives, vifSchedule, lens, competition, campaigns, guides, tools, contacts, villageGeo, sampleBody: body, moments, bizTypes, groupCats, groups, findPeople };
})();
