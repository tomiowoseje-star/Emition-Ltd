export interface ElectronOrbit {
  /** Ellipse semi-major radius in px */
  radiusX: number;
  /** Ellipse semi-minor radius in px */
  radiusY: number;
  /** Orbit tilt angle in radians */
  tilt: number;
  /** Current orbital phase in radians */
  angle: number;
  /** Angular speed in radians per second (slow & serene) */
  angularSpeed: number;
}

export interface AtomNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeed: number;
  nucleusRadius: number;
  glowRadius: number;
  depth: number; // 0.55 (far) .. 1.0 (near)
  precessionSpeed: number;
  orbits: ElectronOrbit[];
}

export interface WhiteLightPuff {
  angle: number;
  maxDistance: number;
  baseRadius: number;
  peakRadius: number;
  aspectX: number;
  aspectY: number;
  rotation: number;
  delay: number;
  density: number;
}

export interface NeutronBuildup {
  x: number;
  y: number;
  pair: [number, number];
  ageSeconds: number;
  durationSeconds: number;
  lightRadiusPx: number;
}

export interface NeutronExplosion {
  id: number;
  x: number;
  y: number;
  ageSeconds: number;
  durationSeconds: number;
  /** ~5 cm in CSS pixels (5 * 37.795px ≈ 189px) */
  lightRadiusPx: number;
  cloudPuffs: WhiteLightPuff[];
}

export interface DeterioratingSpeck {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** ~10x smaller than the exploded atoms */
  initialRadiusPx: number;
  radiusPx: number;
  ageSeconds: number;
  lifetimeSeconds: number;
  opacity: number;
  drag: number;
  shimmerPhase: number;
}

export interface AtomSimulationState {
  elapsedSeconds: number;
  nextFusionAtSeconds: number;
  rendezvousPair: [number, number] | null;
  fusionBuildup: NeutronBuildup | null;
  explosionCount: number;
  explosions: NeutronExplosion[];
  specks: DeterioratingSpeck[];
}

/** Exact 2-minute interval between atom collisions */
export const ATOM_FUSION_INTERVAL_SECONDS = 120;

/** 3-second pulsating high-luminance build-up right before detonation */
export const NEUTRON_BUILDUP_DURATION_SECONDS = 3.0;

/** Lead-in window during which two selected atoms smoothly converge before build-up */
export const ATOM_APPROACH_LEAD_SECONDS = 7.5;

/** Minimum center-to-center distance keeping non-fusing atoms apart */
export const ATOM_MIN_SEPARATION_PX = 128;

/** 5 cm at standard 96 DPI CSS pixels (5 * 96 / 2.54 ≈ 189 px) */
export const NEUTRON_LIGHT_RADIUS_PX = 189;

export const NEUTRON_EXPLOSION_DURATION_SECONDS = 3.1;

/** Gentle downward gravitational acceleration (px/s²) pulling deteriorating white specks downward */
export const SPECK_GRAVITY_PX_S2 = 16;

export const ATOM_PALETTE = {
  nucleusCore: '#FFFCE0',
  nucleusYellow: '#FFEB33',
  nucleusGlowInner: 'rgba(255, 235, 51, 0.44)',
  nucleusGlowMid: 'rgba(255, 235, 51, 0.17)',
  nucleusGlowOuter: 'rgba(255, 235, 51, 0)',
  orbitStroke: 'rgba(103, 156, 224, 0.28)',
  electronDenimCore: '#6DA8FA',
  electronDenimMid: '#265BB8',
  electronDenimDeep: '#18428C',
  electronGlow: 'rgba(42, 102, 206, 0.64)',
  electronTrail: 'rgba(78, 138, 234, 0.42)',
  neutronWhite: '#FFFFFF',
} as const;

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Evaluates the accelerating, smoothly pulsating luminous emission during the
 * 3-second pre-explosion energy build-up (high light emission, no sharp sparks).
 */
