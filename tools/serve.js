// Minimal static server for local preview: node tools/serve.js [port]
// Unknown paths get 404.html (ar/404.html under /ar/) with HTTP status 404; a folder serves its index.html.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const port = Number(process.argv[2]) || 5173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const notFound = (res, url = '') => fs.readFile(path.join(root, url.startsWith('/ar/') ? 'ar/404.html' : '404.html'), (err, data) => {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(err ? 'Not found' : data);
});
http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { return notFound(res); }
  const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return notFound(res, url);
    fs.readFile(file, (err2, data) => {
      if (err2) return notFound(res, url);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
}).listen(port, () => console.log(`ExpertApps preview: http://localhost:${port}`));
