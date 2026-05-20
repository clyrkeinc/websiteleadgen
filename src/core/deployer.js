import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import config from '../../config.js';
import logger from './utils/logger.js';

const DEPLOY_DIR = path.resolve('data/deploy-stage');

// Cloudflare project name is niche-specific (each niche deploys to its own
// `<niche>-pages` project). The caller (run-website-city.js) passes opts.projectName.
// The fallback keeps backwards-compat for older code paths that may still call deploy(businesses).
function resolveProjectName(opts = {}) {
  return opts.projectName || 'lead-gen-pages';
}

function ensureProject(projectName) {
  try {
    execSync(`npx wrangler pages project create ${projectName} --production-branch=main`, {
      env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    logger.info(`Created Cloudflare Pages project: ${projectName}`);
    logger.warn('');
    logger.warn('  ╔══════════════════════════════════════════════════════════════╗');
    logger.warn('  ║  ACTION REQUIRED: Enable Web Analytics for this new project ║');
    logger.warn('  ║                                                              ║');
    logger.warn(`  ║  Go to: dash.cloudflare.com → Workers & Pages → ${projectName.padEnd(13)}║`);
    logger.warn('  ║  Click the Metrics tab → scroll to Web Analytics →           ║');
    logger.warn('  ║  "Enable Web Analytics" (free, one click).                   ║');
    logger.warn('  ║                                                              ║');
    logger.warn('  ║  Without this, future analytics/conversion data is lost.     ║');
    logger.warn('  ╚══════════════════════════════════════════════════════════════╝');
    logger.warn('');
  } catch (err) {
    if (err.stderr?.includes('already exists') || err.stdout?.includes('already exists') || err.message?.includes('already exists')) {
      logger.info(`Project ${projectName} already exists`);
    } else {
      logger.warn(`Project creation warning: ${err.message}`);
    }
  }
}

async function deploy(businesses, opts = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);
  const projectName = resolveProjectName(opts);

  logger.info(`Deploying to Cloudflare Pages project: ${projectName}`);
  ensureProject(projectName);

  fs.mkdirSync(DEPLOY_DIR, { recursive: true });

  for (const biz of businesses) {
    const src = path.join(pagesDir, biz.slug);
    const dest = path.join(DEPLOY_DIR, biz.slug);
    if (fs.existsSync(src)) {
      fs.mkdirSync(dest, { recursive: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  }

  // If the niche ships shared assets (photos, videos, icons), copy them to
  // the deploy-stage ROOT so every generated page can reference them via
  // absolute `/assets/...` paths instead of duplicating the files per slug.
  if (opts.assetsDir && fs.existsSync(opts.assetsDir)) {
    const assetsDest = path.join(DEPLOY_DIR, 'assets');
    fs.mkdirSync(assetsDest, { recursive: true });
    fs.cpSync(opts.assetsDir, assetsDest, { recursive: true });
    logger.info(`Copied niche assets → ${path.relative(process.cwd(), assetsDest)}`);
  }

  try {
    const output = execSync(
      `npx wrangler pages deploy "${DEPLOY_DIR}" --project-name=${projectName} --branch=main`,
      {
        env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
        encoding: 'utf-8',
        stdio: 'pipe',
      }
    );
    logger.info(`Deployment successful`);
  } catch (err) {
    logger.error(`Deployment failed: ${err.message}`);
    throw err;
  }

  const baseUrl = `https://${projectName}.pages.dev`;
  const deployments = businesses.map(biz => ({
    placeId: biz.placeId,
    name: biz.name,
    slug: biz.slug,
    url: `${baseUrl}/${biz.slug}`,
  }));

  const runDir = path.resolve(`data/runs/${today}`);
  fs.writeFileSync(path.join(runDir, 'deployments.json'), JSON.stringify(deployments, null, 2));

  for (const biz of businesses) {
    biz.landingPageUrl = `${baseUrl}/${biz.slug}`;
  }

  logger.info(`Deployed ${businesses.length} pages. Base URL: ${baseUrl}`);
  return businesses;
}

export default deploy;