export function computePreExplosionPulse(progress: number): {
  intensity: number;
  radiusScale: number;
  tremorPx: number;
} {
  const p = Math.min(1, Math.max(0, progress));
  // 5.5 accelerating harmonic pulsations across the 3-second build-up
  const phase = (2.0 * p + 3.5 * p * p) * Math.PI * 2;
  const pulseWave = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
  const sharpPulse = Math.pow(pulseWave, 1.35);
  const ramp = 0.25 + 0.75 * Math.pow(p, 1.15);
  // Deep trough-to-peak contrast so the pre-explosion energy visibly pulsates
  const intensity = Math.min(
    1,
    ramp * (0.34 + 0.66 * sharpPulse) + Math.pow(p, 4.5) * 0.24,
  );
  const radiusScale =
    0.2 + 0.36 * Math.pow(p, 1.1) + 0.24 * sharpPulse * (0.45 + 0.55 * p);
  const tremorPx = 1.2 + 3.4 * p * sharpPulse;
  return { intensity, radiusScale, tremorPx };
}

export function createAtomSimulationState(
  initialElapsedSeconds = 0,
): AtomSimulationState {
  return {
    elapsedSeconds: initialElapsedSeconds,
    nextFusionAtSeconds: ATOM_FUSION_INTERVAL_SECONDS,
    rendezvousPair: null,
    fusionBuildup: null,
    explosionCount: 0,
    explosions: [],
    specks: [],
  };
}

/**
 * Generates ultra-fine deteriorating pure-white dust specks (reduced 90% in size)
 * that slowly dim out and fall downward under gentle gravity after detonation.
 */
function createDeterioratingSpecks(
  explosionId: number,
  atomA: AtomNode,
  atomB: AtomNode,
  cx: number,
  cy: number,
): DeterioratingSpeck[] {
  const rand = seededRandom(explosionId * 13001 + 31337);
  const speckCount = 44;
  const specks: DeterioratingSpeck[] = [];

  const radiusA = atomA.orbits[0]?.radiusX ?? atomA.nucleusRadius * 6;
  const radiusB = atomB.orbits[0]?.radiusX ?? atomB.nucleusRadius * 6;
  const avgAtomRadius = (radiusA + radiusB) * 0.5;
  // 90% smaller than the prior 1/10th-atom specks -> microscopic white pinpoints (0.18..0.44px radius)
  const microScale = Math.max(0.18, Math.min(0.44, (avgAtomRadius / 100) * 0.72));

  for (let i = 0; i < speckCount; i++) {
    const source = i % 2 === 0 ? atomA : atomB;
    const angle = (i / speckCount) * Math.PI * 2 + (rand() - 0.5) * 0.6;
    const originJitter = rand() * 16;
    const speed = 5 + rand() * 20;
    const initialRadiusPx = Math.max(
      0.22,
      Math.min(0.48, microScale * (0.75 + rand() * 0.65)),
    );

    specks.push({
      id: explosionId * 100 + i,
      x: cx * 0.65 + source.x * 0.35 + Math.cos(angle) * originJitter,
      y: cy * 0.65 + source.y * 0.35 + Math.sin(angle) * originJitter,
      vx: Math.cos(angle) * speed,
      // Slight initial lift before gravity curves the specks gracefully downward
      vy: Math.sin(angle) * speed - (3 + rand() * 6),
      initialRadiusPx,
      radiusPx: initialRadiusPx,
      ageSeconds: 0,
      lifetimeSeconds: 6.8 + rand() * 2.8,
      opacity: 0.92 + rand() * 0.08,
      drag: 0.85 + rand() * 0.55,
      shimmerPhase: rand() * Math.PI * 2,
    });
  }

  return specks;
}

