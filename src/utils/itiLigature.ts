export interface GlyphInkProfile {
  /** Horizontal offset of the bottom-right foot exit anchor relative to glyph origin, in em units */
  footXEm: number;
  /** Vertical offset of the bottom-right foot exit anchor relative to alphabetic baseline (negative = above baseline), in em units */
  footYEm: number;
  /** Measured exit slope dy/dx (< 0 for upward-right in screen coords) of the bottom-right foot */
  footExitSlope: number;
  /** True when the rendered glyph has a genuine rising bottom-right exit tail (e.g. Viner Hand ITC) */
  hasExitTail: boolean;
  /** Perpendicular stroke thickness of the foot exit tail, in em units */
  footThicknessEm: number;
  /** Horizontal offset of the solid-ink beginning (top-left entry) of the stem relative to glyph origin, in em units */
  stemBeginningXEm: number;
  /** Vertical offset of the solid-ink beginning (top-left entry) of the stem relative to alphabetic baseline, in em units */
  stemBeginningYEm: number;
  /** Horizontal offset of the vertical stem centerline at alphabetic baseline (y = baselineY), in em units */
  stemBaselineXEm: number;
  /** Horizontal slant dx/dy of the stem centerline (negative = leans right as y moves up, like italic Viner Hand ITC) */
  stemSlant: number;
  /** Top of the solid stem (strictly below the dot for 'i', top of stem for 't') relative to baseline, in em units */
  stemTopYEm: number;
  /** Bottom of the solid stem relative to baseline, in em units */
  stemBottomYEm: number;
  /** Measured stroke thickness of the glyph's main stem, in em units */
  stemThicknessEm: number;
  /** Advance width of the glyph as measured by canvas, in em units */
  advanceEm: number;
}

export interface ItiInkMetrics {
  iProfile: GlyphInkProfile;
  tProfile: GlyphInkProfile;
}

export interface JoinPoint {
  x: number;
  y: number;
}

export interface CalligraphicJoinSegment {
  start: JoinPoint;
  end: JoinPoint;
  startThickness: number;
  endThickness: number;
}

export interface ItiJoinPaths {
  iToTPath: string;
  tToIPath: string;
}

const DEFAULT_EXIT_SLOPE = -1.35; // ~53.5 deg upward-right calligraphic upstroke
const MIN_EXIT_SLOPE = -1.75; // ~60.3 deg max steepness
const MAX_EXIT_SLOPE = -0.45; // ~24.2 deg min steepness

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Pure pixel-alpha analyzer for a single rendered glyph bitmap.
 * Walks bottom-up from the true baseline ink (guaranteed to be inside the main stem,
 * never inside the 'i' dot) so it accurately locates:
 * - the exact top-left solid-ink beginning of the 'i' stem (strictly below the dot gap),
 * - the exact main stem centerline (baseline x + italic slant dx/dy) isolated below 't' crossbar,
 * - the exact bottom-right foot exit anchor, exit angle (dy/dx), and perpendicular thickness.
 */
