// ---------------------------------------------------------------------------
// Local preview for hvac-v3 — editable copy of the production hero.html.
//
// Use this preview to iterate on hero changes (image swaps, copy tweaks,
// section reorders, etc.) WITHOUT touching the live template. Once the
// edits look right in the browser, we'll merge them back into
// src/niches/hvac/hero.html and redeploy.
//
//   node preview-hvac-v3.js
//
// Then open http://localhost:3051
//
// What's served:
//   /            → data/preview/hvac-v3/index.html  (editable copy)
//   /assets/*    → src/niches/hvac/assets/*         (shared)
// ---------------------------------------------------------------------------

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW_DIR = path.resolve(__dirname, 'data/preview/hvac-v3');
const ASSETS_DIR  = path.resolve(__dirname, 'src/niches/hvac/assets');
const PORT = 3051;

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
    // No-cache so you see edits immediately on refresh
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'text/plain',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    res.end(data);
  });
};

http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];

  // /assets/* → src/niches/hvac/assets/*  (shared with production)
  if (urlPath.startsWith('/assets/')) {
    serveFile(path.join(ASSETS_DIR, urlPath.replace('/assets/', '')), res);
    return;
  }

  // everything else → data/preview/hvac-v3/  (editable copy)
  serveFile(path.join(PREVIEW_DIR, urlPath), res);
}).listen(PORT, () => {
  const sep = '─'.repeat(54);
  console.log('\n' + sep);
  console.log('  HVAC v3 — editable hero preview');
  console.log(sep);
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('');
  console.log('  Editing target: data/preview/hvac-v3/index.html');
  console.log('  Asset target:   src/niches/hvac/assets/  (shared)');
  console.log('');
  console.log('  Once you sign off on the v3 changes, they get copied');
  console.log('  back to src/niches/hvac/hero.html and re-deployed to');
  console.log('  every existing landing page.');
  console.log('');
  console.log('  Ctrl+C to stop the server.');
  console.log(sep + '\n');
});
