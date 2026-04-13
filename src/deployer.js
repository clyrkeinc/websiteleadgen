import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';

const DEPLOY_DIR = path.resolve('data/deploy-stage');

function getProjectName() {
  return `${config.target.category}-${config.target.city}`.toLowerCase().replace(/\s+/g, '-');
}

function ensureProject(projectName) {
  try {
    execSync(`npx wrangler pages project create ${projectName} --production-branch=main`, {
      env: { ...process.env, CLOUDFLARE_API_TOKEN: config.cloudflare.apiToken, CLOUDFLARE_ACCOUNT_ID: config.cloudflare.accountId },
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    logger.info(`Created Cloudflare Pages project: ${projectName}`);
  } catch (err) {
    if (err.stderr?.includes('already exists') || err.stdout?.includes('already exists') || err.message?.includes('already exists')) {
      logger.info(`Project ${projectName} already exists`);
    } else {
      logger.warn(`Project creation warning: ${err.message}`);
    }
  }
}

async function deploy(businesses) {
  const today = new Date().toISOString().slice(0, 10);
  const pagesDir = path.resolve(`data/runs/${today}/pages`);
  const projectName = getProjectName();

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
