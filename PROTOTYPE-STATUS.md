# Prototype status: what works and what is demonstration only

For Steve's review, 10 December 2026. These are development notes and never appear on reader-facing pages.
On the site itself, sample content is marked "Illustrative sample" where it could be mistaken for real advertising.

## Works now, in the browser
- **Navigation and pages:** every section, village, Local life theme, guide, campaign, Meon Moments, About us and the four Work with us pages (`#work-with-us`, `#advertise`, `#partnerships`, `#community-projects`).
- **Discover local directory:** search, business type, village, sort and clear. The filtering runs in the browser over the sample listings.
- **Community groups directory (18 Dec):** second tab in Discover local (#community-groups) with its own search, type of group, village and sort, plus "A guide to community groups" in the guides row and a Community groups section on village pages. Listings are 12 samples in MVT.groups (data.js), shaped like the Hub's Community groups tab. "Add your community group" links go to the live Tally form https://tally.so/r/Eq1Mjr (source tags: directory-header, discover-local, discover-local-empty, menu), which feeds the Hub tab "Community group submissions (Tally)". Free listings only: never businesses, opportunities or marketing lists.
- **Discover local refinements (18 Dec):** "Add your business" button beside the business directory heading (Tally xVdEeE, source directory-header). The fifth guide is now "Find your people" (#find-your-people), an editorial page with six sections driven by MVT.findPeople in data.js: section text, links (directory deep links such as #community-groups/charity), featured stories and extra entries. Sample entries show in development view only. No ad slots on the new page. Guy 18 Dec: charities sit in Community groups (Foodbank moved to GRP-0013); the business type "Charity shops" stays for charities with a public trading activity. Discover local intro now covers businesses and community groups.
- **Latest news (`#s-news`):** lists the newest stories from every news category, so it needs no separate tagging. Its placements (`NEWS-NEWS-*`) now appear like those on any other section.
- **Coverage map (About us, Our villages):** draws ONS parish boundaries and village labels from `assets/data/meon-map.json`.
- **"See your business on our website" (`visualiser.html`, for prospective advertisers):**
  - seven plain-English opportunities (front page, village pages, news and sections, guide sponsorship, Meon Moments, seasonal campaigns and initiatives, enhanced profiles), each with a village, section, guide or campaign to choose where it applies;
  - a ready-made example on the real pages, in a browser window and in a phone; one preview at a time with a Desktop / Mobile switch on smaller screens;
  - "Try it with your business" (name, logo, photo, message, colour; more options folded away), which stays in the visitor's browser;
  - "Enquire about this opportunity" opens the enquiry form (`#enquire`) with the chosen opportunity filled in and sent as the `interest` field.
- **Placement visualiser, internal (`placements.html`):** all 267 placements with IDs, measured sizes, creative specifications and the CSV download, for the commercial team. Not linked from public pages. Both visualisers read `assets/js/ads.js` (the simple page's groupings are `showcase` there) and share `assets/js/viz-core.js`. On the production site this page needs real access control; the prototype site as a whole is password protected.
- **Advertise with us (`#advertise-with-us`):** renamed from "Work with us" on 18 Dec. `#work-with-us`, `work-with-us.html` and `/work-with-us` still open it; the `work-with-us` source tags and the `work-enquiry` form name are unchanged.
- **Saved stories, choosing a village, share links, Copy link and Get the app (installable).** These use the browser's own storage and features.
- **Advertising rules:** dates, rotation, one advertiser per page, no advertising on sensitive stories, and house promotions when a position is unsold. These all run from `assets/js/ads.js`.

## Built, but not connected to a live system (demonstration)
Decision (Guy, 10 December): the prototype is for reviewing and demonstrating the proposed functionality, not for collecting live enquiries. **Netlify form detection stays off.** For the live site, submissions will be managed in **Tally and Airtable** wherever appropriate, not in another system.
- **Forms** are front-end demonstrations. In the code they post to Netlify Forms, which is switched off. There are five:
  - contact Andrea (`work-enquiry`)
  - reader contributions and moments (`reader-contribution`)
  - newsletter sign-up (`newsletter-signup`)
  - the partnership finder enquiry, on the separate work-with-us site
- **Because form detection is off,** every form tells the person it couldn't send and offers an email address instead. None of them claims a submission was received when it wasn't.
- **Nothing is sent or emailed.**
- **Newsletter sign-ups are not added to a mailing list,** because no newsletter service is connected.
- **Meon Moments:** submissions are moderated by hand. The Tally form for the Airtable community content hub is a placeholder, shown only in the development view.

## Demonstration only
- **Advertisers, partners, bookings and featured listings are fictional samples** (`sample: true`, labelled "Illustrative sample"). No real business has agreed to appear.
- **No booking, payment, artwork upload or reporting exists.** Placement and booking IDs are written onto each slot for an ad server or analytics tool to count later.
- **Prices:** proposed prices excluding VAT, awaiting approval. Display rates that haven't been agreed show "Rates on request".
- **The listings admin screen (`#admin-listings`)** is a visual mock-up with no login and no working actions.
- **The partnership builder (separate work-with-us site)** is for internal sales conversations and is not linked from the public pages.

## Final refinements (10 December, afternoon)
- **Work with us:** the agreed "Good for local business. Good for our community." introduction, then the four choices, then the figures. No package comparisons.
- **Discover local:** a reader-led introduction ("Discover more of what's on your doorstep."), then guides, directory, filters and sorting. "Proud to be a local business?" sits lower down, with "Add your business for free" and "Explore ways to work with us".
- **Our villages:** a heading, a short introduction and an A to Z list of the 21 village pages. The map stays on About us.
- **"See your business on our website":** the mobile preview is now a clean 390px screen, with no phone frame.
- **Brand pass, following the MVT brand guide:**
  - headings are Oswald Bold in sentence case, and body text is Open Sans;
  - colours are dark olive #35401A, lime #B0D235 as an accent, charcoal #58595B and ochre #9E852F used sparingly;
  - backgrounds are white;
  - heavy shadows and decorative gradients are removed;
  - styles are shared through CSS variables (`--head`, `--sans`, `--green`, `--lime`, `--olive`, `--ink`) in `assets/css/styles.css`.
- **Not changed:** the placement inventory (267), the five Meon Moments categories, directory search, the community initiatives and the larger masthead logo.

## Outstanding before launch
- Connect the forms to Tally and the Airtable community content hub, replacing the prototype's Netlify Forms code. This covers reader contributions, Meon Moments, business listings, enquiries to Andrea and the newsletter.
- Choose a newsletter service and connect the sign-up forms.
- Replace sample advertisers and bookings with real ones, using an ad server or booking process.
- Confirm prices, and the company details still marked TBC.
- Real photography to replace the AI-generated images. These are captioned in the development view. The brand guide says "no AI-generated photographic substitutes", so this is needed before launch.
