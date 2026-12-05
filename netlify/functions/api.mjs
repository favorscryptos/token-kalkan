// Token Kalkan proxy on Netlify: /api/check, /api/wallet, /api/newest, /api/health.
// The CoinGecko key lives in the COINGECKO_API_KEY environment variable, never in the app.
import { netlify } from '../../lib/handlers.js';

export default netlify;
export const config = { path: ['/api/check', '/api/wallet', '/api/newest', '/api/health'] };
