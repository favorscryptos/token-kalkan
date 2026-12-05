// Shared API handlers: used by the local server (server.js), Vercel functions (api/*.js)
// and the Netlify function (netlify/functions/api.mjs).
import { checkToken } from './check.js';
import { walletTokens } from './wallet.js';
import { cg } from './coingecko.js';

export const handlers = {
  check: q => checkToken(q.get('address')),
  wallet: q => walletTokens(q.get('owner')),
  newest: async () => { // a token from the newest Solana pools, for the demo button
    const r = await cg('/onchain/networks/solana/new_pools?page=1', { ttl: 60_000 });
    return { address: r?.data?.[0]?.relationships?.base_token?.data?.id?.replace('solana_', '') || null };
  },
  health: async () => ({ ok: true }),
};

export function vercel(name) {
  return async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    try { res.status(200).json(await handlers[name](new URL(req.url, 'http://x').searchParams)); }
    catch (e) { res.status(e.status || 500).json({ error: e.status ? e.message : 'Internal error' }); }
  };
}

// Netlify Functions (web Request/Response). One function serves /api/<name>.
export async function netlify(req) {
  const url = new URL(req.url), name = url.pathname.split('/').filter(Boolean).pop();
  const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  if (!Object.hasOwn(handlers, name)) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
  try { return new Response(JSON.stringify(await handlers[name](url.searchParams)), { status: 200, headers }); }
  catch (e) { return new Response(JSON.stringify({ error: e.status ? e.message : 'Internal error' }), { status: e.status || 500, headers }); }
}
