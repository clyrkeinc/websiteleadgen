// ---------------------------------------------------------------------------
// Hidden-website verifier.
//
// Reads the cold-call list saved by run-mississauga-exhaustive.js (or any
// cold-call run) and, for each business, web-searches to see if it has an
// exclusive website that just isn't linked on its Google Business Profile.
//
// STRICT criteria — a business is only flagged as "has website" when the
// candidate site clearly looks like ITS site, not a directory page mentioning
// it:
//
//   +3   the domain root contains a meaningful chunk of the business name
//   +3   the homepage <title> or h1 prominently features the business name
//   +5   the business's phone number appears on the homepage
//   +1   the homepage has 3+ internal nav links (/services, /about, etc.)
//
//   Threshold to flag = 6+ points.  That means single-signal hits never
//   trigger; a name-only directory mention won't pass.
//
// Junk domains (Google, Facebook, Yelp, BBB, HomeStars, etc.) are filtered
// out before any of this scoring runs.
//
//   Usage:
//     node verify-websites.js [path/to/coldcall.json]
//
//   Default input: data/runs/<today>/mississauga-hvac-coldcall.json
//
//   Outputs:
//     data/runs/<today>/mississauga-hvac-verified.json     (genuine no-site)
//     data/runs/<today>/mississauga-hvac-hidden-sites.json (has hidden site)
//     data/runs/<today>/mississauga-hvac-verified.csv      (call list)
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import logger from './src/core/utils/logger.js';

// ---------------------------------------------------------------------------
// Tunables
// ---------------------------------------------------------------------------

const CONCURRENCY = 4;            // parallel verifications
const SEARCH_TIMEOUT = 15000;
const PAGE_TIMEOUT = 12000;
const PAGE_DELAY = 800;           // pause between page loads (rate limit nicety)
const FLAG_THRESHOLD = 6;         // points needed to mark as "has hidden site"
const MAX_RESULTS_TO_CHECK = 5;   // top-N search results we evaluate per biz

// Domains that are NEVER a business's own site — directories, social, junk.
// Match against the registrable domain (eTLD+1). Anything that hosts business
// listings as subdomains (e.g. acme.mississaugadirect.ca) is junk by extension.
const JUNK_ROOTS = new Set([
  // search engines / social
  'google.com', 'google.ca', 'youtube.com', 'gstatic.com', 'googleusercontent.com',
  'facebook.com', 'fbcdn.net', 'instagram.com', 'linkedin.com', 'twitter.com',
  'x.com', 'pinterest.com', 'tiktok.com', 'reddit.com', 'wikipedia.org',
  'wikidata.org', 'bing.com', 'duckduckgo.com', 'yandex.com', 'baidu.com',
  // review / directory aggregators
  'yelp.com', 'yelp.ca', 'tripadvisor.com', 'tripadvisor.ca', 'bbb.org', 'bbb.ca',
  'homestars.com', '411.ca', 'yellowpages.ca', 'yellowpages.com', 'yp.com',
  'mapquest.com', 'cylex.ca', 'cylex-canada.ca', 'opendi.ca', 'opendi.com',
  'hotfrog.com', 'hotfrog.ca', 'kijiji.ca', 'trustpilot.com', 'trustindex.io',
  'loc8nearme.com', 'opening-hours.ca', 'ourbis.ca', 'allbiz.com', 'canpages.ca',
  'hotcanada.com', 'gadookservices.com', 'topchoiceawards.com', 'birdeye.com',
  'ebay.com', 'amazon.com', 'amazon.ca', 'craigslist.org', 'wordpress.com',
  'blogspot.com', 'medium.com', 'github.com', 'substack.com',
  // local-listing directories that host per-business subdomains
  'mississaugadirect.ca', 'marketlister.ca', 'cdncompanies.com', 'shopping-canada.com',
  'inmississauga.com', 'chamberofcommerce.com', 'gobluepages.com', 'companylist.ca',
  'business-list.ca', 'biztree.ca', 'profilecanada.com', 'fyple.ca', 'tuugo.ca',
  'manta.com', 'goldenpages.ca', 'ezlocal.com', 'showmelocal.com', 'brownbook.net',
  'enbridgegas.com', 'maps.app.goo.gl',
]);

