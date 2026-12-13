import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeGlyphInkBuffer,
  buildNaturalCalligraphicJoinPath,
  computeAnchorJoin,
  computeCollinearJoin,
} from './itiLigature';

test('analyzeGlyphInkBuffer measures exact 45-degree exit tail slope and italic stem slant for t', () => {
  const width = 140;
  const height = 140;
  const originX = 30;
  const baselineY = 100;
  const fontSize = 100;

  // Synthetic italic 't' bitmap (like Viner Hand ITC):
  // Slanted stem: x_center(y) = 52 - 0.20 * (y - 100), halfWidth = 4, y = 24..100
  // Horizontal crossbar: x = 44..78, y = 46..51
  // Rising 45-degree exit tail from bottom of stem (x = 54..70): y_center(x) = 98 - 1.0 * (x - 54), halfVert = 3
  const alphaAt = (x: number, y: number) => {
    const stemCx = 52 - 0.2 * (y - 100);
    const inStem = y >= 24 && y <= 100 && Math.abs(x - stemCx) <= 4;
    const inCrossbar = x >= 44 && x <= 78 && y >= 46 && y <= 51;
    const tailCy = 98 - 1.0 * (x - 54);
    const inTail = x >= 54 && x <= 70 && Math.abs(y - tailCy) <= 3;
    return inStem || inCrossbar || inTail ? 255 : 0;
  };

  const profile = analyzeGlyphInkBuffer(
    alphaAt,
    width,
    height,
    originX,
    baselineY,
    fontSize,
    42,
    't',
  );

  assert.equal(profile.hasExitTail, true);
  assert.ok(
    Math.abs(profile.footExitSlope - -1.0) < 0.18,
    `expected slope near -1.0, got ${profile.footExitSlope}`,
  );
  assert.ok(
    Math.abs(profile.stemSlant - -0.2) < 0.06,
    `expected slant near -0.20, got ${profile.stemSlant}`,
  );
  assert.ok(profile.stemThicknessEm > 0.06 && profile.stemThicknessEm < 0.12);
});

test('analyzeGlyphInkBuffer walks bottom-up to find exact solid-ink beginning of short-stem i with high dot', () => {
  const width = 120;
  const height = 140;
  const originX = 30;
  const baselineY = 100;
  const fontSize = 100;

  // Synthetic Viner-style 'i' with a VERY high dot and a short stem separated by a wide gap:
  // Dot: x = 50..57, y = 20..28
  // Wide empty gap: y = 29..63 (crossing the old 46% midpoint!)
  // Top-left beginning serif of stem: x = 40..54, y = 64..69
  // Main stem: x = 45..53, y = 64..100
  const alphaAt = (x: number, y: number) => {
    const inDot = x >= 50 && x <= 57 && y >= 20 && y <= 28;
    const inTopEntry = x >= 40 && x <= 54 && y >= 64 && y <= 69;
    const inStem = x >= 45 && x <= 53 && y >= 64 && y <= 100;
    return inDot || inTopEntry || inStem ? 255 : 0;
  };

  const profile = analyzeGlyphInkBuffer(
    alphaAt,
    width,
    height,
    originX,
    baselineY,
    fontSize,
    26,
    'i',
  );

  // Must find trueStemTopY at y=64 (-0.36em), NOT anywhere in the gap above it
  assert.ok(
    profile.stemTopYEm >= -0.37 && profile.stemTopYEm <= -0.35,
    `expected stemTopYEm near -0.36, got ${profile.stemTopYEm}`,
  );
  // Must anchor stemBeginning directly inside the solid ink of the top-left entry (x ~ 43..46, y ~ 66..69)
  const begX = Math.round(originX + profile.stemBeginningXEm * fontSize);
  const begY = Math.round(baselineY + profile.stemBeginningYEm * fontSize);
  assert.equal(
    alphaAt(begX, begY),
    255,
    `expected beginning anchor (${begX}, ${begY}) to lie inside solid ink`,
  );
  assert.ok(begX >= 41 && begX <= 48, `expected begX near left entry, got ${begX}`);
  assert.ok(begY >= 64 && begY <= 72, `expected begY near top of stem, got ${begY}`);
});

test('computeCollinearJoin preserves exact exit angle with zero bend into italic next stem', () => {
  const nextProfile = {
    footXEm: 0.30,
    footYEm: -0.04,
    footExitSlope: -1.0,
    hasExitTail: true,
    footThicknessEm: 0.045,
    stemBeginningXEm: 0.14,
    stemBeginningYEm: -0.36,
    stemBaselineXEm: 0.20,
    stemSlant: -0.25,
    stemTopYEm: -0.60,
    stemBottomYEm: 0.0,
    stemThicknessEm: 0.09,
    advanceEm: 0.35,
  };

  const segment = computeCollinearJoin(
    { x: 20, y: 96 },
    -1.0,
    30,
    100,
    100,
    nextProfile,
    4.5,
  );

  const actualSlope = (segment.end.y - segment.start.y) / (segment.end.x - segment.start.x);
  assert.ok(
    Math.abs(actualSlope - -1.0) < 1e-4,
    `expected exact collinear slope -1.0, got ${actualSlope}`,
  );
  assert.ok(segment.end.y > 40 && segment.end.y < 96);
});

test('computeAnchorJoin and buildNaturalCalligraphicJoinPath produce a smooth symmetric tapered stroke', () => {
  const seg = computeAnchorJoin({ x: 20, y: 96 }, { x: 50, y: 66 }, 6, 5.4);
  const path = buildNaturalCalligraphicJoinPath(
    seg.start,
    seg.end,
    seg.startThickness,
    seg.endThickness,
  );

  assert.ok(path.startsWith('M '));
  assert.ok(path.includes('C '), 'smooth calligraphic edges must use cubic Beziers for organic waist');
  assert.ok(path.includes('Q '), 'ends must use smooth rounded quadratic caps');
  assert.ok(path.endsWith('Z'));
});
