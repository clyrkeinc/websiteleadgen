import config from '../../config.js';
import logger from './utils/logger.js';
import { filterNewBusinesses } from './utils/dedup.js';
import { inferServices } from './utils/services.js';
import slugify from 'slugify';
import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import https from 'https';

const API_BASE = 'https://places.googleapis.com/v1/places:searchText';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Strict email regex — TLD capped at 4 chars so adjacent words (caHours, comPhone) can't be swallowed
const EMAIL_RE = /[a-zA-Z][a-zA-Z0-9._%+-]{0,63}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}(?![a-zA-Z])/g;

// Domains we never want as a business contact (CDNs, social, directories, form builders)
const JUNK_DOMAINS = /google|gstatic|youtube|example\.com|email\.com|domain\.com|mysite\.com|sentry|w3\.org|schema\.org|cloudflare|facebook\.com|fbcdn|instagram\.com|linkedin\.com|apple\.com|microsoft|mozilla|wikipedia|yelp\.c|tripadvisor|ubereats|uber\.com|doordash|skip.*dishes|grubhub|opentable|411\.ca|yellowpages|mapquest|restaurantguru|blogto|zomato|deliveroo|foodora|wolt\.com|toast\.com|squarespace|wix\.com|godaddy/i;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Google Places API (New) — Text Search with pagination (max 60 results/query)
// ---------------------------------------------------------------------------

// HTTPS request with hard timeout. Uses Node's built-in https.request
// (NOT global fetch) because Node 20's undici-backed fetch can hang
// indefinitely after some number of requests, even with AbortController
// or Promise.race. https.request + req.setTimeout is rock-solid.
function httpsPostJson(url, headers, bodyObj, timeoutMs) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const body = JSON.stringify(bodyObj);
    const req = https.request(
      {
        method: 'POST',
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        headers: {
          ...headers,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'Connection': 'close', // no keep-alive
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf-8');
          resolve({ status: res.statusCode, text });
        });
        res.on('error', reject);
      },
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error(`request timeout after ${timeoutMs}ms`));
    });
    req.write(body);
    req.end();
  });
}

async function searchPlaces(query) {
  const allPlaces = [];
  let pageToken = null;
  const REQUEST_TIMEOUT_MS = 30000;
  const MAX_RETRIES = 2;

  const fieldMask = [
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
    'places.location',           // lat/lng for accurate map centering
    'nextPageToken',
  ].join(',');

  do {
    const body = {
      textQuery: query,
      languageCode: 'en',
      ...(pageToken && { pageToken }),
    };

    let result;
    let attempt = 0;
    while (attempt <= MAX_RETRIES) {
      try {
        result = await httpsPostJson(
          API_BASE,
          {
            'X-Goog-Api-Key': config.google.apiKey,
            'X-Goog-FieldMask': fieldMask,
          },
          body,
          REQUEST_TIMEOUT_MS,
        );
        break;
      } catch (err) {
        attempt++;
        if (attempt > MAX_RETRIES) {
          logger.warn(`Places API failed after ${MAX_RETRIES + 1} tries (${err.message}) — skipping "${query}"`);
          return allPlaces;
        }
        const backoff = 2000 * attempt;
        logger.warn(`Places API ${err.message}, retry ${attempt}/${MAX_RETRIES} in ${backoff}ms — "${query}"`);
        await delay(backoff);
      }
    }

    if (result.status !== 200) {
      logger.error(`Places API error: ${result.status} — ${result.text.slice(0, 200)}`);
      break;
    }

    let data;
    try {
      data = JSON.parse(result.text);
    } catch (err) {
      logger.error(`Places API returned invalid JSON for "${query}"`);
      break;
    }

    if (data.places) allPlaces.push(...data.places);

    pageToken = data.nextPageToken || null;
    if (pageToken) await delay(config.google.delayBetweenApiCalls);
  } while (pageToken);

  return allPlaces;
}

// ---------------------------------------------------------------------------
// Normalization — convert raw Places API response into a clean business object
// ---------------------------------------------------------------------------

