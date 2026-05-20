// Update an Airtable lead record. PATCH semantics — only provided fields
// are touched; everything else stays.
//
// Usage:
//   node scripts/update-lead.js rec<id>
//
// Provide updates via env vars:
//   LEAD_PHONE, LEAD_WEB, LEAD_NOTES, LEAD_STATUS, LEAD_SITEBUILT
//
// Example:
//   LEAD_SITEBUILT="https://car-detailers-pages.pages.dev/dc-autospa-rustproofing/" \
//     node scripts/update-lead.js rec0MhShtcGWgLw1R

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
  console.error('Usage: node scripts/update-lead.js rec<id>');
  console.error('Provide updates via env: LEAD_PHONE, LEAD_WEB, LEAD_NOTES, LEAD_STATUS, LEAD_SITEBUILT');
  process.exit(1);
}

const fields = {};
const map = {
  LEAD_PHONE:     'phone',
  LEAD_WEB:       'website',
  LEAD_NOTES:     'notes',
  LEAD_STATUS:    'status',
  LEAD_SITEBUILT: 'siteBuilt',
};
for (const [envKey, fieldKey] of Object.entries(map)) {
  if (process.env[envKey] !== undefined) {
    fields[config.table.fields[fieldKey]] = process.env[envKey];
  }
}

if (process.env.LEAD_STATUS &&
    !config.table.statusOptions.includes(process.env.LEAD_STATUS)) {
  console.error(`✗ Status "${process.env.LEAD_STATUS}" not in [${config.table.statusOptions.join(', ')}]`);
  process.exit(1);
}

if (Object.keys(fields).length === 0) {
  console.error('✗ Nothing to update — provide at least one LEAD_* env var');
  process.exit(1);
}

const url = `https://api.airtable.com/v0/${config.baseId}/${config.table.id}/${recordId}`;
const res = await fetch(url, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${PAT}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ fields, typecast: true }),
});

const body = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`✗ HTTP ${res.status} ${res.statusText}`);
  console.error(JSON.stringify(body, null, 2));
  process.exit(1);
}

console.log(`✓ Updated ${recordId}`);
console.log(`  Fields: ${Object.keys(fields).length}`);
console.log(`  ${config.baseUrl}/${config.table.id}/${recordId}`);
