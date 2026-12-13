export interface Point2D {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

export interface MinionActor {
  id: number;
  x: number;
  y: number;
  facingRad: number;
  revealAtMs: number;
}

export interface PedestrianActor {
  id: number;
  x: number;
  y: number;
  headingRad: number;
  stridePhase: number;
  speed: number;
  coatShade: number; // monochrome 0..255
}

export interface SparkWindow {
  id: number;
  startMs: number;
  endMs: number;
}

export type CutsceneStage =
  | 'walking'
  | 'matrix-spark'
  | 'meeting-minions'
  | 'electric-grid'
  | 'banana-brighten'
  | 'revealing';

export interface CutsceneFrameState {
  torchX: number;
  torchY: number;
  isWalking: boolean;
  lightRadiusNorm: number;
  ambientLift: number;
  torchBlueRatio: number; // 0 = white-warm fire, 1 = blue electric spark
  sparkIntensity: number; // 0 = default monochrome, >0 = blue matrix flicker
  activeSparkIndex: number | null; // 1 | 2 | null
  gridSpreadProgress: number; // 0 before centre arrival, 0..1 expanding electric grid
  yellowOverlayOpacity: number;
  sceneOpacity: number;
  stage: CutsceneStage;
}

export const CUTSCENE_TOTAL_MS = 3098;
export const CUTSCENE_CENTER_ARRIVAL_MS = 1602;
export const CUTSCENE_PEAK_YELLOW_START_MS = 2337;
export const CUTSCENE_REVEAL_START_MS = 2704;
export const CONSTANT_TORCH_RADIUS = 0.11;

// 2 distinct electric spark windows while walking to the centre (reduced another 30%)
export const SPARK_WINDOWS: readonly SparkWindow[] = [
  { id: 1, startMs: 504, endMs: 544 },
  { id: 2, startMs: 1071, endMs: 1112 },
];

// 8 monochrome minions gathered at St Peter's Square in the 500m altitude view
export const EIGHT_MINIONS: readonly MinionActor[] = [
  { id: 1, x: 0.442, y: 0.628, facingRad: 2.8, revealAtMs: 1077 },
  { id: 2, x: 0.452, y: 0.646, facingRad: 3.0, revealAtMs: 1129 },
  { id: 3, x: 0.458, y: 0.614, facingRad: 2.6, revealAtMs: 1182 },
  { id: 4, x: 0.466, y: 0.654, facingRad: 3.1, revealAtMs: 1234 },
  { id: 5, x: 0.474, y: 0.625, facingRad: 2.9, revealAtMs: 1287 },
  { id: 6, x: 0.481, y: 0.644, facingRad: 2.8, revealAtMs: 1339 },
  { id: 7, x: 0.472, y: 0.598, facingRad: 2.5, revealAtMs: 1392 },
  { id: 8, x: 0.489, y: 0.616, facingRad: 2.7, revealAtMs: 1444 },
];

// Central Library rotunda footprint at 500m altitude
const ROTUNDA_CENTER: Point2D = { x: 0.505, y: 0.5 };
const ROTUNDA_RADIUS = 0.048;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function isInsidePlazaWalkable(x: number, y: number): boolean {
  const dx = x - ROTUNDA_CENTER.x;
  const dy = (y - ROTUNDA_CENTER.y) * (9 / 16);
  const distFromRotunda = Math.hypot(dx, dy);
  if (distFromRotunda < ROTUNDA_RADIUS) {
    return false;
  }

  const inStPetersLoop = x >= 0.418 && x <= 0.578 && y >= 0.365 && y <= 0.672;
  const inAdjacentCivicSquare =
    x >= 0.595 && x <= 0.765 && y >= 0.405 && y <= 0.59;
  return inStPetersLoop || inAdjacentCivicSquare;
}

export function generateSquareCrowd(count = 100): PedestrianActor[] {
  const rand = createSeededRandom(1853042);
  const people: PedestrianActor[] = [];

  let attempts = 0;
  while (people.length < count && attempts < 4000) {
    attempts += 1;
    const x = 0.415 + rand() * 0.355;
    const y = 0.36 + rand() * 0.32;

    if (!isInsidePlazaWalkable(x, y)) {
      continue;
    }

    people.push({
      id: people.length + 1,
      x,
      y,
      headingRad: rand() * Math.PI * 2,
      stridePhase: rand() * Math.PI * 2,
      speed: 0.002 + rand() * 0.004,
      coatShade: Math.round(45 + rand() * 170),
    });
  }

  return people;
}

export const SQUARE_CROWD: readonly PedestrianActor[] = generateSquareCrowd(100);

// Outer Manchester street corridors (outside central St Peter's Square) for ~10% outskirt population
const OUTSKIRT_STREET_SPOTS: ReadonlyArray<Point2D> = [
  { x: 0.115, y: 0.65 }, // Far-west Peter Street
  { x: 0.252, y: 0.215 }, // North-west avenue
  { x: 0.254, y: 0.515 }, // West-central avenue
  { x: 0.249, y: 0.785 }, // South-west avenue
  { x: 0.345, y: 0.662 }, // West approach road
  { x: 0.405, y: 0.115 }, // North-west outer junction
  { x: 0.625, y: 0.105 }, // North-east outer avenue
  { x: 0.812, y: 0.265 }, // East outer avenue north
  { x: 0.814, y: 0.685 }, // East outer avenue south
  { x: 0.398, y: 0.875 }, // South-west outer avenue
];

export function generateOutskirtCrowd(count = 10): PedestrianActor[] {
  const rand = createSeededRandom(7731905);
  return OUTSKIRT_STREET_SPOTS.slice(0, count).map((spot, idx) => ({
    id: 1000 + idx + 1,
    x: spot.x + (rand() - 0.5) * 0.006,
    y: spot.y + (rand() - 0.5) * 0.006,
    headingRad: rand() * Math.PI * 2,
    stridePhase: rand() * Math.PI * 2,
    speed: 0.002 + rand() * 0.004,
    coatShade: Math.round(65 + rand() * 165),
  }));
}

export const OUTSKIRT_CROWD: readonly PedestrianActor[] =
  generateOutskirtCrowd(10);

// 1 stray outskirt minion (total 11 outskirt characters = ~10% of 109 centre characters)
export const OUTSKIRT_MINIONS: readonly MinionActor[] = [
  { id: 101, x: 0.685, y: 0.885, facingRad: -2.1, revealAtMs: 1890 },
];

export function evaluateSparkAt(t: number): {
  activeSparkIndex: number | null;
  sparkIntensity: number;
} {
  for (const win of SPARK_WINDOWS) {
    if (t >= win.startMs && t <= win.endMs) {
      const p = (t - win.startMs) / (win.endMs - win.startMs);
      // Crisp electrical flicker envelope: sharp twin pulse that snaps back to 0
      const envelope = Math.sin(p * Math.PI);
      const flicker = 0.55 + 0.45 * Math.abs(Math.sin(p * Math.PI * 3.5));
      return {
        activeSparkIndex: win.id,
        sparkIntensity: Math.min(1, envelope * flicker * 1.15),
      };
    }
  }
  return { activeSparkIndex: null, sparkIntensity: 0 };
}

export function computeCutsceneState(elapsedMs: number): CutsceneFrameState {
  const t = Math.max(0, Math.min(elapsedMs, CUTSCENE_TOTAL_MS));

  // Walk from west Peter Street (0.04, 0.655) -> St Peter's Square edge (0.435, 0.648) -> centre (0.505, 0.605)
  let torchX = 0.04;
  let torchY = 0.655;
  let isWalking = true;

  if (t < 1103) {
    const p = t / 1103;
    torchX = 0.04 + p * 0.395;
    torchY = 0.655 - p * 0.007;
  } else if (t < CUTSCENE_CENTER_ARRIVAL_MS) {
    const p = (t - 1103) / (CUTSCENE_CENTER_ARRIVAL_MS - 1103);
    torchX = 0.435 + p * 0.07;
    torchY = 0.648 - p * 0.043;
  } else {
    torchX = 0.505;
    torchY = 0.605;
    isWalking = false;
  }

  // 2 distinct blue electric sparks during the walk, reverting strictly to default afterwards
  const { activeSparkIndex, sparkIntensity } =
    t < CUTSCENE_CENTER_ARRIVAL_MS
      ? evaluateSparkAt(t)
      : { activeSparkIndex: null, sparkIntensity: 0 };

  // Fire turns blue ONLY during an active spark or once reaching the centre; otherwise it reverts strictly to warm-white fire
  const torchBlueRatio =
    t >= CUTSCENE_CENTER_ARRIVAL_MS
      ? 1
      : sparkIntensity > 0
        ? Math.min(1, sparkIntensity * 1.15)
        : 0;

  // Torch illumination stays constant until reaching the centre, then expands with the electric grid
  let lightRadiusNorm = CONSTANT_TORCH_RADIUS;
  let ambientLift = 0.02;
  let gridSpreadProgress = 0;

  if (t >= CUTSCENE_CENTER_ARRIVAL_MS) {
    const surge = Math.min(
      1,
      (t - CUTSCENE_CENTER_ARRIVAL_MS) /
        (CUTSCENE_PEAK_YELLOW_START_MS - CUTSCENE_CENTER_ARRIVAL_MS),
    );
    gridSpreadProgress = surge;
    lightRadiusNorm = CONSTANT_TORCH_RADIUS + surge * surge * 1.45;
    ambientLift = 0.02 + Math.min(0.45, surge * 0.45);
  }

  let yellowOverlayOpacity = 0;
  if (t >= 1969 && t < CUTSCENE_PEAK_YELLOW_START_MS) {
    const p = (t - 1969) / (CUTSCENE_PEAK_YELLOW_START_MS - 1969);
    yellowOverlayOpacity = p * p;
  } else if (
    t >= CUTSCENE_PEAK_YELLOW_START_MS &&
    t < CUTSCENE_REVEAL_START_MS
  ) {
    yellowOverlayOpacity = 1;
  } else if (t >= CUTSCENE_REVEAL_START_MS) {
    yellowOverlayOpacity = Math.max(
      0,
      1 -
        (t - CUTSCENE_REVEAL_START_MS) /
          (CUTSCENE_TOTAL_MS - CUTSCENE_REVEAL_START_MS),
    );
  }

  const sceneOpacity = t >= CUTSCENE_REVEAL_START_MS ? 0 : 1;

  let stage: CutsceneStage = 'walking';
  if (t >= CUTSCENE_REVEAL_START_MS) {
    stage = 'revealing';
  } else if (t >= CUTSCENE_PEAK_YELLOW_START_MS) {
    stage = 'banana-brighten';
  } else if (t >= CUTSCENE_CENTER_ARRIVAL_MS) {
    stage = 'electric-grid';
  } else if (activeSparkIndex !== null) {
    stage = 'matrix-spark';
  } else if (t >= 1077) {
    stage = 'meeting-minions';
  }

  return {
    torchX,
    torchY,
    isWalking,
    lightRadiusNorm,
    ambientLift,
    torchBlueRatio,
    sparkIntensity,
    activeSparkIndex,
    gridSpreadProgress,
    yellowOverlayOpacity,
    sceneOpacity,
    stage,
  };
}

export interface WireSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  axis: 'h' | 'v';
  startDist: number;
  endDist: number;
}

