import fs from 'fs';
import path from 'path';
import config from './config.js';
import logger from './src/core/utils/logger.js';
import generate from './src/core/generator.js';
import deploy from './src/core/deployer.js';
import sendEmails from './src/core/emailer.js';
import { getNiche } from './src/niches/index.js';

// ---------------------------------------------------------------------------
// HVAC smoke test — single-business end-to-end run.
//
// Skips the scraper (fakes one business) and skips the CSV tracker, but runs
// the real generator, the real Cloudflare deploy, and the real SMTP send to
// a single test inbox. Good for confirming the HVAC niche wiring works
// before pointing it at real leads.
// ---------------------------------------------------------------------------

const TEST_EMAIL = 'hamzajayzuberi@gmail.com';

const niche = getNiche('hvac');

const testBusiness = {
  placeId: `TEST_HVAC_${Date.now()}`,
  name: 'Lakeshore Heating & Cooling',
  address: '2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4',
  phone: '(905) 555-0142',
  email: TEST_EMAIL,
  website: 'https://lakeshorehvac.example.ca',
  category: 'HVAC Contractor',
  subcategories: ['HVAC Contractor', 'Heating Contractor', 'Air Conditioning'],
  rating: 4.8,
  reviewCount: 186,
  reviews: [
    {
      author: 'Jennifer Park',
      rating: 5,
      text: 'Our old AC died during the July heatwave. Lakeshore had a new unit installed and running the next morning — clean work, honest pricing, and they explained every option. My go-to now.',
    },
    {
      author: 'Raj Patel',
      rating: 5,
      text: 'Annual maintenance turned up a cracked heat exchanger. They showed me the photos, walked me through the safety risk, and gave me a fair quote on a replacement furnace. No pressure, just straight answers.',
    },
    {
      author: 'Megan Lawrence',
      rating: 5,
      text: 'Professional from start to finish. Quiet new heat pump, HRV tuned, house is comfortable year-round and the hydro bill actually went down.',
    },
  ],
  description: 'Family-owned HVAC contractor serving Burlington and the west GTA.',
  hours: {},
  googleMapsUrl: 'https://maps.google.com/?cid=0',
  photoRefs: [],
  slug: 'lakeshore-heating-cooling-test',
};

(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  logger.info(`=== HVAC EMAIL TEST — single business → ${TEST_EMAIL} ===\n`);

  // City used by the email template's {{city}} placeholder + helper footers
  config.target.city = 'Burlington';

  const businesses = [testBusiness];

  // Stage 1: Generate landing page
  logger.info('=== STAGE 1: GENERATE LANDING PAGE ===');
  await generate(businesses, niche);

  // Stage 2: Deploy to Cloudflare Pages (hvac-pages)
  logger.info('\n=== STAGE 2: DEPLOY TO CLOUDFLARE ===');
  const deployDir = path.resolve('data/deploy-stage');
  if (fs.existsSync(deployDir)) {
    fs.rmSync(deployDir, { recursive: true });
  }
  await deploy(businesses, {
    projectName: niche.cloudflareProjectName,
    assetsDir: niche.assetsDir,
  });

  // Stage 3: Send the test email
  logger.info('\n=== STAGE 3: SEND TEST EMAIL ===');
  const emailResults = await sendEmails(businesses, {
    template: niche.emailTemplatePath,
    subject: niche.emailSubject,
    nicheName: niche.name,
  });

  // Final report
  logger.info(`\n${'='.repeat(60)}`);
  logger.info('TEST COMPLETE');
  logger.info('='.repeat(60));
  logger.info(`Business:      ${testBusiness.name}`);
  logger.info(`To:            ${TEST_EMAIL}`);
  logger.info(`Landing page:  ${testBusiness.landingPageUrl || '(deploy failed)'}`);
  logger.info(`Email status:  ${emailResults[0]?.status}`);
  if (emailResults[0]?.error) {
    logger.error(`Error:         ${emailResults[0].error}`);
  }
})();
