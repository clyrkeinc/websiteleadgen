// ---------------------------------------------------------------------------
// Restaurants niche — Sit-Down Landing Page Template
// Elegant, dark, moody design for fine dining and upscale restaurants.
// Inspired by editorial food photography and intimate candlelit aesthetics.
// Entry point: `generateLandingPageSitdown(business, config)` → HTML string.
// ---------------------------------------------------------------------------

// -- Dark/moody colour palettes by cuisine -----------------------------------

function getPaletteSitdown(category) {
  const cat = (category || '').toLowerCase();

  if (/italian|osteria|trattoria/.test(cat)) {
    return {
      bg: '#1A0A0A',
      bgAlt: '#241111',
      accent: '#C9A96E',
      accentHover: '#D4B97E',
      text: '#F5F0EB',
      textMuted: '#A89F94',
      heroOverlay: 'linear-gradient(180deg, rgba(26,10,10,0.55) 0%, rgba(26,10,10,0.82) 100%)',
      cardBg: '#241111',
      cardBorder: 'rgba(201,169,110,0.18)',
      divider: 'rgba(201,169,110,0.25)',
    };
  }
  if (/indian|south asian|curry/.test(cat)) {
    return {
      bg: '#1A0F1A',
      bgAlt: '#24162A',
      accent: '#C4865A',
      accentHover: '#D49A6E',
      text: '#F5F0EB',
      textMuted: '#A89A94',
      heroOverlay: 'linear-gradient(180deg, rgba(26,15,26,0.55) 0%, rgba(26,15,26,0.82) 100%)',
      cardBg: '#24162A',
      cardBorder: 'rgba(196,134,90,0.18)',
      divider: 'rgba(196,134,90,0.25)',
    };
  }
  if (/japanese|sushi|ramen|omakase/.test(cat)) {
    return {
      bg: '#0E1520',
      bgAlt: '#141E2E',
      accent: '#B8C4D4',
      accentHover: '#CDD7E4',
      text: '#F0F2F5',
      textMuted: '#8A95A5',
      heroOverlay: 'linear-gradient(180deg, rgba(14,21,32,0.55) 0%, rgba(14,21,32,0.82) 100%)',
      cardBg: '#141E2E',
      cardBorder: 'rgba(184,196,212,0.15)',
      divider: 'rgba(184,196,212,0.2)',
    };
  }
  if (/french|fine dining|bistro/.test(cat)) {
    return {
      bg: '#181818',
      bgAlt: '#222222',
      accent: '#D4C5A0',
      accentHover: '#E0D4B4',
      text: '#F5F2ED',
      textMuted: '#A5A09A',
      heroOverlay: 'linear-gradient(180deg, rgba(24,24,24,0.50) 0%, rgba(24,24,24,0.82) 100%)',
      cardBg: '#222222',
      cardBorder: 'rgba(212,197,160,0.16)',
      divider: 'rgba(212,197,160,0.22)',
    };
  }
  if (/greek|mediterranean/.test(cat)) {
    return {
      bg: '#0E1822',
      bgAlt: '#142230',
      accent: '#C9A96E',
      accentHover: '#D4B97E',
      text: '#F0F2F5',
      textMuted: '#8A95A5',
      heroOverlay: 'linear-gradient(180deg, rgba(14,24,34,0.55) 0%, rgba(14,24,34,0.82) 100%)',
      cardBg: '#142230',
      cardBorder: 'rgba(201,169,110,0.16)',
      divider: 'rgba(201,169,110,0.22)',
    };
  }
  if (/steak|steakhouse|grill|chophouse/.test(cat)) {
    return {
      bg: '#1A1210',
      bgAlt: '#241A16',
      accent: '#B8954A',
      accentHover: '#CCAA5E',
      text: '#F5F0EB',
      textMuted: '#A89A8E',
      heroOverlay: 'linear-gradient(180deg, rgba(26,18,16,0.55) 0%, rgba(26,18,16,0.82) 100%)',
      cardBg: '#241A16',
      cardBorder: 'rgba(184,149,74,0.18)',
      divider: 'rgba(184,149,74,0.25)',
    };
  }

  // Default — charcoal + champagne gold
  return {
    bg: '#1A1A1A',
    bgAlt: '#242424',
    accent: '#C9A96E',
    accentHover: '#D4B97E',
    text: '#F5F0EB',
    textMuted: '#A89F94',
    heroOverlay: 'linear-gradient(180deg, rgba(26,26,26,0.50) 0%, rgba(26,26,26,0.82) 100%)',
    cardBg: '#242424',
    cardBorder: 'rgba(201,169,110,0.16)',
    divider: 'rgba(201,169,110,0.22)',
  };
}

// -- Ethnic design overlays --------------------------------------------------
// Returns additional CSS for culturally-specific design elements.
// Applied via ${ethnic.css} inside the template <style> block.