export interface SprawlingWire {
  id: number;
  tier: 0 | 1 | 2;
  speedMultiplier: number;
  totalDist: number;
  segments: readonly WireSegment[];
}

export const TORCH_CENTER_ORIGIN: Point2D = { x: 0.505, y: 0.605 };

function clampNorm(v: number, min = -0.02, max = 1.02): number {
  return Math.max(min, Math.min(max, v));
}

export function generateOrthogonalWireNetwork(
  origin: Point2D = TORCH_CENTER_ORIGIN,
): SprawlingWire[] {
  const rand = createSeededRandom(9090421);
  const wires: SprawlingWire[] = [];
  let nextId = 1;

  // 20 primary trunks radiating in all 4 cardinal quadrants using strict right-angle jogs
  const cardinalDirs: ReadonlyArray<{ axis: 'h' | 'v'; dir: 1 | -1 }> = [
    { axis: 'h', dir: 1 },
    { axis: 'h', dir: -1 },
    { axis: 'v', dir: 1 },
    { axis: 'v', dir: -1 },
  ];

  // Spread directions around each cardinal axis so wires fan out into all corners of Manchester
  const fanOffsets = [-2, -1, 0, 1, 2];

  const spawnBranch = (
    startX: number,
    startY: number,
    initialDist: number,
    initialAxis: 'h' | 'v',
    primarySign: 1 | -1,
    secondarySign: 1 | -1,
    tier: 0 | 1 | 2,
    steps: number,
    baseStepLen: number,
    speedMultiplier: number,
  ) => {
    const segments: WireSegment[] = [];
    let cx = startX;
    let cy = startY;
    let dist = initialDist;
    let axis = initialAxis;

    for (let s = 0; s < steps; s++) {
      const sign =
        s % 2 === 0
          ? primarySign
          : rand() < 0.78
            ? secondarySign
            : ((secondarySign * -1) as 1 | -1);

      const rawLen = baseStepLen * (0.55 + rand() * 0.95);
      // Alternate horizontal and vertical moves strictly so every corner is a 90-degree right angle
      let nx = cx;
      let ny = cy;
      if (axis === 'h') {
        nx = clampNorm(cx + sign * rawLen);
      } else {
        ny = clampNorm(cy + sign * rawLen * 1.45);
      }

      const segLen = Math.hypot(nx - cx, ny - cy);
      if (segLen < 0.004) {
        break;
      }

      const seg: WireSegment = {
        x1: cx,
        y1: cy,
        x2: nx,
        y2: ny,
        axis,
        startDist: dist,
        endDist: dist + segLen,
      };
      segments.push(seg);

      // Spawn perpendicular right-angle daughter branches at junctions or mid-segment taps
      if (tier < 2 && s >= 1 && s < steps - 1 && rand() < (tier === 0 ? 0.72 : 0.45)) {
        const tapFraction = rand() < 0.5 ? 1 : 0.45 + rand() * 0.35;
        const bx = cx + (nx - cx) * tapFraction;
        const by = cy + (ny - cy) * tapFraction;
        const branchStartDist = dist + segLen * tapFraction;
        const perpAxis: 'h' | 'v' = axis === 'h' ? 'v' : 'h';
        const branchPrimarySign: 1 | -1 = rand() < 0.5 ? 1 : -1;
        const branchSecondarySign: 1 | -1 = primarySign;

        spawnBranch(
          bx,
          by,
          branchStartDist,
          perpAxis,
          branchPrimarySign,
          branchSecondarySign,
          (tier + 1) as 1 | 2,
          tier === 0 ? 4 : 3,
          tier === 0 ? 0.085 : 0.055,
          speedMultiplier * (0.94 + rand() * 0.14),
        );
      }

      cx = nx;
      cy = ny;
      dist += segLen;
      axis = axis === 'h' ? 'v' : 'h';
    }

    if (segments.length > 0) {
      wires.push({
        id: nextId++,
        tier,
        speedMultiplier,
        totalDist: dist,
        segments,
      });
    }
  };

  for (const card of cardinalDirs) {
    for (const fan of fanOffsets) {
      const secondarySign: 1 | -1 =
        fan === 0 ? (rand() < 0.5 ? 1 : -1) : fan > 0 ? 1 : -1;
      const initialBusGap = 0.012 + Math.abs(fan) * 0.016 + rand() * 0.014;
      const trunkSpeed = 0.88 + rand() * 0.34;

      // Initial short orthogonal tap out from the centre spark, then alternate 90° turns outward
      const segments: WireSegment[] = [];
      let cx = origin.x;
      let cy = origin.y;
      let dist = 0;

      // Step 0: step outward along cardinal axis a distinct bus distance before turning
      const nx0 =
        card.axis === 'h' ? clampNorm(cx + card.dir * initialBusGap) : cx;
      const ny0 =
        card.axis === 'v' ? clampNorm(cy + card.dir * initialBusGap * 1.3) : cy;
      const len0 = Math.hypot(nx0 - cx, ny0 - cy);

      segments.push({
        x1: cx,
        y1: cy,
        x2: nx0,
        y2: ny0,
        axis: card.axis,
        startDist: 0,
        endDist: len0,
      });

      cx = nx0;
      cy = ny0;
      dist = len0;

      // Step 1: lateral spread at right angle proportional to fan lane
      const perpAxis: 'h' | 'v' = card.axis === 'h' ? 'v' : 'h';
      const spreadLen =
        (Math.abs(fan) * 0.032 + 0.012 + rand() * 0.025) *
        (perpAxis === 'v' ? 1.25 : 1);
      const nx1 = perpAxis === 'h' ? clampNorm(cx + secondarySign * spreadLen) : cx;
      const ny1 = perpAxis === 'v' ? clampNorm(cy + secondarySign * spreadLen) : cy;
      const len1 = Math.hypot(nx1 - cx, ny1 - cy);

      if (len1 > 0.002) {
        segments.push({
          x1: cx,
          y1: cy,
          x2: nx1,
          y2: ny1,
          axis: perpAxis,
          startDist: dist,
          endDist: dist + len1,
        });
        cx = nx1;
        cy = ny1;
        dist += len1;
      }

      const mainTrunkId = nextId++;
      let axis: 'h' | 'v' = card.axis;
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const sign =
          axis === card.axis
            ? card.dir
            : rand() < 0.72
              ? secondarySign
              : ((secondarySign * -1) as 1 | -1);
        const stepLen = (0.075 + rand() * 0.095) * (axis === 'v' ? 1.35 : 1);
        const nx = axis === 'h' ? clampNorm(cx + sign * stepLen) : cx;
        const ny = axis === 'v' ? clampNorm(cy + sign * stepLen) : cy;
        const segLen = Math.hypot(nx - cx, ny - cy);
        if (segLen < 0.004) {
          break;
        }

        segments.push({
          x1: cx,
          y1: cy,
          x2: nx,
          y2: ny,
          axis,
          startDist: dist,
          endDist: dist + segLen,
        });

        if (s < steps - 1 && rand() < 0.78) {
          const tapFraction = 0.4 + rand() * 0.55;
          const bx = cx + (nx - cx) * tapFraction;
          const by = cy + (ny - cy) * tapFraction;
          const bDist = dist + segLen * tapFraction;
          const bAxis: 'h' | 'v' = axis === 'h' ? 'v' : 'h';
          const bSign: 1 | -1 = rand() < 0.65 ? secondarySign : ((secondarySign * -1) as 1 | -1);

          spawnBranch(
            bx,
            by,
            bDist,
            bAxis,
            bSign,
            card.dir,
            1,
            4,
            0.078,
            trunkSpeed * (0.95 + rand() * 0.14),
          );
        }

        cx = nx;
        cy = ny;
        dist += segLen;
        axis = axis === 'h' ? 'v' : 'h';
      }

      wires.push({
        id: mainTrunkId,
        tier: 0,
        speedMultiplier: trunkSpeed,
        totalDist: dist,
        segments,
      });
    }
  }

  // Reduce wire count by 10% by trimming outer secondary branches deterministically
  const targetCount = Math.round(wires.length * 0.9);
  const toRemove = Math.max(0, wires.length - targetCount);
  if (toRemove > 0) {
    const branchIndices: number[] = [];
    for (let i = 0; i < wires.length; i++) {
      if (wires[i].tier === 2) branchIndices.push(i);
    }
    for (let i = 0; i < wires.length; i++) {
      if (wires[i].tier === 1) branchIndices.push(i);
    }
    const removeSet = new Set(branchIndices.slice(0, toRemove));
    return wires.filter((_, idx) => !removeSet.has(idx));
  }

  return wires;
}

