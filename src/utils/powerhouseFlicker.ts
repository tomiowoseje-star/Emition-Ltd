export const POWERHOUSE_FLICKER_INTERVAL_MS = 30_000;
export const POWERHOUSE_FLICKER_DURATION_MS = 2_400;

export interface PowerhouseFlickerState {
  label: 'Powerhouse' | 'Mitochondria';
  isMitochondria: boolean;
  opacity: number;
}

/**
 * Computes whether the navigation item shows "Powerhouse" or flickers into
 * "Mitochondria" once every 30 seconds (with brief electric-flicker transitions
 * on entry and exit).
 */
export function evaluatePowerhouseFlicker(
  elapsedMs: number,
  triggerOnStart = false,
): PowerhouseFlickerState {
  const safeElapsed = Math.max(0, elapsedMs);
  const shifted = triggerOnStart
    ? safeElapsed
    : safeElapsed - POWERHOUSE_FLICKER_INTERVAL_MS;

  if (shifted < 0) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 1 };
  }

  const cyclePos = shifted % POWERHOUSE_FLICKER_INTERVAL_MS;
  if (cyclePos >= POWERHOUSE_FLICKER_DURATION_MS) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 1 };
  }

  // Entry electric flicker (0..320ms)
  if (cyclePos < 80) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 0.35 };
  }
  if (cyclePos < 160) {
    return { label: 'Mitochondria', isMitochondria: true, opacity: 0.92 };
  }
  if (cyclePos < 230) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 0.5 };
  }
  if (cyclePos < 320) {
    return { label: 'Mitochondria', isMitochondria: true, opacity: 0.72 };
  }

  // Steady glowing Mitochondria phase (320..2080ms)
  if (cyclePos < 2080) {
    return { label: 'Mitochondria', isMitochondria: true, opacity: 1 };
  }

  // Exit electric flicker (2080..2400ms)
  if (cyclePos < 2160) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 0.48 };
  }
  if (cyclePos < 2240) {
    return { label: 'Mitochondria', isMitochondria: true, opacity: 0.85 };
  }
  if (cyclePos < 2320) {
    return { label: 'Powerhouse', isMitochondria: false, opacity: 0.65 };
  }
  return { label: 'Powerhouse', isMitochondria: false, opacity: 0.9 };
}