function cleanBusinessName(raw) {
  // Strip SEO spam Google lets businesses stuff into their name
  // e.g. "Mohabbat Restaurant | Indian food in Toronto | Best Biryani"
  return (raw || 'Unknown Business')
    .split(/\s*[|–—]\s*/)[0]
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeBusiness(place) {
  const name = cleanBusinessName(place.displayName?.text);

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

  const category =
    place.types?.[0]
      ?.replace(/_/g, ' ')
      ?.replace(/\b\w/g, c => c.toUpperCase()) || config.target.category;

  const normalized = {
    placeId: place.id,
    name,
    address: place.formattedAddress || '',
    phone: place.nationalPhoneNumber || '',
    email: null,
    category,
    types: place.types || [],
    subcategories: (place.types || [])
      .slice(0, 3)
      .map(t => t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())),
    rating: place.rating || 0,
    reviewCount: place.userRatingCount || 0,
    reviews,
    description: place.editorialSummary?.text || '',
    hours,
    googleMapsUrl: place.googleMapsUri || '',
    // Lat/lng for the service-area map (avoids needing to geocode the
    // address separately — Places API gives us this for free as part of
    // the search response).
    longitude: place.location?.longitude ?? null,
    latitude:  place.location?.latitude  ?? null,
    photoRefs: (place.photos || [])
      .slice(0, config.google.maxPhotosPerBusiness)
      .map(p => p.name),
    slug: slugify(name, { lower: true, strict: true }),
  };

  // Inference run AFTER normalization so it sees the cleaned `name` and
  // `description` along with the raw `types` / `reviews`.
  normalized.services = inferServices(normalized);

  return normalized;
}

// ---------------------------------------------------------------------------
// Email extraction — pull emails out of a block of HTML/text
// ---------------------------------------------------------------------------

function extractEmails(text) {
  const matches = text.match(EMAIL_RE) || [];
  return [...new Set(
    matches
      .map(e => e.toLowerCase())
      .filter(e => {
        if (JUNK_DOMAINS.test(e)) return false;
        if (/\.(png|jpe?g|svg|webp|gif)$/i.test(e)) return false;
        if (e.startsWith('noreply') || e.startsWith('no-reply')) return false;
        if (e.length >= 60) return false;
        // Reject phone-number-like local parts (4+ digits = likely concatenated phone)
        const localPart = e.split('@')[0];
        const digitCount = (localPart.match(/\d/g) || []).length;
        if (digitCount > 3) return false;
        return true;
      })
  )];
}

// ---------------------------------------------------------------------------
// Visit a business's website (+ up to 2 contact/about pages) and pull emails
// ---------------------------------------------------------------------------

async function scrapeOwnWebsiteEmail(page, websiteUrl) {
  const foundEmails = new Set();

  const harvest = ($) => {
    extractEmails($('body').text()).forEach(e => foundEmails.add(e));
    $('a[href^="mailto:"]').each((_, el) => {
      const href = $(el).attr('href') || '';
      let email = href.replace('mailto:', '').split('?')[0].trim().toLowerCase();
      try { email = decodeURIComponent(email).trim(); } catch {}
      if (email && email.includes('@') && !JUNK_DOMAINS.test(email) && email.length < 60) {
        foundEmails.add(email);
      }
    });
  };

  try {
    await page.goto(websiteUrl, { waitUntil: 'networkidle2', timeout: 15000 });
    await delay(1500);

    let $ = cheerio.load(await page.content());
    harvest($);

    // Look for contact / about page links on the same domain
    const baseHost = new URL(websiteUrl).hostname;
    const contactLinks = new Set();
    $('a').each((_, el) => {
      const href = $(el).attr('href') || '';
      const text = ($(el).text() || '').toLowerCase();
      if (text.includes('contact') || text.includes('about') ||
          href.toLowerCase().includes('contact') || href.toLowerCase().includes('about')) {
        try {
          const full = new URL(href, websiteUrl).href;
          if (new URL(full).hostname === baseHost) contactLinks.add(full);
        } catch { /* bad URL, skip */ }
      }
    });

    for (const link of [...contactLinks].slice(0, 2)) {
      try {
        await page.goto(link, { waitUntil: 'networkidle2', timeout: 10000 });
        await delay(1000);
        harvest(cheerio.load(await page.content()));
      } catch { /* page load failed, move on */ }
    }
  } catch { /* homepage load failed */ }

  return [...foundEmails];
}

