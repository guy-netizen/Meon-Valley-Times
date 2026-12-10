# Meon Valley Times: new look website and app (prototype)

A clickable, responsive redesign of [meonvalleytimes.co.uk](https://meonvalleytimes.co.uk) that also installs as a Progressive Web App.
Static HTML, CSS and JavaScript with no build step, ready for Netlify.

**Content:** headlines, dates and excerpts are taken from the live site (6 December 2026). Article bodies, events beyond the first three, partner businesses and adverts are sample content. The logo is the Meon Valley Times logo. All pictures are photo-real AI images with people (`assets/img/photos/`); there are no drawn or vector illustrations. A story whose photo is missing simply shows no picture.

## December 9 iteration: a warmer local paper

Following the editor's feedback that the first prototype felt too clinical, this iteration keeps Steve's masthead (the live site's own logo file) and the strapline "In the heart of your community", and makes the site warmer and more useful without a rebrand.

- **Main navigation (6 items):** Home, News, Our villages, Local life, What's on, Discover local. Secondary links (Newsletter, About us, Work with us, Contact, Search, Support MVT) sit in the top bar and the menu.
- **News:** the live site's categories (Business, Crime, Education, Environment, Good News, Leisure, Opinion, In the Spotlight, Sport, News in Brief) live inside News as a category bar (`#news`, `#s-<category>`).
- **Homepage:** latest news with News in brief and Most read, In the Spotlight, Find your village, Life in the Meon Valley, Good news, Upcoming events, Nostalgia and heritage, Reader photographs, Discover local businesses, Community contributions, newsletter and reader support.
- **Taxonomy:** every article is published once at `#a-<id>` and carries `cats`, `villages` and `themes` (see `data.js`). Category, village and Local life pages are all filtered views of the same list, so nothing is duplicated. Articles show an "Also in" row to make this visible.
- **Our villages:** `#villages` (21 villages in four proposed areas) and a page per village (`#v-<village>`). Village in focus is set up as a recurring initiative, shown as in development.
- **Local life:** `#local-life`. Only themes with published stories are shown as sections (Good news, Nostalgia and heritage, A greener Meon Valley). The others (Meon Valley Heroes, Our valley our stories, Why we love the Meon Valley, Through your lens, the photography calendar, Young Meon Valley) exist in the structure and are listed as in development.
- **Reusable thematic template:** `themeView()` in `app.js` (`#t-<theme>`): introduction, image, automatically populated stories, optional partner recognition (`partner`) and one side advert, calls to action, a Tally embed when `tally` is set (a labelled slot until then), and newsletter sign-up.
- **Discover local:** "Helping local businesses thrive", five guides (food and drink, homes and gardens, shopping and services, local jobs and careers, things to do; empty guides are marked in development), free listing call to action, cross-link to Work with us.
- **Work with us:** unchanged pricing. New "Ways to work with us" routes, including links out to the existing partnership builder and visualiser (`tools` in `data.js`) for later integration.
- **Support MVT:** `#support`, readers only: voluntary contributions, sharing stories, recommending us, volunteering. Kept apart from business partnerships.

## Advertising and partnership infrastructure (9 Dec, second pass)

- **One configuration file:** `assets/js/ads.js` holds the formats, every placement (unique reference, page, section, village or category, position, format, exclusive or rotating, house promotion) and every booking (advertiser, placements, targeting, artwork or composed creative, destination, start and end dates, priority, active flag, label). All advertisers are fictional samples.
- **Components:** `slot(id, context)` draws a display advert, a house promotion or nothing; `partnerBox(id)` draws "Supported by" section partner recognition. Pages only name placement ids. Space is reserved at the exact size; phones get their own 320×100 layout.
- **Rules:** dates and active flags respected; rotating placements weighted by priority; never the same advertiser twice on a page; no advertising on articles marked `sensitive`; unsold positions collapse or show a house promotion.
- **Inventory:** `#inventory` lists formats, all placements with status, sample bookings and the site architecture. `?preview=ads` (or the footer switch) outlines every position on the site with its reference, and previews unlaunched sections. `node tools/export-placements.js` writes `assets/data/placements.json` and the downloadable inventory `assets/data/placements.csv` (columns defined once in `assets/js/inventory.js`).
- **Placement visualiser** (`visualiser.html`, `visualiser.html#<placement id>`): reads `assets/js/ads.js` directly and opens the real pages at desktop (1280px) and mobile (390px) width side by side, with a preview booking in the chosen placement. Sizes and visibility are measured from the rendered page. Filters by the four opportunity types (advertising, enhanced business profiles, section partnerships, initiative sponsorship), page and search; branding (name, logo, photo, colours, copy) stays in the browser. `?embed` shows only the details and previews, for use inside the partnership finder. Every placement in `ads.js` has `opportunity`, `route`, `devices` and `conditions`, so a new placement appears in the site, inventory, CSV and visualiser from one edit.
- **Not built:** impression and click reporting, booking, scheduling, payment, artwork upload.

## Reader contributions in place (9 Dec)

Every invitation to contribute (homepage, Nostalgia, reader photographs, village pages, Local life themes, What's on, Support, About, Village in focus) now opens one shared form directly on the page instead of an email link. Readers choose news tip, community news, letter, event or photograph; event fields and a photo upload appear as needed. It posts to a Netlify form named `reader-contribution`, like the other prototype forms. Form detection and notifications must be switched on in Netlify for submissions to arrive.

## Get the app, without a pop-up (9 Dec)

A calm "Get the Meon Valley Times app" strip sits on the homepage (after Community contributions) and the Saved page, and readers can hide it. Unsold sidebar rectangles (every section, theme, guide, village and the article sidebar) fall back to an app house promotion. Every "Get the app" link uses the browser's own install prompt where it exists, otherwise it opens `#app`, which has steps for iPhone, Android and computers. None of it shows once the site is running as the installed app. The phone banner remains: phones only, third page view, dismissible.

## Annual programme: photography, Village in focus, seasonal campaigns (9 Dec)

All configured in `assets/js/data.js`; existing placement references are unchanged.

- **Photography** (`#photography` in Local life) has two separate journeys. *Through your lens* (`#t-lens`, `MVT.lens`) is open all year: gallery with captions and credits, photograph of the month, in-page submission (Tally placeholder), optional partner. *Calendar photography competition* (`#t-calendar`, `MVT.competition`) is time-bound: dates, two age categories with six winners each, draft rules, judging, prizes, under-16 guardian permission, separate calendar reproduction permission, entry form placeholder, shortlist, winners and calendar sales sections. Unconfirmed values are `null` and are left out for readers. Lens photos are never entered into the competition.
- **Village in focus** (`#village-in-focus`, `MVT.vifSchedule`): this month, next month with an invitation to contribute, list a business or partner, proposed schedule, and an archive that stays on each village page. Entries marked `proposed` are labelled in the development view; readers see this month and next only.
- **Seasonal campaigns** (`MVT.campaigns`, `#c-<id>`): 18 time-bound campaigns hosted in existing sections. Only `launched` campaigns reach readers; active and starting-soon ones are highlighted on the homepage and their host page. After the end date, `archive` campaigns stay readable without a call to action. Each campaign with `ads` gets `CAMP-<ID>-PARTNER`, `-LB` and `-MREC` (Remembrance has none). The full programme is in `#inventory`.

## About us and the coverage map (9 Dec)

- `#about` uses Guy's final reader-facing copy (who we are, what matters to us, coverage area, more than local news, how we're funded, good for local business, get involved, editorial standards). Outstanding checks for Steve are in the handover document, not on the page.
- `coverageMap(id)` + `initMaps()` + `buildMap()` in `app.js`: a label-led map on About us and Our villages, drawn with Leaflet (vendored in `assets/vendor/leaflet`, BSD-2) and no map tiles. Every village name and dot is a link straight to its village page; labels are re-placed at each zoom to avoid overlaps, with leader lines where needed. The A to Z list underneath is the accessible alternative.
- Village locations: `MVT.villageGeo` in `data.js`, from Ordnance Survey grid references (Wikipedia, BritishPlaceNames.uk).
- Base map: `assets/data/meon-map.json`. Coastline from OpenStreetMap land polygons (ODbL, attribution shown on the map), clipped and smoothed. River Meon is a simplified course through its source and mouth grid references (Wikipedia) and the villages it flows through; replace with OS Open Rivers geometry (free, OGL) before launch. Neighbouring towns from GeoNames (CC BY 4.0). Parish outlines: ONS Parishes and Non Civil Parished Areas (December 2024) Boundaries EW BGC (Open Government Licence v3.0, contains OS data); the 17 parishes containing our 21 communities are tinted, neighbours outlined. Newtown sits in Soberton parish; Shirrell Heath and Waltham Chase in Shedfield; Corhampton and Meonstoke share one parish.
- The village list matches the live site: Southwick replaces Whiteley, so `VIL-WHITELEY-*` placements became `VIL-SOUTHWICK-*`.

## Work with us, simplified (10 Dec)

The main page (`#work-with-us`) keeps the headline and audience figures and offers four journeys: Advertise your business (first and most prominent), Get your business listed, Become a local partner and Support a community project. Below them is a full-width "See your business on our website" feature linking to `visualiser.html` (built on PR 6), then a short contact section with Andrea and a simple enquiry form (Netlify form `work-enquiry`, with a hidden `topic` field saying which page it came from).

Secondary pages: `#advertise` (website advertising, newsletter promotions, featured listings and paid business features, with prices, how to book and a booking form; website display rates show "Rates on request" until agreed), `#partnerships` (the four paid packages with expandable inclusions, section and feature partnerships, FAQ), `#community-projects` (Meon Moments plus the existing proposed projects). All prices, packages, features and projects still come from `MVT.commercial`; no placements or data were removed. The partnership builder is no longer linked from these pages and is kept for internal planning. Preview images: `assets/img/wk-preview-{desktop,mobile}.jpg` are screenshots of the prototype homepage.

## Discover local: directory search (10 Dec)

Above the Local business directory listings: search (name, service, trade or keyword, accent-insensitive), business type (specific types from `MVT.bizTypes`, grouped by guide; only types with listings are offered), village or area (a village shows businesses based there plus those with `area: 'valley'`; "Serving the whole Meon Valley" shows only those), sort A to Z (default) or Z to A, Clear filters, and a live results count. All filters combine and run in the browser. The four guides above now filter the directory in place: `#g-<guide>` renders Discover local with that guide applied (and its DL-<GUIDE> placements), and tapping the active guide shows all again. Free listings and enhanced profiles are both searchable and keep their styling. Each listing has `type`, `tags` (search keywords) and optional `area`. Four fictional sample listings were added (plumber, electrician, café, hairdresser).

The service worker now fetches `.json` data network first, and the map data URL is versioned, so map changes show without a second reload.

## Meon Moments (10 Dec)

"Celebrating valley life, one little moment at a time." A space for reader thank-yous, proud moments, milestones, tributes and everyday moments, in five categories: Meon Thanks, Proud moments, Life's milestones, Remembering and Just because. It is not a news category. Community heroes was removed (Guy, 10 Dec) to avoid confusion with the separate Meon Valley Heroes campaign, which has its own nomination process and partnerships.

- Main navigation item between Local life and What's on, plus menu and footer links. Routes: `#moments` (landing page), `#m-<id>` (a single moment, the link people share), `#share-moment` (the landing page, scrolled to the form).
- Data: `MVT.moments` in `data.js` holds six categories and the moments. The eight example moments are fictional (`example: true`) and labelled only in the development view. Four have photo-real AI images (`assets/img/photos/moment-*.jpg`, ElevenLabs flow YQUFzuInOJHi3BL4jHmO).
- Cards show the category, title, message, who it is from, the village and the date, with or without a photo. Readers can filter by category and village, and share a moment by Facebook, WhatsApp, X or copied link.
- Homepage: a permanent feature showing the latest four moments, with "Share your moment" and "See all moments".
- Submission: the in-page form (`contribForm('moment')`) sends to the existing Netlify form `reader-contribution`, adding moment type, signature and headline fields. The dedicated Tally form goes where the development-view placeholder sits, feeding the Airtable MVT community content hub (`MVT.moments.tally`). Every moment is moderated, with no automatic publishing, comments or accounts.
- Commercial: one founding supporter, `MOMENTS-PARTNER`, exclusive, labelled "Supported by". It shows under the introduction and as a credit line in the homepage feature and on single moments. The sample booking is PT-009, fictional. There is no display advertising on Meon Moments.

## Development view

Readers never see notes for the team. Add `?preview=dev` (or `?preview=ads`) to any URL to switch on the development view: it shows every advertising position with its reference, AI image captions, sample labels, unconfirmed schedules, unlaunched sections and the prototype notes in the footer. The footer button turns it off again.

## Run it

```
python3 -m http.server 8000   # then open http://localhost:8000
```

On Netlify: connect this repo, no build command, publish directory `.` (already set in `netlify.toml`). Netlify form detection is deliberately off: the prototype's forms are demonstrations, and live submissions will go through Tally and Airtable (see `PROTOTYPE-STATUS.md`).

## Design approach

| Borrowed pattern | From | How it's used here |
|---|---|---|
| Centred masthead, thin rules, serif headlines, generous white space | NYT | Logo centred, Source Serif 4 headlines, 1px rules instead of boxes |
| Lead story with linked follow-ups | NYT | Lead story carries "related" bullets so a developing story reads as one package |
| "Latest" timeline with timestamps and a Live strip | BBC News | Right rail on desktop, Live banner for developing stories |
| Numbered "Most read" | BBC / NYT | Right rail, large lime numerals |
| Bottom tab bar, saved stories, personalised "for you" | BBC News app | Home, Near me, What's On, Saved, Menu on phones |
| Section fronts with a clear lead + list | Both | Every section and the homepage blocks |

Brand: white ground, ink `#141827`, valley green `#2f4f24`, lime `#b0d236` (one accent), olive `#9e842f` for Nostalgia. Inter for UI, Source Serif 4 for reading.

## Information architecture

The current site splits navigation into News by Area, Nostalgia by area, a separate category bar and several footer category lists, so the same story can be reached five ways and some (Crime, Good News) are hidden in a second row.

Proposed structure:

- **Home**: live strip, top stories, latest, **News near you** (personalised by village), most read, section blocks, What's On, Nostalgia, Support local, newsletter, support us.
- **Near you**: one village picker (all 21 villages) replaces the two village menus. It's remembered on the device and drives the homepage module, the app tab and (later) push alerts. Villages become tags, not menus.
- **Sections** (topics, one level): News, Crime & Courts, Council & Planning, Environment, Schools, Business, Sport, Good News, Nostalgia, Opinion.
- **What's On**: listings with filters (This weekend, Free, Family) and "Add your event".
- **Support local**: the business directory, merged from "Local Businesses / Find a Service / Advertising Features".
- **About**: About, Write for us, Submit a story, Contact, Advertise, Support us (moved out of the main bar into the menu, footer and utility bar).

Each article has one section and one village, shown as a breadcrumb, with "Follow" buttons for both.

## Commercial opportunities (UX first)

All paid placements are labelled and never sit inside headlines or the first paragraphs. At most one advert is in view at a time.

1. **Section sponsorship**: "Supported by" line beside a section title (Environment, Good News & Sport in the demo).
2. **What's On presenter**: listings page and homepage carousel.
3. **Newsletter partner**: The Valley Briefing.
4. **Weather sponsor**: utility bar.
5. **Support local directory**: paid listings with featured partners on the homepage.
6. **Partner content**: one labelled message mid-article.
7. **Display**: one leaderboard between bands, one side panel (MPU) per page.
8. **Reader support**: monthly supporter band (replaces the GoFundMe banner).

The `#advertise` page sets out sample packages, a four-step sign-up, the community rate for charities and the advertising promises to readers.

Worked examples of each stream (all sample content): a labelled partner feature (`#a-partner-chalk-stream`, also in More top stories), the in-article partner message below the third paragraph, the Support Local directory (`#support-local`), a sample Valley Briefing email with its partner slot and Charity of the month (`#briefing`), and the weather sponsor card on Near me (shown on phones too).

## PWA

`manifest.webmanifest` (icons, shortcuts to Near me / What's On / Saved), `sw.js` (offline shell), an install banner on phones, safe-area padding for the tab bar.

## Files

```
index.html                 page shell (header, footer, overlays)
assets/css/styles.css      all styles, light and dark
assets/js/data.js          prototype content
assets/js/app.js           views, routing (#home, #s-crime, #a-<id>, #whats-on, #near-me, #saved, #advertise)
assets/img/                logo, white logo, hills mark, app icons
manifest.webmanifest, sw.js, netlify.toml
```
