// ---------------------------------------------------------------------------
// Landing Page Template — ZB Media Group
// Generates a complete, standalone HTML page for a business.
// Every page must look like a $2000+ agency job: warm, organic, premium.
// ---------------------------------------------------------------------------

// ── Industry-adaptive colour palette ──────────────────────────────────────────

function getPalette(category) {
  const cat = (category || '').toLowerCase();

  if (/pizza|italian/.test(cat)) {
    return {
      accent: '#8B2500',
      accentLight: '#A83A10',
      accentGlow: 'rgba(139,37,0,0.12)',
      gold: '#C8943E',
      bg: '#FAF7F2',
      bgAlt: '#F3EDE4',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(30,10,0,0.62) 0%, rgba(60,20,5,0.78) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#EDE6DA',
    };
  }
  if (/indian|south asian|curry/.test(cat)) {
    return {
      accent: '#6B1D2A',
      accentLight: '#8C2838',
      accentGlow: 'rgba(107,29,42,0.12)',
      gold: '#C8943E',
      bg: '#FAF7F2',
      bgAlt: '#F3EDE4',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(40,8,15,0.60) 0%, rgba(60,12,22,0.80) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#EDE6DA',
    };
  }
  if (/sushi|japanese|ramen/.test(cat)) {
    return {
      accent: '#1B2838',
      accentLight: '#2A3E55',
      accentGlow: 'rgba(27,40,56,0.12)',
      gold: '#C8943E',
      bg: '#F7F8FA',
      bgAlt: '#EEF0F4',
      text: '#1A1A1A',
      textMuted: '#4A5568',
      heroOverlay: 'linear-gradient(180deg, rgba(10,16,26,0.60) 0%, rgba(18,28,42,0.80) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#DEE2EA',
    };
  }
  if (/cafe|coffee|bakery|dessert/.test(cat)) {
    return {
      accent: '#6F4E37',
      accentLight: '#8B6548',
      accentGlow: 'rgba(111,78,55,0.12)',
      gold: '#C8943E',
      bg: '#FAF7F2',
      bgAlt: '#F3EDE4',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(35,22,12,0.58) 0%, rgba(55,35,18,0.78) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#EDE6DA',
    };
  }
  if (/chinese|asian|thai|vietnamese|korean/.test(cat)) {
    return {
      accent: '#9B2335',
      accentLight: '#B83045',
      accentGlow: 'rgba(155,35,53,0.12)',
      gold: '#C8943E',
      bg: '#FAF7F2',
      bgAlt: '#F3EDE4',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(40,8,12,0.60) 0%, rgba(60,14,20,0.78) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#EDE6DA',
    };
  }
  if (/bar|pub|brewery|lounge/.test(cat)) {
    return {
      accent: '#2C2C2C',
      accentLight: '#444444',
      accentGlow: 'rgba(44,44,44,0.12)',
      gold: '#C8943E',
      bg: '#F5F3F0',
      bgAlt: '#ECEAE5',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(10,10,10,0.65) 0%, rgba(20,20,20,0.82) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#E0DDD8',
    };
  }
  if (/mexican|taco|burrito/.test(cat)) {
    return {
      accent: '#B7410E',
      accentLight: '#D05520',
      accentGlow: 'rgba(183,65,14,0.12)',
      gold: '#C8943E',
      bg: '#FAF7F2',
      bgAlt: '#F3EDE4',
      text: '#1A1A1A',
      textMuted: '#5C5549',
      heroOverlay: 'linear-gradient(180deg, rgba(40,14,2,0.58) 0%, rgba(65,22,5,0.78) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#EDE6DA',
    };
  }
  if (/greek|mediterranean/.test(cat)) {
    return {
      accent: '#1E5075',
      accentLight: '#2A6A9A',
      accentGlow: 'rgba(30,80,117,0.12)',
      gold: '#C8943E',
      bg: '#F8F9FB',
      bgAlt: '#EFF2F6',
      text: '#1A1A1A',
      textMuted: '#4A5568',
      heroOverlay: 'linear-gradient(180deg, rgba(8,20,35,0.58) 0%, rgba(14,34,55,0.78) 100%)',
      cardBg: '#FFFFFF',
      cardBorder: '#DEE2EA',
    };
  }

  // Default — warm amber / restaurant
  return {
    accent: '#D4770B',
    accentLight: '#E08A1E',
    accentGlow: 'rgba(212,119,11,0.12)',
    gold: '#C8943E',
    bg: '#FAF7F2',
    bgAlt: '#F3EDE4',
    text: '#1A1A1A',
    textMuted: '#5C5549',
    heroOverlay: 'linear-gradient(180deg, rgba(25,15,5,0.58) 0%, rgba(50,28,8,0.78) 100%)',
    cardBg: '#FFFFFF',
    cardBorder: '#EDE6DA',
  };
}