function getEthnicDesign(category, p) {
  const cat = (category || '').toLowerCase();
  const accentEnc = (p.accent || '#C9A96E').replace(/#/g, '%23');

  // ── SOUTH ASIAN ──────────────────────────────────────────────────
  if (/indian|pakistani|sri.?lank|bangladeshi|south.?asian|curry|biryani|tandoor|dosa|masala|thali|naan|chapati|paneer/.test(cat)) {
    return { css: `
      /* ── South Asian Design Accents ── */
      .gold-line {
        width: 200px;
        height: 28px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 12px;
        height: 12px;
        border: 1.5px solid ${p.accent};
        transform: translate(-50%, -50%) rotate(45deg);
        z-index: 1;
      }
      .gold-line::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent 5%, ${p.accent}50 20%, ${p.accent} 45%, transparent 50%, ${p.accent} 55%, ${p.accent}50 80%, transparent 95%);
      }
      .section-header .gold-line { width: 240px; }

      /* Mandala-dot pattern on alternating sections */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.025;
        background-image: radial-gradient(circle, ${p.accent} 1px, transparent 1px);
        background-size: 24px 24px;
        pointer-events: none;
      }

      /* Ornamental corners on experience cards */
      .exp-card { position: relative; overflow: hidden; }
      .exp-card::before {
        content: '';
        position: absolute;
        top: -1px;
        right: -1px;
        width: 28px;
        height: 28px;
        border-right: 2px solid ${p.accent}30;
        border-top: 2px solid ${p.accent}30;
      }
      .exp-card::after {
        content: '';
        position: absolute;
        bottom: -1px;
        left: -1px;
        width: 28px;
        height: 28px;
        border-left: 2px solid ${p.accent}30;
        border-bottom: 2px solid ${p.accent}30;
      }

      /* Decorative hero bottom border — dashed spice motif */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 3px;
        z-index: 5;
        background: repeating-linear-gradient(
          90deg,
          ${p.accent} 0px, ${p.accent} 8px,
          transparent 8px, transparent 12px,
          ${p.accent}60 12px, ${p.accent}60 14px,
          transparent 14px, transparent 18px
        );
      }

      /* Review cards — subtle top accent */
      .review-card { border-top: 2px solid ${p.accent}20; }
    ` };
  }

  // ── MIDDLE EASTERN ───────────────────────────────────────────────
  if (/middle.?east|lebanese|turkish|persian|arabic|halal|kebab|shawarma|falafel|hummus|afghan|moroccan|egyptian|syrian/.test(cat)) {
    return { css: `
      /* ── Middle Eastern Design Accents ── */
      .gold-line {
        width: 200px;
        height: 28px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 14px;
        height: 14px;
        border: 1.5px solid ${p.accent};
        transform: translate(-50%, -50%) rotate(45deg);
        z-index: 1;
      }
      .gold-line::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, ${p.accent} 15%, ${p.accent}, transparent 49.5%, transparent 50.5%, ${p.accent}, ${p.accent} 85%, transparent);
      }
      .section-header .gold-line { width: 240px; }

      /* Geometric tessellation pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image:
          linear-gradient(45deg, ${p.accent} 25%, transparent 25%),
          linear-gradient(-45deg, ${p.accent} 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, ${p.accent} 75%),
          linear-gradient(-45deg, transparent 75%, ${p.accent} 75%);
        background-size: 20px 20px;
        background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        pointer-events: none;
      }

      /* Geometric corner accents on cards */
      .exp-card { position: relative; overflow: hidden; }
      .exp-card::before,
      .exp-card::after {
        content: '';
        position: absolute;
        width: 22px;
        height: 22px;
        border: 1.5px solid ${p.accent}25;
      }
      .exp-card::before {
        top: 8px; right: 8px;
        border-left: none; border-bottom: none;
      }
      .exp-card::after {
        bottom: 8px; left: 8px;
        border-right: none; border-top: none;
      }

      /* Pointed arch pattern on hero bottom */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 6px;
        z-index: 5;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='6' viewBox='0 0 24 6'%3E%3Cpath d='M0 6 L12 0 L24 6' fill='none' stroke='${accentEnc}' stroke-width='0.8'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
        background-size: 24px 6px;
      }

      /* Review cards — geometric top accent */
      .review-card { border-top: 2px solid ${p.accent}20; }
    ` };
  }

  // ── SOUTHEAST ASIAN (Thai, Vietnamese, etc.) ─────────────────────
  if (/thai|vietnamese|cambodian|laotian|burmese|malaysian|indonesian|filipino|southeast.?asian|pad.?thai|pho|banh.?mi|laksa/.test(cat)) {
    return { css: `
      /* ── Southeast Asian Design Accents ── */
      .gold-line {
        width: 180px;
        height: 24px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 12px;
        height: 12px;
        border-radius: 0 50% 50% 50%;
        transform: translate(-50%, -50%) rotate(45deg);
        border: 1.5px solid ${p.accent};
        z-index: 1;
      }
      .gold-line::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, ${p.accent}, transparent);
      }

      /* Lotus-petal inspired pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image: radial-gradient(ellipse 6px 8px at center, ${p.accent} 0px, transparent 8px);
        background-size: 32px 32px;
        pointer-events: none;
      }

      /* Temple-inspired stepped corner on cards */
      .exp-card { position: relative; overflow: hidden; }
      .exp-card::before {
        content: '';
        position: absolute;
        top: 0; right: 0;
        border-top: 22px solid ${p.accent}15;
        border-left: 22px solid transparent;
      }

      /* Decorative hero bottom */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 3px;
        z-index: 5;
        background: linear-gradient(90deg, transparent, ${p.accent}, transparent);
      }
    ` };
  }

  // ── EAST ASIAN (Chinese, Japanese, Korean) ───────────────────────
  if (/chinese|japanese|korean|sushi|ramen|dim.?sum|omakase|bao|dumpling|wok|szechuan|cantonese|udon|soba|izakaya|bibimbap|bulgogi/.test(cat)) {
    return { css: `
      /* ── East Asian Design Accents ── */
      .gold-line {
        width: 180px;
        height: 20px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 6px;
        height: 6px;
        background: ${p.accent};
        border-radius: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
      }
      .gold-line::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, ${p.accent}60, ${p.accent}, ${p.accent}60, transparent);
      }

      /* Subtle wave (seigaiha) pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20' viewBox='0 0 40 20'%3E%3Cpath d='M0 20 C10 20 10 0 20 0 C30 0 30 20 40 20' fill='none' stroke='${accentEnc}' stroke-width='1'/%3E%3C/svg%3E");
        background-size: 40px 20px;
        pointer-events: none;
      }

      /* Clean geometric corners on cards */
      .exp-card { position: relative; }
      .exp-card::before {
        content: '';
        position: absolute;
        top: 0; left: 0;
        width: 18px; height: 18px;
        border-top: 1.5px solid ${p.accent}30;
        border-left: 1.5px solid ${p.accent}30;
      }
      .exp-card::after {
        content: '';
        position: absolute;
        bottom: 0; right: 0;
        width: 18px; height: 18px;
        border-bottom: 1.5px solid ${p.accent}30;
        border-right: 1.5px solid ${p.accent}30;
      }

      /* Minimal line hero accent */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 2px;
        z-index: 5;
        background: linear-gradient(90deg, transparent, ${p.accent}40, ${p.accent}, ${p.accent}40, transparent);
      }
    ` };
  }

  // ── CARIBBEAN ────────────────────────────────────────────────────
  if (/caribbean|jamaican|trinidadian|haitian|cuban|island|jerk|roti|patty|plantain|barbadian|guyanese/.test(cat)) {
    return { css: `
      /* ── Caribbean Design Accents ── */
      .gold-line {
        width: 180px;
        height: 6px;
        position: relative;
        background: repeating-linear-gradient(
          90deg,
          ${p.accent} 0px, ${p.accent} 14px,
          transparent 14px, transparent 18px
        );
        margin: 0 auto;
      }

      /* Tropical diagonal pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.015;
        background-image:
          linear-gradient(60deg, ${p.accent} 25%, transparent 25.5%),
          linear-gradient(-60deg, ${p.accent} 25%, transparent 25.5%);
        background-size: 28px 48px;
        pointer-events: none;
      }

      /* Bold hero accent */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 4px;
        z-index: 5;
        background: repeating-linear-gradient(
          90deg,
          ${p.accent} 0px, ${p.accent} 14px,
          transparent 14px, transparent 18px
        );
      }
    ` };
  }

  // ── AFRICAN ──────────────────────────────────────────────────────
  if (/ethiopian|eritrean|nigerian|ghanaian|african|west.?african|somali|senegalese|injera|jollof|east.?african/.test(cat)) {
    return { css: `
      /* ── African Design Accents ── */
      .gold-line {
        width: 180px;
        height: 8px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(
          90deg,
          transparent 0px, transparent 6px,
          ${p.accent} 6px, ${p.accent} 10px,
          transparent 10px, transparent 14px,
          ${p.accent}60 14px, ${p.accent}60 16px,
          transparent 16px, transparent 20px
        );
      }
      .gold-line::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(45deg);
        width: 8px;
        height: 8px;
        background: ${p.accent};
        z-index: 1;
      }

      /* Kente-inspired grid pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image:
          linear-gradient(${p.accent} 1px, transparent 1px),
          linear-gradient(90deg, ${p.accent} 1px, transparent 1px);
        background-size: 20px 20px;
        pointer-events: none;
      }

      /* Bold striped hero accent */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 4px;
        z-index: 5;
        background: repeating-linear-gradient(
          90deg,
          ${p.accent} 0px, ${p.accent} 4px,
          transparent 4px, transparent 8px,
          ${p.accent}60 8px, ${p.accent}60 12px,
          transparent 12px, transparent 16px
        );
      }
    ` };
  }

  // ── GREEK / MEDITERRANEAN (design-only, palette already exists) ──
  if (/greek|mediterranean/.test(cat)) {
    return { css: `
      /* ── Mediterranean Design Accents ── */
      .gold-line {
        width: 200px;
        height: 12px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10' viewBox='0 0 16 10'%3E%3Cpath d='M0 0h6v4h4V0h6v10h-6V6H6v4H0z' fill='${accentEnc}' opacity='0.35'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
        background-position: center;
        background-size: 16px 10px;
      }

      /* Meander border on hero bottom */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 8px;
        z-index: 5;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='8' viewBox='0 0 20 8'%3E%3Cpath d='M0 0h5v3h3V0h4v3h3V0h5v8h-5V5h-3v3H8V5H5v3H0z' fill='${accentEnc}' opacity='0.25'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
      }
    ` };
  }

  // ── MEXICAN / LATIN ──────────────────────────────────────────────
  if (/mexican|taco|burrito|quesadilla|enchilada|latin|colombian|peruvian|brazilian|salvadoran|pupusa|oaxacan|mezcal/.test(cat)) {
    return { css: `
      /* ── Latin Design Accents ── */
      .gold-line {
        width: 200px;
        height: 8px;
        background: none;
        position: relative;
      }
      .gold-line::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='8' viewBox='0 0 24 8'%3E%3Cpath d='M0 0h24v4c-4 0-4 4-8 4S8 4 4 4 0 4 0 4z' fill='${accentEnc}' opacity='0.3'/%3E%3C/svg%3E");
        background-repeat: repeat-x;
        background-size: 24px 8px;
      }

      /* Warm geometric pattern */
      .experience, .faq { position: relative; }
      .experience::before, .faq::before {
        content: '';
        position: absolute;
        inset: 0;
        opacity: 0.02;
        background-image:
          linear-gradient(45deg, ${p.accent} 10%, transparent 10%),
          linear-gradient(-45deg, ${p.accent} 10%, transparent 10%);
        background-size: 16px 16px;
        pointer-events: none;
      }

      /* Colorful gradient hero bottom */
      .hero { z-index: 1; }
      .hero::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 3px;
        z-index: 5;
        background: linear-gradient(90deg, ${p.accent}, ${p.accentHover}, ${p.accent});
      }
    ` };
  }

  // No ethnic overlay — return empty CSS
  return { css: '' };
}

// -- Helper functions --------------------------------------------------------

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
  return str.slice(0, len).replace(/\s+\S*$/, '') + '\u2026';
}

