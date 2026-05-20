// Backfill lat/lng for prior city cold-call JSONs via Google Places API
// (Place Details — Location Only SKU, ~$0.005 per call). Each business
// already has its placeId from the original scrape, so we just call
// /places/{id} with a tiny field mask to grab coordinates.
//
// Faster + more reliable than Nominatim: ~30 sec for ~100 businesses,
// ~100% success rate. Total cost: ~$0.50.
//
//   node backfill-coords.js
//
// Then run cleanup-noise.js (or any redeploy script) to push fresh pages.

import fs from 'fs';
import https from 'https';
import config from './config.js';
import logger from './src/core/utils/logger.js';

const CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
  'data/runs/2026-04-25/oakville-hvac-coldcall.json',
  'data/runs/2026-04-25/milton-hvac-coldcall.json',
  'data/runs/2026-04-25/hamilton-hvac-coldcall.json',
  'data/runs/2026-04-25/niagara-falls-hvac-coldcall.json',
  'data/runs/2026-04-25/toronto-hvac-coldcall.json',
];

const BATCH_SIZE = 10;
const REQUEST_TIMEOUT_MS = 15000;

function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }

// Fetch just the location field for one place ID — uses the cheap
// "Place Details (Location Only)" SKU since we only ask for id+location.
function fetchPlaceLocation(placeId) {
  return new Promise((resolve) => {
    const req = https.request(
      {
        method: 'GET',
        hostname: 'places.googleapis.com',
        path: `/v1/places/${encodeURIComponent(placeId)}`,
        headers: {
          'X-Goog-Api-Key': config.google.apiKey,
          'X-Goog-FieldMask': 'id,location',
          'Connection': 'close',
        },
        timeout: REQUEST_TIMEOUT_MS,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          if (res.statusCode !== 200) {
            resolve(null);
            return;
          }
          try {
            const data = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
            const lat = data?.location?.latitude;
            const lon = data?.location?.longitude;
            if (typeof lat === 'number' && typeof lon === 'number') {
              resolve({ lat, lon });
            } else {
              resolve(null);
            }
          } catch {
            resolve(null);
          }
        });
        res.on('error', () => resolve(null));
      },
    );
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.end();
  });
}

(async () => {
  logger.info('=== BACKFILL LAT/LNG VIA GOOGLE PLACES API ===\n');

  let totalBusinesses = 0;
  let totalGeocoded = 0;
  let totalSkippedAlready = 0;
  let totalFailed = 0;

  for (const jsonPath of CITY_LISTS) {
    if (!fs.existsSync(jsonPath)) {
      logger.warn(`Skip: ${jsonPath} not found`);
      continue;
    }

    const businesses = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    let cityGeocoded = 0;
    let citySkipped = 0;
    let cityFailed = 0;

    logger.info(`\n--- ${jsonPath} (${businesses.length} businesses) ---`);

    // Build the work list — only businesses needing geocoding
    const todo = [];
    for (const b of businesses) {
      totalBusinesses++;
      if (b.latitude != null && b.longitude != null) {
        citySkipped++;
        totalSkippedAlready++;
      } else if (!b.placeId) {
        cityFailed++;
        totalFailed++;
        logger.warn(`  ${b.name} — no placeId, skipping`);
      } else {
        todo.push(b);
      }
    }

    // Process in parallel batches
    for (let i = 0; i < todo.length; i += BATCH_SIZE) {
      const batch = todo.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(batch.map((b) => fetchPlaceLocation(b.placeId)));
      for (let j = 0; j < batch.length; j++) {
        const b = batch[j];
        const c = results[j];
        if (c) {
          b.latitude = c.lat;
          b.longitude = c.lon;
          cityGeocoded++;
          totalGeocoded++;
          logger.info(`  ${b.name} → ${c.lat.toFixed(4)}, ${c.lon.toFixed(4)}`);
        } else {
          cityFailed++;
          totalFailed++;
          logger.warn(`  ${b.name} — Place Details failed`);
        }
      }
      // Tiny breather between batches to be polite
      if (i + BATCH_SIZE < todo.length) await delay(250);
    }

    fs.writeFileSync(jsonPath, JSON.stringify(businesses, null, 2));
    logger.info(`  Saved: ${cityGeocoded} new | ${citySkipped} already had | ${cityFailed} failed`);
  }

  logger.info('\n' + '='.repeat(60));
  logger.info('BACKFILL COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`Total processed:      ${totalBusinesses}`);
  logger.info(`Newly geocoded:       ${totalGeocoded}`);
  logger.info(`Already had coords:   ${totalSkippedAlready}`);
  logger.info(`Failed:               ${totalFailed}`);
  logger.info(`Approx API cost:      $${(totalGeocoded * 0.005).toFixed(2)}`);
  logger.info('');
  logger.info('Next: run cleanup-noise.js to push updated pages with the new coords.');
})();