export const WIRE_NETWORK: readonly SprawlingWire[] =
  generateOrthogonalWireNetwork(TORCH_CENTER_ORIGIN);

export const MAX_WIRE_REACH_NORM = 0.88;

export interface WireAdjoiner {
  x: number;
  y: number;
  kind: 'right-angle' | 'inline';
  // Unit directions for arms so right-angle adjoiners render crisp 90° L-elbows and inline render straight couplers
  inDx: number;
  inDy: number;
  outDx: number;
  outDy: number;
  triggerDist: number;
  speedMultiplier: number;
}

export interface BlackGapSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  startDist: number;
  endDist: number;
  speedMultiplier: number;
}

export interface WireJointTopology {
  adjoiners: readonly WireAdjoiner[];
  blackGaps: readonly BlackGapSegment[];
  rightAngleRatio: number;
  blackLineRatio: number;
}

export function buildWireJointTopology(
  wires: readonly SprawlingWire[],
): WireJointTopology {
  const rand = createSeededRandom(442019);
  const rightAngleCandidates: WireAdjoiner[] = [];
  const inlineSlots: Array<{
    seg: WireSegment;
    speedMultiplier: number;
    t: number;
  }> = [];
  const blackGaps: BlackGapSegment[] = [];

  let totalBlueLen = 0;
  let totalBlackLen = 0;

  for (const wire of wires) {
    for (let i = 0; i < wire.segments.length; i++) {
      const seg = wire.segments[i];
      const segLen = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      totalBlueLen += segLen;

      const ux = segLen > 0 ? (seg.x2 - seg.x1) / segLen : 0;
      const uy = segLen > 0 ? (seg.y2 - seg.y1) / segLen : 0;

      // Right-angle corner adjoiner candidate between consecutive perpendicular segments
      if (i > 0) {
        const prev = wire.segments[i - 1];
        const prevLen = Math.hypot(prev.x2 - prev.x1, prev.y2 - prev.y1);
        const pux = prevLen > 0 ? (prev.x2 - prev.x1) / prevLen : 0;
        const puy = prevLen > 0 ? (prev.y2 - prev.y1) / prevLen : 0;

        rightAngleCandidates.push({
          x: seg.x1,
          y: seg.y1,
          kind: 'right-angle',
          inDx: -pux,
          inDy: -puy,
          outDx: ux,
          outDy: uy,
          triggerDist: seg.startDist,
          speedMultiplier: wire.speedMultiplier,
        });
      }

      // Collect varied positions along longer straight runs for inline white adjoiners (25% of total adjoiners)
      if (segLen >= 0.035) {
        const t1 = 0.28 + rand() * 0.2;
        inlineSlots.push({ seg, speedMultiplier: wire.speedMultiplier, t: t1 });
        if (segLen >= 0.08) {
          const t2 = 0.65 + rand() * 0.2;
          inlineSlots.push({ seg, speedMultiplier: wire.speedMultiplier, t: t2 });
        }
      }

      // Generate intermittent black line breaks reduced by a further 30% (~3.5% across blue wire spans)
      const cycleMin = 0.068;
      const cycleMax = 0.12;
      let cursor = 0.01 + rand() * 0.032;
      while (cursor + 0.004 < segLen) {
        const stride = cycleMin + rand() * (cycleMax - cycleMin);
        const gapLen = Math.min(stride * 0.045, Math.max(0.0022, stride * 0.036));
        if (cursor + gapLen > segLen - 0.003) break;

        blackGaps.push({
          x1: seg.x1 + ux * cursor,
          y1: seg.y1 + uy * cursor,
          x2: seg.x1 + ux * (cursor + gapLen),
          y2: seg.y1 + uy * (cursor + gapLen),
          startDist: seg.startDist + cursor,
          endDist: seg.startDist + cursor + gapLen,
          speedMultiplier: wire.speedMultiplier,
        });
        totalBlackLen += gapLen;
        cursor += stride;
      }
    }
  }

  // Shuffle right-angle and inline candidates deterministically so the 50% kept adjoiners stay evenly distributed
  for (let i = rightAngleCandidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rightAngleCandidates[i], rightAngleCandidates[j]] = [
      rightAngleCandidates[j],
      rightAngleCandidates[i],
    ];
  }
  for (let i = inlineSlots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [inlineSlots[i], inlineSlots[j]] = [inlineSlots[j], inlineSlots[i]];
  }

  // Reduce white adjoiner occurrence by 50% while maintaining exact 75% right-angle / 25% inline ratio (3:1)
  const desiredInlineCount = Math.min(
    inlineSlots.length,
    Math.round(rightAngleCandidates.length / 6),
  );
  const desiredRightAngleCount = Math.min(
    rightAngleCandidates.length,
    desiredInlineCount * 3,
  );

  const chosenRightAngles = rightAngleCandidates.slice(0, desiredRightAngleCount);
  const chosenInlines: WireAdjoiner[] = inlineSlots
    .slice(0, desiredInlineCount)
    .map(({ seg, speedMultiplier, t }) => {
      const segLen = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      const ux = segLen > 0 ? (seg.x2 - seg.x1) / segLen : 0;
      const uy = segLen > 0 ? (seg.y2 - seg.y1) / segLen : 0;
      return {
        x: seg.x1 + (seg.x2 - seg.x1) * t,
        y: seg.y1 + (seg.y2 - seg.y1) * t,
        kind: 'inline' as const,
        inDx: -ux,
        inDy: -uy,
        outDx: ux,
        outDy: uy,
        triggerDist: seg.startDist + segLen * t,
        speedMultiplier,
      };
    });

  const adjoiners = [...chosenRightAngles, ...chosenInlines];
  const rightAngleRatio =
    adjoiners.length > 0 ? chosenRightAngles.length / adjoiners.length : 0;
  const blackLineRatio = totalBlueLen > 0 ? totalBlackLen / totalBlueLen : 0;

  return {
    adjoiners,
    blackGaps,
    rightAngleRatio,
    blackLineRatio,
  };
}