function extractCity(address) {
  if (!address) return '';
  const parts = address.split(',').map(p => p.trim());
  if (parts.length >= 2) return parts[parts.length - 2].replace(/\s+[A-Z]{2}\s*$/, '').trim() || parts[1];
  return parts[0];
}

function buildTagline(business) {
  const city = extractCity(business.address);
  const cat = (business.category || '').toLowerCase();

  if (/italian|osteria|trattoria/.test(cat)) return `Refined Italian Dining in ${city}`;
  if (/indian/.test(cat)) return `Elevated Indian Cuisine in ${city}`;
  if (/japanese|sushi|omakase/.test(cat)) return `Artful Japanese Cuisine in ${city}`;
  if (/french|bistro/.test(cat)) return `Exquisite French Dining in ${city}`;
  if (/greek|mediterranean/.test(cat)) return `Mediterranean Elegance in ${city}`;
  if (/steak|steakhouse|grill/.test(cat)) return `Premium Steakhouse in ${city}`;
  if (/chinese/.test(cat)) return `Refined Chinese Cuisine in ${city}`;
  if (/thai/.test(cat)) return `Elegant Thai Dining in ${city}`;
  if (/korean/.test(cat)) return `Contemporary Korean Cuisine in ${city}`;
  if (/fine dining/.test(cat)) return `An Unforgettable Dining Experience in ${city}`;
  return `A Culinary Destination in ${city}`;
}

function buildAboutText(business) {
  const name = business.name;
  const positiveReviews = (business.reviews || []).filter(r => r.rating >= 4 && r.text.length > 20);

  const praises = [];
  for (const r of positiveReviews.slice(0, 5)) {
    const text = r.text.toLowerCase();
    if (/intimate|atmosphere|ambiance|ambience|candlelit|romantic/.test(text)) praises.push('an intimate, captivating atmosphere');
    if (/wine|sommelier|cellar|pairing/.test(text)) praises.push('an expertly curated wine program');
    if (/handmade|fresh|seasonal|artisan|quality|ingredient/.test(text)) praises.push('seasonal ingredients of the highest quality');
    if (/service|attentive|impeccable|staff|hospitality/.test(text)) praises.push('gracious, attentive service');
    if (/exquisite|transcendent|extraordinary|exceptional|elegant|refined/.test(text)) praises.push('dishes that elevate dining to an art form');
    if (/chef|tasting|menu|culinary/.test(text)) praises.push('a thoughtfully crafted culinary journey');
    if (/authentic|traditional|genuine|classic/.test(text)) praises.push('authentic, time-honoured culinary traditions');
    if (/reservation|book|popular|gem/.test(text)) praises.push('an experience worth planning for');
  }

  const uniquePraises = [...new Set(praises)];

  let text = '';
  if (business.description) {
    text += business.description + ' ';
  }

  if (uniquePraises.length >= 2) {
    text += `Guests celebrate ${name} for ${uniquePraises.slice(0, 3).join(', ')}. `;
  } else if (uniquePraises.length === 1) {
    text += `Renowned for ${uniquePraises[0]}, ${name} has earned a devoted following. `;
  }

  if (business.rating >= 4.5 && business.reviewCount > 50) {
    text += `With a ${business.rating}-star rating across ${business.reviewCount} reviews, it stands as a culinary landmark.`;
  } else if (business.rating >= 4.0 && business.reviewCount > 20) {
    text += `Celebrated by ${business.reviewCount} discerning diners with a ${business.rating}-star rating.`;
  } else if (business.reviewCount > 0) {
    text += `A destination that has delighted ${business.reviewCount} guests and counting.`;
  }

  if (!text.trim()) {
    text = `${name} offers an unforgettable dining experience where every detail has been considered. We invite you to discover what makes it extraordinary.`;
  }

  return text.trim();
}

function starsSVG(rating, palette) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.3;
  const empty = 5 - full - (half ? 1 : 0);
  let svg = '';

  const fullStar = `<svg width="18" height="18" viewBox="0 0 24 24" fill="${palette.accent}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  const halfStar = `<svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hg"><stop offset="50%" stop-color="${palette.accent}"/><stop offset="50%" stop-color="${palette.cardBorder}"/></linearGradient></defs><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#hg)"/></svg>`;
  const emptyStar = `<svg width="18" height="18" viewBox="0 0 24 24" fill="${palette.cardBorder}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

  for (let i = 0; i < full; i++) svg += fullStar;
  if (half) svg += halfStar;
  for (let i = 0; i < empty; i++) svg += emptyStar;
  return svg;
}

function pickFeaturedReview(reviews) {
  const candidates = (reviews || []).filter(r => r.text && r.text.length > 60 && r.rating >= 4);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.text.length - a.text.length;
  });
  return candidates[0];
}

// -- Experience / Highlights cards from review analysis ----------------------

