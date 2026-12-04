// Token Kalkan web card: calls /api/check and renders a traffic-light verdict in EN or TR.
const T = {
  en: { h1: 'Is this Solana token safe to buy?', sub: 'Paste a token address. Get a clear answer in plain words, before you swap.', check: 'Check', try: 'Try:', newest: 'A token launched minutes ago',
    disclaimer: 'Informational only, not financial advice.', ph: 'Solana token address (e.g. DezX…B263)', loading: 'Checking on-chain data…', bad: 'That does not look like a Solana token address.', price: 'Price', view: 'View on GeckoTerminal', checked: 'Checked', launchpad: 'Launchpad' },
  tr: { h1: 'Bu Solana tokenını almak güvenli mi?', sub: 'Token adresini yapıştır. Almadan önce sade bir cevap al.', check: 'Kontrol et', try: 'Dene:', newest: 'Birkaç dakika önce çıkmış bir token',
    disclaimer: 'Yalnız bilgi amaçlıdır, yatırım tavsiyesi değildir.', ph: 'Solana token adresi (ör. DezX…B263)', loading: 'Zincir verisi kontrol ediliyor…', bad: 'Bu bir Solana token adresine benzemiyor.', price: 'Fiyat', view: 'GeckoTerminal’de aç', checked: 'Kontrol', launchpad: 'Çıkış yeri' },
};
const params = new URLSearchParams(location.search);
let lang = params.get('lang') || localStorage.getItem('tk-lang') || (navigator.language?.startsWith('tr') ? 'tr' : 'en');
let last = null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isAddr = a => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a);
const price = p => p == null ? '—' : p >= 1 ? `$${p.toLocaleString('en-US', { maximumFractionDigits: 4 })}` : `$${p.toPrecision(3)}`;

function setLang(l) {
  lang = l; localStorage.setItem('tk-lang', l); document.documentElement.lang = l;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T[l][el.dataset.i18n]; });
  $('#addr').placeholder = T[l].ph;
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
  if (last) render(last);
}

function render(r) {
  last = r;
  $('#out').innerHTML = `<div class="card">
    <div class="head">${r.image ? `<img src="${esc(r.image)}" alt="" />` : ''}<div><div class="name">${esc(r.name || '?')} <span class="addr">${esc(r.symbol || '')}</span></div><div class="addr">${esc(r.address)}</div></div></div>
    <div class="verdict ${r.verdict.level}"><span class="dot ${r.verdict.level}"></span>${esc(r.verdict.text[lang])}</div>
    <ul class="ind">${r.indicators.map(i => `<li><span class="l ${i.level}"></span><div><b>${esc(i.title[lang])}</b><span>${esc(i.text[lang])}</span></div></li>`).join('')}</ul>
    <div class="meta"><span>${T[lang].price}: <b>${price(r.priceUsd)}</b>${r.launchpad ? ` · ${T[lang].launchpad}: ${esc(r.launchpad)}` : ''}</span>
      <span>${T[lang].checked}: ${new Date(r.checkedAt).toLocaleTimeString(lang)} · <a href="${esc(r.source.url)}" target="_blank" rel="noopener">${T[lang].view} ↗</a></span></div>
    <div class="meta"><span>${esc(r.disclaimer[lang])}</span></div></div>`;
}

async function check(address) {
  address = address.trim();
  if (!isAddr(address)) { last = null; $('#out').innerHTML = `<div class="err">${T[lang].bad}</div>`; return; }
  $('#addr').value = address; $('#go').disabled = true; $('#out').innerHTML = `<p class="loading">${T[lang].loading}</p>`;
  history.replaceState(null, '', `?address=${address}${params.get('lang') ? `&lang=${lang}` : ''}`);
  try {
    const res = await fetch(`/api/check?address=${encodeURIComponent(address)}`), body = await res.json();
    if (!res.ok) throw new Error(body.error);
    render(body);
  } catch (e) { last = null; $('#out').innerHTML = `<div class="err">${esc(e.message)}</div>`; }
  $('#go').disabled = false;
}

$('#f').addEventListener('submit', e => { e.preventDefault(); check($('#addr').value); });
document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => check(b.dataset.ex)));
$('#newest').addEventListener('click', async () => { const r = await fetch('/api/newest').then(x => x.json()).catch(() => null); if (r?.address) check(r.address); });
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
setLang(lang);
if (params.get('address')) check(params.get('address'));
