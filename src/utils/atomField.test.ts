import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ATOM_FUSION_INTERVAL_SECONDS,
  ATOM_MIN_SEPARATION_PX,
  ATOM_PALETTE,
  NEUTRON_BUILDUP_DURATION_SECONDS,
  NEUTRON_LIGHT_RADIUS_PX,
  computeElectronPosition,
  computePreExplosionPulse,
  createAtomField,
  createAtomSimulationState,
  stepAtomField,
} from './atomField';

test('createAtomField creates slow-moving atoms with yellow nuclei and denim blue electrons', () => {
  const atoms = createAtomField(1440, 900, 12, 2040);
  assert.equal(atoms.length, 12);
  assert.equal(ATOM_PALETTE.nucleusYellow, '#FFEB33');
  assert.equal(ATOM_PALETTE.electronDenimMid, '#265BB8');

  for (const atom of atoms) {
    const speed = Math.hypot(atom.vx, atom.vy);
    assert.ok(speed > 1 && speed < 20, `Expected slow drift speed, got ${speed}`);
    assert.ok(atom.orbits.length >= 2 && atom.orbits.length <= 3);
    assert.ok(atom.glowRadius >= 60);
  }
});

test('stepAtomField drifts atoms smoothly, advances electron angles, and wraps around viewport edges', () => {
  const atoms = createAtomField(1000, 600, 4, 42);
  const initialAngle = atoms[0].orbits[0].angle;
  atoms[0].x = 1118;
  atoms[0].vx = 100;

  stepAtomField(atoms, 0.05, 1000, 600);

  assert.ok(atoms[0].x < 0, 'Atom should wrap to left margin after crossing right margin');
  assert.notEqual(atoms[0].orbits[0].angle, initialAngle);
});

test('computeElectronPosition places electron accurately on tilted ellipse perimeter', () => {
  const orbit = {
    radiusX: 50,
    radiusY: 20,
    tilt: 0,
    angle: 0,
    angularSpeed: 0.4,
  };

  const p0 = computeElectronPosition(200, 100, orbit);
  assert.equal(Math.round(p0.x), 250);
  assert.equal(Math.round(p0.y), 100);

  const pQuarter = computeElectronPosition(200, 100, orbit, Math.PI / 2);
  assert.equal(Math.round(pQuarter.x), 200);
  assert.equal(Math.round(pQuarter.y), 120);
});

test('computePreExplosionPulse ramps and pulsates smoothly across the 3-second buildup', () => {
  assert.equal(NEUTRON_BUILDUP_DURATION_SECONDS, 3.0);
  const early = computePreExplosionPulse(0.05);
  const late = computePreExplosionPulse(0.95);
  assert.ok(early.intensity > 0 && early.intensity < late.intensity);
  assert.ok(late.intensity <= 1);
  assert.ok(late.radiusScale > early.radiusScale);
});

