# Automated Lead Generation Pipeline — Design Spec

**Date:** 2026-04-13
**Owner:** ZB Media Group (zbmediagroup.ca)
**Status:** Draft

---

## 1. Overview

An automated daily pipeline that:
1. Scrapes Google Maps for businesses without websites in a target city + niche
2. Scrapes email addresses from their Google Maps listings
3. Generates a premium, personalized landing page for each business
4. Deploys all pages to Cloudflare Pages under a single project per niche
5. Sends a cold email to each business with a link to their new landing page

Target throughput: 50 businesses per day.
First target: **Restaurants in Mississauga**.

---

## 2. Tech Stack

- **Runtime:** Node.js
- **Scraping:** Google Places API (New) + Puppeteer/Cheerio for email extraction
- **Page generation:** Inline HTML/CSS/JS templating in Node
- **Deployment:** Cloudflare Pages via Wrangler CLI
- **Email:** Nodemailer over Spacemail SMTP
- **Scheduling:** Cron or Claude Code scheduled task

---

## 3. Project Structure

```
website-lead-gen/
├── src/
│   ├── scraper.js          # Google Places API + email extraction
│   ├── generator.js        # Landing page HTML builder
│   ├── deployer.js         # Wrangler CLI integration
│   ├── emailer.js          # SMTP email sender
│   ├── orchestrator.js     # Full pipeline runner
│   └── utils/
│       ├── logger.js       # Console + file logging
│       └── dedup.js        # Contacted-business deduplication
├── data/
│   ├── contacted.json      # Master list of contacted business Place IDs
│   ├── unsubscribed.json   # Unsubscribe blocklist
│   ├── leads-tracker.csv   # Master spreadsheet of all leads
│   ├── logs/               # Daily log files (YYYY-MM-DD.log)
│   └── runs/               # Per-run output
│       └── YYYY-MM-DD/
│           ├── scraped.json
│           ├── pages/          # Generated HTML files
│           ├── deployments.json
│           └── report.json
├── templates/
│   └── email.html          # Email template (must be approved before use)
├── config.js               # Targeting, brand info, limits
├── package.json
└── .env                    # API keys, SMTP creds (gitignored)
```

---

## 4. Module Design

### 4.1 Scraper (`src/scraper.js`)

**Input:** City + business category from `config.js`.

**Process:**
1. Query Google Places API (New) Text Search endpoint: `"restaurants in Mississauga"`
2. Request fields: `id, displayName, formattedAddress, nationalPhoneNumber, rating, userRatingCount, regularOpeningHours, websiteUri, googleMapsUri, photos, types, reviews, editorialSummary`
3. Paginate using `nextPageToken` (20 results per page, up to 60 per query)
4. For broader coverage, run multiple queries with neighborhood refinements (e.g. "restaurants in Mississauga Streetsville", "restaurants in Port Credit")
5. **Filter:** Discard any business where `websiteUri` is present
6. **Deduplicate:** Check each business `id` (Place ID) against `data/contacted.json` — skip if already contacted
7. **Email extraction:** For each remaining business, visit their Google Maps listing page and scrape for an email address. If no email found, skip the business entirely
8. **Enrich:** Extract review text snippets (top 3-5 reviews), business description, and photo references
9. **Output:** Write qualifying businesses to `data/runs/YYYY-MM-DD/scraped.json`

**Business data shape:**
```json
{
  "placeId": "ChIJ...",
  "name": "Joe's Pizza",
  "address": "123 Main St, Mississauga, ON",
  "phone": "+1 905-555-1234",
  "email": "joe@joespizza.com",
  "category": "Pizza Restaurant",
  "subcategories": ["Italian Restaurant", "Pizza Delivery"],
  "rating": 4.5,
  "reviewCount": 128,
  "reviews": [
    { "author": "Sarah M.", "rating": 5, "text": "Best pizza in Mississauga..." }
  ],
  "description": "Family-owned pizza restaurant since 1998",
  "hours": {
    "Monday": "11:00 AM - 10:00 PM",
    ...
  },
  "googleMapsUrl": "https://maps.google.com/...",
  "photoRefs": ["photo_ref_1", "photo_ref_2"],
  "slug": "joes-pizza"
}
```