export const WIRE_TOPOLOGY: WireJointTopology =
  buildWireJointTopology(WIRE_NETWORK);

export interface ActiveWireSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isTip: boolean;
  isJunction: boolean;
  tier: 0 | 1 | 2;
}

export function getActiveWireSegments(
  wires: readonly SprawlingWire[],
  progress: number,
): ActiveWireSegment[] {
  if (progress <= 0) return [];
  const baseReach = progress * MAX_WIRE_REACH_NORM;
  const result: ActiveWireSegment[] = [];

  for (const wire of wires) {
    const reach = baseReach * wire.speedMultiplier;
    for (let i = 0; i < wire.segments.length; i++) {
      const seg = wire.segments[i];
      if (reach <= seg.startDist) {
        break;
      }
      const len = seg.endDist - seg.startDist;
      const frac = len > 0 ? Math.min(1, (reach - seg.startDist) / len) : 1;
      const x2 = seg.x1 + (seg.x2 - seg.x1) * frac;
      const y2 = seg.y1 + (seg.y2 - seg.y1) * frac;
      const isGrowingTip = frac < 1;

      result.push({
        x1: seg.x1,
        y1: seg.y1,
        x2,
        y2,
        isTip: isGrowingTip,
        isJunction: i > 0,
        tier: wire.tier,
      });

      if (isGrowingTip) {
        break;
      }
    }
  }

  return result;
}

