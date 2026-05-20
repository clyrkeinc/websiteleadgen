// One-shot script — exhaustive HVAC scrape of Milton, with the relevance
// filter applied INLINE (so noise leads never make it to deploy or the
// Sheet). Combined deploy with Mississauga + Oakville so all prior cities'
// pages stay live.
//
// Coverage push: 25 Milton areas × 22 HVAC search terms = 550 base queries.
// Larger sweep than the earlier cities to maximize lead capture in this
// smaller market.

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

const CITY = 'Milton';

// Comprehensive Milton neighborhood list — town subdivisions + surrounding
// hamlets. Bigger sweep = better coverage of small/local installers.
const MILTON_AREAS = [
  // Established neighborhoods
  'Old Milton', 'Downtown Milton', 'Bronte Meadows', 'Timberlea',
  'Dorset Park', 'Mountain View', 'Brookville',
  // 2000s+ subdivisions (where most growth is)
  'Beaty', 'Coates', 'Dempsey', 'Harrison', 'Scott', 'Willmott',
  'Cobban', 'Walker', 'Ford', 'Boyne', 'Bowes', 'Sherwood',
  // Outskirts / hamlets / surrounding
  'Kelso', 'Campbellville', 'Moffat', 'Milton Heights', 'Milton South',
  'Halton Hills',
];

// Expanded HVAC search-term set — adds residential-specific, brand/install
// variants, and a few HRV/ERV/humidifier/thermostat angles. More terms =
// better long-tail coverage on Google Places.
const HVAC_SEARCH_TERMS = [
  // Original 15 (proven from Mississauga + Oakville)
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
  // New terms — long-tail residential + install/repair variants
  'residential hvac',
  'gas furnace installation',
  'hvac installation',
  'central air installation',
  'mini split installation',
  'boiler installation',
  'hrv installation',
];

