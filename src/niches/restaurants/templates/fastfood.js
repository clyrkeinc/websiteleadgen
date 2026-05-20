// ---------------------------------------------------------------------------
// Restaurants niche — Fast Food Landing Page Template
// Marquee-scroll design: bold typography, ticker strips, rounded cards.
// Generates a complete, standalone HTML page for quick-service restaurants.
// Entry point: `generateLandingPageFastFood(business, config)` → HTML string.
// ---------------------------------------------------------------------------

// -- Bold, vibrant colour palettes for fast food ----------------------------

function getPaletteFastFood(category) {
  const cat = (category || '').toLowerCase();

  if (/burger|smash|fast food|quick service/.test(cat)) {
    return {
      primary: '#E63946',       // bright red
      secondary: '#FFB703',     // bold yellow
      accent: '#FB8500',        // warm orange
      bg: '#FFF8F0',            // warm cream
      bgAlt: '#FFF1E0',         // slightly deeper cream
      dark: '#1D1D1D',          // near-black for text
      text: '#1D1D1D',
      textMuted: '#555555',
      white: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: '#FFD166',
      marqueeBg: '#E63946',
      marqueeText: '#FFFFFF',
      heroBg: '#0057B8',        // bright blue overlay (Pretty Patty vibe)
      heroOverlay: 'rgba(0, 50, 140, 0.55)',
      statBg: '#FFB703',
      statText: '#1D1D1D',
      ctaBg: '#E63946',
      ctaText: '#FFFFFF',
      footerBg: '#1D1D1D',
      footerText: '#F0F0F0',
    };
  }
  if (/pizza/.test(cat)) {
    return {
      primary: '#E85D04',       // vibrant orange
      secondary: '#DC2F02',     // red
      accent: '#FFBA08',        // golden
      bg: '#FFFAF5',
      bgAlt: '#FFF3E6',
      dark: '#1D1D1D',
      text: '#1D1D1D',
      textMuted: '#555555',
      white: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: '#FFD166',
      marqueeBg: '#DC2F02',
      marqueeText: '#FFFFFF',
      heroBg: '#E85D04',
      heroOverlay: 'rgba(140, 40, 0, 0.55)',
      statBg: '#FFBA08',
      statText: '#1D1D1D',
      ctaBg: '#DC2F02',
      ctaText: '#FFFFFF',
      footerBg: '#1D1D1D',
      footerText: '#F0F0F0',
    };
  }
  if (/chicken|wing|poultry/.test(cat)) {
    return {
      primary: '#F4A100',       // golden yellow
      secondary: '#D62828',     // bold red
      accent: '#FF6B00',        // orange
      bg: '#FFFCF5',
      bgAlt: '#FFF5E1',
      dark: '#1A1A1A',
      text: '#1A1A1A',
      textMuted: '#555555',
      white: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: '#F4A100',
      marqueeBg: '#D62828',
      marqueeText: '#FFFFFF',
      heroBg: '#F4A100',
      heroOverlay: 'rgba(80, 40, 0, 0.50)',
      statBg: '#F4A100',
      statText: '#1A1A1A',
      ctaBg: '#D62828',
      ctaText: '#FFFFFF',
      footerBg: '#1A1A1A',
      footerText: '#F0F0F0',
    };
  }
  if (/taco|mexican|burrito/.test(cat)) {
    return {
      primary: '#2D6A4F',       // bright green
      secondary: '#E85D04',     // orange
      accent: '#FFB703',        // yellow
      bg: '#FFFAF2',
      bgAlt: '#FFF2E0',
      dark: '#1D1D1D',
      text: '#1D1D1D',
      textMuted: '#555555',
      white: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: '#2D6A4F',
      marqueeBg: '#2D6A4F',
      marqueeText: '#FFFFFF',
      heroBg: '#2D6A4F',
      heroOverlay: 'rgba(20, 60, 35, 0.55)',
      statBg: '#E85D04',
      statText: '#FFFFFF',
      ctaBg: '#E85D04',
      ctaText: '#FFFFFF',
      footerBg: '#1D1D1D',
      footerText: '#F0F0F0',
    };
  }
  if (/asian|chinese|japanese|korean|thai|vietnamese|sushi|ramen|noodle/.test(cat)) {
    return {
      primary: '#C1121F',       // bright red
      secondary: '#D4A017',     // gold
      accent: '#FFD700',        // yellow gold
      bg: '#FFF9F0',
      bgAlt: '#FFF2E6',
      dark: '#1A1A1A',
      text: '#1A1A1A',
      textMuted: '#555555',
      white: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: '#D4A017',
      marqueeBg: '#C1121F',
      marqueeText: '#FFD700',
      heroBg: '#C1121F',
      heroOverlay: 'rgba(80, 8, 12, 0.55)',
      statBg: '#D4A017',
      statText: '#1A1A1A',
      ctaBg: '#C1121F',
      ctaText: '#FFFFFF',
      footerBg: '#1A1A1A',
      footerText: '#F0F0F0',
    };
  }

  // Default — Pretty Patty vibe: bright blue + coral + cream
  return {
    primary: '#0057B8',         // bright blue
    secondary: '#FF6B6B',       // coral / salmon
    accent: '#FFD166',          // warm yellow
    bg: '#FFF8F0',
    bgAlt: '#FFF1E0',
    dark: '#1D1D1D',
    text: '#1D1D1D',
    textMuted: '#555555',
    white: '#FFFFFF',
    cardBg: '#FFFFFF',
    cardBorder: '#FFD166',
    marqueeBg: '#0057B8',
    marqueeText: '#FFFFFF',
    heroBg: '#0057B8',
    heroOverlay: 'rgba(0, 50, 140, 0.55)',
    statBg: '#FFD166',
    statText: '#1D1D1D',
    ctaBg: '#FF6B6B',
    ctaText: '#FFFFFF',
    footerBg: '#1D1D1D',
    footerText: '#F0F0F0',
  };
}

// -- Ethnic design overlays (fast food) --------------------------------------
// Returns additional CSS for culturally-specific design elements.
// Applied via ${ethnic.css} inside the template <style> block.

