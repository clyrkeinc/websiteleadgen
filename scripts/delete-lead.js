// Delete a single record from the Airtable "Businesses" tracker.
//
// Usage:
//   node scripts/delete-lead.js rec7BHPT8i8ZzpVRF

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const PAT = fs.readFileSync(path.join(ROOT, '.airtable-pat'), 'utf8').trim();
const config = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'airtable-config.json'), 'utf8')
);

const recordId = process.argv[2];
if (!recordId || !recordId.startsWith('rec')) {
  console.error('Usage: node scripts/delete-lead.js rec<id>');
  process.exit(1);
}

const url = `https://api.airtable.com/v0/${config.baseId}/${config.table.id}/${recordId}`;
const res = await fetch(url, {
  method: 'DELETE',
  headers: { Authorization: `Bearer ${PAT}` },
});

const body = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`✗ HTTP ${res.status} ${res.statusText}`);
  console.error(JSON.stringify(body, null, 2));
  process.exit(1);
}

console.log(`✓ Deleted ${recordId}`);