// Heuristic for known multi-tenant directory patterns (chamberofcommerce.com,
// gov.on.ca, etc.) and anything ending in obvious junk TLDs.
const JUNK_ROOT_RE = /\b(chamber|directory|listings?|reviews?|local|cdn[a-z-]*companies)\b|\.gov(\.|$)/i;

function getRegistrableDomain(hostname) {
  const stripped = hostname.replace(/^www\./, '').toLowerCase();
  const parts = stripped.split('.');
  if (parts.length <= 2) return stripped;
  // Two-part TLDs (.co.uk, .com.au, .co.za, etc.) — keep last 3
  const lastTwo = parts.slice(-2).join('.');
  const lastThree = parts.slice(-3).join('.');
  if (/^(co|com|gov|org|net|ac|edu)\.[a-z]{2}$/.test(lastTwo)) return lastThree;
  return lastTwo;
}

const STOPWORDS = new Set([
  'the', 'and', 'a', 'an', 'of', 'for', 'to', 'on', 'in', 'at', 'by',
  'hvac', 'heating', 'cooling', 'air', 'conditioning', 'plumbing',
  'service', 'services', 'inc', 'ltd', 'co', 'corp', 'llc', 'company',
  'limited', 'incorporated',
]);

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function isJunkHost(hostname) {
  const root = getRegistrableDomain(hostname);
  if (JUNK_ROOTS.has(root)) return true;
  if (JUNK_ROOT_RE.test(root)) return true;
  // Also catch foo.directory.tld where directory is the second-level label
  const parts = root.split('.');
  if (parts.length >= 2 && /^(directory|listings?|local|chamber|reviews?|companies|companylist|business)/.test(parts[0])) {
    return true;
  }
  return false;
}

// Extract significant name words for matching: lowercase, drop stopwords,
// strip punctuation. Returns ['lakeshore', 'mechanical'] from
// "Lakeshore Mechanical Inc."
function nameSignature(name) {
  return (name || '')
    .toLowerCase()
    .replace(/[&]/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOPWORDS.has(w));
}

// Extract the bare domain: lakeshorehvac.ca → "lakeshorehvac"
function domainBare(hostname) {
  const stripped = hostname.replace(/^www\./, '');
  return stripped.split('.')[0] || '';
}

// Last 10 digits of a phone number, normalized.
function phoneDigits(phone) {
  return (phone || '').replace(/\D/g, '').slice(-10);
}

// ---------------------------------------------------------------------------
// Search via DuckDuckGo HTML — no API key, scrape-friendly, results in URL form
// ---------------------------------------------------------------------------

async function searchDDG(page, query) {
  const url = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  await page.goto(url, { waitUntil: 'networkidle2', timeout: SEARCH_TIMEOUT });
  const html = await page.content();
  const $ = cheerio.load(html);

  const results = [];
  $('a.result__a').each((_, el) => {
    const href = $(el).attr('href') || '';
    // DDG HTML uses redirect URLs like //duckduckgo.com/l/?uddg=...
    let actual = href;
    const m = href.match(/uddg=([^&]+)/);
    if (m) actual = decodeURIComponent(m[1]);
    if (!actual.startsWith('http')) return;
    try {
      const u = new URL(actual);
      if (isJunkHost(u.hostname)) return;
      results.push({
        url: u.origin + u.pathname,
        hostname: u.hostname,
        root: u.origin,
      });
    } catch { /* bad URL */ }
  });
  return results;
}

// ---------------------------------------------------------------------------
// Score whether a candidate root URL is the business's exclusive site
// ---------------------------------------------------------------------------

