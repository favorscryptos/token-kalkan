import { tokenInfo, tokenPools } from './coingecko.js';
import { assess } from './risk.js';

// Solana addresses are base58, 32–44 chars.
export const isSolanaAddress = a => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(a || ''));

export async function checkToken(address) {
  if (!isSolanaAddress(address)) throw Object.assign(new Error('Not a valid Solana token address'), { status: 400 });
  const [infoRes, poolsRes] = await Promise.all([tokenInfo(address), tokenPools(address)]);
  if (!infoRes && !poolsRes?.data?.length) throw Object.assign(new Error('Token not found on CoinGecko'), { status: 404 });
  const info = infoRes?.data?.attributes || null, poolList = poolsRes?.data || [];
  const pools = poolList.map(p => p.attributes), dexes = poolList.map(p => p.relationships?.dex?.data?.id).filter(Boolean);
  const main = [...pools].sort((a, b) => (+b.reserve_in_usd || 0) - (+a.reserve_in_usd || 0))[0];
  return {
    address, name: info?.name || main?.name?.split(' / ')[0] || null, symbol: info?.symbol || null, image: info?.image_url || null,
    priceUsd: main ? +main.base_token_price_usd || null : null, coingeckoId: info?.coingecko_coin_id || null,
    ...assess({ info, pools, dexes }),
    source: { name: 'CoinGecko', url: `https://www.geckoterminal.com/solana/tokens/${address}` }, checkedAt: new Date().toISOString(),
  };
}