function createNeutronExplosion(
  id: number,
  x: number,
  y: number,
): NeutronExplosion {
  const rand = seededRandom(id * 7919 + 104729);
  const cloudPuffs: WhiteLightPuff[] = [];

  // 5 asymmetric cumulus lobes create an organic billowing cloud silhouette (never a circle)
  const lobeCount = 5;
  const baseLobeRotation = rand() * Math.PI * 2;
  const lobeAngles: number[] = [];
  const lobeReaches: number[] = [];
  for (let l = 0; l < lobeCount; l++) {
    lobeAngles.push(
      baseLobeRotation + (l / lobeCount) * Math.PI * 2 + (rand() - 0.5) * 0.55,
    );
    // Deliberately uneven reach per lobe so the cloud billows asymmetrically around ~5cm
    lobeReaches.push(0.58 + rand() * 0.44);
  }

  // 6 soft inner cloud heart billows (offset slightly off-center for organic volume)
  for (let i = 0; i < 6; i++) {
    const lobeIdx = i % lobeCount;
    const angle = lobeAngles[lobeIdx] + (rand() - 0.5) * 0.6;
    cloudPuffs.push({
      angle,
      maxDistance: NEUTRON_LIGHT_RADIUS_PX * (0.08 + rand() * 0.22),
      baseRadius: 34 + rand() * 18,
      peakRadius: 68 + rand() * 28,
      aspectX: 0.92 + rand() * 0.42,
      aspectY: 0.74 + rand() * 0.3,
      rotation: angle + (rand() - 0.5) * 0.8,
      delay: rand() * 0.04,
      density: 0.44 + rand() * 0.16,
    });
  }

  // 12 billowing mid-cloud cumulus clusters extending along the 5 asymmetric lobes
  for (let i = 0; i < 12; i++) {
    const lobeIdx = i % lobeCount;
    const spread = (rand() - 0.5) * 0.58;
    const angle = lobeAngles[lobeIdx] + spread;
    const reach = lobeReaches[lobeIdx];
    cloudPuffs.push({
      angle,
      maxDistance: NEUTRON_LIGHT_RADIUS_PX * reach * (0.34 + rand() * 0.42),
      baseRadius: 24 + rand() * 18,
      peakRadius: 56 + rand() * 34,
      aspectX: 0.95 + rand() * 0.5,
      aspectY: 0.68 + rand() * 0.32,
      rotation: angle + (rand() - 0.5) * 0.9,
      delay: 0.02 + rand() * 0.1,
      density: 0.28 + rand() * 0.18,
    });
  }

  // 8 ethereal outer white-light mist wisps softly illuminating the ~5cm perimeter
  for (let i = 0; i < 8; i++) {
    const lobeIdx = i % lobeCount;
    const angle = lobeAngles[lobeIdx] + (rand() - 0.5) * 0.72;
    const reach = lobeReaches[lobeIdx];
    cloudPuffs.push({
      angle,
      maxDistance: NEUTRON_LIGHT_RADIUS_PX * reach * (0.64 + rand() * 0.34),
      baseRadius: 32 + rand() * 22,
      peakRadius: 72 + rand() * 36,
      aspectX: 1.05 + rand() * 0.55,
      aspectY: 0.64 + rand() * 0.3,
      rotation: angle + (rand() - 0.5) * 0.65,
      delay: 0.05 + rand() * 0.14,
      density: 0.16 + rand() * 0.12,
    });
  }

  return {
    id,
    x,
    y,
    ageSeconds: 0,
    durationSeconds: NEUTRON_EXPLOSION_DURATION_SECONDS,
    lightRadiusPx: NEUTRON_LIGHT_RADIUS_PX,
    cloudPuffs,
  };
}

function selectRendezvousPair(
  atoms: readonly AtomNode[],
  width: number,
  height: number,
): [number, number] | null {
  if (atoms.length < 2) return null;

  const padX = Math.min(180, width * 0.16);
  const padY = Math.min(140, height * 0.16);

  let bestPair: [number, number] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i];
    for (let j = i + 1; j < atoms.length; j++) {
      const b = atoms[j];
      const midX = (a.x + b.x) * 0.5;
      const midY = (a.y + b.y) * 0.5;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);

      const inBoundsPenalty =
        midX >= padX &&
        midX <= width - padX &&
        midY >= padY &&
        midY <= height - padY
          ? 0
          : 1200;

      // Prefer a pair comfortably visible on screen and not overly far apart
      const score = dist + inBoundsPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestPair = [a.id, b.id];
      }
    }
  }

  return bestPair;
}

/**
 * Creates a balanced field of slow-moving atoms distributed across the viewport
 * so the dark background is warmly and evenly illuminated without clutter.
 */
