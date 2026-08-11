const http = require('http');

const RELAY_SECRET = process.env.RELAY_SECRET; // shared secret so this isn't an open relay

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST') {
    res.writeHead(405);
    res.end('Method not allowed');
    return;
  }

  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', async () => {
    try {
      const parsed = JSON.parse(body);
      const { secret, url, method, headers, payload } = parsed;

      if (secret !== RELAY_SECRET) {
        res.writeHead(401);
        res.end('Unauthorized');
        return;
      }

      const flwRes = await fetch(url, {
        method: method || 'POST',
        headers: headers || {},
        body: payload ? JSON.stringify(payload) : undefined,
      });

      const data = await flwRes.text();
      res.writeHead(flwRes.status, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (err) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Relay listening on ${PORT}`));
