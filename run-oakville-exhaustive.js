// One-shot script — exhaustive HVAC scrape of Oakville, then route the
// no-website subset through the cold-call pipeline (generate → deploy →
// push to Google Sheet).
//
// Critical: Cloudflare Pages does a full-snapshot deploy, so we deploy
// MISSISSAUGA + OAKVILLE together to keep Mississauga's 77 pages live.
// Only Oakville leads get pushed to the Sheet (Mississauga is already there).

import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import { scrapeExhaustive, normalizeBusiness } from './src/core/scraper.js';
import { filterNewBusinesses } from './src/core/utils/dedup.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import { trackLead } from './src/core/utils/tracker.js';
import { getNiche } from './src/niches/index.js';

const CITY = 'Oakville';

// Comprehensive Oakville neighborhood list — covers waterfront, central,
// north, east, and west zones so the cross-product sweep catches every
// part of town.
const OAKVILLE_AREAS = [
  'Bronte', 'Bronte Village', 'Old Oakville', 'Downtown Oakville',
  'Glen Abbey', 'West Oak Trails', 'River Oaks', 'College Park',
  'Falgarwood', 'Eastlake', 'Westmount', 'Joshua Creek',
  'Iroquois Ridge', 'Kerr Village', 'Trafalgar', 'Palermo',
  'Clearview', 'Lakeshore Woods', 'Coronation Park', 'Morrison',
];

// Same HVAC search-term set we used for Mississauga — different terms
// surface different businesses on Google Places, so casting a wide net
// catches the long tail.
const HVAC_SEARCH_TERMS = [
  'hvac contractor',
  'heating contractor',
  'cooling contractor',
  'air conditioning contractor',
  'air conditioning repair',
  'air conditioner installation',
  'furnace repair',
  'furnace installation',
  'heat pump installation',
  'ductless mini split',
  'ventilation contractor',
  'air ventilation',
  'hvac repair',
  'heating and cooling',
  'air duct services',
];

// Prior city's cold-call list — re-deployed alongside Oakville so the
// existing 77 Mississauga pages stay live.
const PRIOR_CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
];

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = OAKVILLE_AREAS;
  config.target.maxBusinesses = 1000; // soft cap, won't actually be hit
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery -----------------------------------
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS);

  fs.writeFileSync(
    path.join(runDir, `oakville-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/oakville-hvac-all-raw.json`);

  // ----- Stage 2: Split into with-website / no-website -------------------
  const withWebsite    = allPlaces.filter(p =>  p.websiteUri && p.nationalPhoneNumber);
  const withoutWebsite = allPlaces.filter(p => !p.websiteUri && p.nationalPhoneNumber);
  const noPhone        = allPlaces.filter(p => !p.nationalPhoneNumber);

  logger.info(`\n=== SPLIT ===`);
  logger.info(`  With website + phone:    ${withWebsite.length}`);
  logger.info(`  Without website + phone: ${withoutWebsite.length}  ← cold-call targets`);
  logger.info(`  No phone (unreachable):  ${noPhone.length}`);

  // Save the with-website list too (useful reference, not used downstream)
  fs.writeFileSync(
    path.join(runDir, `oakville-hvac-with-website.json`),
    JSON.stringify(withWebsite, null, 2),
  );

  if (withoutWebsite.length === 0) {
    logger.info('\nNo cold-call targets found. Done.');
    return;
  }

  // ----- Stage 3: Normalize the no-website set ---------------------------
  const normalized = withoutWebsite.map(normalizeBusiness);
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`\nAfter dedup against contacted.json: ${newBusinesses.length}`);

  fs.writeFileSync(
    path.join(runDir, `oakville-hvac-coldcall.json`),
    JSON.stringify(newBusinesses, null, 2),
  );

  // ----- Stage 4: Generate landing pages (Oakville only) -----------------
  logger.info(`\n=== STAGE 4: GENERATE OAKVILLE LANDING PAGES ===`);
  await generate(newBusinesses, niche);

  // ----- Stage 5: Combined deploy (prior cities + Oakville) --------------
  // Cloudflare Pages does a full-replace deploy. To keep all prior cities'
  // pages live, we re-include their businesses in this deploy. Their pages
  // already exist in today's pages dir from the prior redeploy this morning.
  logger.info(`\n=== STAGE 5: COMBINED DEPLOY (prior cities + Oakville) ===`);
  const priorBusinesses = PRIOR_CITY_LISTS
    .filter(p => fs.existsSync(p))
    .flatMap(p => JSON.parse(fs.readFileSync(p, 'utf-8')));
  logger.info(`Prior-city businesses to include: ${priorBusinesses.length}`);

  // Re-generate prior city pages too (in case the template changed since
  // their last deploy — keeps everything consistent).
  if (priorBusinesses.length > 0) {
    logger.info('Regenerating prior-city pages with current template...');
    await generate(priorBusinesses, niche);
  }

  const combined = [...priorBusinesses, ...newBusinesses];
  logger.info(`\nDeploying ${combined.length} pages (${priorBusinesses.length} prior + ${newBusinesses.length} Oakville)`);

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(combined, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 6: Push only NEW Oakville leads to Google Sheet -----------
  logger.info(`\n=== STAGE 6: PUSH OAKVILLE LEADS TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of newBusinesses) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${newBusinesses.length} Oakville leads`);

  // ----- Stage 7: Oakville call list CSV ---------------------------------
  const callList = newBusinesses
    .map(b => ({
      phone: b.phone,
      name: b.name,
      address: b.address,
      url: b.landingPageUrl || '',
      reviewCount: b.reviewCount,
      rating: b.rating,
      services: (b.services || []).join('; '),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const csvHeader = 'Name,Phone,Address,Rating,Reviews,Inferred Services,Landing Page,Status\n';
  const csvRows = callList.map(c =>
    [
      `"${(c.name || '').replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      `"${(c.address || '').replace(/"/g, '""')}"`,
      c.rating,
      c.reviewCount,
      `"${c.services.replace(/"/g, '""')}"`,
      `"${c.url}"`,
      'Not Called',
    ].join(',')
  ).join('\n');

  fs.writeFileSync(
    path.join(runDir, `oakville-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE — OAKVILLE');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):           ${allPlaces.length}`);
  logger.info(`With website:               ${withWebsite.length}`);
  logger.info(`Without website (deployed): ${newBusinesses.length}`);
  logger.info(`Pushed to Sheet:            ${pushed}`);
  logger.info(`Total live on Cloudflare:   ${combined.length}`);
  logger.info(``);
  logger.info(`CSV:  data/runs/${today}/oakville-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/oakville-hvac-coldcall.json`);
  logger.info('');
  logger.info('Next: run `node verify-websites.js data/runs/' + today + '/oakville-hvac-coldcall.json`');
  logger.info('to flag any Oakville businesses that have hidden websites.');
})();
