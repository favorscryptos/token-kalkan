# 🛡️ Token Kalkan — by FavorCrypto

**A 10-second, plain-language safety check for any Solana token, before you swap.**
Paste a token address (or, soon, click the card inside X as a Solana Blink) and get a 🟢 / 🟡 / 🔴 verdict with five indicators anyone can understand. English and Turkish.

> Built for the CoinGecko **Long Tail** Solana hackathon (Consumer Apps track). Work in progress: built from 1 December 2026.

## What it checks

| Indicator | What it tells a new user | CoinGecko data |
|---|---|---|
| Liquidity | Is there enough money in the pools to sell later? | `/onchain/networks/solana/tokens/{address}/pools` → `reserve_in_usd` |
| Pool age | Was the pool opened minutes ago? Most rug pulls happen on day one. | pools → `pool_created_at` |
| Mint & freeze control | Can the creator still print tokens or freeze your wallet? | `/onchain/networks/solana/tokens/{address}/info` → `mint_authority`, `freeze_authority`, `is_honeypot` |
| Holder concentration | Do a few wallets hold most of the supply? | token info → `holders.distribution_percentage`, `developer_holding_percentage` |
| Sell pressure (24h) | Are most traders selling right now? | pools → `transactions.h24`, `price_change_percentage.h24` |

Known issuers (verified and listed on CoinGecko, e.g. USDC) are explained differently: a regulated stablecoin keeping mint authority is normal, not a scam signal. Tokens still on the pump.fun bonding curve get their own explanation.

## How CoinGecko API is used

CoinGecko on-chain data **is** the risk engine. Every check calls the token info and token pools endpoints of the CoinGecko Pro API (on-chain / GeckoTerminal data for the `solana` network), and the demo button uses `new_pools` to pick a token launched minutes ago. Responses are cached for 5 minutes. Data is attributed on every card (“Data by CoinGecko”).

## How Solana is used

- Every check reads Solana on-chain token and pool data (mint/freeze authority, liquidity pools, trades).
- Coming next (see roadmap): a **Solana Action / Blink** so the card works inside X, **Phantom** connection, and a **Jupiter** swap for green tokens that the user signs in their own wallet. Our server never signs anything.

## Run it locally

Requires Node.js 20+. No dependencies to install.

```bash
cp .env.example .env        # then put your CoinGecko API key in .env
npm run dev                 # http://localhost:4950
npm test                    # unit tests for the risk engine
npm run check -- DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263   # CLI check
```

## Project layout

```
lib/coingecko.js   CoinGecko Pro API client + 5-minute cache
lib/risk.js        risk engine (pure functions, EN + TR texts)
lib/check.js       fetches data for an address and runs the engine
server.js          local server: web card + /api/check + /api/newest
public/            web card (HTML/CSS/JS, EN/TR switch)
test/              node:test unit tests
```

## Roadmap

- [x] Risk engine on live CoinGecko on-chain data (Dec 4)
- [x] Web card with EN/TR switch (Dec 4)
- [ ] Launch-survival history: how many tokens from the same launchpad were still alive after 7 and 30 days
- [ ] Solana Action / Blink inside X
- [ ] Phantom + Jupiter swap for green tokens (user signs)
- [ ] Public deployment

## Disclaimer

Informational only, not financial advice. Always do your own research.

## License

MIT
