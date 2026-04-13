import config from '../config.js';
import logger from './utils/logger.js';
import { filterNewBusinesses } from './utils/dedup.js';
import slugify from 'slugify';
import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';

const API_BASE = 'https://places.googleapis.com/v1/places:searchText';

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Google Places API (New) — Text Search with pagination
// ---------------------------------------------------------------------------

async function searchPlaces(query) {
  const allPlaces = [];
  let pageToken = null;

  do {
    const body = {
      textQuery: query,
      languageCode: 'en',
      ...(pageToken && { pageToken }),
    };

    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': config.google.apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.nationalPhoneNumber',
          'places.rating',
          'places.userRatingCount',
          'places.regularOpeningHours',
          'places.websiteUri',
          'places.googleMapsUri',
          'places.photos',
          'places.types',
          'places.reviews',
          'places.editorialSummary',
          'nextPageToken',
        ].join(','),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      logger.error(`Places API error: ${response.status} — ${err}`);
      break;
    }

    const data = await response.json();
    if (data.places) {
      allPlaces.push(...data.places);
    }

    pageToken = data.nextPageToken || null;

    if (pageToken) {
      await delay(config.google.delayBetweenApiCalls);
    }
  } while (pageToken);

  return allPlaces;
}

// ---------------------------------------------------------------------------
// Normalization — convert raw Places API response into a clean business object
// ---------------------------------------------------------------------------

function normalizeBusiness(place) {
  const name = place.displayName?.text || 'Unknown Business';

  const reviews = (place.reviews || []).slice(0, 5).map(r => ({
    author: r.authorAttribution?.displayName || 'Anonymous',
    rating: r.rating || 0,
    text: r.text?.text || '',
  }));

  const hours = {};
  if (place.regularOpeningHours?.weekdayDescriptions) {
    for (const desc of place.regularOpeningHours.weekdayDescriptions) {
      const colonIdx = desc.indexOf(':');
      if (colonIdx !== -1) {
        const day = desc.slice(0, colonIdx).trim();
        const time = desc.slice(colonIdx + 1).trim();
        hours[day] = time;
      }
    }
  }

  const category =
    place.types?.[0]
      ?.replace(/_/g, ' ')
      ?.replace(/\b\w/g, c => c.toUpperCase()) || config.target.category;

  return {
    placeId: place.id,
    name,
    address: place.formattedAddress || '',
    phone: place.nationalPhoneNumber || '',
    email: null,
    category,
    subcategories: (place.types || [])
      .slice(0, 3)
      .map(t => t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())),
    rating: place.rating || 0,
    reviewCount: place.userRatingCount || 0,
    reviews,
    description: place.editorialSummary?.text || '',
    hours,
    googleMapsUrl: place.googleMapsUri || '',
    photoRefs: (place.photos || [])
      .slice(0, config.google.maxPhotosPerBusiness)
      .map(p => p.name),
    slug: slugify(name, { lower: true, strict: true }),
  };
}

// ---------------------------------------------------------------------------
// Filter — only keep businesses that do NOT have a website
// ---------------------------------------------------------------------------

function filterNoWebsite(places) {
  return places.filter(p => !p.websiteUri);
}

// ---------------------------------------------------------------------------
// Main scrape orchestration
// ---------------------------------------------------------------------------

async function scrape() {
  const { city, category, neighborhoods, maxBusinesses } = config.target;
  logger.info(`Starting scrape: ${category} in ${city}`);

  let allPlaces = [];

  // Base query
  const baseQuery = `${category} in ${city}`;
  logger.info(`Querying: "${baseQuery}"`);
  const basePlaces = await searchPlaces(baseQuery);
  allPlaces.push(...basePlaces);
  logger.info(`Found ${basePlaces.length} results for base query`);

  // Neighborhood queries for broader coverage
  for (const hood of neighborhoods) {
    if (allPlaces.length >= maxBusinesses * 3) break;
    const query = `${category} in ${city} ${hood}`;
    logger.info(`Querying: "${query}"`);
    await delay(config.google.delayBetweenApiCalls);
    const places = await searchPlaces(query);
    allPlaces.push(...places);
    logger.info(`Found ${places.length} results for ${hood}`);
  }

  // Deduplicate by Place ID
  const uniqueMap = new Map();
  for (const p of allPlaces) {
    if (p.id && !uniqueMap.has(p.id)) {
      uniqueMap.set(p.id, p);
    }
  }
  const uniquePlaces = [...uniqueMap.values()];
  logger.info(`Total unique places: ${uniquePlaces.length}`);

  // Filter: only businesses WITHOUT a website
  const noWebsite = filterNoWebsite(uniquePlaces);
  logger.info(`Without website: ${noWebsite.length}`);

  // Normalize and dedup against contacted list
  const normalized = noWebsite.map(normalizeBusiness);
  const newBusinesses = filterNewBusinesses(normalized);
  logger.info(`After dedup: ${newBusinesses.length}`);

  // Email extraction using shared browser instance
  logger.info('Extracting emails from Google Maps listings...');
  const withEmails = [];
  let browser;
  try {
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });

    for (const biz of newBusinesses.slice(0, maxBusinesses * 2)) {
      if (withEmails.length >= maxBusinesses) break;
      if (!biz.googleMapsUrl) continue;

      try {
        const page = await browser.newPage();
        await page.setUserAgent(
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        );
        await page.goto(biz.googleMapsUrl, {
          waitUntil: 'networkidle2',
          timeout: 15000,
        });
        await delay(2000);

        const html = await page.content();
        const $ = cheerio.load(html);
        const pageText = $('body').text();

        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const matches = pageText.match(emailRegex);

        let email = null;
        if (matches) {
          const validEmails = matches.filter(
            e =>
              !e.includes('google') &&
              !e.includes('gstatic') &&
              !e.includes('youtube') &&
              !e.includes('example.com') &&
              !e.endsWith('.png') &&
              !e.endsWith('.jpg'),
          );
          email = validEmails[0] || null;
        }

        await page.close();

        if (email) {
          biz.email = email;
          withEmails.push(biz);
          logger.info(`Found email: ${biz.name} — ${email}`);
        } else {
          logger.info(`No email: ${biz.name} — skipping`);
        }
      } catch (err) {
        logger.warn(`Email extraction failed for ${biz.name}: ${err.message}`);
      }

      await delay(config.google.delayBetweenScrapes);
    }
  } finally {
    if (browser) await browser.close();
  }

  logger.info(`Businesses with emails: ${withEmails.length}`);

  // Save results
  const today = new Date().toISOString().slice(0, 10);
  const runDir = path.resolve(`data/runs/${today}`);
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(
    path.join(runDir, 'scraped.json'),
    JSON.stringify(withEmails, null, 2),
  );

  logger.info(
    `Scrape complete. ${withEmails.length} businesses saved to data/runs/${today}/scraped.json`,
  );
  return withEmails;
}

export default scrape;