function getEthnicDesignFast(category, p) {
  const cat = (category || '').toLowerCase();
  const primaryEnc = (p.primary || '#E63946').replace(/#/g, '%23');
  const secondaryEnc = (p.secondary || '#FFB703').replace(/#/g, '%23');

  // -- SOUTH ASIAN (Shawarma wraps, tandoori, biryani fast casual, etc.) ----
  if (/indian|pakistani|sri.?lank|bangladeshi|south.?asian|curry|biryani|tandoor|dosa|masala|thali|naan|chapati|paneer/.test(cat)) {
    return { css: `
      /* -- South Asian Design Accents -- */

      /* Ornamental border on menu cards */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 3px;
        background: repeating-linear-gradient(
          90deg,
          var(--primary) 0px, var(--primary) 6px,
          transparent 6px, transparent 10px,
          var(--accent) 10px, var(--accent) 12px,
          transparent 12px, transparent 16px
        );
      }

      /* Mandala-dot texture on feature cards */
      .feature-card {
        position: relative;
      }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.04;
        background-image: radial-gradient(circle, var(--primary) 1px, transparent 1px);
        background-size: 20px 20px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Diamond accent in section headers */
      .section-header h2::after {
        content: '';
        display: block;
        width: 8px;
        height: 8px;
        border: 1.5px solid var(--primary);
        transform: rotate(45deg);
        margin: 12px auto 0;
      }

      /* Spiced-up gallery items */
      .photo-grid-item { border: 2px solid ${p.primary}15; }
    ` };
  }

  // -- MIDDLE EASTERN (Shawarma, falafel, kebab shops, etc.) ----------------
  if (/middle.?east|lebanese|turkish|persian|arabic|halal|kebab|shawarma|falafel|hummus|afghan|moroccan|egyptian|syrian|d\u00f6ner|doner/.test(cat)) {
    return { css: `
      /* -- Middle Eastern Design Accents -- */

      /* Geometric corner accents on menu cards */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before,
      .menu-card::after {
        content: '';
        position: absolute;
        width: 20px;
        height: 20px;
      }
      .menu-card::before {
        top: 6px; right: 6px;
        border-top: 2px solid var(--primary);
        border-right: 2px solid var(--primary);
        opacity: 0.25;
      }
      .menu-card::after {
        bottom: 6px; left: 6px;
        border-bottom: 2px solid var(--primary);
        border-left: 2px solid var(--primary);
        opacity: 0.25;
      }

      /* Tessellation texture on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.03;
        background-image:
          linear-gradient(45deg, var(--primary) 25%, transparent 25%),
          linear-gradient(-45deg, var(--primary) 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, var(--primary) 75%),
          linear-gradient(-45deg, transparent 75%, var(--primary) 75%);
        background-size: 20px 20px;
        background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Diamond section divider */
      .section-header h2::after {
        content: '';
        display: block;
        width: 10px;
        height: 10px;
        border: 1.5px solid var(--primary);
        transform: rotate(45deg);
        margin: 12px auto 0;
      }

      /* Pointed arch hero bottom */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 6px;
        z-index: 5;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='6' viewBox='0 0 24 6'%3E%3Cpath d='M0 6 L12 0 L24 6' fill='none' stroke='${primaryEnc}' stroke-width='1'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
        background-size: 24px 6px;
      }
    ` };
  }

  // -- SOUTHEAST ASIAN (Pad Thai, pho, banh mi, etc.) -----------------------
  if (/thai|vietnamese|cambodian|laotian|burmese|malaysian|indonesian|filipino|southeast.?asian|pad.?thai|pho|banh.?mi|laksa/.test(cat)) {
    return { css: `
      /* -- Southeast Asian Design Accents -- */

      /* Temple-corner accents on menu cards */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; right: 0;
        border-top: 20px solid var(--primary);
        border-left: 20px solid transparent;
        opacity: 0.15;
      }

      /* Lotus-dot pattern on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.03;
        background-image: radial-gradient(ellipse 5px 7px at center, var(--primary) 0px, transparent 7px);
        background-size: 28px 28px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Lotus-leaf section marker */
      .section-header h2::after {
        content: '';
        display: block;
        width: 10px;
        height: 10px;
        border-radius: 0 50% 50% 50%;
        transform: rotate(45deg);
        border: 1.5px solid var(--primary);
        margin: 12px auto 0;
      }

      /* Smooth gradient hero bottom */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 3px;
        z-index: 5;
        background: linear-gradient(90deg, transparent, var(--primary), transparent);
      }
    ` };
  }

  // -- EAST ASIAN (Chinese takeout, sushi, ramen, Korean, etc.) -------------
  if (/chinese|japanese|korean|sushi|ramen|dim.?sum|omakase|bao|dumpling|wok|szechuan|cantonese|udon|soba|bibimbap|bulgogi|noodle/.test(cat)) {
    return { css: `
      /* -- East Asian Design Accents -- */

      /* Clean L-bracket corners on menu cards */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0;
        width: 16px; height: 16px;
        border-top: 2px solid var(--primary);
        border-left: 2px solid var(--primary);
        opacity: 0.3;
      }
      .menu-card::after {
        content: '';
        position: absolute;
        bottom: 0; right: 0;
        width: 16px; height: 16px;
        border-bottom: 2px solid var(--primary);
        border-right: 2px solid var(--primary);
        opacity: 0.3;
      }

      /* Wave (seigaiha) pattern on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.025;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20' viewBox='0 0 40 20'%3E%3Cpath d='M0 20 C10 20 10 0 20 0 C30 0 30 20 40 20' fill='none' stroke='${primaryEnc}' stroke-width='1'/%3E%3C/svg%3E");
        background-size: 40px 20px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Minimal dot section divider */
      .section-header h2::after {
        content: '';
        display: block;
        width: 5px;
        height: 5px;
        background: var(--primary);
        border-radius: 50%;
        margin: 12px auto 0;
      }

      /* Subtle hero bottom line */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 2px;
        z-index: 5;
        background: linear-gradient(90deg, transparent, var(--primary), transparent);
      }
    ` };
  }

  // -- CARIBBEAN (Jerk chicken, roti shops, patties, etc.) ------------------
  if (/caribbean|jamaican|trinidadian|haitian|cuban|island|jerk|roti|patty|plantain|barbadian|guyanese/.test(cat)) {
    return { css: `
      /* -- Caribbean Design Accents -- */

      /* Bold striped card top borders */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 4px;
        background: repeating-linear-gradient(
          90deg,
          var(--primary) 0px, var(--primary) 12px,
          var(--accent) 12px, var(--accent) 24px,
          var(--secondary) 24px, var(--secondary) 36px
        );
      }

      /* Tropical diagonal pattern on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image:
          linear-gradient(60deg, var(--primary) 25%, transparent 25.5%),
          linear-gradient(-60deg, var(--primary) 25%, transparent 25.5%);
        background-size: 28px 48px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Bold hero bottom stripe */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 4px;
        z-index: 5;
        background: repeating-linear-gradient(
          90deg,
          var(--primary) 0px, var(--primary) 12px,
          var(--accent) 12px, var(--accent) 24px,
          var(--secondary) 24px, var(--secondary) 36px
        );
      }
    ` };
  }

  // -- AFRICAN (Ethiopian, Somali, West African, etc.) ----------------------
  if (/ethiopian|eritrean|nigerian|ghanaian|african|west.?african|somali|senegalese|injera|jollof|east.?african/.test(cat)) {
    return { css: `
      /* -- African Design Accents -- */

      /* Kente-inspired card top border */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 4px;
        background: repeating-linear-gradient(
          90deg,
          var(--primary) 0px, var(--primary) 4px,
          transparent 4px, transparent 6px,
          var(--accent) 6px, var(--accent) 10px,
          transparent 10px, transparent 12px
        );
      }

      /* Grid pattern on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.025;
        background-image:
          linear-gradient(var(--primary) 1px, transparent 1px),
          linear-gradient(90deg, var(--primary) 1px, transparent 1px);
        background-size: 18px 18px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Bold striped hero accent */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 4px;
        z-index: 5;
        background: repeating-linear-gradient(
          90deg,
          var(--primary) 0px, var(--primary) 4px,
          transparent 4px, transparent 6px,
          var(--accent) 6px, var(--accent) 10px,
          transparent 10px, transparent 12px
        );
      }
    ` };
  }

  // -- MEXICAN / LATIN ------------------------------------------------------
  if (/taco|mexican|burrito|quesadilla|enchilada|latin|colombian|peruvian|brazilian|salvadoran|pupusa/.test(cat)) {
    return { css: `
      /* -- Latin Design Accents -- */

      /* Papel picado-inspired scalloped card tops */
      .menu-card {
        position: relative;
        overflow: hidden;
      }
      .menu-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 6px;
        z-index: 1;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='6' viewBox='0 0 24 6'%3E%3Cpath d='M0 0h24v3c-4 0-4 3-8 3S8 3 4 3 0 3 0 3z' fill='${primaryEnc}' opacity='0.2'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
        background-size: 24px 6px;
      }

      /* Geometric texture on feature cards */
      .feature-card { position: relative; }
      .feature-card::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.025;
        background-image:
          linear-gradient(45deg, var(--primary) 10%, transparent 10%),
          linear-gradient(-45deg, var(--primary) 10%, transparent 10%);
        background-size: 16px 16px;
        pointer-events: none;
        z-index: 0;
        border-radius: 20px;
      }

      /* Bold hero bottom */
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 4px;
        z-index: 5;
        background: linear-gradient(90deg, var(--primary), var(--secondary), var(--accent), var(--primary));
      }
    ` };
  }

  // No ethnic overlay -- return empty CSS
  return { css: '' };
}

// -- Content helpers --------------------------------------------------------

function buildTagline(business) {
  const city = extractCity(business.address);
  const cat = (business.category || '').toLowerCase();

  if (/burger|smash/.test(cat)) return `The Best Burgers in ${city}. Period.`;
  if (/pizza/.test(cat)) return `Fresh Slices, Good Times in ${city}`;
  if (/chicken|wing/.test(cat)) return `Crispy, Juicy, Legendary in ${city}`;
  if (/taco|mexican|burrito/.test(cat)) return `Bold Flavours, Big Vibes in ${city}`;
  if (/asian|chinese|japanese|korean|thai|vietnamese|sushi|ramen|noodle/.test(cat)) return `Fast, Fresh & Flavour-Packed in ${city}`;
  if (/fast food|quick service/.test(cat)) return `Fresh, Flavourful & Always Fire in ${city}`;
  return `Your Neighbourhood Spot in ${city}`;
}

function extractCity(address) {
  if (!address) return '';
  const parts = address.split(',').map(p => p.trim());
  if (parts.length >= 3) {
    const candidate = parts[parts.length - 2].replace(/\s+[A-Z]{2}\s*$/, '').replace(/\s+[A-Z]\d[A-Z]\s*\d[A-Z]\d\s*$/, '').trim();
    if (candidate) return candidate;
  }
  if (parts.length >= 2) return parts[1].trim();
  return parts[0];
}

function buildAboutText(business) {
  const name = business.name;
  const positiveReviews = (business.reviews || []).filter(r => r.rating >= 4 && r.text && r.text.length > 20);

  const praises = [];
  for (const r of positiveReviews.slice(0, 5)) {
    const text = r.text.toLowerCase();
    if (/fresh|quality|real|ingredient/.test(text)) praises.push('fresh, quality ingredients');
    if (/friendly|chill|vibes|atmosphere|fun/.test(text)) praises.push('an awesome vibe');
    if (/fast|quick|efficient/.test(text)) praises.push('lightning-fast service');
    if (/delicious|amazing|fire|incredible|best|insane/.test(text)) praises.push('food that hits different');
    if (/family|kids|comfortable/.test(text)) praises.push('a family-friendly spot');
    if (/value|affordable|price|worth|portion|generous/.test(text)) praises.push('unbeatable value');
    if (/crispy|juicy|seasoned|flavour|flavor/.test(text)) praises.push('next-level flavour');
    if (/clean|spotless/.test(text)) praises.push('a clean, fresh space');
  }

  const unique = [...new Set(praises)];
  let text = '';
  if (business.description) {
    text += business.description + ' ';
  }

  if (unique.length >= 2) {
    text += `People keep coming back to ${name} for ${unique.slice(0, 3).join(', ')}. `;
  } else if (unique.length === 1) {
    text += `Known for ${unique[0]}, ${name} has earned a loyal following. `;
  }

  if (business.rating >= 4.5 && business.reviewCount > 50) {
    text += `With ${business.rating} stars from ${business.reviewCount} reviews, it speaks for itself.`;
  } else if (business.rating >= 4.0 && business.reviewCount > 20) {
    text += `Rated ${business.rating} stars by ${business.reviewCount} happy customers.`;
  } else if (business.reviewCount > 0) {
    text += `Proudly serving the community with ${business.reviewCount} satisfied customers and counting.`;
  }

  if (!text.trim()) {
    text = `${name} is the kind of spot that turns first-timers into regulars. Come through and see what the buzz is about.`;
  }

  return text.trim();
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function truncate(str, len) {
  if (!str) return '';
  if (str.length <= len) return str;
  return str.slice(0, len).replace(/\s+\S*$/, '') + '...';
}

// -- "Why We're Different" cards from reviews --------------------------------

function buildWhyDifferentCards(business, pal) {
  const reviews = (business.reviews || []).filter(r => r.text && r.text.length > 10);
  const allText = reviews.map(r => r.text.toLowerCase()).join(' ');

  const possible = [
    { pattern: /fresh|quality|real|ingredient/,         emoji: '&#127807;', title: 'Real Ingredients',       desc: 'No shortcuts. Fresh, quality ingredients in every order.' },
    { pattern: /fast|quick|efficient|minute/,           emoji: '&#9201;',   title: 'Lightning Fast',         desc: 'In and out. Your food is ready before you know it.' },
    { pattern: /crispy|juicy|flavour|flavor|seasoned/,  emoji: '&#128293;', title: 'Packed with Flavour',    desc: 'Every bite is seasoned to perfection and full of flavour.' },
    { pattern: /friendly|chill|vibe|atmosphere|fun/,    emoji: '&#128578;', title: 'Good Vibes Only',        desc: 'Great music, friendly crew, and a spot you want to hang at.' },
    { pattern: /family|kids|group/,                     emoji: '&#128106;', title: 'Crew-Friendly',          desc: 'Bring the whole squad. Everyone finds something they love.' },
    { pattern: /value|affordable|price|portion|generous/,emoji: '&#127991;',title: 'Unbeatable Value',       desc: 'Big portions, small prices. Your wallet will thank you.' },
    { pattern: /clean|spotless|hygienic/,               emoji: '&#10024;',  title: 'Squeaky Clean',          desc: 'A spotless space because you deserve nothing less.' },
    { pattern: /consistent|always|every time/,          emoji: '&#9989;',   title: 'Always Consistent',      desc: 'Same fire quality, every single visit. Count on it.' },
  ];

  const matched = possible.filter(p => p.pattern.test(allText));

  const defaults = [
    { emoji: '&#128293;', title: 'Flavour First',      desc: 'Every recipe is crafted for maximum flavour impact.' },
    { emoji: '&#9201;',   title: 'Fast & Fresh',        desc: 'Quick service, never at the expense of quality.' },
    { emoji: '&#128106;', title: 'Community Favourite',  desc: 'A trusted spot the neighbourhood keeps coming back to.' },
  ];

  let cards = matched.length >= 3 ? matched.slice(0, 3) : [...matched];
  let di = 0;
  while (cards.length < 3 && di < defaults.length) {
    if (!cards.find(c => c.title === defaults[di].title)) {
      cards.push(defaults[di]);
    }
    di++;
  }
  cards = cards.slice(0, 3);

  return cards;
}

// -- Star HTML helper --------------------------------------------------------

function buildStarsHtml(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.3;
  const empty = 5 - full - (half ? 1 : 0);
  let html = '';
  for (let i = 0; i < full; i++) html += '&#9733;';
  if (half) html += '&#189;';
  for (let i = 0; i < empty; i++) html += '&#9734;';
  return html;
}

// -- Main generator ----------------------------------------------------------

export default function generateLandingPageFastFood(business, config) {
  const p = getPaletteFastFood(business.category);
  const ethnic = getEthnicDesignFast(business.category, p);
  const apiKey = config.google?.apiKey || '';
  const brandName = config.brand?.name || 'ZB Media Group';
  const brandUrl = config.brand?.website || 'https://zbmediagroup.ca';

  // Photo URLs
  const photoUrl = (ref, width) => `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=${width}&key=${apiKey}`;

  const heroPhotoRef = business.photoRefs?.[0];
  const heroPhotoUrl = heroPhotoRef ? photoUrl(heroPhotoRef, 1600) : '';
  const hasHeroPhoto = !!heroPhotoUrl;

  const aboutPhotoRef = business.photoRefs?.[1] || business.photoRefs?.[0];
  const aboutPhotoUrl = aboutPhotoRef ? photoUrl(aboutPhotoRef, 1200) : '';

  const cateringPhotoRef = business.photoRefs?.[2] || business.photoRefs?.[1] || business.photoRefs?.[0];
  const cateringPhotoUrl = cateringPhotoRef ? photoUrl(cateringPhotoRef, 1200) : '';

  const allPhotoRefs = business.photoRefs || [];
  const galleryPhotos = allPhotoRefs.slice(2).map(ref => photoUrl(ref, 800));
  // Pad to 6 if we have fewer
  while (galleryPhotos.length < 6 && allPhotoRefs.length > 0) {
    galleryPhotos.push(photoUrl(allPhotoRefs[galleryPhotos.length % allPhotoRefs.length], 800));
  }
  const showGallery = allPhotoRefs.length >= 1;

  // Map embed
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address || business.name)}`;

  // Content
  const tagline = buildTagline(business);
  const aboutText = buildAboutText(business);
  const city = extractCity(business.address);

  // Phone
  const phoneHref = business.phone ? `tel:${business.phone.replace(/[^+\d]/g, '')}` : '#';
  const phoneDisplay = business.phone || 'Call Us';

  // Reviews - filter to 4+ stars
  const goodReviews = (business.reviews || [])
    .filter(r => r.text && r.text.length > 15 && r.rating >= 4)
    .slice(0, 4);

  // Menu items
  const hasMenu = business.menuItems && business.menuItems.length > 0;
  const menuItems = hasMenu ? business.menuItems.slice(0, 6) : [];

  // Why cards (fallback when no menu)
  const whyCards = buildWhyDifferentCards(business, p);

  // Hours
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hasHours = business.hours && Object.keys(business.hours).length > 0;

  // Marquee items
  let marqueeItems;
  if (hasMenu) {
    marqueeItems = menuItems.map(m => escapeHtml(m.name));
    // Duplicate to fill strip
    while (marqueeItems.length < 6) {
      marqueeItems = [...marqueeItems, ...marqueeItems];
    }
    marqueeItems = marqueeItems.slice(0, 12);
  } else {
    const base = ['Fresh Daily', 'Made from Scratch', 'Bold Flavours', 'Real Ingredients', 'Come Hungry', 'Leave Happy'];
    marqueeItems = [...base, ...base];
  }

  // Marquee 2 — always tagline phrases
  const marquee2Items = ['Fresh Daily', 'Made from Scratch', 'Bold Flavours', 'Real Ingredients', 'Come Hungry', 'Leave Happy'];
  const marquee2All = [...marquee2Items, ...marquee2Items];

  // Marquee 3 — same as marquee 1
  const marquee3Items = marqueeItems;

  // Build marquee HTML helper
  const buildMarqueeTrack = (items) => items.map(item =>
    `<span class="marquee-item">${item} <span class="marquee-dot"></span></span>`
  ).join('\n            ');

  // Menu emoji helper based on category
  function getMenuEmoji(cat) {
    const c = (cat || '').toLowerCase();
    if (/burger|sandwich/.test(c)) return '&#127828;';
    if (/fries|side|potato/.test(c)) return '&#127839;';
    if (/wrap|burrito|taco/.test(c)) return '&#127790;';
    if (/salad|bowl|grain/.test(c)) return '&#129367;';
    if (/shake|drink|beverage|smoothie/.test(c)) return '&#129371;';
    if (/wing|chicken/.test(c)) return '&#127831;';
    if (/pizza|slice/.test(c)) return '&#127829;';
    if (/dessert|sweet|cake/.test(c)) return '&#127856;';
    if (/coffee|tea|hot/.test(c)) return '&#9749;';
    if (/soup|stew/.test(c)) return '&#127858;';
    if (/rice|noodle/.test(c)) return '&#127834;';
    if (/fish|seafood|sushi/.test(c)) return '&#127843;';
    return '&#127860;';
  }

  // Category label
  const catLabel = (business.category || 'food').toLowerCase().replace(/restaurant/i, '').trim() || 'food';

  // Footer grid columns count
  const footerCols = hasHours ? '2fr 1fr 1fr 1fr' : '2fr 1fr 1fr';

  // -- Build HTML ------------------------------------------------------------

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(business.name)} | ${escapeHtml(tagline)}</title>
  <meta name="description" content="${escapeHtml(truncate(aboutText, 155))}">
  <meta property="og:title" content="${escapeHtml(business.name)} | ${escapeHtml(tagline)}">
  <meta property="og:description" content="${escapeHtml(truncate(aboutText, 155))}">
  <meta property="og:type" content="website">
  ${hasHeroPhoto ? `<meta property="og:image" content="${escapeHtml(heroPhotoUrl)}">` : ''}
  <meta name="robots" content="index, follow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Nunito:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    /* ================================================================
       MARQUEE-SCROLL FAST FOOD TEMPLATE
       ================================================================ */

    *, *::before, *::after {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :root {
      --primary: ${p.primary};
      --primary-dark: ${p.ctaBg};
      --secondary: ${p.secondary};
      --accent: ${p.accent};
      --bg: ${p.bg};
      --bg-alt: ${p.bgAlt};
      --dark: ${p.dark};
      --dark-light: ${p.footerBg};
      --text: ${p.text};
      --text-muted: ${p.textMuted};
      --white: ${p.white};
      --card-bg: ${p.cardBg};
      --card-border: ${p.cardBorder};
      --marquee-bg: ${p.marqueeBg};
      --marquee-text: ${p.marqueeText};
      --cta-bg: ${p.ctaBg};
      --cta-text: ${p.ctaText};
      --footer-bg: ${p.footerBg};
      --footer-text: ${p.footerText};
    }

    html {
      scroll-behavior: smooth;
    }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
      .marquee-track { animation: none !important; }
    }

    body {
      font-family: 'Nunito', sans-serif;
      background: var(--bg);
      color: var(--dark);
      overflow-x: hidden;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    h1, h2, h3, h4 {
      font-family: 'Sora', sans-serif;
    }

    img { max-width: 100%; height: auto; display: block; }
    a { color: inherit; text-decoration: none; }

    /* ================================================================
       1. NAVBAR
       ================================================================ */

    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 1000;
      padding: 16px 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: background 0.4s ease, backdrop-filter 0.4s ease, box-shadow 0.4s ease;
      background: transparent;
    }

    .navbar.scrolled {
      background: ${p.bg}d9;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow: 0 2px 20px ${p.dark}0f;
    }

    .nav-logo {
      font-family: 'Sora', sans-serif;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
      text-decoration: none;
      letter-spacing: -0.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }

    .nav-links {
      display: flex;
      list-style: none;
      gap: 32px;
    }

    .nav-links a {
      text-decoration: none;
      color: var(--dark);
      font-size: 0.9rem;
      font-weight: 700;
      transition: color 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .nav-links a:hover {
      color: var(--primary);
    }

    .hamburger {
      display: none;
      flex-direction: column;
      cursor: pointer;
      gap: 5px;
      z-index: 1001;
      background: none;
      border: none;
      padding: 4px;
    }

    .hamburger span {
      width: 28px;
      height: 3px;
      background: var(--dark);
      transition: all 0.3s ease;
      border-radius: 2px;
      display: block;
    }

    .hamburger.active span:nth-child(1) {
      transform: rotate(45deg) translate(5px, 6px);
    }

    .hamburger.active span:nth-child(2) {
      opacity: 0;
    }

    .hamburger.active span:nth-child(3) {
      transform: rotate(-45deg) translate(5px, -6px);
    }

    .mobile-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      z-index: 999;
    }

    .mobile-overlay.active {
      display: block;
    }

    /* ================================================================
       2. HERO
       ================================================================ */

    .hero {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 120px 24px 80px;
      position: relative;
      background: ${hasHeroPhoto ? `url('${escapeHtml(heroPhotoUrl)}') center/cover no-repeat` : `var(--dark)`};
      color: var(--bg);
      overflow: hidden;
    }

    .hero-overlay {
      position: absolute;
      inset: 0;
      background: ${hasHeroPhoto ? `linear-gradient(to bottom, ${p.heroOverlay} 0%, ${p.dark}8c 40%, ${p.dark}eb 100%)` : `linear-gradient(to bottom, ${p.dark}b3 0%, ${p.dark}8c 40%, ${p.dark}eb 100%)`};
      z-index: 1;
    }

    .hero .hero-badge,
    .hero > h1,
    .hero > .hero-sub,
    .hero > .btn-primary,
    .hero > .hero-rating {
      position: relative;
      z-index: 2;
    }

    .hero::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 100px;
      background: linear-gradient(to top, var(--bg), transparent);
      pointer-events: none;
      z-index: 3;
    }

    .hero-badge {
      display: inline-block;
      border: 2px solid var(--primary);
      color: var(--primary);
      padding: 8px 28px;
      border-radius: 50px;
      font-family: 'Sora', sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 3px;
      margin-bottom: 28px;
    }

    .hero h1 {
      font-size: clamp(3rem, 9vw, 7rem);
      font-weight: 800;
      line-height: 1.0;
      margin-bottom: 24px;
      letter-spacing: -2px;
    }

    .hero h1 .accent {
      color: var(--primary);
    }

    .hero-sub {
      font-size: 1.15rem;
      color: ${p.bg}b3;
      max-width: 480px;
      margin-bottom: 40px;
      line-height: 1.7;
    }

    .hero-rating {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 28px;
      font-size: 0.95rem;
      color: ${p.bg}b3;
    }

    .hero-rating .stars {
      color: var(--primary);
      font-size: 1rem;
      letter-spacing: 2px;
    }

    .btn-primary {
      display: inline-block;
      padding: 16px 48px;
      background: var(--primary);
      color: var(--bg);
      border: none;
      border-radius: 50px;
      font-family: 'Sora', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.3s ease;
    }

    .btn-primary:hover {
      background: var(--primary-dark);
      transform: translateY(-3px);
      box-shadow: 0 8px 30px ${p.primary}4d;
    }

    .btn-dark {
      display: inline-block;
      padding: 16px 48px;
      background: var(--dark);
      color: var(--bg);
      border: none;
      border-radius: 50px;
      font-family: 'Sora', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.3s ease;
    }

    .btn-dark:hover {
      background: var(--dark-light);
      transform: translateY(-3px);
      box-shadow: 0 8px 30px ${p.dark}33;
    }

    /* ================================================================
       3. MARQUEE TICKER
       ================================================================ */

    .marquee-strip {
      overflow: hidden;
      white-space: nowrap;
      background: var(--marquee-bg);
      padding: 18px 0;
      position: relative;
    }

    .marquee-track {
      display: inline-flex;
      animation: marqueeScroll 20s linear infinite;
    }

    .marquee-strip:hover .marquee-track {
      animation-play-state: paused;
    }

    @keyframes marqueeScroll {
      from { transform: translateX(0); }
      to { transform: translateX(-50%); }
    }

    .marquee-item {
      font-family: 'Sora', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      color: var(--marquee-text);
      text-transform: uppercase;
      letter-spacing: 2px;
      padding: 0 24px;
      display: inline-flex;
      align-items: center;
      gap: 24px;
    }

    .marquee-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--marquee-text);
      opacity: 0.6;
      flex-shrink: 0;
    }

    /* ================================================================
       4. SECTIONS
       ================================================================ */

    .section {
      padding: 100px 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .section-alt {
      background: var(--bg-alt);
      padding: 100px 24px;
    }

    .section-alt .section-inner {
      max-width: 1200px;
      margin: 0 auto;
    }

    .section-header {
      text-align: center;
      margin-bottom: 64px;
    }

    .section-header h2 {
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 800;
      margin-bottom: 16px;
      color: var(--dark);
      letter-spacing: -0.5px;
    }

    .section-header h2 .accent {
      color: var(--primary);
    }

    .section-header p {
      color: var(--text-muted);
      font-size: 1.05rem;
      max-width: 520px;
      margin: 0 auto;
    }

    /* ================================================================
       5. MENU CARDS
       ================================================================ */

    .menu-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
    }

    .menu-card {
      background: var(--bg-alt);
      border-radius: 20px;
      padding: 40px 28px;
      text-align: center;
      transition: all 0.4s ease;
      border: 2px solid transparent;
      min-height: 280px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 12px ${p.dark}0a;
    }

    .menu-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 16px 48px ${p.dark}1a;
      border-color: var(--primary);
    }

    .menu-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--bg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      margin-bottom: 20px;
      transition: all 0.4s ease;
      border: 2px solid var(--card-border);
    }

    .menu-card:hover .menu-icon {
      background: var(--primary);
      border-color: var(--primary);
      transform: scale(1.08) rotate(-5deg);
    }

    .menu-card h3 {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 10px;
      color: var(--dark);
    }

    .menu-card p {
      font-size: 0.9rem;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .menu-card .menu-tag {
      display: inline-block;
      margin-top: 12px;
      padding: 4px 14px;
      background: var(--primary);
      color: var(--bg);
      border-radius: 50px;
      font-family: 'Sora', sans-serif;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* ================================================================
       6. ABOUT SECTION
       ================================================================ */

    .about-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: center;
    }

    .about-visual {
      width: 100%;
      height: 420px;
      border-radius: 24px;
      background: ${aboutPhotoUrl ? `url('${escapeHtml(aboutPhotoUrl)}') center/cover no-repeat` : 'var(--dark)'};
      position: relative;
      overflow: hidden;
    }

    .about-content h2 {
      font-size: clamp(2rem, 3.5vw, 2.8rem);
      font-weight: 800;
      margin-bottom: 20px;
      line-height: 1.15;
      letter-spacing: -0.5px;
    }

    .about-content h2 .accent {
      color: var(--primary);
    }

    .about-content p {
      color: var(--text-muted);
      font-size: 1.05rem;
      margin-bottom: 16px;
      line-height: 1.7;
    }

    .about-stats {
      display: flex;
      gap: 40px;
      margin-top: 32px;
    }

    .about-stat-number {
      font-family: 'Sora', sans-serif;
      font-size: 2.4rem;
      font-weight: 800;
      color: var(--primary);
    }

    .about-stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 4px;
      font-weight: 600;
    }

    /* ================================================================
       7. PHOTO GALLERY
       ================================================================ */

    .photo-gallery {
      padding: 80px 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .photo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-top: 48px;
    }

    .photo-grid-item {
      overflow: hidden;
      border-radius: 16px;
    }

    .photo-grid-item img {
      width: 100%;
      height: 260px;
      object-fit: cover;
      display: block;
      transition: transform 0.5s ease;
    }

    .photo-grid-item:hover img {
      transform: scale(1.05);
    }

    .photo-placeholder {
      width: 100%;
      height: 260px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${p.bg}33;
      font-size: 2rem;
    }

    /* ================================================================
       8. REVIEWS
       ================================================================ */

    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
    }

    .review-card {
      background: var(--bg-alt);
      border-radius: 20px;
      padding: 36px 28px;
      border: 2px solid var(--card-border);
      transition: all 0.4s ease;
    }

    .review-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 36px ${p.dark}14;
      border-color: var(--primary);
    }

    .review-stars {
      color: var(--primary);
      font-size: 1rem;
      letter-spacing: 3px;
      margin-bottom: 16px;
    }

    .review-text {
      font-size: 1.05rem;
      line-height: 1.7;
      color: var(--dark);
      font-style: italic;
      margin-bottom: 20px;
    }

    .review-author {
      font-family: 'Sora', sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--text-muted);
    }

    .review-source {
      font-size: 0.7rem;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-top: 4px;
    }

    /* ================================================================
       9. FEATURES / WHY US
       ================================================================ */

    .features-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
    }

    .feature-card {
      background: var(--bg);
      border-radius: 20px;
      padding: 40px 28px;
      text-align: center;
      transition: all 0.4s ease;
      border: 2px solid var(--card-border);
      min-height: 280px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .feature-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 16px 48px ${p.dark}14;
      border-color: var(--primary);
    }

    .feature-emoji {
      font-size: 2.4rem;
      margin-bottom: 20px;
    }

    .feature-card h3 {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 10px;
      color: var(--dark);
    }

    .feature-card p {
      font-size: 0.9rem;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* ================================================================
       10. CATERING
       ================================================================ */

    .catering-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: center;
    }

    .catering-image {
      width: 100%;
      height: 380px;
      border-radius: 24px;
      background: ${cateringPhotoUrl ? `url('${escapeHtml(cateringPhotoUrl)}') center/cover no-repeat` : 'var(--dark)'};
    }

    .catering-content h2 {
      font-size: clamp(2rem, 3.5vw, 2.8rem);
      font-weight: 800;
      margin-bottom: 20px;
      line-height: 1.15;
      letter-spacing: -0.5px;
    }

    .catering-content h2 .accent { color: var(--primary); }

    .catering-content p {
      color: var(--text-muted);
      font-size: 1.05rem;
      margin-bottom: 16px;
      line-height: 1.7;
    }

    .catering-details {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 2px solid var(--card-border);
    }

    .catering-details p { font-size: 0.95rem; margin-bottom: 8px; }
    .catering-details strong { color: var(--dark); font-weight: 700; }

    /* ================================================================
       11. CTA SECTION
       ================================================================ */

    .cta-section {
      background: var(--dark);
      padding: 100px 24px;
      text-align: center;
      color: var(--bg);
      position: relative;
    }

    .cta-section h2 {
      font-size: clamp(2rem, 4vw, 3.2rem);
      font-weight: 800;
      margin-bottom: 20px;
      letter-spacing: -0.5px;
    }

    .cta-section h2 .accent {
      color: var(--primary);
    }

    .cta-section p {
      font-size: 1.1rem;
      max-width: 480px;
      margin: 0 auto 36px;
      opacity: 0.75;
      line-height: 1.7;
    }

    /* ================================================================
       12. FOOTER
       ================================================================ */

    .footer {
      background: var(--footer-bg);
      border-top: 1px solid ${p.bg}14;
      color: var(--footer-text);
      padding: 60px 24px 30px;
    }

    .footer-inner {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: ${footerCols};
      gap: 40px;
      margin-bottom: 40px;
    }

    .footer-brand h3 {
      font-family: 'Sora', sans-serif;
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--primary);
      margin-bottom: 12px;
    }

    .footer-brand p {
      color: ${p.footerText}99;
      font-size: 0.9rem;
      line-height: 1.6;
      max-width: 280px;
    }

    .footer-col h4 {
      font-family: 'Sora', sans-serif;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--footer-text);
      margin-bottom: 16px;
      font-weight: 700;
    }

    .footer-col ul {
      list-style: none;
    }

    .footer-col li {
      margin-bottom: 10px;
    }

    .footer-col a,
    .footer-col span {
      color: ${p.footerText}99;
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.3s ease;
    }

    .footer-col a:hover {
      color: var(--primary);
    }

    .footer-map {
      margin-top: 14px;
      width: 100%;
      height: 120px;
      overflow: hidden;
      border-radius: 12px;
      border: 1px solid ${p.bg}1a;
    }

    .footer-map iframe {
      width: 100%;
      height: 100%;
      border: 0;
      filter: brightness(0.8);
      transition: filter 0.4s;
    }

    .footer-map:hover iframe {
      filter: brightness(1);
    }

    .footer-bottom {
      max-width: 1200px;
      margin: 0 auto;
      padding-top: 24px;
      border-top: 1px solid ${p.bg}14;
      text-align: center;
      color: ${p.footerText}80;
      font-size: 0.85rem;
    }

    .footer-bottom a {
      color: var(--primary);
      text-decoration: none;
      transition: opacity 0.3s;
    }

    .footer-bottom a:hover {
      opacity: 0.8;
    }

    /* ================================================================
       ANIMATIONS
       ================================================================ */

    .fade-in {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.7s ease, transform 0.7s ease;
    }

    .fade-in.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* ================================================================
       RESPONSIVE
       ================================================================ */

    @media (max-width: 900px) {
      .menu-grid, .features-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .about-grid, .catering-grid {
        grid-template-columns: 1fr;
      }

      .about-visual, .catering-image {
        height: 300px;
      }

      .photo-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .reviews-grid {
        grid-template-columns: 1fr;
      }

      .footer-inner {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 768px) {
      .navbar {
        padding: 14px 20px;
      }

      .nav-links {
        position: fixed;
        top: 0;
        right: -100%;
        width: 70%;
        height: 100vh;
        background: ${p.dark}f7;
        backdrop-filter: blur(20px);
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 28px;
        transition: right 0.4s ease;
        z-index: 1000;
      }

      .nav-links.open {
        right: 0;
      }

      .nav-links a {
        color: var(--bg);
        font-size: 1.1rem;
      }

      .hamburger {
        display: flex;
      }

      .menu-grid, .features-grid {
        grid-template-columns: 1fr;
      }

      .about-stats {
        gap: 24px;
        flex-wrap: wrap;
      }

      .photo-grid {
        grid-template-columns: 1fr;
        max-width: 400px;
        margin-left: auto;
        margin-right: auto;
      }

      .footer-inner {
        grid-template-columns: 1fr;
      }

      .marquee-item {
        font-size: 0.85rem;
        letter-spacing: 1.5px;
        padding: 0 16px;
      }
    }

    /* ================================================================
       ETHNIC DESIGN OVERLAY
       ================================================================ */
    ${ethnic.css}

  </style>
</head>
<body>

  <!-- ============================================================
       NAVBAR
       ============================================================ -->
  <nav class="navbar" id="navbar">
    <a href="#" class="nav-logo">${escapeHtml(business.name)}</a>
    <ul class="nav-links" id="navLinks">
      <li><a href="#menu">Menu</a></li>
      <li><a href="#about">About</a></li>
      <li><a href="#reviews">Reviews</a></li>
      <li><a href="#features">Why Us</a></li>
      <li><a href="#contact">Contact</a></li>
    </ul>
    <button class="hamburger" id="hamburger" aria-label="Toggle menu">
      <span></span>
      <span></span>
      <span></span>
    </button>
  </nav>

  <div class="mobile-overlay" id="mobileOverlay"></div>

  <!-- ============================================================
       HERO
       ============================================================ -->
  <section class="hero">
    <div class="hero-overlay"></div>
    <div class="hero-badge">${escapeHtml(tagline)}</div>
    <h1>${escapeHtml(business.name).split(' ').map((w, i) => i === 0 ? w : `<span class="accent">${w}</span>`).join('<br>')}</h1>
    <p class="hero-sub">${business.description ? escapeHtml(truncate(business.description, 120)) : `Crave-worthy ${catLabel} made fresh. Every bite, every time.`}</p>
    <div class="hero-rating">
      <span class="stars">${buildStarsHtml(business.rating || 0)}</span>
      <span>${business.rating || 0} &middot; ${(business.reviewCount || 0).toLocaleString()} Reviews</span>
    </div>
    <a href="#menu" class="btn-primary">See What's Cooking</a>
  </section>

  <!-- ============================================================
       MARQUEE 1
       ============================================================ -->
  <div class="marquee-strip">
    <div class="marquee-track">
      ${buildMarqueeTrack(marqueeItems)}
    </div>
  </div>

  <!-- ============================================================
       MENU / WHY WE'RE DIFFERENT
       ============================================================ -->
  <section class="section" id="menu">
    <div class="section-header fade-in">
      <h2>${hasMenu ? `The <span class="accent">Menu</span>` : `Why We're <span class="accent">Different</span>`}</h2>
      <p>${hasMenu ? `Made bold, served fresh. Here's what we're cooking up.` : `Here's what keeps people coming back to ${escapeHtml(business.name)}.`}</p>
    </div>
    <div class="menu-grid">
${hasMenu ? menuItems.map(item => `      <div class="menu-card fade-in">
        <div class="menu-icon">${getMenuEmoji(item.category)}</div>
        <h3>${escapeHtml(item.name)}</h3>
        ${item.description ? `<p>${escapeHtml(truncate(item.description, 100))}</p>` : ''}
        ${item.category ? `<span class="menu-tag">${escapeHtml(item.category)}</span>` : ''}
      </div>`).join('\n')
: whyCards.map(card => `      <div class="menu-card fade-in">
        <div class="menu-icon">${card.emoji}</div>
        <h3>${escapeHtml(card.title)}</h3>
        <p>${escapeHtml(card.desc)}</p>
      </div>`).join('\n')}
    </div>
  </section>

  <!-- ============================================================
       MARQUEE 2 (reverse)
       ============================================================ -->
  <div class="marquee-strip" style="background: var(--dark);">
    <div class="marquee-track" style="animation-direction: reverse; animation-duration: 25s;">
      ${buildMarqueeTrack(marquee2All)}
    </div>
  </div>

  <!-- ============================================================
       ABOUT
       ============================================================ -->
  <section class="section-alt" id="about">
    <div class="section-inner">
      <div class="about-grid">
        <div class="about-visual fade-in"></div>
        <div class="about-content fade-in">
          <h2>We Cook <span class="accent">Different</span></h2>
          <p>${escapeHtml(aboutText)}</p>
          <div class="about-stats">
            ${business.rating ? `<div>
              <div class="about-stat-number">${business.rating}</div>
              <div class="about-stat-label">Star Rating</div>
            </div>` : ''}
            ${business.reviewCount ? `<div>
              <div class="about-stat-number">${business.reviewCount}+</div>
              <div class="about-stat-label">Reviews</div>
            </div>` : ''}
            <div>
              <div class="about-stat-number">100%</div>
              <div class="about-stat-label">Fresh Daily</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================================
       PHOTO GALLERY
       ============================================================ -->
${showGallery ? `  <section class="photo-gallery" id="gallery">
    <div class="section-header fade-in">
      <h2>See What's <span class="accent">Cooking</span></h2>
      <p>A look inside ${escapeHtml(business.name)}.</p>
    </div>
    <div class="photo-grid">
${galleryPhotos.slice(0, 6).map((url, i) => `      <div class="photo-grid-item fade-in">
        <img src="${escapeHtml(url)}" alt="${escapeHtml(business.name)} photo ${i + 1}" loading="lazy">
      </div>`).join('\n')}
    </div>
  </section>` : `  <section class="photo-gallery" id="gallery">
    <div class="section-header fade-in">
      <h2>See What's <span class="accent">Cooking</span></h2>
      <p>A look inside ${escapeHtml(business.name)}.</p>
    </div>
    <div class="photo-grid">
${[0,1,2,3,4,5].map(i => `      <div class="photo-grid-item fade-in">
        <div class="photo-placeholder" style="background:${i % 2 === 0 ? 'var(--dark)' : 'var(--dark-light)'};">&#128247;</div>
      </div>`).join('\n')}
    </div>
  </section>`}

  <!-- ============================================================
       MARQUEE 3
       ============================================================ -->
  <div class="marquee-strip">
    <div class="marquee-track" style="animation-duration: 18s;">
      ${buildMarqueeTrack(marquee3Items)}
    </div>
  </div>

  <!-- ============================================================
       REVIEWS
       ============================================================ -->
${goodReviews.length > 0 ? `  <section class="section" id="reviews">
    <div class="section-header fade-in">
      <h2>What People <span class="accent">Say</span></h2>
      <p>Don't just take our word for it.</p>
    </div>
    <div class="reviews-grid">
${goodReviews.map(r => `      <div class="review-card fade-in">
        <div class="review-stars">${buildStarsHtml(r.rating)}</div>
        <div class="review-text">"${escapeHtml(truncate(r.text, 200))}"</div>
        <div class="review-author">${escapeHtml(r.author || 'Customer')}</div>
        <div class="review-source">Google Reviews</div>
      </div>`).join('\n')}
    </div>
  </section>` : `  <section class="section" id="reviews">
    <div class="section-header fade-in">
      <h2>What People <span class="accent">Say</span></h2>
      <p>Our customers keep coming back for more.</p>
    </div>
    <div style="text-align:center;padding:40px 0;">
      <p style="color:var(--text-muted);font-size:1.1rem;">Visit us and be the first to leave a review!</p>
    </div>
  </section>`}

  <!-- ============================================================
       FEATURES / WHY US
       ============================================================ -->
  <section class="section" id="features">
    <div class="section-header fade-in">
      <h2>Why <span class="accent">${escapeHtml(business.name)}</span>?</h2>
      <p>Here's what makes every visit worth it.</p>
    </div>
    <div class="features-grid">
      <div class="feature-card fade-in">
        <div class="feature-emoji">&#128293;</div>
        <h3>Flavour First</h3>
        <p>Every recipe is crafted for maximum flavour impact. Bold, fresh, unforgettable.</p>
      </div>
      <div class="feature-card fade-in">
        <div class="feature-emoji">&#127807;</div>
        <h3>Quality Ingredients</h3>
        <p>We source the freshest ingredients to bring you food that tastes as good as it looks.</p>
      </div>
      <div class="feature-card fade-in">
        <div class="feature-emoji">&#9201;</div>
        <h3>Ready in Minutes</h3>
        <p>Hot, fresh, and fast. No long waits, no compromises on quality.</p>
      </div>
    </div>
  </section>

  <!-- ============================================================
       CATERING
       ============================================================ -->
  <section class="section-alt">
    <div class="section-inner">
      <div class="catering-grid">
        <div class="catering-content fade-in">
          <h2>Catering &amp; <span class="accent">Group Orders</span></h2>
          <p>Feeding a crowd? ${escapeHtml(business.name)} has you covered. From office lunches to birthday parties, we bring the full menu to your event &mdash; hot, fresh, and ready to serve.</p>
          <p>Custom platters, individually boxed meals, or full spreads. We work with you to make it easy.</p>
          <div class="catering-details fade-in">
            <p><strong>Events:</strong> Office lunches, parties, team events, game days</p>
            <p><strong>Options:</strong> Platters, boxed meals, full catering spreads</p>
            <p><strong>Booking:</strong> ${business.phone ? `Call ${escapeHtml(phoneDisplay)}` : 'Call or email to place your order'}</p>
          </div>
          <a href="#contact" class="btn-primary fade-in" style="margin-top:28px;">Inquire About Catering</a>
        </div>
        <div class="catering-image fade-in"></div>
      </div>
    </div>
  </section>

  <!-- ============================================================
       CTA SECTION
       ============================================================ -->
  <section class="cta-section" id="contact">
    <h2 class="fade-in">Ready to Eat <span class="accent">Bold</span>?</h2>
    <p class="fade-in">Find ${escapeHtml(business.name)} or give us a call. Your next favourite meal is waiting.</p>
    ${business.phone
      ? `<a href="${phoneHref}" class="btn-primary fade-in">Call ${escapeHtml(phoneDisplay)}</a>`
      : `<a href="${business.googleMapsUrl || '#'}" class="btn-primary fade-in" target="_blank" rel="noopener">Get Directions</a>`}
  </section>

  <!-- ============================================================
       FOOTER
       ============================================================ -->
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <h3>${escapeHtml(business.name)}</h3>
        <p>${escapeHtml(truncate(aboutText, 120))}</p>
      </div>
      <div class="footer-col">
        <h4>Location</h4>
        <ul>
          ${business.address ? business.address.split(',').map(part =>
            `<li><span>${escapeHtml(part.trim())}</span></li>`
          ).join('\n          ') : '<li><span>Contact us for location details</span></li>'}
        </ul>
        <div class="footer-map">
          <iframe src="${escapeHtml(mapEmbedUrl)}" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map showing ${escapeHtml(business.name)} location"></iframe>
        </div>
      </div>
${hasHours ? `      <div class="footer-col">
        <h4>Hours</h4>
        <ul>
          ${daysOrder.filter(d => business.hours[d]).map(day => {
            const shortDay = day.slice(0, 3);
            return `<li><span>${shortDay}: ${escapeHtml(business.hours[day])}</span></li>`;
          }).join('\n          ')}
        </ul>
      </div>` : ''}
      <div class="footer-col">
        <h4>Contact</h4>
        <ul>
          ${business.phone ? `<li><a href="${phoneHref}">${escapeHtml(phoneDisplay)}</a></li>` : ''}
          ${business.email ? `<li><a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a></li>` : ''}
          ${business.googleMapsUrl ? `<li><a href="${escapeHtml(business.googleMapsUrl)}" target="_blank" rel="noopener">Directions</a></li>` : ''}
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      &copy; ${new Date().getFullYear()} ${escapeHtml(business.name)}. All rights reserved.
      &nbsp;&middot;&nbsp; Website by <a href="${escapeHtml(brandUrl)}" target="_blank" rel="noopener">${escapeHtml(brandName)}</a>
    </div>
  </footer>

  <!-- ============================================================
       SCRIPTS
       ============================================================ -->
  <script>
    (function() {
      /* ---- Navbar scroll blur ---- */
      var navbar = document.getElementById('navbar');
      window.addEventListener('scroll', function() {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
      });

      /* ---- Hamburger menu ---- */
      var hamburger = document.getElementById('hamburger');
      var navLinks = document.getElementById('navLinks');
      var mobileOverlay = document.getElementById('mobileOverlay');

      function toggleMenu() {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
        mobileOverlay.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
      }

      hamburger.addEventListener('click', toggleMenu);
      mobileOverlay.addEventListener('click', toggleMenu);

      navLinks.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', function() {
          if (navLinks.classList.contains('open')) toggleMenu();
        });
      });

      /* ---- Scroll fade-in (IntersectionObserver) ---- */
      var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        document.querySelectorAll('.fade-in').forEach(function(el) {
          el.classList.add('visible');
        });
      } else {
        var fadeEls = document.querySelectorAll('.fade-in');
        var fadeObserver = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
            }
          });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        fadeEls.forEach(function(el) { fadeObserver.observe(el); });
      }

      /* ---- Smooth scroll for anchor links ---- */
      document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
          var target = document.querySelector(this.getAttribute('href'));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    })();
  </script>

</body>
</html>`;
}
