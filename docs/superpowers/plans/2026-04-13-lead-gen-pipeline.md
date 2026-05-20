# Lead Generation Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an automated daily pipeline that scrapes Google Maps for businesses without websites, generates premium landing pages, deploys them to Cloudflare Pages, and sends cold outreach emails.

**Architecture:** Node.js pipeline with 5 sequential stages (scrape → generate → deploy → email → report). Each stage is a standalone module in `src/`. A single orchestrator calls them in sequence. Data flows through JSON files in `data/runs/YYYY-MM-DD/`.

**Tech Stack:** Node.js, Google Places API (New), Puppeteer, Cheerio, Wrangler CLI (Cloudflare Pages), Nodemailer, Winston logger, csv-writer

**Spec:** `docs/superpowers/specs/2026-04-13-lead-gen-pipeline-design.md`

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `config.js`
- Create: `data/contacted.json`
- Create: `data/unsubscribed.json`

- [ ] **Step 1: Initialize package.json**

```bash
cd "/Users/hamzazuberi/Downloads/Website Lead Gen"
npm init -y
```

Then update `package.json`:

```json
{
  "name": "website-lead-gen",
  "version": "1.0.0",
  "description": "Automated lead generation pipeline for ZB Media Group",
  "main": "src/orchestrator.js",
  "type": "module",
  "scripts": {
    "start": "node src/orchestrator.js",
    "scrape": "node src/scraper.js",
    "generate": "node src/generator.js",
    "deploy": "node src/deployer.js",
    "email": "node src/emailer.js",
    "test": "node --test"
  },
  "author": "ZB Media Group",
  "license": "UNLICENSED",
  "private": true
}
```

- [ ] **Step 2: Install dependencies**

```bash
npm install dotenv node-fetch nodemailer cheerio puppeteer csv-writer slugify winston
npm install -D wrangler
```

- [ ] **Step 3: Create .gitignore**

```
node_modules/
.env
data/logs/
data/runs/
data/leads-tracker.csv
data/contacted.json
data/unsubscribed.json
```

- [ ] **Step 4: Create .env.example**

```
GOOGLE_PLACES_API_KEY=your_google_places_api_key
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
SMTP_HOST=your_spacemail_smtp_host
SMTP_PORT=587
SMTP_USER=info@zbmediagroup.ca
SMTP_PASS=your_spacemail_password
```

- [ ] **Step 5: Create config.js**

```js
import 'dotenv/config';

export default {
  target: {
    city: 'Mississauga',
    category: 'restaurants',
    neighborhoods: ['Streetsville', 'Port Credit', 'Cooksville', 'Meadowvale', 'Erin Mills', 'Clarkson'],
    maxBusinesses: 50,
  },
  brand: {
    name: 'ZB Media Group',
    website: 'https://zbmediagroup.ca',
    email: 'info@zbmediagroup.ca',
    address: '2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4',
  },
  google: {
    apiKey: process.env.GOOGLE_PLACES_API_KEY,
    maxPhotosPerBusiness: 3,
    delayBetweenApiCalls: 1000,
    delayBetweenScrapes: 4000,
  },
  cloudflare: {
    apiToken: process.env.CLOUDFLARE_API_TOKEN,
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  email: {
    delayBetweenSends: 2000,
  },
};
```

- [ ] **Step 6: Create seed data files**

`data/contacted.json`:
```json
[]
```

`data/unsubscribed.json`:
```json
[]
```

- [ ] **Step 7: Create directory structure**

```bash
mkdir -p src/utils data/logs data/runs templates
```

- [ ] **Step 8: Commit**

```bash
git init
git add package.json package-lock.json .gitignore .env.example config.js data/contacted.json data/unsubscribed.json
git commit -m "feat: project scaffolding with config, dependencies, and directory structure"
```

---

### Task 2: Logger Utility

**Files:**
- Create: `src/utils/logger.js`

- [ ] **Step 1: Write logger module**

```js
import winston from 'winston';
import path from 'path';
import fs from 'fs';

const logsDir = path.resolve('data/logs');
fs.mkdirSync(logsDir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: path.join(logsDir, `${today}.log`),
    }),
  ],
});

export default logger;
```

