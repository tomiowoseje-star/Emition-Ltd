import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FUNDRAISING_GOAL_GBP,
  computeFundraisingPercent,
  createInitialFundraisingState,
  formatFundraisingCounter,
  recordPurchaseProfit,
} from './fundraising';

test('fundraising starts at 0/ £999,999 with 0% progress', () => {
  const initial = createInitialFundraisingState();
  assert.equal(FUNDRAISING_GOAL_GBP, 999999);
  assert.equal(initial.raisedGbp, 0);
  assert.equal(initial.purchaseCount, 0);
  assert.equal(formatFundraisingCounter(initial.raisedGbp), '0/ £999,999');
  assert.equal(computeFundraisingPercent(initial.raisedGbp), 0);
});

test('recordPurchaseProfit increments fundraising counter by exact profit amount', () => {
  const s0 = createInitialFundraisingState();
  const s1 = recordPurchaseProfit(s0, 13.5, 1);
  assert.equal(s1.raisedGbp, 13.5);
  assert.equal(s1.purchaseCount, 1);
  assert.equal(s1.lastProfitGbp, 13.5);
  assert.equal(formatFundraisingCounter(s1.raisedGbp), '£13.50/ £999,999');

  const s2 = recordPurchaseProfit(s1, 38.0, 2);
  assert.equal(s2.raisedGbp, 89.5);
  assert.equal(s2.purchaseCount, 2);
  assert.equal(s2.lastProfitGbp, 76);
  assert.equal(formatFundraisingCounter(s2.raisedGbp), '£89.50/ £999,999');

  const s3 = recordPurchaseProfit(s0, 26.0, 1);
  assert.equal(formatFundraisingCounter(s3.raisedGbp), '£26/ £999,999');
});

test('recordPurchaseProfit ignores non-positive profit and caps progress at 100%', () => {
  const s0 = createInitialFundraisingState();
  assert.deepEqual(recordPurchaseProfit(s0, 0, 1), s0);
  assert.deepEqual(recordPurchaseProfit(s0, -10, 1), s0);

  const overGoal = recordPurchaseProfit(s0, 1000500, 1);
  assert.equal(computeFundraisingPercent(overGoal.raisedGbp), 100);
});
