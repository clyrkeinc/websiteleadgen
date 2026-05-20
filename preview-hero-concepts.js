// ---------------------------------------------------------------------------
// Local preview server for the three restaurant-hero concepts.
//
//   node preview-hero-concepts.js
//
// Then open http://localhost:3000 and click through A / B / C.
// ---------------------------------------------------------------------------

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW_DIR = path.resolve(__dirname, 'data/preview/restaurant-hero-concepts');
const PORT = 3030;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.join(PREVIEW_DIR, urlPath);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(
        '<pre style="font-family:monospace;padding:40px;">404 &mdash; ' +
        urlPath +
        ' not found.\n\n<a href="/">&larr; back to the chooser</a></pre>'
      );
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  const sep = '─'.repeat(52);
  console.log('\n' + sep);
  console.log('  Aletta — Hero Concepts Preview');
  console.log(sep);
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('');
  console.log('  Direct links:');
  console.log(`    A  Tonight\'s Plate   →  http://localhost:${PORT}/hero-a.html`);
  console.log(`    B  Kitchen Window    →  http://localhost:${PORT}/hero-b.html`);
  console.log(`    C  Magazine Cover    →  http://localhost:${PORT}/hero-c.html`);
  console.log('');
  console.log('  Ctrl+C to stop the server.');
  console.log(sep + '\n');
});