- [ ] **Step 2: Verify it works**

Create a quick test file `test-logger.js`:
```js
import logger from './src/utils/logger.js';
logger.info('Logger test');
logger.error('Error test');
```

Run: `node test-logger.js`
Expected: See both messages in console AND a log file created at `data/logs/YYYY-MM-DD.log`.
Then delete `test-logger.js`.

- [ ] **Step 3: Commit**

```bash
git add src/utils/logger.js
git commit -m "feat: add winston logger with console and daily file output"
```

---

### Task 3: Deduplication Utility

**Files:**
- Create: `src/utils/dedup.js`

- [ ] **Step 1: Write dedup module**

```js
import fs from 'fs';
import path from 'path';

const CONTACTED_PATH = path.resolve('data/contacted.json');
const UNSUBSCRIBED_PATH = path.resolve('data/unsubscribed.json');

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function isContacted(placeId) {
  const contacted = loadJson(CONTACTED_PATH);
  return contacted.includes(placeId);
}

export function markContacted(placeId) {
  const contacted = loadJson(CONTACTED_PATH);
  if (!contacted.includes(placeId)) {
    contacted.push(placeId);
    saveJson(CONTACTED_PATH, contacted);
  }
}

export function isUnsubscribed(email) {
  const unsubs = loadJson(UNSUBSCRIBED_PATH);
  return unsubs.includes(email.toLowerCase());
}

export function filterNewBusinesses(businesses) {
  const contacted = new Set(loadJson(CONTACTED_PATH));
  const unsubs = new Set(loadJson(UNSUBSCRIBED_PATH).map(e => e.toLowerCase()));
  return businesses.filter(b => {
    if (contacted.has(b.placeId)) return false;
    if (b.email && unsubs.has(b.email.toLowerCase())) return false;
    return true;
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add src/utils/dedup.js
git commit -m "feat: add deduplication utility for contacted and unsubscribed tracking"
```

---

### Task 4: Google Places API Client

**Files:**
- Create: `src/scraper.js`

- [ ] **Step 1: Write the Places API search function**

```js
import config from '../config.js';
import logger from './utils/logger.js';

const API_BASE = 'https://places.googleapis.com/v1/places:searchText';

async function searchPlaces(query) {
  const allPlaces = [];
  let pageToken = null;

  do {
    const body = {
      textQuery: query,
      languageCode: 'en',
      ...(pageToken && { pageToken }),
    };

    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': config.google.apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.nationalPhoneNumber',
          'places.rating',
          'places.userRatingCount',
          'places.regularOpeningHours',
          'places.websiteUri',
          'places.googleMapsUri',
          'places.photos',
          'places.types',
          'places.reviews',
          'places.editorialSummary',
        ].join(','),
        ...(pageToken && { 'X-Goog-PageToken': pageToken }),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      logger.error(`Places API error: ${response.status} — ${err}`);
      break;
    }

    const data = await response.json();
    if (data.places) {
      allPlaces.push(...data.places);
    }

    pageToken = data.nextPageToken || null;

    if (pageToken) {
      await delay(config.google.delayBetweenApiCalls);
    }
  } while (pageToken);

  return allPlaces;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export { searchPlaces, delay };
```

- [ ] **Step 2: Add the filtering and normalization logic**

Append to `src/scraper.js`:

