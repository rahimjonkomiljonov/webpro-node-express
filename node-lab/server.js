// Node.js lab: a server made with the built-in http module only.
//   GET /       -> "Welcome"
//   GET /time   -> the current time as JSON
//   GET /data   -> bonus: a JSON file read with fs
//   anything else -> 404
// The port comes from a .env file (see .env.example).
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const http = require('http');
const fs = require('fs/promises');

const PORT = process.env.PORT || 3000;

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost'); // ignores any ?query

  if (req.method === 'GET' && pathname === '/') {
    return send(res, 200, 'text/plain', 'Welcome');
  }
  if (req.method === 'GET' && pathname === '/time') {
    return send(res, 200, 'application/json', JSON.stringify({ time: new Date().toISOString() }));
  }
  if (req.method === 'GET' && pathname === '/data') {
    try {
      // __dirname makes this work no matter which folder the server is started from
      const text = await fs.readFile(path.join(__dirname, 'data.json'), 'utf8');
      return send(res, 200, 'application/json', text);
    } catch {
      return send(res, 500, 'text/plain', 'Could not read data.json');
    }
  }
  return send(res, 404, 'text/plain', 'Not Found');
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = server;