// ── Content generation helpers ───────────────────────────────────────────────

function buildTagline(business) {
  const city = extractCity(business.address);
  const cat = business.category || 'Restaurant';

  // Try to produce something more evocative than "X in Y"
  const catLower = cat.toLowerCase();
  if (/pizza|italian/.test(catLower)) return `Authentic Italian Flavours in ${city}`;
  if (/indian/.test(catLower)) return `Bold, Authentic Indian Cuisine in ${city}`;
  if (/sushi|japanese/.test(catLower)) return `Fresh Japanese Cuisine in ${city}`;
  if (/chinese/.test(catLower)) return `Traditional Chinese Flavours in ${city}`;
  if (/thai/.test(catLower)) return `Authentic Thai Cuisine in ${city}`;
  if (/cafe|coffee/.test(catLower)) return `Your Neighbourhood Cafe in ${city}`;
  if (/bakery/.test(catLower)) return `Freshly Baked, Daily — ${city}`;
  if (/bar|pub/.test(catLower)) return `${city}'s Local Gathering Spot`;
  if (/mexican|taco/.test(catLower)) return `Vibrant Mexican Flavours in ${city}`;
  if (/greek|mediterranean/.test(catLower)) return `Mediterranean Dining in ${city}`;
  if (/korean/.test(catLower)) return `Authentic Korean Cuisine in ${city}`;
  if (/vietnamese|pho/.test(catLower)) return `Fresh Vietnamese Cuisine in ${city}`;
  return `${cat} — ${city}`;
}

function extractCity(address) {
  if (!address) return '';
  // Typical format: "123 Main St, Mississauga, ON L5L ..."
  const parts = address.split(',').map(p => p.trim());
  if (parts.length >= 2) return parts[parts.length - 2].replace(/\s+[A-Z]{2}\s*$/, '').trim() || parts[1];
  return parts[0];
}

function buildAboutText(business) {
  const name = business.name;
  const positiveReviews = (business.reviews || []).filter(r => r.rating >= 4 && r.text.length > 20);

  // Extract praise phrases from reviews
  const praises = [];
  for (const r of positiveReviews.slice(0, 5)) {
    const text = r.text.toLowerCase();
    if (/friendly|welcoming|warm|hospitality/.test(text)) praises.push('warm hospitality');
    if (/fresh|quality|homemade/.test(text)) praises.push('fresh, quality ingredients');
    if (/family|cozy|comfortable|atmosphere/.test(text)) praises.push('a cozy, inviting atmosphere');
    if (/fast|quick|efficient/.test(text)) praises.push('efficient, attentive service');
    if (/delicious|amazing|fantastic|incredible|best/.test(text)) praises.push('outstanding dishes that keep customers coming back');
    if (/price|value|affordable|reasonable/.test(text)) praises.push('exceptional value');
    if (/authentic|traditional|genuine/.test(text)) praises.push('authentic, time-honoured recipes');
    if (/clean|spotless|hygienic/.test(text)) praises.push('spotless, welcoming surroundings');
    if (/portion|generous/.test(text)) praises.push('generous portions');
  }

  // Deduplicate
  const uniquePraises = [...new Set(praises)];

  let text = '';
  if (business.description) {
    text += business.description + ' ';
  }

  if (uniquePraises.length >= 2) {
    text += `Customers love ${name} for ${uniquePraises.slice(0, 3).join(', ')}. `;
  } else if (uniquePraises.length === 1) {
    text += `Known for ${uniquePraises[0]}, ${name} has built a loyal following in the community. `;
  }

  if (business.rating >= 4.5 && business.reviewCount > 50) {
    text += `With a ${business.rating}-star rating from ${business.reviewCount} reviews, it's a neighbourhood favourite.`;
  } else if (business.rating >= 4.0 && business.reviewCount > 20) {
    text += `Rated ${business.rating} stars by ${business.reviewCount} happy customers.`;
  } else if (business.reviewCount > 0) {
    text += `Proudly serving the community with ${business.reviewCount} satisfied customers and counting.`;
  }

  if (!text.trim()) {
    text = `${name} is a beloved local establishment committed to quality and community. Stop by and discover what makes it special.`;
  }

  return text.trim();
}

