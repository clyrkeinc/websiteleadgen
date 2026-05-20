# Adding a new niche to the lead-gen pipeline

This pipeline was built for restaurants but is now niche-agnostic. To target a
new vertical (chiropractors, med spas, dentists, plumbers, …) you create a new
folder under `src/niches/`, register it, and run.

You do **not** need to touch `src/core/` or `run-website-city.js` unless you're
changing pipeline behavior. A new vertical is a config + template exercise.

---

## At a glance

The pipeline has two halves:

| Layer | Where | What it knows |
|---|---|---|
| **Core** (niche-agnostic) | `src/core/` | Google Places API, Puppeteer scrape, Cloudflare deploy, SMTP + IMAP, CSV + Google Sheet tracking, dedup |
| **Niche** (niche-specific) | `src/niches/<name>/` | Search term, landing-page template(s), cold-email HTML, subject line, Cloudflare project name |

Each niche exports a single object with this shape:

```js
{
  name: 'chiropractors',
  searchCategory: 'chiropractors',
  cloudflareProjectName: 'chiropractor-pages',
  emailTemplatePath: '<absolute path to email.html>',
  emailSubject: 'Built a website for {{businessName}} — take a look',
  generateLandingPage(business, config) {
    return { html: '<!doctype html>…', templateName: 'chiro-default' };
  },
}
```

`src/core/` reads that shape and drives the pipeline. That's the entire contract.

---

## Step-by-step: add "chiropractors"

### 1. Create the niche folder

```
src/niches/chiropractors/
  index.js              ← the contract object
  email.html            ← cold-email HTML (use {{placeholders}})
  templates/
    default.js          ← landing-page generator: (business, config) → HTML string
```

The simplest way to bootstrap: copy `src/niches/restaurants/` and rename.

```bash
cp -r src/niches/restaurants src/niches/chiropractors
```

Then delete the restaurant-specific bits you don't need (e.g. `classifier.js`
is only useful if you want two landing-page styles like restaurants has — most
niches are one template).

### 2. Fill in `src/niches/chiropractors/index.js`

Use the restaurants one as reference. A minimal single-template version:

```js
import path from 'path';
import { fileURLToPath } from 'url';
import generateLandingPage from './templates/default.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const chiropractorsNiche = {
  name: 'chiropractors',
  searchCategory: 'chiropractors',
  cloudflareProjectName: 'chiropractor-pages',
  emailTemplatePath: path.join(__dirname, 'email.html'),
  emailSubject: 'I built a sample site for {{businessName}}',
  generateLandingPage(business, config) {
    return { html: generateLandingPage(business, config), templateName: 'default' };
  },
};

export default chiropractorsNiche;
```

Pick `cloudflareProjectName` carefully — it becomes the preview URL
(`https://chiropractor-pages.pages.dev/<business-slug>`). Cloudflare Pages
project names must be unique per account and lowercase/dash-only.

### 3. Write the landing-page template

`src/niches/chiropractors/templates/default.js` must default-export a function
`(business, config) => htmlString`.

The `business` object (produced by the scraper) has:

| Field | Notes |
|---|---|
| `name`, `address`, `phone`, `email` | From Google Places + website scrape |
| `category`, `subcategories` | Google Places types, human-formatted |
| `rating`, `reviewCount` | Google rating stats |
| `reviews` | Up to 5: `{ author, rating, text }` |
| `description` | `editorialSummary` from Places (often empty) |
| `hours` | `{ 'Monday': '9:00 AM – 5:00 PM', ... }` |
| `googleMapsUrl` | Direct Maps link |
| `photoRefs` | Array of Places photo references (up to 3) |
| `slug` | URL-safe slug (used as directory name) |
| `website` | The business's real site URL |

The `config` object gives you API keys and brand info:
- `config.google.apiKey` — for building photo URLs: `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=1200&key=${apiKey}`
- `config.brand.name`, `config.brand.website` — for the footer / credit line

Reference implementations (lots of copy-pasteable scaffolding):
- `src/niches/restaurants/templates/fastfood.js`
- `src/niches/restaurants/templates/sitdown.js`

They both return a full standalone HTML string (CSS inlined in a `<style>` tag).

### 4. Write the cold-email HTML

`src/niches/chiropractors/email.html` is plain HTML rendered with these
placeholders (see `src/core/emailer.js`):

| Placeholder | Value |
|---|---|
| `{{businessName}}` | `biz.name` |
| `{{category}}` | `biz.category.toLowerCase()` |
| `{{city}}` | `config.target.city` (from the CLI arg) |
| `{{landingPageUrl}}` | The deployed preview URL |
| `{{businessSlug}}` | URL-safe slug |
| `{{unsubscribeUrl}}` | Auto-generated mailto unsubscribe link |

Copy `src/niches/restaurants/email.html` and rewrite the bullets for the new
vertical (replace "reservations & online ordering" with appointment booking, etc.).

