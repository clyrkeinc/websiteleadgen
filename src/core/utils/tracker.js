import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import path from 'path';
import logger from './logger.js';
import config from '../../../config.js';

const CSV_PATH = path.resolve('data/leads-tracker.csv');

const HEADERS = [
  { id: 'date', title: 'Date Contacted' },
  { id: 'niche', title: 'Niche' },
  { id: 'name', title: 'Business Name' },
  { id: 'address', title: 'Address' },
  { id: 'phone', title: 'Phone' },
  { id: 'email', title: 'Email' },
  { id: 'category', title: 'Category' },
  { id: 'rating', title: 'Google Rating' },
  { id: 'reviewCount', title: 'Review Count' },
  { id: 'landingPageUrl', title: 'Landing Page URL' },
  { id: 'emailSent', title: 'Email Sent' },
  { id: 'googleMapsUrl', title: 'Google Maps Link' },
];

// Push a single lead row to Google Sheets in real-time
async function pushToGoogleSheet(record) {
  const webhookUrl = config.tracking?.googleSheetWebhook;
  if (!webhookUrl) return;

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
      redirect: 'follow',
    });
    if (!res.ok) {
      logger.warn(`Google Sheet push failed (${res.status}): ${await res.text()}`);
    }
  } catch (err) {
    logger.warn(`Google Sheet push error: ${err.message}`);
  }
}

// Push a single lead to Google Sheets as it's processed (real-time).
// `nicheName` is passed through in the payload so the Apps Script webhook
// can route the row to a tab named after the niche (e.g. "restaurants",
// "hvac") — one spreadsheet, many niche tabs.
export async function trackLead(business, emailStatus, nicheName = 'general') {
  const record = {
    date: new Date().toISOString().slice(0, 10),
    niche: nicheName,
    name: business.name,
    address: business.address,
    phone: business.phone,
    email: business.email,
    category: business.category,
    rating: business.rating,
    reviewCount: business.reviewCount,
    landingPageUrl: business.landingPageUrl || '',
    emailSent: emailStatus === 'sent' ? 'yes' : 'no',
    googleMapsUrl: business.googleMapsUrl,
  };

  // Push to Google Sheet immediately
  await pushToGoogleSheet(record);

  return record;
}

// Batch write all leads to CSV at the end of a run (local backup)
export async function appendToTracker(businesses, emailResults, nicheName = 'general') {
  const today = new Date().toISOString().slice(0, 10);
  const fileExists = fs.existsSync(CSV_PATH);

  const emailStatusMap = new Map();
  for (const r of emailResults) {
    emailStatusMap.set(r.name, r.status);
  }

  const records = businesses.map(biz => ({
    date: today,
    niche: nicheName,
    name: biz.name,
    address: biz.address,
    phone: biz.phone,
    email: biz.email,
    category: biz.category,
    rating: biz.rating,
    reviewCount: biz.reviewCount,
    landingPageUrl: biz.landingPageUrl || '',
    emailSent: emailStatusMap.get(biz.name) === 'sent' ? 'yes' : 'no',
    googleMapsUrl: biz.googleMapsUrl,
  }));

  const writer = createObjectCsvWriter({
    path: CSV_PATH,
    header: HEADERS,
    append: fileExists,
  });

  await writer.writeRecords(records);
  logger.info(`Updated leads-tracker.csv with ${records.length} records`);
}
