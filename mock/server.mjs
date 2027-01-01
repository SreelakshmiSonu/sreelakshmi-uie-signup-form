import { createServer } from 'node:http';

const port = 3000;

createServer((req, res) => {
  const ok = req.method === 'POST' && req.url === '/api/signups';
  req.resume();
  req.on('end', () => {
    res.writeHead(ok ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: ok ? 'Sign-up received' : 'Not found' }));
  });
}).listen(port, '127.0.0.1', () => console.log(`Mock API on http://127.0.0.1:${port}`));