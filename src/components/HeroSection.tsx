import { useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import {
  BUSINESS_DETAILS,
  formatDirectionsHref,
  formatTelHref,
} from '../utils/business';
import {
  BELKIN_PRODUCT,
  FLAGSHIP_PRODUCT,
  formatGbpPrice,
  type ProductItem,
} from '../utils/products';
import { EmitionWordmark } from './EmitionWordmark';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onPrimaryAction: () => void;
  onExploreProducts: () => void;
  onOpenMission: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

const SEAMLESS_PRODUCT_MASK = {
  WebkitMaskImage:
    'radial-gradient(ellipse 50% 50% at 50% 50%, #000 50%, rgba(0,0,0,0.88) 74%, rgba(0,0,0,0.32) 91%, transparent 100%)',
  maskImage:
    'radial-gradient(ellipse 50% 50% at 50% 50%, #000 50%, rgba(0,0,0,0.88) 74%, rgba(0,0,0,0.32) 91%, transparent 100%)',
} as const;

const SWIPE_THRESHOLD_PX = 42;

export function HeroSection({
  onPrimaryAction,
  onExploreProducts,
  onOpenMission,
  onSelectProduct,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(
    null,
  );
  const didSwipeRef = useRef(false);

  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const directionsHref = formatDirectionsHref(
    'Manchester Piccadilly',
    BUSINESS_DETAILS.city,
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-no-swipe="true"]')) {
      return;
    }

    pointerStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
    };
    didSwipeRef.current = false;
    setIsDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic or non-capturable pointer events
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== event.pointerId) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    // Ignore predominantly vertical scroll gestures
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dx) < 12) {
      return;
    }

    // Apply gentle rubber-band resistance if dragging past the edge
    const resisting =
      (activeIndex === 0 && dx > 0) || (activeIndex === 1 && dx < 0);
    const clamped = resisting
      ? Math.max(-44, Math.min(44, dx * 0.25))
      : Math.max(-180, Math.min(180, dx));

    if (Math.abs(dx) > 8) {
      didSwipeRef.current = true;
    }
    setDragOffsetX(clamped);
  };

  const finishPointerDrag = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== event.pointerId) return;

    const dx = event.clientX - start.x;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore if pointer capture was already released
    }

    pointerStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (activeIndex === 0 && dx <= -SWIPE_THRESHOLD_PX) {
      setActiveIndex(1);
    } else if (activeIndex === 1 && dx >= SWIPE_THRESHOLD_PX) {
      setActiveIndex(0);
    }
  };

  const handleProductStageClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    setActiveIndex((prev) => (prev === 0 ? 1 : 0));
  };

  const isForceFieldActive = activeIndex === 1;

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-3.75rem)] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#06070B]/74"
    >
      {/* Subtle Apple-like obsidian studio radial ambiance without competing edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_68%,rgba(16,44,82,0.18),rgba(6,7,11,0.58)_58%,rgba(6,7,11,0.88)_100%)]"
      />

      {/* Apple UK proportion: lifted top brand & CTA zone + centered unclipped product showcase */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-start px-4 pt-3 pb-2 text-center sm:px-6 sm:pt-4 lg:px-8 lg:pt-5 lg:pb-3">
        {/* Top ~30% Zone: Emition name, accompanying line, and sleek actions */}
        <div
          data-testid="hero-brand-zone"
          className="flex flex-col items-center justify-center"
        >
          <h1
            className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1 leading-[0.98]"
            style={{
              fontSize: 'clamp(2.2rem, 4.1vw, 3.55rem)',
            }}
          >
            <span className="text-[#FFF8B3] drop-shadow-[0_2px_20px_rgba(255,248,179,0.2)]">
              <EmitionWordmark />
              <span
                data-testid="hero-emition-comma"
                className="font-viner font-normal text-[#FFF8B3]"
              >
                ,
              </span>
            </span>
            <span
              data-testid="hero-tagline-viner"
              className="font-viner font-normal tracking-[0.02em] text-[#F9F8F5]"
              style={{ fontSize: 'clamp(0.88rem, 1.5vw, 1.28rem)' }}
            >
              &apos;let here be{' '}
              <span data-testid="hero-tagline-light" className="text-[#FFF8B3]">
                light
              </span>
              &apos;
            </span>
          </h1>

          <p
            data-testid="hero-pulse-headline"
            className="mt-1.5 max-w-xl text-sm font-normal leading-relaxed text-[#D8DDE6] sm:text-[15px]"
            style={{ textWrap: 'balance' }}
          >
            A new electric pulse for {BUSINESS_DETAILS.city} —{' '}
            <a
              href="#mission"
              onClick={(e) => {
                e.preventDefault();
                onOpenMission();
              }}
              className="text-[#FFF8B3] underline decoration-[#FFF8B3]/50 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
            >
              keeping devices alive after dark
            </a>
            .
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFEB33] px-5 py-2 text-xs font-bold tracking-wide text-[#102C52] shadow-[0_6px_22px_rgba(255,235,51,0.14)] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <span>{BUSINESS_DETAILS.mainCta}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#102C52]" aria-hidden="true" />
            </button>

            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                onExploreProducts();
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#F9F8F5]/90 transition-colors duration-200 hover:text-[#FFEB33] whitespace-nowrap shrink-0 sm:text-sm"
            >
              <span>Explore mission</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Bottom ~70% Zone: Centered single-stage product showcase with frosted glass shimmer swipe/click affordance */}
        <div
          data-testid="hero-hardware-stage"
          data-active-product={isForceFieldActive ? 'force-field' : 'energy-conduit'}
          className="relative my-auto flex w-full max-w-[660px] flex-col items-center pt-2 sm:pt-3"
        >
          <div
            data-testid="hero-swipe-surface"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            className={`relative w-full overflow-hidden touch-pan-y select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Sliding 2-panel track keeping the active product dead-center on both desktop and mobile */}
            <div
              className={`flex w-full ${
                isDragging
                  ? 'transition-none'
                  : 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
              }`}
              style={{
                transform: `translate3d(calc(${activeIndex * -100}% + ${dragOffsetX}px), 0, 0)`,
              }}
            >
              {/* Slide 0: Flagship — Energy Conduit (centered) */}
              <article
                data-testid="hero-flagship-card"
                data-active={activeIndex === 0 ? 'true' : 'false'}
                className="group flex w-full shrink-0 flex-col items-center px-10 text-center sm:px-14"
              >
                <div
                  role="button"
                  tabIndex={0}
                  data-testid="hero-flagship-visual"
                  onClick={handleProductStageClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      setActiveIndex(1);
                    }
                  }}
                  aria-label="Energy Conduit — click or swipe left to reveal Force Field"
                  className="relative flex h-[clamp(185px,35vh,310px)] w-full max-w-[440px] cursor-grab items-center justify-center bg-transparent p-2.5 focus-visible:outline-2 focus-visible:outline-[#FFEB33] active:cursor-grabbing sm:p-3.5"
                >
                  <SafeImage
                    src={FLAGSHIP_PRODUCT.imageSrc ?? ''}
                    alt={FLAGSHIP_PRODUCT.alt}
                    loading="eager"
                    style={SEAMLESS_PRODUCT_MASK}
                    className="pointer-events-none h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-1 flex flex-col items-center">
                  <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5">
                    <h2
                      data-testid="hero-flagship-title"
                      className="font-display text-lg font-bold tracking-tight text-[#F9F8F5] sm:text-xl"
                    >
                      {FLAGSHIP_PRODUCT.displayName}
                    </h2>
                    <span className="text-sm font-bold text-[#FFEB33] tabular-nums sm:text-base">
                      {formatGbpPrice(FLAGSHIP_PRODUCT.priceGbp)}
                    </span>
                  </div>

                  {FLAGSHIP_PRODUCT.bracketName && (
                    <p
                      data-testid="hero-flagship-realname"
                      className="mt-0.5 text-[4px] font-medium leading-tight tracking-[0.03em] text-[#C2C7D1]/90"
                    >
                      ({FLAGSHIP_PRODUCT.bracketName})
                    </p>
                  )}

                  <p
                    data-testid="hero-flagship-label"
                    className="mt-1 text-xs font-medium tracking-[0.06em] text-[#FFEB33]"
                  >
                    Flagship
                  </p>

                  <button
                    type="button"
                    data-no-swipe="true"
                    data-testid="hero-flagship-buy-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(FLAGSHIP_PRODUCT);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#F9F8F5]/90 transition-colors hover:text-[#FFEB33] whitespace-nowrap cursor-pointer"
                  >
                    <span>Get Charger</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>

              {/* Slide 1: Force Field (centered when swiped/clicked in) */}
              <article
                data-testid="hero-belkin-card"
                data-active={activeIndex === 1 ? 'true' : 'false'}
                className="group flex w-full shrink-0 flex-col items-center px-10 text-center sm:px-14"
              >
                <div
                  role="button"
                  tabIndex={0}
                  data-testid="hero-belkin-visual"
                  onClick={handleProductStageClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setActiveIndex(0);
                    }
                  }}
                  aria-label="Force Field — click or swipe right to return to Energy Conduit"
                  className="relative flex h-[clamp(185px,35vh,310px)] w-full max-w-[440px] cursor-grab items-center justify-center bg-transparent p-2.5 focus-visible:outline-2 focus-visible:outline-[#FFEB33] active:cursor-grabbing sm:p-3.5"
                >
                  <SafeImage
                    src={BELKIN_PRODUCT.imageSrc ?? ''}
                    alt={BELKIN_PRODUCT.alt}
                    loading="eager"
                    style={SEAMLESS_PRODUCT_MASK}
                    className="pointer-events-none h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-1 flex flex-col items-center">
                  <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5">
                    <h2
                      data-testid="hero-belkin-title"
                      className="font-display text-lg font-bold tracking-tight text-[#F9F8F5] sm:text-xl"
                    >
                      {BELKIN_PRODUCT.displayName}
                    </h2>
                    <span className="text-sm font-bold text-[#FFEB33] tabular-nums sm:text-base">
                      {formatGbpPrice(BELKIN_PRODUCT.priceGbp)}
                    </span>
                  </div>

                  {BELKIN_PRODUCT.bracketName && (
                    <p
                      data-testid="hero-belkin-realname"
                      className="mt-0.5 text-[4px] font-medium leading-tight tracking-[0.03em] text-[#C2C7D1]/90"
                    >
                      ({BELKIN_PRODUCT.bracketName})
                    </p>
                  )}

                  <p className="mt-1 text-xs font-medium tracking-[0.06em] text-[#679CE0]">
                    Portable 5K · Integrated Stand
                  </p>

                  <button
                    type="button"
                    data-no-swipe="true"
                    data-testid="hero-belkin-buy-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(BELKIN_PRODUCT);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#F9F8F5]/90 transition-colors hover:text-[#FFEB33] whitespace-nowrap cursor-pointer"
                  >
                    <span>Get Charger</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>

            {/* Borderless feathered liquid-glass shimmer/flicker edge affordance */}
            {!isForceFieldActive ? (
              <button
                type="button"
                data-no-swipe="true"
                data-testid="hero-glass-swipe-trigger"
                onClick={() => setActiveIndex(1)}
                aria-label="Reveal Force Field — click or swipe left"
                title="Swipe left or click to reveal Force Field"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)',
                }}
                className="group/glass absolute right-0 top-[42%] z-20 flex h-[56%] w-10 -translate-y-1/2 items-center justify-center overflow-hidden bg-gradient-to-l from-white/[0.08] via-[#8EC8FF]/[0.04] to-transparent backdrop-blur-[2px] transition-all duration-300 hover:w-12 hover:from-white/[0.14] focus-visible:outline-2 focus-visible:outline-[#FFEB33] cursor-pointer sm:w-14 sm:hover:w-16"
              >
                <span
                  aria-hidden="true"
                  className="animate-glass-sheen-left pointer-events-none absolute inset-y-0 w-9 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="animate-glass-edge-flicker pointer-events-none absolute inset-y-3 left-[3px] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFF8B3]/85 to-transparent shadow-[0_0_10px_rgba(255,248,179,0.55)]"
                />
              </button>
            ) : (
              <button
                type="button"
                data-no-swipe="true"
                data-testid="hero-glass-swipe-trigger"
                onClick={() => setActiveIndex(0)}
                aria-label="Return to Energy Conduit — click or swipe right"
                title="Swipe right or click to return to Energy Conduit"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)',
                }}
                className="group/glass absolute left-0 top-[42%] z-20 flex h-[56%] w-10 -translate-y-1/2 items-center justify-center overflow-hidden bg-gradient-to-r from-white/[0.08] via-[#8EC8FF]/[0.04] to-transparent backdrop-blur-[2px] transition-all duration-300 hover:w-12 hover:from-white/[0.14] focus-visible:outline-2 focus-visible:outline-[#FFEB33] cursor-pointer sm:w-14 sm:hover:w-16"
              >
                <span
                  aria-hidden="true"
                  className="animate-glass-sheen-right pointer-events-none absolute inset-y-0 w-9 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="animate-glass-edge-flicker pointer-events-none absolute inset-y-3 right-[3px] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFF8B3]/85 to-transparent shadow-[0_0_10px_rgba(255,248,179,0.55)]"
                />
              </button>
            )}
          </div>

          {/* Minimal hairline progress bars + subtle swipe prompt */}
          <div className="mt-2.5 flex flex-col items-center gap-1.5">
            <div
              role="tablist"
              aria-label="Hero product showcase"
              className="flex items-center gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeIndex === 0}
                aria-label="Show Energy Conduit"
                onClick={() => setActiveIndex(0)}
                className={`h-[3px] rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === 0
                    ? 'w-7 bg-[#FFEB33]'
                    : 'w-3.5 bg-white/25 hover:bg-white/50'
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={activeIndex === 1}
                aria-label="Show Force Field"
                onClick={() => setActiveIndex(1)}
                className={`h-[3px] rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === 1
                    ? 'w-7 bg-[#FFEB33]'
                    : 'w-3.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            </div>
            <p className="text-[10.5px] tracking-wide text-[#8E99AD]">
              {isForceFieldActive
                ? 'Swipe right or tap to return to Energy Conduit'
                : 'Swipe left or tap to reveal Force Field'}
            </p>
          </div>
        </div>
      </div>

      {/* Slim Grid.io baseline anchored cleanly to bottom edge */}
      <div className="relative border-t border-white/10 bg-[#06070B]/55 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-1.5 px-4 py-2 text-[11px] text-[#C2C7D1]/90 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-[#F9F8F5]">
              {BUSINESS_DETAILS.mainService}
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#FFEB33]"
            >
              Manchester Piccadilly
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span className="font-medium text-[#C68B59]">
              {BUSINESS_DETAILS.openingHours} daily
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href={telHref}
              className="font-semibold text-[#FFEB33] transition-colors hover:underline underline-offset-4"
            >
              {BUSINESS_DETAILS.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
