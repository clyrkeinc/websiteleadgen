// ---------------------------------------------------------------------------
// Local preview server for the proposed new HVAC services section.
//
//   node preview-services-section.js
//
// Then open http://localhost:3040 to see the full section before it gets
// wired into the production template.
// ---------------------------------------------------------------------------

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW_DIR = path.resolve(__dirname, 'data/preview/hvac-services');
const PORT = 3040;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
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
        ' not found.\n\n<a href="/">&larr; back</a></pre>'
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
  console.log('  HVAC Services Section — Preview');
  console.log(sep);
  console.log(`  Open:  http://localhost:${PORT}`);
  console.log('');
  console.log('  Ctrl+C to stop the server.');
  console.log(sep + '\n');
});
