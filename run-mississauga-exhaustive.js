// One-shot script — exhaustive HVAC scrape of Mississauga, then route the
// no-website subset through the cold-call pipeline (generate → deploy →
// push to Google Sheet).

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

const CITY = 'Mississauga';

// Comprehensive Mississauga neighborhood list — bigger than the default
// CITY_MAP entry so the cross-product sweeps every part of the city.
const MISSISSAUGA_AREAS = [
  'Streetsville', 'Port Credit', 'Cooksville', 'Meadowvale',
  'Erin Mills', 'Clarkson', 'Lakeview', 'Mineola',
  'Lorne Park', 'Dixie', 'Malton', 'Heartland',
  'Hurontario', 'Sheridan', 'Applewood', 'Mississauga Valleys',
  'Square One',
];

// HVAC-adjacent search terms — covers heating, cooling, ventilation, and
// the install/repair/service variants. Different terms surface different
// businesses on Google Places, so casting a wide net catches the long tail.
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

const niche = getNiche('hvac');

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== EXHAUSTIVE COLD-CALL SCRAPE — ${CITY} — hvac — ${today} ===\n`);

  config.target.city = CITY;
  config.target.neighborhoods = MISSISSAUGA_AREAS;
  config.target.maxBusinesses = 1000; // soft cap, won't actually be hit
  config.target.category = niche.searchCategory;

  // ----- Stage 1: Exhaustive discovery -----------------------------------
  const allPlaces = await scrapeExhaustive(HVAC_SEARCH_TERMS);

  fs.writeFileSync(
    path.join(runDir, `mississauga-hvac-all-raw.json`),
    JSON.stringify(allPlaces, null, 2),
  );
  logger.info(`\nSaved raw places: data/runs/${today}/mississauga-hvac-all-raw.json`);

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
    path.join(runDir, `mississauga-hvac-with-website.json`),
    JSON.stringify(withWebsite, null, 2),
  );

  if (withoutWebsite.length === 0) {
    logger.info('\nNo cold-call targets found. Done.');
    return;
  }

  // ----- Stage 3: Normalize the no-website set ---------------------------
  // normalizeBusiness attaches inferred services from types + reviews + name
  const normalized = withoutWebsite.map(normalizeBusiness);
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`\nAfter dedup against contacted.json: ${newBusinesses.length}`);

  fs.writeFileSync(
    path.join(runDir, `mississauga-hvac-coldcall.json`),
    JSON.stringify(newBusinesses, null, 2),
  );

  // ----- Stage 4: Generate landing pages ---------------------------------
  logger.info(`\n=== STAGE 4: GENERATE LANDING PAGES ===`);
  await generate(newBusinesses, niche);

  // ----- Stage 5: Deploy to Cloudflare Pages -----------------------------
  logger.info(`\n=== STAGE 5: DEPLOY TO CLOUDFLARE ===`);
  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) fs.rmSync(deployDir, { recursive: true });
  await deploy(newBusinesses, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // ----- Stage 6: Push to Google Sheet -----------------------------------
  logger.info(`\n=== STAGE 6: PUSH TO GOOGLE SHEET ===`);
  let pushed = 0;
  for (const biz of newBusinesses) {
    try {
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${newBusinesses.length} leads`);

  // ----- Stage 7: Call list CSV ------------------------------------------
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
    path.join(runDir, `mississauga-hvac-calllist.csv`),
    csvHeader + csvRows
  );

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('EXHAUSTIVE COLD-CALL PIPELINE COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`Raw scrape (all):        ${allPlaces.length}`);
  logger.info(`With website:            ${withWebsite.length}`);
  logger.info(`Without website (calls): ${newBusinesses.length}`);
  logger.info(`Pushed to Sheet:         ${pushed}`);
  logger.info(``);
  logger.info(`CSV: data/runs/${today}/mississauga-hvac-calllist.csv`);
  logger.info(`JSON: data/runs/${today}/mississauga-hvac-coldcall.json`);
})();
