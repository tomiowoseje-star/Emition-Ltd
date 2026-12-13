import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POWERHOUSE_FLICKER_DURATION_MS,
  POWERHOUSE_FLICKER_INTERVAL_MS,
  evaluatePowerhouseFlicker,
} from './powerhouseFlicker';

test('evaluatePowerhouseFlicker stays Powerhouse before 30 seconds and flickers into Mitochondria at 30s intervals', () => {
  assert.equal(POWERHOUSE_FLICKER_INTERVAL_MS, 30_000);
  assert.deepEqual(evaluatePowerhouseFlicker(0), {
    label: 'Powerhouse',
    isMitochondria: false,
    opacity: 1,
  });
  assert.deepEqual(evaluatePowerhouseFlicker(29_999), {
    label: 'Powerhouse',
    isMitochondria: false,
    opacity: 1,
  });

  // Steady Mitochondria window at 31s (1,000ms into the 30s flicker event)
  const at31s = evaluatePowerhouseFlicker(31_000);
  assert.equal(at31s.label, 'Mitochondria');
  assert.equal(at31s.isMitochondria, true);
  assert.equal(at31s.opacity, 1);

  // Returns to Powerhouse after flicker duration
  const afterWindow = evaluatePowerhouseFlicker(
    30_000 + POWERHOUSE_FLICKER_DURATION_MS + 10,
  );
  assert.equal(afterWindow.label, 'Powerhouse');
  assert.equal(afterWindow.isMitochondria, false);

  // Repeats cleanly at 60s
  const at61s = evaluatePowerhouseFlicker(61_000);
  assert.equal(at61s.label, 'Mitochondria');
  assert.equal(at61s.isMitochondria, true);
});
