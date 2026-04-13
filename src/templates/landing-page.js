// ---------------------------------------------------------------------------
// Landing Page Template — ZB Media Group
// Generates a complete, standalone HTML page for a business.
// Every page must look like a $2000+ agency job: warm, organic, premium.
// ---------------------------------------------------------------------------

// -- Industry-adaptive colour palette ----------------------------------------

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

  // Default -- warm amber / restaurant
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

// -- Content generation helpers ----------------------------------------------

function buildTagline(business) {
  const city = extractCity(business.address);
  const cat = business.category || 'Restaurant';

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
  const parts = address.split(',').map(p => p.trim());
  if (parts.length >= 2) return parts[parts.length - 2].replace(/\s+[A-Z]{2}\s*$/, '').trim() || parts[1];
  return parts[0];
}

function buildAboutText(business) {
  const name = business.name;
  const positiveReviews = (business.reviews || []).filter(r => r.rating >= 4 && r.text.length > 20);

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

// -- "Why Choose Us" card analysis -------------------------------------------

function buildWhyChooseCards(business, palette) {
  const reviews = (business.reviews || []).filter(r => r.text && r.text.length > 10);
  const allText = reviews.map(r => r.text.toLowerCase()).join(' ');

  const possible = [
    { pattern: /fresh|quality|homemade|ingredient/,   icon: 'leaf',    title: 'Fresh Ingredients',     desc: 'Quality ingredients sourced with care for every dish.' },
    { pattern: /friendly|welcoming|warm|hospitality/,  icon: 'heart',   title: 'Warm Hospitality',      desc: 'A welcoming team that makes every guest feel at home.' },
    { pattern: /fast|quick|efficient|prompt/,          icon: 'clock',   title: 'Quick Service',         desc: 'Efficient service so you can enjoy your meal without the wait.' },
    { pattern: /family|kids|comfortable|child/,        icon: 'users',   title: 'Family Friendly',       desc: 'A comfortable atmosphere for the whole family to enjoy.' },
    { pattern: /authentic|traditional|genuine|classic/, icon: 'star',    title: 'Authentic Recipes',     desc: 'Time-honoured recipes prepared the traditional way.' },
    { pattern: /clean|spotless|hygienic|tidy/,         icon: 'sparkle', title: 'Spotless Environment',  desc: 'A clean, well-maintained space you can feel great about.' },
    { pattern: /wine|cocktail|drink|bar/,              icon: 'glass',   title: 'Curated Drinks',        desc: 'An expertly selected beverage menu to complement your meal.' },
    { pattern: /portion|generous|big/,                 icon: 'plate',   title: 'Generous Portions',     desc: 'Hearty, satisfying portions that deliver real value.' },
  ];

  const matched = possible.filter(p => p.pattern.test(allText));

  const defaults = [
    { icon: 'star',  title: 'Highly Rated',        desc: 'Loved by the local community with top reviews.' },
    { icon: 'heart', title: 'Made with Care',       desc: 'Every detail crafted with passion and dedication.' },
    { icon: 'users', title: 'Community Favourite',   desc: 'A trusted local spot that keeps customers coming back.' },
    { icon: 'clock', title: 'Reliable & Consistent', desc: 'Dependable quality you can count on every visit.' },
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
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 019.8 6.9C15.5 4.9 17 3.5 17 3.5s1 1.5 1 7.2a7 7 0 01-7 9.3z"/><path d="M11 20V10"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z"/><path d="M19 15l.88 2.12L22 18l-2.12.88L19 21l-.88-2.12L16 18l2.12-.88L19 15z"/></svg>`,
    glass: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M12 11v11"/><path d="M5 2l2 7h10l2-7"/><path d="M7 9a5 5 0 005 5 5 5 0 005-5"/></svg>`,
    plate: `<svg viewBox="0 0 24 24" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  };

  return cards.map(c => ({
    icon: iconSVGs[c.icon] || iconSVGs.star,
    title: c.title,
    desc: c.desc,
  }));
}

// -- Featured review selector ------------------------------------------------

function pickFeaturedReview(reviews) {
  const candidates = (reviews || []).filter(r => r.text && r.text.length > 60 && r.rating >= 4);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.text.length - a.text.length;
  });
  return candidates[0];
}

// -- Estimate years in business ----------------------------------------------

function estimateYearsServing(reviews) {
  if (!reviews || reviews.length === 0) return 5;
  const timestamps = reviews
    .map(r => r.time ? new Date(r.time * 1000).getFullYear() : null)
    .filter(Boolean);
  if (timestamps.length === 0) return 5;
  const earliest = Math.min(...timestamps);
  const years = new Date().getFullYear() - earliest;
  return Math.max(years, 1);
}

// -- SVG wave divider builder ------------------------------------------------

function waveDivider(fromColor, toColor, flip) {
  const transform = flip ? ' transform="scale(1,-1)"' : '';
  return `<div style="line-height:0;overflow:hidden;background:${toColor};">
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style="display:block;width:100%;height:clamp(40px,5vw,80px);"${transform}>
      <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,0 L0,0 Z" fill="${fromColor}"/>
    </svg>
  </div>`;
}

// -- Curve divider -----------------------------------------------------------

function curveDivider(fromColor, toColor) {
  return `<div style="line-height:0;overflow:hidden;background:${toColor};">
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" style="display:block;width:100%;height:clamp(30px,4vw,60px);">
      <path d="M0,0 C480,60 960,60 1440,0 L1440,0 L0,0 Z" fill="${fromColor}"/>
    </svg>
  </div>`;
}

// -- FAQ data by business type -----------------------------------------------

function buildFAQs(business) {
  const cat = (business.category || '').toLowerCase();
  const name = business.name;

  if (/restaurant|pizza|italian|indian|chinese|thai|japanese|sushi|korean|vietnamese|mexican|greek|mediterranean|ramen/.test(cat)) {
    return [
      { q: 'Do you take reservations?', a: `We recommend calling ${name} directly to check availability and book a table, especially during peak hours and weekends.` },
      { q: 'Do you offer delivery or takeout?', a: `Many of our customers enjoy takeout from ${name}. Please call ahead to place your order and confirm delivery options in your area.` },
      { q: 'Do you accommodate dietary restrictions?', a: `${name} strives to accommodate various dietary needs. Let our staff know about any allergies or preferences when you order.` },
      { q: 'Is there parking available?', a: `Parking availability varies by location. There is typically street parking nearby, and we recommend checking Google Maps for the best options.` },
      { q: 'Can I book for large parties or events?', a: `${name} is happy to accommodate groups and special occasions. Contact us in advance to discuss group dining arrangements.` },
    ];
  }

  if (/cafe|coffee|bakery|dessert/.test(cat)) {
    return [
      { q: 'Do you offer Wi-Fi?', a: `Many of our guests enjoy spending time at ${name}. Please ask our staff about current Wi-Fi availability.` },
      { q: 'Do you cater events or offer bulk orders?', a: `${name} may be able to accommodate catering and bulk orders. Contact us in advance to discuss your needs.` },
      { q: 'Are there vegan or gluten-free options?', a: `We aim to provide options for various dietary preferences. Ask our team about current offerings.` },
      { q: 'Do you take reservations?', a: `Seating is typically on a first-come, first-served basis, but feel free to call ahead for groups.` },
      { q: 'What are your most popular items?', a: `Our regulars have their favourites! Stop in and ask our staff for recommendations, or check our reviews for popular picks.` },
    ];
  }

  return [
    { q: `What services does ${name} offer?`, a: `${name} offers a range of quality services for the local community. Contact us directly for details about our full service menu.` },
    { q: 'How do I book an appointment or visit?', a: `You can reach us by phone or visit us at our location. We recommend calling ahead to check availability.` },
    { q: 'Do you offer any promotions or discounts?', a: `We occasionally run special offers. Follow us or call to ask about current promotions.` },
    { q: 'Is parking available?', a: `Parking is generally available near our location. Check Google Maps for the most convenient options.` },
    { q: 'How can I leave a review?', a: `We appreciate your feedback! You can leave a review on our Google Business listing linked on this page.` },
  ];
}

// -- Main template function --------------------------------------------------

export default function generateLandingPage(business, config) {
  const p = getPalette(business.category);
  const apiKey = config.google?.apiKey || '';
  const brandName = config.brand?.name || 'ZB Media Group';
  const brandUrl = config.brand?.website || 'https://zbmediagroup.ca';

  // Photo URLs
  const heroPhotoRef = business.photoRefs?.[0];
  const heroPhotoUrl = heroPhotoRef
    ? `https://places.googleapis.com/v1/${heroPhotoRef}/media?maxWidthPx=1200&key=${apiKey}`
    : '';
  const hasHeroPhoto = !!heroPhotoUrl;

  // All photos for gallery
  const allPhotoRefs = business.photoRefs || [];
  const allPhotos = allPhotoRefs.map(
    ref => `https://places.googleapis.com/v1/${ref}/media?maxWidthPx=800&key=${apiKey}`
  );
  const galleryPhotos = allPhotos.slice(1);
  const showGallery = galleryPhotos.length >= 1;
  const aboutPhoto = galleryPhotos.length > 0 ? galleryPhotos[0] : '';

  // Map embed
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address || business.name)}`;

  // Content
  const tagline = buildTagline(business);
  const aboutText = buildAboutText(business);
  const starsHtml = starsSVG(business.rating, p);
  const city = extractCity(business.address);

  // Phone link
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
  const yearsServing = estimateYearsServing(business.reviews);
  const daysOpen = business.hours ? Object.keys(business.hours).length : 7;

  // Why Choose Us cards
  const whyCards = buildWhyChooseCards(business, p);

  // FAQs
  const faqs = buildFAQs(business);

  // Hours
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hasHours = business.hours && Object.keys(business.hours).length > 0;

  // Noise texture SVG as data URI
  const noiseDataUri = `data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E`;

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
  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet">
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
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      font-weight: 400;
      font-size: 16px;
      line-height: 1.7;
      color: ${p.text};
      background-color: ${p.bg};
      overflow-x: hidden;
    }

    /* Noise overlay */
    body::after {
      content: '';
      position: fixed;
      inset: 0;
      background-image: url("${noiseDataUri}");
      background-repeat: repeat;
      background-size: 256px 256px;
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }

    /* ================================================================
       TYPOGRAPHY
       ================================================================ */
    h1, h2, h3, h4 {
      font-family: 'DM Serif Display', Georgia, serif;
      font-weight: 400;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }
    h1 { font-size: clamp(2.6rem, 5.5vw + 1rem, 4.8rem); }
    h2 { font-size: clamp(1.7rem, 3vw + 0.5rem, 2.8rem); }
    h3 { font-size: clamp(1.15rem, 1.5vw + 0.4rem, 1.5rem); }
    p  { font-size: clamp(0.95rem, 0.9vw + 0.3rem, 1.1rem); }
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
    .container--wide {
      max-width: 1280px;
    }
    .section-pad {
      padding-top: clamp(4rem, 8vw, 7rem);
      padding-bottom: clamp(4rem, 8vw, 7rem);
    }
    .label {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${p.accent};
      display: inline-block;
    }

    /* Section header */
    .section-header {
      text-align: center;
      margin-bottom: clamp(2.5rem, 5vw, 4rem);
    }
    .section-header .label {
      margin-bottom: 0.75rem;
    }
    .section-header h2 {
      display: inline-block;
      position: relative;
      padding-bottom: 1rem;
    }
    .section-header h2::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 50px;
      height: 3px;
      background: ${p.accent};
      border-radius: 2px;
    }
    .section-header p {
      color: ${p.textMuted};
      max-width: 560px;
      margin: 1rem auto 0;
    }

    /* ================================================================
       ANIMATIONS -- scroll reveal
       ================================================================ */
    .sr {
      opacity: 0;
      transform: translateY(32px);
      transition: opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .sr.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .sr-d1 { transition-delay: 0.06s; }
    .sr-d2 { transition-delay: 0.14s; }
    .sr-d3 { transition-delay: 0.22s; }
    .sr-d4 { transition-delay: 0.30s; }
    .sr-d5 { transition-delay: 0.38s; }
    .sr-d6 { transition-delay: 0.50s; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(30px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.92); }
      to   { opacity: 1; transform: scale(1); }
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

    @media (prefers-reduced-motion: reduce) {
      .sr { opacity: 1; transform: none !important; transition: none !important; }
      .reveal { opacity: 1; animation: none !important; }
      .hero__bg { transform: none !important; }
      .stat__number { }
      html { scroll-behavior: auto; }
    }

    /* ================================================================
       1. STICKY NAVIGATION
       ================================================================ */
    .nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      padding: 1.1rem 0;
      transition: background 0.4s ease, box-shadow 0.4s ease, padding 0.4s ease;
      background: transparent;
    }
    .nav.scrolled {
      background: rgba(26, 26, 26, 0.97);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 4px 30px rgba(0,0,0,0.12);
      padding: 0.65rem 0;
    }
    .nav__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .nav__brand {
      font-family: 'DM Serif Display', serif;
      font-size: 1.25rem;
      color: #FFFFFF;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 240px;
      transition: opacity 0.3s;
    }
    .nav__links {
      display: flex;
      align-items: center;
      gap: 1.8rem;
      list-style: none;
    }
    .nav__links a {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.82rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: rgba(255,255,255,0.75);
      transition: color 0.25s;
      text-transform: uppercase;
      position: relative;
    }
    .nav__links a::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 0;
      height: 2px;
      background: ${p.gold};
      transition: width 0.3s ease;
    }
    .nav__links a:hover { color: #FFFFFF; }
    .nav__links a:hover::after { width: 100%; }
    .nav__cta {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 1.5rem;
      border-radius: 100px;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      background: ${p.accent};
      color: #FFFFFF !important;
      transition: background 0.3s, transform 0.3s;
      white-space: nowrap;
    }
    .nav__cta::after { display: none !important; }
    .nav__cta:hover {
      background: ${p.accentLight};
      transform: translateY(-1px);
    }
    .nav__cta svg { width: 15px; height: 15px; }

    /* Hamburger */
    .nav__hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      z-index: 1002;
    }
    .nav__hamburger span {
      display: block;
      width: 24px;
      height: 2px;
      background: #FFFFFF;
      border-radius: 2px;
      transition: transform 0.3s, opacity 0.3s;
    }
    .nav__hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .nav__hamburger.open span:nth-child(2) { opacity: 0; }
    .nav__hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

    /* Mobile nav */
    .nav__mobile-menu {
      display: none;
      position: fixed;
      top: 0;
      right: -100%;
      width: min(340px, 88vw);
      height: 100vh;
      height: 100dvh;
      background: ${p.text};
      padding: 5.5rem 2rem 2rem;
      transition: right 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 1001;
      flex-direction: column;
      gap: 0;
      overflow-y: auto;
    }
    .nav__mobile-menu.open { right: 0; }
    .nav__mobile-menu a {
      display: block;
      font-family: 'DM Sans', sans-serif;
      font-size: 1.1rem;
      font-weight: 500;
      color: rgba(255,255,255,0.85);
      padding: 1.1rem 0;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      transition: color 0.2s, padding-left 0.3s;
    }
    .nav__mobile-menu a:hover { color: #FFFFFF; padding-left: 0.5rem; }
    .nav__mobile-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 1.5rem;
      padding: 0.9rem 2rem;
      border-radius: 100px;
      background: ${p.accent};
      color: #FFFFFF;
      font-weight: 700;
      font-size: 0.95rem;
    }
    .nav__overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.55);
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.35s;
    }
    .nav__overlay.open { opacity: 1; }

    @media (max-width: 767px) {
      .nav__links { display: none; }
      .nav__hamburger { display: flex; }
      .nav__mobile-menu { display: flex; }
      .nav__overlay { display: block; }
    }

    /* ================================================================
       2. HERO
       ================================================================ */
    .hero {
      position: relative;
      min-height: 100vh;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      overflow: hidden;
    }
    .hero__bg {
      position: absolute;
      inset: -10%;
      width: 120%;
      height: 120%;
      ${hasHeroPhoto
        ? `background: url('${heroPhotoUrl}') center/cover no-repeat;`
        : `background: linear-gradient(135deg, ${p.accent} 0%, ${p.accentLight} 50%, ${p.gold} 100%);`
      }
      will-change: transform;
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      ${hasHeroPhoto
        ? `background: ${p.heroOverlay};`
        : `background: linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 100%);`
      }
      z-index: 1;
    }
    .hero::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.40) 100%);
      z-index: 1;
    }
    .hero__inner {
      position: relative;
      z-index: 2;
      max-width: 800px;
      padding: 6rem 1.5rem 4rem;
    }
    .hero__badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255,255,255,0.12);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.18);
      border-radius: 100px;
      padding: 0.45rem 1.2rem;
      margin-bottom: 1.5rem;
    }
    .hero__badge-text {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.90);
    }
    .hero h1 {
      color: #FFFFFF;
      margin-bottom: 0.8rem;
      text-shadow: 0 4px 40px rgba(0,0,0,0.30);
    }
    .hero__tagline {
      font-family: 'DM Sans', sans-serif;
      font-size: clamp(1.05rem, 1.5vw + 0.3rem, 1.35rem);
      font-weight: 300;
      color: rgba(255,255,255,0.82);
      margin: 0 auto 1.5rem;
      max-width: 580px;
      line-height: 1.6;
    }
    .hero__rating {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      background: rgba(0,0,0,0.25);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border-radius: 100px;
      padding: 0.5rem 1.3rem;
      margin-bottom: 2.5rem;
    }
    .hero__rating-stars { display: flex; align-items: center; gap: 2px; }
    .hero__rating-text {
      font-size: 0.88rem;
      font-weight: 600;
      color: rgba(255,255,255,0.90);
    }
    .hero__ctas {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* Scroll indicator */
    .hero__scroll {
      position: absolute;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
      opacity: 0.5;
      animation: scrollBounce 2s infinite;
    }
    @keyframes scrollBounce {
      0%, 100% { transform: translateX(-50%) translateY(0); }
      50% { transform: translateX(-50%) translateY(8px); }
    }

    /* ================================================================
       BUTTONS
       ================================================================ */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.9rem 2.2rem;
      border-radius: 100px;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.92rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      border: none;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn--primary {
      background: #FFFFFF;
      color: ${p.text};
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }
    .btn--primary:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    }
    .btn--outline {
      background: transparent;
      color: #FFFFFF;
      border: 2px solid rgba(255,255,255,0.40);
    }
    .btn--outline:hover {
      background: rgba(255,255,255,0.10);
      border-color: rgba(255,255,255,0.75);
      transform: translateY(-3px);
    }
    .btn--solid {
      background: ${p.accent};
      color: #FFFFFF;
      box-shadow: 0 4px 16px ${p.accentGlow};
    }
    .btn--solid:hover {
      background: ${p.accentLight};
      transform: translateY(-3px);
      box-shadow: 0 8px 28px ${p.accentGlow};
    }
    .btn--solid-white {
      background: #FFFFFF;
      color: ${p.accent};
      box-shadow: 0 4px 16px rgba(0,0,0,0.10);
    }
    .btn--solid-white:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 28px rgba(0,0,0,0.16);
    }
    .btn--outline-accent {
      background: transparent;
      color: ${p.accent};
      border: 2px solid ${p.accent};
    }
    .btn--outline-accent:hover {
      background: ${p.accent};
      color: #FFFFFF;
      transform: translateY(-3px);
    }
    .btn--outline-white {
      background: transparent;
      color: #FFFFFF;
      border: 2px solid rgba(255,255,255,0.45);
    }
    .btn--outline-white:hover {
      background: rgba(255,255,255,0.1);
      border-color: rgba(255,255,255,0.8);
      transform: translateY(-3px);
    }
    .btn svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    /* ================================================================
       3. STATS BAR
       ================================================================ */
    .stats {
      background: ${p.text};
      padding: clamp(2.5rem, 5vw, 3.5rem) 0;
      position: relative;
      overflow: hidden;
    }
    .stats::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${p.gold}, transparent);
      opacity: 0.3;
    }
    .stats__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 2rem;
      text-align: center;
    }
    .stat {
      padding: 0.5rem;
      position: relative;
    }
    .stat + .stat::before {
      content: '';
      position: absolute;
      left: -1rem;
      top: 15%;
      height: 70%;
      width: 1px;
      background: rgba(255,255,255,0.08);
    }
    .stat__number {
      font-family: 'DM Serif Display', serif;
      font-size: clamp(2.2rem, 3.5vw + 0.5rem, 3.2rem);
      color: #FFFFFF;
      line-height: 1.1;
      margin-bottom: 0.35rem;
    }
    .stat__number .stat-suffix {
      font-size: 0.6em;
      opacity: 0.7;
      font-family: 'DM Sans', sans-serif;
      font-weight: 600;
    }
    .stat__label {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.45);
    }
    @media (max-width: 600px) {
      .stat + .stat::before { display: none; }
      .stats__grid { grid-template-columns: repeat(2, 1fr); }
    }

    /* ================================================================
       4. ABOUT / HIGHLIGHTS
       ================================================================ */
    .about {
      background: ${p.bg};
      position: relative;
    }
    .about__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
      align-items: center;
    }
    @media (min-width: 768px) {
      .about__grid {
        grid-template-columns: 1fr 1fr;
        gap: 4rem;
      }
    }
    .about__text .label { margin-bottom: 0.75rem; }
    .about__text h2 {
      margin-bottom: 1rem;
      position: relative;
      display: inline-block;
    }
    .about__divider {
      width: 50px;
      height: 3px;
      background: ${p.accent};
      border-radius: 2px;
      margin-bottom: 1.5rem;
    }
    .about__text p {
      color: ${p.textMuted};
      margin-bottom: 1.5rem;
      line-height: 1.8;
    }
    .about__image-wrap {
      position: relative;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.10);
    }
    .about__image-wrap::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.1);
      pointer-events: none;
    }
    .about__image-wrap img {
      width: 100%;
      height: 420px;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .about__image-wrap:hover img {
      transform: scale(1.04);
    }
    .about__accent-shape {
      position: absolute;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: ${p.accentGlow};
      filter: blur(60px);
      z-index: -1;
    }
    .about__accent-shape--1 { top: -60px; right: -40px; }
    .about__accent-shape--2 { bottom: -40px; left: -60px; }

    /* ================================================================
       5. WHY CHOOSE US
       ================================================================ */
    .why {
      background: ${p.bgAlt};
      position: relative;
    }
    .why__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }
    .why-card {
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 16px;
      padding: 2.2rem 1.8rem;
      text-align: center;
      transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
      overflow: hidden;
    }
    .why-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: ${p.accent};
      opacity: 0;
      transition: opacity 0.3s;
    }
    .why-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 50px rgba(0,0,0,0.08);
    }
    .why-card:hover::before { opacity: 1; }
    .why-card__icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 1.2rem;
      background: ${p.accentGlow};
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.3s;
    }
    .why-card:hover .why-card__icon {
      background: ${p.accent};
    }
    .why-card__icon svg {
      width: 26px;
      height: 26px;
      transition: stroke 0.3s;
    }
    .why-card:hover .why-card__icon svg {
      stroke: #FFFFFF;
    }
    .why-card h3 {
      margin-bottom: 0.6rem;
      font-size: 1.15rem;
    }
    .why-card p {
      color: ${p.textMuted};
      font-size: 0.92rem;
      line-height: 1.65;
    }

    /* ================================================================
       6. PHOTO GALLERY
       ================================================================ */
    .gallery {
      background: ${p.bg};
      position: relative;
    }
    .gallery__grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .gallery__item {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      aspect-ratio: 4/3;
      cursor: pointer;
    }
    .gallery__item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .gallery__item::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.4) 100%);
      opacity: 0;
      transition: opacity 0.35s;
    }
    .gallery__item:hover img { transform: scale(1.08); }
    .gallery__item:hover::after { opacity: 1; }
    .gallery__single {
      position: relative;
      border-radius: 16px;
      overflow: hidden;
      max-height: 420px;
    }
    .gallery__single img {
      width: 100%;
      height: 420px;
      object-fit: cover;
    }
    .gallery__single-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.55) 100%);
      display: flex;
      align-items: flex-end;
      padding: 2rem;
    }
    .gallery__single-overlay p {
      color: #FFFFFF;
      font-family: 'DM Serif Display', serif;
      font-size: clamp(1.2rem, 2vw, 1.6rem);
    }

    /* ================================================================
       7. FEATURED REVIEW / PULL QUOTE
       ================================================================ */
    .pullquote {
      background: ${p.text};
      position: relative;
      overflow: hidden;
    }
    .pullquote__inner {
      text-align: center;
      max-width: 780px;
      margin: 0 auto;
      position: relative;
    }
    .pullquote__marks {
      font-family: 'DM Serif Display', serif;
      font-size: clamp(6rem, 12vw, 10rem);
      line-height: 0.5;
      color: ${p.accent};
      opacity: 0.25;
      position: absolute;
      top: -0.5rem;
      left: 50%;
      transform: translateX(-50%);
      user-select: none;
      pointer-events: none;
    }
    .pullquote__text {
      font-family: 'DM Serif Display', serif;
      font-size: clamp(1.3rem, 2.5vw + 0.4rem, 2rem);
      font-style: italic;
      line-height: 1.5;
      color: rgba(255,255,255,0.90);
      position: relative;
      z-index: 1;
      margin-bottom: 2rem;
    }
    .pullquote__author {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
    }
    .pullquote__avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: ${p.accent};
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      font-family: 'DM Sans', sans-serif;
      font-weight: 700;
      font-size: 1.1rem;
      flex-shrink: 0;
    }
    .pullquote__author-info {
      text-align: left;
    }
    .pullquote__author-name {
      color: #FFFFFF;
      font-weight: 600;
      font-size: 0.95rem;
    }
    .pullquote__author-stars {
      display: flex;
      align-items: center;
      gap: 2px;
      margin-top: 2px;
    }
    .pullquote__glow {
      position: absolute;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: ${p.accent};
      opacity: 0.06;
      filter: blur(80px);
    }
    .pullquote__glow--1 { top: -100px; left: -100px; }
    .pullquote__glow--2 { bottom: -100px; right: -100px; }

    /* ================================================================
       8. REVIEWS GRID
       ================================================================ */
    .reviews {
      background: ${p.bgAlt};
      position: relative;
    }
    .reviews__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }
    .review-card {
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 16px;
      padding: 2rem;
      transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
    }
    .review-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 16px 48px rgba(0,0,0,0.08);
    }
    .review-card__stars {
      display: flex;
      gap: 2px;
      margin-bottom: 1rem;
    }
    .review-card__text {
      color: ${p.textMuted};
      font-size: 0.95rem;
      line-height: 1.7;
      margin-bottom: 1.2rem;
      font-style: italic;
    }
    .review-card__author {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .review-card__avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: ${p.accentGlow};
      color: ${p.accent};
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.9rem;
      flex-shrink: 0;
    }
    .review-card__name {
      font-weight: 600;
      font-size: 0.9rem;
    }
    .review-card__via {
      font-size: 0.78rem;
      color: ${p.textMuted};
    }
    .review-card__quote-icon {
      position: absolute;
      top: 1.5rem;
      right: 1.5rem;
      opacity: 0.06;
    }

    /* ================================================================
       9. HOURS OF OPERATION
       ================================================================ */
    .hours {
      background: ${p.bg};
      position: relative;
    }
    .hours__layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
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
      transition: background 0.2s;
    }
    .hours__table tr:hover { background: ${p.accentGlow}; }
    .hours__table tr.today {
      background: ${p.accentGlow};
      font-weight: 600;
    }
    .hours__table tr.today td:first-child {
      color: ${p.accent};
    }
    .hours__table td {
      padding: 0.9rem 0.5rem;
      font-size: 0.95rem;
    }
    .hours__table td:first-child {
      font-weight: 500;
      width: 45%;
    }
    .hours__table td:last-child {
      text-align: right;
      color: ${p.textMuted};
    }
    .hours__cta-box {
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 20px;
      padding: 2.5rem;
      text-align: center;
      box-shadow: 0 8px 32px rgba(0,0,0,0.04);
    }
    .hours__cta-box h3 {
      margin-bottom: 0.75rem;
      font-size: 1.35rem;
    }
    .hours__cta-box p {
      color: ${p.textMuted};
      margin-bottom: 1.5rem;
      font-size: 0.95rem;
    }
    .hours__cta-box .btn {
      width: 100%;
      justify-content: center;
      margin-bottom: 0.75rem;
    }

    /* ================================================================
       10. CTA BANNER
       ================================================================ */
    .cta-banner {
      background: ${p.accent};
      position: relative;
      overflow: hidden;
    }
    .cta-banner::before {
      content: '';
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 50%),
        radial-gradient(circle at 80% 50%, rgba(255,255,255,0.05) 0%, transparent 50%);
    }
    .cta-banner__inner {
      text-align: center;
      position: relative;
      z-index: 1;
      padding: clamp(3rem, 6vw, 5rem) 0;
    }
    .cta-banner h2 {
      color: #FFFFFF;
      margin-bottom: 0.6rem;
      font-size: clamp(1.6rem, 3vw + 0.5rem, 2.5rem);
    }
    .cta-banner p {
      color: rgba(255,255,255,0.80);
      margin-bottom: 2rem;
      font-size: 1.05rem;
    }
    .cta-banner__btns {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* ================================================================
       11. LOCATION & CONTACT
       ================================================================ */
    .location {
      background: ${p.bgAlt};
      position: relative;
    }
    .location__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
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
      box-shadow: 0 12px 40px rgba(0,0,0,0.08);
      min-height: 350px;
    }
    .location__map iframe {
      width: 100%;
      height: 100%;
      min-height: 350px;
      border: none;
      display: block;
    }
    .location__details {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
    }
    .contact-card {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      background: ${p.cardBg};
      border: 1px solid ${p.cardBorder};
      border-radius: 14px;
      padding: 1.3rem 1.5rem;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .contact-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
    }
    .contact-card__icon {
      width: 44px;
      height: 44px;
      background: ${p.accentGlow};
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .contact-card__icon svg {
      width: 20px;
      height: 20px;
      stroke: ${p.accent};
    }
    .contact-card__label {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: ${p.textMuted};
      margin-bottom: 0.2rem;
    }
    .contact-card__value {
      font-weight: 500;
      font-size: 0.95rem;
      color: ${p.text};
      word-break: break-word;
    }
    .contact-card__value a {
      color: ${p.accent};
      text-decoration: underline;
      text-decoration-color: ${p.accentGlow};
      text-underline-offset: 2px;
    }
    .contact-card__value a:hover {
      text-decoration-color: ${p.accent};
    }

    /* ================================================================
       12. FAQ
       ================================================================ */
    .faq {
      background: ${p.bg};
      position: relative;
    }
    .faq__list {
      max-width: 720px;
      margin: 0 auto;
    }
    .faq__item {
      border-bottom: 1px solid ${p.cardBorder};
    }
    .faq__question {
      width: 100%;
      background: none;
      border: none;
      padding: 1.3rem 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      cursor: pointer;
      text-align: left;
      font-family: 'DM Sans', sans-serif;
      font-size: 1.02rem;
      font-weight: 600;
      color: ${p.text};
      transition: color 0.2s;
    }
    .faq__question:hover { color: ${p.accent}; }
    .faq__icon {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: ${p.accentGlow};
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.3s, transform 0.3s;
    }
    .faq__item.open .faq__icon {
      background: ${p.accent};
      transform: rotate(180deg);
    }
    .faq__icon svg {
      width: 14px;
      height: 14px;
      stroke: ${p.accent};
      stroke-width: 2.5;
      transition: stroke 0.3s;
    }
    .faq__item.open .faq__icon svg {
      stroke: #FFFFFF;
    }
    .faq__answer {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                  padding 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .faq__item.open .faq__answer {
      max-height: 300px;
    }
    .faq__answer p {
      color: ${p.textMuted};
      font-size: 0.95rem;
      line-height: 1.7;
      padding-bottom: 1.3rem;
    }

    /* ================================================================
       13. FOOTER
       ================================================================ */
    .footer {
      background: ${p.text};
      padding: clamp(2.5rem, 5vw, 3.5rem) 0;
      text-align: center;
      position: relative;
    }
    .footer::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
    }
    .footer__brand {
      font-family: 'DM Serif Display', serif;
      font-size: 1.1rem;
      color: rgba(255,255,255,0.85);
      margin-bottom: 0.5rem;
    }
    .footer__credit {
      font-size: 0.82rem;
      color: rgba(255,255,255,0.35);
      line-height: 1.6;
    }
    .footer__credit a {
      color: rgba(255,255,255,0.55);
      text-decoration: underline;
      text-decoration-color: rgba(255,255,255,0.15);
      text-underline-offset: 2px;
      transition: color 0.2s;
    }
    .footer__credit a:hover { color: rgba(255,255,255,0.80); }
    .footer__links {
      display: flex;
      justify-content: center;
      gap: 1.5rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }
    .footer__links a {
      font-size: 0.8rem;
      font-weight: 500;
      color: rgba(255,255,255,0.4);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      transition: color 0.2s;
    }
    .footer__links a:hover { color: rgba(255,255,255,0.7); }
  </style>
</head>
<body>

  <!-- ============================================================
       1. STICKY NAVIGATION
       ============================================================ -->
  <nav class="nav" id="nav">
    <div class="container nav__inner">
      <a href="#" class="nav__brand">${escapeHtml(business.name)}</a>
      <ul class="nav__links">
        <li><a href="#about">About</a></li>
        <li><a href="#reviews">Reviews</a></li>
        <li><a href="#hours">Hours</a></li>
        <li><a href="#contact">Contact</a></li>
        <li>
          <a href="${phoneHref}" class="nav__cta">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
            Call Now
          </a>
        </li>
      </ul>
      <button class="nav__hamburger" id="hamburger" aria-label="Open menu">
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="nav__mobile-menu" id="mobileMenu">
      <a href="#about" class="mobile-link">About</a>
      <a href="#reviews" class="mobile-link">Reviews</a>
      <a href="#hours" class="mobile-link">Hours</a>
      <a href="#contact" class="mobile-link">Contact</a>
      <a href="${phoneHref}" class="nav__mobile-cta mobile-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
        Call Now
      </a>
    </div>
    <div class="nav__overlay" id="navOverlay"></div>
  </nav>

  <!-- ============================================================
       2. HERO SECTION
       ============================================================ -->
  <section class="hero" id="hero">
    <div class="hero__bg" id="heroBg"></div>
    <div class="hero__inner container">
      <div class="hero__badge reveal d1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="${p.gold}" xmlns="http://www.w3.org/2000/svg"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        <span class="hero__badge-text">${escapeHtml(business.category || 'Local Business')}</span>
      </div>
      <h1 class="reveal d2">${escapeHtml(business.name)}</h1>
      <p class="hero__tagline reveal d3">${escapeHtml(tagline)}</p>
      <div class="hero__rating reveal d4">
        <div class="hero__rating-stars">${starsHtml}</div>
        <span class="hero__rating-text">${business.rating} stars from ${business.reviewCount}+ reviews</span>
      </div>
      <div class="hero__ctas reveal d5">
        <a href="${phoneHref}" class="btn btn--primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
          Call Now
        </a>
        <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener" class="btn btn--outline">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          Get Directions
        </a>
      </div>
    </div>
    <div class="hero__scroll">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>
    </div>
  </section>

  <!-- ============================================================
       3. STATS BAR
       ============================================================ -->
  <section class="stats" id="statsBar">
    <div class="container">
      <div class="stats__grid">
        <div class="stat">
          <div class="stat__number"><span class="counter" data-target="${business.rating}" data-decimals="1">0</span></div>
          <div class="stat__label">Star Rating</div>
        </div>
        <div class="stat">
          <div class="stat__number"><span class="counter" data-target="${business.reviewCount}" data-decimals="0">0</span><span class="stat-suffix">+</span></div>
          <div class="stat__label">Reviews</div>
        </div>
        <div class="stat">
          <div class="stat__number"><span class="counter" data-target="${daysOpen}" data-decimals="0">0</span></div>
          <div class="stat__label">Days Open</div>
        </div>
        <div class="stat">
          <div class="stat__number"><span class="counter" data-target="${yearsServing}" data-decimals="0">0</span><span class="stat-suffix">+</span></div>
          <div class="stat__label">Years Serving</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================================
       4. ABOUT / HIGHLIGHTS
       ============================================================ -->
  ${waveDivider(p.text, p.bg, false)}
  <section class="about section-pad" id="about">
    <div class="container">
      <div class="about__grid">
        <div class="about__text sr">
          <span class="label">Our Story</span>
          <h2>Welcome to ${escapeHtml(business.name)}</h2>
          <div class="about__divider"></div>
          <p>${escapeHtml(aboutText)}</p>
          ${business.email ? `<a href="mailto:${escapeHtml(business.email)}" class="btn btn--outline-accent">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Get In Touch
          </a>` : ''}
        </div>
        ${aboutPhoto ? `
        <div class="about__image-wrap sr sr-d2">
          <div class="about__accent-shape about__accent-shape--1"></div>
          <div class="about__accent-shape about__accent-shape--2"></div>
          <img src="${escapeHtml(aboutPhoto)}" alt="${escapeHtml(business.name)} interior" loading="lazy">
        </div>
        ` : `
        <div class="about__image-wrap sr sr-d2" style="background: ${p.bgAlt}; min-height: 300px; display: flex; align-items: center; justify-content: center;">
          <div style="text-align: center; padding: 3rem;">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="${p.cardBorder}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <p style="margin-top: 1rem; color: ${p.textMuted}; font-size: 0.9rem;">Visit us at<br><strong>${escapeHtml(business.address || '')}</strong></p>
          </div>
        </div>
        `}
      </div>
    </div>
  </section>

  <!-- ============================================================
       5. WHY CHOOSE US
       ============================================================ -->
  ${curveDivider(p.bg, p.bgAlt)}
  <section class="why section-pad" id="why">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Why Choose Us</span>
        <h2>What Makes Us Special</h2>
        <p>Discover what our guests love most about their experience with us.</p>
      </div>
      <div class="why__grid">
        ${whyCards.map((card, i) => `
        <div class="why-card sr sr-d${i + 1}">
          <div class="why-card__icon">${card.icon}</div>
          <h3>${escapeHtml(card.title)}</h3>
          <p>${escapeHtml(card.desc)}</p>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- ============================================================
       6. PHOTO GALLERY
       ============================================================ -->
  ${showGallery ? `
  ${waveDivider(p.bgAlt, p.bg, false)}
  <section class="gallery section-pad" id="gallery">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Gallery</span>
        <h2>A Glimpse Inside</h2>
      </div>
      ${galleryPhotos.length >= 2 ? `
      <div class="gallery__grid">
        ${galleryPhotos.map((photo, i) => `
        <div class="gallery__item sr sr-d${Math.min(i + 1, 4)}">
          <img src="${escapeHtml(photo)}" alt="${escapeHtml(business.name)} photo ${i + 2}" loading="lazy">
        </div>
        `).join('')}
      </div>
      ` : `
      <div class="gallery__single sr">
        <img src="${escapeHtml(galleryPhotos[0])}" alt="${escapeHtml(business.name)} photo" loading="lazy">
        <div class="gallery__single-overlay">
          <p>Step inside ${escapeHtml(business.name)}</p>
        </div>
      </div>
      `}
    </div>
  </section>
  ` : ''}

  <!-- ============================================================
       7. FEATURED REVIEW / PULL QUOTE
       ============================================================ -->
  ${featuredReview ? `
  ${showGallery ? curveDivider(p.bg, p.text) : curveDivider(p.bgAlt, p.text)}
  <section class="pullquote section-pad" id="pullquote">
    <div class="container">
      <div class="pullquote__inner sr">
        <div class="pullquote__glow pullquote__glow--1"></div>
        <div class="pullquote__glow pullquote__glow--2"></div>
        <div class="pullquote__marks">&ldquo;</div>
        <p class="pullquote__text">${escapeHtml(truncate(featuredReview.text, 280))}</p>
        <div class="pullquote__author">
          <div class="pullquote__avatar">${escapeHtml((featuredReview.author || '?')[0])}</div>
          <div class="pullquote__author-info">
            <div class="pullquote__author-name">${escapeHtml(featuredReview.author || 'A Happy Customer')}</div>
            <div class="pullquote__author-stars">${starsSVG(featuredReview.rating, p)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ============================================================
       8. REVIEWS GRID
       ============================================================ -->
  ${featuredReview ? waveDivider(p.text, p.bgAlt, false) : (showGallery ? curveDivider(p.bg, p.bgAlt) : curveDivider(p.bgAlt, p.bgAlt))}
  <section class="reviews section-pad" id="reviews">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Testimonials</span>
        <h2>What Our Guests Say</h2>
        <p>Real reviews from real customers who love ${escapeHtml(business.name)}.</p>
      </div>
      ${gridReviews.length > 0 ? `
      <div class="reviews__grid">
        ${gridReviews.map((review, i) => `
        <div class="review-card sr sr-d${Math.min(i + 1, 4)}">
          <div class="review-card__quote-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="${p.accent}"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
          </div>
          <div class="review-card__stars">${starsSVG(review.rating, p)}</div>
          <p class="review-card__text">&ldquo;${escapeHtml(truncate(review.text, 200))}&rdquo;</p>
          <div class="review-card__author">
            <div class="review-card__avatar">${escapeHtml((review.author || '?')[0])}</div>
            <div>
              <div class="review-card__name">${escapeHtml(review.author || 'Customer')}</div>
              <div class="review-card__via">Google Review</div>
            </div>
          </div>
        </div>
        `).join('')}
      </div>
      ` : '<p style="text-align:center;color:' + p.textMuted + ';">No reviews to display yet.</p>'}
    </div>
  </section>

  <!-- ============================================================
       9. HOURS OF OPERATION
       ============================================================ -->
  ${waveDivider(p.bgAlt, p.bg, false)}
  ${hasHours ? `
  <section class="hours section-pad" id="hours">
    <div class="container">
      <div class="section-header sr">
        <span class="label">Visit Us</span>
        <h2>Hours of Operation</h2>
      </div>
      <div class="hours__layout">
        <div class="sr">
          <table class="hours__table">
            ${daysOrder.map(day => {
              const hrs = business.hours[day];
              return `<tr data-day="${day}">
                <td>${day}</td>
                <td>${hrs ? escapeHtml(hrs) : 'Closed'}</td>
              </tr>`;
            }).join('')}
          </table>
        </div>
        <div class="hours__cta-box sr sr-d2">
          <h3>Ready to Visit?</h3>
          <p>We would love to welcome you. Give us a call or stop by today.</p>
          <a href="${phoneHref}" class="btn btn--solid">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
            Call ${escapeHtml(phoneDisplay)}
          </a>
          <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener" class="btn btn--outline-accent">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            Get Directions
          </a>
        </div>
      </div>
    </div>
  </section>
  ` : ''}

  <!-- ============================================================
       10. CTA BANNER
       ============================================================ -->
  <section class="cta-banner" id="ctaBanner">
    <div class="container cta-banner__inner sr">
      <h2>Ready to experience ${escapeHtml(business.name)}?</h2>
      <p>${escapeHtml(city ? `Join hundreds of happy customers in ${city}. Come see what everyone is talking about.` : 'Join hundreds of happy customers. Come see what everyone is talking about.')}</p>
      <div class="cta-banner__btns">
        <a href="${phoneHref}" class="btn btn--solid-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
          Call Now
        </a>
        <a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener" class="btn btn--outline-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          Get Directions
        </a>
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
      </div>
      <div class="location__grid">
        <div class="location__map sr">
          <iframe
            src="${escapeHtml(mapEmbedUrl)}"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="Map showing ${escapeHtml(business.name)}"
          ></iframe>
        </div>
        <div class="location__details sr sr-d2">
          ${business.address ? `
          <div class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Address</div>
              <div class="contact-card__value"><a href="${escapeHtml(business.googleMapsUrl || '#')}" target="_blank" rel="noopener">${escapeHtml(business.address)}</a></div>
            </div>
          </div>
          ` : ''}

          ${business.phone ? `
          <div class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Phone</div>
              <div class="contact-card__value"><a href="${phoneHref}">${escapeHtml(phoneDisplay)}</a></div>
            </div>
          </div>
          ` : ''}

          ${business.email ? `
          <div class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Email</div>
              <div class="contact-card__value"><a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a></div>
            </div>
          </div>
          ` : ''}

          ${business.googleMapsUrl ? `
          <div class="contact-card">
            <div class="contact-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
            </div>
            <div>
              <div class="contact-card__label">Google Maps</div>
              <div class="contact-card__value"><a href="${escapeHtml(business.googleMapsUrl)}" target="_blank" rel="noopener">View on Google Maps</a></div>
            </div>
          </div>
          ` : ''}
        </div>
      </div>
    </div>
  </section>

  <!-- ============================================================
       12. FAQ
       ============================================================ -->
  ${curveDivider(p.bgAlt, p.bg)}
  <section class="faq section-pad" id="faq">
    <div class="container">
      <div class="section-header sr">
        <span class="label">FAQ</span>
        <h2>Frequently Asked Questions</h2>
      </div>
      <div class="faq__list">
        ${faqs.map((faq, i) => `
        <div class="faq__item sr sr-d${Math.min(i + 1, 5)}">
          <button class="faq__question" aria-expanded="false">
            <span>${escapeHtml(faq.q)}</span>
            <span class="faq__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
          </button>
          <div class="faq__answer">
            <p>${escapeHtml(faq.a)}</p>
          </div>
        </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- ============================================================
       13. FOOTER
       ============================================================ -->
  <footer class="footer">
    <div class="container">
      <div class="footer__brand">${escapeHtml(business.name)}</div>
      <p class="footer__credit">
        Website crafted by <a href="${escapeHtml(brandUrl)}" target="_blank" rel="noopener">${escapeHtml(brandName)}</a>
      </p>
      <div class="footer__links">
        <a href="#about">About</a>
        <a href="#reviews">Reviews</a>
        <a href="#hours">Hours</a>
        <a href="#contact">Contact</a>
      </div>
    </div>
  </footer>

  <!-- ============================================================
       JAVASCRIPT
       ============================================================ -->
  <script>
  (function() {
    'use strict';

    /* ---- Sticky nav ---- */
    var nav = document.getElementById('nav');
    var lastScroll = 0;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (y > 60) { nav.classList.add('scrolled'); }
      else { nav.classList.remove('scrolled'); }
      lastScroll = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---- Mobile menu ---- */
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');
    var overlay = document.getElementById('navOverlay');
    function toggleMenu() {
      var isOpen = mobileMenu.classList.contains('open');
      if (isOpen) {
        mobileMenu.classList.remove('open');
        overlay.classList.remove('open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
      } else {
        mobileMenu.classList.add('open');
        overlay.classList.add('open');
        hamburger.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    }
    hamburger.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', toggleMenu);
    var mobileLinks = document.querySelectorAll('.mobile-link');
    for (var i = 0; i < mobileLinks.length; i++) {
      mobileLinks[i].addEventListener('click', function() {
        if (mobileMenu.classList.contains('open')) toggleMenu();
      });
    }

    /* ---- Parallax hero background ---- */
    var heroBg = document.getElementById('heroBg');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (heroBg && !reduceMotion) {
      var ticking = false;
      window.addEventListener('scroll', function() {
        if (!ticking) {
          window.requestAnimationFrame(function() {
            var y = window.pageYOffset;
            if (y < window.innerHeight * 1.5) {
              heroBg.style.transform = 'translateY(' + (y * 0.35) + 'px)';
            }
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }

    /* ---- Scroll reveal (IntersectionObserver) ---- */
    if ('IntersectionObserver' in window && !reduceMotion) {
      var srElements = document.querySelectorAll('.sr');
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      srElements.forEach(function(el) { observer.observe(el); });
    } else {
      var srAll = document.querySelectorAll('.sr');
      srAll.forEach(function(el) { el.classList.add('visible'); });
    }

    /* ---- Animated counters ---- */
    var counters = document.querySelectorAll('.counter');
    var countersAnimated = false;

    function animateCounters() {
      if (countersAnimated || reduceMotion) return;
      countersAnimated = true;
      counters.forEach(function(counter) {
        var target = parseFloat(counter.getAttribute('data-target'));
        var decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
        var duration = 2000;
        var start = 0;
        var startTime = null;

        function easeOutCubic(t) {
          return 1 - Math.pow(1 - t, 3);
        }

        function step(timestamp) {
          if (!startTime) startTime = timestamp;
          var progress = Math.min((timestamp - startTime) / duration, 1);
          var easedProgress = easeOutCubic(progress);
          var current = start + (target - start) * easedProgress;
          counter.textContent = current.toFixed(decimals);
          if (progress < 1) {
            window.requestAnimationFrame(step);
          }
        }
        window.requestAnimationFrame(step);
      });
    }

    if (reduceMotion) {
      counters.forEach(function(counter) {
        var target = parseFloat(counter.getAttribute('data-target'));
        var decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
        counter.textContent = target.toFixed(decimals);
      });
    } else if ('IntersectionObserver' in window) {
      var statsBar = document.getElementById('statsBar');
      if (statsBar) {
        var statsObserver = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              animateCounters();
              statsObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.3 });
        statsObserver.observe(statsBar);
      }
    } else {
      animateCounters();
    }

    /* ---- FAQ accordion ---- */
    var faqItems = document.querySelectorAll('.faq__question');
    faqItems.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var parent = btn.parentElement;
        var isOpen = parent.classList.contains('open');
        // Close all first
        document.querySelectorAll('.faq__item.open').forEach(function(item) {
          item.classList.remove('open');
          item.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
        });
        // Open this one if it was closed
        if (!isOpen) {
          parent.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* ---- Highlight today in hours table ---- */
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