```js
import slugify from 'slugify';

function normalizeBusiness(place) {
  const name = place.displayName?.text || 'Unknown Business';
  const reviews = (place.reviews || []).slice(0, 5).map(r => ({
    author: r.authorAttribution?.displayName || 'Anonymous',
    rating: r.rating || 0,
    text: r.text?.text || '',
  }));

  const hours = {};
  if (place.regularOpeningHours?.weekdayDescriptions) {
    for (const desc of place.regularOpeningHours.weekdayDescriptions) {
      const colonIdx = desc.indexOf(':');
      if (colonIdx !== -1) {
        const day = desc.slice(0, colonIdx).trim();
        const time = desc.slice(colonIdx + 1).trim();
        hours[day] = time;
      }
    }
  }

  const category = place.types?.[0]?.replace(/_/g, ' ')?.replace(/\b\w/g, c => c.toUpperCase()) || config.target.category;

  return {
    placeId: place.id,
    name,
    address: place.formattedAddress || '',
    phone: place.nationalPhoneNumber || '',
    email: null,
    category,
    subcategories: (place.types || []).slice(0, 3).map(t => t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())),
    rating: place.rating || 0,
    reviewCount: place.userRatingCount || 0,
    reviews,
    description: place.editorialSummary?.text || '',
    hours,
    googleMapsUrl: place.googleMapsUri || '',
    photoRefs: (place.photos || []).slice(0, config.google.maxPhotosPerBusiness).map(p => p.name),
    slug: slugify(name, { lower: true, strict: true }),
  };
}

function filterNoWebsite(places) {
  return places.filter(p => !p.websiteUri);
}

export { normalizeBusiness, filterNoWebsite };
```

- [ ] **Step 3: Add the main scrape orchestration function (includes email extraction)**

Append to `src/scraper.js`:

```js
import fs from 'fs';
import path from 'path';
import { filterNewBusinesses } from './utils/dedup.js';

async function scrape() {
  const { city, category, neighborhoods, maxBusinesses } = config.target;
  logger.info(`Starting scrape: ${category} in ${city}`);

  let allPlaces = [];

  const baseQuery = `${category} in ${city}`;
  logger.info(`Querying: "${baseQuery}"`);
  const basePlaces = await searchPlaces(baseQuery);
  allPlaces.push(...basePlaces);
  logger.info(`Found ${basePlaces.length} results for base query`);

  for (const hood of neighborhoods) {
    if (allPlaces.length >= maxBusinesses * 3) break;
    const query = `${category} in ${city} ${hood}`;
    logger.info(`Querying: "${query}"`);
    await delay(config.google.delayBetweenApiCalls);
    const places = await searchPlaces(query);
    allPlaces.push(...places);
    logger.info(`Found ${places.length} results for ${hood}`);
  }

  const uniqueMap = new Map();
  for (const p of allPlaces) {
    if (p.id && !uniqueMap.has(p.id)) {
      uniqueMap.set(p.id, p);
    }
  }
  const uniquePlaces = [...uniqueMap.values()];
  logger.info(`Total unique places: ${uniquePlaces.length}`);

  const noWebsite = filterNoWebsite(uniquePlaces);
  logger.info(`Without website: ${noWebsite.length}`);

  const normalized = noWebsite.map(normalizeBusiness);
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`After dedup: ${newBusinesses.length}`);

  logger.info('Extracting emails from Google Maps listings...');
  const withEmails = [];
  let browser;
  try {
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });

    for (const biz of newBusinesses.slice(0, maxBusinesses * 2)) {
      if (withEmails.length >= maxBusinesses) break;

      if (!biz.googleMapsUrl) continue;

      try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.goto(biz.googleMapsUrl, { waitUntil: 'networkidle2', timeout: 15000 });
        await delay(2000);

        const html = await page.content();
        const $ = cheerio.load(html);
        const pageText = $('body').text();

        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const matches = pageText.match(emailRegex);

        let email = null;
        if (matches) {
          const validEmails = matches.filter(e =>
            !e.includes('google') &&
            !e.includes('gstatic') &&
            !e.includes('youtube') &&
            !e.includes('example.com') &&
            !e.endsWith('.png') &&
            !e.endsWith('.jpg')
          );
          email = validEmails[0] || null;
        }

        await page.close();

        if (email) {
          biz.email = email;
          withEmails.push(biz);
          logger.info(`✓ ${biz.name} — ${email}`);
        } else {
          logger.info(`✗ ${biz.name} — no email found, skipping`);
        }
      } catch (err) {
        logger.warn(`Email extraction failed for ${biz.name}: ${err.message}`);
      }

      await delay(config.google.delayBetweenScrapes);
    }
  } finally {
    if (browser) await browser.close();
  }

  logger.info(`Businesses with emails: ${withEmails.length}`);

  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(path.join(runDir, 'scraped.json'), JSON.stringify(withEmails, null, 2));

  logger.info(`Scrape complete. ${withEmails.length} businesses saved to data/runs/${today}/scraped.json`);
  return withEmails;
}

export default scrape;
```

