// ---------------------------------------------------------------------------
// Landing Page Generator
// Reads scraped business data and produces standalone HTML files.
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import generateLandingPage from './templates/landing-page.js';
import config from '../config.js';
import logger from './utils/logger.js';

/**
 * Generate landing pages for an array of business objects.
 * Each business gets its own directory under data/runs/<today>/pages/<slug>/index.html
 *
 * @param {Array} businesses — normalised business objects from the scraper
 * @returns {Array} the same businesses array (for pipeline chaining)
 */
async function generate(businesses) {
  if (!businesses || businesses.length === 0) {
    logger.warn('generator: No businesses to generate pages for.');
    return [];
  }

  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);

  logger.info(`Generating ${businesses.length} landing pages...`);

  let successCount = 0;

  for (const biz of businesses) {
    try {
      const slug = biz.slug || 'unknown';
      const bizDir = path.join(pagesDir, slug);
      fs.mkdirSync(bizDir, { recursive: true });

      const html = generateLandingPage(biz, config);
      const outPath = path.join(bizDir, 'index.html');
      fs.writeFileSync(outPath, html, 'utf-8');

      successCount++;
      logger.info(`Generated page: ${slug}/index.html`);
    } catch (err) {
      logger.error(`Failed to generate page for "${biz.name || biz.slug}": ${err.message}`);
    }
  }

  logger.info(
    `Page generation complete. ${successCount}/${businesses.length} pages written to data/runs/${today}/pages/`,
  );

  return businesses;
}

export default generate;
