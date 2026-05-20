// ---------------------------------------------------------------------------
// Niche registry — maps CLI name → niche module.
//
// Adding a new vertical:
//   1. Create src/niches/<niche>/ (copy src/niches/restaurants/ as a starting point)
//   2. Import its index.js here
//   3. Register it in the NICHES object below
//
// See docs/ADDING_A_NICHE.md for the full walkthrough.
// ---------------------------------------------------------------------------

import restaurants from './restaurants/index.js';
import hvac from './hvac/index.js';

const NICHES = {
  restaurants,
  hvac,
  // chiropractors: (await import('./chiropractors/index.js')).default,
  // medSpas:       (await import('./med-spas/index.js')).default,
  // dentists:      (await import('./dentists/index.js')).default,
};

export function getNiche(name) {
  const niche = NICHES[name];
  if (!niche) {
    throw new Error(
      `Unknown niche: "${name}". Available: ${Object.keys(NICHES).join(', ')}`
    );
  }
  return niche;
}

export function listNiches() {
  return Object.keys(NICHES);
}

export default NICHES;
