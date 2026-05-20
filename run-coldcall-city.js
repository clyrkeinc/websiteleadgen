import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import { scrapeWithoutWebsite } from './src/core/scraper.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import { trackLead } from './src/core/utils/tracker.js';
import { getNiche, listNiches } from './src/niches/index.js';

// ---------------------------------------------------------------------------
// Cold-call runner — for businesses with NO website. Builds them a free
// landing page, deploys it, drops them in the Google Sheet with status
// "Not Called", and prints a list of phone numbers ready to dial.
//
//   Usage: node run-coldcall-city.js "Hamilton"
//          node run-coldcall-city.js "Hamilton" hvac
//
// What this does NOT do (vs run-website-city.js):
//   - Doesn't scrape websites (these businesses don't have one)
//   - Doesn't send emails (no email to send to)
//   - Doesn't run puppeteer (no browser needed → way faster)
//
// What it DOES do:
//   - Find HVAC contractors in the city with no Google website link
//   - Build them a free pre-tailored landing page
//   - Deploy each page to Cloudflare Pages
//   - Push each lead to the Google Sheet with Status = "Not Called"
//   - Output a sortable phone-list report for cold-calling
// ---------------------------------------------------------------------------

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

const DEFAULT_NICHE = 'hvac';

const cityArg = process.argv[2];
const nicheArg = process.argv[3] || DEFAULT_NICHE;

if (!cityArg) {
  console.error('Usage: node run-coldcall-city.js "CityName" [nicheName]');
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

  logger.info(`=== COLD-CALL RUN — ${cityArg} — ${niche.name} — ${today} ===\n`);

  // Stage 1: Discover no-website businesses
  config.target.city = cityArg;
  config.target.neighborhoods = neighborhoods;
  config.target.maxBusinesses = 50;
  config.target.category = niche.searchCategory;

  const businesses = await scrapeWithoutWebsite();

  if (businesses.length === 0) {
    logger.info('\nNo cold-call leads found. Pipeline complete.');
    return;
  }

  logger.info(`\n=== FOUND ${businesses.length} COLD-CALL LEADS ===\n`);

  fs.writeFileSync(
    path.join(runDir, `coldcall-${citySlug}.json`),
    JSON.stringify(businesses, null, 2),
  );

  // Stage 2: Generate landing pages — even though there's no email, the
  // landing page is what we show the prospect on the call ("look up this
  // URL while we talk").
  logger.info('=== STAGE 2: GENERATE LANDING PAGES ===');
  await generate(businesses, niche);

  // Stage 3: Deploy to Cloudflare Pages
  logger.info('\n=== STAGE 3: DEPLOY TO CLOUDFLARE ===');

  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) {
    fs.rmSync(deployDir, { recursive: true });
  }

  await deploy(businesses, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // Stage 4: Push leads to Google Sheet (no email, status = Not Called)
  logger.info('\n=== STAGE 4: PUSH TO GOOGLE SHEET ===');
  let pushed = 0;
  for (const biz of businesses) {
    try {
      // emailStatus = 'skipped' since we never email cold-call leads.
      // The Apps Script default-sets the Status column to "Not Called".
      await trackLead(biz, 'skipped', niche.name);
      pushed++;
    } catch (err) {
      logger.warn(`Sheet push failed for ${biz.name}: ${err.message}`);
    }
  }
  logger.info(`Pushed ${pushed}/${businesses.length} leads to the Google Sheet`);

  // Stage 5: Print the call list — phone, name, landing-page URL,
  // sorted alphabetically. This is what the rep dials from.
  logger.info('\n=== STAGE 5: CALL LIST ===');
  const callList = businesses
    .map(b => ({
      phone: b.phone,
      name: b.name,
      city: (b.address || '').split(',').slice(-3, -2)[0]?.trim() || '',
      url: b.landingPageUrl || '',
      reviewCount: b.reviewCount,
      rating: b.rating,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  fs.writeFileSync(
    path.join(runDir, `calllist-${citySlug}.json`),
    JSON.stringify(callList, null, 2),
  );

  // Also write a CSV that imports cleanly into Google Sheets / Excel
  const csvHeader = 'Name,Phone,City,Rating,Reviews,Landing Page,Status\n';
  const csvRows = callList
    .map(c => [
      `"${(c.name || '').replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      `"${c.city}"`,
      c.rating,
      c.reviewCount,
      `"${c.url}"`,
      'Not Called',
    ].join(','))
    .join('\n');
  fs.writeFileSync(path.join(runDir, `calllist-${citySlug}.csv`), csvHeader + csvRows);

  // Final report
  logger.info(`\n${'='.repeat(60)}`);
  logger.info('COLD-CALL PIPELINE COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`City: ${cityArg}`);
  logger.info(`Niche: ${niche.name}`);
  logger.info(`Leads found: ${businesses.length}`);
  logger.info(`Pushed to Sheet: ${pushed}`);
  logger.info(`Call list: data/runs/${today}/calllist-${citySlug}.csv`);
  logger.info(`Raw JSON: data/runs/${today}/coldcall-${citySlug}.json`);
  logger.info('');
  logger.info('Next step: open the Google Sheet, sort by Status = Not Called,');
  logger.info('and start dialing. Mark each lead as you go.');
})();
