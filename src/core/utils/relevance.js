// ---------------------------------------------------------------------------
// HVAC relevance filter — separates real HVAC contractors from the noise
// that the Google Places search inevitably surfaces (auto AC repair, roofing
// shops, generic construction, manufacturers, computer repair, etc.).
//
// Used both:
//   - At scrape time (src/core/scraper.js) so future runs are clean
//   - Retroactively (cleanup-noise.js) to prune existing cold-call lists
//
// The decision is based on category + name. Three steps:
//   1. Hard-exclude obviously-not-HVAC categories (car repair, roofing, etc.)
//   2. Auto-keep categories that explicitly say HVAC/heating/cooling
//   3. For ambiguous categories (general contractor, point of interest,
//      service, supplier, electrician, plumber, etc.), require an HVAC
//      keyword in the business name
// ---------------------------------------------------------------------------

// Categories that never do residential HVAC installations. Anything in these
// is rejected outright regardless of name. Match is substring (case-insensitive).
//
// Includes retailers/wholesalers/suppliers/stores — these sell HVAC equipment
// to contractors and homeowners but don't install. They shouldn't get an
// "install" landing page.
const HVAC_HARD_EXCLUDE_CATEGORIES = [
  'car repair', 'auto parts store', 'auto body shop', 'mechanic',
  'roofing contractor', 'siding contractor',
  'electronics store', 'computer repair', 'mac repair',
  'manufacturer', 'wholesaler', 'supplier', 'store',
  'condominium complex', 'apartment building', 'apartment rental agency',
  'laundry', 'dry cleaning',
];

// Name patterns that indicate retailer / parts / supplies — drop regardless
// of category (catches "Vandecampe Heating" listed as Supplier-but-name-passes,
// "Specialty Heating Equipment", "Red Wind HVAC Supplies", etc.)
const RETAILER_NAME_RE = /\b(equipment|supplies|supply|parts|wholesale|depot)\b/i;

// Name patterns that indicate pure duct-cleaning specialist (vs. an HVAC
// installer who also cleans ducts). Drop unless the name has a strong
// install keyword.
//
// "airduct" matches anywhere in word (not just on word boundaries) so we
// catch compound names like "WheelsAirduct" — those are almost always
// duct cleaners. "Five Stars Airduct Conditioning & Heating" still passes
// because it ALSO has "Heating" (strong install keyword override).
const DUCT_NAME_RE = /\b(duct|ducts)\b|airduct/i;
const STRONG_INSTALL_RE = /\b(heating|cooling|conditioning|hvac|furnace|install|refrigerat)\b/i;

// Canadian-address check — we only call businesses with a Canadian address.
// US-addressed businesses (Buffalo NY, Collegeville PA, etc.) sometimes
// surface in cross-border Places searches and should be dropped.
const CANADIAN_ADDRESS_RE = /\bCanada\b|,\s*(ON|BC|AB|QC|NS|NB|MB|PE|NL|SK|YT|NT|NU)\b/i;
const US_ADDRESS_RE = /\bUSA\b|\bUnited States\b|,\s*[A-Z]{2}\s+\d{5}\b/;

// Generic "Dust" cleaning companies
const DUST_NAME_RE = /^dust\b/i;

// Categories that are explicitly HVAC. If we get one of these, keep the
// business regardless of name (it's a known HVAC shop on Google's books).
const HVAC_EXPLICIT_CATEGORY_RE =
  /\b(hvac|heating|air conditioning|furnace|ventilation|heat pump|refrigeration)\b/i;