- [ ] **Step 4: Verify scraper runs without errors (dry run)**

Create a `.env` file with the user's actual Google Places API key, then:

```bash
node -e "import scrape from './src/scraper.js'; scrape().then(r => console.log('Done:', r.length)).catch(e => console.error(e));"
```

Expected: The scraper runs, queries the API, and outputs businesses to `data/runs/YYYY-MM-DD/scraped.json`. Check the file to verify data shape matches the spec.

- [ ] **Step 5: Commit**

```bash
git add src/scraper.js
git commit -m "feat: add Google Places scraper with email extraction and dedup"
```

---

### Task 5: Landing Page Generator — Design Phase

**CRITICAL: This task requires invoking the `ui-ux-pro-max` and `frontend-design` skills.**

**Files:**
- Create: `src/generator.js`
- Create: `src/templates/landing-page.js` (template function that returns HTML string)

- [ ] **Step 1: Design the landing page template**

**Invoke `ui-ux-pro-max` skill** with this context:
- Product type: Local business landing page
- Industry: Restaurant (first target, but must be adaptable to other industries)
- Goal: Convert cold lead into a paying web design client
- Requirements from spec:
  - Hero with business name, category tagline, CTA buttons (Call Now, Get Directions)
  - About/Highlights section with personalized copy from reviews
  - Reviews/social proof with star rating and snippets
  - Hours of operation table
  - Location with Google Maps embed
  - Footer with "Website by ZB Media Group" credit
- Mobile-first, single HTML file, all CSS inline
- Industry-adaptive color scheme (warm tones for restaurants)
- Must look like a $2000+ professional design job

**Then invoke `frontend-design` skill** to generate the actual HTML/CSS template.

The template should be a JavaScript function in `src/templates/landing-page.js` that accepts a business data object and returns a complete HTML string:

```js
export default function generateLandingPage(business, config) {
  // business = { name, address, phone, email, category, subcategories,
  //              rating, reviewCount, reviews, description, hours,
  //              googleMapsUrl, photoRefs, slug }
  // config = { brand, google: { apiKey } }
  //
  // Returns: complete HTML string (single file, all CSS inline)
}
```

The function must:
- Use the business's actual data for all content
- Generate a personalized tagline from reviews/description
- Compute an industry-adaptive color palette from `business.category`
- Build Google Maps embed URL using Maps Embed API: `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address)}`
- Build photo URLs: `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=800&key=${apiKey}`
- Include click-to-call `tel:` links
- Include Get Directions link to `business.googleMapsUrl`
- Include "Website by ZB Media Group" footer linking to zbmediagroup.ca

- [ ] **Step 2: Write the generator module**

`src/generator.js`:

```js
import fs from 'fs';
import path from 'path';
import generateLandingPage from './templates/landing-page.js';
import config from '../config.js';
import logger from './utils/logger.js';

async function generate(businesses) {
  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);

  logger.info(`Generating ${businesses.length} landing pages...`);

  for (const biz of businesses) {
    const bizDir = path.join(pagesDir, biz.slug);
    fs.mkdirSync(bizDir, { recursive: true });

    const html = generateLandingPage(biz, config);
    fs.writeFileSync(path.join(bizDir, 'index.html'), html);
    logger.info(`Generated page: ${biz.slug}/index.html`);
  }

  logger.info(`Page generation complete. ${businesses.length} pages in data/runs/${today}/pages/`);
  return businesses;
}

export default generate;
```

- [ ] **Step 3: Preview one generated page in browser**

After generating pages for scraped data, open one in a browser to verify quality:

```bash
open "data/runs/YYYY-MM-DD/pages/<first-business-slug>/index.html"
```

**USER APPROVAL GATE:** The user must see and approve the landing page quality before proceeding. If the design isn't premium enough, iterate on the template.

