export type Level = 'green' | 'yellow' | 'red'
export type Lang = 'en' | 'tr'
export type Txt = Record<Lang, string>

export interface Indicator {
  key: 'liquidity' | 'age' | 'authority' | 'holders' | 'pressure'
  level: Level
  title: Txt
  text: Txt
  value: number | null
}

export interface TokenCheck {
  address: string
  name: string | null
  symbol: string | null
  image: string | null
  priceUsd: number | null
  verdict: { level: Level; text: Txt }
  indicators: Indicator[]
  source: { name: string; url: string }
  checkedAt: string
}

export interface WalletToken extends Partial<TokenCheck> {
  address: string
  amount: number
  valueUsd?: number | null
  unknown?: boolean
  error?: string
}

export interface WalletScan {
  owner: string
  total: number
  scanned: number
  tokens: WalletToken[]
  checkedAt: string
}