// Keywords in the business NAME that indicate HVAC work. Used for ambiguous
// categories (General Contractor, Point Of Interest, Service, Supplier,
// Electrician, Plumber, etc.) — if the name has one of these, keep it.
//
// Patterns:
//   - Bounded HVAC words (with \w* trail to catch derivatives like
//     "Ventilation", "Humidifier", "Refrigeration"):
//       heating, cooling, hvac, furnace, ductless, ventilat*, refrigerat*,
//       humidi*, geothermal, boiler, comfort air, home comfort, etc.
//   - Standalone "air"/"ac" as full words:
//       \bair\b, \bac\b — catches Universal Air Systems, Pure MD Air,
//       AC Contracting, Ledas Refrigeration & AC, etc.
//   - Compound words containing "air" at end OR beginning of a word:
//       \b\w*air\b — catches RealAir, CleanAir, ComfortAir
//       \bair\w+\b — catches Airon, Aircon, Airduct
//   - Embedded HVAC fragments that don't word-boundary cleanly:
//       cshvac, hubvac, airduct (anywhere in word — for "WheelsAirduct" etc.)
const HVAC_NAME_RE = new RegExp(
  // Bounded HVAC words (allow \w* trail for derivatives like
  // "Ventilation", "Humidifier", "Refrigeration")
  '\\b(' +
    'heating|cooling|hvac|furnace|aire?|' +
    'mini[\\s-]?split|ductless|' +
    'ventilat\\w*|refrigerat\\w*|humidi\\w*|' +
    'comfort[\\s-]?air|home[\\s-]?comfort|' +
    'geothermal|boiler|' +
    'aircon|airkool|airforce|ducts?' +
  ')\\b' +
  // Standalone "air"/"ac"
  '|\\bair\\b|\\bac\\b' +
  // Words ending in "air" (RealAir, CleanAir, ComfortAir) —
  // EXCLUDE common English -air words that aren't HVAC: repair, chair, hair,
  // fair, pair, stair, despair, impair, midair, airfare, millionaire
  '|\\b(?!(?:repair|chair|hair|fair|pair|stair|despair|impair|midair|airfare|millionaire)s?\\b)\\w*air\\b' +
  // Words starting with "air" (Airon, Airduct) —
  // EXCLUDE common air-prefix words that aren't HVAC: airline, airport,
  // airfare, airmail, airspace, airplane, aircraft, airship, airwave,
  // airtime, airless, airy, airbrush, airbnb, airbag, airbus
  '|\\bair(?!line|port|fare|mail|space|plane|craft|ship|wave|time|less|y\\b|brush|bnb|bag|bus)\\w+\\b' +
  // Embedded fragments (no boundary requirement — for compound names
  // like "WheelsAirduct", "cshvacs", "Hubvac")
  '|cshvac|hubvac|airduct',
  'i'
);

/**
 * Returns true if the business is plausibly a residential HVAC contractor.
 *
 * Conservatively errs on the side of inclusion: when in doubt, keep. Better
 * to have a few extra leads the rep disqualifies on the call than to lose
 * a real HVAC shop to an over-aggressive filter.
 */
export function isHvacRelevant(business) {
  if (!business) return false;
  const cat = (business.category || '').toLowerCase();
  const name = (business.name || '').toLowerCase();
  const address = business.address || '';

  // Step 0: Drop US-addressed businesses (we only target Canadian leads).
  // Address must explicitly contain Canada or a Canadian province code.
  if (address) {
    if (US_ADDRESS_RE.test(address)) return false;
    if (!CANADIAN_ADDRESS_RE.test(address)) return false;
  }

  // Step 1: Hard-exclude categories that NEVER do residential HVAC
  if (HVAC_HARD_EXCLUDE_CATEGORIES.some((b) => cat.includes(b))) {
    return false;
  }

  // Step 2: Drop name-based retailers/parts shops (regardless of category)
  if (RETAILER_NAME_RE.test(name)) return false;

  // Step 3: Drop pure duct-cleaning specialists — name has "duct" but no
  // installation keyword. Five Stars Airduct Conditioning & Heating still
  // passes (has "Heating" + "Conditioning"), Mississauga Duct Cleaning
  // doesn't (just cleans).
  if (DUCT_NAME_RE.test(name) && !STRONG_INSTALL_RE.test(name)) return false;

  // Step 4: Drop "Dust ..." cleaners
  if (DUST_NAME_RE.test(name)) return false;

  // Step 5: Whitelist categories that ARE explicitly HVAC
  if (HVAC_EXPLICIT_CATEGORY_RE.test(cat)) return true;

  // Step 6: Ambiguous category — require HVAC keyword in name
  return HVAC_NAME_RE.test(name);
}

/**
 * Returns { kept, dropped } — both arrays of businesses, partitioned by
 * isHvacRelevant. Useful for both filtering and reporting.
 */
export function partitionRelevant(businesses) {
  const kept = [];
  const dropped = [];
  for (const b of businesses) {
    (isHvacRelevant(b) ? kept : dropped).push(b);
  }
  return { kept, dropped };
}