- [ ] **Step 4: Commit**

```bash
git add src/generator.js src/templates/landing-page.js
git commit -m "feat: add landing page generator with premium HTML template"
```

---

### Task 6: Cloudflare Pages Deployer

**Files:**
- Create: `src/deployer.js`

- [ ] **Step 1: Write the deployer module**

```js
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';

const DEPLOY_DIR = path.resolve('data/deploy-stage');

function getProjectName() {
  return `${config.target.category}-${config.target.city}`.toLowerCase().replace(/\s+/g, '-');
}

function ensureProject(projectName) {
  try {
    execSync(`npx wrangler pages project list`, {
      env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    // Check if project exists in output — if not, create it
  } catch {
    // List failed, try creating anyway
  }

  try {
    execSync(`npx wrangler pages project create ${projectName} --production-branch=main`, {
      env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    logger.info(`Created Cloudflare Pages project: ${projectName}`);
  } catch (err) {
    if (err.message?.includes('already exists') || err.stderr?.includes('already exists')) {
      logger.info(`Project ${projectName} already exists`);
    } else {
      throw err;
    }
  }
}

async function deploy(businesses) {
  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);
  const projectName = getProjectName();

  logger.info(`Deploying to Cloudflare Pages project: ${projectName}`);

  ensureProject(projectName);

  // Prepare staging directory with all pages (existing + new)
  fs.mkdirSync(DEPLOY_DIR, { recursive: true });

  // Copy any previously deployed pages if staging dir already has content
  // (from prior runs — the staging dir accumulates over time)

  // Copy new pages into staging
  for (const biz of businesses) {
    const src = path.join(pagesDir, biz.slug);
    const dest = path.join(DEPLOY_DIR, biz.slug);
    if (fs.existsSync(src)) {
      fs.mkdirSync(dest, { recursive: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  }

  // Deploy the entire staging directory
  try {
    const output = execSync(
      `npx wrangler pages deploy "${DEPLOY_DIR}" --project-name=${projectName} --branch=main`,
      {
        env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
        encoding: 'utf-8',
        stdio: 'pipe',
      }
    );
    logger.info(`Deployment output: ${output.trim()}`);
  } catch (err) {
    logger.error(`Deployment failed: ${err.message}`);
    throw err;
  }

  // Build deployment mapping
  const baseUrl = `https://${projectName}.pages.dev`;
  const deployments = businesses.map(biz => ({
    placeId: biz.placeId,
    name: biz.name,
    slug: biz.slug,
    url: `${baseUrl}/${biz.slug}`,
  }));

  const runDir = path.resolve(`data/runs/${today}`);
  fs.writeFileSync(path.join(runDir, 'deployments.json'), JSON.stringify(deployments, null, 2));

  // Attach URLs back to business objects
  for (const biz of businesses) {
    biz.landingPageUrl = `${baseUrl}/${biz.slug}`;
  }

  logger.info(`Deployed ${businesses.length} pages. Base URL: ${baseUrl}`);
  return businesses;
}

export default deploy;
```

- [ ] **Step 2: Test deployment with a single page**

Requires `.env` to have `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set. Test with one business from the scrape output:

```bash
node -e "
import deploy from './src/deployer.js';
const testBiz = [{ placeId: 'test', name: 'Test Business', slug: 'test-business' }];
deploy(testBiz).then(r => console.log('Deployed:', r)).catch(e => console.error(e));
"
```

Expected: A live URL at `restaurants-mississauga.pages.dev/test-business`.

- [ ] **Step 3: Commit**

```bash
git add src/deployer.js
git commit -m "feat: add Cloudflare Pages deployer with Wrangler CLI"
```

---

### Task 7: Email Template — Draft for Approval

**Files:**
- Create: `templates/email.html`

