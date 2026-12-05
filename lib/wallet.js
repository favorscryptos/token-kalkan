// Wallet scan: which tokens does this wallet hold, and how risky is each one?
// Reads public mainnet data only (no keys, no signing). Max 15 tokens per scan, largest balances first.
import { checkToken, isSolanaAddress } from './check.js';

const RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const PROGRAMS = ['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'];
const MAX = 15;

async function rpc(method, params) {
  const res = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(15000) })
    .catch(e => { throw Object.assign(new Error(e.name === 'TimeoutError' ? 'This wallet has too many token accounts to scan quickly' : 'Solana RPC unreachable'), { status: 504 }); });
  const j = await res.json();
  if (j.error) throw Object.assign(new Error('Solana RPC: ' + j.error.message), { status: 502 });
  return j.result;
}

export async function walletTokens(owner) {
  if (!isSolanaAddress(owner)) throw Object.assign(new Error('Not a valid Solana wallet address'), { status: 400 });
  const lists = await Promise.all(PROGRAMS.map(programId => rpc('getTokenAccountsByOwner', [owner, { programId }, { encoding: 'jsonParsed', commitment: 'confirmed' }])));
  const byMint = new Map();
  for (const acc of lists.flatMap(l => l?.value || [])) {
    const info = acc.account?.data?.parsed?.info, amt = info?.tokenAmount;
    if (!info?.mint || !amt || amt.uiAmount <= 0) continue;
    if (amt.decimals === 0 && amt.uiAmount === 1) continue; // NFTs (incl. Seeker Genesis Token) are not tradable tokens
    byMint.set(info.mint, (byMint.get(info.mint) || 0) + amt.uiAmount);
  }
  const mints = [...byMint.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX);
  const results = await Promise.allSettled(mints.map(([mint]) => checkToken(mint)));
  const order = { red: 0, yellow: 1, green: 2 };
  const tokens = results.map((r, i) => r.status === 'fulfilled'
    ? { ...r.value, amount: mints[i][1], valueUsd: r.value.priceUsd ? r.value.priceUsd * mints[i][1] : null }
    : { address: mints[i][0], amount: mints[i][1], unknown: true, error: r.reason?.status === 404 ? 'not_found' : 'error' })
    .sort((a, b) => (order[a.verdict?.level] ?? 3) - (order[b.verdict?.level] ?? 3));
  return { owner, total: byMint.size, scanned: mints.length, tokens, checkedAt: new Date().toISOString() };
}