export function createAtomField(
  width: number,
  height: number,
  count = 13,
  seed = 2040,
): AtomNode[] {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const rand = seededRandom(seed);
  const atoms: AtomNode[] = [];

  // Stratified grid-jitter placement ensures even illumination across the screen
  const cols = Math.max(2, Math.round(Math.sqrt((count * safeW) / safeH)));
  const rows = Math.max(2, Math.ceil(count / cols));

  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellW = safeW / cols;
    const cellH = safeH / rows;

    const x = (col + 0.18 + rand() * 0.64) * cellW;
    const y = (row + 0.18 + rand() * 0.64) * cellH;

    const depth = 0.58 + rand() * 0.42;
    // Slow, graceful drift velocity: 4..13 px/s
    const speed = (4.5 + rand() * 8.0) * depth;
    const heading = rand() * Math.PI * 2;

    const baseOrbit = (30 + rand() * 34) * depth;
    const orbitCount = i % 3 === 0 ? 3 : 2;
    const baseTilt = rand() * Math.PI;
    const orbits: ElectronOrbit[] = [];

    for (let o = 0; o < orbitCount; o++) {
      const tilt = baseTilt + (o * Math.PI) / orbitCount;
      const radiusX = baseOrbit * (0.92 + o * 0.11);
      const radiusY = radiusX * (0.34 + rand() * 0.14);
      const direction = o % 2 === 0 ? 1 : -1;
      // Calm orbital speed: 0.28..0.62 rad/s
      const angularSpeed =
        direction * (0.28 + rand() * 0.34) * (0.85 + depth * 0.25);

      orbits.push({
        radiusX,
        radiusY,
        tilt,
        angle: rand() * Math.PI * 2,
        angularSpeed,
      });
    }

    atoms.push({
      id: i,
      x,
      y,
      vx: Math.cos(heading) * speed,
      vy: Math.sin(heading) * speed,
      baseSpeed: speed,
      nucleusRadius: (4.2 + rand() * 2.8) * depth,
      glowRadius: (115 + rand() * 95) * depth,
      depth,
      precessionSpeed: (rand() > 0.5 ? 1 : -1) * (0.025 + rand() * 0.035),
      orbits,
    });
  }

  return atoms;
}

/**
 * Advances all atoms, enforces pairwise separation so atoms only come together
 * once every 2 minutes, steers the chosen rendezvous pair to collide right on
 * schedule, and updates any active white-light neutron explosions.
 */
