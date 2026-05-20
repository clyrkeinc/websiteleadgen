import 'dotenv/config';

export default {
  // target.* is overridden per-run by run-website-city.js:
  //   - city         ← CLI arg
  //   - neighborhoods ← looked up from CITY_MAP in the runner
  //   - category     ← taken from the active niche (see src/niches/)
  // The defaults below are only used if something imports config directly.
  target: {
    city: 'Mississauga',
    category: 'restaurants',
    neighborhoods: [],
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
  tracking: {
    googleSheetWebhook: process.env.GOOGLE_SHEET_WEBHOOK,
  },
  // Service-area map — rendered with MapLibre GL JS + OpenFreeMap tiles.
  // No token required. Coordinates are resolved at generate time; see
  // src/niches/hvac/templates/default.js for the geocoding path.
  map: {
    // Valid OpenFreeMap styles: liberty | positron | bright | dark
    style: 'positron',
  },
};
