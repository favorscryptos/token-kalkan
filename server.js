// Local server: serves the web card (public/) and the API. On Vercel the same handlers run from /api.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { checkToken } from './lib/check.js';
import { cg } from './lib/coingecko.js';

const port = +process.env.PORT || 4950;
const ROOT = path.resolve('public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(body)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/check') return send(res, 200, await checkToken(url.searchParams.get('address')));
    if (url.pathname === '/api/newest') { // a token from the newest Solana pools, for the demo button
      const r = await cg('/onchain/networks/solana/new_pools?page=1', { ttl: 60_000 });
      return send(res, 200, { address: r?.data?.[0]?.relationships?.base_token?.data?.id?.replace('solana_', '') || null });
    }
    if (url.pathname === '/api/health') return send(res, 200, { ok: true });
    if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found' });
    const file = path.join(ROOT, url.pathname === '/' ? 'index.html' : path.normalize(url.pathname));
    if (!file.startsWith(ROOT)) return send(res, 403, { error: 'Forbidden' });
    const data = await fs.readFile(file).catch(() => null);
    if (!data) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(data);
  } catch (e) { send(res, e.status || 500, { error: e.status ? e.message : 'Internal error' }); }
}).listen(port, '127.0.0.1', () => console.log(`Token Kalkan → http://127.0.0.1:${port}`));
