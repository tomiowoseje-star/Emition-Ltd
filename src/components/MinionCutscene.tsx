import { useEffect, useRef, useState } from 'react';
import { resolveAssetUrl } from '../utils/assets';
import {
  CUTSCENE_PEAK_YELLOW_START_MS,
  CUTSCENE_TOTAL_MS,
  EIGHT_MINIONS,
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
  SQUARE_CROWD,
  TORCH_CENTER_ORIGIN,
  WIRE_NETWORK,
  WIRE_TOPOLOGY,
  computeCutsceneState,
  extractSimplifiedBuildingBoundaries,
  getActiveBlackGaps,
  getActiveWireAdjoiners,
  getActiveWireSegments,
  type CutsceneStage,
} from '../utils/cutsceneScene';

interface MinionCutsceneProps {
  active: boolean;
  onReachWhiteout: () => void;
  onComplete: () => void;
}

const AERIAL_IMAGE_SRC = resolveAssetUrl(
  'src/assets/images/manchester_500m_aerial_1795885239211.jpg',
);

const PIXEL_W = 1200;
const PIXEL_H = 676;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  c1: readonly [number, number, number],
  c2: readonly [number, number, number],
  t: number,
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r},${g},${b})`;
}

/**
 * Pre-renders the aerial photograph into electric spark-matched Blue Matrix code:
 * crisp 3x4 pixel-bitmask `0` and `1` glyphs on a 4x5 grid (300x135) matching the torch's
 * cyan-blue spark (#0EA5E9 / #00D8FF / #7DEBFF / #E0F8FF) while streets stay deep obsidian-blue void.
 */
function buildBlueMatrixDigitBuffer(
  img: HTMLImageElement,
  variant: 0 | 1,
): HTMLCanvasElement {
  const cols = Math.floor(MATRIX_BUFFER_WIDTH / MATRIX_CELL_W);
  const rows = Math.floor(MATRIX_BUFFER_HEIGHT / MATRIX_CELL_H);

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols;
  sampleCanvas.height = rows;
  const sCtx = sampleCanvas.getContext('2d');

  const out = document.createElement('canvas');
  out.width = MATRIX_BUFFER_WIDTH;
  out.height = MATRIX_BUFFER_HEIGHT;
  const oCtx = out.getContext('2d');
  if (!oCtx || !sCtx) return out;

  sCtx.drawImage(img, 0, 0, cols, rows);
  const data = sCtx.getImageData(0, 0, cols, rows).data;

  // Deep electric-night void matching the spark background
  oCtx.fillStyle = '#01060D';
  oCtx.fillRect(0, 0, MATRIX_BUFFER_WIDTH, MATRIX_BUFFER_HEIGHT);

  // Crisp architectural silhouette relief beneath the spark-blue 0s & 1s
  oCtx.save();
  oCtx.globalAlpha = 0.36;
  oCtx.filter = 'grayscale(100%) contrast(2.1) brightness(0.9)';
  oCtx.drawImage(img, 0, 0, MATRIX_BUFFER_WIDTH, MATRIX_BUFFER_HEIGHT);
  oCtx.restore();

  oCtx.fillStyle = 'rgba(1, 16, 56, 0.68)';
  oCtx.fillRect(0, 0, MATRIX_BUFFER_WIDTH, MATRIX_BUFFER_HEIGHT);

  const outImg = oCtx.getImageData(
    0,
    0,
    MATRIX_BUFFER_WIDTH,
    MATRIX_BUFFER_HEIGHT,
  );
  const outData = outImg.data;

  const getLuma = (c: number, r: number): number => {
    const cc = Math.max(0, Math.min(cols - 1, c));
    const rr = Math.max(0, Math.min(rows - 1, r));
    const idx = (rr * cols + cc) * 4;
    return (
      (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
    );
  };

  for (let r = 0; r < rows; r++) {
    const baseY = r * MATRIX_CELL_H;
    for (let c = 0; c < cols; c++) {
      const luma = getLuma(c, r);
      const edgeX = Math.abs(luma - getLuma(c + 1, r));
      const edgeY = Math.abs(luma - getLuma(c, r + 1));
      const edge = Math.min(1, (edgeX + edgeY) * 3.4);

      // Keep uniform dark street shadows void so fine building contours and rooftops pop sharply
      if (luma < 0.3 && edge < 0.18) {
        continue;
      }

      const contrastLuma = Math.max(0, (luma - 0.25) / 0.75);
      const energy = Math.min(1, contrastLuma * 0.85 + edge * 0.9);
      if (energy < 0.15) {
        continue;
      }

      let h =
        (Math.imul(c + 11, 374761393) +
          Math.imul(r + 23, 668265263) +
          Math.imul(variant + 1, 1442695041)) >>>
        0;
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      const bitIndex = (h >>> 16) & 1;

      let tier = 0;
      if (edge > 0.32 || energy > 0.78) {
        tier = (h & 3) === 0 ? 4 : 3;
      } else if (energy > 0.5) {
        tier = 2;
      } else if (energy > 0.28) {
        tier = 1;
      }

      const [cr, cg, cb] = MATRIX_BLUE_PALETTE[tier];
      const glyph = bitIndex === 1 ? MATRIX_GLYPH_1 : MATRIX_GLYPH_0;
      const baseX = c * MATRIX_CELL_W;

      for (let py = 0; py < glyph.length; py++) {
        const rowOffset = (baseY + py) * MATRIX_BUFFER_WIDTH;
        const gRow = glyph[py];
        for (let px = 0; px < 3; px++) {
          if (gRow[px]) {
            const p = (rowOffset + baseX + px) * 4;
            outData[p] = cr;
            outData[p + 1] = cg;
            outData[p + 2] = cb;
            outData[p + 3] = 255;
          }
        }
      }
    }
  }

  oCtx.putImageData(outImg, 0, 0);
  return out;
}

/**
 * Drastically simplifies the aerial view during sparks into pure empty-black
 * interiors and pure black background, leaving ONLY crisp white outer building boundaries.
 */
function buildSimplifiedBuildingOutlineBuffer(
  img: HTMLImageElement,
): HTMLCanvasElement {
  const gridW = 600;
  const gridH = 338;

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = gridW;
  sampleCanvas.height = gridH;
  const sCtx = sampleCanvas.getContext('2d');

  const out = document.createElement('canvas');
  out.width = PIXEL_W;
  out.height = PIXEL_H;
  const oCtx = out.getContext('2d');
  if (!oCtx || !sCtx) return out;

  sCtx.drawImage(img, 0, 0, gridW, gridH);
  const raw = sCtx.getImageData(0, 0, gridW, gridH).data;
  const lumaGrid = new Float32Array(gridW * gridH);
  for (let i = 0; i < gridW * gridH; i++) {
    const p = i * 4;
    lumaGrid[i] =
      (0.299 * raw[p] + 0.587 * raw[p + 1] + 0.114 * raw[p + 2]) / 255;
  }

  const outlines = extractSimplifiedBuildingBoundaries(lumaGrid, gridW, gridH);

  // Pure empty black background and pure empty black inside every building
  oCtx.fillStyle = '#000000';
  oCtx.fillRect(0, 0, PIXEL_W, PIXEL_H);

  // Only the simplified outer boundaries of buildings rendered as crisp continuous white lines
  oCtx.fillStyle = '#FFFFFF';
  for (let y = 0; y < gridH; y++) {
    const row = y * gridW;
    for (let x = 0; x < gridW; x++) {
      if (outlines[row + x] === 1) {
        oCtx.fillRect(x * 2, y * 2, 2, 2);
      }
    }
  }

  return out;
}

function drawFallbackSquare(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, PIXEL_W, PIXEL_H);

  ctx.fillStyle = '#383838';
  ctx.fillRect(
    Math.round(PIXEL_W * 0.415),
    Math.round(PIXEL_H * 0.365),
    Math.round(PIXEL_W * 0.165),
    Math.round(PIXEL_H * 0.31),
  );

  ctx.fillStyle = '#2A2A2A';
  ctx.fillRect(
    0,
    Math.round(PIXEL_H * 0.635),
    Math.round(PIXEL_W * 0.44),
    Math.round(PIXEL_H * 0.045),
  );

  ctx.fillStyle = '#6B6B6B';
  ctx.beginPath();
  ctx.arc(PIXEL_W * 0.505, PIXEL_H * 0.5, PIXEL_H * 0.068, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#A6A6A6';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTopDownPedestrian500m(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  shade: number,
  sparkIntensity: number,
) {
  const x = Math.round(px);
  const y = Math.round(py);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(x, y + 1, 2, 2);

  const shoulderTone = Math.max(40, Math.min(220, shade));
  ctx.fillStyle =
    sparkIntensity > 0.05
      ? mixRgb(
          [shoulderTone, shoulderTone, shoulderTone],
          [0, 216, 255],
          sparkIntensity * 0.9,
        )
      : `rgb(${shoulderTone},${shoulderTone},${shoulderTone})`;
  ctx.fillRect(x - 1, y, 3, 2);

  const headTone = Math.min(248, shoulderTone + 35);
  ctx.fillStyle =
    sparkIntensity > 0.05
      ? mixRgb([headTone, headTone, headTone], [224, 248, 255], sparkIntensity)
      : `rgb(${headTone},${headTone},${headTone})`;
  ctx.fillRect(x, y, 1, 1);
}

function drawTopDownMinion500m(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  facingRad: number,
  opts: {
    hasTorch?: boolean;
    walking?: boolean;
    cheering?: boolean;
    torchBlueRatio?: number;
    sparkIntensity?: number;
    elapsedMs: number;
  },
) {
  const x = Math.round(px);
  const y = Math.round(py);
  const bob = opts.walking ? Math.round(Math.sin(opts.elapsedMs * 0.024)) : 0;
  const spark = opts.sparkIntensity ?? 0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(x - 2, y, 6, 5);

  ctx.fillStyle =
    spark > 0.05 ? mixRgb([74, 74, 74], [14, 165, 233], spark) : '#4A4A4A';
  ctx.fillRect(x - 2, y - 1 + bob, 5, 3);

  ctx.fillStyle =
    spark > 0.05 ? mixRgb([214, 214, 214], [125, 235, 255], spark) : '#D6D6D6';
  if (opts.cheering) {
    ctx.fillRect(x - 3, y - 2, 1, 2);
    ctx.fillRect(x + 3, y - 2, 1, 2);
  }

  ctx.fillStyle =
    spark > 0.05 ? mixRgb([236, 236, 236], [224, 248, 255], spark) : '#ECECEC';
  ctx.fillRect(x - 1, y - 2 + bob, 3, 3);

  const lookX = Math.round(Math.cos(facingRad));
  ctx.fillStyle = '#141414';
  ctx.fillRect(x - 1, y - 1 + bob, 3, 1);
  ctx.fillStyle = spark > 0.05 ? '#7DEBFF' : '#FFFFFF';
  ctx.fillRect(x + (lookX < 0 ? -1 : 1), y - 1 + bob, 1, 1);

  if (opts.hasTorch) {
    const torchX = x + 4;
    const torchY = y - 1 + bob;
    const blueRatio = opts.torchBlueRatio ?? 0;

    ctx.fillStyle = '#A8A8A8';
    ctx.fillRect(torchX - 1, torchY, 1, 2);

    const flicker = Math.round(Math.sin(opts.elapsedMs * 0.045));
    const outerColor = mixRgb([255, 245, 173], [0, 216, 255], blueRatio);
    const coreColor = mixRgb([255, 255, 255], [224, 248, 255], blueRatio);

    ctx.fillStyle = outerColor;
    ctx.fillRect(torchX - 1, torchY - 4 + flicker, 4, 4);
    ctx.fillStyle = coreColor;
    ctx.fillRect(torchX, torchY - 4 + flicker, 2, 3);
    ctx.fillRect(torchX, torchY - 5 + flicker, 1, 2);

    if (blueRatio > 0.25 || spark > 0.1) {
      const arcAlpha = Math.max(spark, blueRatio * 0.75);
      // Use standard crisp electric arcs in Matrix mode; 400% burst reserved for wireframe mode
      const useScaledBurst = SPARK_VISUAL_MODE === 'wireframe';
      const sparkScale =
        useScaledBurst && spark > 0.1
          ? 1 + SPARK_SIZE_INCREASE_RATIO * spark
          : 1;

      if (useScaledBurst && spark > 0.1) {
        const burstRadius = Math.round(28 * sparkScale);
        const burstGrad = ctx.createRadialGradient(
          torchX + 1,
          torchY - 2 + bob,
          2,
          torchX + 1,
          torchY - 2 + bob,
          burstRadius,
        );
        burstGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * spark})`);
        burstGrad.addColorStop(0.25, `rgba(125, 235, 255, ${0.72 * spark})`);
        burstGrad.addColorStop(0.6, `rgba(14, 165, 233, ${0.28 * spark})`);
        burstGrad.addColorStop(1, 'rgba(0, 150, 255, 0)');
        ctx.fillStyle = burstGrad;
        ctx.fillRect(
          torchX + 1 - burstRadius,
          torchY - 2 + bob - burstRadius,
          burstRadius * 2,
          burstRadius * 2,
        );

        const coreSize = Math.round(4 * sparkScale);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(
          torchX + 1 - Math.floor(coreSize / 2),
          torchY - 2 + bob - Math.floor(coreSize / 2),
          coreSize,
          coreSize,
        );
      }

      const arcCount = spark > 0.1 ? (useScaledBurst ? 8 : 5) : 2;
      const drawArcs = (stroke: string, width: number) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = 0; i < arcCount; i++) {
          const angle = opts.elapsedMs * 0.02 + i * ((Math.PI * 2) / arcCount);
          const baseLen = spark > 0.1 ? 14 + (i % 3) * 7 : 6 + (i % 2) * 3;
          const len = baseLen * sparkScale;
          const midX =
            torchX +
            1 +
            Math.cos(angle) * (len * 0.5) +
            Math.sin(opts.elapsedMs * 0.1 + i) * 3 * sparkScale;
          const midY =
            torchY -
            2 +
            bob +
            Math.sin(angle) * (len * 0.5) -
            Math.cos(opts.elapsedMs * 0.1 + i) * 3 * sparkScale;
          const endX = torchX + 1 + Math.cos(angle) * len;
          const endY = torchY - 2 + bob + Math.sin(angle) * len;

          ctx.moveTo(torchX + 1, torchY - 2 + bob);
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);

          if (useScaledBurst && spark > 0.1 && i % 2 === 0) {
            const branchAngle = angle + 0.48;
            ctx.moveTo(midX, midY);
            ctx.lineTo(
              midX + Math.cos(branchAngle) * (len * 0.42),
              midY + Math.sin(branchAngle) * (len * 0.42),
            );
          }
        }
        ctx.stroke();
      };

      drawArcs(
        useScaledBurst
          ? `rgba(56, 210, 255, ${arcAlpha})`
          : `rgba(125, 235, 255, ${arcAlpha})`,
        useScaledBurst && spark > 0.1 ? 3.8 : 1.2,
      );
      if (useScaledBurst && spark > 0.1) {
        drawArcs(`rgba(255, 255, 255, ${Math.min(1, spark * 1.1)})`, 1.5);
      }
    }
  }
}

