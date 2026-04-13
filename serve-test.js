import http from 'http';
import fs from 'fs';
import path from 'path';

const PORT = 8765;
const ROOT = path.resolve('test-pages');

const server = http.createServer((req, res) => {
  let url = req.url === '/' ? '/index.html' : req.url;
  // If url ends with / add index.html
  if (url.endsWith('/')) url += 'index.html';
  const filePath = path.join(ROOT, url);

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(content);
  } catch {
    // list directories
    try {
      const items = fs.readdirSync(path.join(ROOT, req.url));
      const links = items.map(i => `<li><a href="${req.url}${req.url.endsWith('/') ? '' : '/'}${i}">${i}</a></li>`).join('');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`<ul>${links}</ul>`);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Serving test pages at http://localhost:${PORT}`);
});
