import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import path from 'path';
import logger from './logger.js';

const CSV_PATH = path.resolve('data/leads-tracker.csv');

const HEADERS = [
  { id: 'date', title: 'Date Contacted' },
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

export async function appendToTracker(businesses, emailResults) {
  const today = new Date().toISOString().slice(0, 10);
  const fileExists = fs.existsSync(CSV_PATH);

  const emailStatusMap = new Map();
  for (const r of emailResults) {
    emailStatusMap.set(r.name, r.status);
  }

  const records = businesses.map(biz => ({
    date: today,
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
