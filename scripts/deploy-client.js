// Deploy a single customized client page to Cloudflare Pages.
//
// Stages the niche's shared assets + the per-client folder, then ships
// to the niche's Pages project (one project per niche, e.g. car-detailers-pages).
//
// Usage:
//   node scripts/deploy-client.js <slug> [niche]
//
// Example:
//   node scripts/deploy-client.js dc-autospa-rustproofing car-detailers
//
// Output: prints the deployed URL on success.

import 'dotenv/config';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const slug = process.argv[2];
const niche = process.argv[3] || 'car-detailers';

if (!slug) {
  console.error('Usage: node scripts/deploy-client.js <slug> [niche]');
  process.exit(1);
}

const projectName = `${niche}-pages`;
const clientDir = path.join(ROOT, 'src/niches', niche, 'clients', slug);
const assetsDir = path.join(ROOT, 'src/niches', niche, 'assets');
const stageDir  = path.join(ROOT, 'data/deploy-stage', niche);

if (!fs.existsSync(clientDir)) {
  console.error(`✗ Client directory not found: ${path.relative(ROOT, clientDir)}`);
  process.exit(1);
}

const env = {
  ...process.env,
  CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
  CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
};
if (!env.CLOUDFLARE_API_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID) {
  console.error('✗ Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID in .env');
  process.exit(1);
}

// Stage: clear + recreate, drop in client folder under its slug + niche assets at root
fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });
fs.cpSync(clientDir, path.join(stageDir, slug), { recursive: true });
if (fs.existsSync(assetsDir)) {
  fs.cpSync(assetsDir, path.join(stageDir, 'assets'), { recursive: true });
}

console.log(`→ Project: ${projectName}`);
console.log(`→ Stage:   ${path.relative(ROOT, stageDir)}`);

// Idempotent project create — silently passes if it already exists
try {
  execSync(`npx wrangler pages project create ${projectName} --production-branch=main`, {
    env,
    encoding: 'utf-8',
    stdio: 'pipe',
  });
  console.log(`✓ Created Cloudflare Pages project: ${projectName}`);
} catch (err) {
  const msg = (err.stderr || err.stdout || err.message || '').toString();
  if (msg.includes('already exists') || msg.includes('already taken')) {
    console.log(`✓ Project ${projectName} already exists`);
  } else {
    console.warn(`Project create warning: ${msg.slice(0, 240)}`);
  }
}

// Deploy
try {
  const out = execSync(
    `npx wrangler pages deploy "${stageDir}" --project-name=${projectName} --branch=main`,
    { env, encoding: 'utf-8', stdio: 'pipe' }
  );
  // wrangler prints the deployment URL on the last non-empty line
  const lines = out.trim().split('\n').filter(Boolean);
  const lastLine = lines[lines.length - 1] || '';
  console.log(out);

  const baseUrl = `https://${projectName}.pages.dev`;
  const clientUrl = `${baseUrl}/${slug}/`;
  console.log(`\n✓ Deployed: ${clientUrl}`);
  console.log(`  Custom alias (after first deploy): ${baseUrl}/${slug}`);
} catch (err) {
  console.error(`✗ Deploy failed: ${err.message}`);
  if (err.stderr) console.error(err.stderr.toString());
  process.exit(1);
}
