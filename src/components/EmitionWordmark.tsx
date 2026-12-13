import { useLayoutEffect, useRef, useState } from 'react';
import {
  buildNaturalCalligraphicJoinPath,
  computeAnchorJoin,
  computeCollinearJoin,
  measureFontItiInkMetrics,
  type ItiJoinPaths,
} from '../utils/itiLigature';

interface EmitionWordmarkProps {
  className?: string;
}

interface MeasuredBox {
  width: number;
  height: number;
  paths: ItiJoinPaths;
}

/**
 * Renders the Emition brand name entirely in genuine Viner Hand ITC (with Aladin
 * fallback). At runtime, it measures the rendered glyph ink pixels, foot exit angle,
 * slanted stem centerline, and solid-ink beginning of the second 'i' so the end of the
 * first 'i' flows smoothly into 't' and the end of 't' connects seamlessly into the
 * beginning of the second 'i' as natural hand-inked strokes.
 */
export function EmitionWordmark({ className = '' }: EmitionWordmarkProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const i1Ref = useRef<HTMLSpanElement | null>(null);
  const tRef = useRef<HTMLSpanElement | null>(null);
  const i2Ref = useRef<HTMLSpanElement | null>(null);
  const baselineRef = useRef<HTMLSpanElement | null>(null);
  const [measured, setMeasured] = useState<MeasuredBox | null>(null);

  useLayoutEffect(() => {
    let cancelled = false;

    const recompute = () => {
      if (cancelled) return;
      const container = containerRef.current;
      const i1El = i1Ref.current;
      const tEl = tRef.current;
      const i2El = i2Ref.current;
      const baseEl = baselineRef.current;
      if (!container || !i1El || !tEl || !i2El || !baseEl) return;

      const cRect = container.getBoundingClientRect();
      if (cRect.width <= 0 || cRect.height <= 0) return;

      const style = window.getComputedStyle(container);
      const fontSize = parseFloat(style.fontSize) || 16;
      const fontFamily = style.fontFamily || '"Viner Hand ITC", "Aladin", cursive';
      const fontWeight = style.fontWeight || '400';

      const { iProfile, tProfile } = measureFontItiInkMetrics(fontFamily, fontWeight);

      const i1Rect = i1El.getBoundingClientRect();
      const tRect = tEl.getBoundingClientRect();
      const i2Rect = i2El.getBoundingClientRect();
      const baseRect = baseEl.getBoundingClientRect();

      // Exact alphabetic baseline Y inside the container's local coordinate system
      const baselineY = baseRect.bottom - cRect.top;

      // Verified solid-ink bottom-right foot exit anchors of first 'i' and 't'
      const i1Start = {
        x: i1Rect.left - cRect.left + iProfile.footXEm * fontSize,
        y: baselineY + iProfile.footYEm * fontSize,
      };
      const tStart = {
        x: tRect.left - cRect.left + tProfile.footXEm * fontSize,
        y: baselineY + tProfile.footYEm * fontSize,
      };
      // Verified solid-ink beginning (top-left entry) of the second 'i' stem (strictly below the dot)
      const i2Beginning = {
        x: i2Rect.left - cRect.left + iProfile.stemBeginningXEm * fontSize,
        y: baselineY + iProfile.stemBeginningYEm * fontSize,
      };

      const iToTThickness = Math.max(1.3, iProfile.footThicknessEm * fontSize);
      const tToIThickness = Math.max(1.3, tProfile.footThicknessEm * fontSize);

      // 1. First 'i' foot -> 't' stem along 'i''s natural constant exit angle
      const iToTSegment = computeCollinearJoin(
        i1Start,
        iProfile.footExitSlope,
        tRect.left - cRect.left,
        baselineY,
        fontSize,
        tProfile,
        iToTThickness,
        iToTThickness * 0.9,
      );

      // 2. 't' foot -> verified solid-ink beginning (top-left entry) of the second 'i'
      const tToISegment = computeAnchorJoin(
        tStart,
        i2Beginning,
        tToIThickness,
        tToIThickness * 0.9,
      );

      const nextPaths: ItiJoinPaths = {
        iToTPath: buildNaturalCalligraphicJoinPath(
          iToTSegment.start,
          iToTSegment.end,
          iToTSegment.startThickness,
          iToTSegment.endThickness,
        ),
        tToIPath: buildNaturalCalligraphicJoinPath(
          tToISegment.start,
          tToISegment.end,
          tToISegment.startThickness,
          tToISegment.endThickness,
        ),
      };

      setMeasured((prev) => {
        if (
          prev &&
          Math.abs(prev.width - cRect.width) < 0.05 &&
          Math.abs(prev.height - cRect.height) < 0.05 &&
          prev.paths.iToTPath === nextPaths.iToTPath &&
          prev.paths.tToIPath === nextPaths.tToIPath
        ) {
          return prev;
        }
        return {
          width: cRect.width,
          height: cRect.height,
          paths: nextPaths,
        };
      });
    };

    recompute();

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          recompute();
        }
      });
    }

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => recompute());
      observer.observe(containerRef.current);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, []);

  return (
    <span
      data-testid="emition-wordmark"
      className={`font-viner inline-flex items-baseline font-normal tracking-[0.01em] ${className}`}
    >
      <span className="sr-only">Emition</span>
      <span aria-hidden="true">Em</span>
      <span
        ref={containerRef}
        aria-hidden="true"
        data-testid="emition-custom-iti"
        className="relative inline-flex items-baseline leading-none tracking-[0.01em]"
      >
        {/* Zero-size inline-block strut sitting on the exact alphabetic baseline of the active font */}
        <span
          ref={baselineRef}
          className="pointer-events-none inline-block h-0 w-0 align-baseline"
        />
        <span ref={i1Ref} data-testid="emition-i-1">
          i
        </span>
        <span ref={tRef} data-testid="emition-t">
          t
        </span>
        <span ref={i2Ref} data-testid="emition-i-2">
          i
        </span>
        {measured && (
          <svg
            aria-hidden="true"
            data-testid="emition-iti-connectors"
            viewBox={`0 0 ${measured.width} ${measured.height}`}
            fill="currentColor"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <path d={measured.paths.iToTPath} />
            <path d={measured.paths.tToIPath} />
          </svg>
        )}
      </span>
      <span aria-hidden="true">on</span>
    </span>
  );
}
