// ---------------------------------------------------------------------------
// Local preview for hvac-v2 — same UI as production hero.html, with UX
// upgrades wired in (primary CTA, FAQ section, sticky mobile call,
// honest trust signals, real anchor targets, "How we work" content).
//
//   node preview-hvac-v2.js
//
// Then open http://localhost:3050
// ---------------------------------------------------------------------------

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW_DIR = path.resolve(__dirname, 'data/preview/hvac-v2');
const ASSETS_DIR  = path.resolve(__dirname, 'src/niches/hvac/assets');
const PORT = 3050;

const MIME = {
  '.html':  'text/html; charset=utf-8',
  '.css':   'text/css',
  '.js':    'application/javascript',
  '.jpg':   'image/jpeg',
  '.jpeg':  'image/jpeg',
  '.png':   'image/png',
  '.webp':  'image/webp',
  '.mp4':   'video/mp4',
  '.svg':   'image/svg+xml',
  '.woff2': 'font/woff2',
};

const send = (res, code, body, type = 'text/plain') => {
  res.writeHead(code, { 'Content-Type': type });
  res.end(body);
};

const serveFile = (filePath, res) => {
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      send(res, 404, `404 — ${filePath} not found`);
      return;
    }
    send(res, 200, data, MIME[ext] || 'text/plain');
  });
};

http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];

  // /assets/* → src/niches/hvac/assets/*
  if (urlPath.startsWith('/assets/')) {
    serveFile(path.join(ASSETS_DIR, urlPath.replace('/assets/', '')), res);
    return;
  }

  // everything else → data/preview/hvac-v2/
  serveFile(path.join(PREVIEW_DIR, urlPath), res);
}).listen(PORT, () => {
  const sep = '─'.repeat(54);
  console.log('\n' + sep);
  console.log('  HVAC v2 — UX-upgraded preview');
  console.log(sep);
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('');
  console.log('  Same design + palette as production. UX upgrades:');
  console.log('    • Primary CTA in the hero (call + estimate)');
  console.log('    • "How we work" replaces redundant outcome cards');
  console.log('    • New FAQ section answering top buyer questions');
  console.log('    • Sticky mobile call button (after hero scroll)');
  console.log('    • All dead # links now point to real sections');
  console.log('    • Honest trust signals (no Top Choice / BBB fab)');
  console.log('    • Softer popover titles + zone availability');
  console.log('');
  console.log('  Ctrl+C to stop the server.');
  console.log(sep + '\n');
});
