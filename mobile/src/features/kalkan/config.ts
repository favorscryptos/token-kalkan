// Token Kalkan API (our own small proxy). The CoinGecko key lives ONLY on that server, never in the APK.
// Build-time override: EXPO_PUBLIC_API_URL=http://10.0.2.2:4950 for the Android emulator against a local server.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://token-kalkan.netlify.app').replace(/\/$/, '')
export const APP_URL = 'https://github.com/favorscryptos/token-kalkan'
export const BUY_SOL = 0.01 // demo amount for the guarded Jupiter swap
