# Token Kalkan — Android app

Native Android app for Solana Seeker, built on the official Solana Mobile Expo template (`expo-kit-wallet`).
See the [main README](../README.md) for features, how CoinGecko API and Solana Mobile are used, and the APK download.

```bash
npm install
cp .env.example .env          # EXPO_PUBLIC_API_URL = your Token Kalkan proxy
npx expo run:android          # development build (Mobile Wallet Adapter needs a dev build, not Expo Go)
```

App code: `src/features/kalkan/` (scan, QR camera, wallet scan, watchlist alerts, guarded Jupiter buy, EN/TR).