function starsSVG(rating, palette) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.3;
  const empty = 5 - full - (half ? 1 : 0);
  let svg = '';

  const fullStar = `<svg width="22" height="22" viewBox="0 0 24 24" fill="${palette.gold}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  const halfStar = `<svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hg"><stop offset="50%" stop-color="${palette.gold}"/><stop offset="50%" stop-color="${palette.cardBorder}"/></linearGradient></defs><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#hg)"/></svg>`;
  const emptyStar = `<svg width="22" height="22" viewBox="0 0 24 24" fill="${palette.cardBorder}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;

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

// ── Main template function ───────────────────────────────────────────────────

export default function generateLandingPage(business, config) {
  const p = getPalette(business.category);
  const apiKey = config.google?.apiKey || '';
  const brandName = config.brand?.name || 'ZB Media Group';
  const brandUrl = config.brand?.website || 'https://zbmediagroup.ca';

  // Photo URL
  const heroPhotoRef = business.photoRefs?.[0];
  const heroPhotoUrl = heroPhotoRef
    ? `https://places.googleapis.com/v1/${heroPhotoRef}/media?maxWidthPx=1200&key=${apiKey}`
    : '';
  const hasHeroPhoto = !!heroPhotoUrl;

  // Secondary photos for gallery hints (not full gallery, just inline accents)
  const secondaryPhotos = (business.photoRefs || []).slice(1, 3).map(
    ref => `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=800&key=${apiKey}`
  );

  // Map embed
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address || business.name)}`;

  // Content
  const tagline = buildTagline(business);
  const aboutText = buildAboutText(business);
  const starsHtml = starsSVG(business.rating, p);

  // Phone link
  const phoneHref = business.phone ? `tel:${business.phone.replace(/[^+\d]/g, '')}` : '#';
  const phoneDisplay = business.phone || 'Call Us';

  // Reviews to display (top 3 with text)
  const displayReviews = (business.reviews || [])
    .filter(r => r.text && r.text.length > 15)
    .slice(0, 3);

  // Hours
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hasHours = business.hours && Object.keys(business.hours).length > 0;

  // Noise texture — tiny inline SVG for subtle grain
  const noiseDataUri = `data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(business.name)} — ${escapeHtml(tagline)}</title>
  <meta name="description" content="${escapeHtml(truncate(aboutText, 155))}">
  <meta property="og:title" content="${escapeHtml(business.name)}">
  <meta property="og:description" content="${escapeHtml(truncate(aboutText, 155))}">
  <meta property="og:type" content="website">
  ${hasHeroPhoto ? `<meta property="og:image" content="${escapeHtml(heroPhotoUrl)}">` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap" rel="stylesheet">
  <style>
    /* ── Reset & Base ─────────────────────────────────────── */
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    body {
      font-family: 'DM Sans', sans-serif;
      font-weight: 400;
      font-size: 16px;
      line-height: 1.7;
      color: ${p.text};
      background-color: ${p.bg};
      overflow-x: hidden;
    }

    /* ── Noise overlay on body ────────────────────────────── */
    body::after {
      content: '';
      position: fixed;
      inset: 0;
      background-image: url("${noiseDataUri}");
      background-repeat: repeat;
      background-size: 256px 256px;
      pointer-events: none;
      z-index: 9999;
      opacity: 0.35;
    }

    /* ── Fluid type scale ─────────────────────────────────── */
    h1, h2, h3 { font-family: 'DM Serif Display', serif; font-weight: 400; line-height: 1.15; letter-spacing: -0.02em; }
    h1 { font-size: clamp(2.4rem, 5vw + 1rem, 4.2rem); }
    h2 { font-size: clamp(1.6rem, 3vw + 0.5rem, 2.6rem); }
    h3 { font-size: clamp(1.15rem, 1.5vw + 0.4rem, 1.45rem); }
    p  { font-size: clamp(0.95rem, 0.9vw + 0.3rem, 1.1rem); }

    a { color: inherit; text-decoration: none; }
    img { max-width: 100%; display: block; }

    /* ── Utilities ─────────────────────────────────────────── */
    .container {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 clamp(1.25rem, 4vw, 2.5rem);
    }
    .section-pad {
      padding-top: clamp(3.5rem, 8vw, 6rem);
      padding-bottom: clamp(3.5rem, 8vw, 6rem);
    }
    .label {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: ${p.accent};
    }
    .divider {
      width: 48px;
      height: 3px;
      background: ${p.accent};
      border-radius: 2px;
      margin: 1.2rem 0 1.8rem;
    }

    /* ── Animations ────────────────────────────────────────── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .reveal {
      opacity: 0;
      animation: fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .reveal.d1 { animation-delay: 0.08s; }
    .reveal.d2 { animation-delay: 0.18s; }
    .reveal.d3 { animation-delay: 0.28s; }
    .reveal.d4 { animation-delay: 0.38s; }
    .reveal.d5 { animation-delay: 0.48s; }
    .reveal.d6 { animation-delay: 0.60s; }

    @media (prefers-reduced-motion: reduce) {
      .reveal { opacity: 1; animation: none; }
    }

    /* ── HERO ──────────────────────────────────────────────── */
    .hero {
      position: relative;
      min-height: 92vh;
      display: flex;
      align-items: flex-end;
      padding-bottom: clamp(3rem, 8vw, 5.5rem);
      overflow: hidden;
      ${hasHeroPhoto
        ? `background: url('${heroPhotoUrl}') center/cover no-repeat;`
        : `background: linear-gradient(135deg, ${p.accent} 0%, ${p.accentLight} 50%, ${p.gold} 100%);`
      }
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      ${hasHeroPhoto
        ? `background: ${p.heroOverlay};`
        : `background: linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.52) 100%);`
      }
      z-index: 1;
    }
    /* warm vignette */
    .hero::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.35) 100%);
      z-index: 1;
    }
    .hero__inner {
      position: relative;
      z-index: 2;
      max-width: 720px;
    }
    .hero__label {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.80);
      margin-bottom: 0.9rem;
    }
    .hero h1 {
      color: #FFFFFF;
      margin-bottom: 0.7rem;
      text-shadow: 0 2px 30px rgba(0,0,0,0.25);
    }
    .hero__tagline {
      font-family: 'DM Sans', sans-serif;
      font-size: clamp(1rem, 1.4vw + 0.3rem, 1.25rem);
      font-weight: 300;
      color: rgba(255,255,255,0.85);
      margin-bottom: 2rem;
      max-width: 540px;
    }
    .hero__rating {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin-bottom: 2.2rem;
      flex-wrap: wrap;
    }
    .hero__rating-stars { display: flex; align-items: center; gap: 2px; }
    .hero__rating-text {
      font-size: 0.9rem;
      font-weight: 500;
      color: rgba(255,255,255,0.85);
    }
    .hero__ctas {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    /* ── Buttons ───────────────────────────────────────────── */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.85rem 2rem;
      border-radius: 100px;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.92rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
      border: none;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn--primary {
      background: #FFFFFF;
      color: ${p.text};
      box-shadow: 0 2px 12px rgba(0,0,0,0.10);
    }
    .btn--primary:hover {
      background: ${p.bg};
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(0,0,0,0.16);
    }
    .btn--outline {
      background: transparent;
      color: #FFFFFF;
      border: 1.5px solid rgba(255,255,255,0.45);
    }
    .btn--outline:hover {
      background: rgba(255,255,255,0.12);
      border-color: rgba(255,255,255,0.7);
      transform: translateY(-2px);
    }
    .btn--solid {
      background: ${p.accent};
      color: #FFFFFF;
      box-shadow: 0 2px 12px ${p.accentGlow};
    }
    .btn--solid:hover {
      background: ${p.accentLight};
      transform: translateY(-2px);
      box-shadow: 0 6px 20px ${p.accentGlow};
    }
    .btn svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    /* ── ABOUT ─────────────────────────────────────────────── */
    .about {
      background: ${p.bg};
    }
    .about__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2.5rem;
      align-items: center;
    }
    @media (min-width: 768px) {
      .about__grid {
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
      }
    }
    .about__text p {
      color: ${p.textMuted};
      margin-bottom: 1.5rem;
    }
    .about__image {
      border-radius: 16px;
      overflow: hidden;
      aspect-ratio: 4/3;
      background: ${p.bgAlt};
    }
    .about__image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* ── REVIEWS ───────────────────────────────────────────── */
    .reviews {
      background: ${p.bgAlt};
    }
    .reviews__header {
      text-align: center;
      margin-bottom: clamp(2rem, 4vw, 3.5rem);
    }
    .reviews__header .divider { margin-left: auto; margin-right: auto; }
    .reviews__aggregate {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }
    .reviews__aggregate-number {
      font-family: 'DM Serif Display', serif;
      font-size: 2.4rem;
      color: ${p.text};
      line-height: 1;
    }
    .reviews__aggregate-meta {
      font-size: 0.88rem;
      color: ${p.textMuted};
    }
    .reviews__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
    @media (min-width: 640px) {
      .reviews__grid {
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      }
    }
    .review-card {
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 16px;
      padding: clamp(1.5rem, 3vw, 2rem);
      transition: box-shadow 0.3s ease, transform 0.3s ease;
    }
    .review-card:hover {
      box-shadow: 0 8px 32px rgba(0,0,0,0.06);
      transform: translateY(-3px);
    }
    .review-card__stars { display: flex; gap: 2px; margin-bottom: 0.8rem; }
    .review-card__text {
      font-size: 0.95rem;
      color: ${p.textMuted};
      line-height: 1.7;
      margin-bottom: 1rem;
      font-style: italic;
    }
    .review-card__author {
      font-size: 0.82rem;
      font-weight: 600;
      color: ${p.text};
    }

    /* ── HOURS ─────────────────────────────────────────────── */
    .hours {
      background: ${p.bg};
    }
    .hours__layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2.5rem;
      align-items: start;
    }
    @media (min-width: 768px) {
      .hours__layout {
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
      }
    }
    .hours__table {
      width: 100%;
      border-collapse: collapse;
    }
    .hours__table tr {
      border-bottom: 1px solid ${p.cardBorder};
    }
    .hours__table tr:last-child { border-bottom: none; }
    .hours__table td {
      padding: 0.75rem 0;
      font-size: 0.95rem;
    }
    .hours__table td:first-child {
      font-weight: 500;
      color: ${p.text};
    }
    .hours__table td:last-child {
      text-align: right;
      color: ${p.textMuted};
    }
    .hours__table tr.today td {
      color: ${p.accent};
      font-weight: 600;
    }
    .hours__table tr.today td:last-child {
      color: ${p.accent};
    }
    .hours__cta-box {
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 16px;
      padding: clamp(1.5rem, 3vw, 2.5rem);
      text-align: center;
    }
    .hours__cta-box h3 { margin-bottom: 0.6rem; }
    .hours__cta-box p {
      color: ${p.textMuted};
      margin-bottom: 1.5rem;
      font-size: 0.95rem;
    }
    .hours__phone {
      font-family: 'DM Serif Display', serif;
      font-size: 1.5rem;
      color: ${p.accent};
      margin-bottom: 1rem;
      display: block;
    }

    /* ── LOCATION / CONTACT ───────────────────────────────── */
    .location {
      background: ${p.bgAlt};
    }
    .location__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
    }
    @media (min-width: 768px) {
      .location__grid {
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
      }
    }
    .location__map {
      border-radius: 16px;
      overflow: hidden;
      aspect-ratio: 16/10;
      min-height: 300px;
      background: ${p.cardBorder};
    }
    .location__map iframe {
      width: 100%;
      height: 100%;
      border: 0;
    }
    .location__details {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1.5rem;
    }
    .location__item {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }
    .location__icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: ${p.accentGlow};
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .location__icon svg {
      width: 20px;
      height: 20px;
      color: ${p.accent};
    }
    .location__item-label {
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: ${p.textMuted};
      margin-bottom: 0.15rem;
    }
    .location__item-value {
      font-size: 1rem;
      color: ${p.text};
      font-weight: 500;
    }
    .location__item-value a {
      color: ${p.accent};
      transition: color 0.2s;
    }
    .location__item-value a:hover { color: ${p.accentLight}; }

    /* ── FOOTER ────────────────────────────────────────────── */
    .footer {
      background: ${p.text};
      color: rgba(255,255,255,0.55);
      text-align: center;
      padding: 2.5rem 1.5rem;
      font-size: 0.82rem;
    }
    .footer a {
      color: rgba(255,255,255,0.75);
      text-decoration: underline;
      text-underline-offset: 2px;
      transition: color 0.2s;
    }
    .footer a:hover { color: #FFFFFF; }

    /* ── Scroll-triggered reveals (JS-driven) ─────────────── */
    .sr { opacity: 0; transform: translateY(24px); transition: opacity 0.65s cubic-bezier(0.22,1,0.36,1), transform 0.65s cubic-bezier(0.22,1,0.36,1); }
    .sr.visible { opacity: 1; transform: translateY(0); }

    @media (prefers-reduced-motion: reduce) {
      .sr { opacity: 1; transform: none; transition: none; }
    }
  </style>
</head>
<body>

  <!-- ══════ HERO ══════ -->
  <section class="hero" id="top">
    <div class="container hero__inner">
      <p class="hero__label reveal d1">${escapeHtml(business.category || 'Restaurant')}</p>
      <h1 class="reveal d2">${escapeHtml(business.name)}</h1>
      <p class="hero__tagline reveal d3">${escapeHtml(tagline)}</p>

      ${business.rating
        ? `<div class="hero__rating reveal d4">
            <div class="hero__rating-stars">${starsHtml}</div>
            <span class="hero__rating-text">${business.rating} / 5${business.reviewCount ? ` &mdash; ${business.reviewCount} reviews` : ''}</span>
          </div>`
        : ''
      }

      <div class="hero__ctas reveal d5">
        <a href="${phoneHref}" class="btn btn--primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
          Call Now
        </a>
        <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener" class="btn btn--outline">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          Get Directions
        </a>
      </div>
    </div>
  </section>

  <!-- ══════ ABOUT ══════ -->
  <section class="about section-pad" id="about">
    <div class="container">
      <div class="about__grid">
        <div class="about__text sr">
          <p class="label">About Us</p>
          <h2>${escapeHtml(business.name)}</h2>
          <div class="divider"></div>
          <p>${escapeHtml(aboutText)}</p>
          ${business.phone
            ? `<a href="${phoneHref}" class="btn btn--solid" style="margin-top:0.8rem;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                ${escapeHtml(phoneDisplay)}
              </a>`
            : ''
          }
        </div>
        ${secondaryPhotos.length > 0
          ? `<div class="about__image sr">
              <img src="${secondaryPhotos[0]}" alt="${escapeHtml(business.name)}" loading="lazy">
            </div>`
          : ''
        }
      </div>
    </div>
  </section>

  <!-- ══════ REVIEWS ══════ -->
  ${displayReviews.length > 0 || business.rating
    ? `<section class="reviews section-pad" id="reviews">
        <div class="container">
          <div class="reviews__header sr">
            <p class="label">What Customers Say</p>
            <h2>Real Reviews, Real People</h2>
            <div class="divider"></div>
            ${business.rating
              ? `<div class="reviews__aggregate">
                  <span class="reviews__aggregate-number">${business.rating}</span>
                  <div>
                    <div style="display:flex;gap:2px;">${starsHtml}</div>
                    <span class="reviews__aggregate-meta">${business.reviewCount ? `Based on ${business.reviewCount} reviews` : ''}</span>
                  </div>
                </div>`
              : ''
            }
          </div>
          ${displayReviews.length > 0
            ? `<div class="reviews__grid">
                ${displayReviews.map((r, i) => `
                  <div class="review-card sr" style="transition-delay:${i * 0.1}s">
                    <div class="review-card__stars">${starsSVG(r.rating, p)}</div>
                    <p class="review-card__text">&ldquo;${escapeHtml(truncate(r.text, 220))}&rdquo;</p>
                    <p class="review-card__author">${escapeHtml(r.author)}</p>
                  </div>
                `).join('')}
              </div>`
            : ''
          }
        </div>
      </section>`
    : ''
  }

  <!-- ══════ HOURS ══════ -->
  ${hasHours
    ? `<section class="hours section-pad" id="hours">
        <div class="container">
          <div class="hours__layout">
            <div class="sr">
              <p class="label">Visit Us</p>
              <h2>Hours of Operation</h2>
              <div class="divider"></div>
              <table class="hours__table">
                <tbody>
                  ${daysOrder.map(day => {
                    const time = business.hours[day] || 'Closed';
                    return `<tr data-day="${day}"><td>${day}</td><td>${escapeHtml(time)}</td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <div class="hours__cta-box sr">
              <h3>Ready to Visit?</h3>
              <p>Give us a call to reserve a table or place an order for pickup.</p>
              ${business.phone
                ? `<a href="${phoneHref}" class="hours__phone">${escapeHtml(phoneDisplay)}</a>`
                : ''
              }
              <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener" class="btn btn--solid">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>`
    : ''
  }

  <!-- ══════ LOCATION & CONTACT ══════ -->
  <section class="location section-pad" id="contact">
    <div class="container">
      <div class="sr" style="text-align:center;margin-bottom:clamp(2rem,4vw,3.5rem);">
        <p class="label">Find Us</p>
        <h2>Location &amp; Contact</h2>
        <div class="divider" style="margin-left:auto;margin-right:auto;"></div>
      </div>
      <div class="location__grid">
        <div class="location__map sr">
          <iframe
            src="${escapeHtml(mapEmbedUrl)}"
            allowfullscreen
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="Map showing location of ${escapeHtml(business.name)}"
          ></iframe>
        </div>
        <div class="location__details sr">
          ${business.address
            ? `<div class="location__item">
                <div class="location__icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div>
                  <p class="location__item-label">Address</p>
                  <p class="location__item-value">${escapeHtml(business.address)}</p>
                </div>
              </div>`
            : ''
          }
          ${business.phone
            ? `<div class="location__item">
                <div class="location__icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                </div>
                <div>
                  <p class="location__item-label">Phone</p>
                  <p class="location__item-value"><a href="${phoneHref}">${escapeHtml(phoneDisplay)}</a></p>
                </div>
              </div>`
            : ''
          }
          ${business.email
            ? `<div class="location__item">
                <div class="location__icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </div>
                <div>
                  <p class="location__item-label">Email</p>
                  <p class="location__item-value"><a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a></p>
                </div>
              </div>`
            : ''
          }
          <div class="location__item">
            <div class="location__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div>
              <p class="location__item-label">Google Maps</p>
              <p class="location__item-value"><a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener">View on Google Maps</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ══════ FOOTER ══════ -->
  <footer class="footer">
    <p>Website crafted by <a href="${escapeHtml(brandUrl)}" target="_blank" rel="noopener">${escapeHtml(brandName)}</a></p>
  </footer>

  <!-- ══════ INLINE JS — scroll reveal + today highlight ══════ -->
  <script>
    (function(){
      // Scroll reveal
      var els = document.querySelectorAll('.sr');
      if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function(entries) {
          entries.forEach(function(e) {
            if (e.isIntersecting) {
              e.target.classList.add('visible');
              obs.unobserve(e.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        els.forEach(function(el) { obs.observe(el); });
      } else {
        els.forEach(function(el) { el.classList.add('visible'); });
      }

      // Highlight today's hours
      var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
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
