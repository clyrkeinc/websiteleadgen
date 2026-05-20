// ---------------------------------------------------------------------------
// Landing page generator — niche-agnostic wrapper.
//
// Writes one index.html per business into data/runs/<date>/pages/<slug>/.
// The actual HTML is produced by the active niche's generateLandingPage() —
// this file only handles the filesystem + logging side.
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import config from '../../config.js';
import logger from './utils/logger.js';

async function generate(businesses, niche) {
  if (!niche || typeof niche.generateLandingPage !== 'function') {
    throw new Error('generate() requires a niche with a generateLandingPage(business, config) method');
  }

  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);

  logger.info(`Generating ${businesses.length} landing pages (niche: ${niche.name})...`);

  for (const biz of businesses) {
    try {
      const bizDir = path.join(pagesDir, biz.slug);
      fs.mkdirSync(bizDir, { recursive: true });

      // Niches may be sync or async (HVAC does a Mapbox geocoding call),
      // so always await. Await on a non-promise is a no-op.
      const result = await niche.generateLandingPage(biz, config);
      // Niches may return either a plain HTML string, or { html, templateName }.
      const html = typeof result === 'string' ? result : result.html;
      const templateName = typeof result === 'string' ? niche.name : (result.templateName || niche.name);

      fs.writeFileSync(path.join(bizDir, 'index.html'), html);
      logger.info(`Generated page (${templateName}): ${biz.slug}/index.html`);
    } catch (err) {
      logger.error(`Failed to generate page for ${biz.name}: ${err.message}`);
    }
  }

  logger.info(`Page generation complete. ${businesses.length} pages in data/runs/${today}/pages/`);
  return businesses;
}

export default generate;