export function getActiveWireAdjoiners(
  topology: WireJointTopology,
  progress: number,
): WireAdjoiner[] {
  if (progress <= 0) return [];
  const baseReach = progress * MAX_WIRE_REACH_NORM;
  return topology.adjoiners.filter(
    (adj) => baseReach * adj.speedMultiplier >= adj.triggerDist,
  );
}

export function getActiveBlackGaps(
  topology: WireJointTopology,
  progress: number,
): BlackGapSegment[] {
  if (progress <= 0) return [];
  const baseReach = progress * MAX_WIRE_REACH_NORM;
  return topology.blackGaps.filter(
    (gap) => baseReach * gap.speedMultiplier >= gap.endDist,
  );
}

// Standard Matrix font restored: 4x5 cells on 1200x676 buffer (300x135 grid) with crisp 3x4 pixel-bitmask 0/1 glyphs
export const MATRIX_BASE_WIDTH = 1200;
export const MATRIX_BASE_HEIGHT = 676;
export const MATRIX_BUFFER_WIDTH = 1200;
export const MATRIX_BUFFER_HEIGHT = 676;
export const MATRIX_CELL_W = 4;
export const MATRIX_CELL_H = 5;

export const MATRIX_GLYPH_0: readonly (readonly [number, number, number])[] = [
  [1, 1, 1],
  [1, 0, 1],
  [1, 0, 1],
  [1, 1, 1],
];