async function scoreCandidate(page, root, business) {
  try {
    await page.goto(root, { waitUntil: 'networkidle2', timeout: PAGE_TIMEOUT });
  } catch {
    return null;
  }

  let html;
  try { html = await page.content(); } catch { return null; }
  const $ = cheerio.load(html);

  const text = $('body').text().toLowerCase();
  const title = ($('title').text() || '').toLowerCase();
  const h1 = $('h1').first().text().toLowerCase();
  const headerText = `${title} ${h1}`;

  let score = 0;
  const signals = [];

  const sig = nameSignature(business.name);
  const bizPhone = phoneDigits(business.phone);
  const allDigits = text.replace(/\D/g, '');

  // Signal 1: domain matches name
  const bare = domainBare(new URL(root).hostname);
  if (sig.length > 0 && sig.some(w => bare.includes(w))) {
    score += 3;
    signals.push(`domain matches "${sig.find(w => bare.includes(w))}"`);
  }

  // Signal 2: business name in title or h1
  if (sig.length >= 2 && sig.every(w => headerText.includes(w))) {
    score += 3;
    signals.push('full name in title/h1');
  } else if (sig.length === 1 && sig[0] && headerText.includes(sig[0])) {
    score += 3;
    signals.push('name in title/h1');
  } else if (sig.length >= 2 && sig.filter(w => headerText.includes(w)).length >= 1) {
    score += 1;
    signals.push('partial name in title/h1');
  }

  // Signal 3: phone match (strongest single signal — phone in HTML body)
  if (bizPhone.length === 10 && allDigits.includes(bizPhone)) {
    score += 5;
    signals.push('phone match');
  }

  // Signal 4: site has multiple internal pages (real site, not single page)
  const internalLinks = new Set();
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    try {
      const u = new URL(href, root);
      if (u.hostname.replace(/^www\./, '') === new URL(root).hostname.replace(/^www\./, '')) {
        const p = u.pathname.replace(/\/$/, '');
        if (p && p !== '/') internalLinks.add(p);
      }
    } catch { /* skip */ }
  });
  if (internalLinks.size >= 3) {
    score += 1;
    signals.push(`${internalLinks.size} internal pages`);
  }

  return { root, score, signals };
}

// ---------------------------------------------------------------------------
// Verify one business — search, evaluate top results, return best match
// ---------------------------------------------------------------------------

async function verifyOne(browser, business, idx, total) {
  const page = await browser.newPage();
  await page.setUserAgent(UA);
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

  try {
    // City for query — pick the second-from-last comma fragment ("Mississauga")
    const cityFragment = ((business.address || '').split(',') || []).slice(-3, -2)[0]?.trim() || 'Mississauga';
    const query = `"${business.name}" HVAC ${cityFragment}`;

    let results;
    try {
      results = await searchDDG(page, query);
    } catch {
      logger.warn(`[${idx}/${total}] search failed for ${business.name}`);
      return null;
    }

    // Dedup by root domain — only check the FIRST result per domain (the
    // homepage candidate). This keeps us from spending pageloads on the same
    // domain across multiple deep-link results.
    const byRoot = new Map();
    for (const r of results) {
      if (!byRoot.has(r.root)) byRoot.set(r.root, r);
    }

    const candidates = [...byRoot.values()].slice(0, MAX_RESULTS_TO_CHECK);
    let best = null;

    for (const c of candidates) {
      const scored = await scoreCandidate(page, c.root, business);
      await delay(PAGE_DELAY);
      if (!scored) continue;
      if (!best || scored.score > best.score) best = scored;
      // Short-circuit if we already have a strong hit
      if (best && best.score >= FLAG_THRESHOLD + 4) break;
    }

    if (best) {
      const status = best.score >= FLAG_THRESHOLD ? '[HIDDEN]' : '[NO SITE]';
      logger.info(
        `[${idx}/${total}] ${status} ${business.name} ` +
        `→ best match: ${best.root} (score ${best.score}: ${best.signals.join(', ')})`
      );
    } else {
      logger.info(`[${idx}/${total}] [NO SITE] ${business.name} (no usable search results)`);
    }

    return best;
  } finally {
    await page.close();
  }
}