// ---------------------------------------------------------------------------
// Shared discovery — Places API → dedup. Used by both the email-outreach
// flow (scrapeWithWebsite) and the cold-call flow (scrapeWithoutWebsite).
// ---------------------------------------------------------------------------

async function findBusinesses() {
  const { city, category, neighborhoods, maxBusinesses } = config.target;
  logger.info(`Discovery: ${category} in ${city}`);

  const allPlaces = [];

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

  // Dedup by Place ID
  const uniqueMap = new Map();
  for (const p of allPlaces) {
    if (p.id && !uniqueMap.has(p.id)) uniqueMap.set(p.id, p);
  }
  const uniquePlaces = [...uniqueMap.values()];
  logger.info(`Total unique places: ${uniquePlaces.length}`);

  return uniquePlaces;
}

// ---------------------------------------------------------------------------
// Email-outreach flow — Places API → filter to "has website" → visit site
// → pull email. Used by run-website-city.js.
// ---------------------------------------------------------------------------

async function scrapeWithWebsite() {
  const { maxBusinesses } = config.target;
  const uniquePlaces = await findBusinesses();

  // Only businesses that have a website (we'll scrape their email off their site)
  const withWebsite = uniquePlaces.filter(p => p.websiteUri);
  logger.info(`With website: ${withWebsite.length}`);

  // Normalize, attach website URL, dedup against the contacted list
  const normalized = withWebsite.map(p => ({
    ...normalizeBusiness(p),
    website: p.websiteUri,
  }));
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`After dedup: ${newBusinesses.length}`);

  // Visit each website and scrape email
  logger.info('Scraping emails from business websites...');
  const withEmails = [];
  let browser;
  let checked = 0;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'],
    });

    for (const biz of newBusinesses) {
      if (withEmails.length >= maxBusinesses) break;
      checked++;

      const page = await browser.newPage();
      await page.setUserAgent(UA);
      await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

      const emails = await scrapeOwnWebsiteEmail(page, biz.website);
      await page.close();

      if (emails.length > 0) {
        biz.email = emails[0];
        withEmails.push(biz);
        logger.info(`  ✓ ${biz.name} → ${emails[0]}`);
      } else {
        logger.info(`  ✗ ${biz.name} — no email on site`);
      }

      await delay(config.google.delayBetweenScrapes);
    }
  } finally {
    if (browser) await browser.close();
  }

  logger.info(`Checked ${checked} websites. With email: ${withEmails.length}`);

  // Save to the daily run dir
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(
    path.join(runDir, 'scraped.json'),
    JSON.stringify(withEmails, null, 2),
  );

  logger.info(
    `Scrape complete. ${withEmails.length} businesses saved to data/runs/${today}/scraped.json`,
  );
  return withEmails;
}

// ---------------------------------------------------------------------------
// Exhaustive discovery — cross-product of multiple search terms across
// the city's areas, deduped by placeId. Used when we need full coverage
// of a niche in a city (vs. the standard ~50-result skim).
//
// Cost: roughly N_terms × N_areas × ~$0.032 per call. A 15×18 sweep of
// Mississauga = ~$15 in Places API spend, ~10 minutes wall-clock.
// ---------------------------------------------------------------------------