export const MATRIX_GLYPH_1: readonly (readonly [number, number, number])[] = [
  [0, 1, 0],
  [1, 1, 0],
  [0, 1, 0],
  [1, 1, 1],
];

// Active spark visual mode ('matrix' restored)
export type SparkVisualMode = 'wireframe' | 'matrix';
export const SPARK_VISUAL_MODE: SparkVisualMode = 'matrix';

// Deepened another 25% electric blue palette for the Matrix 1s & 0s only (sparks stay bright cyan-blue)
export const MATRIX_BLUE_PALETTE: ReadonlyArray<
  readonly [number, number, number]
> = [
  [1, 16, 56], // #011038 deeper midnight blue
  [4, 42, 110], // #042A6E deeper cobalt blue
  [6, 58, 144], // #063A90 deeper sapphire blue
  [18, 80, 168], // #1250A8 deeper royal electric blue
  [48, 110, 182], // #306EB6 deeper electric blue highlight
];

// Increase spark size by 400% during active sparks (1 + 4.0 = 5x scale)
export const SPARK_SIZE_INCREASE_RATIO = 4;

function separableBoxBlur(
  src: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const temp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      for (let kx = x0; kx <= x1; kx++) {
        sum += src[row + kx];
        count++;
      }
      temp[row + x] = sum / count;
    }
  }

  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let ky = y0; ky <= y1; ky++) {
        sum += temp[ky * width + x];
        count++;
      }
      dst[y * width + x] = sum / count;
    }
  }

  return dst;
}

