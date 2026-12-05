// Guarded buy: a Jupiter swap (SOL → token) that the user signs in their own wallet through Mobile Wallet Adapter.
// Token Kalkan never holds keys or funds; the transaction is built by Jupiter and signed by the wallet.
import { getBase64Encoder, getTransactionDecoder, type Transaction } from '@solana/kit'

const JUP = 'https://lite-api.jup.ag/swap/v1'
const SOL = 'So11111111111111111111111111111111111111112'

export async function buildJupiterBuy({ outputMint, owner, sol }: { outputMint: string; owner: string; sol: number }): Promise<Transaction> {
  const amount = Math.round(sol * 1e9)
  const quoteRes = await fetch(`${JUP}/quote?inputMint=${SOL}&outputMint=${outputMint}&amount=${amount}&slippageBps=150`)
  const quote = await quoteRes.json()
  if (!quoteRes.ok || quote.error) throw new Error(quote.error || 'No Jupiter route for this token')
  const swapRes = await fetch(`${JUP}/swap`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ quoteResponse: quote, userPublicKey: owner, dynamicComputeUnitLimit: true, wrapAndUnwrapSol: true }),
  })
  const swap = await swapRes.json()
  if (!swapRes.ok || !swap.swapTransaction) throw new Error(swap.error || 'Jupiter could not build the swap')
  return getTransactionDecoder().decode(getBase64Encoder().encode(swap.swapTransaction))
}
