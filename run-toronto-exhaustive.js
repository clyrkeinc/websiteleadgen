// One-shot script — exhaustive HVAC scrape of Toronto. By far the biggest
// scrape we've done — 130 neighborhoods × 22 search terms = ~2,860 queries.
// Toronto is the largest city in Canada with 158 official neighborhoods
// across the old amalgamated cities (Old Toronto, North York, Scarborough,
// Etobicoke, East York, York). At parallel batch size 4 with ~6-8 sec per
// batch, expect roughly 60-90 minutes for the scrape phase alone.
//
// Combined deploy includes Mississauga + Oakville + Milton + Hamilton +
// Niagara Falls so all prior cities' pages stay live.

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

const CITY = 'Toronto';

// Toronto neighborhoods — comprehensive cross-section of all 6 former
// municipalities (Old Toronto, North York, Scarborough, Etobicoke,
// East York, York) plus all the major named neighborhoods within each.
const TORONTO_AREAS = [
  // ===== Downtown / Old Toronto =====
  'Downtown Toronto', 'Financial District', 'Entertainment District',
  'King West', 'Queen West', 'West Queen West', 'Distillery District',
  'St. Lawrence', 'Corktown', 'Cabbagetown', 'Regent Park',
  'Garden District', 'Church-Wellesley', 'Yorkville', 'Annex',
  'Harbord Village', 'Kensington Market', 'Chinatown',
  'Trinity-Bellwoods', 'Little Italy', 'Little Portugal',
  'Niagara', 'Liberty Village', 'CityPlace', 'Bay Street Corridor',
  'Moss Park', 'Old Town',

  // ===== East End / East York =====
  'Leslieville', 'The Beaches', 'Beach Hill', 'Riverdale',
  'Riverside', 'East York', 'Danforth', 'Greektown',
  'The Pocket', 'Pape Village', 'Withrow Park',
  'Woodbine Heights', 'Topham Park', 'Crescent Town',
  'O\'Connor-Parkview', 'Thorncliffe Park', 'Flemingdon Park',
  'Don Mills', 'Victoria Village',

  // ===== Midtown =====
  'Yonge and Eglinton', 'Davisville', 'Mount Pleasant',
  'Forest Hill', 'Forest Hill North', 'Forest Hill South',
  'Casa Loma', 'South Hill', 'Deer Park', 'Rosedale',
  'Lawrence Park', 'Leaside', 'Bayview Heights', 'Wanless Park',
  'Sherwood Park', 'Yonge-St. Clair',

  // ===== West End =====
  'Parkdale', 'Roncesvalles', 'High Park', 'High Park North',
  'Bloor West Village', 'The Junction', 'Junction Triangle',
  'Bloordale Village', 'Brockton Village', 'Dufferin Grove',
  'Dovercourt Village', 'Davenport', 'Christie Pits',
  'Wallace Emerson', 'Earlscourt', 'Carleton Village',
  'Mount Dennis', 'Weston', 'Lambton-Baby Point', 'Runnymede',

  // ===== North York =====
  'North York', 'Willowdale', 'Newtonbrook', 'Bayview Village',
  'Bayview Woods', 'Hillcrest Village', 'Don Valley Village',
  'Henry Farm', 'Pleasant View', 'Banbury', 'York Mills',
  'Hoggs Hollow', 'Bridle Path', 'Lansing', 'Lawrence Manor',
  'Ledbury Park', 'Bedford Park', 'Cricket Club',
  'Armour Heights', 'Westminster-Branson', 'Bathurst Manor',
  'Downsview',

  // ===== Etobicoke =====
  'Etobicoke', 'Mimico', 'New Toronto', 'Long Branch',
  'Alderwood', 'Sunnylea', 'Stonegate-Queensway',
  'Islington-City Centre', 'The Kingsway', 'Princess Anne Manor',
  'Edenbridge-Humber Valley', 'Markland Wood',
  'Eringate-Centennial-West Deane', 'Etobicoke West Mall',
  'Richview', 'Kingsview Village', 'Rexdale', 'Thistletown',
  'Elms-Old Rexdale', 'Smithfield', 'West Humber-Clairville',
  'Humber Bay Shores',

  // ===== Scarborough =====
  'Scarborough', 'Scarborough Junction', 'Cliffside', 'Cliffcrest',
  'Birchmount', 'Wexford', 'Maryvale', 'Bendale', 'Eglinton East',
  'Kennedy Park', 'Cedarbrae', 'Woburn', 'Morningside',
  'Malvern', 'Highland Creek', 'West Hill', 'Centennial',
  'Rouge', 'Steeles', 'L\'Amoreaux', 'Tam O\'Shanter',
  'Sullivan', 'Agincourt', 'Milliken', 'Dorset Park',
  'Ionview', 'Clairlea-Birchmount', 'Oakridge', 'Birch Cliff',
];