**Rate limits:**
- 1-second delay between Places API calls
- 3-5 second delay between Google Maps page scrapes (avoid bot detection)
- Max 3 photo fetches per business

**Cost estimate:** ~$5-10/month at 50 businesses/day.

### 4.2 Landing Page Generator (`src/generator.js`)

**Input:** Array of business objects from `scraped.json`.

**Output:** One `index.html` file per business in `data/runs/YYYY-MM-DD/pages/<slug>/`.

**Page structure:**

1. **Hero Section**
   - Business name as H1
   - Category tagline (e.g. "Authentic Italian Cuisine in Mississauga")
   - Background: Google Places photo if available, tasteful gradient fallback
   - Two CTA buttons: "Call Now" (tel: link) and "Get Directions" (Google Maps link)

2. **About / Highlights Section**
   - Personalized copy derived from Google reviews and description
   - Highlights what real customers praise (e.g. "Known for our hand-tossed dough and fresh ingredients")
   - This is NOT generic filler — each page reads differently based on the business

3. **Reviews / Social Proof**
   - Star rating displayed with visual stars
   - Total review count
   - 2-3 actual customer review snippets

4. **Hours of Operation**
   - Clean table layout
   - Today's hours highlighted

5. **Location & Contact**
   - Google Maps embed (Maps Embed API — free, no limits)
   - Full address
   - Click-to-call phone button
   - Get directions button

6. **Footer**
   - "Website by ZB Media Group" linking to zbmediagroup.ca

**Design principles:**
- Industry-adaptive color schemes mapped from Google business category:
  - Restaurants/food: warm tones (amber, terracotta, cream)
  - Trades/services (plumbing, HVAC): professional blues, slate
  - Health/wellness: greens, soft neutrals
  - Retail: modern neutrals with accent colors
- Modern typography via Google Fonts CDN
- Mobile-first responsive design
- CSS-only scroll animations (no heavy JS dependencies)
- Single HTML file with all CSS inline, images from Google CDN
- Must pass Lighthouse performance audit with 90+ score
- **Design quality is the #1 priority** — pages must look like a $2000+ professional job

**Skills to invoke during implementation:** `ui-ux-pro-max` and `frontend-design` for maximum design quality.

### 4.3 Deployer (`src/deployer.js`)

**Strategy:** One Cloudflare Pages project per niche-city combo.

- Project naming: `<niche>-<city>` (e.g. `restaurants-mississauga`)
- Each business is a subfolder: `/<slug>/index.html`
- URL pattern: `restaurants-mississauga.pages.dev/joes-pizza`

