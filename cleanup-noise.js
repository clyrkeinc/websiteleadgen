// ---------------------------------------------------------------------------
// One-shot cleanup — applies the HVAC relevance filter to existing cold-call
// JSONs (Mississauga + Oakville), regenerates pages for the kept set, and
// redeploys to Cloudflare Pages. The 50 noise pages (auto repair, roofing,
// siding, generic construction, etc.) get dropped from production — they
// 404 once this deploy goes live.
//
// Outputs per-city CSVs of removed leads so the user can clean the Sheet
// manually.
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import { partitionRelevant } from './src/core/utils/relevance.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import { getNiche } from './src/niches/index.js';

const niche = getNiche('hvac');

const CITY_LISTS = [
  { city: 'mississauga',   path: 'data/runs/2026-04-25/mississauga-hvac-coldcall.json' },
  { city: 'oakville',      path: 'data/runs/2026-04-25/oakville-hvac-coldcall.json' },
  { city: 'milton',        path: 'data/runs/2026-04-25/milton-hvac-coldcall.json' },
  { city: 'hamilton',      path: 'data/runs/2026-04-25/hamilton-hvac-coldcall.json' },
  { city: 'niagara-falls', path: 'data/runs/2026-04-25/niagara-falls-hvac-coldcall.json' },
  { city: 'toronto',       path: 'data/runs/2026-04-25/toronto-hvac-coldcall.json' },
];

(async () => {
  const allKept = [];
  const allDropped = [];

  logger.info('=== CLEANUP: APPLY HVAC RELEVANCE FILTER ===\n');

  for (const { city, path: jsonPath } of CITY_LISTS) {
    if (!fs.existsSync(jsonPath)) {
      logger.warn(`Skipping ${city}: ${jsonPath} not found`);
      continue;
    }

    const businesses = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    const { kept, dropped } = partitionRelevant(businesses);

    const dir = path.dirname(jsonPath);

    // Save the kept list as the new pruned source of truth
    const prunedPath = path.join(dir, `${city}-hvac-coldcall-pruned.json`);
    fs.writeFileSync(prunedPath, JSON.stringify(kept, null, 2));

    // Save the dropped list as a CSV report — for manual sheet cleanup
    const removedPath = path.join(dir, `${city}-hvac-removed.csv`);
    const csvHeader = 'Name,Phone,Address,Category,Cloudflare URL (will 404),Reason\n';
    const csvRows = dropped.map((b) => [
      `"${(b.name || '').replace(/"/g, '""')}"`,
      `"${b.phone || ''}"`,
      `"${(b.address || '').replace(/"/g, '""')}"`,
      `"${b.category || ''}"`,
      `"${b.landingPageUrl || ''}"`,
      'Not a residential HVAC contractor',
    ].join(',')).join('\n');
    fs.writeFileSync(removedPath, csvHeader + csvRows);

    logger.info(`${city}: ${businesses.length} → ${kept.length} kept (${dropped.length} dropped)`);
    logger.info(`  Pruned list:  ${prunedPath}`);
    logger.info(`  Removed CSV:  ${removedPath}`);

    allKept.push(...kept);
    allDropped.push(...dropped);
  }

  logger.info(`\nCombined: ${allKept.length} kept | ${allDropped.length} dropped\n`);

  if (allKept.length === 0) {
    logger.info('Nothing to deploy. Done.');
    return;
  }

  // Stage A: regenerate pages for the kept set
  logger.info('=== STAGE A: REGENERATE PAGES (kept only) ===');
  await generate(allKept, niche);

  // Stage B: full Cloudflare redeploy — drops the 50 noise pages from prod
  logger.info('\n=== STAGE B: REDEPLOY TO CLOUDFLARE ===');
  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(allKept, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  logger.info('\n' + '='.repeat(60));
  logger.info('CLEANUP COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`Live pages on Cloudflare: ${allKept.length}`);
  logger.info(`Noise pages 404'd:        ${allDropped.length}`);
  logger.info('');
  logger.info('NEXT STEPS:');
  logger.info('1. Open the Google Sheet, sort/filter by city or status');
  logger.info('2. For each row in *-hvac-removed.csv, delete or mark as');
  logger.info('   "Disqualified — not HVAC" so the cold-call rep skips them');
  logger.info('');
  logger.info('Removed lead CSVs:');
  for (const { city } of CITY_LISTS) {
    logger.info(`  data/runs/2026-04-25/${city}-hvac-removed.csv`);
  }
})();
