// One-shot script — exhaustive HVAC scrape of Niagara Falls. Smaller market
// than Hamilton but still solid HVAC density given the population, tourism,
// and proximity to the Niagara region's residential core.
//
// Combined deploy includes Mississauga + Oakville + Milton + Hamilton so all
// prior cities' pages stay live on Cloudflare.

import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import { scrapeExhaustive, normalizeBusiness } from './src/core/scraper.js';
import { filterNewBusinesses } from './src/core/utils/dedup.js';
import { partitionRelevant } from './src/core/utils/relevance.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import { trackLead } from './src/core/utils/tracker.js';
import { getNiche } from './src/niches/index.js';

const CITY = 'Niagara Falls';

// Niagara Falls neighborhoods + named areas. Niagara Falls proper covers
// downtown + Stamford + Chippawa + the tourist strip + west-end residential.
const NIAGARA_FALLS_AREAS = [
  // Downtown / tourist core
  'Downtown Niagara Falls', 'Clifton Hill', 'Falls View',
  'Lundy\'s Lane', 'Drummondville',
  // Stamford / north end
  'Stamford', 'Stamford Centre', 'Mount Carmel', 'Westlane',
  // Chippawa / south end
  'Chippawa', 'Crowland',
  // West / residential
  'Mountain View', 'Whirlpool', 'Stanley', 'Brookfield',
  'Beaverdams', 'Garner',
  // North-west residential
  'St. Andrews', 'St. Davids', 'Queensway',
  // Industrial / commercial corridors
  'Montrose', 'Industrial Park',
];

// Same 22 search terms used for Milton + Hamilton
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
  'residential hvac',
  'gas furnace installation',
  'hvac installation',
  'central air installation',
  'mini split installation',
  'boiler installation',
  'hrv installation',
];

// Prior cities — re-deployed alongside Niagara Falls so all live pages stay up.
const PRIOR_CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
  'data/runs/2026-04-25/oakville-hvac-coldcall.json',
  'data/runs/2026-04-25/milton-hvac-coldcall.json',
  'data/runs/2026-04-25/hamilton-hvac-coldcall.json',
];

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = NIAGARA_FALLS_AREAS;
  config.target.maxBusinesses = 1000;
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery (parallel batches of 4) -----------
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS, { batchSize: 4 });

  fs.writeFileSync(
    path.join(runDir, `niagara-falls-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/niagara-falls-hvac-all-raw.json`);

  // ----- Stage 2: Split into with-website / no-website -------------------
  const withWebsite    = allPlaces.filter(p =>  p.websiteUri && p.nationalPhoneNumber);
  const withoutWebsite = allPlaces.filter(p => !p.websiteUri && p.nationalPhoneNumber);
  const noPhone        = allPlaces.filter(p => !p.nationalPhoneNumber);

  logger.info(`\n=== SPLIT ===`);
  logger.info(`  With website + phone:    ${withWebsite.length}`);
  logger.info(`  Without website + phone: ${withoutWebsite.length}  ← cold-call targets (pre-filter)`);
  logger.info(`  No phone (unreachable):  ${noPhone.length}`);

  fs.writeFileSync(
    path.join(runDir, `niagara-falls-hvac-with-website.json`),
    JSON.stringify(withWebsite, null, 2),
  );

  if (withoutWebsite.length === 0) {
    logger.info('\nNo cold-call targets found. Done.');
    return;
  }

  // ----- Stage 3: Normalize -----------------------------------------------
  const normalized = withoutWebsite.map(normalizeBusiness);

  // ----- Stage 4: Apply relevance filter ---------------------------------
  logger.info(`\n=== STAGE 4: RELEVANCE FILTER ===`);
  const { kept: relevant, dropped: irrelevant } = partitionRelevant(normalized);
  logger.info(`Pre-filter:  ${normalized.length}`);
  logger.info(`Kept (HVAC): ${relevant.length}`);
  logger.info(`Dropped:     ${irrelevant.length}`);
  if (irrelevant.length > 0) {
    logger.info(`Sample drops:`);
    for (const b of irrelevant.slice(0, 10)) {
      logger.info(`  - [${b.category}] ${b.name}`);
    }
    if (irrelevant.length > 10) logger.info(`  ... and ${irrelevant.length - 10} more`);
  }

  // ----- Stage 5: Dedup vs. contacted + prior city phones ----------------
  const newBusinesses = filterNewBusinesses(relevant);
  const priorBusinesses = PRIOR_CITY_LISTS
    .filter(p => fs.existsSync(p))
    .flatMap(p => JSON.parse(fs.readFileSync(p, 'utf-8')));
  const priorPhones = new Set(priorBusinesses.map(b => b.phone).filter(Boolean));
  const niagara = newBusinesses.filter(b => !priorPhones.has(b.phone));
  logger.info(`After dedup vs. contacted:    ${newBusinesses.length}`);
  logger.info(`After dedup vs. prior cities: ${niagara.length}  ← FINAL Niagara Falls targets`);

  fs.writeFileSync(
    path.join(runDir, `niagara-falls-hvac-coldcall.json`),
    JSON.stringify(niagara, null, 2),
  );

  if (niagara.length === 0) {
    logger.info('\nAll Niagara Falls leads were already in prior city lists. Nothing new to deploy.');
    return;
  }

  // ----- Stage 6: Generate landing pages (Niagara Falls only) ------------
  logger.info(`\n=== STAGE 6: GENERATE NIAGARA FALLS LANDING PAGES ===`);
  await generate(niagara, niche);

  // ----- Stage 7: Combined deploy (prior cities + Niagara Falls) ---------
  logger.info(`\n=== STAGE 7: COMBINED DEPLOY (prior cities + Niagara Falls) ===`);
  const { kept: priorKept } = partitionRelevant(priorBusinesses);
  logger.info(`Prior-city businesses (post-current-filter): ${priorKept.length}`);

  if (priorKept.length > 0) {
    logger.info(`Regenerating prior-city pages with current template...`);
    await generate(priorKept, niche);
  }

  const combined = [...priorKept, ...niagara];
  logger.info(`\nDeploying ${combined.length} pages (${priorKept.length} prior + ${niagara.length} Niagara Falls)`);

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(combined, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 8: Push only NEW Niagara Falls leads to Sheet -------------
  logger.info(`\n=== STAGE 8: PUSH NIAGARA FALLS LEADS TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of niagara) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${niagara.length} Niagara Falls leads`);

  // ----- Stage 9: Niagara Falls call list CSV ----------------------------
  const callList = niagara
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
    path.join(runDir, `niagara-falls-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE — NIAGARA FALLS');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):              ${allPlaces.length}`);
  logger.info(`With website (skipped):        ${withWebsite.length}`);
  logger.info(`Without website (pre-filter):  ${withoutWebsite.length}`);
  logger.info(`Post-relevance filter:         ${relevant.length}`);
  logger.info(`Post-dedup vs. prior cities:   ${niagara.length}  ← deployed + pushed`);
  logger.info(`Total live on Cloudflare:      ${combined.length}`);
  logger.info(``);
  logger.info(`CSV:  data/runs/${today}/niagara-falls-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/niagara-falls-hvac-coldcall.json`);
})();
