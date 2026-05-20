// ---------------------------------------------------------------------------
// HVAC landing page generator
//
// Reads ../hero.html (the design we built) and swaps the placeholder
// "Meridian HVAC" sample data for the real business's info. Returns the full
// HTML string that the core generator writes to
//   data/runs/<date>/pages/<slug>/index.html
//
// Inputs:
//   business — normalized business object from src/core/scraper.js (name,
//              phone, email, address, rating, reviewCount, reviews[], etc.)
//   config   — app-wide config (for brand fallbacks and API keys)
//
// Shared assets (hero photos, fireplace loop, thumbnails) sit in
// ../assets/ and are copied to the Cloudflare Pages project root by the
// deployer — so every page references them via absolute `/assets/...`.
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HERO_PATH = path.join(__dirname, '..', 'hero.html');

// Read the design template once, not per-call. Pages run in parallel later,
// this avoids re-reading a ~90KB file for every business.
const HERO_TEMPLATE = fs.readFileSync(HERO_PATH, 'utf-8');

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// "Bob's HVAC Services" -> "BH"
function initials(name) {
  if (!name) return 'HV';
  const words = name.replace(/['"]/g, '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'HV';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

// "123,456" or "3.2k" depending on size
function formatReviewCount(n) {
  const count = Number(n) || 0;
  if (count < 1000) return String(count);
  if (count < 10000) return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return Math.round(count / 1000) + 'k';
}

// Extract just the city from an address like "123 Main St, Burlington, ON L7L 1A1"
function extractCity(address) {
  if (!address) return '';
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    // Usually second-from-last is the city (last is province/postal)
    return parts[parts.length - 3].replace(/\s+[A-Z]\d[A-Z]\s*\d[A-Z]\d\s*$/, '').trim()
        || parts[1];
  }
  return parts[1] || parts[0] || '';
}

// "Bob's HVAC Services" -> "bobshvac.ca" (for the footer domain mention)
function deriveDomain(name) {
  if (!name) return 'example.ca';
  const slug = name
    .toLowerCase()
    .replace(/[''`]/g, '')
    .replace(/\bservices?\b/g, '')
    .replace(/\bhvac\b/g, 'hvac')
    .replace(/\binc\b|\bltd\b|\bco\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 28);
  return (slug || 'hvac') + '.ca';
}

// Format a US/CA phone consistently. Returns the input untouched if it
// doesn't look like a 10-digit number.
function formatPhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits[0] === '1') {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return String(raw);
}

// ---------------------------------------------------------------------------
// Testimonial cards — build exactly 3 from the business's real Google
// reviews, filtered to 4-5 star reviews with text. If fewer than 3
// qualifying reviews exist, returns null and the caller keeps the
// hardcoded sample testimonials from hero.html.
// ---------------------------------------------------------------------------

const SERVICE_TAGS = ['Service', 'Install', 'Repair'];

function buildTestimonialCards(reviews, businessCity) {
  if (!Array.isArray(reviews)) return null;

  // Tiered filter — we never want to publish a bad review on a landing
  // page we built for a business:
  //   1. Must have review text.
  //   2. Must be 4 or 5 stars — the card UI shows 5 stars on every card,
  //      so anything below 4 would be visually misleading AND expose us
  //      to a misrepresentation complaint from the business or a customer.
  //   3. Prefer text ≥ 40 chars so cards don't look empty; fall back to
  //      shorter 4-5 star reviews if needed.
  //   4. Within the chosen pool, 5-star reviews bubble to the top.
  // If fewer than 3 reviews clear the bar, return null and let the
  // caller keep the hardcoded sample testimonials (Jennifer/Raj/Megan).
  const goodReviews = reviews.filter(
    (r) => r && r.text && (r.rating || 0) >= 4
  );
  if (goodReviews.length < 3) return null;

  const longer = goodReviews.filter((r) => r.text.length >= 40);
  const pool = longer.length >= 3 ? longer : goodReviews;

  // Prefer 5-star reviews over 4-star within the pool (stable sort).
  const sorted = [...pool].sort(
    (a, b) => (b.rating || 0) - (a.rating || 0)
  );
  const chosen = sorted.slice(0, 3);

  const cards = chosen.map((r, i) => {
    const author = r.author || 'Google reviewer';
    const quote = (r.text || '').replace(/\s+/g, ' ').trim();
    // Cap the quote to keep cards roughly the same height
    const capped = quote.length > 240 ? quote.slice(0, 237).replace(/\s+\S*$/, '') + '…' : quote;
    const cityLabel = businessCity || 'Ontario';
    const tag = SERVICE_TAGS[i % SERVICE_TAGS.length];

    return `
    <article class="tm-card">
      <div class="tm-top">
        <div class="tm-stars">
          ${'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.9L22 10l-5.4 4.7L18.2 22 12 18.3 5.8 22l1.6-7.3L2 10l7.1-1.1z"/></svg>'.repeat(5)}
        </div>
        <div class="tm-mark">&ldquo;</div>
      </div>
      <p class="tm-quote">${escapeHtml(capped)}</p>
      <div class="tm-divider"></div>
      <div class="tm-meta">
        <div class="tm-avatar">${escapeHtml(initials(author))}</div>
        <div class="tm-meta-txt">
          <span class="tm-meta-name">${escapeHtml(author)}</span>
          <span class="tm-meta-sub">${escapeHtml(cityLabel)} · Verified Google review</span>
        </div>
        <span class="tm-meta-tag">${escapeHtml(tag)}</span>
      </div>
    </article>`.trim();
  });

  return cards.join('\n\n    ');
}

// ---------------------------------------------------------------------------
// Service-area zones — show the business's own city first, then four
// familiar GTA neighbors. ETAs are intentionally generic ranges.
// ---------------------------------------------------------------------------

// GTA zones — defaults for Mississauga/Oakville/Burlington/Milton/Hamilton
// area businesses. Toronto businesses also get this set since Toronto sits
// at the centre of the GTA and these cities are reasonable adjacent zones.
const DEFAULT_GTA_ZONES = [
  { name: 'Burlington',  eta: 'Same-day available' },
  { name: 'Oakville',    eta: 'Same-day available' },
  { name: 'Mississauga', eta: 'Same-day available' },
  { name: 'Milton',      eta: 'Most weeks' },
  { name: 'Hamilton',    eta: 'By appointment' },
];

// Niagara region zones — for businesses in Niagara Falls, St. Catharines,
// Welland, etc. Hamilton is included as the closest major city outside
// the Niagara region (~1hr drive).
const NIAGARA_ZONES = [
  { name: 'Niagara Falls',       eta: 'Same-day available' },
  { name: 'St. Catharines',      eta: 'Same-day available' },
  { name: 'Welland',             eta: 'Same-day available' },
  { name: 'Niagara-on-the-Lake', eta: 'Most weeks' },
  { name: 'Hamilton',            eta: 'By appointment' },
];

// Cities that belong to the Niagara region — matched against the
// business's extracted city to pick the right zone set.
const NIAGARA_CITIES = new Set([
  'niagara falls', 'st. catharines', 'st catharines', 'saint catharines',
  'welland', 'thorold', 'fort erie', 'niagara-on-the-lake',
  'niagara on the lake', 'pelham', 'lincoln', 'port colborne',
  'wainfleet', 'grimsby', 'beamsville', 'fonthill', 'crystal beach',
]);

// London / Southwestern Ontario zones — for London-area businesses.
// Closest meaningful cities by drive time: St. Thomas (29min), Strathroy
// (32min), Ingersoll (35min), Woodstock (49min). GTA is too far to be
// relevant (Hamilton is ~1hr 45min from London).
const LONDON_ZONES = [
  { name: 'London',     eta: 'Same-day available' },
  { name: 'St. Thomas', eta: 'Same-day available' },
  { name: 'Strathroy',  eta: 'Same-day available' },
  { name: 'Ingersoll',  eta: 'Most weeks' },
  { name: 'Woodstock',  eta: 'By appointment' },
];

// Cities that belong to the London / Southwestern Ontario region.
const LONDON_CITIES = new Set([
  'london', 'st. thomas', 'st thomas', 'saint thomas',
  'strathroy', 'strathroy-caradoc', 'ingersoll', 'woodstock',
  'komoka', 'lambeth', 'arva', 'ilderton', 'dorchester',
  'lucan', 'belmont', 'thorndale', 'parkhill', 'glencoe',
]);

function buildServiceZones(businessCity) {
  const city = (businessCity || '').trim();
  const cityLower = city.toLowerCase();

  // Pick the right base zone set based on the business's region
  let baseZones;
  if (NIAGARA_CITIES.has(cityLower))      baseZones = NIAGARA_ZONES;
  else if (LONDON_CITIES.has(cityLower))  baseZones = LONDON_ZONES;
  else                                     baseZones = DEFAULT_GTA_ZONES;
  const zones = [...baseZones];

  if (city) {
    // Put the business's city at the top and dedupe it from further down
    const filtered = zones.filter(
      (z) => z.name.toLowerCase() !== cityLower
    );
    filtered.unshift({ name: city, eta: 'Same-day available' });
    return filtered.slice(0, 5);
  }

  return zones.slice(0, 5);
}

function renderServiceZones(zones) {
  return zones
    .map(
      (z) => `      <li class="sa-zone">
        <span class="sa-zone-dot"></span>
        <span class="sa-zone-name">${escapeHtml(z.name)}</span>
        <span class="sa-zone-eta">${escapeHtml(z.eta)}</span>
      </li>`
    )
    .join('\n');
}

// ---------------------------------------------------------------------------
// Service-area map — MapLibre + OpenFreeMap
//
// The hero.html template ships with a MapLibre canvas pre-wired to
// open-source vector tiles (no token, no signup). All we do at generate
// time is geocode the business's address and swap the coordinates +
// address placeholder into the HTML so the map centers on the right
// spot and the "Open in maps" link queries the business's address.
//
// Geocoding uses Nominatim (OpenStreetMap's free geocoder). It's rate-
// limited to ~1 req/sec which is fine for our throughput. Nominatim
// requires a descriptive User-Agent so they can contact us if we
// misbehave — keep the one set below honest.
// ---------------------------------------------------------------------------

// URL-encoded default address baked into hero.html's map iframe + link.
// Swapped per-business at generate time.
const MAP_PLACEHOLDER_QUERY =
  '2155%20Burnhamthorpe%20Rd%20West%2C%20Mississauga%2C%20ON';

async function geocodeAddress(address) {
  try {
    const url =
      'https://nominatim.openstreetmap.org/search' +
      '?format=json&limit=1&countrycodes=ca' +
      '&q=' + encodeURIComponent(address);
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'ZB Media Group Lead Gen (info@zbmediagroup.ca)',
        'Accept-Language': 'en',
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = parseFloat(data[0].lat);
    const lon = parseFloat(data[0].lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
    return { lon, lat };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export default async function generateHvacLanding(business, config) {
  let html = HERO_TEMPLATE;

  // ----- Field prep -------------------------------------------------------
  // Identity + location
  const name    = business.name || 'Your HVAC Company';
  const domain  = deriveDomain(name);
  const slug    = business.slug || 'hvac';
  const address = business.address || '';
  const city    = extractCity(business.address) || 'your area';

  // Contact
  const email = business.email || config?.brand?.email || 'info@zbmediagroup.ca';
  const phone = formatPhone(business.phone) || '(Call us)';

  // Phone in raw-digit form for tel: links. Prefix with +1 for 10-digit
  // NANP numbers so the dialer knows it's North American. Falls back to
  // '#' (no-op) if the business has no phone on file.
  const phoneDigits = String(business.phone || '').replace(/\D/g, '');
  const telHref =
    phoneDigits.length === 10 ? `tel:+1${phoneDigits}` :
    phoneDigits.length === 11 ? `tel:+${phoneDigits}`  :
    phoneDigits.length >=  7  ? `tel:${phoneDigits}`   :
    '#';

  // Ratings / social proof
  const rating =
    typeof business.rating === 'number' && business.rating > 0
      ? business.rating.toFixed(1)
      : '4.9';
  // Abbreviated ("3.2k") form used in the dark stats strip
  const reviewCountLabel = formatReviewCount(business.reviewCount) || '50';
  // Comma-separated form ("3,200+") used in the footer trust badge —
  // reads more human than the abbreviated form at that size
  const reviewCountWithCommas =
    typeof business.reviewCount === 'number' && business.reviewCount > 0
      ? business.reviewCount.toLocaleString('en-US')
      : '50';

  // ----- Simple string swaps (brand + contact + stats) --------------------
  // Order matters: do the longest/most-specific strings FIRST so they don't
  // get partially matched by later swaps (e.g. "Meridian HVAC" must be
  // replaced before the standalone "Meridian").
  const swaps = [
    // Domain references — before the brand name so "meridianhvac.ca" doesn't
    // get mangled by replacing "Meridian" first.
    ['meridianhvac.ca', domain],

    // Email address before brand
    ['hello@meridianhvac.ca', email],

    // Full brand "Meridian HVAC" before the single-word "Meridian"
    ['Meridian HVAC', name],
    ['Meridian', name],

    // Phone — swap the tel: URI first, then the visible number. They
    // don't actually overlap (the URI has raw digits, the visible form
    // has parens + dashes) but this order is safer if the formats ever
    // converge.
    ['tel:+19055550123', telHref],
    ['(905) 555-0123', phone],

    // Footer address line
    ['Mississauga, ON · serving the GTA', `${city}, ON · serving the area`],

    // Stats band — rating + review count (the "Free / Same-day / Upfront"
    // stats are static non-claims and don't need swapping)
    ['4.9<em>★</em>', `${rating}<em>★</em>`],
    ['AVG RATING · 3.2K REVIEWS', `AVG RATING · ${reviewCountLabel.toUpperCase()} REVIEWS`],

    // Testimonials source strip
    ['<strong>4.9 ★</strong> Google (3,200+ reviews)',
     `<strong>${rating} ★</strong> Google (${reviewCountLabel}+ reviews)`],

    // Footer trust-signal badges — dynamic, verifiable values only. No
    // regulatory/certification claims here (those are opt-in via
    // business.credentials, handled after this swap loop).
    ['★ 4.9 on Google', `★ ${rating} on Google`],
    ['3,200+ Verified Reviews', `${reviewCountWithCommas}+ Verified Reviews`],
    ['Serving Mississauga &amp; Area', `Serving ${escapeHtml(city)} &amp; Area`],
  ];

  for (const [find, replace] of swaps) {
    html = html.split(find).join(replace);
  }

  // ----- Verified credentials slot -----------------------------------------
  // Only populated when the business has CONFIRMED (on the sales call) that
  // they hold specific regulatory/industry credentials. The template ships
  // with no credential claims by default to avoid false-advertising risk
  // during cold-pitch generation.
  //
  // To add credentials for a specific business, set:
  //   business.credentials = ['TSSA Licensed', 'BBB A+', 'Energy Star Partner']
  // and the generator will inject them as additional ft-badge elements
  // alongside the dynamic Google/service descriptors.
  const verifiedCredentialsHtml =
    Array.isArray(business.credentials) && business.credentials.length > 0
      ? business.credentials
          .map((c) => `    <span class="ft-badge">${escapeHtml(c)}</span>`)
          .join('\n')
      : '';
  html = html.replace(
    '<!-- VERIFIED_CREDENTIALS_SLOT -->',
    verifiedCredentialsHtml
  );

  // ----- Testimonials — swap the 3 sample cards for real Google reviews --
  const realCardsHtml = buildTestimonialCards(business.reviews, city);
  if (realCardsHtml) {
    // Replace the entire tm-grid contents with the real cards
    html = html.replace(
      /(<div class="tm-grid">)[\s\S]*?(\s*<\/div>\s*\n\s*<div class="tm-sources">)/,
      (_, open, close) => `${open}\n\n    ${realCardsHtml}\n\n  ${close.trimStart()}`
    );
  }

  // ----- Services menu — filter to what we can verify the business offers
  // The hero.html template ships with all 9 services tagged via
  // data-service-id="...". The scraper attaches an inferred `services[]`
  // array (from Google Places types + reviews + name + editorial summary).
  // We hide every .svc-item whose data-service-id isn't in that list.
  //
  // Safety net: if inference returned fewer than 4 services (signal too
  // weak to trust), show all 9 — better to over-show than to truncate
  // a real business's offering.
  const inferredServices = Array.isArray(business.services) ? business.services : [];
  if (inferredServices.length >= 4) {
    const inferredSet = new Set(inferredServices);
    // Match the entire <div class="svc-item" data-cat="..." data-service-id="X">...</div>
    // block. Lazy match through to the closing div of the item.
    html = html.replace(
      /\s*<div class="svc-item"[^>]*data-service-id="([^"]+)"[\s\S]*?<\/div>\s*<\/div>\s*<div class="svc-item-arrow">→<\/div>\s*<\/div>/g,
      (match, serviceId) => (inferredSet.has(serviceId) ? match : '')
    );
  }

  // ----- Service area zone list (left column) -----------------------------
  const zones = buildServiceZones(city);
  html = html.replace(
    /(<ul class="sa-zones">)[\s\S]*?(<\/ul>)/,
    `$1\n${renderServiceZones(zones)}\n    $2`
  );

  // ----- Service area map — MapLibre canvas with business coords ---------
  // The hero template already has the MapLibre init wired up; all we do
  // here is swap the placeholder Mississauga coords + address for this
  // business's real ones so the map centers on the right spot and the
  // click-to-open-maps link queries the business's address.
  if (address) {
    // Prefer coords from Google Places (stored on the business object);
    // fall back to Nominatim geocoding if they're missing.
    let lon = business.longitude;
    let lat = business.latitude;
    if (lon == null || lat == null) {
      const coords = await geocodeAddress(address);
      if (coords) {
        lon = coords.lon;
        lat = coords.lat;
      }
    }

    if (lon != null && lat != null) {
      // Swap the coords baked into the data-lon / data-lat attributes
      html = html.replace('data-lon="-79.6409"', `data-lon="${lon}"`);
      html = html.replace('data-lat="43.5663"', `data-lat="${lat}"`);
    }
    // Swap the address placeholder used by the map link (both in href
    // querystring and data-addr attribute read by client-side JS).
    html = html.replace(
      MAP_PLACEHOLDER_QUERY,
      encodeURIComponent(address)
    );
    html = html.replace(
      'data-addr="2155 Burnhamthorpe Rd West, Mississauga, ON"',
      `data-addr="${escapeHtml(address)}"`
    );
  }

  // ----- Asset paths — relative ./assets/ → absolute /assets/ ------------
  // Assets live at the Cloudflare Pages project root so every business's
  // page can share one copy. The deployer copies niche.assetsDir there.
  html = html.replace(/\.\/assets\//g, '/assets/');

  // ----- Set the document title for the real business --------------------
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(name)} — Heating, Cooling &amp; Air Quality</title>`
  );

  return html;
}
