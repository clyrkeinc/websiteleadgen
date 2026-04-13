import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';
import { appendToTracker } from './utils/tracker.js';
import scrape from './scraper.js';
import generate from './generator.js';
import deploy from './deployer.js';
import sendEmails from './emailer.js';

async function run() {
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });

  const report = {
    date: today,
    target: `${config.target.category} in ${config.target.city}`,
    businesses_found: 0,
    emails_found: 0,
    pages_generated: 0,
    pages_deployed: 0,
    emails_sent: 0,
    errors: [],
  };

  try {
    // Stage 1: Scrape
    logger.info('=== STAGE 1: SCRAPE ===');
    const businesses = await scrape();
    report.businesses_found = businesses.length;
    report.emails_found = businesses.length;

    if (businesses.length === 0) {
      logger.info('No new businesses found. Pipeline complete.');
      fs.writeFileSync(path.join(runDir, 'report.json'), JSON.stringify(report, null, 2));
      return report;
    }

    // Stage 2: Generate landing pages
    logger.info('=== STAGE 2: GENERATE ===');
    await generate(businesses);
    report.pages_generated = businesses.length;

    // Stage 3: Deploy to Cloudflare Pages
    logger.info('=== STAGE 3: DEPLOY ===');
    await deploy(businesses);
    report.pages_deployed = businesses.filter(b => b.landingPageUrl).length;

    // Stage 4: Send emails
    logger.info('=== STAGE 4: EMAIL ===');
    const emailResults = await sendEmails(businesses);
    report.emails_sent = emailResults.filter(r => r.status === 'sent').length;

    // Stage 5: Update tracker
    logger.info('=== STAGE 5: REPORT ===');
    await appendToTracker(businesses, emailResults);

  } catch (err) {
    logger.error(`Pipeline error: ${err.message}`);
    report.errors.push({ stage: 'pipeline', error: err.message });
  }

  // Write daily report
  fs.writeFileSync(path.join(runDir, 'report.json'), JSON.stringify(report, null, 2));

  logger.info('=== PIPELINE COMPLETE ===');
  logger.info(`Found: ${report.businesses_found} | Pages: ${report.pages_generated} | Deployed: ${report.pages_deployed} | Emails: ${report.emails_sent}`);

  return report;
}

run().catch(err => {
  logger.error(`Fatal: ${err.message}`);
  process.exit(1);
});

export default run;