// Same 22 search terms used for Milton + Hamilton + Niagara Falls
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

// Prior cities — re-deployed alongside Toronto so all live pages stay up.
const PRIOR_CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
  'data/runs/2026-04-25/oakville-hvac-coldcall.json',
  'data/runs/2026-04-25/milton-hvac-coldcall.json',
  'data/runs/2026-04-25/hamilton-hvac-coldcall.json',
  'data/runs/2026-04-25/niagara-falls-hvac-coldcall.json',
];

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = TORONTO_AREAS;
  config.target.maxBusinesses = 5000;
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery (parallel batches of 4) -----------
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS, { batchSize: 4 });

  fs.writeFileSync(
    path.join(runDir, `toronto-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/toronto-hvac-all-raw.json`);

  // ----- Stage 2: Split into with-website / no-website -------------------
  const withWebsite    = allPlaces.filter(p =>  p.websiteUri && p.nationalPhoneNumber);
  const withoutWebsite = allPlaces.filter(p => !p.websiteUri && p.nationalPhoneNumber);
  const noPhone        = allPlaces.filter(p => !p.nationalPhoneNumber);

  logger.info(`\n=== SPLIT ===`);
  logger.info(`  With website + phone:    ${withWebsite.length}`);
  logger.info(`  Without website + phone: ${withoutWebsite.length}  ← cold-call targets (pre-filter)`);
  logger.info(`  No phone (unreachable):  ${noPhone.length}`);

  fs.writeFileSync(
    path.join(runDir, `toronto-hvac-with-website.json`),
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
  const toronto = newBusinesses.filter(b => !priorPhones.has(b.phone));
  logger.info(`After dedup vs. contacted:    ${newBusinesses.length}`);
  logger.info(`After dedup vs. prior cities: ${toronto.length}  ← FINAL Toronto targets`);

  fs.writeFileSync(
    path.join(runDir, `toronto-hvac-coldcall.json`),
    JSON.stringify(toronto, null, 2),
  );

  if (toronto.length === 0) {
    logger.info('\nAll Toronto leads were already in prior city lists. Nothing new to deploy.');
    return;
  }

  // ----- Stage 6: Generate landing pages (Toronto only) ------------------
  logger.info(`\n=== STAGE 6: GENERATE TORONTO LANDING PAGES ===`);
  await generate(toronto, niche);

  // ----- Stage 7: Combined deploy (prior cities + Toronto) ---------------
  logger.info(`\n=== STAGE 7: COMBINED DEPLOY (prior cities + Toronto) ===`);
  const { kept: priorKept } = partitionRelevant(priorBusinesses);
  logger.info(`Prior-city businesses (post-current-filter): ${priorKept.length}`);

  if (priorKept.length > 0) {
    logger.info(`Regenerating prior-city pages with current template...`);
    await generate(priorKept, niche);
  }

  const combined = [...priorKept, ...toronto];
  logger.info(`\nDeploying ${combined.length} pages (${priorKept.length} prior + ${toronto.length} Toronto)`);

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(combined, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 8: Push only NEW Toronto leads to Sheet -------------------
  logger.info(`\n=== STAGE 8: PUSH TORONTO LEADS TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of toronto) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${toronto.length} Toronto leads`);

  // ----- Stage 9: Toronto call list CSV ----------------------------------
  const callList = toronto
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
    path.join(runDir, `toronto-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE — TORONTO');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):              ${allPlaces.length}`);
  logger.info(`With website (skipped):        ${withWebsite.length}`);
  logger.info(`Without website (pre-filter):  ${withoutWebsite.length}`);
  logger.info(`Post-relevance filter:         ${relevant.length}`);
  logger.info(`Post-dedup vs. prior cities:   ${toronto.length}  ← deployed + pushed`);
  logger.info(`Total live on Cloudflare:      ${combined.length}`);
  logger.info(``);
  logger.info(`CSV:  data/runs/${today}/toronto-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/toronto-hvac-coldcall.json`);
})();
