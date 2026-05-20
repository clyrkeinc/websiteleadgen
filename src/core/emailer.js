import nodemailer from 'nodemailer';
import MailComposer from 'nodemailer/lib/mail-composer/index.js';
import { ImapFlow } from 'imapflow';
import fs from 'fs';
import path from 'path';
import config from '../../config.js';
import logger from './utils/logger.js';
import { markContacted, isUnsubscribed } from './utils/dedup.js';
import { trackLead } from './utils/tracker.js';

// Callers pass opts.template (absolute path to the niche's email.html) and opts.subject.
// Subject has a safe generic fallback; template is required — no generic default.
const DEFAULT_SUBJECT = 'I built a free website for {{businessName}}';

function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] || '');
}

function createTransport() {
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// IMAP — save sent emails to the Sent folder so they appear in your mailbox
// ---------------------------------------------------------------------------

async function connectImap() {
  const client = new ImapFlow({
    host: config.smtp.host,
    port: 993,
    secure: true,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
    logger: false, // suppress noisy IMAP debug logs
  });

  await client.connect();
  return client;
}

async function findSentFolder(client) {
  const mailboxes = await client.list();

  // First try: look for the folder with \Sent special-use attribute
  for (const mb of mailboxes) {
    if (mb.specialUse === '\\Sent') return mb.path;
  }

  // Fallback: try common names
  const commonNames = ['Sent', 'Sent Items', 'Sent Messages', 'INBOX.Sent', 'INBOX.Sent Items'];
  const allPaths = mailboxes.map(mb => mb.path);
  for (const name of commonNames) {
    if (allPaths.includes(name)) return name;
  }

  // Last resort: case-insensitive search
  for (const mb of mailboxes) {
    if (mb.path.toLowerCase().includes('sent')) return mb.path;
  }

  return 'Sent'; // default guess
}

async function appendToSent(client, sentFolder, rawMessage) {
  await client.append(sentFolder, rawMessage, ['\\Seen'], new Date());
}

// ---------------------------------------------------------------------------
// Main email sender
// ---------------------------------------------------------------------------

async function sendEmails(businesses, opts = {}) {
  if (!opts.template) {
    throw new Error('sendEmails() requires opts.template (absolute path to niche email.html)');
  }
  const emailTemplate = fs.readFileSync(path.resolve(opts.template), 'utf-8');
  const subjectTemplate = opts.subject || DEFAULT_SUBJECT;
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

  // Open IMAP connection to save sent emails
  let imapClient = null;
  let sentFolder = 'Sent';
  try {
    imapClient = await connectImap();
    sentFolder = await findSentFolder(imapClient);
    logger.info(`IMAP connected — Sent folder: "${sentFolder}"`);
  } catch (err) {
    logger.warn(`IMAP connection failed (emails will send but won't appear in Sent folder): ${err.message}`);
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

    const html = renderTemplate(emailTemplate, templateData);
    const subject = renderTemplate(subjectTemplate, templateData);
    const from = `"${config.brand.name}" <${config.brand.email}>`;

    try {
      // Build the raw RFC 822 message so we can send AND save the exact same copy
      const mail = new MailComposer({ from, to: biz.email, subject, html });
      const rawMessage = await mail.compile().build();

      // Send via SMTP
      await transport.sendMail({ envelope: { from: config.brand.email, to: [biz.email] }, raw: rawMessage });

      // Save to Sent folder via IMAP
      if (imapClient) {
        try {
          await appendToSent(imapClient, sentFolder, rawMessage);
        } catch (imapErr) {
          logger.warn(`Could not save to Sent folder for ${biz.name}: ${imapErr.message}`);
        }
      }

      markContacted(biz.placeId);
      logger.info(`Email sent to ${biz.name} (${biz.email})`);
      results.push({ name: biz.name, email: biz.email, status: 'sent' });

      // Push to Google Sheet in real-time — niche routes to the right tab
      await trackLead(biz, 'sent', opts.nicheName);
    } catch (err) {
      logger.error(`Email failed for ${biz.name}: ${err.message}`);
      results.push({ name: biz.name, email: biz.email, status: 'failed', error: err.message });

      // Track failures too
      await trackLead(biz, 'failed', opts.nicheName);
    }

    await delay(config.email.delayBetweenSends);
  }

  // Clean up connections
  transport.close();
  if (imapClient) {
    try { await imapClient.logout(); } catch { /* ignore */ }
  }

  logger.info(`Email sending complete. ${results.filter(r => r.status === 'sent').length}/${results.length} sent.`);
  return results;
}

export default sendEmails;
