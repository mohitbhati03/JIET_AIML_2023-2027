const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
  res.end(body);
}

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method !== 'GET') {
    return send(res, 405, 'text/plain', 'Method Not Allowed');
  }
  if (pathname === '/') {
    return send(res, 200, 'text/html',
      '<h1>Custom Node.js Server</h1><p>Try <a href="/api/system">/api/system</a></p>');
  }
  if (pathname === '/api/system') {
    return send(res, 200, 'application/json',
      JSON.stringify({ platform: os.platform(), cpus: os.cpus().length }));
  }
  send(res, 404, 'text/plain', '404 - Page Not Found');
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
