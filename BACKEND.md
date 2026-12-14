# Backend needed before launch: free business listings

> **Update, 10 December 2026:** Guy decided that submissions will be managed in **Tally and Airtable** wherever appropriate. Netlify form detection stays off: the prototype demonstrates the forms but does not collect live submissions. Read the Netlify Forms references below as the prototype's current wiring, not as the recommendation. See `PROTOTYPE-STATUS.md`.

The prototype builds the full front end for free directory submissions. The parts below are **not** built yet. Nothing in the prototype pretends they work.

## What works in the prototype today

- **Submission form:** business registrations use the live Tally form (https://tally.so/r/xVdEeE), which writes to the Business and Partnerships Hub (Google Sheet). Every link adds `?source=` (homepage, menu, discover-local, work-with-us, partnerships, about-us, our-villages, packages, village-page, village-in-focus, old-link), and village links add `&village=` to pre-select the village. The old prototype form is retired: `#add-business` and `/add-your-business.html` redirect to the Tally form.
- **Where submissions show up:** the Tally form writes each registration to the "Directory submissions (Tally)" tab of the Hub, which feeds the Directory applications tab for review. Nothing is published to the website automatically.
- **Admin mock-up:** `#admin-listings` (or `/admin-listings.html`) is a visual mock-up of the review screen. It has no login, no real data and no working actions.

## Needed before launch

1. **Database.** Store submissions and published listings with a unique reference and a status: Pending approval, More information requested, Approved, Rejected or Unpublished. Keep these apart from the public listing data:
   - private verification details
   - internal notes
   - commercial interests
   - marketing consent: status, date and the exact wording shown

   Options include Netlify Blobs or Netlify DB on the current host, or Supabase or Airtable. Each needs to be chosen and set up.
2. **Server-side validation and spam protection.** Use a Netlify Function or similar, so rules can't be bypassed by skipping the browser. Netlify Forms has basic spam filtering; reCAPTCHA or Turnstile could be added.
3. **Image storage.** Store uploaded logos and photos with server-side checks on file type and size. Netlify Forms caps uploads at 8MB per submission, so a dedicated store such as Netlify Blobs or S3 may be better.
4. **Email service.** For example Postmark, Resend or SendGrid. A sending domain (meonvalleytimes.co.uk) needs SPF and DKIM set up. Emails needed:
   - a notification to andrea.wilcox@meonvalleytimes.co.uk with the reference and a secure review link
   - an automatic acknowledgement to the applicant (copy below)
   - an approval email with a link to the live listing (copy below)

   API keys must stay server-side, never in front-end code.
5. **Admin login.** A password-protected admin for named MVT team members, for example Netlify Identity or Auth0. It should let them:
   - view and filter submissions
   - spot duplicates
   - edit submissions
   - add notes
   - approve, reject or request more information
   - publish, unpublish and update listings
   - export a CSV for the CRM
6. **Publishing.** When a submission is approved, it is added to the public directory under its category and village. The directory currently reads sample data from `assets/js/data.js`.
7. **Privacy.** The privacy notice and directory listing terms need updating to cover business submissions, verification data and marketing consent. They are currently linked to the existing pages on meonvalleytimes.co.uk.

## Email copy (from the brief)

**Acknowledgement**, subject: *Thank you for adding your business to the Meon Valley Times*

> Thank you for submitting your business to the Meon Valley Times local business directory.
> We're building a comprehensive guide to the businesses, services and experiences that make our communities such a special place to live, work and visit.
> Our team will review your submission and may contact you if we need any further information. Once your listing has been approved, we'll send you a link to your business profile.
> Thank you for being part of our local business community.
> The Meon Valley Times team
> In the heart of your community

**Approval**, subject: *Your Meon Valley Times business listing is live*

> Good news! Your business is now included in the Meon Valley Times local business directory.
> You can view your listing using the link below.
> [Business profile link]
> If you need to update any information, please contact our team.
> We look forward to helping more local people discover the businesses on their doorstep.
> Kind regards
> Andrea Wilcox, Commercial partnerships, Meon Valley Times
