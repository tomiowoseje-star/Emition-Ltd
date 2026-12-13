import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTANT_TORCH_RADIUS,
  CUTSCENE_CENTER_ARRIVAL_MS,
  CUTSCENE_PEAK_YELLOW_START_MS,
  CUTSCENE_REVEAL_START_MS,
  CUTSCENE_TOTAL_MS,
  EIGHT_MINIONS,
  MATRIX_BASE_HEIGHT,
  MATRIX_BASE_WIDTH,
  MATRIX_BUFFER_HEIGHT,
  MATRIX_BUFFER_WIDTH,
  MATRIX_CELL_H,
  MATRIX_CELL_W,
  MATRIX_GLYPH_0,
  MATRIX_GLYPH_1,
  MATRIX_BLUE_PALETTE,
  OUTSKIRT_CROWD,
  OUTSKIRT_MINIONS,
  SPARK_SIZE_INCREASE_RATIO,
  SPARK_VISUAL_MODE,
  SPARK_WINDOWS,
  SQUARE_CROWD,
  TORCH_CENTER_ORIGIN,
  WIRE_NETWORK,
  WIRE_TOPOLOGY,
  computeCutsceneState,
  extractSimplifiedBuildingBoundaries,
  generateOutskirtCrowd,
  generateSquareCrowd,
  getActiveBlackGaps,
  getActiveWireAdjoiners,
  getActiveWireSegments,
} from './cutsceneScene';

test('scene contains 8 minions, 2 spark windows, 100 centre pedestrians, and 10% outskirt characters', () => {
  assert.equal(EIGHT_MINIONS.length, 8);
  assert.equal(SPARK_WINDOWS.length, 2);
  assert.equal(SQUARE_CROWD.length, 100);
  assert.equal(generateSquareCrowd(100).length, 100);
  assert.equal(OUTSKIRT_CROWD.length, 10);
  assert.equal(OUTSKIRT_MINIONS.length, 1);
  assert.equal(generateOutskirtCrowd(10).length, 10);

  const centreTotal = SQUARE_CROWD.length + EIGHT_MINIONS.length + 1; // 109
  const outskirtTotal = OUTSKIRT_CROWD.length + OUTSKIRT_MINIONS.length; // 11 (~10%)
  assert.equal(outskirtTotal, Math.round(centreTotal * 0.1));
});

test('all 100 centre pedestrians and outskirt characters have valid coordinates', () => {
  for (const person of SQUARE_CROWD) {
    assert.ok(person.x >= 0.415 && person.x <= 0.77);
    assert.ok(person.y >= 0.36 && person.y <= 0.68);
    assert.ok(person.coatShade >= 0 && person.coatShade <= 255);
  }
  for (const outskirt of OUTSKIRT_CROWD) {
    const insideCentreBox =
      outskirt.x >= 0.415 &&
      outskirt.x <= 0.77 &&
      outskirt.y >= 0.36 &&
      outskirt.y <= 0.68;
    assert.equal(insideCentreBox, false);
  }
  for (const m of OUTSKIRT_MINIONS) {
    assert.ok(m.x < 0.415 || m.x > 0.77 || m.y < 0.36 || m.y > 0.68);
  }
});

