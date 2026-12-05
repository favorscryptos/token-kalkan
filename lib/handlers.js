// Shared API handlers: used by the local server (server.js) and by Vercel functions (api/*.js).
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