**Process per run:**
1. Check if the niche project exists; if not, create it via `wrangler pages project create`
2. Pull existing deployed files (so we don't overwrite previous businesses)
3. Copy new business pages into the project directory
4. Deploy entire project: `wrangler pages deploy <dir> --project-name=<slug>`
5. Record each business → URL mapping in `data/runs/YYYY-MM-DD/deployments.json`

**Auth:** `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in `.env`, passed to Wrangler as environment variables.

**Error handling:** If deployment fails, log the error and skip email sending for all businesses in that batch. Retry on next run.

**Future option:** Attach custom domain (e.g. `restaurants.zbmediagroup.ca`) to the Cloudflare Pages project.

### 4.4 Email Sender (`src/emailer.js`)

**Stack:** Nodemailer with Spacemail SMTP.

**SMTP config (from `.env`):**
```
SMTP_HOST=<spacemail SMTP host>
SMTP_PORT=587
SMTP_USER=info@zbmediagroup.ca
SMTP_PASS=<password>
```

**Process per business:**
1. Render `templates/email.html` with business-specific data:
   - Business name
   - City/location
   - Landing page URL
   - Personalized pitch line
2. Send via Nodemailer with proper headers
3. Log result (sent/failed/bounced)
4. Add business Place ID to `data/contacted.json`
5. Update `data/leads-tracker.csv`

**Email template requirements:**
- Must be approved by owner before any sends
- Professional, non-spammy tone
- Subject line: attention-grabbing but honest
- Body includes: personalized greeting, mention of their city, link to their landing page, brief value prop, CTA
- Footer includes:
  - Physical address: 2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4
  - Unsubscribe link
  - "This is a commercial message" disclosure (CAN-SPAM / CASL)
- Note: Since recipients are in Canada, we must comply with **CASL** (Canada's Anti-Spam Legislation), not just CAN-SPAM. CASL is stricter. The email must include sender identification, contact info, unsubscribe mechanism, and a clear statement of purpose. We're relying on the "conspicuously published" implied consent provision for business contact info found on public listings.

**Rate limiting:** 2-second delay between sends to avoid SMTP throttling.

**Email template will be drafted and presented for approval before any sends.**

### 4.5 Orchestrator (`src/orchestrator.js`)

**Single entry point:** `node src/orchestrator.js`

**Pipeline stages (sequential):**
```
Scrape → Generate → Deploy → Email → Report
```

**Per-business error isolation:** Each business is processed independently through all stages. If a business fails at any stage, it is logged and skipped. The pipeline continues with the remaining businesses.

**Configuration (`config.js`):**
```js
module.exports = {
  target: {
    city: "Mississauga",
    category: "restaurants",
    neighborhoods: ["Streetsville", "Port Credit", "Cooksville", "Meadowvale"],
    maxBusinesses: 50
  },
  brand: {
    name: "ZB Media Group",
    website: "https://zbmediagroup.ca",
    email: "info@zbmediagroup.ca",
    address: "2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4"
  },
  deployment: {
    // Project name: "restaurants-mississauga" (auto-derived from target)
    // URL pattern: restaurants-mississauga.pages.dev/<business-slug>
  }
};
```

**Daily report (`data/runs/YYYY-MM-DD/report.json`):**
```json
{
  "date": "2026-04-13",
  "target": "restaurants in Mississauga",
  "businesses_found": 47,
  "emails_found": 22,
  "pages_generated": 22,
  "pages_deployed": 22,
  "emails_sent": 22,
  "errors": []
}
```

**Tracking spreadsheet (`data/leads-tracker.csv`) columns:**
- Date Contacted
- Business Name
- Address
- Phone
- Email
- Category
- Google Rating
- Review Count
- Landing Page URL
- Email Sent (yes/no)
- Google Maps Link

---

## 5. Required Credentials (`.env`)

```
GOOGLE_PLACES_API_KEY=<user's key>
CLOUDFLARE_API_TOKEN=<to be set up>
CLOUDFLARE_ACCOUNT_ID=<to be set up>
SMTP_HOST=<spacemail host>
SMTP_PORT=587
SMTP_USER=info@zbmediagroup.ca
SMTP_PASS=<spacemail password>
```

---

## 6. Dependencies

```json
{
  "dependencies": {
    "node-fetch": "^3.x",
    "nodemailer": "^6.x",
    "cheerio": "^1.x",
    "puppeteer": "^22.x",
    "csv-writer": "^1.x",
    "dotenv": "^16.x",
    "slugify": "^1.x",
    "winston": "^3.x"
  },
  "devDependencies": {
    "wrangler": "^3.x"
  }
}
```

---

## 7. Legal Compliance

- **CASL (Canada):** Relies on implied consent for conspicuously published business contact info. Emails include full sender identification, physical address, and one-click unsubscribe. **Note:** CASL implied consent for published emails is a legal gray area — the email must be relevant to the recipient's business role. Consider consulting a lawyer before scaling. The pipeline is designed to make compliance easy to adjust.
- **CAN-SPAM (US):** Compliant via: accurate headers, non-deceptive subject, physical address, unsubscribe mechanism, ad disclosure.
- **Unsubscribe:** Maintained in `data/unsubscribed.json`, checked before every send. Unsubscribe requests processed within 24 hours (handled on next pipeline run).
- **Google API TOS:** Using Places API data to build pages is permitted for display purposes. Photos served via Google's CDN with API key parameter.

---

## 8. Implementation Order

1. Project scaffolding (package.json, config, .env, directory structure)
2. Scraper module (Places API + email extraction)
3. Landing page generator (the core — premium design quality)
4. Cloudflare deployer
5. Email template (draft + approval)
6. Email sender
7. Orchestrator + logging + reporting
8. End-to-end test with a single business
9. Scale to 50/day after approval

---

## 9. Safety Gates

- **No emails sent** without explicit owner approval of the email template
- **No pages deployed** without owner previewing at least one example page
- **Single business test** before scaling to full daily runs
- All API keys stored in `.env`, never committed to git
