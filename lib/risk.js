// Risk engine: turns CoinGecko on-chain data into a traffic light with plain-language reasons (EN + TR).
// Pure functions only, so they are easy to test. Informational only, not financial advice.

export const G = 'green', Y = 'yellow', R = 'red';
const num = v => (v == null || v === '' || Number.isNaN(+v) ? null : +v);
const usd = v => v == null ? '?' : v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}K` : `$${v.toFixed(0)}`;
const ago = ms => { const h = ms / 36e5; return h < 1 ? { en: `${Math.max(1, Math.round(h * 60))} min`, tr: `${Math.max(1, Math.round(h * 60))} dakika` } : h < 48 ? { en: `${Math.round(h)} hours`, tr: `${Math.round(h)} saat` } : { en: `${Math.round(h / 24)} days`, tr: `${Math.round(h / 24)} gün` }; };
const ind = (key, level, title, en, tr, value = null) => ({ key, level, title, value, text: { en, tr } });

export function liquidity(pools) {
  const total = pools.reduce((a, p) => a + (num(p.reserve_in_usd) || 0), 0);
  const t = { en: 'Liquidity', tr: 'Likidite' };
  if (!pools.length) return ind('liquidity', R, t, 'No trading pool found. You may not be able to sell.', 'İşlem havuzu bulunamadı. Aldığını satamayabilirsin.', 0);
  if (total < 10_000) return ind('liquidity', R, t, `Only ${usd(total)} in pools. Even a small sale can crash the price.`, `Havuzlarda yalnız ${usd(total)} var. Küçük bir satış bile fiyatı çökertebilir.`, total);
  if (total < 100_000) return ind('liquidity', Y, t, `${usd(total)} in pools. Large orders will move the price.`, `Havuzlarda ${usd(total)} var. Büyük alım-satımlar fiyatı oynatır.`, total);
  return ind('liquidity', G, t, `${usd(total)} in pools. Healthy depth.`, `Havuzlarda ${usd(total)} var. Derinlik sağlıklı.`, total);
}

export function poolAge(pools, now = Date.now()) {
  const t = { en: 'Pool age', tr: 'Havuz yaşı' };
  const times = pools.map(p => Date.parse(p.pool_created_at)).filter(Number.isFinite);
  if (!times.length) return ind('age', Y, t, 'Pool creation time unknown.', 'Havuzun ne zaman açıldığı bilinmiyor.');
  const age = now - Math.min(...times), a = ago(age);
  if (age < 24 * 36e5) return ind('age', R, t, `Oldest pool is ${a.en} old. Most rug pulls happen in the first day.`, `En eski havuz ${a.tr} önce açılmış. Dolandırıcılıkların çoğu ilk gün olur.`, age);
  if (age < 7 * 24 * 36e5) return ind('age', Y, t, `Oldest pool is ${a.en} old. Still very new.`, `En eski havuz ${a.tr} önce açılmış. Hâlâ çok yeni.`, age);
  return ind('age', G, t, `Trading for ${a.en}.`, `${a.tr} süredir işlem görüyor.`, age);
}

// Established = verified by GeckoTerminal and listed on CoinGecko (e.g. USDC, JUP). Big wallets there are often exchanges or treasuries.
export const established = info => !!(info?.gt_verified && info?.coingecko_coin_id);

export function authorities(info) {
  const t = { en: 'Mint & freeze control', tr: 'Basma ve dondurma yetkisi' };
  if (!info) return ind('authority', Y, t, 'Security data not available yet.', 'Güvenlik verisi henüz yok.');
  if (info.is_honeypot === 'yes') return ind('authority', R, t, 'Flagged as a honeypot: buyers may be unable to sell.', 'Bal küpü (honeypot) olarak işaretli: alan satamayabilir.');
  const mint = info.mint_authority, freeze = info.freeze_authority;
  if ((mint === 'yes' || freeze === 'yes') && established(info)) return ind('authority', Y, t, 'A known issuer keeps mint/freeze control (normal for regulated stablecoins like USDC). You trust the issuer.', 'Bilinen bir kurum basma/dondurma yetkisini elinde tutuyor (USDC gibi düzenlenmiş stablecoin’lerde normal). Kuruma güvenmiş olursun.');
  if (mint === 'yes' && freeze === 'yes') return ind('authority', R, t, 'The creator can still print new tokens AND freeze your wallet.', 'Yaratıcı hâlâ yeni token basabilir VE hesabını dondurabilir.');
  if (mint === 'yes') return ind('authority', R, t, 'The creator can still print unlimited new tokens.', 'Yaratıcı hâlâ sınırsız yeni token basabilir.');
  if (freeze === 'yes') return ind('authority', R, t, 'The creator can freeze your tokens so you cannot sell.', 'Yaratıcı tokenlarını dondurup satmanı engelleyebilir.');
  if (mint === 'no' && freeze === 'no') return ind('authority', G, t, 'Mint and freeze authority are renounced.', 'Basma ve dondurma yetkisi kaldırılmış.');
  return ind('authority', Y, t, 'Could not confirm mint/freeze authority.', 'Basma/dondurma yetkisi doğrulanamadı.');
}

export function holders(info) {
  const t = { en: 'Holder concentration', tr: 'Sahip yoğunluğu' };
  const top10 = num(info?.holders?.distribution_percentage?.top_10), dev = num(info?.developer_holding_percentage), count = num(info?.holders?.count);
  if (top10 == null) return ind('holders', Y, t, 'Holder data not available yet.', 'Sahip verisi henüz yok.');
  const extra = { en: count ? ` ${count.toLocaleString('en-US')} holders.` : '', tr: count ? ` ${count.toLocaleString('tr-TR')} sahip.` : '' };
  if (dev != null && dev >= 10) return ind('holders', R, t, `The developer wallet holds ${dev.toFixed(1)}%.${extra.en}`, `Geliştirici cüzdanı arzın %${dev.toFixed(1).replace('.', ',')}’ini tutuyor.${extra.tr}`, top10);
  if (top10 > 50 && established(info)) return ind('holders', Y, t, `Top 10 wallets hold ${top10.toFixed(1)}%. For a listed token these are often exchanges, treasuries or locked supply.${extra.en}`, `İlk 10 cüzdan arzın %${top10.toFixed(1).replace('.', ',')}’ini tutuyor. Listelenmiş tokenlarda bunlar çoğu zaman borsa, hazine ya da kilitli arzdır.${extra.tr}`, top10);
  if (top10 > 50) return ind('holders', R, t, `Top 10 wallets hold ${top10.toFixed(1)}%. A few people can dump on everyone.${extra.en}`, `İlk 10 cüzdan arzın %${top10.toFixed(1).replace('.', ',')}’ini tutuyor. Birkaç kişi satarsa fiyat çöker.${extra.tr}`, top10);
  if (top10 > 30) return ind('holders', Y, t, `Top 10 wallets hold ${top10.toFixed(1)}%.${extra.en}`, `İlk 10 cüzdan arzın %${top10.toFixed(1).replace('.', ',')}’ini tutuyor.${extra.tr}`, top10);
  return ind('holders', G, t, `Top 10 wallets hold ${top10.toFixed(1)}%. Well spread.${extra.en}`, `İlk 10 cüzdan arzın %${top10.toFixed(1).replace('.', ',')}’ini tutuyor. Dağılım iyi.${extra.tr}`, top10);
}

export function sellPressure(pools) {
  const t = { en: 'Sell pressure (24h)', tr: 'Satış baskısı (24 saat)' };
  const main = [...pools].sort((a, b) => (num(b.reserve_in_usd) || 0) - (num(a.reserve_in_usd) || 0))[0];
  const tx = main?.transactions?.h24;
  if (!tx || (tx.buyers ?? tx.buys) + (tx.sellers ?? tx.sells) === 0) return ind('pressure', Y, t, 'No trades in the last 24 hours.', 'Son 24 saatte işlem yok.');
  const b = tx.buyers ?? tx.buys, s = tx.sellers ?? tx.sells, share = s / (b + s), ch = num(main.price_change_percentage?.h24);
  const chEn = ch == null ? '' : ` Price ${ch >= 0 ? '+' : ''}${ch.toFixed(1)}% in 24h.`, chTr = ch == null ? '' : ` Fiyat 24 saatte %${Math.abs(ch).toFixed(1).replace('.', ',')} ${ch >= 0 ? 'yükseldi' : 'düştü'}.`;
  if (share > 0.6 && (ch ?? 0) < -20) return ind('pressure', R, t, `${Math.round(share * 100)}% of traders are selling.${chEn}`, `İşlem yapanların %${Math.round(share * 100)}’i satıyor.${chTr}`, share);
  if (share > 0.55 || (ch ?? 0) < -30) return ind('pressure', Y, t, `${Math.round(share * 100)}% of traders are selling.${chEn}`, `İşlem yapanların %${Math.round(share * 100)}’i satıyor.${chTr}`, share);
  return ind('pressure', G, t, `Buyers and sellers are balanced (${Math.round(share * 100)}% selling).${chEn}`, `Alıcı ve satıcı dengeli (%${Math.round(share * 100)} satıcı).${chTr}`, share);
}

export function verdict(indicators) {
  const reds = indicators.filter(i => i.level === R).length, yellows = indicators.filter(i => i.level === Y).length;
  if (reds) return { level: R, text: { en: 'High risk. Do not buy unless you fully understand the red flags.', tr: 'Yüksek risk. Kırmızı işaretleri anlamadan alma.' } };
  if (yellows >= 2) return { level: Y, text: { en: 'Be careful. Several things are not confirmed.', tr: 'Dikkatli ol. Birkaç şey doğrulanamadı.' } };
  return { level: G, text: { en: 'No major red flags found in the data.', tr: 'Veride büyük bir tehlike işareti yok.' } };
}

// data: { info: attributes|null, pools: [attributes], dexes: [string] }
export function assess({ info, pools = [], dexes = [] }, now = Date.now()) {
  const liq = liquidity(pools);
  // pump.fun tokens trade on a bonding curve before they "graduate" to a real DEX pool; CoinGecko reports $0 reserve there.
  if (liq.level === R && !liq.value && dexes.includes('pump-fun')) liq.text = { en: 'Still on the pump.fun bonding curve: no real DEX pool yet. Price can swing wildly.', tr: 'Hâlâ pump.fun eğrisinde: henüz gerçek bir borsa havuzu yok. Fiyat çok sert oynayabilir.' };
  const indicators = [liq, poolAge(pools, now), authorities(info), holders(info), sellPressure(pools)];
  return { verdict: verdict(indicators), indicators, gtScore: num(info?.gt_score), launchpad: dexes[0] || null,
    disclaimer: { en: 'Informational only, not financial advice. Data by CoinGecko.', tr: 'Yalnız bilgi amaçlıdır, yatırım tavsiyesi değildir. Veri: CoinGecko.' } };
}
