import fs from 'fs';
import path from 'path';
import generateLandingPageFastFood from './templates/landing-page-fastfood.js';
import generateLandingPageSitdown from './templates/landing-page-sitdown.js';
import config from '../config.js';
import logger from './utils/logger.js';

const FAST_FOOD_TYPES = new Set([
  'fast_food_restaurant', 'meal_takeaway', 'meal_delivery',
  'hamburger_restaurant', 'sandwich_shop', 'pizza_delivery',
  'fried_chicken_restaurant', 'hot_dog_restaurant',
  'food_court', 'quick_bite',
]);

const FAST_FOOD_KEYWORDS = /fast food|burger|fried chicken|wings|pizza delivery|takeout|takeaway|quick serve|drive.?through|food truck|shawarma|falafel|poutine|hot dog|sandwich shop|sub shop|wrap|kebab|döner/i;

function isFastFood(business) {
  // Check Google types
  const types = (business.subcategories || []).map(t => t.toLowerCase().replace(/\s+/g, '_'));
  for (const t of types) {
    if (FAST_FOOD_TYPES.has(t)) return true;
  }
  // Check category name
  if (FAST_FOOD_KEYWORDS.test(business.category)) return true;
  // Check subcategories as strings
  for (const sub of (business.subcategories || [])) {
    if (FAST_FOOD_KEYWORDS.test(sub)) return true;
  }
  return false;
}

async function generate(businesses) {
  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);

  logger.info(`Generating ${businesses.length} landing pages...`);

  for (const biz of businesses) {
    try {
      const bizDir = path.join(pagesDir, biz.slug);
      fs.mkdirSync(bizDir, { recursive: true });

      const useFastFood = isFastFood(biz);
      const templateFn = useFastFood ? generateLandingPageFastFood : generateLandingPageSitdown;
      const templateName = useFastFood ? 'fast-food' : 'sit-down';

      const html = templateFn(biz, config);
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