async function scrapeExhaustive(searchTerms, opts = {}) {
  const { city, neighborhoods } = config.target;
  const areas = ['', ...neighborhoods]; // empty string = base "in <city>" query
  const { batchSize = 8 } = opts;

  // Build the full list of queries upfront, then process in parallel batches.
  // Sequential processing was hanging after ~25 queries on Node 20's fetch
  // (suspected keep-alive socket staleness). Parallel batches avoid that
  // entirely AND finish ~10x faster.
  const allQueries = [];
  for (const term of searchTerms) {
    for (const area of areas) {
      allQueries.push({
        term,
        area,
        query: area ? `${term} in ${city} ${area}` : `${term} in ${city}`,
      });
    }
  }

  logger.info(
    `Exhaustive discovery: ${searchTerms.length} terms × ${areas.length} areas = ` +
    `${allQueries.length} queries in ${city} (batch size: ${batchSize})`
  );

  const uniqueMap = new Map();
  let queryNum = 0;

  // Per-query hard timeout — wraps the searchPlaces call so a single
  // hanging Promise can't block the whole batch via Promise.all.
  const PER_QUERY_TIMEOUT_MS = 45000;
  const timeoutPromise = (ms, label) =>
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms),
    );

  for (let i = 0; i < allQueries.length; i += batchSize) {
    const batch = allQueries.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((q) =>
        Promise.race([
          searchPlaces(q.query),
          timeoutPromise(PER_QUERY_TIMEOUT_MS, q.query),
        ])
          .then((places) => ({ q, places, error: null }))
          .catch((err) => ({ q, places: [], error: err })),
      ),
    );

    for (const { q, places, error } of results) {
      queryNum++;
      if (error) {
        logger.warn(`[${queryNum}/${allQueries.length}] "${q.query}" — ERROR: ${error.message}`);
        continue;
      }
      let newCount = 0;
      for (const p of places) {
        if (p.id && !uniqueMap.has(p.id)) {
          uniqueMap.set(p.id, p);
          newCount++;
        }
      }
      logger.info(
        `[${queryNum}/${allQueries.length}] "${q.query}" → ` +
        `${places.length} results, ${newCount} new (total unique: ${uniqueMap.size})`,
      );
    }

    // Brief pause between batches to be polite to Places' burst limits
    if (i + batchSize < allQueries.length) {
      await delay(config.google.delayBetweenApiCalls);
    }
  }

  const unique = [...uniqueMap.values()];
  logger.info(
    `\n=== Exhaustive scrape complete: ${unique.length} unique businesses ` +
    `from ${queryNum} queries ===`,
  );
  return unique;
}

// ---------------------------------------------------------------------------
// Cold-call flow — Places API → filter to "NO website" → return phone-only
// leads. No puppeteer, no email scraping (those businesses don't have a
// site to mine). Used by run-coldcall-city.js.
//
// Why this flow exists: HVAC contractors without a website are the highest-
// intent cold-call targets. They have public phone numbers on Google Maps
// (typically the owner's cell), they're invisible online, and they convert
// when shown a free pre-built site.
// ---------------------------------------------------------------------------

async function scrapeWithoutWebsite() {
  const { city, maxBusinesses } = config.target;
  const uniquePlaces = await findBusinesses();

  // Only businesses that DON'T have a website
  const withoutWebsite = uniquePlaces.filter(p => !p.websiteUri);
  logger.info(`Without website: ${withoutWebsite.length}`);

  // Must have a phone — otherwise we can't cold-call them
  const callable = withoutWebsite.filter(p => p.nationalPhoneNumber);
  logger.info(`With public phone: ${callable.length}`);

  // Normalize and dedup against the contacted list
  const normalized = callable.map(normalizeBusiness);
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`After dedup: ${newBusinesses.length}`);

  // Cap to the requested maxBusinesses count
  const capped = newBusinesses.slice(0, maxBusinesses);
  logger.info(`Returning ${capped.length} cold-call leads (capped at ${maxBusinesses})`);

  // Save to the daily run dir for inspection / replay
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(
    path.join(runDir, 'scraped-coldcall.json'),
    JSON.stringify(capped, null, 2),
  );

  logger.info(
    `Cold-call scrape complete. ${capped.length} leads saved to data/runs/${today}/scraped-coldcall.json`
  );
  return capped;
}

export { scrapeWithWebsite, scrapeWithoutWebsite, scrapeExhaustive, normalizeBusiness };
