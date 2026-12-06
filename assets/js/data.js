/* Prototype content.
   Headlines, dates and excerpts are taken from meonvalleytimes.co.uk (6 Dec 2026).
   Article bodies, events beyond the first three, partners and adverts are sample copy. */
window.MVT = (() => {
  const SITE = 'https://meonvalleytimes.co.uk';

  const sections = [
    { id: 'news', name: 'News', desc: 'Everything happening across the Meon Valley' },
    { id: 'crime', name: 'Crime & Courts', desc: 'Police, courts and community safety' },
    { id: 'council', name: 'Council & Planning', desc: 'Decisions that shape where we live' },
    { id: 'environment', name: 'Environment', desc: 'Downs, rivers, wildlife and climate' },
    { id: 'education', name: 'Schools', desc: 'Schools, colleges and young people' },
    { id: 'business', name: 'Business', desc: 'Local firms, jobs and the high street' },
    { id: 'sport', name: 'Sport', desc: 'Clubs, fixtures and results' },
    { id: 'goodnews', name: 'Good News', desc: 'Kindness, milestones and community wins' },
    { id: 'nostalgia', name: 'Nostalgia', desc: 'The valley as it was' },
    { id: 'opinion', name: 'Opinion', desc: 'Columns and letters from readers' },
  ];

  const villages = ["Bishop's Waltham", 'Botley', 'Corhampton', 'Curdridge', 'Denmead', 'Droxford', 'East Meon', 'Exton', 'Hambledon', 'Meonstoke', 'Newtown', 'Shedfield', 'Shirrell Heath', 'Soberton', 'Swanmore', 'Upham', 'Waltham Chase', 'Warnford', 'West Meon', 'Wickham', 'Whiteley'];

  const body = [
    'This is sample article text for the prototype. The full story would appear here, set in a comfortable reading measure with generous line spacing so it reads well on a phone at the school gate or on a laptop at lunch.',
    'Pull quotes, photographs and embedded maps sit inside the column at natural breaks. Related coverage is linked in context rather than piled up at the end, so readers can follow a story as it develops over several days.',
    'Each article carries its village and topic tags. Readers can follow either with one tap, and the app will surface new stories that match on their home screen and, if they opt in, as a notification.',
    'At the foot of the article we ask readers for tips and photos, offer the daily newsletter and show a single clearly labelled partner message, keeping commercial content well away from the reporting itself.',
  ];

  const a = (id, title, sec, village, date, time, img, excerpt, extra = {}) => ({ id, title, sec, village, date, time, img: img ? SITE + '/wp-content/uploads/' + img : '', excerpt, body, ...extra });

  const articles = [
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
    a('nostalgia-droxford-station', 'Droxford station and the summer of 1944', 'nostalgia', 'Droxford', '2026-11-22', '10:00', '', 'Sample feature: how a quiet branch-line halt found itself at the centre of history.'),
    a('nostalgia-wickham-square', 'Market day in Wickham Square, a century ago', 'nostalgia', 'Wickham', '2026-11-15', '10:00', '', 'Sample feature: readers share photographs from family albums.'),
    a('opinion-high-street', 'Our village high streets need us more than ever this Christmas', 'opinion', "Bishop's Waltham", '2026-12-04', '07:00', '', 'Sample column: why spending a little locally goes a long way.'),
    a('sport-cricket-nets', 'Hambledon cricket club opens new winter nets', 'sport', 'Hambledon', '2026-12-01', '19:00', '', 'Sample story: the cradle of cricket gets an all-weather training space.'),
    a('business-bakery', 'Family bakery celebrates 50 years in Swanmore', 'business', 'Swanmore', '2026-11-29', '09:30', '', 'Sample story: three generations behind the counter.'),
  ];

  const events = [
    { title: 'Aladdin – The Pantomime', when: '2026-12-12', time: '7pm', where: 'Local village hall', cat: 'Theatre', free: false },
    { title: "Brew House Santa's after party DJ night", when: '2026-12-13', time: '8pm', where: "Bishop's Waltham", cat: 'Music', free: false },
    { title: 'Inferno: live ABBA tribute', when: '2026-12-19', time: '7.30pm', where: 'Meon Valley', cat: 'Music', free: false },
    { title: 'Christmas tree festival', when: '2026-12-07', time: '10am', where: 'St Peter’s, Bishop’s Waltham', cat: 'Family', free: true },
    { title: 'Winter work party on the Meon Valley Trail', when: '2026-12-10', time: '9.30am', where: 'Droxford car park', cat: 'Outdoors', free: true },
    { title: 'Carols on the square', when: '2026-12-20', time: '6pm', where: 'Wickham Square', cat: 'Family', free: true },
  ];

  // All partners and adverts are sample placements for the prototype.
  const partners = [
    { name: 'Chalk Stream Kitchen', line: 'Sunday roasts by the river', cat: 'Food & drink' },
    { name: 'Downland Motors', line: 'MOTs and servicing, Droxford', cat: 'Motoring' },
    { name: 'Square Flowers', line: 'Christmas wreaths, made locally', cat: 'Gifts' },
    { name: 'Hillside Builders', line: 'Extensions and restorations', cat: 'Home' },
    { name: 'Valley Vets', line: 'Small animal and equine care', cat: 'Pets' },
    { name: 'Meon Accountancy', line: 'Self-assessment made simple', cat: 'Services' },
  ];

  // Photo-real illustrative images generated with AI for the prototype (assets/img/photos).
  const photos = {
    police: ['bw-robbery-charge', 'bw-knife-arrest', 'bw-arrest-video', 'mobile-police', 'wickham-burglary'],
    council: ['planning-rules', 'visa-sponsorship', 'council-cuts', 'amazon-spend'],
    support: ['stalking-funding'],
    drone: ['drone-calendar'],
    smoke: ['soberton-fire'],
    volunteers: ['woodland-scheme', 'droxford-wildlife'],
    nostalgia: ['nostalgia-droxford-station', 'nostalgia-wickham-square'],
  };
  for (const [file, ids] of Object.entries(photos)) for (const id of ids) { const x = articles.find(a => a.id === id); if (x) x.photo = 'assets/img/photos/' + file + '.jpg'; }

  return { SITE, sections, villages, articles, events, partners };
})();
