import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess, liquidity, poolAge, authorities, holders, sellPressure, G, Y, R } from '../lib/risk.js';
import { isSolanaAddress } from '../lib/check.js';

const NOW = Date.parse('2026-12-04T18:00:00Z');
const pool = (o = {}) => ({ reserve_in_usd: '500000', pool_created_at: '2025-01-01T00:00:00Z', transactions: { h24: { buys: 100, sells: 90, buyers: 50, sellers: 45 } }, price_change_percentage: { h24: '-2' }, ...o });
const safeInfo = { mint_authority: 'no', freeze_authority: 'no', is_honeypot: 'no', holders: { count: 5000, distribution_percentage: { top_10: '20' } }, developer_holding_percentage: '0' };

test('healthy token is green', () => {
  const r = assess({ info: safeInfo, pools: [pool()] }, NOW);
  assert.equal(r.verdict.level, G);
  assert.ok(r.indicators.every(i => i.text.tr && i.text.en));
});

test('liquidity thresholds', () => {
  assert.equal(liquidity([]).level, R);
  assert.equal(liquidity([pool({ reserve_in_usd: '5000' })]).level, R);
  assert.equal(liquidity([pool({ reserve_in_usd: '50000' })]).level, Y);
  assert.equal(liquidity([pool({ reserve_in_usd: '60000' }), pool({ reserve_in_usd: '60000' })]).level, G);
});

test('brand-new pool is red, week-old is yellow', () => {
  assert.equal(poolAge([pool({ pool_created_at: '2026-12-04T17:00:00Z' })], NOW).level, R);
  assert.equal(poolAge([pool({ pool_created_at: '2026-12-01T00:00:00Z' })], NOW).level, Y);
  assert.equal(poolAge([pool()], NOW).level, G);
});

test('mint/freeze authority and honeypot are red, unless a known issuer', () => {
  assert.equal(authorities({ ...safeInfo, mint_authority: 'yes' }).level, R);
  assert.equal(authorities({ ...safeInfo, freeze_authority: 'yes' }).level, R);
  assert.equal(authorities({ ...safeInfo, is_honeypot: 'yes' }).level, R);
  assert.equal(authorities({ ...safeInfo, mint_authority: 'yes', freeze_authority: 'yes', gt_verified: true, coingecko_coin_id: 'usd-coin' }).level, Y);
  assert.equal(authorities(null).level, Y);
});

test('holder concentration', () => {
  assert.equal(holders({ ...safeInfo, holders: { distribution_percentage: { top_10: '70' } } }).level, R);
  assert.equal(holders({ ...safeInfo, holders: { distribution_percentage: { top_10: '70' } }, gt_verified: true, coingecko_coin_id: 'x' }).level, Y);
  assert.equal(holders({ ...safeInfo, developer_holding_percentage: '15' }).level, R);
  assert.equal(holders({}).level, Y);
});

test('heavy selling with a price crash is red', () => {
  assert.equal(sellPressure([pool({ transactions: { h24: { buyers: 20, sellers: 80 } }, price_change_percentage: { h24: '-40' } })]).level, R);
  assert.equal(sellPressure([pool({ transactions: { h24: { buyers: 0, sellers: 0 } } })]).level, Y);
});

test('pump.fun curve gets its own explanation', () => {
  const r = assess({ info: safeInfo, pools: [pool({ reserve_in_usd: '0' })], dexes: ['pump-fun'] }, NOW);
  assert.match(r.indicators[0].text.tr, /pump\.fun/);
  assert.equal(r.verdict.level, R);
});

test('address validation', () => {
  assert.ok(isSolanaAddress('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'));
  assert.ok(!isSolanaAddress('0x1234'));
  assert.ok(!isSolanaAddress('hello world'));
});
