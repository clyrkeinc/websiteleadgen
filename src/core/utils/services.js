// ---------------------------------------------------------------------------
// Service inference — figure out what an HVAC business actually offers, from
// public signals only (Google Places types, review text, business name,
// editorial summary). The Google Business Profile "Services" tab data is
// NOT exposed by the public Places API, so this is a best-effort detector
// — usually 80-90% accurate in practice.
//
// Each service has:
//   - id          → matches the data-service-id attribute on the .svc-item
//                   blocks in hero.html (used by the generator to filter)
//   - alwaysShow  → always include this service regardless of detection.
//                   These are services every HVAC contractor offers; hiding
//                   them would just look thin.
//   - typeMatch   → if any of these Places `types` codes appears, include
//   - keywords    → case-insensitive substrings searched across review text,
//                   business name, and editorial summary
//
// Adding a new service: add a new entry to SERVICE_RULES and add the matching
// data-service-id="..." to the corresponding .svc-item in hero.html.
// ---------------------------------------------------------------------------

const SERVICE_RULES = {
  furnace: {
    alwaysShow: true,
    typeMatch: ['heating_contractor'],
    keywords: [
      'furnace', 'gas furnace', 'high-efficiency furnace',
      'oil furnace', 'electric furnace',
    ],
  },
  heat_pump: {
    typeMatch: ['heating_contractor'],
    keywords: [
      'heat pump', 'heat-pump',
      'mitsubishi', 'fujitsu', 'daikin', 'lg heat',
      'cold climate pump', 'air-source',
    ],
  },
  central_ac: {
    alwaysShow: true,
    typeMatch: ['air_conditioning_contractor'],
    keywords: [
      'central air', 'central ac', 'central a/c',
      'air conditioner', 'air conditioning',
      'a/c install', 'a/c repair',
    ],
  },
  mini_split: {
    typeMatch: ['air_conditioning_contractor'],
    keywords: [
      'mini-split', 'mini split', 'ductless',
      'ductless mini', 'wall-mount unit',
    ],
  },
  filtration: {
    keywords: [
      'air filtration', 'air filter', 'merv',
      'hepa', 'air purif', 'iaq', 'indoor air quality',
      'whole-home filter', 'in-line filter',
    ],
  },
  uv_c: {
    keywords: [
      'uv-c', 'uv c', 'uv lamp', 'uv light',
      'sterilization', 'germicidal', 'uv air',
    ],
  },
  humidifier: {
    keywords: [
      'humidifier', 'whole-home humidifier',
      'bypass humidifier', 'steam humidifier',
      'humidity control', 'dehumidifier',
    ],
  },
  maintenance: {
    alwaysShow: true,
    keywords: [
      'maintenance', 'tune-up', 'tune up',
      'annual service', 'service plan', 'preventive',
      'preventative', 'inspection',
    ],
  },
  emergency: {
    alwaysShow: true,
    keywords: [
      'emergency', '24/7', 'after-hours', 'after hours',
      'same-day repair', 'urgent', 'breakdown',
    ],
  },
};

/**
 * Infer the services this business offers from Google Places signals.
 *
 * @param {object} business - Normalized business object (or raw place).
 *   Reads:
 *     - types[]              (Places API category codes)
 *     - reviews[].text       (review body text)
 *     - name                 (business name)
 *     - description          (editorial summary)
 * @returns {string[]}  Array of service IDs the business likely offers.
 */
export function inferServices(business) {
  const types = (business.types || []).map((t) => String(t).toLowerCase());
  const reviewText = (business.reviews || [])
    .map((r) => (r && r.text) ? r.text : '')
    .join(' ')
    .toLowerCase();
  const name = (business.name || '').toLowerCase();
  const editorial = (business.description || business.editorialSummary || '').toLowerCase();
  const haystack = `${reviewText}\n${name}\n${editorial}`;

  const detected = new Set();

  for (const [serviceId, rule] of Object.entries(SERVICE_RULES)) {
    if (rule.alwaysShow) {
      detected.add(serviceId);
      continue;
    }
    if (rule.typeMatch && rule.typeMatch.some((t) => types.includes(t))) {
      detected.add(serviceId);
      continue;
    }
    if (rule.keywords && rule.keywords.some((k) => haystack.includes(k))) {
      detected.add(serviceId);
    }
  }

  return [...detected];
}

// Exported list of service IDs that should always show — useful for the
// generator if it wants to special-case core services.
export const ALWAYS_SHOW_SERVICES = Object.entries(SERVICE_RULES)
  .filter(([, rule]) => rule.alwaysShow)
  .map(([id]) => id);

export const ALL_SERVICE_IDS = Object.keys(SERVICE_RULES);