export function stepAtomField(
  atoms: AtomNode[],
  deltaSeconds: number,
  width: number,
  height: number,
  simState?: AtomSimulationState,
): void {
  const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
  const margin = 120;

  let activePair: [number, number] | null = null;

  if (simState) {
    simState.elapsedSeconds += dt;

    // Advance & expire active neutron explosions
    for (let e = simState.explosions.length - 1; e >= 0; e--) {
      simState.explosions[e].ageSeconds += dt;
      if (
        simState.explosions[e].ageSeconds >=
        simState.explosions[e].durationSeconds
      ) {
        simState.explosions.splice(e, 1);
      }
    }

    // Advance & slowly dim ultra-fine white specks while gentle gravity pulls them downward
    for (let s = simState.specks.length - 1; s >= 0; s--) {
      const speck = simState.specks[s];
      speck.ageSeconds += dt;
      if (speck.ageSeconds >= speck.lifetimeSeconds) {
        simState.specks.splice(s, 1);
        continue;
      }

      const progress = speck.ageSeconds / speck.lifetimeSeconds;
      const horizontalDamp = Math.max(0, 1 - speck.drag * dt);
      const verticalDamp = Math.max(0, 1 - speck.drag * 0.42 * dt);
      speck.vx *= horizontalDamp;
      speck.vy = speck.vy * verticalDamp + SPECK_GRAVITY_PX_S2 * dt;
      speck.x += speck.vx * dt;
      speck.y += speck.vy * dt;

      // Gently shrink and slowly dim out as the micro-specks fall
      speck.radiusPx = Math.max(
        0.12,
        speck.initialRadiusPx * (1 - progress * 0.5),
      );
      const shimmer =
        0.9 + 0.1 * Math.sin(speck.ageSeconds * 5.2 + speck.shimmerPhase);
      speck.opacity = Math.max(0, Math.pow(1 - progress, 1.35) * shimmer);
    }

    if (simState.fusionBuildup) {
      const buildup = simState.fusionBuildup;
      activePair = buildup.pair;
      buildup.ageSeconds += dt;

      const idxA = atoms.findIndex((a) => a.id === buildup.pair[0]);
      const idxB = atoms.findIndex((a) => a.id === buildup.pair[1]);
      const atomA = idxA >= 0 ? atoms[idxA] : undefined;
      const atomB = idxB >= 0 ? atoms[idxB] : undefined;

      if (atomA && atomB) {
        if (buildup.ageSeconds >= buildup.durationSeconds) {
          // 3-second pulsating build-up complete — detonate white-light cloud,
          // permanently annihilate both colliding atoms, and leave deteriorating white specks!
          const cx = buildup.x;
          const cy = buildup.y;
          simState.explosionCount += 1;
          simState.explosions.push(
            createNeutronExplosion(simState.explosionCount, cx, cy),
          );
          simState.specks.push(
            ...createDeterioratingSpecks(
              simState.explosionCount,
              atomA,
              atomB,
              cx,
              cy,
            ),
          );

          // Remove the two exploded atoms permanently (higher index first to preserve indices)
          const firstRemove = Math.max(idxA, idxB);
          const secondRemove = Math.min(idxA, idxB);
          atoms.splice(firstRemove, 1);
          if (secondRemove !== firstRemove) {
            atoms.splice(secondRemove, 1);
          }

          simState.fusionBuildup = null;
          simState.rendezvousPair = null;
          simState.nextFusionAtSeconds =
            simState.elapsedSeconds + ATOM_FUSION_INTERVAL_SECONDS;
          activePair = null;
        } else {
          // Hold the two fusing nuclei tightly locked with subtle pulsating energy tremor
          const progress = buildup.ageSeconds / buildup.durationSeconds;
          const { tremorPx } = computePreExplosionPulse(progress);
          const wobbleAngle = buildup.ageSeconds * 11.5;
          const halfGap = Math.max(2, (1 - progress) * 9) + tremorPx * 0.45;
          atomA.x = buildup.x - Math.cos(wobbleAngle) * halfGap;
          atomA.y = buildup.y - Math.sin(wobbleAngle) * halfGap;
          atomB.x = buildup.x + Math.cos(wobbleAngle) * halfGap;
          atomB.y = buildup.y + Math.sin(wobbleAngle) * halfGap;
          atomA.vx = 0;
          atomA.vy = 0;
          atomB.vx = 0;
          atomB.vy = 0;
        }
      } else {
        simState.fusionBuildup = null;
        simState.rendezvousPair = null;
        activePair = null;
      }
    } else {
      const timeUntilFusion =
        simState.nextFusionAtSeconds - simState.elapsedSeconds;
      const timeUntilBuildup = timeUntilFusion - NEUTRON_BUILDUP_DURATION_SECONDS;

      if (timeUntilFusion <= ATOM_APPROACH_LEAD_SECONDS && atoms.length >= 2) {
        if (!simState.rendezvousPair) {
          simState.rendezvousPair = selectRendezvousPair(atoms, width, height);
        }
        activePair = simState.rendezvousPair;
      }

      // Steer the active rendezvous pair smoothly together to enter the 3s buildup on schedule
      if (activePair) {
        const atomA = atoms.find((a) => a.id === activePair![0]);
        const atomB = atoms.find((a) => a.id === activePair![1]);

        if (atomA && atomB) {
          const dx = atomB.x - atomA.x;
          const dy = atomB.y - atomA.y;
          const dist = Math.hypot(dx, dy);

          if (dist <= 22 || timeUntilBuildup <= 0) {
            const cx = (atomA.x + atomB.x) * 0.5;
            const cy = (atomA.y + atomB.y) * 0.5;
            simState.fusionBuildup = {
              x: cx,
              y: cy,
              pair: [atomA.id, atomB.id],
              ageSeconds: 0,
              durationSeconds: NEUTRON_BUILDUP_DURATION_SECONDS,
              lightRadiusPx: NEUTRON_LIGHT_RADIUS_PX,
            };
            atomA.vx = 0;
            atomA.vy = 0;
            atomB.vx = 0;
            atomB.vy = 0;
          } else {
            const remaining = Math.max(0.12, timeUntilBuildup);
            const ux = dx / dist;
            const uy = dy / dist;
            const desiredSpeed = Math.min(260, Math.max(18, (dist * 0.5) / remaining));
            const blend = Math.min(1, dt * 4.5);

            atomA.vx += (ux * desiredSpeed - atomA.vx) * blend;
            atomA.vy += (uy * desiredSpeed - atomA.vy) * blend;
            atomB.vx += (-ux * desiredSpeed - atomB.vx) * blend;
            atomB.vy += (-uy * desiredSpeed - atomB.vy) * blend;
          }
        } else {
          simState.rendezvousPair = null;
          activePair = null;
        }
      }
    }
  }

  // Soft pairwise repulsion prevents accidental collisions outside the 2-minute rendezvous
  if (simState && atoms.length >= 2) {
    for (let i = 0; i < atoms.length; i++) {
      for (let j = i + 1; j < atoms.length; j++) {
        const a = atoms[i];
        const b = atoms[j];
        if (
          activePair &&
          ((a.id === activePair[0] && b.id === activePair[1]) ||
            (a.id === activePair[1] && b.id === activePair[0]))
        ) {
          continue;
        }

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.001 && dist < ATOM_MIN_SEPARATION_PX) {
          const overlap = (ATOM_MIN_SEPARATION_PX - dist) / ATOM_MIN_SEPARATION_PX;
          const ux = dx / dist;
          const uy = dy / dist;
          const pushForce = overlap * 36 * dt;

          a.vx -= ux * pushForce;
          a.vy -= uy * pushForce;
          b.vx += ux * pushForce;
          b.vy += uy * pushForce;

          // Position nudge keeps nuclei strictly separated
          const minHardGap = ATOM_MIN_SEPARATION_PX * 0.55;
          if (dist < minHardGap) {
            const sep = (minHardGap - dist) * 0.5;
            a.x -= ux * sep;
            a.y -= uy * sep;
            b.x += ux * sep;
            b.y += uy * sep;
          }
        }
      }
    }
  }

  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i];

    // Gently relax recoil/repulsion speed back toward serene baseSpeed
    if (
      simState &&
      (!activePair || (atom.id !== activePair[0] && atom.id !== activePair[1]))
    ) {
      const currentSpeed = Math.hypot(atom.vx, atom.vy);
      if (currentSpeed > atom.baseSpeed * 1.15 && currentSpeed > 0.001) {
        const damped =
          currentSpeed + (atom.baseSpeed - currentSpeed) * Math.min(1, dt * 1.4);
        const ratio = damped / currentSpeed;
        atom.vx *= ratio;
        atom.vy *= ratio;
      }
    }

    atom.x += atom.vx * dt;
    atom.y += atom.vy * dt;

    if (atom.x < -margin) atom.x = width + margin;
    else if (atom.x > width + margin) atom.x = -margin;

    if (atom.y < -margin) atom.y = height + margin;
    else if (atom.y > height + margin) atom.y = -margin;

    for (let j = 0; j < atom.orbits.length; j++) {
      const orbit = atom.orbits[j];
      orbit.angle += orbit.angularSpeed * dt;
      orbit.tilt += atom.precessionSpeed * dt;
    }
  }
}

/**
 * Computes the 2D canvas position of an electron along its tilted elliptical orbit.
 */
export function computeElectronPosition(
  cx: number,
  cy: number,
  orbit: ElectronOrbit,
  angleOffset = 0,
): { x: number; y: number } {
  const theta = orbit.angle + angleOffset;
  const localX = Math.cos(theta) * orbit.radiusX;
  const localY = Math.sin(theta) * orbit.radiusY;
  const cosT = Math.cos(orbit.tilt);
  const sinT = Math.sin(orbit.tilt);

  return {
    x: cx + localX * cosT - localY * sinT,
    y: cy + localX * sinT + localY * cosT,
  };
}
