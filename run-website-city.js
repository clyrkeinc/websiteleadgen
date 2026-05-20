import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import { scrapeWithWebsite } from './src/core/scraper.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import sendEmails from './src/core/emailer.js';
import { appendToTracker } from './src/core/utils/tracker.js';
import { getNiche, listNiches } from './src/niches/index.js';

// ---------------------------------------------------------------------------
// Single-city run — pass city name as CLI argument, optional niche as second arg.
//   Usage: node run-website-city.js "Hamilton"
//          node run-website-city.js "Hamilton" restaurants
//          node run-website-city.js "Hamilton" chiropractors
// ---------------------------------------------------------------------------

// Ontario rollout map — city → list of neighborhoods we query for extra coverage.
// This is location data, not niche data. Every niche reuses the same map.
const CITY_MAP = {
  'Hamilton':       ['Westdale', 'Dundas', 'Stoney Creek', 'Ancaster', 'Waterdown', 'James Street North'],
  'Brampton':       ['Bramalea', 'Heart Lake', 'Springdale', 'Castlemore', 'Sandalwood'],
  'Vaughan':        ['Woodbridge', 'Maple', 'Kleinburg', 'Thornhill', 'Concord'],
  'Burlington':     ['Downtown Burlington', 'Aldershot', 'Appleby', 'Tyandaga'],
  'Markham':        ['Unionville', 'Markham Village', 'Cornell', 'Milliken'],
  'Richmond Hill':  ['Oak Ridges', 'Elgin Mills', 'Bayview Hill'],
  'Kitchener':      ['Downtown Kitchener', 'Fairview', 'Forest Heights', 'Stanley Park'],
  'London Ontario': ['Downtown London', 'Old East Village', 'Wortley Village', 'Byron'],
  'Barrie':         ['Downtown Barrie', 'South Barrie', 'Painswick', 'Holly'],
  'Guelph':         ['Downtown Guelph', 'South End', 'West End', 'Stone Road'],
  'St. Catharines': ['Downtown St. Catharines', 'Port Dalhousie', 'Merritton'],
  'Whitby':         ['Downtown Whitby', 'Brooklin', 'Port Whitby'],
  'Oshawa':         ['Downtown Oshawa', 'Taunton', 'Simcoe Street'],
  'Ajax':           ['Downtown Ajax', 'Salem', 'Pickering Village'],
  'Milton':         ['Downtown Milton', 'Bronte Meadows', 'Timberlea'],
  'Cambridge':      ['Galt', 'Hespeler', 'Preston'],
  'Waterloo':       ['Uptown Waterloo', 'University District', 'Beechwood'],
  'Niagara Falls':  ['Clifton Hill', 'Lundy Lane', 'Downtown Niagara Falls'],
  'Windsor':        ['Downtown Windsor', 'Walkerville', 'Riverside', 'Tecumseh'],
  'Pickering':      ['Pickering Town Centre', 'Liverpool', 'Bay Ridges'],
  'Mississauga':    ['Streetsville', 'Port Credit', 'Cooksville', 'Meadowvale', 'Erin Mills', 'Clarkson'],
  'Toronto':        ['Downtown Toronto', 'Kensington Market', 'Little Italy', 'Leslieville', 'The Danforth', 'Parkdale'],
  'Ottawa':         ['ByWard Market', 'Westboro', 'Glebe', 'Hintonburg', 'Little Italy'],
};

const DEFAULT_NICHE = 'restaurants';

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const cityArg = process.argv[2];
const nicheArg = process.argv[3] || DEFAULT_NICHE;

if (!cityArg) {
  console.error('Usage: node run-website-city.js "CityName" [nicheName]');
  console.error(`Cities:  ${Object.keys(CITY_MAP).join(', ')}`);
  console.error(`Niches:  ${listNiches().join(', ')} (default: ${DEFAULT_NICHE})`);
  process.exit(1);
}

const neighborhoods = CITY_MAP[cityArg];
if (!neighborhoods) {
  console.error(`Unknown city: "${cityArg}"`);
  console.error(`Available: ${Object.keys(CITY_MAP).join(', ')}`);
  process.exit(1);
}

let niche;
try {
  niche = getNiche(nicheArg);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  const citySlug = cityArg.toLowerCase().replace(/\s+/g, '-');

  logger.info(`=== WEBSITE EMAIL RUN — ${cityArg} — ${niche.name} — ${today} ===\n`);

  // Stage 1: Scrape — find businesses with websites, grab email from site
  config.target.city = cityArg;
  config.target.neighborhoods = neighborhoods;
  config.target.maxBusinesses = 50;
  config.target.category = niche.searchCategory;

  const businesses = await scrapeWithWebsite();

  if (businesses.length === 0) {
    logger.info('\nNo businesses with emails found. Pipeline complete.');
    return;
  }

  logger.info(`\n=== FOUND ${businesses.length} BUSINESSES WITH EMAILS ===\n`);

  fs.writeFileSync(
    path.join(runDir, `scraped-${citySlug}.json`),
    JSON.stringify(businesses, null, 2),
  );

  // Stage 2: Generate landing pages
  logger.info('=== STAGE 2: GENERATE LANDING PAGES ===');
  await generate(businesses, niche);

  // Stage 3: Deploy to Cloudflare
  logger.info('\n=== STAGE 3: DEPLOY TO CLOUDFLARE ===');

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) {
    fs.rmSync(deployDir, { recursive: true });
  }

  await deploy(businesses, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir, // optional; copied to Pages project root
  });

  // Stage 4: Send emails
  logger.info('\n=== STAGE 4: SEND EMAILS ===');
  const emailResults = await sendEmails(businesses, {
    template: niche.emailTemplatePath,
    subject: niche.emailSubject,
    nicheName: niche.name, // routes each row to the right sheet tab
  });

  // Stage 5: Tracker
  logger.info('\n=== STAGE 5: UPDATE TRACKER ===');
  await appendToTracker(businesses, emailResults, niche.name);

  // Final report
  const sent = emailResults.filter(r => r.status === 'sent').length;
  const failed = emailResults.filter(r => r.status === 'failed').length;
  const skipped = emailResults.filter(r => r.status === 'skipped').length;

  const report = {
    date: today,
    city: cityArg,
    niche: niche.name,
    totalBusinesses: businesses.length,
    emailsSent: sent,
    emailsFailed: failed,
    emailsSkipped: skipped,
    businesses: businesses.map(b => ({
      name: b.name,
      email: b.email,
      website: b.website,
      landingPageUrl: b.landingPageUrl,
    })),
  };

  fs.writeFileSync(path.join(runDir, `report-${citySlug}.json`), JSON.stringify(report, null, 2));

  logger.info(`\n${'='.repeat(60)}`);
  logger.info('PIPELINE COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`City: ${cityArg}`);
  logger.info(`Niche: ${niche.name}`);
  logger.info(`Businesses found: ${businesses.length}`);
  logger.info(`Emails sent: ${sent}`);
  logger.info(`Failed: ${failed}`);
  logger.info(`Skipped: ${skipped}`);
  logger.info(`Report: data/runs/${today}/report-${citySlug}.json`);
})();