function drawBlueMatrixStreamPulse(
  ctx: CanvasRenderingContext2D,
  sparkIntensity: number,
  elapsedMs: number,
) {
  ctx.save();
  ctx.fillStyle = `rgba(48, 110, 182, ${Math.min(0.88, sparkIntensity * 0.88)})`;

  // Restored 3x4 pixel micro-digit lead highlights cascading down columns during each Matrix spark
  const colStep = 48;
  const speed = elapsedMs * 0.85;
  for (let gx = 16; gx < PIXEL_W; gx += colStep) {
    const headY = Math.floor((speed + gx * 1.7) % PIXEL_H);
    const isOne = ((gx + Math.floor(elapsedMs / 34)) & 1) === 0;
    if (isOne) {
      ctx.fillRect(gx + 1, headY, 1, 4);
      ctx.fillRect(gx, headY + 1, 1, 1);
      ctx.fillRect(gx, headY + 3, 3, 1);
    } else {
      ctx.fillRect(gx, headY, 3, 1);
      ctx.fillRect(gx, headY + 1, 1, 2);
      ctx.fillRect(gx + 2, headY + 1, 1, 2);
      ctx.fillRect(gx, headY + 3, 3, 1);
    }
  }

  ctx.restore();
}

function drawSprawlingBlueWires(
  ctx: CanvasRenderingContext2D,
  progress: number,
  elapsedMs: number,
) {
  if (progress <= 0) return;

  const activeSegments = getActiveWireSegments(WIRE_NETWORK, progress);
  if (activeSegments.length === 0) return;

  const activeAdjoiners = getActiveWireAdjoiners(WIRE_TOPOLOGY, progress);
  const activeBlackGaps = getActiveBlackGaps(WIRE_TOPOLOGY, progress);

  const originPxX = Math.round(TORCH_CENTER_ORIGIN.x * PIXEL_W) + 4;
  const originPxY = Math.round(TORCH_CENTER_ORIGIN.y * PIXEL_H) - 1;
  const pulse = 0.82 + 0.18 * Math.sin(elapsedMs * 0.032);

  ctx.save();
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // Pass 1: Soft sprawling electric-blue aura along every right-angle wire
  ctx.strokeStyle = `rgba(0, 150, 255, ${0.34 * pulse})`;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  for (const seg of activeSegments) {
    ctx.moveTo(Math.round(seg.x1 * PIXEL_W), Math.round(seg.y1 * PIXEL_H));
    ctx.lineTo(Math.round(seg.x2 * PIXEL_W), Math.round(seg.y2 * PIXEL_H));
  }
  ctx.stroke();

  // Pass 2: Main electric-blue wire trunks & orthogonal branches
  ctx.strokeStyle = `rgba(34, 197, 255, ${0.96 * pulse})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (const seg of activeSegments) {
    if (seg.tier === 0) {
      ctx.moveTo(Math.round(seg.x1 * PIXEL_W), Math.round(seg.y1 * PIXEL_H));
      ctx.lineTo(Math.round(seg.x2 * PIXEL_W), Math.round(seg.y2 * PIXEL_H));
    }
  }
  ctx.stroke();

  ctx.strokeStyle = `rgba(14, 165, 233, ${0.9 * pulse})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const seg of activeSegments) {
    if (seg.tier > 0) {
      ctx.moveTo(Math.round(seg.x1 * PIXEL_W), Math.round(seg.y1 * PIXEL_H));
      ctx.lineTo(Math.round(seg.x2 * PIXEL_W), Math.round(seg.y2 * PIXEL_H));
    }
  }
  ctx.stroke();

  // Pass 3: ~10% intermittent black line segments cutting cleanly across the blue wires
  if (activeBlackGaps.length > 0) {
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#030508';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (const gap of activeBlackGaps) {
      ctx.moveTo(Math.round(gap.x1 * PIXEL_W), Math.round(gap.y1 * PIXEL_H));
      ctx.lineTo(Math.round(gap.x2 * PIXEL_W), Math.round(gap.y2 * PIXEL_H));
    }
    ctx.stroke();
    ctx.lineCap = 'square';
  }

  // Pass 4: Crisp white adjoiners connecting varying lengths of blue wires (75% at right angles, 25% inline)
  if (activeAdjoiners.length > 0) {
    const armLen = 6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    for (const adj of activeAdjoiners) {
      const px = Math.round(adj.x * PIXEL_W);
      const py = Math.round(adj.y * PIXEL_H);
      ctx.moveTo(px + Math.round(adj.inDx * armLen), py + Math.round(adj.inDy * armLen));
      ctx.lineTo(px, py);
      ctx.lineTo(px + Math.round(adj.outDx * armLen), py + Math.round(adj.outDy * armLen));
    }
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (const adj of activeAdjoiners) {
      const px = Math.round(adj.x * PIXEL_W);
      const py = Math.round(adj.y * PIXEL_H);
      ctx.moveTo(px + Math.round(adj.inDx * armLen), py + Math.round(adj.inDy * armLen));
      ctx.lineTo(px, py);
      ctx.lineTo(px + Math.round(adj.outDx * armLen), py + Math.round(adj.outDy * armLen));
    }
    ctx.stroke();

    // Small solder joint pins at each white adjoiner centre
    ctx.fillStyle = '#FFFFFF';
    for (const adj of activeAdjoiners) {
      const px = Math.round(adj.x * PIXEL_W);
      const py = Math.round(adj.y * PIXEL_H);
      ctx.fillRect(px - 1, py - 1, 3, 3);
    }
  }

  // Pass 5: Blazing electric advancing tips
  for (const seg of activeSegments) {
    if (seg.isTip) {
      const px2 = Math.round(seg.x2 * PIXEL_W);
      const py2 = Math.round(seg.y2 * PIXEL_H);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(px2 - 2, py2 - 2, 4, 4);
      ctx.fillStyle = 'rgba(56, 224, 255, 0.85)';
      ctx.fillRect(px2 - 4, py2, 9, 1);
      ctx.fillRect(px2, py2 - 4, 1, 9);
    }
  }

  // Intense central white-blue hub where all sprawling wires originate
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(originPxX - 3, originPxY - 3, 7, 7);

  ctx.restore();
}

