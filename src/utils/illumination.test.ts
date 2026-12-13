import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ILLUMINATION_COST,
  LIGHT_RADIUS_CM,
  PHOTON_GRANT_AMOUNT,
  calculateRoundedBatteryFillWidthPx,
  calculateRoundedBatteryLeftArea,
  canIlluminate,
  claimPhotonCredits,
  completeCutscene,
  createInitialWalletState,
  didBatteryChargeIncrease,
  formatPhotonBalance,
  getBatteryPercent,
  isWalletOpen,
  resetDarkness,
  triggerIllumination,
} from './illumination';

test('initial wallet starts dark with 0 photon credits and closed state', () => {
  const state = createInitialWalletState();
  assert.equal(state.credits, 0);
  assert.equal(state.hasClaimedGrant, false);
  assert.equal(state.phase, 'dark');
  assert.equal(canIlluminate(state), false);
  assert.equal(isWalletOpen(state), false);
  assert.equal(getBatteryPercent(state), 0);
  assert.equal(LIGHT_RADIUS_CM, 5);
});

test('claiming grant adds 100 photon credits once, opens wallet, and unlocks illumination', () => {
  const initial = createInitialWalletState();
  const claimed = claimPhotonCredits(initial);

  assert.equal(claimed.credits, PHOTON_GRANT_AMOUNT);
  assert.equal(claimed.hasClaimedGrant, true);
  assert.equal(isWalletOpen(claimed), true);
  assert.equal(getBatteryPercent(claimed), 1);
  assert.equal(canIlluminate(claimed), true);

  // Idempotent on duplicate claim while dark
  const secondClaim = claimPhotonCredits(claimed);
  assert.equal(secondClaim.credits, PHOTON_GRANT_AMOUNT);
});

test('triggerIllumination deducts 100 photon credits, closes wallet, and starts cutscene', () => {
  const claimed = claimPhotonCredits(createInitialWalletState());
  const inCutscene = triggerIllumination(claimed);

  assert.equal(inCutscene.credits, claimed.credits - ILLUMINATION_COST);
  assert.equal(isWalletOpen(inCutscene), false);
  assert.equal(inCutscene.phase, 'cutscene');
  assert.equal(canIlluminate(inCutscene), false);

  const illuminated = completeCutscene(inCutscene);
  assert.equal(illuminated.phase, 'illuminated');
  assert.equal(isWalletOpen(illuminated), false);
  assert.equal(getBatteryPercent(illuminated), 1);
});

test('triggerIllumination does nothing without enough photon credits', () => {
  const initial = createInitialWalletState();
  const result = triggerIllumination(initial);
  assert.deepEqual(result, initial);
});

test('resetDarkness restores initial dark state and 0 photon credits', () => {
  const reset = resetDarkness();
  assert.deepEqual(reset, createInitialWalletState());
  assert.equal(getBatteryPercent(reset), 0);
});

test('formatPhotonBalance formats singular and plural units properly', () => {
  assert.equal(formatPhotonBalance(0), '0 photon credits');
  assert.equal(formatPhotonBalance(1), '1 photon credit');
  assert.equal(formatPhotonBalance(100), '100 photon credits');
});

test('didBatteryChargeIncrease triggers only when percentage rises', () => {
  assert.equal(didBatteryChargeIncrease(0, 1), true);
  assert.equal(didBatteryChargeIncrease(1, 2), true);
  assert.equal(didBatteryChargeIncrease(1, 1), false);
  assert.equal(didBatteryChargeIncrease(1, 0), false);
});

test('calculateRoundedBatteryFillWidthPx yields exactly 1% of rounded battery interior area', () => {
  const w = 52;
  const h = 24;
  const r = 5.5;
  const totalArea = calculateRoundedBatteryLeftArea(w, h, r, w);
  const fillWidth = calculateRoundedBatteryFillWidthPx(w, h, r, 1);
  const onePercentArea = calculateRoundedBatteryLeftArea(w, h, r, fillWidth);

  assert.equal(calculateRoundedBatteryFillWidthPx(w, h, r, 0), 0);
  assert.equal(calculateRoundedBatteryFillWidthPx(w, h, r, 100), w);
  assert.ok(Math.abs(calculateRoundedBatteryFillWidthPx(w, h, r, 50) - w / 2) < 0.01);
  assert.ok(
    Math.abs(onePercentArea / totalArea - 0.01) < 0.0005,
    `Expected exact 1% area ratio, got ${onePercentArea / totalArea}`
  );
});
