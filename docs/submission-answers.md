# Superteam submission: Long Tail · Seeker Mobile Apps with CoinGecko Data

Türkçe not: Her sorunun cevabı aşağıda. Kopyala → formdaki kutuya yapıştır. Köşeli parantezli yerleri (VIDEO, APK) adımlar bitince ben dolduruyorum. "Submit"e sen basarsın.

**1. Public GitHub repository**
https://github.com/favorscryptos/token-kalkan

**2. Link to your installable APK (a GitHub release works)**
https://github.com/favorscryptos/token-kalkan/releases/latest

**3. Demo video, up to 3 minutes (YouTube, Loom or X), showing the wallet flow**
https://x.com/favorscrypto/status/2129212807044345946

**4. Project name and one-line pitch**
Token Kalkan by FavorCrypto: scan before you buy. Point your Seeker at a token QR code or paste an address and get a plain-language red/yellow/green safety check in seconds, built on CoinGecko onchain data.

**5. What role does Coingecko API play in your project?**
CoinGecko onchain data is the whole risk engine. Every scan calls the token info and token pools endpoints for the Solana network: mint and freeze authority and the honeypot flag, holder distribution and developer holdings, liquidity across pools, pool age, and 24h buys versus sells. The "try a token launched minutes ago" button uses new_pools. The same engine scans every token in a connected wallet to flag spam airdrops, and a background task re-checks the user's watchlist and sends a notification when a token gets riskier. Every result shows "Data by CoinGecko" with a GeckoTerminal link. The API key never ships in the APK: the app calls our small proxy (open source in the repo), which holds the key server-side and caches responses for 5 minutes.

**6. How does your app use Solana (Mobile Wallet Adapter or Seeker Connect)?**
Native Android app built on the official Solana Mobile Expo template (@solana/kit, @wallet-ui/react-native-kit). Mobile Wallet Adapter connects Seed Vault on Seeker, or Phantom and Solflare on any Android phone. Once connected, the app scans the wallet's token accounts on mainnet and shows which holdings are scam airdrops, and shows the Seeker Genesis Token badge and the .skr domain of the wallet. Users can buy a token through Jupiter: the swap transaction is built in the app and signed with signAndSendTransaction in the user's own wallet, and red-flag tokens need an extra confirmation first. Token Kalkan never holds keys or signs anything server-side. The demo video shows the full flow with the Mobile Wallet Adapter test wallet: connect, wallet scan, and the Jupiter signing request.

**7. Team members' X handles**
@favorscrypto

**8. Any feedback on building with Coingecko API? (optional)**
The onchain token info endpoint (authorities, holders, honeypot flag) made a beginner-friendly safety check possible without running our own indexer. A per-pool "liquidity removed in the last N hours" field would make rug-pull alerts even faster.

---

## X post (video) — Türkçe not: videoyu bu metinle @favorscrypto hesabından paylaş

Scan before you buy 🛡️

Token Kalkan: a plain-language safety check for any Solana token, built for @solanamobile Seeker with @coingecko onchain data.

📷 QR or paste → 🔴🟡🟢 verdict
🔎 Spot scam airdrops in your wallet
🔔 Alerts when a token gets riskier

Built for #LongTail @SuperteamEarn
github.com/favorscryptos/token-kalkan