export function analyzeGlyphInkBuffer(
  alphaAt: (x: number, y: number) => number,
  width: number,
  height: number,
  originX: number,
  baselineY: number,
  fontSizePx: number,
  advancePx: number,
  kind: 'i' | 't',
): GlyphInkProfile {
  let minY = height;
  let maxY = -1;
  let minX = width;
  let maxX = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (alphaAt(x, y) >= 48) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  // Graceful fallback if buffer is blank (e.g., non-canvas environment)
  if (maxY < minY || maxX < minX || fontSizePx <= 0) {
    const advEm = advancePx > 0 && fontSizePx > 0 ? advancePx / fontSizePx : kind === 't' ? 0.34 : 0.24;
    return {
      footXEm: advEm * 0.64,
      footYEm: -0.03,
      footExitSlope: DEFAULT_EXIT_SLOPE,
      hasExitTail: false,
      footThicknessEm: 0.048,
      stemBeginningXEm: advEm * 0.36,
      stemBeginningYEm: kind === 't' ? -0.42 : -0.36,
      stemBaselineXEm: advEm * 0.45,
      stemSlant: 0,
      stemTopYEm: kind === 't' ? -0.58 : -0.40,
      stemBottomYEm: -0.02,
      stemThicknessEm: 0.088,
      advanceEm: advEm,
    };
  }

  // Helper: scan row y and return the leftmost contiguous ink run [runMinX, runMaxX]
  const findLeftmostRun = (y: number, threshold = 48): { minX: number; maxX: number } | null => {
    let rMin = -1;
    let rMax = -1;
    for (let x = minX; x <= maxX; x += 1) {
      if (alphaAt(x, y) >= threshold) {
        if (rMin < 0) rMin = x;
        rMax = x;
      } else if (rMin >= 0) {
        break;
      }
    }
    return rMin >= 0 ? { minX: rMin, maxX: rMax } : null;
  };

  // Helper: check if row y has any ink across [minX, maxX]
  const rowHasInk = (y: number, threshold = 48): boolean => {
    for (let x = minX; x <= maxX; x += 1) {
      if (alphaAt(x, y) >= threshold) return true;
    }
    return false;
  };

  // 1. Locate trueStemTopY by walking BOTTOM-UP from maxY (always inside the stem).
  // For 'i', walking upward from maxY stops cleanly at the blank gap separating the stem from the dot,
  // regardless of how high the dot sits or how short the x-height stem is (e.g. Viner Hand ITC).
  let stemTopY = minY;
  if (kind === 'i') {
    let y = maxY;
    while (y >= minY && rowHasInk(y, 40)) {
      y -= 1;
    }
    stemTopY = Math.min(maxY, y + 1);
  }

  const stemHeight = Math.max(1, maxY - stemTopY);

  // 2. Fit the main stem centerline (x_center(y) = x0 + stemSlant * (y - baselineY))
  // strictly inside the clean middle of the REAL stem (below 'i' top serif / 't' crossbar, above foot tail).
  let bandTopY: number;
  let bandBotY: number;

  if (kind === 't') {
    // Detect 't' crossbar bottom by finding the widest horizontal span in the upper 55% of 't'
    const upperLimitY = Math.floor(stemTopY + stemHeight * 0.55);
    let maxSpan = 0;
    let crossbarPeakY = Math.floor(stemTopY + stemHeight * 0.34);
    for (let y = stemTopY; y <= upperLimitY; y += 1) {
      let rMin = width;
      let rMax = -1;
      for (let x = minX; x <= maxX; x += 1) {
        if (alphaAt(x, y) >= 64) {
          if (x < rMin) rMin = x;
          if (x > rMax) rMax = x;
        }
      }
      if (rMax >= rMin && rMax - rMin + 1 > maxSpan) {
        maxSpan = rMax - rMin + 1;
        crossbarPeakY = y;
      }
    }
    // Start strictly below the crossbar peak and end strictly above the bottom foot
    bandTopY = Math.min(maxY, Math.max(crossbarPeakY + Math.ceil(stemHeight * 0.10), Math.floor(stemTopY + stemHeight * 0.50)));
    bandBotY = Math.min(maxY, Math.ceil(stemTopY + stemHeight * 0.72));
  } else {
    // For 'i', sample strictly inside the clean middle of the stem (26%..72% below trueStemTopY)
    bandTopY = Math.min(maxY, Math.floor(stemTopY + stemHeight * 0.26));
    bandBotY = Math.min(maxY, Math.ceil(stemTopY + stemHeight * 0.72));
  }

  const stemSamples: Array<{ y: number; cx: number; w: number }> = [];
  for (let y = bandTopY; y <= bandBotY; y += 1) {
    const run = findLeftmostRun(y, 64);
    if (run) {
      stemSamples.push({
        y,
        cx: (run.minX + run.maxX) * 0.5,
        w: run.maxX - run.minX + 1,
      });
    }
  }

  let avgStemWidth = fontSizePx * 0.088;
  let stemBaselineX = (minX + maxX) * 0.5;
  let stemSlant = 0;

  if (stemSamples.length > 0) {
    avgStemWidth = stemSamples.reduce((acc, s) => acc + s.w, 0) / stemSamples.length;
    const meanY = stemSamples.reduce((acc, s) => acc + s.y, 0) / stemSamples.length;
    const meanX = stemSamples.reduce((acc, s) => acc + s.cx, 0) / stemSamples.length;

    let num = 0;
    let den = 0;
    for (const s of stemSamples) {
      const dy = s.y - meanY;
      num += dy * (s.cx - meanX);
      den += dy * dy;
    }
    if (den > 1e-3) {
      stemSlant = clamp(num / den, -0.40, 0.20);
    }
    stemBaselineX = meanX + stemSlant * (baselineY - meanY);
  }

  // 3. Locate the exact solid-ink BEGINNING (top-left entry) of the stem.
  // For 'i': scan the top 24% of the real stem (strictly below the dot gap) to find its leftmost
  // solid ink entry point (e.g. top-left calligraphic entry hook/serif of 'i'), embedded cleanly into ink.
  const entryBandStartY = Math.min(maxY, Math.floor(stemTopY + Math.max(1, stemHeight * 0.06)));
  const entryBandEndY = Math.min(maxY, Math.ceil(stemTopY + Math.max(3, stemHeight * 0.24)));

  let bestEntryY = Math.round((entryBandStartY + entryBandEndY) * 0.5);
  let bestEntryMinX = width;
  let bestEntryMaxX = -1;

  for (let y = entryBandStartY; y <= entryBandEndY; y += 1) {
    const run = findLeftmostRun(y, 64);
    if (run && run.minX < bestEntryMinX) {
      bestEntryMinX = run.minX;
      bestEntryMaxX = run.maxX;
      bestEntryY = y;
    }
  }

  let stemBeginningX = stemBaselineX + stemSlant * (bestEntryY - baselineY);
  let stemBeginningY = bestEntryY;

  if (bestEntryMaxX >= bestEntryMinX) {
    const runW = bestEntryMaxX - bestEntryMinX + 1;
    // Embed cleanly into the left-center of the beginning stroke so there is zero gap or overhang
    stemBeginningX = bestEntryMinX + Math.min(runW * 0.48, avgStemWidth * 0.44);
    stemBeginningY = bestEntryY;
  }

  // 4. Analyze the bottom-right foot columns strictly inside the bottom 36% of stemHeight
  // to detect a rising exit tail and measure its exact exit angle (dy/dx), anchor, and thickness.
  const footTopY = Math.max(stemTopY, Math.floor(maxY - stemHeight * 0.36));

  interface FootCol {
    x: number;
    centerY: number;
    maxY: number;
    vertThickness: number;
  }

  const footCols: FootCol[] = [];
  for (let x = minX; x <= maxX; x += 1) {
    let wSum = 0;
    let wySum = 0;
    let colMaxY = -1;
    let inRun = false;
    for (let y = maxY; y >= footTopY; y -= 1) {
      const a = alphaAt(x, y);
      if (a >= 36) {
        inRun = true;
        const w = a / 255;
        wSum += w;
        wySum += w * y;
        if (colMaxY < 0) colMaxY = y;
      } else if (inRun) {
        break;
      }
    }
    if (wSum >= 0.8 && colMaxY >= 0) {
      footCols.push({
        x,
        centerY: wySum / wSum,
        maxY: colMaxY,
        vertThickness: wSum,
      });
    }
  }

  const stemThicknessEm = clamp(avgStemWidth / fontSizePx, 0.045, 0.13);
  let footX = stemBaselineX + avgStemWidth * 0.35;
  let footY = maxY - Math.max(1.5, fontSizePx * 0.025);
  let footExitSlope = DEFAULT_EXIT_SLOPE;
  let hasExitTail = false;
  let footThicknessPx = avgStemWidth * 0.50;

  if (footCols.length > 0) {
    let turnIdx = 0;
    for (let idx = 0; idx < footCols.length; idx += 1) {
      if (footCols[idx].maxY >= maxY - 1) {
        turnIdx = idx;
      }
    }

    // Pure tail columns lie strictly to the right of both the turning point and the slanted stem's right edge
    const tailCols = footCols.slice(turnIdx + 1).filter((c) => {
      if (c.vertThickness < 1.0) return false;
      const stemRightAtY =
        stemBaselineX + stemSlant * (c.centerY - baselineY) + avgStemWidth * 0.48;
      return c.x > stemRightAtY;
    });
    const minTailSpanPx = Math.max(3, fontSizePx * 0.03);
    const minRisePx = Math.max(2, fontSizePx * 0.018);

    if (
      tailCols.length >= 3 &&
      tailCols[tailCols.length - 1].x - tailCols[0].x >= minTailSpanPx &&
      tailCols[0].centerY - tailCols[tailCols.length - 1].centerY >= minRisePx
    ) {
      const meanX = tailCols.reduce((acc, c) => acc + c.x, 0) / tailCols.length;
      const meanY = tailCols.reduce((acc, c) => acc + c.centerY, 0) / tailCols.length;

      let num = 0;
      let den = 0;
      for (const c of tailCols) {
        const dx = c.x - meanX;
        num += dx * (c.centerY - meanY);
        den += dx * dx;
      }

      if (den > 1e-3 && num < 0) {
        const rawSlope = num / den;
        footExitSlope = clamp(rawSlope, MIN_EXIT_SLOPE, MAX_EXIT_SLOPE);
        hasExitTail = true;

        // Anchor ~68% along the tail so we sit cleanly inside solid tail ink on the fitted centerline
        const anchorIdx = Math.min(tailCols.length - 1, Math.floor(tailCols.length * 0.68));
        const anchorCol = tailCols[anchorIdx];
        footX = anchorCol.x;
        footY = meanY + rawSlope * (footX - meanX);

        const cosTheta = 1 / Math.sqrt(1 + footExitSlope * footExitSlope);
        const avgTailVert =
          tailCols.reduce((acc, c) => acc + c.vertThickness, 0) / tailCols.length;
        footThicknessPx = clamp(
          avgTailVert * cosTheta,
          avgStemWidth * 0.36,
          avgStemWidth * 0.68,
        );
      }
    }

    if (!hasExitTail) {
      // Blunt/teardrop foot (e.g. Aladin): anchor cleanly inside bottom-right of foot ink
      const lastCol = footCols[footCols.length - 1];
      const insetPx = Math.max(1.5, fontSizePx * 0.024);
      const targetX = lastCol.x - insetPx;
      let bestCol = lastCol;
      let bestDist = Infinity;
      for (const c of footCols) {
        const d = Math.abs(c.x - targetX);
        if (d < bestDist) {
          bestDist = d;
          bestCol = c;
        }
      }
      footX = bestCol.x;
      footY = Math.min(bestCol.centerY, maxY - Math.max(2, avgStemWidth * 0.38));
      footThicknessPx = avgStemWidth * 0.48;
    }
  }

  return {
    footXEm: (footX - originX) / fontSizePx,
    footYEm: (footY - baselineY) / fontSizePx,
    footExitSlope,
    hasExitTail,
    footThicknessEm: clamp(footThicknessPx / fontSizePx, 0.024, 0.09),
    stemBeginningXEm: (stemBeginningX - originX) / fontSizePx,
    stemBeginningYEm: (stemBeginningY - baselineY) / fontSizePx,
    stemBaselineXEm: (stemBaselineX - originX) / fontSizePx,
    stemSlant,
    stemTopYEm: (stemTopY - baselineY) / fontSizePx,
    stemBottomYEm: (maxY - baselineY) / fontSizePx,
    stemThicknessEm,
    advanceEm: advancePx > 0 ? advancePx / fontSizePx : (maxX - minX + 1) / fontSizePx,
  };
}

