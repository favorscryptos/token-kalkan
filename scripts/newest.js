// Prints the base token addresses of the newest Solana pools (for manual testing).
import { cg } from '../lib/coingecko.js';
const n = +(process.argv[2] || 3);
const r = await cg('/onchain/networks/solana/new_pools?page=1', { ttl: 0 });
console.log(r.data.slice(0, n).map(p => p.relationships.base_token.data.id.replace('solana_', '')).join('\n'));