test('sprawling blue wire network uses strictly orthogonal 90-degree right angles, 75% right-angle white adjoiners, and ~10% intermittent black gaps', () => {
  assert.ok(WIRE_NETWORK.length >= 25);

  for (const wire of WIRE_NETWORK) {
    assert.ok(wire.segments.length > 0);
    for (let i = 0; i < wire.segments.length; i++) {
      const seg = wire.segments[i];
      const dx = Math.abs(seg.x2 - seg.x1);
      const dy = Math.abs(seg.y2 - seg.y1);
      // Every wire segment must be strictly horizontal or strictly vertical (90-degree geometry)
      assert.ok(
        (dx === 0 && dy > 0) || (dy === 0 && dx > 0),
        `Non-orthogonal segment in wire ${wire.id}: dx=${dx}, dy=${dy}`,
      );
      if (i > 0) {
        const prev = wire.segments[i - 1];
        assert.notEqual(
          seg.axis,
          prev.axis,
          `Consecutive segments in wire ${wire.id} must turn at 90 degrees`,
        );
      }
    }
  }

  // 75% of white adjoiners happen at right angles
  assert.ok(
    WIRE_TOPOLOGY.rightAngleRatio >= 0.73 &&
      WIRE_TOPOLOGY.rightAngleRatio <= 0.77,
    `Expected ~75% right-angle adjoiners, got ${WIRE_TOPOLOGY.rightAngleRatio}`,
  );

  // ~3.5% intermittent black lines across blue wire spans (reduced 30% from ~5%)
  assert.ok(
    WIRE_TOPOLOGY.blackLineRatio >= 0.018 &&
      WIRE_TOPOLOGY.blackLineRatio <= 0.048,
    `Expected ~3.5% black line ratio, got ${WIRE_TOPOLOGY.blackLineRatio}`,
  );

  assert.equal(getActiveWireSegments(WIRE_NETWORK, 0).length, 0);
  assert.equal(getActiveWireAdjoiners(WIRE_TOPOLOGY, 0).length, 0);
  assert.equal(getActiveBlackGaps(WIRE_TOPOLOGY, 0).length, 0);

  const midSegments = getActiveWireSegments(WIRE_NETWORK, 0.35);
  const fullSegments = getActiveWireSegments(WIRE_NETWORK, 1);
  assert.ok(midSegments.length > 10);
  assert.ok(fullSegments.length >= midSegments.length);
  assert.ok(getActiveWireAdjoiners(WIRE_TOPOLOGY, 1).length > 15);
  assert.ok(getActiveBlackGaps(WIRE_TOPOLOGY, 1).length > 5);
  for (const seg of fullSegments) {
    const dx = Math.abs(seg.x2 - seg.x1);
    const dy = Math.abs(seg.y2 - seg.y1);
    assert.ok(dx === 0 || dy === 0);
  }
});

test('torch turns blue during 2 sparks before centre arrival, reverts cleanly to white-warm fire afterwards, then triggers centre wires', () => {
  const start = computeCutsceneState(200);
  assert.equal(start.stage, 'walking');
  assert.equal(start.lightRadiusNorm, CONSTANT_TORCH_RADIUS);
  assert.equal(start.sparkIntensity, 0);
  assert.equal(start.activeSparkIndex, null);
  assert.equal(start.torchBlueRatio, 0);

  assert.equal(CUTSCENE_TOTAL_MS, 3098);
  assert.equal(SPARK_WINDOWS.length, 2);
  for (const win of SPARK_WINDOWS) {
    assert.ok(win.endMs < CUTSCENE_CENTER_ARRIVAL_MS);
    const duration = win.endMs - win.startMs;
    assert.ok(duration >= 36 && duration <= 46, `Expected 30% sped-up spark duration (36-46ms), got ${duration}ms`);
    const midSpark = computeCutsceneState((win.startMs + win.endMs) / 2);
    assert.equal(midSpark.stage, 'matrix-spark');
    assert.equal(midSpark.activeSparkIndex, win.id);
    assert.ok(midSpark.sparkIntensity > 0.2);
    assert.ok(midSpark.torchBlueRatio > 0.2);
    assert.equal(midSpark.lightRadiusNorm, CONSTANT_TORCH_RADIUS);

    const afterSpark = computeCutsceneState(win.endMs + 20);
    assert.equal(afterSpark.sparkIntensity, 0);
    assert.equal(afterSpark.activeSparkIndex, null);
    assert.equal(afterSpark.torchBlueRatio, 0);
  }

  // Arrival at centre happens at the 30% faster 1602ms mark and triggers electric grid expansion
  const atArrival = computeCutsceneState(CUTSCENE_CENTER_ARRIVAL_MS);
  assert.equal(atArrival.torchX, TORCH_CENTER_ORIGIN.x);
  assert.equal(atArrival.torchY, TORCH_CENTER_ORIGIN.y);
  assert.equal(atArrival.isWalking, false);

  const gridFrame = computeCutsceneState(CUTSCENE_CENTER_ARRIVAL_MS + 200);
  assert.equal(gridFrame.stage, 'electric-grid');
  assert.equal(gridFrame.torchBlueRatio, 1);
  assert.ok(gridFrame.gridSpreadProgress > 0);
  assert.ok(gridFrame.lightRadiusNorm > CONSTANT_TORCH_RADIUS);

  const peakYellow = computeCutsceneState(CUTSCENE_PEAK_YELLOW_START_MS + 70);
  assert.equal(peakYellow.stage, 'banana-brighten');
  assert.equal(peakYellow.yellowOverlayOpacity, 1);

  const reveal = computeCutsceneState(CUTSCENE_REVEAL_START_MS + 80);
  assert.equal(reveal.stage, 'revealing');
  assert.equal(reveal.sceneOpacity, 0);
  assert.ok(reveal.yellowOverlayOpacity < 1);

  const end = computeCutsceneState(CUTSCENE_TOTAL_MS);
  assert.equal(end.yellowOverlayOpacity, 0);
});

