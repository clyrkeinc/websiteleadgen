// ---------------------------------------------------------------------------
// Fast Food Landing Page Template — ZB Media Group
// Inspired by Pretty Patty (prettypatty.ch) — bold, vibrant, energetic.
// Generates a complete, standalone HTML page for quick-service restaurants.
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

// -- Content helpers --------------------------------------------------------

function buildTagline(business) {
  const city = extractCity(business.address);
  const cat = (business.category || '').toLowerCase();

  if (/burger|smash/.test(cat)) return `The Best Burgers in ${city}. Period.`;
  if (/pizza/.test(cat)) return `Fresh Slices, Good Times in ${city}`;
  if (/chicken|wing/.test(cat)) return `Crispy, Juicy, Legendary in ${city}`;
  if (/taco|mexican|burrito/.test(cat)) return `Bold Flavours, Big Vibes in ${city}`;
  if (/asian|chinese|japanese|korean|thai|vietnamese|sushi|ramen|noodle/.test(cat)) return `Fast, Fresh & Flavour-Packed in ${city}`;
  if (/fast food|quick service/.test(cat)) return `Fresh, Fast & Always Fire in ${city}`;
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

function starsSVG(rating, color) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.3;
  const empty = 5 - full - (half ? 1 : 0);
  let svg = '';

  const fullStar = `<svg width="24" height="24" viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  const halfStar = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hg"><stop offset="50%" stop-color="${color}"/><stop offset="50%" stop-color="#DDD"/></linearGradient></defs><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#hg)"/></svg>`;
  const emptyStar = `<svg width="24" height="24" viewBox="0 0 24 24" fill="#DDD" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

  for (let i = 0; i < full; i++) svg += fullStar;
  if (half) svg += halfStar;
  for (let i = 0; i < empty; i++) svg += emptyStar;
  return svg;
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
    { pattern: /fresh|quality|real|ingredient/,         icon: 'leaf',    title: 'Real Ingredients',       desc: 'No shortcuts. Fresh, quality ingredients in every order.' },
    { pattern: /fast|quick|efficient|minute/,           icon: 'bolt',    title: 'Lightning Fast',         desc: 'In and out. Your food is ready before you know it.' },
    { pattern: /crispy|juicy|flavour|flavor|seasoned/,  icon: 'fire',    title: 'Packed with Flavour',    desc: 'Every bite is seasoned to perfection and full of flavour.' },
    { pattern: /friendly|chill|vibe|atmosphere|fun/,    icon: 'smile',   title: 'Good Vibes Only',        desc: 'Great music, friendly crew, and a spot you want to hang at.' },
    { pattern: /family|kids|group/,                     icon: 'people',  title: 'Crew-Friendly',          desc: 'Bring the whole squad. Everyone finds something they love.' },
    { pattern: /value|affordable|price|portion|generous/,icon: 'tag',    title: 'Unbeatable Value',       desc: 'Big portions, small prices. Your wallet will thank you.' },
    { pattern: /clean|spotless|hygienic/,               icon: 'sparkle', title: 'Squeaky Clean',          desc: 'A spotless space because you deserve nothing less.' },
    { pattern: /consistent|always|every time/,          icon: 'check',   title: 'Always Consistent',      desc: 'Same fire quality, every single visit. Count on it.' },
  ];

  const matched = possible.filter(p => p.pattern.test(allText));

  const defaults = [
    { icon: 'fire',   title: 'Flavour First',      desc: 'Every recipe is crafted for maximum flavour impact.' },
    { icon: 'bolt',   title: 'Fast & Fresh',        desc: 'Quick service, never at the expense of quality.' },
    { icon: 'people', title: 'Community Favourite',  desc: 'A trusted spot the neighbourhood keeps coming back to.' },
    { icon: 'tag',    title: 'Great Value',          desc: 'Premium food at prices that make sense.' },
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

  const iconSVGs = {
    leaf:    `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 019.8 6.9C15.5 4.9 17 3.5 17 3.5s1 1.5 1 7.2a7 7 0 01-7 9.3z"/><path d="M11 20V10"/></svg>`,
    bolt:    `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    fire:    `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12c2-2.96 0-7-1-8 0 3.04-4 6.5-4 8a5 5 0 0010 0c0-1.5-2-5-5-8z"/></svg>`,
    smile:   `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
    people:  `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>`,
    tag:     `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z"/><path d="M19 15l.88 2.12L22 18l-2.12.88L19 21l-.88-2.12L16 18l2.12-.88L19 15z"/></svg>`,
    check:   `<svg viewBox="0 0 24 24" fill="none" stroke="${pal.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  };

  return cards.map(c => ({
    icon: iconSVGs[c.icon] || iconSVGs.fire,
    title: c.title,
    desc: c.desc,
  }));
}

// -- Featured review selector ------------------------------------------------

function pickFeaturedReview(reviews) {
  const candidates = (reviews || []).filter(r => r.text && r.text.length > 50 && r.rating >= 4);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.text.length - a.text.length;
  });
  return candidates[0];
}

// -- FAQ builder for fast food -----------------------------------------------

function buildFAQs(business) {
  const name = business.name;
  return [
    { q: 'Do you deliver?', a: `Yes! ${name} offers delivery options. Call us or check your favourite delivery app to place an order.` },
    { q: 'Can I order online?', a: `We\'re working on making online ordering easier. In the meantime, give us a call to place your order ahead of time.` },
    { q: 'Do you have a drive-through?', a: `Please contact ${name} directly for information about drive-through availability at our location.` },
    { q: 'Do you cater for events?', a: `Absolutely! ${name} offers catering for events big and small. Reach out to discuss your next party or gathering.` },
    { q: 'What are your most popular items?', a: `Our regulars have their go-to orders! Check our reviews or ask our crew when you stop in for personal recommendations.` },
  ];
}

