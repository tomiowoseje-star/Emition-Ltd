import { useEffect, useState } from 'react';
import { LIGHT_RADIUS_CM } from '../utils/illumination';

interface DarknessSpotlightProps {
  active: boolean;
}

export function DarknessSpotlight({ active }: DarknessSpotlightProps) {
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') {
      return { x: 360, y: 260 };
    }
    return {
      x: Math.round(window.innerWidth * 0.32),
      y: Math.round(window.innerHeight * 0.36),
    };
  });

  useEffect(() => {
    if (!active) {
      document.documentElement.classList.remove('darkness-cursor-active');
      return;
    }

    document.documentElement.classList.add('darkness-cursor-active');

    const updatePointer = (clientX: number, clientY: number) => {
      setPos({ x: clientX, y: clientY });
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      document.documentElement.classList.remove('darkness-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [active]);

  if (!active) {
    return null;
  }

  return (
    <>
      {/* Full-page darkness overlay with a 5 cm illuminated spotlight around the white ball */}
      <div
        data-testid="darkness-overlay"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          background: `radial-gradient(circle ${LIGHT_RADIUS_CM}cm at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, 0.02) 0%, rgba(10, 10, 12, 0.08) 48%, rgba(2, 2, 4, 0.92) 82%, #000000 100%)`,
        }}
      />

      {/* Glowing white ball cursor */}
      <div
        data-testid="white-ball-cursor"
        aria-hidden="true"
        className="pointer-events-none fixed z-[60] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_24px_8px_rgba(255,255,255,0.9),0_0_48px_16px_rgba(255,255,255,0.45)]"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }}
      />
    </>
  );
}