- [ ] **Step 1: Draft the HTML email template**

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; margin:0 auto; background:#ffffff;">
    <tr>
      <td style="padding:32px 24px;">
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          Hi {{businessName}},
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          I came across {{businessName}} while looking at top-rated {{category}} in {{city}}, and I noticed you don't have a website yet.
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          I took the liberty of building a free sample website for your business so you can see what's possible:
        </p>
        <p style="text-align:center; margin:24px 0;">
          <a href="{{landingPageUrl}}" style="display:inline-block; padding:14px 28px; background-color:#2563eb; color:#ffffff; text-decoration:none; border-radius:6px; font-size:16px; font-weight:600;">
            View Your Free Website
          </a>
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          This is a fully functional, mobile-friendly website with your real business info — your address, phone number, hours, and customer reviews. It's already live.
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          If you like it, I can connect it to a custom domain (like {{businessSlug}}.ca) and add extra features — online ordering, booking, a menu page, whatever you need.
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 16px;">
          Would you be interested in a quick 10-minute call to discuss?
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 4px;">
          Best,
        </p>
        <p style="font-size:16px; color:#333; line-height:1.6; margin:0 0 0;">
          <strong>ZB Media Group</strong><br>
          <a href="https://zbmediagroup.ca" style="color:#2563eb;">zbmediagroup.ca</a><br>
          info@zbmediagroup.ca
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 24px; background:#f9fafb; border-top:1px solid #e5e7eb; font-size:12px; color:#9ca3af; line-height:1.5;">
        <p style="margin:0 0 8px;">
          This is a commercial message from ZB Media Group, 2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4.
        </p>
        <p style="margin:0;">
          <a href="{{unsubscribeUrl}}" style="color:#9ca3af;">Unsubscribe</a> — You're receiving this because your email was publicly listed on your Google Business profile.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
```

**Subject line options (pick one):**
- `I built a free website for {{businessName}}`
- `{{businessName}} — your free website is ready`
- `Free website for {{businessName}} (no strings attached)`

- [ ] **Step 2: Present email template to user for approval**

**USER APPROVAL GATE:** Show the user the rendered email template and subject line options. Do NOT proceed with the emailer until the user approves the copy.

- [ ] **Step 3: Commit**

```bash
git add templates/email.html
git commit -m "feat: add cold outreach email template (pending approval)"
```

---

### Task 8: Email Sender

**Files:**
- Create: `src/emailer.js`

- [ ] **Step 1: Write the emailer module**

```js
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';
import { markContacted, isUnsubscribed } from './utils/dedup.js';

const EMAIL_TEMPLATE = fs.readFileSync(path.resolve('templates/email.html'), 'utf-8');

const SUBJECT_TEMPLATE = 'I built a free website for {{businessName}}';

function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] || '');
}

