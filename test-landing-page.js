// ---------------------------------------------------------------------------
// Test script — generates sample landing pages and opens one in the browser
// Run: node test-landing-page.js
// ---------------------------------------------------------------------------

import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import generateLandingPage from './src/templates/landing-page.js';

// Fake config (no real API key — photos and maps won't load, but layout will)
const config = {
  brand: {
    name: 'ZB Media Group',
    website: 'https://zbmediagroup.ca',
  },
  google: {
    apiKey: 'DEMO_KEY',
  },
};

// ── Sample businesses covering different palettes ────────────────────────────

const samples = [
  {
    placeId: 'ChIJ_PIZZA_001',
    name: "Joe's Pizza",
    address: '123 Main St, Mississauga, ON L5B 2C9',
    phone: '+1 905-555-1234',
    email: 'joe@joespizza.com',
    category: 'Pizza Restaurant',
    subcategories: ['Italian Restaurant', 'Pizza Delivery'],
    rating: 4.5,
    reviewCount: 128,
    reviews: [
      { author: 'Sarah M.', rating: 5, text: "Best pizza in Mississauga! The crust is perfectly crispy and the toppings are always fresh. We've been coming here for years and it never disappoints. The family atmosphere is wonderful." },
      { author: 'David K.', rating: 5, text: "Authentic Italian flavours that remind me of my trip to Naples. Generous portions and friendly staff. A hidden gem in the neighbourhood." },
      { author: 'Priya R.', rating: 4, text: 'Great value for the quality you get. The margherita is outstanding and the garlic bread is addictive. Quick service even on busy Friday nights.' },
      { author: 'Tom L.', rating: 5, text: "Family-owned and you can tell they care about every dish. The homemade sauce is incredible. Clean restaurant with a cozy vibe." },
    ],
    description: 'Family-owned pizza restaurant serving Mississauga since 1998. Handmade dough, imported Italian ingredients, and recipes passed down through generations.',
    hours: {
      Monday: '11:00 AM - 10:00 PM',
      Tuesday: '11:00 AM - 10:00 PM',
      Wednesday: '11:00 AM - 10:00 PM',
      Thursday: '11:00 AM - 11:00 PM',
      Friday: '11:00 AM - 12:00 AM',
      Saturday: '12:00 PM - 12:00 AM',
      Sunday: '12:00 PM - 9:00 PM',
    },
    googleMapsUrl: 'https://maps.google.com/?cid=12345',
    photoRefs: [
      'places/ChIJ_PIZZA_001/photos/abc123',
      'places/ChIJ_PIZZA_001/photos/def456',
    ],
    slug: 'joes-pizza',
  },
  {
    placeId: 'ChIJ_INDIAN_001',
    name: 'Spice Palace',
    address: '456 Hurontario St, Mississauga, ON L5A 1H4',
    phone: '+1 905-555-5678',
    email: 'info@spicepalace.ca',
    category: 'Indian Restaurant',
    subcategories: ['South Asian Restaurant', 'Halal Restaurant'],
    rating: 4.7,
    reviewCount: 245,
    reviews: [
      { author: 'Aisha N.', rating: 5, text: 'The most authentic butter chicken I have had outside of India. The naan is freshly baked and the spice levels are perfect. A true gem!' },
      { author: 'James W.', rating: 5, text: "Incredible flavours and generous portions. The biryani is a must-try. Staff is warm and welcoming. We come here every week." },
      { author: 'Lisa C.', rating: 4, text: 'Beautiful atmosphere and amazing food. The tandoori platter is outstanding. A bit of a wait on weekends but absolutely worth it.' },
    ],
    description: 'Authentic North Indian and Mughlai cuisine prepared by chefs with over 20 years of experience. Fresh spices ground in-house daily.',
    hours: {
      Monday: '11:30 AM - 10:00 PM',
      Tuesday: '11:30 AM - 10:00 PM',
      Wednesday: '11:30 AM - 10:00 PM',
      Thursday: '11:30 AM - 10:00 PM',
      Friday: '11:30 AM - 11:00 PM',
      Saturday: '12:00 PM - 11:00 PM',
      Sunday: '12:00 PM - 9:30 PM',
    },
    googleMapsUrl: 'https://maps.google.com/?cid=23456',
    photoRefs: [
      'places/ChIJ_INDIAN_001/photos/ghi789',
      'places/ChIJ_INDIAN_001/photos/jkl012',
    ],
    slug: 'spice-palace',
  },
  {
    placeId: 'ChIJ_SUSHI_001',
    name: 'Sakura Sushi House',
    address: '789 Lakeshore Rd E, Port Credit, ON L5G 1E2',
    phone: '+1 905-555-9012',
    email: null,
    category: 'Sushi Restaurant',
    subcategories: ['Japanese Restaurant', 'Seafood Restaurant'],
    rating: 4.3,
    reviewCount: 89,
    reviews: [
      { author: 'Michael T.', rating: 5, text: 'Fresh sashimi and creative rolls. The dragon roll is out of this world. Clean, minimalist space with great attention to detail.' },
      { author: 'Emily R.', rating: 4, text: 'Excellent quality fish and friendly service. The lunch specials are a fantastic value. Love the calm, Japanese-inspired atmosphere.' },
    ],
    description: 'Traditional and modern Japanese cuisine featuring the freshest fish sourced daily from local markets.',
    hours: {
      Monday: 'Closed',
      Tuesday: '11:30 AM - 9:30 PM',
      Wednesday: '11:30 AM - 9:30 PM',
      Thursday: '11:30 AM - 9:30 PM',
      Friday: '11:30 AM - 10:30 PM',
      Saturday: '12:00 PM - 10:30 PM',
      Sunday: '12:00 PM - 9:00 PM',
    },
    googleMapsUrl: 'https://maps.google.com/?cid=34567',
    photoRefs: [],
    slug: 'sakura-sushi-house',
  },
  {
    placeId: 'ChIJ_CAFE_001',
    name: 'The Grinding Bean',
    address: '22 Queen St S, Streetsville, ON L5M 1K2',
    phone: '+1 905-555-3333',
    email: 'hello@grindingbean.ca',
    category: 'Cafe',
    subcategories: ['Coffee Shop', 'Bakery'],
    rating: 4.8,
    reviewCount: 312,
    reviews: [
      { author: 'Anna P.', rating: 5, text: 'The best lattes in Streetsville, hands down. The pastries are all made in-house and the sourdough croissant is life-changing. Such a cozy, welcoming spot.' },
      { author: 'Ryan S.', rating: 5, text: "Friendly baristas who remember your name. Excellent pour-over coffee and the atmosphere is perfect for working or catching up with friends." },
      { author: 'Michelle D.', rating: 5, text: 'Amazing cafe! Fresh baked goods every morning. The avocado toast is delicious and the prices are very reasonable for the quality.' },
    ],
    description: 'A cozy neighbourhood cafe in the heart of Streetsville serving specialty coffee, house-baked pastries, and wholesome brunch.',
    hours: {
      Monday: '7:00 AM - 5:00 PM',
      Tuesday: '7:00 AM - 5:00 PM',
      Wednesday: '7:00 AM - 5:00 PM',
      Thursday: '7:00 AM - 5:00 PM',
      Friday: '7:00 AM - 6:00 PM',
      Saturday: '8:00 AM - 6:00 PM',
      Sunday: '8:00 AM - 4:00 PM',
    },
    googleMapsUrl: 'https://maps.google.com/?cid=45678',
    photoRefs: ['places/ChIJ_CAFE_001/photos/mno345'],
    slug: 'the-grinding-bean',
  },
];

// ── Generate pages ───────────────────────────────────────────────────────────

const outDir = path.resolve('test-pages');
fs.mkdirSync(outDir, { recursive: true });

for (const biz of samples) {
  const html = generateLandingPage(biz, config);
  const bizDir = path.join(outDir, biz.slug);
  fs.mkdirSync(bizDir, { recursive: true });
  fs.writeFileSync(path.join(bizDir, 'index.html'), html, 'utf-8');
  console.log(`  Generated: ${biz.slug}/index.html`);
}

console.log(`\nAll ${samples.length} test pages written to ${outDir}/`);

// Open the first page in the default browser
const firstPage = path.join(outDir, samples[0].slug, 'index.html');
const openCmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
exec(`${openCmd} "${firstPage}"`, (err) => {
  if (err) console.log(`Could not auto-open browser. Open manually: ${firstPage}`);
  else console.log(`Opened ${samples[0].name} page in browser.`);
});