function buildExperienceCards(business, palette) {
  const reviews = (business.reviews || []).filter(r => r.text && r.text.length > 10);
  const allText = reviews.map(r => r.text.toLowerCase()).join(' ');

  const possible = [
    { pattern: /exquisite|extraordinary|transcendent|exceptional|artful|refined|elegant|masterful/, icon: 'cuisine',     title: 'Exquisite Cuisine',       desc: 'Each dish is a testament to culinary artistry, crafted with precision and passion.' },
    { pattern: /intimate|atmosphere|ambiance|ambience|candlelit|romantic|cozy|warm/,                icon: 'atmosphere',  title: 'Intimate Atmosphere',      desc: 'A setting designed for meaningful conversations and memorable evenings.' },
    { pattern: /wine|sommelier|cellar|pairing|label|vintage/,                                      icon: 'wine',        title: 'Curated Wines',            desc: 'An expertly selected wine program to complement every course and occasion.' },
    { pattern: /service|attentive|impeccable|gracious|staff|hospitality|welcoming/,                 icon: 'service',     title: 'Impeccable Service',       desc: 'Gracious hospitality that anticipates your every need without intrusion.' },
    { pattern: /fresh|seasonal|ingredient|farm|source|local|artisan/,                               icon: 'ingredients', title: 'Seasonal Ingredients',     desc: 'The finest seasonal produce, sourced from trusted local farms and purveyors.' },
    { pattern: /chef|tasting|menu|culinary|journey|course/,                                         icon: 'tasting',     title: 'Culinary Journey',         desc: 'A thoughtfully composed menu that takes you on a journey of flavour and discovery.' },
    { pattern: /private|event|celebration|anniversary|special/,                                     icon: 'private',     title: 'Private Dining',           desc: 'Elegant private spaces for celebrations and gatherings that deserve distinction.' },
    { pattern: /handmade|craft|artisan|tradition|authentic|classic/,                                icon: 'craft',       title: 'Artisanal Craft',          desc: 'Time-honoured techniques meet modern sensibility in every preparation.' },
  ];

  const matched = possible.filter(p => p.pattern.test(allText));

  const defaults = [
    { icon: 'cuisine',    title: 'Exquisite Cuisine',    desc: 'Each dish is a testament to culinary artistry, crafted with precision and passion.' },
    { icon: 'atmosphere', title: 'Intimate Atmosphere',   desc: 'A setting designed for meaningful conversations and memorable evenings.' },
    { icon: 'wine',       title: 'Curated Wines',         desc: 'An expertly selected wine program to complement every course and occasion.' },
    { icon: 'service',    title: 'Impeccable Service',    desc: 'Gracious hospitality that anticipates your every need without intrusion.' },
  ];

  let cards = matched.length >= 3 ? matched.slice(0, 4) : [...matched];
  let di = 0;
  while (cards.length < 3 && di < defaults.length) {
    if (!cards.find(c => c.title === defaults[di].title)) {
      cards.push(defaults[di]);
    }
    di++;
  }
  cards = cards.slice(0, 4);

  // Thin-line elegant SVG icons
  const iconSVGs = {
    cuisine: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 100 18 9 9 0 000-18z"/><path d="M12 7v4l3 2"/></svg>`,
    atmosphere: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 3-1.5 5-1.5 8a3.5 3.5 0 107 0c0-3-2-5-1.5-8"/><path d="M10 22h4"/><path d="M12 18v4"/></svg>`,
    wine: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M12 13v9"/><path d="M5 2l2 8a5 5 0 005 5 5 5 0 005-5l2-8H5z"/></svg>`,
    service: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
    ingredients: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 019.8 6.9C15.5 4.9 17 3.5 17 3.5s1 1.5 1 7.2a7 7 0 01-7 9.3z"/><path d="M11 20V10"/></svg>`,
    tasting: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    private: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    craft: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12a4 4 0 018 0"/><path d="M12 8v8"/></svg>`,
  };

  return cards.map(c => ({
    icon: iconSVGs[c.icon] || iconSVGs.cuisine,
    title: c.title,
    desc: c.desc,
  }));
}

// -- FAQ data for sit-down restaurants ---------------------------------------

function buildFAQsSitdown(business) {
  const name = business.name;
  return [
    { q: 'Do you take reservations?', a: `Reservations are highly recommended at ${name}, especially for weekend evenings. Please call us or use our contact details to secure your table.` },
    { q: 'Is there a dress code?', a: `We encourage smart casual attire to complement the dining atmosphere at ${name}. While we welcome all guests, we appreciate an effort that matches the occasion.` },
    { q: 'Can you accommodate dietary restrictions?', a: `Absolutely. Our kitchen is happy to accommodate allergies, vegetarian, vegan, and other dietary needs. Please inform us when booking so we can prepare accordingly.` },
    { q: 'Do you offer private dining?', a: `${name} can arrange private or semi-private dining for special occasions. Contact us in advance to discuss arrangements for your event.` },
    { q: 'Is parking available?', a: `Parking is available nearby. We recommend checking Google Maps for the most convenient options, and valet service may be available on select evenings.` },
  ];
}

// -- Main template function --------------------------------------------------