### 5. Register the niche

Edit `src/niches/index.js` and add the import + registry entry:

```js
import restaurants from './restaurants/index.js';
import chiropractors from './chiropractors/index.js';

const NICHES = {
  restaurants,
  chiropractors,
};
```

### 6. Test end-to-end

```bash
# Sanity — usage prints and your niche is listed
node run-website-city.js

# Dry-ish run against one small city
node run-website-city.js "Burlington" chiropractors
```

Watch the logs. The five stages are:

1. **Scrape** — Google Places + website email harvest
2. **Generate** — write HTML files under `data/runs/<date>/pages/<slug>/`
3. **Deploy** — `wrangler pages deploy` to `<cloudflareProjectName>.pages.dev`
4. **Send** — SMTP to each business, save to Sent via IMAP
5. **Track** — append CSV + push to Google Sheet webhook

Generated HTML files live in `data/runs/<date>/pages/` — open them in a
browser before letting the pipeline send emails, to sanity-check your template.

If stage 1 returns zero businesses, your `searchCategory` probably isn't a term
Google Places recognizes well — try variations like `"chiropractor"` (singular)
or `"chiropractic clinic"`. The scraper queries `${searchCategory} in ${city}`
and then `${searchCategory} in ${city} ${neighborhood}` for each neighborhood
in `CITY_MAP`.

### 7. **Enable Web Analytics on the new Cloudflare Pages project**

This is a one-time manual step per niche and it's easy to forget. Without it,
you cannot measure click-through rate, which makes it impossible to diagnose
whether a campaign failed due to low opens or low conversion.

The deployer prints a boxed reminder when it creates a new project — do this
immediately after the first deploy.

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Left sidebar → **Workers & Pages**
3. Click the new project (e.g. `chiropractor-pages`)
4. Click the **Metrics** tab
5. Scroll to the **Web Analytics** section at the bottom
6. Click **"Enable Web Analytics"** — free, no code change needed, auto-tracks all pages under `<project>.pages.dev/*`

Once enabled, the Metrics tab shows:
- Total requests per project (ignore the bot noise — filter by country/device)
- Top pages (which specific business slugs got traffic)
- Referrers (where visits came from — email clients show here)

Capture a baseline after a campaign: visits per 100 emails sent, conversion to reply, etc.

---

## Optional: niches with multiple landing-page styles

Restaurants ships two templates (fast food vs sit-down) because the visual
language is too different to unify. The `index.js` for restaurants uses a
classifier (`classifier.js`) to pick between them:

```js
generateLandingPage(business, config) {
  const useFastFood = isFastFood(business);
  const templateFn = useFastFood ? generateLandingPageFastFood : generateLandingPageSitdown;
  return { html: templateFn(business, config), templateName: useFastFood ? 'fast-food' : 'sit-down' };
}
```

Do the same if your niche has sub-segments (e.g. chiropractors vs
sports-injury-focused clinics, med spas vs laser-only clinics). Usually one
template is enough.

---

## Optional: tuning the `JUNK_DOMAINS` regex

`src/core/scraper.js` has a `JUNK_DOMAINS` regex that filters out email domains
we never want to contact (CDNs, social networks, directories). It currently
contains a few restaurant-adjacent entries (UberEats, DoorDash, OpenTable,
RestaurantGuru, Zomato, Foodora, Toast) — these are harmless for other niches
since no chiropractor's email ends `@doordash.com`.

If you find a new niche has its own "never contact these" directory domains
(e.g. booking platforms like Vagaro, Mindbody, Booksy, Fresha for med spas —
see `scan-medspas.js` for the diagnostic approach), add them to `JUNK_DOMAINS`.
Those additions are safe for all niches; they don't need to be per-niche.

---

## File map reference

```
run-website-city.js              entry point (accepts city + optional niche)
config.js                         global config (brand, API keys, SMTP, tracking, delays)
src/
  core/                           niche-agnostic pipeline
    scraper.js                   Google Places + Puppeteer email scrape
    generator.js                  writes HTML files per business (delegates to niche)
    deployer.js                   Cloudflare Pages deploy (niche-scoped project)
    emailer.js                    SMTP + IMAP Sent-save (renders niche email template)
    utils/
      dedup.js                   contacted.json + unsubscribed.json
      logger.js                   winston console + file
      tracker.js                  leads-tracker.csv + Google Sheets webhook
  niches/
    index.js                      registry: name → niche module
    restaurants/                  reference niche
      index.js                    the contract object
      classifier.js               fast-food vs sit-down routing
      email.html                  cold-email template
      templates/
        fastfood.js              ~2,200-line standalone HTML generator
        sitdown.js               ~2,100-line standalone HTML generator
data/                             (not in git) runtime data — contacted.json, runs/, logs/
```
