// Minimal CoinGecko Pro API client with a small in-memory cache (5 min) so judges' clicks don't burn rate limits.
const BASE = 'https://pro-api.coingecko.com/api/v3';
const cache = new Map();
const TTL = 5 * 60 * 1000;

export async function cg(path, { ttl = TTL, key = process.env.COINGECKO_API_KEY } = {}) {
  if (!key) throw Object.assign(new Error('COINGECKO_API_KEY is not set'), { status: 500 });
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < ttl) return hit.data;
  const res = await fetch(BASE + path, { headers: { 'x-cg-pro-api-key': key, accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  if (res.status === 404) return null;
  if (!res.ok) throw Object.assign(new Error(`CoinGecko ${res.status}`), { status: 502 });
  const data = await res.json();
  cache.set(path, { at: Date.now(), data });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return data;
}

const NET = 'solana';
export const tokenInfo = addr => cg(`/onchain/networks/${NET}/tokens/${addr}/info`);
export const tokenPools = addr => cg(`/onchain/networks/${NET}/tokens/${addr}/pools?page=1`);
export const token = addr => cg(`/onchain/networks/${NET}/tokens/${addr}`);