// ---------------------------------------------------------------------------
// Run a list of async fns with bounded concurrency
// ---------------------------------------------------------------------------

async function pMap(items, mapper, concurrency) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (true) {
      const i = cursor++;
      if (i >= items.length) break;
      results[i] = await mapper(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const inputPath = process.argv[2] ||
    path.resolve(`data/runs/${today}/mississauga-hvac-coldcall.json`);

  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  // Derive output prefix from input filename so the verifier works for any
  // city: oakville-hvac-coldcall.json → outputs use "oakville-hvac-" prefix.
  const inputBase = path.basename(inputPath);
  const prefix = inputBase.replace(/-coldcall\.json$/, '');

  const businesses = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  const total = businesses.length;
  logger.info(`Verifying ${total} businesses against the open web...`);
  logger.info(`Output prefix: ${prefix}-{verified,hidden-sites}.{json,csv}`);
  logger.info(`Concurrency: ${CONCURRENCY} | Threshold: ${FLAG_THRESHOLD}+ points to flag\n`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'],
  });

  try {
    const scoredResults = await pMap(
      businesses,
      (biz, i) => verifyOne(browser, biz, i + 1, total),
      CONCURRENCY,
    );

    const verified = [];   // genuinely no website
    const hidden = [];     // has hidden website

    for (let i = 0; i < businesses.length; i++) {
      const biz = businesses[i];
      const result = scoredResults[i];
      if (result && result.score >= FLAG_THRESHOLD) {
        biz.hiddenWebsite = result.root;
        biz.verifyConfidence = result.score;
        biz.verifySignals = result.signals;
        hidden.push(biz);
      } else {
        verified.push(biz);
      }
    }

    const runDir = path.dirname(inputPath);
    fs.writeFileSync(
      path.join(runDir, `${prefix}-verified.json`),
      JSON.stringify(verified, null, 2),
    );
    fs.writeFileSync(
      path.join(runDir, `${prefix}-hidden-sites.json`),
      JSON.stringify(hidden, null, 2),
    );

    // CSV of the genuinely-no-site list — ready to call from
    const csvHeader = 'Name,Phone,Address,Rating,Reviews,Inferred Services,Landing Page,Status\n';
    const csvRows = verified
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
      .map(c => [
        `"${(c.name || '').replace(/"/g, '""')}"`,
        `"${c.phone || ''}"`,
        `"${(c.address || '').replace(/"/g, '""')}"`,
        c.rating || '',
        c.reviewCount || '',
        `"${(c.services || []).join('; ')}"`,
        `"${c.landingPageUrl || ''}"`,
        'Not Called',
      ].join(','))
      .join('\n');
    fs.writeFileSync(
      path.join(runDir, `${prefix}-verified.csv`),
      csvHeader + csvRows
    );

    // Hidden-sites report — for spot-checking false positives
    const hiddenReportLines = [
      'Name,Phone,Hidden Domain,Confidence,Signals',
      ...hidden.map(b => [
        `"${(b.name || '').replace(/"/g, '""')}"`,
        `"${b.phone || ''}"`,
        `"${b.hiddenWebsite || ''}"`,
        b.verifyConfidence || '',
        `"${(b.verifySignals || []).join(' | ')}"`,
      ].join(',')),
    ];
    fs.writeFileSync(
      path.join(runDir, `${prefix}-hidden-sites.csv`),
      hiddenReportLines.join('\n')
    );

    logger.info(`\n${'='.repeat(60)}`);
    logger.info('VERIFICATION COMPLETE');
    logger.info('='.repeat(60));
    logger.info(`Input businesses:               ${total}`);
    logger.info(`Genuinely no website (callable): ${verified.length}`);
    logger.info(`Hidden website found (skip):    ${hidden.length}`);
    logger.info('');
    logger.info(`Verified call list: ${path.relative(process.cwd(), path.join(runDir, `${prefix}-verified.csv`))}`);
    logger.info(`Hidden sites report: ${path.relative(process.cwd(), path.join(runDir, `${prefix}-hidden-sites.csv`))}`);
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