function createTransport() {
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: false,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function sendEmails(businesses) {
  const transport = createTransport();
  const results = [];

  logger.info(`Sending emails to ${businesses.length} businesses...`);

  // Verify SMTP connection first
  try {
    await transport.verify();
    logger.info('SMTP connection verified');
  } catch (err) {
    logger.error(`SMTP connection failed: ${err.message}`);
    throw err;
  }

  for (const biz of businesses) {
    if (!biz.email || !biz.landingPageUrl) {
      logger.warn(`Skipping ${biz.name}: missing email or landing page URL`);
      results.push({ name: biz.name, status: 'skipped', reason: 'missing data' });
      continue;
    }

    if (isUnsubscribed(biz.email)) {
      logger.info(`Skipping ${biz.name}: unsubscribed`);
      results.push({ name: biz.name, status: 'skipped', reason: 'unsubscribed' });
      continue;
    }

    const templateData = {
      businessName: biz.name,
      category: biz.category.toLowerCase(),
      city: config.target.city,
      landingPageUrl: biz.landingPageUrl,
      businessSlug: biz.slug,
      unsubscribeUrl: `mailto:${config.brand.email}?subject=Unsubscribe&body=Please%20remove%20${encodeURIComponent(biz.email)}%20from%20your%20mailing%20list`,
    };

    const html = renderTemplate(EMAIL_TEMPLATE, templateData);
    const subject = renderTemplate(SUBJECT_TEMPLATE, templateData);

    try {
      await transport.sendMail({
        from: `"${config.brand.name}" <${config.brand.email}>`,
        to: biz.email,
        subject,
        html,
      });

      markContacted(biz.placeId);
      logger.info(`✓ Email sent to ${biz.name} (${biz.email})`);
      results.push({ name: biz.name, email: biz.email, status: 'sent' });
    } catch (err) {
      logger.error(`✗ Email failed for ${biz.name}: ${err.message}`);
      results.push({ name: biz.name, email: biz.email, status: 'failed', error: err.message });
    }

    await delay(config.email.delayBetweenSends);
  }

  transport.close();
  logger.info(`Email sending complete. ${results.filter(r => r.status === 'sent').length}/${results.length} sent successfully.`);
  return results;
}

export default sendEmails;
```

- [ ] **Step 2: Commit**

```bash
git add src/emailer.js
git commit -m "feat: add email sender with Nodemailer SMTP and CAN-SPAM/CASL compliance"
```

---

### Task 9: CSV Tracker

**Files:**
- Create: `src/utils/tracker.js`

- [ ] **Step 1: Write the CSV tracker**

```js
import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import path from 'path';
import logger from './logger.js';

const CSV_PATH = path.resolve('data/leads-tracker.csv');

const HEADERS = [
  { id: 'date', title: 'Date Contacted' },
  { id: 'name', title: 'Business Name' },
  { id: 'address', title: 'Address' },
  { id: 'phone', title: 'Phone' },
  { id: 'email', title: 'Email' },
  { id: 'category', title: 'Category' },
  { id: 'rating', title: 'Google Rating' },
  { id: 'reviewCount', title: 'Review Count' },
  { id: 'landingPageUrl', title: 'Landing Page URL' },
  { id: 'emailSent', title: 'Email Sent' },
  { id: 'googleMapsUrl', title: 'Google Maps Link' },
];

export async function appendToTracker(businesses, emailResults) {
  const today = new Date().toISOString().slice(0, 10);
  const fileExists = fs.existsSync(CSV_PATH);

  const emailStatusMap = new Map();
  for (const r of emailResults) {
    emailStatusMap.set(r.name, r.status);
  }

  const records = businesses.map(biz => ({
    date: today,
    name: biz.name,
    address: biz.address,
    phone: biz.phone,
    email: biz.email,
    category: biz.category,
    rating: biz.rating,
    reviewCount: biz.reviewCount,
    landingPageUrl: biz.landingPageUrl || '',
    emailSent: emailStatusMap.get(biz.name) === 'sent' ? 'yes' : 'no',
    googleMapsUrl: biz.googleMapsUrl,
  }));

  const writer = createObjectCsvWriter({
    path: CSV_PATH,
    header: HEADERS,
    append: fileExists,
  });

  await writer.writeRecords(records);
  logger.info(`Updated leads-tracker.csv with ${records.length} records`);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/utils/tracker.js
git commit -m "feat: add CSV lead tracker for master spreadsheet"
```

---

### Task 10: Orchestrator

**Files:**
- Create: `src/orchestrator.js`

- [ ] **Step 1: Write the orchestrator**

```js
import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';
import { appendToTracker } from './utils/tracker.js';
import scrape from './scraper.js';
import generate from './generator.js';
import deploy from './deployer.js';
import sendEmails from './emailer.js';

async function run() {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  const report = {
    date: today,
    target: `${config.target.category} in ${config.target.city}`,
    businesses_found: 0,
    emails_found: 0,
    pages_generated: 0,
    pages_deployed: 0,
    emails_sent: 0,
    errors: [],
  };

  try {
    // Stage 1: Scrape
    logger.info('=== STAGE 1: SCRAPE ===');
    const businesses = await scrape();
    report.businesses_found = businesses.length;
    report.emails_found = businesses.length;

    if (businesses.length === 0) {
      logger.info('No new businesses found. Pipeline complete.');
      fs.writeFileSync(path.join(runDir, 'report.json'), JSON.stringify(report, null, 2));
      return report;
    }

    // Stage 2: Generate landing pages
    logger.info('=== STAGE 2: GENERATE ===');
    await generate(businesses);
    report.pages_generated = businesses.length;

    // Stage 3: Deploy to Cloudflare Pages
    logger.info('=== STAGE 3: DEPLOY ===');
    await deploy(businesses);
    report.pages_deployed = businesses.filter(b => b.landingPageUrl).length;

    // Stage 4: Send emails
    logger.info('=== STAGE 4: EMAIL ===');
    const emailResults = await sendEmails(businesses);
    report.emails_sent = emailResults.filter(r => r.status === 'sent').length;

    // Stage 5: Update tracker
    logger.info('=== STAGE 5: REPORT ===');
    await appendToTracker(businesses, emailResults);

  } catch (err) {
    logger.error(`Pipeline error: ${err.message}`);
    report.errors.push({ stage: 'pipeline', error: err.message });
  }

  // Write daily report
  fs.writeFileSync(path.join(runDir, 'report.json'), JSON.stringify(report, null, 2));

  logger.info('=== PIPELINE COMPLETE ===');
  logger.info(`Found: ${report.businesses_found} | Pages: ${report.pages_generated} | Deployed: ${report.pages_deployed} | Emails: ${report.emails_sent}`);

  return report;
}

run().catch(err => {
  logger.error(`Fatal: ${err.message}`);
  process.exit(1);
});

export default run;
```

- [ ] **Step 2: Commit**

```bash
git add src/orchestrator.js
git commit -m "feat: add pipeline orchestrator with 5-stage sequential execution"
```

---

### Task 11: End-to-End Single Business Test

- [ ] **Step 1: Verify `.env` has all required credentials**

Check that `.env` contains:
- `GOOGLE_PLACES_API_KEY` (user has this)
- `CLOUDFLARE_API_TOKEN` (need to set up with user)
- `CLOUDFLARE_ACCOUNT_ID` (need to set up with user)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (Spacemail creds)

- [ ] **Step 2: Run scraper for 1 business**

Temporarily set `maxBusinesses: 1` in `config.js`, then:

```bash
node src/orchestrator.js
```

- [ ] **Step 3: Review the generated landing page**

Open the generated HTML in a browser:
```bash
open data/runs/YYYY-MM-DD/pages/<slug>/index.html
```

**USER APPROVAL GATE:** User must approve landing page quality.

- [ ] **Step 4: Review the deployed page**

Check the live Cloudflare URL from `data/runs/YYYY-MM-DD/deployments.json`.

- [ ] **Step 5: Review the email (send test to yourself first)**

Before sending to the actual business, modify the emailer to send to `info@zbmediagroup.ca` as a test. Verify the email looks right.

**USER APPROVAL GATE:** User must approve email copy and appearance.

- [ ] **Step 6: Send to actual business**

After both approvals, run the full pipeline for 1 business with real email sending.

- [ ] **Step 7: Verify tracking**

Check:
- `data/contacted.json` — has the place ID
- `data/leads-tracker.csv` — has the row
- `data/runs/YYYY-MM-DD/report.json` — accurate counts
- `data/logs/YYYY-MM-DD.log` — full log trace

- [ ] **Step 8: Scale to 50 and commit**

Set `maxBusinesses: 50` in `config.js`.

```bash
git add -A
git commit -m "feat: complete pipeline verified end-to-end, scaled to 50/day"
```

---

## Summary

| Task | Description | Key Files |
|------|-------------|-----------|
| 1 | Project scaffolding | `package.json`, `config.js`, `.env.example` |
| 2 | Logger utility | `src/utils/logger.js` |
| 3 | Dedup utility | `src/utils/dedup.js` |
| 4 | Google Places scraper + email extraction | `src/scraper.js` |
| 5 | Landing page generator (design-critical) | `src/generator.js`, `src/templates/landing-page.js` |
| 6 | Cloudflare Pages deployer | `src/deployer.js` |
| 7 | Email template (requires user approval) | `templates/email.html` |
| 8 | Email sender | `src/emailer.js` |
| 9 | CSV tracker | `src/utils/tracker.js` |
| 10 | Orchestrator | `src/orchestrator.js` |
| 11 | End-to-end test | All files |

**Approval gates:** Task 5 (landing page preview), Task 7 (email template), Task 11 (full E2E).
