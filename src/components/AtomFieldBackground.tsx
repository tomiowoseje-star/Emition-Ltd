import { useEffect, useRef } from 'react';
import {
  ATOM_PALETTE,
  computeElectronPosition,
  computePreExplosionPulse,
  createAtomField,
  createAtomSimulationState,
  stepAtomField,
  type AtomNode,
  type AtomSimulationState,
} from '../utils/atomField';

interface AtomFieldBackgroundProps {
  paused?: boolean;
}

function createRadialSprite(
  size: number,
  stops: ReadonlyArray<[number, string]>,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/**
 * Pre-bakes a delicate, gossamer-fine translucent white light veil sprite so
 * collision light disperses with crystalline optical clarity instead of thick fog.
 */
function createFineLightVeilSprite(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;

  g.globalCompositeOperation = 'screen';
  const subWisps: ReadonlyArray<[number, number, number, number]> = [
    [0.5, 0.5, 0.34, 0.42],
    [0.42, 0.46, 0.22, 0.24],
    [0.59, 0.48, 0.21, 0.22],
    [0.48, 0.39, 0.19, 0.2],
    [0.54, 0.59, 0.2, 0.2],
  ];

  for (let i = 0; i < subWisps.length; i++) {
    const [nx, ny, nr, peakAlpha] = subWisps[i];
    const cx = nx * size;
    const cy = ny * size;
    const r = nr * size;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${peakAlpha})`);
    grad.addColorStop(0.24, `rgba(244, 250, 255, ${(peakAlpha * 0.46).toFixed(3)})`);
    grad.addColorStop(0.58, `rgba(225, 242, 255, ${(peakAlpha * 0.12).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

export function AtomFieldBackground({ paused = false }: AtomFieldBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const flashCanvas = flashCanvasRef.current;
    if (!canvas || !flashCanvas) return;
    const ctx = canvas.getContext('2d');
    const flashCtx = flashCanvas.getContext('2d');
    if (!ctx || !flashCtx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const testExplosion =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('testExplosion') === '1';

    // Pre-bake radial sprites once for fast, zero-allocation rendering
    const yellowHaloSprite = createRadialSprite(256, [
      [0, ATOM_PALETTE.nucleusGlowInner],
      [0.34, ATOM_PALETTE.nucleusGlowMid],
      [1, ATOM_PALETTE.nucleusGlowOuter],
    ]);

    const yellowNucleusSprite = createRadialSprite(64, [
      [0, ATOM_PALETTE.nucleusCore],
      [0.52, ATOM_PALETTE.nucleusYellow],
      [0.86, '#D9B800'],
      [1, 'rgba(217, 184, 0, 0)'],
    ]);

    const denimElectronSprite = createRadialSprite(96, [
      [0, '#82B6FF'],
      [0.18, ATOM_PALETTE.electronDenimCore],
      [0.34, ATOM_PALETTE.electronDenimMid],
      [0.54, ATOM_PALETTE.electronGlow],
      [0.78, 'rgba(30, 74, 152, 0.16)'],
      [1, 'rgba(24, 66, 140, 0)'],
    ]);

    // Gossamer-fine translucent light veil sprite (crisp & clear, never foggy)
    const fineLightVeilSprite = createFineLightVeilSprite(280);

    // Crystal-clear optical light core with razor-smooth exponential falloff
    const clearLightCoreSprite = createRadialSprite(256, [
      [0, 'rgba(255, 255, 255, 0.98)'],
      [0.08, 'rgba(254, 255, 255, 0.82)'],
      [0.2, 'rgba(240, 249, 255, 0.36)'],
      [0.42, 'rgba(220, 240, 255, 0.11)'],
      [0.72, 'rgba(205, 232, 255, 0.025)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ]);

    // Clean luminous emission bloom for pulsating pre-explosion convergence
    const buildupGlowSprite = createRadialSprite(280, [
      [0, 'rgba(255, 255, 255, 0.92)'],
      [0.14, 'rgba(250, 253, 255, 0.52)'],
      [0.36, 'rgba(232, 245, 255, 0.16)'],
      [0.68, 'rgba(218, 238, 255, 0.04)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ]);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let atoms: AtomNode[] = [];
    // When testing (?testExplosion=1), start 0.4s before the 3-second pre-explosion buildup
    const initialElapsed = testExplosion ? 116.6 : 0;
    let simState: AtomSimulationState = createAtomSimulationState(initialElapsed);
    let ambientLayer: HTMLCanvasElement | null = null;
    let flashHadContent = false;

    const buildAmbientLayer = () => {
      const layer = document.createElement('canvas');
      layer.width = Math.max(1, Math.floor(width));
      layer.height = Math.max(1, Math.floor(height));
      const g = layer.getContext('2d');
      if (g) {
        const ambientGrad = g.createRadialGradient(
          width * 0.52,
          height * 0.36,
          40,
          width * 0.52,
          height * 0.45,
          Math.max(width, height) * 0.85,
        );
        ambientGrad.addColorStop(0, 'rgba(28, 63, 122, 0.28)');
        ambientGrad.addColorStop(0.55, 'rgba(13, 25, 48, 0.18)');
        ambientGrad.addColorStop(1, 'rgba(6, 7, 11, 0)');
        g.fillStyle = ambientGrad;
        g.fillRect(0, 0, width, height);
      }
      ambientLayer = layer;
    };

    const syncDataset = () => {
      canvas.dataset.atomCount = String(atoms.length);
      canvas.dataset.neutronExplosions = String(simState.explosionCount);
      canvas.dataset.deterioratingSpecks = String(simState.specks.length);
      canvas.dataset.fusionPhase = simState.fusionBuildup
        ? 'buildup'
        : simState.explosions.length > 0
          ? 'explosion'
          : simState.specks.length > 0
            ? 'deteriorating'
            : 'idle';
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelW = Math.max(1, Math.floor(width * dpr));
      const pixelH = Math.max(1, Math.floor(height * dpr));

      canvas.width = pixelW;
      canvas.height = pixelH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      flashCanvas.width = pixelW;
      flashCanvas.height = pixelH;
      flashCanvas.style.width = `${width}px`;
      flashCanvas.style.height = `${height}px`;

      const count = width < 640 ? 9 : 14;
      atoms = createAtomField(width, height, count, 2040);
      simState = createAtomSimulationState(initialElapsed);
      syncDataset();
      buildAmbientLayer();
    };

    const drawFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (ambientLayer) {
        ctx.drawImage(ambientLayer, 0, 0, width, height);
      }

      for (let i = 0; i < atoms.length; i++) {
        const atom = atoms[i];

        // 1. Warm Electric Banana Yellow ambient illumination halo around nucleus
        const haloDiameter = atom.glowRadius * 2;
        ctx.drawImage(
          yellowHaloSprite,
          atom.x - atom.glowRadius,
          atom.y - atom.glowRadius,
          haloDiameter,
          haloDiameter,
        );

        // 2. Delicate elliptical orbits + Denim Blue electrons
        for (let j = 0; j < atom.orbits.length; j++) {
          const orbit = atom.orbits[j];

          ctx.save();
          ctx.translate(atom.x, atom.y);
          ctx.rotate(orbit.tilt);
          ctx.strokeStyle = ATOM_PALETTE.orbitStroke;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, 0, orbit.radiusX, orbit.radiusY, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Soft denim-blue motion trail
          const trailDir = orbit.angularSpeed >= 0 ? -1 : 1;
          for (let step = 3; step >= 1; step--) {
            const trailPos = computeElectronPosition(
              atom.x,
              atom.y,
              orbit,
              trailDir * step * 0.18,
            );
            const alpha = (0.34 * (4 - step)) / 4;
            ctx.fillStyle = `rgba(56, 118, 218, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(
              trailPos.x,
              trailPos.y,
              Math.max(1.3, (2.6 - step * 0.4) * atom.depth),
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }

          // Denim Blue electron sprite (glow + orb)
          const ePos = computeElectronPosition(atom.x, atom.y, orbit);
          const eVisualRadius = (13 + (j === 0 ? 2 : 0)) * atom.depth;
          ctx.drawImage(
            denimElectronSprite,
            ePos.x - eVisualRadius,
            ePos.y - eVisualRadius,
            eVisualRadius * 2,
            eVisualRadius * 2,
          );
        }

        // 3. Crisp Electric Banana Yellow Nucleus
        const nVisualRadius = atom.nucleusRadius * 1.45;
        ctx.drawImage(
          yellowNucleusSprite,
          atom.x - nVisualRadius,
          atom.y - nVisualRadius,
          nVisualRadius * 2,
          nVisualRadius * 2,
        );
      }

      // 4. Screen-blended high-luminance build-up, pure-white cloud explosion, & deteriorating white specks
      const hasFlashEffects =
        Boolean(simState.fusionBuildup) ||
        simState.explosions.length > 0 ||
        simState.specks.length > 0;
      if (hasFlashEffects || flashHadContent) {
        flashCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        flashCtx.clearRect(0, 0, width, height);
        flashHadContent = hasFlashEffects;
      }

      // 4a. 3-second pulsating pre-explosion energy (fine, crisp optical radiance)
      if (simState.fusionBuildup) {
        const buildup = simState.fusionBuildup;
        const progress = Math.min(1, buildup.ageSeconds / buildup.durationSeconds);
        const { intensity, radiusScale, tremorPx } =
          computePreExplosionPulse(progress);

        flashCtx.save();
        flashCtx.globalCompositeOperation = 'screen';

        // Clear luminous aura breathing softly around the converging pair
        const veilRadius = buildup.lightRadiusPx * (0.42 + radiusScale * 0.65);
        flashCtx.globalAlpha = Math.min(0.54, intensity * 0.48);
        flashCtx.drawImage(
          buildupGlowSprite,
          buildup.x - veilRadius,
          buildup.y - veilRadius,
          veilRadius * 2,
          veilRadius * 2,
        );

        // 8 fine optical light needles tightening toward detonation
        for (let ray = 0; ray < 8; ray++) {
          const rayAngle =
            (ray / 8) * Math.PI * 2 +
            buildup.ageSeconds * (0.48 + (ray % 2) * 0.22);
          const rayPulse =
            0.62 + 0.38 * Math.sin(buildup.ageSeconds * 7.4 + ray * 1.15);
          const rayLength =
            buildup.lightRadiusPx * (0.24 + radiusScale * 0.48) * rayPulse;
          const rayWidth =
            buildup.lightRadiusPx * (0.032 + radiusScale * 0.034);

          flashCtx.save();
          flashCtx.translate(buildup.x, buildup.y);
          flashCtx.rotate(rayAngle);
          flashCtx.globalAlpha = Math.min(0.46, intensity * 0.38 * rayPulse);
          flashCtx.drawImage(
            clearLightCoreSprite,
            -rayLength * 0.18,
            -rayWidth,
            rayLength * 1.18,
            rayWidth * 2,
          );
          flashCtx.restore();
        }

        // Delicate translucent light filaments orbiting near the luminous core
        for (let lobe = 0; lobe < 4; lobe++) {
          const lobeAngle =
            (lobe / 4) * Math.PI * 2 - buildup.ageSeconds * (1.05 + lobe * 0.18);
          const offset = 6 + 12 * progress + tremorPx * 1.1;
          const lx = buildup.x + Math.cos(lobeAngle) * offset;
          const ly = buildup.y + Math.sin(lobeAngle) * offset;
          const lobeRadius =
            buildup.lightRadiusPx * (0.16 + 0.14 * radiusScale);

          flashCtx.save();
          flashCtx.translate(lx, ly);
          flashCtx.rotate(lobeAngle + buildup.ageSeconds * 0.7);
          flashCtx.scale(1.3, 0.72);
          flashCtx.globalAlpha = Math.min(0.38, intensity * 0.32);
          flashCtx.drawImage(
            fineLightVeilSprite,
            -lobeRadius,
            -lobeRadius,
            lobeRadius * 2,
            lobeRadius * 2,
          );
          flashCtx.restore();
        }

        // Crisp pinpoint optical heart intensifying right before release
        const heartRadius = buildup.lightRadiusPx * (0.12 + 0.14 * radiusScale);
        flashCtx.globalAlpha = Math.min(0.92, intensity * 0.88);
        flashCtx.drawImage(
          clearLightCoreSprite,
          buildup.x - heartRadius,
          buildup.y - heartRadius,
          heartRadius * 2,
          heartRadius * 2,
        );

        flashCtx.restore();
      }

      // 4b. Finer, clearer crystalline light release (~5 cm reach, optical filaments & gossamer veil)
      for (let e = 0; e < simState.explosions.length; e++) {
        const explosion = simState.explosions[e];
        const progress = Math.min(
          1,
          explosion.ageSeconds / explosion.durationSeconds,
        );

        // Crisp initial burst of pure clear light, then silky atmospheric fade
        const lightEnvelope =
          progress < 0.12
            ? Math.sin((progress / 0.12) * (Math.PI / 2))
            : Math.pow(1 - (progress - 0.12) / 0.88, 1.55);

        const expandEase = 1 - Math.pow(1 - progress, 2.6);

        flashCtx.save();
        flashCtx.globalCompositeOperation = 'screen';

        // 1. Wide, ultra-clear translucent radiance (crystalline optical transparency)
        const outerAuraRadius =
          explosion.lightRadiusPx * (0.48 + 0.72 * expandEase);
        flashCtx.globalAlpha = Math.max(0, Math.min(0.84, lightEnvelope * 0.86));
        flashCtx.drawImage(
          clearLightCoreSprite,
          explosion.x - outerAuraRadius,
          explosion.y - outerAuraRadius,
          outerAuraRadius * 2,
          outerAuraRadius * 2,
        );

        // 2. Needle-fine crystalline radial light filaments emanating cleanly from the collision core
        const filamentCount = 18;
        const filamentEnvelope =
          progress < 0.08
            ? progress / 0.08
            : Math.pow(1 - (progress - 0.08) / 0.92, 1.55);
        if (filamentEnvelope > 0.01) {
          flashCtx.lineCap = 'round';
          for (let f = 0; f < filamentCount; f++) {
            const seedAngle =
              (f / filamentCount) * Math.PI * 2 +
              explosion.id * 0.73 +
              (f % 3) * 0.08;
            const lengthFactor =
              f % 3 === 0 ? 1.02 : f % 2 === 0 ? 0.74 : 0.48;
            const rayLen =
              explosion.lightRadiusPx *
              lengthFactor *
              (0.28 + 0.72 * expandEase);
            const innerStart = 2 + 8 * expandEase;
            const x1 = explosion.x + Math.cos(seedAngle) * innerStart;
            const y1 = explosion.y + Math.sin(seedAngle) * innerStart;
            const x2 = explosion.x + Math.cos(seedAngle) * rayLen;
            const y2 = explosion.y + Math.sin(seedAngle) * rayLen;

            const rayGrad = flashCtx.createLinearGradient(x1, y1, x2, y2);
            const peak = Math.min(
              0.96,
              filamentEnvelope * (f % 3 === 0 ? 0.96 : 0.64),
            );
            rayGrad.addColorStop(0, `rgba(255, 255, 255, ${peak.toFixed(3)})`);
            rayGrad.addColorStop(
              0.36,
              `rgba(240, 250, 255, ${(peak * 0.42).toFixed(3)})`,
            );
            rayGrad.addColorStop(1, 'rgba(225, 245, 255, 0)');

            flashCtx.strokeStyle = rayGrad;
            flashCtx.lineWidth = f % 3 === 0 ? 1.35 : 0.7;
            flashCtx.beginPath();
            flashCtx.moveTo(x1, y1);
            flashCtx.lineTo(x2, y2);
            flashCtx.stroke();
          }
        }

        // 3. Delicate gossamer-fine translucent light wisps (airy clarity, zero milky smoke)
        for (let p = 0; p < explosion.cloudPuffs.length; p++) {
          const puff = explosion.cloudPuffs[p];
          const localP = Math.max(
            0,
            Math.min(1, (progress - puff.delay) / Math.max(0.15, 1 - puff.delay)),
          );
          if (localP <= 0) continue;

          const driftEase = 1 - Math.pow(1 - localP, 2.2);
          const puffFade =
            localP < 0.14
              ? localP / 0.14
              : Math.pow(1 - (localP - 0.14) / 0.86, 1.45);

          const dist = puff.maxDistance * driftEase * 0.88;
          const px = explosion.x + Math.cos(puff.angle) * dist;
          const py = explosion.y + Math.sin(puff.angle) * dist;
          const radius =
            (puff.baseRadius +
              (puff.peakRadius - puff.baseRadius) * Math.pow(localP, 0.55)) *
            0.52;

          flashCtx.save();
          flashCtx.translate(px, py);
          flashCtx.rotate(puff.rotation + localP * 0.18);
          flashCtx.scale(puff.aspectX * 1.12, puff.aspectY * 0.72);
          flashCtx.globalAlpha = Math.max(
            0,
            Math.min(0.46, puffFade * puff.density * lightEnvelope * 0.85),
          );
          flashCtx.drawImage(
            fineLightVeilSprite,
            -radius,
            -radius,
            radius * 2,
            radius * 2,
          );
          flashCtx.restore();
        }

        // 4. Razor-crisp pure-white optical pinpoint flash at the exact meeting point
        const pinpointEnvelope = Math.pow(1 - Math.min(1, progress / 0.72), 1.85);
        if (pinpointEnvelope > 0.01) {
          const coreRadius =
            explosion.lightRadiusPx * (0.18 + 0.22 * expandEase);
          flashCtx.globalAlpha = Math.min(1, pinpointEnvelope * 1.12);
          flashCtx.drawImage(
            clearLightCoreSprite,
            explosion.x - coreRadius,
            explosion.y - coreRadius,
            coreRadius * 2,
            coreRadius * 2,
          );
        }

        flashCtx.restore();
      }

      // 4c. Ultra-fine falling pure-white specks (90% smaller, gently dimming under gravity)
      if (simState.specks.length > 0) {
        flashCtx.save();
        flashCtx.globalCompositeOperation = 'source-over';
        for (let s = 0; s < simState.specks.length; s++) {
          const speck = simState.specks[s];
          if (speck.opacity <= 0.01) continue;

          // Delicate pinpoint soft glow so 90%-smaller specks remain crisp against dark navy
          const haloRadius = Math.max(1.1, speck.radiusPx * 3.1);
          flashCtx.fillStyle = `rgba(255, 255, 255, ${(speck.opacity * 0.34).toFixed(3)})`;
          flashCtx.beginPath();
          flashCtx.arc(speck.x, speck.y, haloRadius, 0, Math.PI * 2);
          flashCtx.fill();

          // Crisp microscopic pure-white pinpoint core (~1px scale)
          const coreRadius = Math.max(0.58, speck.radiusPx * 1.45);
          flashCtx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, speck.opacity).toFixed(3)})`;
          flashCtx.beginPath();
          flashCtx.arc(speck.x, speck.y, coreRadius, 0, Math.PI * 2);
          flashCtx.fill();
        }
        flashCtx.restore();
      }
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize, { passive: true });

    if (reducedMotion) {
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let lastTick = performance.now();
    let lastDraw = lastTick;
    const FRAME_INTERVAL_MS = 40; // Smooth ~25fps cadence ideal for serene slow-moving atoms

    const tick = (now: number) => {
      if (!document.hidden && !pausedRef.current && now - lastDraw >= FRAME_INTERVAL_MS) {
        const deltaSeconds = (now - lastTick) / 1000;
        lastTick = now;
        lastDraw = now;
        stepAtomField(atoms, deltaSeconds, width, height, simState);
        syncDataset();
        drawFrame();
      } else if (document.hidden || pausedRef.current) {
        lastTick = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        data-testid="atom-field-canvas"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      <canvas
        ref={flashCanvasRef}
        data-testid="neutron-flash-canvas"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 mix-blend-screen"
      />
    </>
  );
}
