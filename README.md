# 🛡️ Token Kalkan — by FavorCrypto

**Scan before you buy.** A native Android app for Solana Seeker that gives a plain-language 🟢 / 🟡 / 🔴 safety check for any Solana token in seconds, built on CoinGecko onchain data.

Point the camera at a token QR code or paste an address or link (Phantom, Solscan, pump.fun…). Token Kalkan explains five risk signals in plain English or Turkish. It also scans your own wallet for scam airdrops, alerts you when a watched token gets riskier, and lets you buy through Jupiter with a red-flag warning, always signed in your own wallet.

> Built for the CoinGecko **Long Tail** hackathon, **Seeker Mobile Apps** track. Built from 1 December 2026.

**📱 Download the APK:** [Releases → token-kalkan.apk](https://github.com/favorscryptos/token-kalkan/releases/latest) · **🎬 Demo video:** [docs/token-kalkan-demo.mp4](docs/token-kalkan-demo.mp4)

| Scan | Result | Wallet scan | Alerts |
|---|---|---|---|
| ![Scan](docs/screenshots/1-scan.png) | ![Result](docs/screenshots/2-result.png) | ![Wallet scan](docs/screenshots/3-wallet.png) | ![Alerts](docs/screenshots/4-alerts.png) |

## What it does

- **Scan a token**: camera QR scanner, paste from clipboard, or "try a token launched minutes ago".
- **Plain-language verdict**: five indicators with one-sentence explanations, no jargon. English and Turkish.
- **Scan my wallet**: connect with Mobile Wallet Adapter and see which of your tokens are scam airdrops you should not touch.
- **Watchlist alerts**: tap "Alert me if it gets riskier". A background task re-checks watched tokens and sends a local notification when one gets worse (for example, liquidity pulled).
- **Guarded buy**: buy 0.01 SOL of the token through Jupiter. Red tokens need an extra confirmation. The transaction is signed in your own wallet (Seed Vault, Phantom, Solflare). Token Kalkan never sees your keys.
- **Seeker identity**: shows the Seeker Genesis Token badge and the `.skr` domain of the connected wallet.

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

CoinGecko onchain data **is** the risk engine.

- **Token check**: every scan calls the CoinGecko Pro API token info and token pools endpoints for the `solana` network (mint/freeze authority, honeypot flag, holder distribution, liquidity, pool age, 24h trades).
- **Fresh tokens**: the "try a token launched minutes ago" button uses `new_pools`.
- **Wallet scan**: the same engine runs on every fungible token in the connected wallet (top 15 by amount).
- **Alerts**: the background task re-checks watched tokens with the same endpoints.
- Responses are cached for 5 minutes. Every result shows "Data by CoinGecko" with a link to the token on GeckoTerminal.

**The API key is never in the APK.** The app calls a small proxy (`netlify/functions/api.mjs`, deployed on Netlify) that holds the key in an environment variable.

## How Solana Mobile is used

- Built on the official **Solana Mobile Expo template** (`expo-kit-wallet`): Expo + React Native, `@solana/kit`, `@wallet-ui/react-native-kit`.
- **Mobile Wallet Adapter** connects Seed Vault on Seeker, or Phantom / Solflare on any Android phone. `signAndSendTransaction` signs the Jupiter swap in the user's wallet.
- **Seeker Genesis Token** badge (`@solana-mobile/skr-genesis-token`) and **`.skr` domain** (`@solana-mobile/skr-domain`) on the wallet screen.
- Native Android features: camera QR scanner (`expo-camera`), background task + local notifications (`expo-background-task`, `expo-notifications`), haptics, clipboard.
- Runs on Solana **mainnet** (Jupiter routes and real token data).

## Architecture

```
Android app (Expo)                     Proxy (Netlify)                Data
┌─────────────────────┐   HTTPS   ┌──────────────────────┐      ┌──────────────────┐
│ Scan · QR · paste   │ ────────▶ │ /api/check           │ ───▶ │ CoinGecko Pro    │
│ Wallet scan (MWA)   │ ────────▶ │ /api/wallet          │ ───▶ │ onchain API      │
│ Alerts (background) │ ────────▶ │ /api/newest          │      └──────────────────┘
│ Guarded Jupiter buy │           │ risk engine, cache   │ ───▶ Solana RPC (token accounts)
└─────────┬───────────┘           │ COINGECKO_API_KEY    │
          │ sign                  └──────────────────────┘
          ▼
  Seed Vault / Phantom (Mobile Wallet Adapter) ──▶ Jupiter swap on mainnet
```

## Run it locally

### Proxy / API (Node.js 20+, no dependencies)

```bash
cp .env.example .env        # then put your CoinGecko API key in .env
npm run dev                 # http://localhost:4950
npm test                    # unit tests for the risk engine
```

### Android app

```bash
cd mobile
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL: your proxy URL (emulator: http://10.0.2.2:4950)
npx expo run:android        # dev build on an emulator or a connected phone
```

Release APK:

```bash
cd mobile
EXPO_PUBLIC_API_URL=https://<your-proxy> npx expo prebuild -p android --clean
cd android && ./gradlew assembleRelease
```

## Project layout

```
lib/coingecko.js     CoinGecko Pro API client + 5-minute cache
lib/risk.js          risk engine (pure functions, EN + TR texts)
lib/check.js         fetches data for an address and runs the engine
lib/wallet.js        scans a wallet's token accounts with the engine
lib/handlers.js      shared handlers for the local server, Netlify and Vercel
netlify/functions/   Netlify function (the live proxy: token-kalkan.netlify.app)
api/                 same proxy as Vercel functions (optional)
server.js            local server + web card
mobile/              the Android app (Expo, Solana Mobile template)
  src/features/kalkan/   scan, camera, wallet scan, alerts, swap, i18n
test/                node:test unit tests
```

## Built during the hackathon (from 1 December 2026)

- Risk engine on live CoinGecko onchain data, EN/TR texts, unit tests
- Wallet scan endpoint and serverless proxy on Netlify (key stays on the server)
- Android app from the official Solana Mobile template: QR scan, verdict card, wallet scan, watchlist with background alerts, guarded Jupiter buy via Mobile Wallet Adapter, Seeker Genesis / `.skr` identity, EN/TR switch

## Disclaimer

Informational only, not financial advice. Always do your own research.

## License

MIT
