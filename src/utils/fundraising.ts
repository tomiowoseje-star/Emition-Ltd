export const FUNDRAISING_GOAL_GBP = 999999;
export const FUNDRAISING_GOAL_FORMATTED =
  FUNDRAISING_GOAL_GBP.toLocaleString('en-GB');
export const FUNDRAISING_STORAGE_KEY = 'emition_master_plan_fundraising_v1';

export interface FundraisingState {
  raisedGbp: number;
  purchaseCount: number;
  lastProfitGbp: number | null;
}

export function createInitialFundraisingState(): FundraisingState {
  return {
    raisedGbp: 0,
    purchaseCount: 0,
    lastProfitGbp: null,
  };
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Adds the net profit of a completed product purchase to the Master Plan
 * £999,999 fundraising counter.
 */
export function recordPurchaseProfit(
  state: FundraisingState,
  profitPerUnitGbp: number,
  quantity = 1,
): FundraisingState {
  if (!Number.isFinite(profitPerUnitGbp) || profitPerUnitGbp <= 0) {
    return state;
  }
  const safeQty = Math.max(1, Math.floor(quantity));
  const addedProfit = roundCurrency(profitPerUnitGbp * safeQty);

  return {
    raisedGbp: roundCurrency(state.raisedGbp + addedProfit),
    purchaseCount: state.purchaseCount + 1,
    lastProfitGbp: addedProfit,
  };
}

export function computeFundraisingPercent(raisedGbp: number): number {
  if (!Number.isFinite(raisedGbp) || raisedGbp <= 0) {
    return 0;
  }
  return Math.min(100, (raisedGbp / FUNDRAISING_GOAL_GBP) * 100);
}

/**
 * Formats the fundraising readout cleanly as "0/ £999,999" at £0 and
 * "£13.50/ £999,999" (or "£26/ £999,999" for whole pounds) after purchases.
 */
export function formatFundraisingCounter(raisedGbp: number): string {
  const safeAmount = Number.isFinite(raisedGbp) && raisedGbp > 0
    ? roundCurrency(raisedGbp)
    : 0;

  if (safeAmount === 0) {
    return `0/ £${FUNDRAISING_GOAL_FORMATTED}`;
  }

  const formatted = Number.isInteger(safeAmount)
    ? safeAmount.toLocaleString('en-GB')
    : safeAmount.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

  return `£${formatted}/ £${FUNDRAISING_GOAL_FORMATTED}`;
}

export function loadFundraisingState(): FundraisingState {
  if (typeof window === 'undefined') {
    return createInitialFundraisingState();
  }
  try {
    const raw = window.localStorage.getItem(FUNDRAISING_STORAGE_KEY);
    if (!raw) return createInitialFundraisingState();
    const parsed = JSON.parse(raw) as Partial<FundraisingState>;
    const raisedGbp =
      typeof parsed.raisedGbp === 'number' &&
      Number.isFinite(parsed.raisedGbp) &&
      parsed.raisedGbp >= 0
        ? roundCurrency(parsed.raisedGbp)
        : 0;
    const purchaseCount =
      typeof parsed.purchaseCount === 'number' &&
      Number.isInteger(parsed.purchaseCount) &&
      parsed.purchaseCount >= 0
        ? parsed.purchaseCount
        : 0;
    const lastProfitGbp =
      typeof parsed.lastProfitGbp === 'number' &&
      Number.isFinite(parsed.lastProfitGbp) &&
      parsed.lastProfitGbp > 0
        ? roundCurrency(parsed.lastProfitGbp)
        : null;

    return { raisedGbp, purchaseCount, lastProfitGbp };
  } catch {
    return createInitialFundraisingState();
  }
}

export function saveFundraisingState(state: FundraisingState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FUNDRAISING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}
