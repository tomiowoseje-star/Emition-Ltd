export type IlluminationPhase = 'dark' | 'cutscene' | 'illuminated';

export const PHOTON_GRANT_AMOUNT = 100;
export const ILLUMINATION_COST = 100;
export const LIGHT_RADIUS_CM = 5;

export interface WalletState {
  credits: number;
  hasClaimedGrant: boolean;
  phase: IlluminationPhase;
}

export function createInitialWalletState(): WalletState {
  return {
    credits: 0,
    hasClaimedGrant: false,
    phase: 'dark',
  };
}

export function claimPhotonCredits(state: WalletState): WalletState {
  if (state.hasClaimedGrant || state.phase !== 'dark') {
    return state;
  }

  return {
    ...state,
    credits: state.credits + PHOTON_GRANT_AMOUNT,
    hasClaimedGrant: true,
  };
}

export function canIlluminate(state: WalletState): boolean {
  return state.phase === 'dark' && state.credits >= ILLUMINATION_COST;
}

export function triggerIllumination(state: WalletState): WalletState {
  if (!canIlluminate(state)) {
    return state;
  }

  return {
    ...state,
    credits: state.credits - ILLUMINATION_COST,
    phase: 'cutscene',
  };
}

export function completeCutscene(state: WalletState): WalletState {
  if (state.phase !== 'cutscene') {
    return state;
  }

  return {
    ...state,
    phase: 'illuminated',
  };
}

export function resetDarkness(): WalletState {
  return createInitialWalletState();
}

export function isWalletOpen(state: WalletState): boolean {
  return state.credits > 0;
}

export function getBatteryPercent(state: WalletState): number {
  if (state.phase === 'illuminated' || state.hasClaimedGrant || state.credits > 0) {
    return 1;
  }
  return 0;
}

export function didBatteryChargeIncrease(
  previousPercent: number,
  nextPercent: number
): boolean {
  return nextPercent > previousPercent;
}

function circleCapArea(radius: number, depth: number): number {
  const clamped = Math.max(0, Math.min(radius, depth));
  if (clamped === 0) return 0;
  if (clamped >= radius) return (Math.PI * radius * radius) / 4;
  // Integral of sqrt(r^2 - (r - x)^2) from x=0 to depth
  const u = radius - clamped;
  return (
    (radius * radius * Math.PI) / 4 -
    0.5 * (u * Math.sqrt(radius * radius - u * u) + radius * radius * Math.asin(u / radius))
  );
}

export function calculateRoundedBatteryLeftArea(
  innerWidthPx: number,
  innerHeightPx: number,
  cornerRadiusPx: number,
  fillWidthPx: number
): number {
  const r = Math.min(cornerRadiusPx, innerWidthPx / 2, innerHeightPx / 2);
  const w = Math.max(0, Math.min(innerWidthPx, fillWidthPx));
  if (w === 0) return 0;

  const straightHeight = innerHeightPx - 2 * r;
  let area = w * straightHeight;

  // Left top & bottom rounded corner caps (x in [0, min(w, r)])
  const leftDepth = Math.min(w, r);
  area += 2 * circleCapArea(r, leftDepth);

  // Flat middle top & bottom strips (x in [r, min(w, innerWidth - r)])
  const midStart = r;
  const midEnd = Math.min(w, innerWidthPx - r);
  if (midEnd > midStart) {
    area += 2 * r * (midEnd - midStart);
  }

  // Right top & bottom rounded corner caps (x in [innerWidth - r, w])
  if (w > innerWidthPx - r) {
    const rightRemain = innerWidthPx - w;
    const fullQuarter = (Math.PI * r * r) / 4;
    area += 2 * (fullQuarter - circleCapArea(r, rightRemain));
  }

  return area;
}

export function calculateRoundedBatteryFillWidthPx(
  innerWidthPx: number,
  innerHeightPx: number,
  cornerRadiusPx: number,
  percent: number
): number {
  const clampedPercent = Math.max(0, Math.min(100, percent));
  if (clampedPercent === 0) return 0;
  if (clampedPercent === 100) return innerWidthPx;

  const totalArea = calculateRoundedBatteryLeftArea(
    innerWidthPx,
    innerHeightPx,
    cornerRadiusPx,
    innerWidthPx
  );
  const targetArea = totalArea * (clampedPercent / 100);

  let low = 0;
  let high = innerWidthPx;
  for (let i = 0; i < 32; i += 1) {
    const mid = (low + high) / 2;
    const area = calculateRoundedBatteryLeftArea(
      innerWidthPx,
      innerHeightPx,
      cornerRadiusPx,
      mid
    );
    if (area < targetArea) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Number(((low + high) / 2).toFixed(3));
}

export function formatPhotonBalance(credits: number): string {
  return `${credits} photon ${credits === 1 ? 'credit' : 'credits'}`;
}