test('atoms stay separated before 2 minutes, run a 3s pulsating buildup, then release a white-light cloud explosion', () => {
  assert.equal(ATOM_FUSION_INTERVAL_SECONDS, 120);
  assert.equal(NEUTRON_LIGHT_RADIUS_PX, 189);

  const atoms = createAtomField(1440, 900, 10, 2040);
  const sim = createAtomSimulationState(0);

  // Force two atoms close early on — repulsion should keep them separated without exploding
  atoms[0].x = 500;
  atoms[0].y = 400;
  atoms[1].x = 530;
  atoms[1].y = 400;

  for (let step = 0; step < 30; step++) {
    stepAtomField(atoms, 0.05, 1440, 900, sim);
  }
  assert.equal(sim.explosionCount, 0);
  assert.equal(sim.fusionBuildup, null);
  assert.ok(
    Math.hypot(atoms[1].x - atoms[0].x, atoms[1].y - atoms[0].y) >=
      ATOM_MIN_SEPARATION_PX * 0.5,
    'Non-fusing atoms should remain separated outside the 2-minute rendezvous',
  );

  // Advance into the approach window and step until the 3-second buildup starts
  sim.elapsedSeconds = 113.0;
  const initialAtomCount = atoms.length;
  let sawBuildup = false;
  let buildupTicks = 0;
  let observedBuildupDuration = 0;
  let collidingPair: [number, number] | null = null;

  for (let step = 0; step < 260; step++) {
    stepAtomField(atoms, 0.05, 1440, 900, sim);
    const activeBuildup = sim.fusionBuildup as {
      durationSeconds: number;
      pair: [number, number];
    } | null;
    if (activeBuildup) {
      sawBuildup = true;
      buildupTicks += 1;
      observedBuildupDuration = activeBuildup.durationSeconds;
      collidingPair = activeBuildup.pair;
    }
    if (sim.explosions.length > 0) {
      break;
    }
  }

  assert.equal(sawBuildup, true, 'Should enter a 3-second pre-explosion buildup before detonation');
  assert.equal(observedBuildupDuration, 3.0);
  assert.ok(
    buildupTicks >= 58 && buildupTicks <= 62,
    `Buildup should last ~3 seconds (60 ticks at 50ms), got ${buildupTicks}`,
  );
  assert.equal(sim.fusionBuildup, null, 'Buildup should clear once detonation fires');
  assert.equal(sim.explosionCount, 1, 'A pair of atoms should detonate once at 2 minutes');
  assert.equal(sim.explosions.length, 1);
  assert.equal(sim.explosions[0].lightRadiusPx, 189);
  assert.ok(
    sim.explosions[0].cloudPuffs.length >= 14,
    'Explosion should consist of overlapping volumetric white-light cloud puffs',
  );

  // Exploded atoms must no longer exist in the atom array
  assert.equal(
    atoms.length,
    initialAtomCount - 2,
    'The two exploded atoms must be permanently removed after detonation',
  );
  assert.ok(collidingPair !== null);
  assert.equal(
    atoms.some((a) => a.id === collidingPair![0] || a.id === collidingPair![1]),
    false,
    'Neither exploded atom ID should remain in the atom field',
  );

  // Deteriorating white specks (reduced 90% in size) must spawn, fall under gravity, and slowly dim out
  assert.ok(
    sim.specks.length >= 30,
    `Expected ultra-fine deteriorating white specks to spawn, got ${sim.specks.length}`,
  );
  for (const speck of sim.specks) {
    assert.ok(
      speck.initialRadiusPx >= 0.14 && speck.initialRadiusPx <= 0.5,
      `Micro-speck radius should be 90% smaller (0.14..0.5px), got ${speck.initialRadiusPx}`,
    );
  }

  const initialSpeckRadius = sim.specks[0].radiusPx;
  const initialSpeckOpacity = sim.specks[0].opacity;
  const initialAvgY =
    sim.specks.reduce((sum, s) => sum + s.y, 0) / sim.specks.length;

  // Step 3 seconds forward — specks should fall downward under gravity, shrink, and slowly dim
  for (let step = 0; step < 60; step++) {
    stepAtomField(atoms, 0.05, 1440, 900, sim);
  }
  assert.ok(sim.specks.length > 0, 'Specks should still be slowly dimming after 3 seconds');
  const midAvgY =
    sim.specks.reduce((sum, s) => sum + s.y, 0) / sim.specks.length;
  assert.ok(
    midAvgY > initialAvgY + 25,
    `Expected specks to fall downward under gravity (avgY ${initialAvgY.toFixed(1)} -> ${midAvgY.toFixed(1)})`,
  );
  assert.ok(
    sim.specks[0].radiusPx < initialSpeckRadius,
    'Deteriorating specks should shrink over time',
  );
  assert.ok(
    sim.specks[0].opacity < initialSpeckOpacity,
    'Deteriorating specks should slowly dim out over time',
  );

  // Step 8 more seconds — all specks should finish dimming out while atom count remains reduced
  for (let step = 0; step < 160; step++) {
    stepAtomField(atoms, 0.05, 1440, 900, sim);
  }
  assert.equal(sim.specks.length, 0, 'All specks should eventually dim out completely');
  assert.equal(
    atoms.length,
    initialAtomCount - 2,
    'Exploded atoms must never reappear after specks deteriorate',
  );
  assert.ok(
    sim.nextFusionAtSeconds >= sim.elapsedSeconds + 108,
    'Next fusion should remain scheduled 2 minutes after the collision',
  );
});