function morphFilter(
  src: Uint8Array,
  width: number,
  height: number,
  radius: number,
  mode: 'dilate' | 'erode',
): Uint8Array {
  const temp = new Uint8Array(width * height);
  const dst = new Uint8Array(width * height);
  const targetVal = mode === 'dilate' ? 1 : 0;
  const fallbackVal = mode === 'dilate' ? 0 : 1;

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let matched = false;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      for (let kx = x0; kx <= x1; kx++) {
        if (src[row + kx] === targetVal) {
          matched = true;
          break;
        }
      }
      temp[row + x] = matched ? targetVal : fallbackVal;
    }
  }

  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let x = 0; x < width; x++) {
      let matched = false;
      for (let ky = y0; ky <= y1; ky++) {
        if (temp[ky * width + x] === targetVal) {
          matched = true;
          break;
        }
      }
      dst[y * width + x] = matched ? targetVal : fallbackVal;
    }
  }

  return dst;
}

/**
 * Drastically simplifies a grayscale luminance grid into solid building footprints,
 * strips all internal rooftop detail, removes tiny noise specks, and outputs ONLY
 * the 1-cell outer boundary pixels of each building (1 = white outline, 0 = empty black).
 */
export function extractSimplifiedBuildingBoundaries(
  lumaGrid: Float32Array,
  width: number,
  height: number,
): Uint8Array {
  const smooth1 = separableBoxBlur(lumaGrid, width, height, 2);
  const smooth = separableBoxBlur(smooth1, width, height, 2);
  const localBg = separableBoxBlur(smooth, width, height, 18);

  let mask: Uint8Array = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    const l = smooth[i];
    const bg = localBg[i];
    mask[i] = l > 0.27 || (l > bg + 0.045 && l > 0.165) ? 1 : 0;
  }

  // Closing (dilate -> erode) fills interior roof holes so building interiors stay solid black
  mask = morphFilter(mask, width, height, 2, 'dilate');
  mask = morphFilter(mask, width, height, 2, 'erode');
  // Opening (erode -> dilate) strips small cars/specks outside buildings
  mask = morphFilter(mask, width, height, 2, 'erode');
  mask = morphFilter(mask, width, height, 2, 'dilate');

  const outlines = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[row + x] === 0) continue;

      const leftZero = x > 0 && mask[row + x - 1] === 0;
      const rightZero = x < width - 1 && mask[row + x + 1] === 0;
      const topZero = y > 0 && mask[(y - 1) * width + x] === 0;
      const bottomZero = y < height - 1 && mask[(y + 1) * width + x] === 0;

      if (leftZero || rightZero || topZero || bottomZero) {
        outlines[row + x] = 1;
      }
    }
  }

  return outlines;
}



