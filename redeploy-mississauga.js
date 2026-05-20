// ---------------------------------------------------------------------------
// Re-generate + re-deploy the 77 Mississauga HVAC landing pages with the
// updated template (new Lennox furnace + AC hero/thumb images).
//
// Reads the cold-call business list from the most recent run, regenerates
// every page using the current src/niches/hvac/hero.html (now pointing at
// the Lennox images), and redeploys the entire site to Cloudflare Pages.
//
// Cloudflare Pages does a full-snapshot deploy — the new assets/ folder
// + all 77 page slugs go up together, replacing the previous deployment.
//
//   node redeploy-mississauga.js
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import { trackLead } from './src/core/utils/tracker.js';
import { getNiche } from './src/niches/index.js';

const SOURCE_RUN = '2026-04-25';
const INPUT_PATH = `data/runs/${SOURCE_RUN}/mississauga-hvac-coldcall.json`;

const niche = getNiche('hvac');

(async () => {
  if (!fs.existsSync(INPUT_PATH)) {
    console.error(`Source business list not found: ${INPUT_PATH}`);
    process.exit(1);
  }

  const businesses = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf-8'));

  logger.info(`=== REDEPLOY — Mississauga HVAC — ${businesses.length} pages ===`);
  logger.info(`Source: ${INPUT_PATH}`);
  logger.info(`Target: ${niche.cloudflareProjectName}.pages.dev`);
  logger.info('');

  // Stage A: regenerate every page with the updated template + assets
  logger.info('=== STAGE A: REGENERATE PAGES ===');
  await generate(businesses, niche);

  // Stage B: full redeploy (replaces the prior Cloudflare snapshot)
  logger.info('');
  logger.info('=== STAGE B: REDEPLOY TO CLOUDFLARE ===');
  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(businesses, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  logger.info('');
  logger.info('='.repeat(60));
  logger.info('REDEPLOY COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`Pages updated: ${businesses.length}`);
  logger.info(`Live at:       https://${niche.cloudflareProjectName}.pages.dev/<slug>`);
  logger.info('');
  logger.info('All deployed pages now use the new Lennox furnace + AC images.');
})();
