// ---------------------------------------------------------------------------
// HVAC niche — landing page generator + cold-email template for residential
// HVAC contractors. Reads `hero.html` as the design base and injects real
// business data (name, phone, address, reviews, hours) scraped from Google
// Places + the business's own website.
//
// Shared assets (hero images, fireplace video, etc.) live in ./assets/ and are
// copied to the Cloudflare Pages project root by the deployer — so every
// generated page references them via absolute `/assets/` paths.
// ---------------------------------------------------------------------------

import path from 'path';
import { fileURLToPath } from 'url';
import generateHvacLanding from './templates/default.js';
import { isHvacRelevant } from '../../core/utils/relevance.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const hvacNiche = {
  name: 'hvac',

  // Niche-level relevance filter — drops Places API noise (auto AC repair,
  // roofing, siding, computer repair, generic construction, manufacturers,
  // etc.) before businesses enter the cold-call pipeline. City scripts call
  // this on the normalized cold-call list before generate/deploy.
  isRelevant: isHvacRelevant,

  // Google Places search query — `${searchCategory} in ${city}` etc.
  // "hvac contractor" is the Places-recognized category that covers residential
  // heating + cooling + air-quality installers.
  searchCategory: 'hvac contractor',

  // Cloudflare Pages project — one per niche, so preview URLs are namespaced.
  cloudflareProjectName: 'hvac-pages',

  // Shared assets (photos, video loop, landscape thumbs) — deployer copies
  // this folder to the deploy-stage ROOT so pages reference `/assets/…`
  // instead of `/<slug>/assets/…`. See src/core/deployer.js.
  assetsDir: path.join(__dirname, 'assets'),

  // Cold-email template (plain HTML with {{placeholders}}).
  emailTemplatePath: path.join(__dirname, 'email.html'),
  emailSubject: 'free website for {{businessName}}',

  // Landing-page generator. Returns { html, templateName }.
  // Async because the map section geocodes the business address via
  // Nominatim when building the MapLibre block.
  async generateLandingPage(business, config) {
    return {
      html: await generateHvacLanding(business, config),
      templateName: 'default',
    };
  },
};

export default hvacNiche;
