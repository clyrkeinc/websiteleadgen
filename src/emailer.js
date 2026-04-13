import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import config from '../config.js';
import logger from './utils/logger.js';
import { markContacted, isUnsubscribed } from './utils/dedup.js';

const EMAIL_TEMPLATE = fs.readFileSync(path.resolve('templates/email.html'), 'utf-8');
const SUBJECT_TEMPLATE = 'I built a free website for {{businessName}}';

function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] || '');
}

function createTransport() {
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: false,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function sendEmails(businesses) {
  const transport = createTransport();
  const results = [];

  logger.info(`Sending emails to ${businesses.length} businesses...`);

  try {
    await transport.verify();
    logger.info('SMTP connection verified');
  } catch (err) {
    logger.error(`SMTP connection failed: ${err.message}`);
    throw err;
  }

  for (const biz of businesses) {
    if (!biz.email || !biz.landingPageUrl) {
      logger.warn(`Skipping ${biz.name}: missing email or landing page URL`);
      results.push({ name: biz.name, status: 'skipped', reason: 'missing data' });
      continue;
    }

    if (isUnsubscribed(biz.email)) {
      logger.info(`Skipping ${biz.name}: unsubscribed`);
      results.push({ name: biz.name, status: 'skipped', reason: 'unsubscribed' });
      continue;
    }

    const templateData = {
      businessName: biz.name,
      category: biz.category.toLowerCase(),
      city: config.target.city,
      landingPageUrl: biz.landingPageUrl,
      businessSlug: biz.slug,
      unsubscribeUrl: `mailto:${config.brand.email}?subject=Unsubscribe&body=Please%20remove%20${encodeURIComponent(biz.email)}%20from%20your%20mailing%20list`,
    };

    const html = renderTemplate(EMAIL_TEMPLATE, templateData);
    const subject = renderTemplate(SUBJECT_TEMPLATE, templateData);

    try {
      await transport.sendMail({
        from: `"${config.brand.name}" <${config.brand.email}>`,
        to: biz.email,
        subject,
        html,
      });

      markContacted(biz.placeId);
      logger.info(`Email sent to ${biz.name} (${biz.email})`);
      results.push({ name: biz.name, email: biz.email, status: 'sent' });
    } catch (err) {
      logger.error(`Email failed for ${biz.name}: ${err.message}`);
      results.push({ name: biz.name, email: biz.email, status: 'failed', error: err.message });
    }

    await delay(config.email.delayBetweenSends);
  }

  transport.close();
  logger.info(`Email sending complete. ${results.filter(r => r.status === 'sent').length}/${results.length} sent.`);
  return results;
}

export default sendEmails;