// -- Main generator ----------------------------------------------------------

export default function generateLandingPageFastFood(business, config) {
  const p = getPaletteFastFood(business.category);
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
  const showGallery = galleryPhotos.length >= 1;
  const aboutPhoto = allPhotos[1] || allPhotos[0] || '';

  // Map embed
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address || business.name)}`;

  // Content
  const tagline = buildTagline(business);
  const aboutText = buildAboutText(business);
  const starsHtml = starsSVG(business.rating, p.secondary);
  const city = extractCity(business.address);

  // Phone
  const phoneHref = business.phone ? `tel:${business.phone.replace(/[^+\d]/g, '')}` : '#';
  const phoneDisplay = business.phone || 'Call Us';

  // Reviews
  const allDisplayReviews = (business.reviews || [])
    .filter(r => r.text && r.text.length > 15)
    .slice(0, 6);
  const featuredReview = pickFeaturedReview(business.reviews);
  const gridReviews = featuredReview
    ? allDisplayReviews.filter(r => r !== featuredReview).slice(0, 4)
    : allDisplayReviews.slice(0, 4);

  // Stats
  const daysOpen = business.hours ? Object.keys(business.hours).length : 7;

  // Cards
  const whyCards = buildWhyDifferentCards(business, p);

  // FAQs
  const faqs = buildFAQs(business);

  // Hours
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hasHours = business.hours && Object.keys(business.hours).length > 0;

  // Marquee text
  const marqueeBase = `FRESH &bull; FAST &bull; DELICIOUS &bull; ${escapeHtml(business.name).toUpperCase()} &bull; `;
  const marqueeContent = (marqueeBase).repeat(8);

  // Category label for CTA
  const catLabel = (business.category || 'food').toLowerCase().replace(/restaurant/i, '').trim() || 'food';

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
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    /* ================================================================
       FAST FOOD TEMPLATE — BOLD & VIBRANT
       ================================================================ */

    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    :root {
      --primary: ${p.primary};
      --secondary: ${p.secondary};
      --accent: ${p.accent};
      --bg: ${p.bg};
      --bg-alt: ${p.bgAlt};
      --dark: ${p.dark};
      --text: ${p.text};
      --text-muted: ${p.textMuted};
      --white: ${p.white};
      --card-bg: ${p.cardBg};
      --card-border: ${p.cardBorder};
      --marquee-bg: ${p.marqueeBg};
      --marquee-text: ${p.marqueeText};
      --stat-bg: ${p.statBg};
      --stat-text: ${p.statText};
      --cta-bg: ${p.ctaBg};
      --cta-text: ${p.ctaText};
      --footer-bg: ${p.footerBg};
      --footer-text: ${p.footerText};
      --radius: 16px;
      --radius-sm: 10px;
      --radius-pill: 999px;
      --font-head: 'Space Grotesk', sans-serif;
      --font-body: 'Inter', sans-serif;
      --shadow: 0 4px 24px rgba(0,0,0,0.10);
      --shadow-lg: 0 8px 40px rgba(0,0,0,0.14);
    }

    html { scroll-behavior: smooth; }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
      .marquee__inner { animation: none !important; }
    }

    body {
      font-family: var(--font-body);
      color: var(--text);
      background: var(--bg);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    img { max-width: 100%; height: auto; display: block; }
    a { color: inherit; text-decoration: none; }

    .container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* --- Scroll Reveal --- */
    .reveal {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.7s ease, transform 0.7s ease;
    }
    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* ================================================================
       1. STICKY NAV
       ================================================================ */

    .nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      background: var(--white);
      box-shadow: 0 2px 16px rgba(0,0,0,0.08);
      transition: background 0.3s, box-shadow 0.3s;
    }
    .nav__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 70px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }
    .nav__brand {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.5rem;
      color: var(--primary);
      letter-spacing: -0.02em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }
    .nav__links {
      display: flex;
      align-items: center;
      gap: 28px;
      list-style: none;
    }
    .nav__links a {
      font-family: var(--font-head);
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text);
      transition: color 0.2s;
    }
    .nav__links a:hover { color: var(--primary); }
    .nav__cta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 24px;
      background: var(--cta-bg);
      color: var(--cta-text) !important;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.95rem;
      border-radius: var(--radius-pill);
      transition: transform 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .nav__cta:hover { transform: scale(1.05); box-shadow: var(--shadow); }

    /* Hamburger */
    .nav__hamburger {
      display: none;
      flex-direction: column;
      justify-content: center;
      gap: 5px;
      width: 36px;
      height: 36px;
      cursor: pointer;
      background: none;
      border: none;
      padding: 4px;
    }
    .nav__hamburger span {
      display: block;
      width: 100%;
      height: 3px;
      background: var(--dark);
      border-radius: 2px;
      transition: transform 0.3s, opacity 0.3s;
    }
    .nav__hamburger.active span:nth-child(1) { transform: translateY(8px) rotate(45deg); }
    .nav__hamburger.active span:nth-child(2) { opacity: 0; }
    .nav__hamburger.active span:nth-child(3) { transform: translateY(-8px) rotate(-45deg); }

    /* Mobile panel */
    .nav__mobile {
      display: none;
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--white);
      z-index: 999;
      padding: 40px 24px;
      flex-direction: column;
      gap: 20px;
    }
    .nav__mobile.open { display: flex; }
    .nav__mobile a {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.3rem;
      color: var(--text);
      padding: 12px 0;
      border-bottom: 2px solid var(--bg-alt);
      transition: color 0.2s;
    }
    .nav__mobile a:hover { color: var(--primary); }
    .nav__mobile .nav__cta {
      text-align: center;
      justify-content: center;
      margin-top: 12px;
      font-size: 1.1rem;
      padding: 14px 32px;
    }

    @media (max-width: 768px) {
      .nav__links { display: none; }
      .nav__hamburger { display: flex; }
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
      padding: 120px 24px 80px;
      overflow: hidden;
      background: ${hasHeroPhoto ? `url('${escapeHtml(heroPhotoUrl)}') center/cover no-repeat` : `linear-gradient(135deg, ${p.heroBg} 0%, ${p.primary} 100%)`};
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      background: ${hasHeroPhoto ? p.heroOverlay : 'rgba(0,0,0,0.15)'};
      z-index: 1;
    }
    .hero__content {
      position: relative;
      z-index: 2;
      max-width: 800px;
    }
    .hero__badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--secondary);
      color: var(--white);
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1rem;
      padding: 8px 20px;
      border-radius: var(--radius-pill);
      margin-bottom: 24px;
    }
    .hero__badge svg { flex-shrink: 0; }
    .hero__title {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: clamp(2.8rem, 7vw, 5.5rem);
      color: var(--white);
      line-height: 1.05;
      letter-spacing: -0.03em;
      margin-bottom: 16px;
      text-transform: uppercase;
    }
    .hero__tagline {
      font-family: var(--font-body);
      font-size: clamp(1.1rem, 2.5vw, 1.5rem);
      color: rgba(255,255,255,0.9);
      font-weight: 500;
      margin-bottom: 36px;
    }
    .hero__stars {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 32px;
    }
    .hero__stars svg { filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3)); }
    .hero__buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      justify-content: center;
    }
    .btn-hero {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 16px 36px;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.1rem;
      border-radius: var(--radius-pill);
      transition: transform 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border: 3px solid transparent;
    }
    .btn-hero:hover { transform: scale(1.06); box-shadow: var(--shadow-lg); }
    .btn-hero--primary {
      background: var(--secondary);
      color: var(--white);
    }
    .btn-hero--outline {
      background: transparent;
      border-color: var(--white);
      color: var(--white);
    }
    .btn-hero--outline:hover { background: rgba(255,255,255,0.15); }

    /* ================================================================
       3. MARQUEE STRIP
       ================================================================ */

    .marquee {
      background: var(--marquee-bg);
      padding: 14px 0;
      overflow: hidden;
      white-space: nowrap;
    }
    .marquee__inner {
      display: inline-flex;
      animation: marqueeScroll 25s linear infinite;
    }
    .marquee__text {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--marquee-text);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      padding: 0 12px;
    }
    @keyframes marqueeScroll {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }

    /* ================================================================
       4. STATS BAR
       ================================================================ */

    .stats {
      padding: 60px 0;
      background: var(--bg);
    }
    .stats__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
    }
    .stat-card {
      background: var(--stat-bg);
      border-radius: var(--radius);
      padding: 32px 24px;
      text-align: center;
      border: 3px solid transparent;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .stat-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
    .stat-card__number {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 3rem;
      color: var(--stat-text);
      line-height: 1.1;
    }
    .stat-card__label {
      font-family: var(--font-head);
      font-weight: 600;
      font-size: 1rem;
      color: var(--stat-text);
      opacity: 0.85;
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    /* ================================================================
       5. ABOUT
       ================================================================ */

    .about {
      padding: 80px 0;
      background: var(--bg-alt);
    }
    .about__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 48px;
      align-items: center;
    }
    .about__img-wrap {
      position: relative;
    }
    .about__img {
      width: 100%;
      aspect-ratio: 1/1;
      object-fit: cover;
      border-radius: 50%;
      border: 6px solid var(--primary);
      box-shadow: var(--shadow-lg);
    }
    .about__img-placeholder {
      width: 100%;
      aspect-ratio: 1/1;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      border: 6px solid var(--accent);
    }
    .about__img-placeholder span {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 3rem;
      color: var(--white);
      text-transform: uppercase;
    }
    .about__sticker {
      position: absolute;
      bottom: -10px;
      right: -10px;
      background: var(--secondary);
      color: var(--white);
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.85rem;
      padding: 12px 20px;
      border-radius: var(--radius-pill);
      transform: rotate(6deg);
      box-shadow: var(--shadow);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .about__text { }
    .about__label {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--primary);
      margin-bottom: 12px;
    }
    .about__title {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--text);
      line-height: 1.1;
      margin-bottom: 20px;
    }
    .about__desc {
      font-size: 1.1rem;
      color: var(--text-muted);
      line-height: 1.7;
      margin-bottom: 24px;
    }
    .about__cta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 14px 32px;
      background: var(--primary);
      color: var(--white);
      font-family: var(--font-head);
      font-weight: 700;
      border-radius: var(--radius-pill);
      transition: transform 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .about__cta:hover { transform: scale(1.05); box-shadow: var(--shadow); }

    @media (max-width: 768px) {
      .about__grid { grid-template-columns: 1fr; text-align: center; }
      .about__img-wrap { max-width: 300px; margin: 0 auto; }
      .about__sticker { right: 0; bottom: -5px; }
    }

    /* ================================================================
       6. WHY DIFFERENT CARDS
       ================================================================ */

    .why {
      padding: 80px 0;
      background: var(--bg);
    }
    .section-label {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--primary);
      text-align: center;
      margin-bottom: 12px;
    }
    .section-title {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--text);
      text-align: center;
      margin-bottom: 48px;
      line-height: 1.1;
    }
    .why__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;
    }
    .why-card {
      background: var(--card-bg);
      border-radius: var(--radius);
      padding: 32px 28px;
      border: 3px solid var(--card-border);
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .why-card:hover { transform: translateY(-6px) scale(1.02); box-shadow: var(--shadow-lg); }
    .why-card__icon {
      width: 56px;
      height: 56px;
      background: ${p.primary}15;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
    }
    .why-card__icon svg { width: 28px; height: 28px; }
    .why-card__title {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.25rem;
      color: var(--text);
      margin-bottom: 8px;
    }
    .why-card__desc {
      font-size: 0.95rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    /* ================================================================
       7. GALLERY
       ================================================================ */

    .gallery {
      padding: 80px 0;
      background: var(--bg-alt);
    }
    .gallery__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }
    .gallery__item {
      border-radius: var(--radius);
      overflow: hidden;
      border: 4px solid var(--primary);
      box-shadow: var(--shadow);
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .gallery__item:hover { transform: scale(1.04); box-shadow: var(--shadow-lg); }
    .gallery__item img {
      width: 100%;
      aspect-ratio: 4/3;
      object-fit: cover;
      display: block;
    }

    /* ================================================================
       8. FEATURED REVIEW
       ================================================================ */

    .featured-review {
      padding: 80px 0;
      background: var(--primary);
      position: relative;
      overflow: hidden;
    }
    .featured-review::before {
      content: '';
      position: absolute;
      width: 400px;
      height: 400px;
      background: rgba(255,255,255,0.06);
      border-radius: 50%;
      top: -100px;
      right: -100px;
    }
    .featured-review__inner {
      text-align: center;
      position: relative;
      z-index: 1;
    }
    .featured-review__quote-mark {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 6rem;
      line-height: 1;
      color: rgba(255,255,255,0.25);
      margin-bottom: -20px;
    }
    .featured-review__text {
      font-family: var(--font-body);
      font-size: clamp(1.2rem, 2.5vw, 1.6rem);
      color: var(--white);
      font-weight: 500;
      line-height: 1.6;
      max-width: 700px;
      margin: 0 auto 24px;
      font-style: italic;
    }
    .featured-review__author {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255,255,255,0.2);
      color: var(--white);
      font-family: var(--font-head);
      font-weight: 700;
      padding: 8px 20px;
      border-radius: var(--radius-pill);
      font-size: 0.95rem;
    }
    .featured-review__stars {
      display: flex;
      justify-content: center;
      gap: 4px;
      margin-bottom: 16px;
    }
    .featured-review__stars svg { filter: brightness(1.2); }

    /* ================================================================
       9. MORE REVIEWS
       ================================================================ */

    .reviews {
      padding: 80px 0;
      background: var(--bg);
    }
    .reviews__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }
    .review-card {
      background: var(--card-bg);
      border-radius: var(--radius);
      padding: 28px;
      border-left: 5px solid var(--secondary);
      box-shadow: var(--shadow);
      transition: transform 0.3s;
    }
    .review-card:hover { transform: translateY(-4px); }
    .review-card__stars {
      display: flex;
      gap: 2px;
      margin-bottom: 12px;
    }
    .review-card__text {
      font-size: 0.95rem;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 16px;
    }
    .review-card__author {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.95rem;
      color: var(--text);
    }

    /* ================================================================
       10. HOURS
       ================================================================ */

    .hours {
      padding: 80px 0;
      background: var(--bg-alt);
    }
    .hours__wrapper {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 40px;
      align-items: start;
    }
    .hours__table {
      width: 100%;
      border-collapse: collapse;
    }
    .hours__table tr {
      border-bottom: 1px solid rgba(0,0,0,0.06);
    }
    .hours__table td {
      padding: 14px 8px;
      font-size: 1rem;
    }
    .hours__table td:first-child {
      font-family: var(--font-head);
      font-weight: 600;
    }
    .hours__table td:last-child {
      text-align: right;
      color: var(--text-muted);
    }
    .hours__table tr.today {
      background: ${p.primary}12;
      border-radius: var(--radius-sm);
    }
    .hours__table tr.today td {
      color: var(--primary);
      font-weight: 700;
    }
    .hours__cta-box {
      background: var(--primary);
      border-radius: var(--radius);
      padding: 40px 32px;
      text-align: center;
      color: var(--white);
    }
    .hours__cta-box h3 {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.8rem;
      margin-bottom: 12px;
    }
    .hours__cta-box p {
      font-size: 1rem;
      opacity: 0.9;
      margin-bottom: 24px;
    }
    .hours__cta-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 14px 32px;
      background: var(--white);
      color: var(--primary);
      font-family: var(--font-head);
      font-weight: 700;
      border-radius: var(--radius-pill);
      transition: transform 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .hours__cta-btn:hover { transform: scale(1.05); box-shadow: var(--shadow); }

    @media (max-width: 768px) {
      .hours__wrapper { grid-template-columns: 1fr; }
    }

    /* ================================================================
       11. CTA BANNER
       ================================================================ */

    .cta-banner {
      padding: 80px 0;
      background: var(--secondary);
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .cta-banner::before {
      content: '';
      position: absolute;
      width: 500px;
      height: 500px;
      background: rgba(255,255,255,0.07);
      border-radius: 50%;
      bottom: -200px;
      left: -100px;
    }
    .cta-banner__inner { position: relative; z-index: 1; }
    .cta-banner__title {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: clamp(2rem, 5vw, 3.5rem);
      color: var(--white);
      margin-bottom: 16px;
      line-height: 1.1;
    }
    .cta-banner__sub {
      font-size: 1.2rem;
      color: rgba(255,255,255,0.9);
      margin-bottom: 32px;
    }
    .cta-banner__buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      justify-content: center;
    }
    .btn-cta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 16px 36px;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.1rem;
      border-radius: var(--radius-pill);
      transition: transform 0.2s, box-shadow 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .btn-cta:hover { transform: scale(1.06); box-shadow: var(--shadow-lg); }
    .btn-cta--white { background: var(--white); color: var(--secondary); }
    .btn-cta--outline { background: transparent; border: 3px solid var(--white); color: var(--white); }

    /* ================================================================
       12. LOCATION & CONTACT
       ================================================================ */

    .location {
      padding: 80px 0;
      background: var(--bg);
    }
    .location__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      align-items: start;
    }
    .location__map {
      border-radius: var(--radius);
      overflow: hidden;
      border: 4px solid var(--primary);
      box-shadow: var(--shadow);
    }
    .location__map iframe {
      width: 100%;
      height: 400px;
      border: 0;
    }
    .location__cards {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .contact-card {
      display: flex;
      align-items: center;
      gap: 20px;
      background: var(--card-bg);
      border-radius: var(--radius);
      padding: 24px;
      box-shadow: var(--shadow);
      transition: transform 0.3s;
    }
    .contact-card:hover { transform: translateY(-2px); }
    .contact-card__icon {
      width: 52px;
      height: 52px;
      min-width: 52px;
      background: ${p.primary}15;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .contact-card__icon svg { width: 24px; height: 24px; stroke: var(--primary); fill: none; stroke-width: 2; }
    .contact-card__label {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--primary);
      margin-bottom: 4px;
    }
    .contact-card__value {
      font-size: 1rem;
      color: var(--text);
    }

    @media (max-width: 768px) {
      .location__grid { grid-template-columns: 1fr; }
    }

    /* ================================================================
       13. FAQ ACCORDION
       ================================================================ */

    .faq {
      padding: 80px 0;
      background: var(--bg-alt);
    }
    .faq__list {
      max-width: 800px;
      margin: 0 auto;
    }
    .faq__item {
      border-bottom: 2px solid rgba(0,0,0,0.06);
    }
    .faq__question {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 0;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--text);
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: color 0.2s;
    }
    .faq__question:hover { color: var(--primary); }
    .faq__icon {
      width: 32px;
      height: 32px;
      min-width: 32px;
      background: ${p.primary}12;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s, background 0.3s;
    }
    .faq__icon svg { width: 16px; height: 16px; stroke: var(--primary); fill: none; stroke-width: 2.5; }
    .faq__item.open .faq__icon { transform: rotate(45deg); background: var(--primary); }
    .faq__item.open .faq__icon svg { stroke: var(--white); }
    .faq__answer {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.4s ease, padding 0.4s ease;
    }
    .faq__item.open .faq__answer {
      max-height: 300px;
      padding-bottom: 20px;
    }
    .faq__answer p {
      font-size: 1rem;
      color: var(--text-muted);
      line-height: 1.7;
    }

    /* ================================================================
       14. FOOTER
       ================================================================ */

    .footer {
      background: var(--footer-bg);
      padding: 48px 0 32px;
      text-align: center;
    }
    .footer__brand {
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1.5rem;
      color: var(--footer-text);
      margin-bottom: 16px;
    }
    .footer__links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 24px;
      margin-bottom: 24px;
    }
    .footer__links a {
      font-size: 0.95rem;
      color: rgba(240,240,240,0.7);
      transition: color 0.2s;
    }
    .footer__links a:hover { color: var(--white); }
    .footer__divider {
      width: 60px;
      height: 3px;
      background: var(--primary);
      margin: 0 auto 24px;
      border-radius: 2px;
    }
    .footer__credit {
      font-size: 0.85rem;
      color: rgba(240,240,240,0.5);
    }
    .footer__credit a {
      color: var(--accent);
      font-weight: 600;
      transition: color 0.2s;
    }
    .footer__credit a:hover { color: var(--white); }

  </style>
</head>
<body>

  <!-- ================================================================
       1. STICKY NAV
       ================================================================ -->

  <nav class="nav" role="navigation" aria-label="Main navigation">
    <div class="nav__inner">
      <a href="#" class="nav__brand">${escapeHtml(business.name)}</a>
      <ul class="nav__links">
        <li><a href="#about">About</a></li>
        <li><a href="#menu-highlights">Why Us</a></li>
        ${showGallery ? '<li><a href="#gallery">Photos</a></li>' : ''}
        <li><a href="#reviews">Reviews</a></li>
        <li><a href="#hours">Hours</a></li>
        <li><a href="#location">Find Us</a></li>
        <li><a href="${phoneHref}" class="nav__cta">Call to Order</a></li>
      </ul>
      <button class="nav__hamburger" aria-label="Toggle menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="nav__mobile" aria-hidden="true">
      <a href="#about">About</a>
      <a href="#menu-highlights">Why Us</a>
      ${showGallery ? '<a href="#gallery">Photos</a>' : ''}
      <a href="#reviews">Reviews</a>
      <a href="#hours">Hours</a>
      <a href="#location">Find Us</a>
      <a href="${phoneHref}" class="nav__cta">Call to Order</a>
    </div>
  </nav>

  <!-- ================================================================
       2. HERO
       ================================================================ -->

  <section class="hero" id="hero">
    <div class="hero__content">
      <div class="hero__badge">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        ${escapeHtml(String(business.rating))} Stars &bull; ${escapeHtml(String(business.reviewCount))} Reviews
      </div>
      <h1 class="hero__title">${escapeHtml(business.name)}</h1>
      <p class="hero__tagline">${escapeHtml(tagline)}</p>
      <div class="hero__stars">${starsHtml}</div>
      <div class="hero__buttons">
        <a href="${phoneHref}" class="btn-hero btn-hero--primary">Order Now</a>
        <a href="#location" class="btn-hero btn-hero--outline">Find Us</a>
      </div>
    </div>
  </section>

  <!-- ================================================================
       3. MARQUEE STRIP
       ================================================================ -->

  <div class="marquee" aria-hidden="true">
    <div class="marquee__inner">
      <span class="marquee__text">${marqueeContent}</span>
      <span class="marquee__text">${marqueeContent}</span>
    </div>
  </div>

  <!-- ================================================================
       4. STATS BAR
       ================================================================ -->

  <section class="stats reveal" id="stats">
    <div class="container">
      <div class="stats__grid">
        <div class="stat-card">
          <div class="stat-card__number" data-target="${business.rating}" data-decimals="1">0</div>
          <div class="stat-card__label">Star Rating</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__number" data-target="${business.reviewCount}" data-decimals="0">0</div>
          <div class="stat-card__label">Happy Customers</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__number" data-target="${daysOpen}" data-decimals="0">0</div>
          <div class="stat-card__label">Days Open</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ================================================================
       5. ABOUT
       ================================================================ -->

  <section class="about reveal" id="about">
    <div class="container">
      <div class="about__grid">
        <div class="about__img-wrap">
          ${aboutPhoto
            ? `<img src="${escapeHtml(aboutPhoto)}" alt="${escapeHtml(business.name)}" class="about__img" loading="lazy">`
            : `<div class="about__img-placeholder"><span>${escapeHtml(business.name.charAt(0))}</span></div>`}
          <div class="about__sticker">Local Fave</div>
        </div>
        <div class="about__text">
          <div class="about__label">Our Story</div>
          <h2 class="about__title">Come Hang With Us</h2>
          <p class="about__desc">${escapeHtml(aboutText)}</p>
          <a href="${phoneHref}" class="about__cta">Order Now</a>
        </div>
      </div>
    </div>
  </section>

  <!-- ================================================================
       6. WHY WE'RE DIFFERENT
       ================================================================ -->

  <section class="why reveal" id="menu-highlights">
    <div class="container">
      <div class="section-label">What Makes Us Different</div>
      <h2 class="section-title">Why People Choose ${escapeHtml(business.name)}</h2>
      <div class="why__grid">
        ${whyCards.map(card => `
          <div class="why-card">
            <div class="why-card__icon">${card.icon}</div>
            <div class="why-card__title">${escapeHtml(card.title)}</div>
            <div class="why-card__desc">${escapeHtml(card.desc)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- ================================================================
       7. PHOTO GALLERY
       ================================================================ -->

  ${showGallery ? `
  <section class="gallery reveal" id="gallery">
    <div class="container">
      <div class="section-label">Take a Look</div>
      <h2 class="section-title">See What We're About</h2>
      <div class="gallery__grid">
        ${galleryPhotos.map((url, i) => `
          <div class="gallery__item">
            <img src="${escapeHtml(url)}" alt="${escapeHtml(business.name)} photo ${i + 1}" loading="lazy">
          </div>
        `).join('')}
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ================================================================
       8. FEATURED REVIEW
       ================================================================ -->

  ${featuredReview ? `
  <section class="featured-review reveal" id="featured-review">
    <div class="container">
      <div class="featured-review__inner">
        <div class="featured-review__quote-mark">&ldquo;</div>
        <div class="featured-review__stars">
          ${starsSVG(featuredReview.rating, '#FFD166')}
        </div>
        <p class="featured-review__text">${escapeHtml(truncate(featuredReview.text, 200))}</p>
        <div class="featured-review__author">${escapeHtml(featuredReview.author)}</div>
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ================================================================
       9. MORE REVIEWS
       ================================================================ -->

  ${gridReviews.length > 0 ? `
  <section class="reviews reveal" id="reviews">
    <div class="container">
      <div class="section-label">What People Are Saying</div>
      <h2 class="section-title">Real Reviews, Real Talk</h2>
      <div class="reviews__grid">
        ${gridReviews.map(r => `
          <div class="review-card">
            <div class="review-card__stars">
              ${starsSVG(r.rating, p.secondary)}
            </div>
            <p class="review-card__text">${escapeHtml(truncate(r.text, 180))}</p>
            <div class="review-card__author">${escapeHtml(r.author)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ================================================================
       10. HOURS
       ================================================================ -->

  ${hasHours ? `
  <section class="hours reveal" id="hours">
    <div class="container">
      <div class="section-label">Hours</div>
      <h2 class="section-title">When We're Open</h2>
      <div class="hours__wrapper">
        <table class="hours__table" role="table">
          <tbody>
            ${daysOrder.map(day => {
              const time = business.hours[day] || 'Closed';
              return `<tr data-day="${escapeHtml(day)}"><td>${escapeHtml(day)}</td><td>${escapeHtml(time)}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
        <div class="hours__cta-box">
          <h3>Hungry?</h3>
          <p>Don't wait — grab some ${escapeHtml(catLabel)} today!</p>
          <a href="${phoneHref}" class="hours__cta-btn">Call to Order</a>
        </div>
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ================================================================
       11. CTA BANNER
       ================================================================ -->

  <section class="cta-banner reveal">
    <div class="container">
      <div class="cta-banner__inner">
        <h2 class="cta-banner__title">What Are You Waiting For?</h2>
        <p class="cta-banner__sub">Come grab some ${escapeHtml(catLabel)} at ${escapeHtml(business.name)}!</p>
        <div class="cta-banner__buttons">
          <a href="${phoneHref}" class="btn-cta btn-cta--white">Call to Order</a>
          <a href="#location" class="btn-cta btn-cta--outline">Find Us</a>
        </div>
      </div>
    </div>
  </section>

  <!-- ================================================================
       12. LOCATION & CONTACT
       ================================================================ -->

  <section class="location reveal" id="location">
    <div class="container">
      <div class="section-label">Come Visit</div>
      <h2 class="section-title">Find ${escapeHtml(business.name)}</h2>
      <div class="location__grid">
        <div class="location__map">
          <iframe src="${escapeHtml(mapEmbedUrl)}" allowfullscreen loading="lazy" title="Map showing ${escapeHtml(business.name)} location"></iframe>
        </div>
        <div class="location__cards">

          <div class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Address</div>
              <div class="contact-card__value">${escapeHtml(business.address)}</div>
            </div>
          </div>

          ${business.phone ? `
          <a href="${phoneHref}" class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Phone</div>
              <div class="contact-card__value">${escapeHtml(phoneDisplay)}</div>
            </div>
          </a>
          ` : ''}

          ${business.email ? `
          <a href="mailto:${escapeHtml(business.email)}" class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Email</div>
              <div class="contact-card__value">${escapeHtml(business.email)}</div>
            </div>
          </a>
          ` : ''}

          ${business.googleMapsUrl ? `
          <a href="${escapeHtml(business.googleMapsUrl)}" target="_blank" rel="noopener" class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Google Maps</div>
              <div class="contact-card__value">Get Directions</div>
            </div>
          </a>
          ` : ''}

        </div>
      </div>
    </div>
  </section>

  <!-- ================================================================
       13. FAQ ACCORDION
       ================================================================ -->

  <section class="faq reveal" id="faq">
    <div class="container">
      <div class="section-label">FAQ</div>
      <h2 class="section-title">Got Questions?</h2>
      <div class="faq__list">
        ${faqs.map(f => `
          <div class="faq__item">
            <button class="faq__question" aria-expanded="false">
              <span>${escapeHtml(f.q)}</span>
              <div class="faq__icon">
                <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </div>
            </button>
            <div class="faq__answer"><p>${escapeHtml(f.a)}</p></div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- ================================================================
       14. FOOTER
       ================================================================ -->

  <footer class="footer">
    <div class="container">
      <div class="footer__brand">${escapeHtml(business.name)}</div>
      <div class="footer__links">
        <a href="#about">About</a>
        <a href="#reviews">Reviews</a>
        <a href="#hours">Hours</a>
        <a href="#location">Find Us</a>
        ${business.phone ? `<a href="${phoneHref}">Call Us</a>` : ''}
      </div>
      <div class="footer__divider"></div>
      <p class="footer__credit">Website crafted by <a href="${escapeHtml(brandUrl)}" target="_blank" rel="noopener">${escapeHtml(brandName)}</a></p>
    </div>
  </footer>

  <!-- ================================================================
       SCRIPTS
       ================================================================ -->

  <script>
  (function() {
    'use strict';

    /* ---- Mobile Menu ---- */
    var hamburger = document.querySelector('.nav__hamburger');
    var mobileMenu = document.querySelector('.nav__mobile');
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', function() {
        var isOpen = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });
      mobileMenu.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', function() {
          mobileMenu.classList.remove('open');
          hamburger.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
          mobileMenu.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        });
      });
    }

    /* ---- Scroll Reveal (IntersectionObserver) ---- */
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var reveals = document.querySelectorAll('.reveal');
    if (prefersReduced) {
      reveals.forEach(function(el) { el.classList.add('visible'); });
    } else {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(function(el) { observer.observe(el); });
    }

    /* ---- Animated Counters ---- */
    var counters = document.querySelectorAll('.stat-card__number[data-target]');
    var counterObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseFloat(el.getAttribute('data-target'));
          var decimals = parseInt(el.getAttribute('data-decimals')) || 0;
          var duration = 1500;
          var start = 0;
          var startTime = null;

          function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = start + (target - start) * eased;
            el.textContent = current.toFixed(decimals);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = target.toFixed(decimals);
            }
          }

          if (prefersReduced) {
            el.textContent = target.toFixed(decimals);
          } else {
            requestAnimationFrame(step);
          }
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function(el) { counterObserver.observe(el); });

    /* ---- FAQ Accordion ---- */
    document.querySelectorAll('.faq__question').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var parent = btn.closest('.faq__item');
        var isOpen = parent.classList.contains('open');
        document.querySelectorAll('.faq__item').forEach(function(item) {
          item.classList.remove('open');
          item.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          parent.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* ---- Highlight Today in Hours ---- */
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var today = days[new Date().getDay()];
    var rows = document.querySelectorAll('.hours__table tr[data-day]');
    rows.forEach(function(row) {
      if (row.getAttribute('data-day') === today) {
        row.classList.add('today');
      }
    });

  })();
  </script>

</body>
</html>`;
}
