// ---------------------------------------------------------------------------
// Restaurants niche — the contract between the core pipeline and this vertical.
//
// Everything the pipeline needs to target restaurants (as opposed to chiropractors,
// med spas, dentists, etc.) is declared here. To add a new niche, copy this file
// into src/niches/<niche>/index.js and fill in the same shape. See
// docs/ADDING_A_NICHE.md for the full walkthrough.
// ---------------------------------------------------------------------------

import path from 'path';
import { fileURLToPath } from 'url';
import { isFastFood } from './classifier.js';
import generateLandingPageFastFood from './templates/fastfood.js';
import generateLandingPageSitdown from './templates/sitdown.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const restaurantsNiche = {
  // Internal name used on the CLI (e.g. `node run-website-city.js "Burlington" restaurants`).
  name: 'restaurants',

  // Search term used in the Google Places query. The scraper builds queries like
  // `${searchCategory} in ${city}` and `${searchCategory} in ${city} ${neighborhood}`.
  searchCategory: 'restaurants',

  // Cloudflare Pages project name — one project per niche, so preview URLs are
  // namespaced (e.g. `restaurant-pages.pages.dev`, `chiropractor-pages.pages.dev`).
  // Keep this in sync with any existing deployed pages so we don't orphan old URLs.
  cloudflareProjectName: 'restaurant-pages',

  // Absolute path to the cold-email HTML template. Rendered with {{businessName}},
  // {{category}}, {{city}}, {{landingPageUrl}}, {{businessSlug}}, {{unsubscribeUrl}}.
  emailTemplatePath: path.join(__dirname, 'email.html'),

  // Subject line template — same {{...}} placeholders as emailTemplatePath.
  emailSubject: 'I built a website for {{businessName}} — check it out',

  // Given a scraped business object, return the HTML string for its landing page.
  // The `config` argument is the top-level app config (brand, google API key, etc.).
  // Restaurants route between two templates; simpler niches can just return one.
  generateLandingPage(business, config) {
    const useFastFood = isFastFood(business);
    const templateFn = useFastFood ? generateLandingPageFastFood : generateLandingPageSitdown;
    const templateName = useFastFood ? 'fast-food' : 'sit-down';
    return { html: templateFn(business, config), templateName };
  },
};

export default restaurantsNiche;