test('deepened blue Matrix palette uses deeper electric blue for 1s and 0s on 300x135 3x4 glyphs', () => {
  assert.equal(SPARK_VISUAL_MODE, 'matrix');
  assert.equal(MATRIX_BUFFER_WIDTH, MATRIX_BASE_WIDTH);
  assert.equal(MATRIX_BUFFER_HEIGHT, MATRIX_BASE_HEIGHT);
  assert.equal(MATRIX_CELL_W, 4);
  assert.equal(MATRIX_CELL_H, 5);
  assert.equal(MATRIX_GLYPH_0.length, 4);
  assert.equal(MATRIX_GLYPH_1.length, 4);
  assert.equal(MATRIX_GLYPH_0[1][1], 0); // hollow zero center
  assert.equal(MATRIX_GLYPH_1[3][2], 1); // base serif on one
  assert.equal(MATRIX_BLUE_PALETTE.length, 5);
  for (const [r, g, b] of MATRIX_BLUE_PALETTE) {
    assert.ok(b > r && b > g, `Expected deep blue dominance, got rgb(${r},${g},${b})`);
    assert.ok(g < 120 && r < 55, `Expected 25% deeper blue without bright cyan washout, got rgb(${r},${g},${b})`);
  }
});

test('simplified wireframe extractor still produces empty-black building interiors and white outer boundaries', () => {
  assert.equal(SPARK_SIZE_INCREASE_RATIO, 4);

  const w = 64;
  const h = 48;
  const luma = new Float32Array(w * h);

  for (let y = 10; y <= 36; y++) {
    for (let x = 14; x <= 46; x++) {
      luma[y * w + x] = 0.72;
    }
  }
  luma[23 * w + 30] = 0.05;
  luma[4 * w + 4] = 0.9;

  const outlines = extractSimplifiedBuildingBoundaries(luma, w, h);
  assert.equal(outlines[4 * w + 4], 0);
  assert.equal(outlines[2 * w + 2], 0);
  assert.equal(outlines[23 * w + 30], 0);
  assert.equal(outlines[20 * w + 25], 0);

  let boundaryCount = 0;
  for (let i = 0; i < outlines.length; i++) {
    if (outlines[i] === 1) boundaryCount++;
  }
  assert.ok(
    boundaryCount >= 40 && boundaryCount <= 180,
    `Expected clean outer boundary ring, got ${boundaryCount} pixels`,
  );
});


