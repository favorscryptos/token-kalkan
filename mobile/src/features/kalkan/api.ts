import { API_URL } from './config'
import type { TokenCheck, WalletScan } from './types'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(API_URL + path, { headers: { accept: 'application/json' } })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return body as T
}

export const SOLANA_ADDRESS = /[1-9A-HJ-NP-Za-km-z]{32,44}/

// Accepts a bare address, a solana: URI, or any link that contains a token address
// (Phantom, Solscan, GeckoTerminal, pump.fun, Jupiter...).
export function extractAddress(raw: string): string | null {
  const text = decodeURIComponent(String(raw || '').trim())
  const candidates = text.split(/[\s/?=&:#]+/).filter((p) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(p))
  return candidates[0] ?? null
}

export const checkToken = (address: string) => get<TokenCheck>(`/api/check?address=${encodeURIComponent(address)}`)
export const scanWallet = (owner: string) => get<WalletScan>(`/api/wallet?owner=${encodeURIComponent(owner)}`)
export const newestToken = () => get<{ address: string | null }>('/api/newest')