export default function generateLandingPageSitdown(business, config) {
  const p = getPaletteSitdown(business.category);
  const ethnic = getEthnicDesign(business.category, p);
  const apiKey = config.google?.apiKey || '';
  const brandName = config.brand?.name || 'ZB Media Group';
  const brandUrl = config.brand?.website || 'https://zbmediagroup.ca';

  // Photo URLs
  const heroPhotoRef = business.photoRefs?.[0];
  const heroPhotoUrl = heroPhotoRef
    ? `https://places.googleapis.com/v1/${heroPhotoRef}/media?maxWidthPx=1200&key=${apiKey}`
    : '';
  const hasHeroPhoto = !!heroPhotoUrl;

  const allPhotoRefs = business.photoRefs || [];
  const allPhotos = allPhotoRefs.map(
    ref => `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=800&key=${apiKey}`
  );
  const galleryPhotos = allPhotos.slice(1);
  const aboutPhoto = allPhotos.length > 1 ? allPhotos[1] : (allPhotos[0] || '');

  // Map embed
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address || business.name)}`;

  // Content
  const tagline = buildTagline(business);
  const aboutText = buildAboutText(business);
  const starsHtml = starsSVG(business.rating, p);
  const city = extractCity(business.address);

  // Phone
  const phoneHref = business.phone ? `tel:${business.phone.replace(/[^+\d]/g, '')}` : '#';
  const phoneDisplay = business.phone || 'Call Us';

  // Reviews
  const allDisplayReviews = (business.reviews || [])
    .filter(r => r.text && r.text.length > 15 && r.rating >= 4)
    .slice(0, 6);
  const featuredReview = pickFeaturedReview(business.reviews);
  const gridReviews = featuredReview
    ? allDisplayReviews.filter(r => r !== featuredReview).slice(0, 4)
    : allDisplayReviews.slice(0, 4);

  // Experience cards
  const experienceCards = buildExperienceCards(business, p);

  // FAQs
  const faqs = buildFAQsSitdown(business);

  // Hours
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hasHours = business.hours && Object.keys(business.hours).length > 0;
  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];

  // -- Build the page --------------------------------------------------------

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
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Raleway:wght@200;300;400;500;600&display=swap" rel="stylesheet">
  <style>
    /* ================================================================
       RESET & BASE
       ================================================================ */
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    html {
      scroll-behavior: smooth;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      scroll-padding-top: 80px;
    }
    body {
      font-family: 'Raleway', system-ui, -apple-system, sans-serif;
      font-weight: 300;
      font-size: 16px;
      line-height: 1.75;
      color: ${p.text};
      background-color: ${p.bg};
      overflow-x: hidden;
    }

    /* ================================================================
       TYPOGRAPHY
       ================================================================ */
    h1, h2, h3, h4 {
      font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
      font-weight: 400;
      line-height: 1.2;
    }
    h1 { font-size: clamp(2.8rem, 6vw + 1rem, 5.2rem); letter-spacing: 0.06em; }
    h2 { font-size: clamp(1.8rem, 3vw + 0.5rem, 3rem); letter-spacing: 0.02em; }
    h3 { font-size: clamp(1.1rem, 1.5vw + 0.4rem, 1.4rem); letter-spacing: 0.03em; }
    p  { font-size: clamp(0.92rem, 0.9vw + 0.3rem, 1.05rem); }
    a  { color: inherit; text-decoration: none; }
    img { max-width: 100%; display: block; }

    /* ================================================================
       UTILITIES
       ================================================================ */
    .container {
      width: 100%;
      max-width: 1140px;
      margin: 0 auto;
      padding: 0 clamp(1.25rem, 4vw, 2.5rem);
    }
    .container--wide { max-width: 1280px; }
    .section-pad {
      padding-top: clamp(5rem, 10vw, 8rem);
      padding-bottom: clamp(5rem, 10vw, 8rem);
    }
    .label {
      font-family: 'Raleway', sans-serif;
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: ${p.accent};
      display: inline-block;
    }

    /* Gold thin line */
    .gold-line {
      width: 60px;
      height: 1px;
      background: ${p.accent};
      margin: 0 auto;
    }
    .gold-line--left { margin: 0; }

    /* ── Ethnic design overrides (auto-injected) ── */
    ${ethnic.css}

    /* Section header */
    .section-header {
      text-align: center;
      margin-bottom: clamp(3rem, 6vw, 5rem);
    }
    .section-header .label { margin-bottom: 1rem; }
    .section-header h2 { margin-bottom: 1.2rem; }
    .section-header .gold-line { margin-bottom: 1.5rem; }
    .section-header p {
      color: ${p.textMuted};
      max-width: 560px;
      margin: 0 auto;
    }

    /* ================================================================
       ANIMATIONS — scroll reveal
       ================================================================ */
    .sr {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .sr.visible {
      opacity: 1;
      transform: translateY(0);
    }
    @media (prefers-reduced-motion: reduce) {
      .sr { opacity: 1; transform: none; transition: none; }
      .hero__bg { transform: none !important; }
    }

    /* ================================================================
       1. STICKY NAV
       ================================================================ */
    .nav {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 1000;
      padding: 1.2rem 0;
      transition: background 0.4s ease, padding 0.4s ease, backdrop-filter 0.4s ease;
    }
    .nav--scrolled {
      background: rgba(${parseInt(p.bg.slice(1, 3), 16)}, ${parseInt(p.bg.slice(3, 5), 16)}, ${parseInt(p.bg.slice(5, 7), 16)}, 0.92);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      padding: 0.8rem 0;
      border-bottom: 1px solid ${p.divider};
    }
    .nav__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 clamp(1.25rem, 4vw, 2.5rem);
    }
    .nav__brand {
      font-family: 'Playfair Display', serif;
      font-size: 1.3rem;
      font-weight: 400;
      letter-spacing: 0.05em;
      color: ${p.text};
    }
    .nav__links {
      display: flex;
      align-items: center;
      gap: 2.2rem;
      list-style: none;
    }
    .nav__links a {
      font-family: 'Raleway', sans-serif;
      font-size: 0.75rem;
      font-weight: 400;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: ${p.textMuted};
      transition: color 0.3s ease;
    }
    .nav__links a:hover { color: ${p.accent}; }
    .nav__cta {
      font-family: 'Raleway', sans-serif;
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: ${p.accent} !important;
      border: 1px solid ${p.accent};
      padding: 0.55rem 1.4rem;
      transition: background 0.3s ease, color 0.3s ease;
    }
    .nav__cta:hover {
      background: ${p.accent};
      color: ${p.bg} !important;
    }
    /* Mobile hamburger */
    .nav__toggle {
      display: none;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
    }
    .nav__toggle span {
      display: block;
      width: 22px;
      height: 1px;
      background: ${p.text};
      margin: 5px 0;
      transition: transform 0.3s ease, opacity 0.3s ease;
    }
    .nav__toggle.active span:nth-child(1) { transform: rotate(45deg) translate(4px, 4px); }
    .nav__toggle.active span:nth-child(2) { opacity: 0; }
    .nav__toggle.active span:nth-child(3) { transform: rotate(-45deg) translate(4px, -4px); }

    @media (max-width: 768px) {
      .nav__links { display: none; }
      .nav__links.open {
        display: flex;
        flex-direction: column;
        position: absolute;
        top: 100%;
        left: 0; right: 0;
        background: ${p.bg};
        border-bottom: 1px solid ${p.divider};
        padding: 2rem;
        gap: 1.5rem;
      }
      .nav__toggle { display: block; }
    }

    /* ================================================================
       2. HERO
       ================================================================ */
    .hero {
      position: relative;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      overflow: hidden;
    }
    .hero__bg {
      position: absolute;
      inset: -10%;
      background-size: cover;
      background-position: center;
      will-change: transform;
    }
    .hero__overlay {
      position: absolute;
      inset: 0;
      background: ${p.heroOverlay};
    }
    .hero__content {
      position: relative;
      z-index: 2;
      padding: 120px clamp(1.5rem, 5vw, 3rem) 40px;
      max-width: 900px;
    }
    @media (max-width: 768px) {
      .hero__content { padding-top: 100px; }
      .hero h1 { font-size: clamp(1.8rem, 5vw, 2.8rem); }
    }
    .hero__label {
      font-family: 'Raleway', sans-serif;
      font-size: 0.7rem;
      font-weight: 400;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: ${p.accent};
      margin-bottom: 1.5rem;
    }
    .hero h1 {
      color: ${p.text};
      margin-bottom: 1.2rem;
      text-transform: uppercase;
    }
    .hero__tagline {
      font-family: 'Raleway', sans-serif;
      font-size: clamp(1rem, 1.5vw + 0.3rem, 1.25rem);
      font-weight: 200;
      letter-spacing: 0.08em;
      color: ${p.textMuted};
      margin-bottom: 1.5rem;
    }
    .hero__stars {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.3rem;
      margin-bottom: 2.5rem;
      opacity: 0.85;
    }
    .hero__stars span {
      font-family: 'Raleway', sans-serif;
      font-size: 0.8rem;
      font-weight: 300;
      letter-spacing: 0.05em;
      color: ${p.textMuted};
      margin-left: 0.6rem;
    }
    .hero__buttons {
      display: flex;
      gap: 1.2rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-block;
      font-family: 'Raleway', sans-serif;
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 0.9rem 2.2rem;
      border: 1px solid ${p.accent};
      color: ${p.accent};
      transition: background 0.35s ease, color 0.35s ease, transform 0.35s ease;
      cursor: pointer;
      background: transparent;
    }
    .btn:hover {
      background: ${p.accent};
      color: ${p.bg};
      transform: translateY(-1px);
    }
    .btn--filled {
      background: ${p.accent};
      color: ${p.bg};
    }
    .btn--filled:hover {
      background: ${p.accentHover};
      border-color: ${p.accentHover};
    }

    /* ================================================================
       3. INTRO STRIP
       ================================================================ */
    .intro {
      padding: clamp(3rem, 6vw, 5rem) 0;
      text-align: center;
      background: ${p.bg};
    }
    .intro__lines {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .intro__line {
      width: 60px;
      height: 1px;
      background: ${p.accent};
    }
    .intro__diamond {
      width: 6px;
      height: 6px;
      background: ${p.accent};
      transform: rotate(45deg);
      flex-shrink: 0;
    }
    .intro__text {
      font-family: 'Playfair Display', serif;
      font-style: italic;
      font-weight: 400;
      font-size: clamp(1.1rem, 2vw + 0.3rem, 1.5rem);
      color: ${p.textMuted};
      max-width: 700px;
      margin: 0 auto;
      line-height: 1.7;
    }
    .intro__lines--bottom {
      margin-top: 2rem;
      margin-bottom: 0;
    }

    /* ================================================================
       4. ABOUT / OUR STORY — split screen
       ================================================================ */
    .about {
      background: ${p.bgAlt};
    }
    .about__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
      min-height: 600px;
    }
    .about__image {
      position: relative;
      overflow: hidden;
    }
    .about__image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .about__text {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(3rem, 6vw, 6rem);
    }
    .about__text .label { margin-bottom: 1rem; }
    .about__text h2 { margin-bottom: 1.5rem; }
    .about__text .gold-line--left { margin-bottom: 2rem; }
    .about__text p {
      color: ${p.textMuted};
      margin-bottom: 2rem;
    }
    .about__link {
      font-family: 'Raleway', sans-serif;
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${p.accent};
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: gap 0.3s ease;
    }
    .about__link:hover { gap: 0.9rem; }
    .about__link svg {
      width: 16px;
      height: 16px;
      stroke: ${p.accent};
      fill: none;
      stroke-width: 1.5;
    }

    @media (max-width: 768px) {
      .about__grid {
        grid-template-columns: 1fr;
        min-height: auto;
      }
      .about__image { min-height: 350px; }
    }

    /* ================================================================
       5. EXPERIENCE / HIGHLIGHTS
       ================================================================ */
    .experience {
      background: ${p.bg};
    }
    .experience__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
    }
    .exp-card {
      border: 1px solid ${p.cardBorder};
      padding: 2.5rem 2rem;
      text-align: center;
      transition: border-color 0.4s ease, box-shadow 0.4s ease;
      background: transparent;
    }
    .exp-card:hover {
      border-color: ${p.accent};
      box-shadow: 0 0 30px rgba(${parseInt(p.accent.slice(1, 3), 16)}, ${parseInt(p.accent.slice(3, 5), 16)}, ${parseInt(p.accent.slice(5, 7), 16)}, 0.08);
    }
    .exp-card__icon {
      width: 40px;
      height: 40px;
      margin: 0 auto 1.5rem;
    }
    .exp-card__icon svg { width: 100%; height: 100%; }
    .exp-card h3 {
      margin-bottom: 1rem;
      font-size: 1.15rem;
    }
    .exp-card p {
      color: ${p.textMuted};
      font-size: 0.9rem;
      line-height: 1.7;
    }

    /* ================================================================
       6. PHOTO GALLERY
       ================================================================ */
    .gallery {
      background: ${p.bg};
      padding-top: 0;
    }
    .gallery__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 4px;
    }
    .gallery__item {
      position: relative;
      overflow: hidden;
      aspect-ratio: 4/3;
    }
    .gallery__item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s ease;
    }
    .gallery__item::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(${parseInt(p.accent.slice(1, 3), 16)}, ${parseInt(p.accent.slice(3, 5), 16)}, ${parseInt(p.accent.slice(5, 7), 16)}, 0);
      transition: background 0.4s ease;
    }
    .gallery__item:hover img { transform: scale(1.04); }
    .gallery__item:hover::after {
      background: rgba(${parseInt(p.accent.slice(1, 3), 16)}, ${parseInt(p.accent.slice(3, 5), 16)}, ${parseInt(p.accent.slice(5, 7), 16)}, 0.1);
    }
    /* Full-width single photo banner */
    .gallery--single {
      position: relative;
      height: 450px;
      overflow: hidden;
    }
    .gallery--single img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .gallery--single .gallery__parallax-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(${parseInt(p.bg.slice(1, 3), 16)}, ${parseInt(p.bg.slice(3, 5), 16)}, ${parseInt(p.bg.slice(5, 7), 16)}, 0.3) 0%, rgba(${parseInt(p.bg.slice(1, 3), 16)}, ${parseInt(p.bg.slice(3, 5), 16)}, ${parseInt(p.bg.slice(5, 7), 16)}, 0.6) 100%);
    }

    /* ================================================================
       7. FEATURED REVIEW
       ================================================================ */
    .featured-review {
      background: ${p.bgAlt};
      text-align: center;
    }
    .featured-review__quote-mark {
      font-family: 'Playfair Display', serif;
      font-size: 5rem;
      line-height: 1;
      color: ${p.accent};
      opacity: 0.4;
      margin-bottom: -1rem;
    }
    .featured-review__text {
      font-family: 'Playfair Display', serif;
      font-style: italic;
      font-weight: 400;
      font-size: clamp(1.2rem, 2.5vw + 0.3rem, 1.8rem);
      color: ${p.text};
      max-width: 800px;
      margin: 0 auto 2rem;
      line-height: 1.6;
    }
    .featured-review__author {
      font-family: 'Raleway', sans-serif;
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: ${p.textMuted};
      margin-bottom: 0.75rem;
    }
    .featured-review__stars {
      display: flex;
      justify-content: center;
      gap: 0.2rem;
    }

    /* ================================================================
       8. REVIEWS GRID
       ================================================================ */
    .reviews {
      background: ${p.bg};
    }
    .reviews__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }
    .review-card {
      border: 1px solid ${p.cardBorder};
      padding: 2rem;
      background: transparent;
    }
    .review-card__stars {
      display: flex;
      gap: 0.15rem;
      margin-bottom: 1rem;
    }
    .review-card__text {
      color: ${p.textMuted};
      font-size: 0.92rem;
      line-height: 1.7;
      margin-bottom: 1.2rem;
      font-style: italic;
    }
    .review-card__author {
      font-family: 'Raleway', sans-serif;
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: ${p.accent};
    }

    /* ================================================================
       9. HOURS
       ================================================================ */
    .hours {
      background: ${p.bgAlt};
    }
    .hours__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(2rem, 5vw, 4rem);
      align-items: start;
    }
    .hours__table { width: 100%; }
    .hours__row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.9rem 0;
      border-bottom: 1px solid ${p.divider};
      font-size: 0.92rem;
    }
    .hours__row:last-child { border-bottom: none; }
    .hours__day {
      font-weight: 400;
      letter-spacing: 0.03em;
    }
    .hours__time {
      color: ${p.textMuted};
      font-weight: 300;
    }
    .hours__row--today .hours__day {
      color: ${p.accent};
      font-weight: 500;
    }
    .hours__row--today .hours__time { color: ${p.accent}; }
    .hours__cta-box {
      background: ${p.bg};
      border: 1px solid ${p.cardBorder};
      padding: clamp(2rem, 4vw, 3rem);
      text-align: center;
    }
    .hours__cta-box h3 {
      margin-bottom: 1rem;
      font-size: 1.4rem;
    }
    .hours__cta-box p {
      color: ${p.textMuted};
      margin-bottom: 2rem;
      font-size: 0.92rem;
    }
    .hours__cta-buttons {
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
    }
    @media (max-width: 768px) {
      .hours__grid { grid-template-columns: 1fr; }
    }

    /* ================================================================
       10. CTA BANNER
       ================================================================ */
    .cta-banner {
      position: relative;
      padding: clamp(5rem, 10vw, 8rem) 0;
      text-align: center;
      overflow: hidden;
    }
    .cta-banner__bg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      opacity: 0.12;
    }
    .cta-banner__overlay {
      position: absolute;
      inset: 0;
      background: ${p.bgAlt};
    }
    .cta-banner__content {
      position: relative;
      z-index: 2;
    }
    .cta-banner h2 {
      font-size: clamp(2rem, 4vw + 0.5rem, 3.5rem);
      margin-bottom: 1rem;
    }
    .cta-banner__sub {
      font-family: 'Raleway', sans-serif;
      font-size: 1rem;
      font-weight: 300;
      color: ${p.textMuted};
      margin-bottom: 2.5rem;
      letter-spacing: 0.04em;
    }
    .cta-banner__buttons {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* ================================================================
       11. LOCATION & CONTACT
       ================================================================ */
    .location {
      background: ${p.bg};
    }
    .location__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(2rem, 5vw, 4rem);
      align-items: start;
    }
    .location__map {
      width: 100%;
      aspect-ratio: 4/3;
      border: 1px solid ${p.cardBorder};
    }
    .location__map iframe {
      width: 100%;
      height: 100%;
      border: 0;
    }
    .location__details h3 {
      margin-bottom: 2rem;
      font-size: 1.4rem;
    }
    .location__item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .location__icon {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      margin-top: 0.2rem;
    }
    .location__icon svg {
      width: 100%;
      height: 100%;
      stroke: ${p.textMuted};
      fill: none;
      stroke-width: 1.5;
      transition: stroke 0.3s ease;
    }
    .location__item:hover .location__icon svg { stroke: ${p.accent}; }
    .location__item a {
      color: ${p.textMuted};
      transition: color 0.3s ease;
      font-size: 0.95rem;
    }
    .location__item a:hover { color: ${p.accent}; }
    .location__item span {
      color: ${p.textMuted};
      font-size: 0.95rem;
    }
    @media (max-width: 768px) {
      .location__grid { grid-template-columns: 1fr; }
    }

    /* ================================================================
       12. FAQ ACCORDION
       ================================================================ */
    .faq {
      background: ${p.bgAlt};
    }
    .faq__list {
      max-width: 720px;
      margin: 0 auto;
    }
    .faq__item {
      border-bottom: 1px solid ${p.divider};
    }
    .faq__question {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.4rem 0;
      cursor: pointer;
      background: none;
      border: none;
      width: 100%;
      text-align: left;
      color: ${p.text};
      font-family: 'Playfair Display', serif;
      font-size: 1.05rem;
      font-weight: 400;
      line-height: 1.4;
    }
    .faq__chevron {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      margin-left: 1rem;
      transition: transform 0.3s ease;
    }
    .faq__chevron svg {
      width: 100%;
      height: 100%;
      stroke: ${p.accent};
      fill: none;
      stroke-width: 1.5;
    }
    .faq__item.open .faq__chevron { transform: rotate(180deg); }
    .faq__answer {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.4s ease, padding 0.4s ease;
    }
    .faq__item.open .faq__answer {
      max-height: 300px;
      padding-bottom: 1.4rem;
    }
    .faq__answer p {
      color: ${p.textMuted};
      font-size: 0.92rem;
      line-height: 1.7;
    }

    /* ================================================================
       13. FOOTER
       ================================================================ */
    .footer {
      background: ${p.bg};
      border-top: 1px solid ${p.divider};
      padding: 3rem 0;
      text-align: center;
    }
    .footer__brand {
      font-family: 'Playfair Display', serif;
      font-size: 1.3rem;
      font-weight: 400;
      letter-spacing: 0.05em;
      color: ${p.text};
      margin-bottom: 1rem;
    }
    .footer__credit {
      font-size: 0.78rem;
      color: ${p.textMuted};
      letter-spacing: 0.04em;
    }
    .footer__credit a {
      color: ${p.accent};
      transition: opacity 0.3s ease;
    }
    .footer__credit a:hover { opacity: 0.8; }
  </style>
</head>
<body>

  <!-- ============================================================
       1. STICKY NAV
       ============================================================ -->
  <nav class="nav" id="nav">
    <div class="nav__inner">
      <a href="#" class="nav__brand">${escapeHtml(business.name)}</a>
      <button class="nav__toggle" id="navToggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <ul class="nav__links" id="navLinks">
        <li><a href="#about">Our Story</a></li>
        <li><a href="#reviews">Reviews</a></li>
        <li><a href="#hours">Hours</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><a href="${phoneHref}" class="nav__cta">${business.phone ? 'Reserve' : 'Visit Us'}</a></li>
      </ul>
    </div>
  </nav>

  <!-- ============================================================
       2. HERO
       ============================================================ -->
  <section class="hero" id="hero">
    ${hasHeroPhoto ? `<div class="hero__bg" id="heroBg" style="background-image:url('${escapeHtml(heroPhotoUrl)}');"></div>` : ''}
    <div class="hero__overlay"></div>
    <div class="hero__content">
      <div class="hero__label">${escapeHtml(business.category || 'Restaurant')}</div>
      <h1>${escapeHtml(business.name)}</h1>
      <p class="hero__tagline">${escapeHtml(tagline)}</p>
      <div class="hero__stars">
        ${starsHtml}
        <span>${business.rating} stars &middot; ${business.reviewCount} reviews</span>
      </div>
      <div class="hero__buttons">
        <a href="${phoneHref}" class="btn btn--filled">Reserve a Table</a>
        <a href="#about" class="btn">Our Story</a>
      </div>
    </div>
  </section>

  <!-- ============================================================
       3. INTRO STRIP
       ============================================================ -->
  <section class="intro sr">
    <div class="container">
      <div class="intro__lines">
        <span class="intro__line"></span>
        <span class="intro__diamond"></span>
        <span class="intro__line"></span>
      </div>
      <p class="intro__text">${escapeHtml(business.description || tagline)}</p>
      <div class="intro__lines intro__lines--bottom">
        <span class="intro__line"></span>
        <span class="intro__diamond"></span>
        <span class="intro__line"></span>
      </div>
    </div>
  </section>

  <!-- ============================================================
       4. ABOUT / OUR STORY
       ============================================================ -->
  <section class="about section-pad" id="about">
    <div class="about__grid">
      ${aboutPhoto ? `<div class="about__image sr"><img src="${escapeHtml(aboutPhoto)}" alt="${escapeHtml(business.name)} ambiance" loading="lazy"></div>` : ''}
      <div class="about__text sr">
        <span class="label">Our Story</span>
        <h2>A Passion for<br>Exceptional Dining</h2>
        <div class="gold-line gold-line--left"></div>
        <p>${escapeHtml(aboutText)}</p>
        <a href="#contact" class="about__link">
          Contact Us
          <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </div>
    </div>
  </section>

  <!-- ============================================================
       5. EXPERIENCE / HIGHLIGHTS
       ============================================================ -->
  <section class="experience section-pad" id="experience">
    <div class="container">
      <div class="section-header sr">
        <span class="label">The Experience</span>
        <h2>What Awaits You</h2>
        <div class="gold-line"></div>
      </div>
      <div class="experience__grid">
        ${experienceCards.map((card, i) => `
        <div class="exp-card sr" style="transition-delay:${i * 0.1}s">
          <div class="exp-card__icon">${card.icon}</div>
          <h3>${escapeHtml(card.title)}</h3>
          <p>${escapeHtml(card.desc)}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- ============================================================
       6. PHOTO GALLERY
       ============================================================ -->
  ${galleryPhotos.length > 1 ? `
  <section class="gallery section-pad" id="gallery">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Gallery</span>
        <h2>A Glimpse Inside</h2>
        <div class="gold-line"></div>
      </div>
    </div>
    <div class="container--wide" style="padding:0 4px;">
      <div class="gallery__grid sr">
        ${galleryPhotos.map((photo, i) => `
        <div class="gallery__item">
          <img src="${escapeHtml(photo)}" alt="${escapeHtml(business.name)} photo ${i + 1}" loading="lazy">
        </div>`).join('')}
      </div>
    </div>
  </section>` : galleryPhotos.length === 1 ? `
  <section class="gallery section-pad" id="gallery">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Gallery</span>
        <h2>A Glimpse Inside</h2>
        <div class="gold-line"></div>
      </div>
    </div>
    <div class="gallery--single sr">
      <img src="${escapeHtml(galleryPhotos[0])}" alt="${escapeHtml(business.name)}" loading="lazy">
      <div class="gallery__parallax-overlay"></div>
    </div>
  </section>` : ''}

  <!-- ============================================================
       7. FEATURED REVIEW
       ============================================================ -->
  ${featuredReview ? `
  <section class="featured-review section-pad">
    <div class="container sr">
      <div class="featured-review__quote-mark">&ldquo;</div>
      <p class="featured-review__text">${escapeHtml(truncate(featuredReview.text, 250))}</p>
      <p class="featured-review__author">${escapeHtml(featuredReview.author)}</p>
      <div class="featured-review__stars">${starsSVG(featuredReview.rating, p)}</div>
    </div>
  </section>` : ''}

  <!-- ============================================================
       8. REVIEWS GRID
       ============================================================ -->
  ${gridReviews.length > 0 ? `
  <section class="reviews section-pad" id="reviews">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Guest Reviews</span>
        <h2>What Our Guests Say</h2>
        <div class="gold-line"></div>
      </div>
      <div class="reviews__grid">
        ${gridReviews.map((r, i) => `
        <div class="review-card sr" style="transition-delay:${i * 0.08}s">
          <div class="review-card__stars">${starsSVG(r.rating, p)}</div>
          <p class="review-card__text">&ldquo;${escapeHtml(truncate(r.text, 180))}&rdquo;</p>
          <p class="review-card__author">${escapeHtml(r.author)}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>` : ''}

  <!-- ============================================================
       9. HOURS
       ============================================================ -->
  ${hasHours ? `
  <section class="hours section-pad" id="hours">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Visit Us</span>
        <h2>Hours of Operation</h2>
        <div class="gold-line"></div>
      </div>
      <div class="hours__grid">
        <div class="hours__table sr">
          ${daysOrder.map(day => {
            const time = business.hours[day] || 'Closed';
            const isToday = day === todayName;
            return `<div class="hours__row${isToday ? ' hours__row--today' : ''}">
              <span class="hours__day">${day}</span>
              <span class="hours__time">${escapeHtml(time)}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="hours__cta-box sr">
          <h3>Plan Your Visit</h3>
          <p>We look forward to welcoming you. Reservations are recommended for the best experience.</p>
          <div class="hours__cta-buttons">
            <a href="${phoneHref}" class="btn btn--filled">${escapeHtml(phoneDisplay)}</a>
            <a href="${escapeHtml(business.googleMapsUrl || '#')}" class="btn" target="_blank" rel="noopener">Get Directions</a>
          </div>
        </div>
      </div>
    </div>
  </section>` : ''}

  <!-- ============================================================
       10. CTA BANNER
       ============================================================ -->
  <section class="cta-banner">
    ${hasHeroPhoto ? `<div class="cta-banner__bg" style="background-image:url('${escapeHtml(heroPhotoUrl)}');"></div>` : ''}
    <div class="cta-banner__overlay"></div>
    <div class="cta-banner__content container sr">
      <span class="label" style="margin-bottom:1rem;">Experience</span>
      <h2>Experience ${escapeHtml(business.name)}</h2>
      <p class="cta-banner__sub">An evening you will not soon forget</p>
      <div class="cta-banner__buttons">
        <a href="${phoneHref}" class="btn btn--filled">Reserve a Table</a>
        ${business.email ? `<a href="mailto:${escapeHtml(business.email)}" class="btn">Send Inquiry</a>` : ''}
      </div>
    </div>
  </section>

  <!-- ============================================================
       11. LOCATION & CONTACT
       ============================================================ -->
  <section class="location section-pad" id="contact">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Find Us</span>
        <h2>Location &amp; Contact</h2>
        <div class="gold-line"></div>
      </div>
      <div class="location__grid">
        <div class="location__map sr">
          <iframe src="${escapeHtml(mapEmbedUrl)}" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map showing ${escapeHtml(business.name)} location"></iframe>
        </div>
        <div class="location__details sr">
          <h3>Get in Touch</h3>
          ${business.address ? `
          <div class="location__item">
            <div class="location__icon"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg></div>
            <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener">${escapeHtml(business.address)}</a>
          </div>` : ''}
          ${business.phone ? `
          <div class="location__item">
            <div class="location__icon"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg></div>
            <a href="${phoneHref}">${escapeHtml(phoneDisplay)}</a>
          </div>` : ''}
          ${business.email ? `
          <div class="location__item">
            <div class="location__icon"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div>
            <a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a>
          </div>` : ''}
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================================
       12. FAQ ACCORDION
       ============================================================ -->
  <section class="faq section-pad" id="faq">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Common Questions</span>
        <h2>Frequently Asked</h2>
        <div class="gold-line"></div>
      </div>
      <div class="faq__list">
        ${faqs.map((faq, i) => `
        <div class="faq__item sr" style="transition-delay:${i * 0.06}s">
          <button class="faq__question" aria-expanded="false">
            <span>${escapeHtml(faq.q)}</span>
            <span class="faq__chevron"><svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></span>
          </button>
          <div class="faq__answer">
            <p>${escapeHtml(faq.a)}</p>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- ============================================================
       13. FOOTER
       ============================================================ -->
  <footer class="footer">
    <div class="container">
      <p class="footer__brand">${escapeHtml(business.name)}</p>
      <p class="footer__credit">Website crafted by <a href="${escapeHtml(brandUrl)}" target="_blank" rel="noopener">${escapeHtml(brandName)}</a></p>
    </div>
  </footer>

  <!-- ============================================================
       SCRIPTS
       ============================================================ -->
  <script>
    (function() {
      'use strict';

      /* -- Sticky nav scroll behaviour -- */
      const nav = document.getElementById('nav');
      let lastScroll = 0;
      function handleNavScroll() {
        const scrollY = window.scrollY || window.pageYOffset;
        if (scrollY > 60) {
          nav.classList.add('nav--scrolled');
        } else {
          nav.classList.remove('nav--scrolled');
        }
        lastScroll = scrollY;
      }
      window.addEventListener('scroll', handleNavScroll, { passive: true });

      /* -- Mobile nav toggle -- */
      const toggle = document.getElementById('navToggle');
      const links = document.getElementById('navLinks');
      if (toggle && links) {
        toggle.addEventListener('click', function() {
          toggle.classList.toggle('active');
          links.classList.toggle('open');
        });
        links.querySelectorAll('a').forEach(function(a) {
          a.addEventListener('click', function() {
            toggle.classList.remove('active');
            links.classList.remove('open');
          });
        });
      }

      /* -- Scroll reveal with IntersectionObserver -- */
      var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.sr').forEach(function(el) {
          observer.observe(el);
        });
      } else {
        document.querySelectorAll('.sr').forEach(function(el) {
          el.classList.add('visible');
        });
      }

      /* -- Subtle parallax on hero background -- */
      var heroBg = document.getElementById('heroBg');
      if (heroBg && !prefersReduced) {
        var ticking = false;
        window.addEventListener('scroll', function() {
          if (!ticking) {
            window.requestAnimationFrame(function() {
              var scrollY = window.scrollY || window.pageYOffset;
              if (scrollY < window.innerHeight * 1.5) {
                heroBg.style.transform = 'translateY(' + (scrollY * 0.25) + 'px) scale(1.1)';
              }
              ticking = false;
            });
            ticking = true;
          }
        }, { passive: true });
      }

      /* -- FAQ accordion -- */
      document.querySelectorAll('.faq__question').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var item = btn.parentElement;
          var isOpen = item.classList.contains('open');
          // Close all
          document.querySelectorAll('.faq__item.open').forEach(function(el) {
            el.classList.remove('open');
            el.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
          });
          // Toggle current
          if (!isOpen) {
            item.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
          }
        });
      });

    })();
  </script>

</body>
</html>`;
}