/**
 * Computes the exact collinear (zero-angle-change) segment extending from the bottom-right foot
 * of Glyph A along `slope` (dy/dx < 0) directly into Glyph B's slanted stem centerline.
 */
export function computeCollinearJoin(
  start: JoinPoint,
  slope: number,
  nextStemOriginX: number,
  baselineY: number,
  fontSize: number,
  nextProfile: GlyphInkProfile,
  startThickness: number,
  endThickness: number = startThickness * 0.92,
): CalligraphicJoinSegment {
  const m = clamp(slope, MIN_EXIT_SLOPE, MAX_EXIT_SLOPE);
  const bBaseX = nextStemOriginX + nextProfile.stemBaselineXEm * fontSize;
  const slant = nextProfile.stemSlant;

  const denom = 1 - m * slant;
  let hitY: number;
  if (Math.abs(denom) > 0.15) {
    hitY = (start.y + m * (bBaseX - slant * baselineY - start.x)) / denom;
  } else {
    hitY = baselineY + (nextProfile.stemTopYEm + nextProfile.stemBottomYEm) * 0.5 * fontSize;
  }

  const minAllowedY = baselineY + nextProfile.stemTopYEm * fontSize + Math.max(1.5, endThickness * 0.65);
  const maxAllowedY = baselineY + nextProfile.stemBottomYEm * fontSize - Math.max(2, endThickness * 0.95);
  const clampedY =
    minAllowedY <= maxAllowedY
      ? clamp(hitY, minAllowedY, maxAllowedY)
      : (minAllowedY + maxAllowedY) * 0.5;

  const hitX = bBaseX + slant * (clampedY - baselineY);

  return {
    start,
    end: { x: hitX, y: clampedY },
    startThickness,
    endThickness,
  };
}

