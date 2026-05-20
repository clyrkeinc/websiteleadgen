// Add a single lead row to the Airtable "Businesses" tracker.
//
// Usage:
//   node scripts/add-lead.js "Business Name"
//
// Optional overrides via env vars (any subset):
//   LEAD_PHONE, LEAD_WEB, LEAD_NOTES, LEAD_STATUS
//
// Examples:
//   node scripts/add-lead.js "Prime Finish Mobile Car Detailing"
//   LEAD_WEB="https://example.com" LEAD_NOTES="Mississauga" \
//     node scripts/add-lead.js "ABC Detailing"

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ----- Load PAT + config ------------------------------------------------------
const patPath = path.join(ROOT, '.airtable-pat');
if (!fs.existsSync(patPath)) {
  console.error(`✗ Missing .airtable-pat at ${patPath}`);
  process.exit(1);
}
const PAT = fs.readFileSync(patPath, 'utf8').trim();
if (!PAT) {
  console.error('✗ .airtable-pat is empty');
  process.exit(1);
}

const config = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'airtable-config.json'), 'utf8')
);

// ----- Pull lead from argv + env ---------------------------------------------
const lead = {
  businessName: process.argv[2] || process.env.LEAD_NAME || '',
  phone:        process.env.LEAD_PHONE  || '',
  website:      process.env.LEAD_WEB    || '',
  notes:        process.env.LEAD_NOTES  || '',
  status:       process.env.LEAD_STATUS || 'Not called yet',
};

if (!lead.businessName) {
  console.error('Usage: node scripts/add-lead.js "Business Name"');
  console.error('Optional env: LEAD_PHONE, LEAD_WEB, LEAD_NOTES, LEAD_STATUS');
  process.exit(1);
}

if (!config.table.statusOptions.includes(lead.status)) {
  console.error(
    `✗ Status "${lead.status}" is not one of [${config.table.statusOptions.join(', ')}]`
  );
  process.exit(1);
}

// ----- Build the fields payload (using field IDs, not names) ------------------
// Using IDs lets the script keep working if you later rename the columns.
const fields = {};
fields[config.table.fields.businessName] = lead.businessName;
fields[config.table.fields.status]       = lead.status;
if (lead.phone)   fields[config.table.fields.phone]   = lead.phone;
if (lead.website) fields[config.table.fields.website] = lead.website;
if (lead.notes)   fields[config.table.fields.notes]   = lead.notes;

// ----- POST to Airtable -------------------------------------------------------
const url = `https://api.airtable.com/v0/${config.baseId}/${config.table.id}`;

const res = await fetch(url, {
  method: 'POST',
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

console.log(`✓ Added "${lead.businessName}" — record ID: ${body.id}`);
console.log(`  ${config.baseUrl}/${config.table.id}/${body.id}`);