export function MinionCutscene({
  active,
  onReachWhiteout,
  onComplete,
}: MinionCutsceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const baseMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparkMapCanvasARef = useRef<HTMLCanvasElement | null>(null);
  const sparkMapCanvasBRef = useRef<HTMLCanvasElement | null>(null);
  const wireframeMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const yellowOverlayRef = useRef<HTMLDivElement | null>(null);

  const [stage, setStage] = useState<CutsceneStage>('walking');
  const stageRef = useRef<CutsceneStage>('walking');

  const brightPeakTriggeredRef = useRef(false);
  const completedRef = useRef(false);
  const onWhiteoutRef = useRef(onReachWhiteout);
  const onCompleteRef = useRef(onComplete);

  onWhiteoutRef.current = onReachWhiteout;
  onCompleteRef.current = onComplete;

  // Pre-bake monochrome view, simplified black/white-boundary wireframe, and preserved Matrix buffers
  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      const base = document.createElement('canvas');
      base.width = PIXEL_W;
      base.height = PIXEL_H;
      const bCtx = base.getContext('2d');
      if (bCtx) {
        bCtx.filter = 'grayscale(100%) contrast(1.12) brightness(0.92)';
        bCtx.drawImage(img, 0, 0, PIXEL_W, PIXEL_H);
        baseMapCanvasRef.current = base;
      }

      wireframeMapCanvasRef.current = buildSimplifiedBuildingOutlineBuffer(img);
      if (SPARK_VISUAL_MODE === 'matrix') {
        sparkMapCanvasARef.current = buildBlueMatrixDigitBuffer(img, 0);
        sparkMapCanvasBRef.current = buildBlueMatrixDigitBuffer(img, 1);
      }
    };
    img.src = AERIAL_IMAGE_SRC;
  }, []);

  useEffect(() => {
    if (!active) {
      brightPeakTriggeredRef.current = false;
      completedRef.current = false;
      stageRef.current = 'walking';
      setStage('walking');
      if (yellowOverlayRef.current) {
        yellowOverlayRef.current.style.opacity = '0';
      }
      return;
    }

    if (!offscreenRef.current) {
      const off = document.createElement('canvas');
      off.width = PIXEL_W;
      off.height = PIXEL_H;
      offscreenRef.current = off;
    }

    const start = performance.now();
    let frameId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - start;
      const frameState = computeCutsceneState(elapsed);

      if (frameState.stage !== stageRef.current) {
        stageRef.current = frameState.stage;
        setStage(frameState.stage);
      }

      if (yellowOverlayRef.current) {
        yellowOverlayRef.current.style.opacity = String(
          frameState.yellowOverlayOpacity,
        );
      }

      if (
        elapsed >= CUTSCENE_PEAK_YELLOW_START_MS &&
        !brightPeakTriggeredRef.current
      ) {
        brightPeakTriggeredRef.current = true;
        onWhiteoutRef.current();
      }

      const canvas = canvasRef.current;
      const offscreen = offscreenRef.current;
      if (canvas && offscreen && frameState.sceneOpacity > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(window.innerWidth * dpr);
        const targetH = Math.round(window.innerHeight * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const offCtx = offscreen.getContext('2d');
        const mainCtx = canvas.getContext('2d');

        if (offCtx && mainCtx) {
          offCtx.imageSmoothingEnabled = false;
          offCtx.clearRect(0, 0, PIXEL_W, PIXEL_H);

          // 1. Default monochrome map OR simplified white-outline-on-black / Matrix buffer during sparks
          const isSparkActive = frameState.sparkIntensity > 0.16;
          const useMatrixDigits =
            isSparkActive && SPARK_VISUAL_MODE === 'matrix';
          const matrixParity = Math.floor(elapsed / 36) % 2 === 0;
          const mapBuffer = isSparkActive
            ? (SPARK_VISUAL_MODE === 'wireframe'
                ? wireframeMapCanvasRef.current
                : matrixParity
                  ? sparkMapCanvasARef.current
                  : sparkMapCanvasBRef.current) ?? baseMapCanvasRef.current
            : baseMapCanvasRef.current;

          const scale = Math.max(
            canvas.width / PIXEL_W,
            canvas.height / PIXEL_H,
          );
          const drawW = Math.ceil(PIXEL_W * scale);
          const drawH = Math.ceil(PIXEL_H * scale);
          const offsetX = Math.floor((canvas.width - drawW) / 2);
          const offsetY = Math.floor((canvas.height - drawH) / 2);

          mainCtx.clearRect(0, 0, canvas.width, canvas.height);
          if (mapBuffer) {
            mainCtx.imageSmoothingEnabled = false;
            mainCtx.drawImage(mapBuffer, offsetX, offsetY, drawW, drawH);
          } else {
            drawFallbackSquare(offCtx);
          }

          // 2. ~100 people scattered around St Peter's Square + 10% in the outer streets
          for (const person of [...SQUARE_CROWD, ...OUTSKIRT_CROWD]) {
            const driftX =
              Math.cos(person.headingRad) *
              Math.sin(elapsed * person.speed + person.stridePhase) *
              0.0018;
            const driftY =
              Math.sin(person.headingRad) *
              Math.sin(elapsed * person.speed + person.stridePhase) *
              0.0018;
            drawTopDownPedestrian500m(
              offCtx,
              (person.x + driftX) * PIXEL_W,
              (person.y + driftY) * PIXEL_H,
              person.coatShade,
              frameState.sparkIntensity,
            );
          }

          // 3. 8 monochrome minions in St Peter's Square + 1 stray minion in the outskirts
          for (const minion of [...EIGHT_MINIONS, ...OUTSKIRT_MINIONS]) {
            const cheering = elapsed >= minion.revealAtMs + 116;
            drawTopDownMinion500m(
              offCtx,
              minion.x * PIXEL_W,
              minion.y * PIXEL_H,
              minion.facingRad,
              {
                cheering,
                sparkIntensity: frameState.sparkIntensity,
                elapsedMs: elapsed,
              },
            );
          }

          // 4. Cascading bright spark-blue 0/1 stream highlights across the landscape during Matrix sparks
          if (useMatrixDigits) {
            drawBlueMatrixStreamPulse(
              offCtx,
              frameState.sparkIntensity,
              elapsed,
            );
          }

          // 5. Darkness mask (lifts cleanly across the entire city during Matrix sparks and wire expansion)
          const tx = frameState.torchX * PIXEL_W;
          const ty = frameState.torchY * PIXEL_H;
          const radiusPx = frameState.lightRadiusNorm * PIXEL_W;

          const darknessGrad = offCtx.createRadialGradient(
            tx + 4,
            ty - 1,
            2,
            tx + 4,
            ty - 1,
            radiusPx,
          );
          const coreGlow = mixRgb(
            [255, 255, 245],
            [125, 232, 255],
            frameState.torchBlueRatio,
          );
          const midGlow = mixRgb(
            [255, 248, 175],
            [14, 165, 233],
            frameState.torchBlueRatio,
          );

          darknessGrad.addColorStop(
            0,
            coreGlow.replace('rgb(', 'rgba(').replace(')', ', 0.42)'),
          );
          darknessGrad.addColorStop(
            0.28,
            midGlow.replace('rgb(', 'rgba(').replace(')', ', 0.18)'),
          );
          darknessGrad.addColorStop(
            0.6,
            `rgba(0, 0, 0, ${Math.max(0.05, 0.56 - frameState.sparkIntensity * 0.51)})`,
          );
          darknessGrad.addColorStop(
            1,
            `rgba(2, 2, 3, ${Math.max(
              0.04,
              0.96 - frameState.ambientLift - frameState.sparkIntensity * 0.9,
            )})`,
          );

          offCtx.fillStyle = darknessGrad;
          offCtx.fillRect(0, 0, PIXEL_W, PIXEL_H);

          // 6. On reaching centre, the spark becomes multiple sprawling blue wires at right angles
          if (frameState.gridSpreadProgress > 0) {
            drawSprawlingBlueWires(
              offCtx,
              frameState.gridSpreadProgress,
              elapsed,
            );
          }

          // 7. Torchbearer minion
          drawTopDownMinion500m(offCtx, tx, ty, -0.05, {
            hasTorch: true,
            walking: frameState.isWalking,
            torchBlueRatio: frameState.torchBlueRatio,
            sparkIntensity: frameState.sparkIntensity,
            elapsedMs: elapsed,
          });

          // 8. Blit characters, darkness mask, sprawling wires & torchbearer over the high-resolution map
          mainCtx.imageSmoothingEnabled = false;
          mainCtx.drawImage(offscreen, offsetX, offsetY, drawW, drawH);
        }
      }

      if (elapsed >= CUTSCENE_TOTAL_MS) {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
        return;
      }

      frameId = window.requestAnimationFrame(renderFrame);
    };

    frameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [active]);

  if (!active) {
    return null;
  }

  const handleSkip = () => {
    if (!brightPeakTriggeredRef.current) {
      brightPeakTriggeredRef.current = true;
      onWhiteoutRef.current();
    }
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Top-down 500m St Peter's Square electric illumination cutscene"
      data-testid="minion-cutscene"
      data-cutscene-stage={stage}
      className="fixed inset-0 z-[100] overflow-hidden bg-[#020203] select-none"
    >
      <canvas
        ref={canvasRef}
        data-testid="cutscene-canvas"
        className="block h-full w-full"
        style={{
          opacity: stage === 'revealing' ? 0 : 1,
          imageRendering: 'pixelated',
        }}
      />

      {stage !== 'revealing' && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute right-5 bottom-5 z-20 rounded-sm border border-white/25 bg-[#0A0A0C]/85 px-4 py-2 text-xs font-medium text-[#F5F4EF] backdrop-blur-sm transition-colors hover:border-[#FFEB33] hover:text-[#FFEB33] cursor-pointer"
        >
          Skip Cutscene
        </button>
      )}

      {/* Luminous midpoint #FFF8B3 brighten before revealing default final website */}
      <div
        ref={yellowOverlayRef}
        aria-hidden="true"
        data-testid="cutscene-banana-brighten"
        className="pointer-events-none absolute inset-0 bg-[#FFF8B3]"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