/**
 * Computes a direct anchor-to-anchor segment connecting the verified bottom-right foot of 't'
 * directly into the verified solid-ink beginning (top-left entry) of the second 'i'.
 */
export function computeAnchorJoin(
  start: JoinPoint,
  end: JoinPoint,
  startThickness: number,
  endThickness: number = startThickness * 0.9,
): CalligraphicJoinSegment {
  return {
    start,
    end,
    startThickness,
    endThickness,
  };
}

/**
 * Builds a smooth, organic, hand-inked calligraphic SVG stroke connecting `start` to `end`
 * along a constant straight axis (zero bend or kink). Uses smooth cubic Bezier edges with a
 * subtle concave nib-pen waist (fuller where it merges out of the foot and blends into the next
 * glyph, delicately slimmer across the open gap) and soft rounded ends embedded inside solid ink
 * so there are never blocky corners, steps, or visible gaps.
 */
export function buildNaturalCalligraphicJoinPath(
  start: JoinPoint,
  end: JoinPoint,
  startThickness: number,
  endThickness: number = startThickness * 0.92,
): string {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.01) {
    return '';
  }

  // Unit direction vector along the straight centerline and unit perpendicular normal
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  // Tuck slightly into solid ink at both ends along the exact same stroke angle
  const leadIn = startThickness * 0.28;
  const leadOut = endThickness * 0.28;
  const sx = start.x - ux * leadIn;
  const sy = start.y - uy * leadIn;
  const ex = end.x + ux * leadOut;
  const ey = end.y + uy * leadOut;

  const totalLen = Math.hypot(ex - sx, ey - sy);
  const m1x = sx + ux * (totalLen * 0.34);
  const m1y = sy + uy * (totalLen * 0.34);
  const m2x = sx + ux * (totalLen * 0.66);
  const m2y = sy + uy * (totalLen * 0.66);

  // Subtle organic calligraphic waist: smoothly flares into both glyphs, tapers delicately mid-stroke
  const halfStart = startThickness * 0.54;
  const halfMid = ((startThickness + endThickness) * 0.5) * 0.38;
  const halfEnd = endThickness * 0.50;

  // Rounded cap tip extensions along the exact stroke axis
  const endCapX = ex + ux * (halfEnd * 0.55);
  const endCapY = ey + uy * (halfEnd * 0.55);
  const startCapX = sx - ux * (halfStart * 0.55);
  const startCapY = sy - uy * (halfStart * 0.55);

  const f = (n: number) => n.toFixed(2);

  return [
    `M ${f(sx + nx * halfStart)} ${f(sy + ny * halfStart)}`,
    `C ${f(m1x + nx * halfMid)} ${f(m1y + ny * halfMid)}, ${f(m2x + nx * halfMid)} ${f(m2y + ny * halfMid)}, ${f(ex + nx * halfEnd)} ${f(ey + ny * halfEnd)}`,
    `Q ${f(endCapX)} ${f(endCapY)}, ${f(ex - nx * halfEnd)} ${f(ey - ny * halfEnd)}`,
    `C ${f(m2x - nx * halfMid)} ${f(m2y - ny * halfMid)}, ${f(m1x - nx * halfMid)} ${f(m1y - ny * halfMid)}, ${f(sx - nx * halfStart)} ${f(sy - ny * halfStart)}`,
    `Q ${f(startCapX)} ${f(startCapY)}, ${f(sx + nx * halfStart)} ${f(sy + ny * halfStart)}`,
    'Z',
  ].join(' ');
}

