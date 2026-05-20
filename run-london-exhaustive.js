// One-shot script — exhaustive HVAC scrape of London, Ontario. London is
// Southwestern Ontario's biggest city (pop ~422k), separate from the GTA
// + Niagara markets we've already covered. Most of its leads should be
// genuinely new (minimal cross-city overlap).
//
// Combined deploy includes Mississauga + Oakville + Milton + Hamilton +
// Niagara Falls + Toronto so all prior cities' pages stay live.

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

const CITY = 'London Ontario';

// London neighborhoods — central downtown + the four cardinal quadrants
// (north, east, south, west) + the major suburbs and surrounding hamlets.
const LONDON_AREAS = [
  // Central / downtown core
  'Downtown London', 'Old North', 'Old South', 'Old East Village',
  'Wortley Village', 'SoHo', 'Woodfield', 'Blackfriars',
  'Carling', 'Westmount',
  // North London
  'Masonville', 'Sherwood Forest', 'Stoneybrook', 'Sunningdale',
  'Hyde Park', 'North London', 'Stoney Creek', 'Northridge',
  // East London
  'East London', 'Pond Mills', 'Glen Cairn', 'Argyle',
  'Kilally Meadows', 'Trafalgar', 'Crouch', 'Vauxhall',
  // South London
  'White Oaks', 'Westminster', 'Lambeth', 'Byron',
  'Springbank', 'Riverbend', 'Talbot Village', 'Highland',
  'Forest City', 'Kensal Park', 'Lockwood Park',
  // West London
  'Oakridge', 'River Heights', 'Komoka',
];

// Same 22 search terms used for all prior cities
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

// Prior cities — re-deployed alongside London so all live pages stay up.
const PRIOR_CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
  'data/runs/2026-04-25/oakville-hvac-coldcall.json',
  'data/runs/2026-04-25/milton-hvac-coldcall.json',
  'data/runs/2026-04-25/hamilton-hvac-coldcall.json',
  'data/runs/2026-04-25/niagara-falls-hvac-coldcall.json',
  'data/runs/2026-04-25/toronto-hvac-coldcall.json',
];

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = LONDON_AREAS;
  config.target.maxBusinesses = 2000;
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery (parallel batches of 4) -----------
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS, { batchSize: 4 });

  fs.writeFileSync(
    path.join(runDir, `london-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/london-hvac-all-raw.json`);

  // ----- Stage 2: Split into with-website / no-website -------------------
  const withWebsite    = allPlaces.filter(p =>  p.websiteUri && p.nationalPhoneNumber);
  const withoutWebsite = allPlaces.filter(p => !p.websiteUri && p.nationalPhoneNumber);
  const noPhone        = allPlaces.filter(p => !p.nationalPhoneNumber);

  logger.info(`\n=== SPLIT ===`);
  logger.info(`  With website + phone:    ${withWebsite.length}`);
  logger.info(`  Without website + phone: ${withoutWebsite.length}  ← cold-call targets (pre-filter)`);
  logger.info(`  No phone (unreachable):  ${noPhone.length}`);

  fs.writeFileSync(
    path.join(runDir, `london-hvac-with-website.json`),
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
  const london = newBusinesses.filter(b => !priorPhones.has(b.phone));
  logger.info(`After dedup vs. contacted:    ${newBusinesses.length}`);
  logger.info(`After dedup vs. prior cities: ${london.length}  ← FINAL London targets`);

  fs.writeFileSync(
    path.join(runDir, `london-hvac-coldcall.json`),
    JSON.stringify(london, null, 2),
  );

  if (london.length === 0) {
    logger.info('\nAll London leads were already in prior city lists. Nothing new to deploy.');
    return;
  }

  // ----- Stage 6: Generate landing pages (London only) -------------------
  logger.info(`\n=== STAGE 6: GENERATE LONDON LANDING PAGES ===`);
  await generate(london, niche);

  // ----- Stage 7: Combined deploy (prior cities + London) ----------------
  logger.info(`\n=== STAGE 7: COMBINED DEPLOY (prior cities + London) ===`);
  const { kept: priorKept } = partitionRelevant(priorBusinesses);
  logger.info(`Prior-city businesses (post-current-filter): ${priorKept.length}`);

  if (priorKept.length > 0) {
    logger.info(`Regenerating prior-city pages with current template...`);
    await generate(priorKept, niche);
  }

  const combined = [...priorKept, ...london];
  logger.info(`\nDeploying ${combined.length} pages (${priorKept.length} prior + ${london.length} London)`);

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(combined, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 8: Push only NEW London leads to Sheet --------------------
  logger.info(`\n=== STAGE 8: PUSH LONDON LEADS TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of london) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${london.length} London leads`);

  // ----- Stage 9: London call list CSV -----------------------------------
  const callList = london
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
    path.join(runDir, `london-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE — LONDON');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):              ${allPlaces.length}`);
  logger.info(`With website (skipped):        ${withWebsite.length}`);
  logger.info(`Without website (pre-filter):  ${withoutWebsite.length}`);
  logger.info(`Post-relevance filter:         ${relevant.length}`);
  logger.info(`Post-dedup vs. prior cities:   ${london.length}  ← deployed + pushed`);
  logger.info(`Total live on Cloudflare:      ${combined.length}`);
  logger.info(``);
  logger.info(`CSV:  data/runs/${today}/london-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/london-hvac-coldcall.json`);
})();