// Prior cities' cold-call lists — re-deployed alongside Milton so the
// existing Mississauga + Oakville pages stay live on Cloudflare.
const PRIOR_CITY_LISTS = [
  'data/runs/2026-04-25/mississauga-hvac-coldcall.json',
  'data/runs/2026-04-25/oakville-hvac-coldcall.json',
];

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = MILTON_AREAS;
  config.target.maxBusinesses = 1000;
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery -----------------------------------
  // Smaller batch size (4) — Node 20 sometimes hangs at batchSize 8+
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS, { batchSize: 4 });

  fs.writeFileSync(
    path.join(runDir, `milton-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/milton-hvac-all-raw.json`);

  // ----- Stage 2: Split into with-website / no-website -------------------
  const withWebsite    = allPlaces.filter(p =>  p.websiteUri && p.nationalPhoneNumber);
  const withoutWebsite = allPlaces.filter(p => !p.websiteUri && p.nationalPhoneNumber);
  const noPhone        = allPlaces.filter(p => !p.nationalPhoneNumber);

  logger.info(`\n=== SPLIT ===`);
  logger.info(`  With website + phone:    ${withWebsite.length}`);
  logger.info(`  Without website + phone: ${withoutWebsite.length}  ← cold-call targets (pre-filter)`);
  logger.info(`  No phone (unreachable):  ${noPhone.length}`);

  fs.writeFileSync(
    path.join(runDir, `milton-hvac-with-website.json`),
    JSON.stringify(withWebsite, null, 2),
  );

  if (withoutWebsite.length === 0) {
    logger.info('\nNo cold-call targets found. Done.');
    return;
  }

  // ----- Stage 3: Normalize -----------------------------------------------
  const normalized = withoutWebsite.map(normalizeBusiness);

  // ----- Stage 4: Apply relevance filter (HVAC installers only) ----------
  // This is the key change vs. earlier city scripts — drops auto repair,
  // roofing, suppliers, duct cleaners, US addresses, etc. BEFORE deploy.
  logger.info(`\n=== STAGE 4: RELEVANCE FILTER ===`);
  const { kept: relevant, dropped: irrelevant } = partitionRelevant(normalized);
  logger.info(`Pre-filter:  ${normalized.length}`);
  logger.info(`Kept (HVAC): ${relevant.length}`);
  logger.info(`Dropped:     ${irrelevant.length}  (auto/roofing/supplier/duct-cleaner/US/etc.)`);
  if (irrelevant.length > 0) {
    logger.info(`Sample drops:`);
    for (const b of irrelevant.slice(0, 10)) {
      logger.info(`  - [${b.category}] ${b.name}`);
    }
    if (irrelevant.length > 10) logger.info(`  ... and ${irrelevant.length - 10} more`);
  }

  // ----- Stage 5: Dedup against contacted.json + prior city phones -------
  const newBusinesses = filterNewBusinesses(relevant);
  const priorBusinesses = PRIOR_CITY_LISTS
    .filter(p => fs.existsSync(p))
    .flatMap(p => JSON.parse(fs.readFileSync(p, 'utf-8')));
  const priorPhones = new Set(priorBusinesses.map(b => b.phone).filter(Boolean));
  const milton = newBusinesses.filter(b => !priorPhones.has(b.phone));
  logger.info(`After dedup vs. contacted:    ${newBusinesses.length}`);
  logger.info(`After dedup vs. prior cities: ${milton.length}  ← FINAL Milton targets`);

  fs.writeFileSync(
    path.join(runDir, `milton-hvac-coldcall.json`),
    JSON.stringify(milton, null, 2),
  );

  if (milton.length === 0) {
    logger.info('\nAll Milton leads were already in prior city lists. Nothing new to deploy.');
    return;
  }

  // ----- Stage 6: Generate landing pages (Milton only) -------------------
  logger.info(`\n=== STAGE 6: GENERATE MILTON LANDING PAGES ===`);
  await generate(milton, niche);

  // ----- Stage 7: Combined deploy (prior cities + Milton) ----------------
  logger.info(`\n=== STAGE 7: COMBINED DEPLOY (prior cities + Milton) ===`);
  // Re-filter prior city lists with the CURRENT relevance rules — so any
  // newly-tightened filter (e.g. US addresses) drops them too. Otherwise
  // we'd re-deploy stale noise leads.
  const { kept: priorKept } = partitionRelevant(priorBusinesses);
  logger.info(`Prior-city businesses (post-current-filter): ${priorKept.length}`);

  // Regenerate prior pages so they pick up any template changes
  if (priorKept.length > 0) {
    logger.info(`Regenerating prior-city pages with current template...`);
    await generate(priorKept, niche);
  }

  const combined = [...priorKept, ...milton];
  logger.info(`\nDeploying ${combined.length} pages (${priorKept.length} prior + ${milton.length} Milton)`);

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(combined, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 8: Push only NEW Milton leads to Google Sheet -------------
  logger.info(`\n=== STAGE 8: PUSH MILTON LEADS TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of milton) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${milton.length} Milton leads`);

  // ----- Stage 9: Milton call list CSV -----------------------------------
  const callList = milton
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
    path.join(runDir, `milton-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE — MILTON');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):              ${allPlaces.length}`);
  logger.info(`With website (skipped):        ${withWebsite.length}`);
  logger.info(`Without website (pre-filter):  ${withoutWebsite.length}`);
  logger.info(`Post-relevance filter:         ${relevant.length}`);
  logger.info(`Post-dedup vs. prior cities:   ${milton.length}  ← deployed + pushed`);
  logger.info(`Total live on Cloudflare:      ${combined.length}`);
  logger.info(``);
  logger.info(`CSV:  data/runs/${today}/milton-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/milton-hvac-coldcall.json`);
  logger.info('');
  logger.info('Optional next: node verify-websites.js data/runs/' + today + '/milton-hvac-coldcall.json');
})();
