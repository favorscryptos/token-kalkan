import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'
import type { Lang, Txt } from './types'

const storage = createMMKV({ id: 'token-kalkan' })
const deviceLang: Lang = /^tr/i.test(Intl.DateTimeFormat().resolvedOptions().locale) ? 'tr' : 'en'
export const $lang = atom<Lang>((storage.getString('lang') as Lang) || deviceLang)
$lang.listen((l) => storage.set('lang', l))
export const kv = storage

const S = {
  appTagline: { en: 'Scan before you buy', tr: 'Almadan önce tara' },
  scanTitle: { en: 'Is this token safe?', tr: 'Bu token güvenli mi?' },
  scanHelp: {
    en: 'Point the camera at a token QR code, paste an address or a link (Phantom, Solscan, pump.fun…). You get a plain-language answer in seconds.',
    tr: 'Kamerayı token QR koduna tut, bir adres ya da bağlantı yapıştır (Phantom, Solscan, pump.fun…). Saniyeler içinde sade bir cevap alırsın.',
  },
  scanQr: { en: 'Scan QR code', tr: 'QR kodu tara' },
  paste: { en: 'Paste', tr: 'Yapıştır' },
  check: { en: 'Check token', tr: 'Tokenı kontrol et' },
  newest: { en: 'Try a token launched minutes ago', tr: 'Dakikalar önce çıkan bir tokenı dene' },
  placeholder: { en: 'Token address or link', tr: 'Token adresi ya da bağlantı' },
  noAddress: { en: 'No Solana token address found in that text.', tr: 'Bu metinde Solana token adresi bulunamadı.' },
  checking: { en: 'Checking live CoinGecko data…', tr: 'Canlı CoinGecko verisi kontrol ediliyor…' },
  dataBy: { en: 'Data by CoinGecko', tr: 'Veri: CoinGecko' },
  watch: { en: 'Alert me if it gets riskier', tr: 'Riski artarsa bana haber ver' },
  watching: { en: 'Watching · you will get a notification', tr: 'İzleniyor · bildirim gelecek' },
  buy: { en: 'Buy with Jupiter', tr: 'Jupiter ile al' },
  buyRed: { en: 'Buy anyway (not recommended)', tr: 'Yine de al (önerilmez)' },
  buyConfirmTitle: { en: 'Token Kalkan warns you', tr: 'Token Kalkan uyarıyor' },
  buyConfirmBody: {
    en: 'This token shows red flags. You could lose everything you put in. Continue?',
    tr: 'Bu tokenda ciddi tehlike işaretleri var. Koyduğun paranın tamamını kaybedebilirsin. Devam edilsin mi?',
  },
  cancel: { en: 'Cancel', tr: 'Vazgeç' },
  continue: { en: 'Continue', tr: 'Devam et' },
  connectFirst: { en: 'Connect your wallet first (Wallet tab).', tr: 'Önce cüzdanını bağla (Cüzdan sekmesi).' },
  swapSent: { en: 'Swap sent', tr: 'Takas gönderildi' },
  swapFailed: { en: 'Swap failed', tr: 'Takas başarısız' },
  youSign: {
    en: 'Your wallet asks you to sign. Token Kalkan never holds your keys.',
    tr: 'İmzayı cüzdanın ister. Token Kalkan anahtarlarını asla görmez.',
  },
  walletScanTitle: { en: 'What is in my wallet?', tr: 'Cüzdanımda ne var?' },
  walletScanHelp: {
    en: 'Scammers airdrop fake tokens into wallets so you click them. Scan your holdings and see which ones not to touch.',
    tr: 'Dolandırıcılar tıklaman için cüzdanlara sahte token gönderir. Varlıklarını tara, hangilerine dokunmaman gerektiğini gör.',
  },
  walletScan: { en: 'Scan my wallet', tr: 'Cüzdanımı tara' },
  walletScanning: { en: 'Scanning your tokens…', tr: 'Tokenların taranıyor…' },
  walletEmpty: { en: 'No tokens found in this wallet.', tr: 'Bu cüzdanda token bulunamadı.' },
  walletSummary: { en: '{red} risky · {yellow} caution · {green} ok, out of {scanned} scanned ({total} total)', tr: '{scanned} taranan tokendan {red} riskli · {yellow} dikkat · {green} temiz (toplam {total})' },
  unknownToken: { en: 'Not listed on CoinGecko: treat with care', tr: 'CoinGecko’da yok: dikkatli ol' },
  alertsTitle: { en: 'Watchlist alerts', tr: 'İzleme listesi uyarıları' },
  alertsHelp: {
    en: 'Tokens you watch are re-checked in the background. If one gets riskier (liquidity pulled, holders dumping), your phone notifies you.',
    tr: 'İzlediğin tokenlar arka planda yeniden kontrol edilir. Biri riskli hale gelirse (likidite çekildi, sahipler satıyor) telefonun sana bildirir.',
  },
  alertsEmpty: { en: 'Nothing watched yet. Check a token and tap “Alert me”.', tr: 'Henüz izlenen yok. Bir token kontrol et ve “Haber ver”e dokun.' },
  checkNow: { en: 'Re-check now', tr: 'Şimdi yeniden kontrol et' },
  remove: { en: 'Remove', tr: 'Kaldır' },
  lastCheck: { en: 'Last check', tr: 'Son kontrol' },
  notifTitle: { en: '⚠️ {symbol} got riskier', tr: '⚠️ {symbol} riskli hale geldi' },
  notifOff: { en: 'Notifications are off. Turn them on to get alerts.', tr: 'Bildirimler kapalı. Uyarı almak için aç.' },
  enableNotif: { en: 'Turn on notifications', tr: 'Bildirimleri aç' },
  disclaimer: { en: 'Informational only, not financial advice.', tr: 'Yalnız bilgi amaçlıdır, yatırım tavsiyesi değildir.' },
  level_green: { en: 'Looks OK', tr: 'Temiz görünüyor' },
  level_yellow: { en: 'Be careful', tr: 'Dikkat' },
  level_red: { en: 'High risk', tr: 'Yüksek risk' },
  tabScan: { en: 'Scan', tr: 'Tara' },
  theme_dark: { en: 'Dark', tr: 'Koyu' },
  theme_light: { en: 'Light', tr: 'Açık' },
  theme_system: { en: 'System', tr: 'Sistem' },
  balance: { en: 'Balance', tr: 'Bakiye' },
  activity: { en: 'Activity', tr: 'Hareketler' },
  network: { en: 'Network', tr: 'Ağ' },
  networkHelp: { en: 'Solana network and wallet authorization target.', tr: 'Solana ağı ve cüzdan yetkilendirme hedefi.' },
  mobileWallet: { en: 'Mobile wallet', tr: 'Mobil cüzdan' },
  demoWallet: { en: 'Try with a sample wallet', tr: 'Örnek cüzdanla dene' },
  demoWalletHelp: {
    en: 'A well-known public Solana wallet that receives hundreds of spam airdrops.',
    tr: 'Yüzlerce sahte airdrop alan, herkese açık ünlü bir Solana cüzdanı.',
  },
  tabWallet: { en: 'Wallet', tr: 'Cüzdan' },
  tabAlerts: { en: 'Alerts', tr: 'Uyarılar' },
  tabSettings: { en: 'Settings', tr: 'Ayarlar' },
  qrTitle: { en: 'Scan QR', tr: 'QR tara' },
  language: { en: 'Language', tr: 'Dil' },
  connectTitle: { en: 'Connect your wallet', tr: 'Cüzdanını bağla' },
  connectWallet: { en: 'Connect wallet', tr: 'Cüzdanı bağla' },
  connectHelp: {
    en: 'Connect with Seed Vault, Phantom, Solflare or any Mobile Wallet Adapter wallet to scan your holdings and buy safely. Read-only until you sign.',
    tr: 'Seed Vault, Phantom, Solflare ya da Mobile Wallet Adapter destekli bir cüzdanla bağlan; varlıklarını tara ve güvenle al. Sen imzalamadıkça hiçbir şey gönderilmez.',
  },
  seekerHolder: { en: 'Seeker Genesis holder', tr: 'Seeker Genesis sahibi' },
} satisfies Record<string, Txt>

export type Key = keyof typeof S

export function useT() {
  const lang = useStore($lang)
  const t = (key: Key, vars: Record<string, string | number> = {}) =>
    S[key][lang].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
  const pick = (txt: Txt | undefined) => (txt ? txt[lang] || txt.en : '')
  return { lang, t, pick }
}

export function tStatic(key: Key, lang: Lang, vars: Record<string, string | number> = {}) {
  return S[key][lang].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
}