const inkMetricsCache = new Map<string, ItiInkMetrics>();

/**
 * Measures the actual rendered ink pixels of 'i' and 't' in the browser's active
 * resolved font (e.g. genuine Viner Hand ITC on Windows or Aladin fallback on Linux/macOS),
 * caching per font declaration and font-load status for sub-millisecond reuse across wordmarks.
 */
export function measureFontItiInkMetrics(fontFamily: string, fontWeight = '400'): ItiInkMetrics {
  const fontsStatus = typeof document !== 'undefined' && document.fonts ? document.fonts.status : 'loaded';
  const cacheKey = `${fontsStatus}|${fontWeight}|${fontFamily}`;
  const cached = inkMetricsCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const measureSingle = (char: 'i' | 't'): GlyphInkProfile => {
    const fontSize = 120;
    const width = 200;
    const height = 220;
    const originX = 48;
    const baselineY = 152;

    if (typeof document === 'undefined') {
      return analyzeGlyphInkBuffer(() => 0, width, height, originX, baselineY, fontSize, 0, char);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return analyzeGlyphInkBuffer(() => 0, width, height, originX, baselineY, fontSize, 0, char);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    const advancePx = ctx.measureText(char).width;
    ctx.fillText(char, originX, baselineY);

    const imageData = ctx.getImageData(0, 0, width, height).data;
    const alphaAt = (x: number, y: number) => imageData[(y * width + x) * 4 + 3];

    return analyzeGlyphInkBuffer(
      alphaAt,
      width,
      height,
      originX,
      baselineY,
      fontSize,
      advancePx,
      char,
    );
  };

  const metrics: ItiInkMetrics = {
    iProfile: measureSingle('i'),
    tProfile: measureSingle('t'),
  };

  inkMetricsCache.set(cacheKey, metrics);
  return metrics;
}
