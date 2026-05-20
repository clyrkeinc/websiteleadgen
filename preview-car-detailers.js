// ---------------------------------------------------------------------------
// Local preview for the car-detailers niche template.
//
//   node preview-car-detailers.js
//
// Then open http://localhost:3052
//
// Unlike the HVAC preview (which uses an editable copy in data/preview/),
// this serves directly from src/niches/car-detailers/ — we're still iterating
// on the template structure itself rather than per-client copies.
//
// What's served:
//   /            → src/niches/car-detailers/hero.html
//   /assets/*    → src/niches/car-detailers/assets/*
// ---------------------------------------------------------------------------

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, 'src/niches/car-detailers');
const PORT = 3052;

const MIME = {
  '.html':  'text/html; charset=utf-8',
  '.css':   'text/css',
  '.js':    'application/javascript',
  '.jpg':   'image/jpeg',
  '.jpeg':  'image/jpeg',
  '.png':   'image/png',
  '.webp':  'image/webp',
  '.mp4':   'video/mp4',
  '.webm':  'video/webm',
  '.svg':   'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json':  'application/json',
};

const send = (res, code, body, type = 'text/plain') => {
  res.writeHead(code, { 'Content-Type': type });
  res.end(body);
};

const serveFile = (filePath, res) => {
  const ext = path.extname(filePath);
  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      send(res, 404, `404 — ${filePath} not found`);
      return;
    }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        send(res, 500, `500 — ${err.message}`);
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(data);
    });
  });
};

http
  .createServer((req, res) => {
    let urlPath = req.url === '/' ? '/hero.html' : req.url.split('?')[0];
    // Treat any directory-style URL (ending in /) as a request for index.html
    if (urlPath.endsWith('/')) urlPath = urlPath + 'index.html';
    serveFile(path.join(ROOT, urlPath), res);
  })
  .listen(PORT, () => {
    const sep = '─'.repeat(54);
    console.log('\n' + sep);
    console.log('  Car Detailers — hero preview');
    console.log(sep);
    console.log(`  Open:  http://localhost:${PORT}`);
    console.log('');
    console.log('  Serving: src/niches/car-detailers/');
    console.log('  Edit hero.html and refresh to see changes.');
    console.log('');
    console.log('  Ctrl+C to stop the server.');
    console.log(sep + '\n');
  });
