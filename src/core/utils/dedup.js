import fs from 'fs';
import path from 'path';

const CONTACTED_PATH = path.resolve('data/contacted.json');
const UNSUBSCRIBED_PATH = path.resolve('data/unsubscribed.json');

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function isContacted(placeId) {
  const contacted = loadJson(CONTACTED_PATH);
  return contacted.includes(placeId);
}

export function markContacted(placeId) {
  const contacted = loadJson(CONTACTED_PATH);
  if (!contacted.includes(placeId)) {
    contacted.push(placeId);
    saveJson(CONTACTED_PATH, contacted);
  }
}

export function isUnsubscribed(email) {
  const unsubs = loadJson(UNSUBSCRIBED_PATH);
  return unsubs.includes(email.toLowerCase());
}

export function filterNewBusinesses(businesses) {
  const contacted = new Set(loadJson(CONTACTED_PATH));
  const unsubs = new Set(loadJson(UNSUBSCRIBED_PATH).map(e => e.toLowerCase()));
  return businesses.filter(b => {
    if (contacted.has(b.placeId)) return false;
    if (b.email && unsubs.has(b.email.toLowerCase())) return false;
    return true;
  });
}
