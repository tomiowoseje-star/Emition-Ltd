import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { BUSINESS_DETAILS, type ServiceOption } from '../utils/business';
import {
  PRODUCT_CATEGORIES,
  STRETCH_TIER_PRODUCT,
  formatGbpPrice,
  type ProductItem,
} from '../utils/products';
import { EmitionWordmark } from './EmitionWordmark';
import { ProductVisual } from './ProductVisual';

interface ServicesSectionProps {
  onSelectProduct: (product: ProductItem) => void;
  onContactWithIntent: (service: ServiceOption, message: string) => void;
  onOpenMission: () => void;
  onOpenMasterPlan: () => void;
}

const STRETCH_TOGGLE_PHRASE =
  'Looking to invest further? View the Stretch Tier';

export function ServicesSection({
  onSelectProduct,
  onContactWithIntent,
  onOpenMission,
  onOpenMasterPlan,
}: ServicesSectionProps) {
  const [stretchOpen, setStretchOpen] = useState(false);

  const chimeraCategory = PRODUCT_CATEGORIES.find((cat) => cat.locked);

  return (
    <section
      id="services"
      aria-labelledby="mission-core-heading"
      className="border-b border-white/10 bg-[#06070B]/68 py-24 lg:py-32"
    >
      {/* Hidden SVG filter producing crisp electrical-current micro-arc distortion on the aura layer */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute"
      >
        <defs>
          <filter
            id="electric-current-arc"
            x="-8%"
            y="-40%"
            width="116%"
            height="180%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.09 0.38"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.08 0.34;0.12 0.46;0.07 0.3;0.11 0.42;0.08 0.34"
                dur="1.28s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Centered minimalist mission header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-wider text-[#679CE0]">
            Powerhouse · Core Mission
          </p>
          <h2
            id="mission-core-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            Real-world power where Manchester moves.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#C2C7D1]">
            <EmitionWordmark className="text-lg text-[#FFF8B3]" /> exists for
            two things: putting live evening charge directly in your hands at
            Manchester Piccadilly, and building the community backing required
            for{' '}
            <a
              href="#mission"
              onClick={(e) => {
                e.preventDefault();
                onOpenMission();
              }}
              className="text-[#FFF8B3] underline decoration-[#FFF8B3]/50 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
            >
              eradicating dead phones
            </a>
            .
          </p>
        </div>

        {/* Core Mission Asymmetric 2-Pillar Architectural Split (No duplicate MagSafe / Belkin cards) */}
        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-white/10 pt-12 lg:grid-cols-12 lg:gap-0 lg:pt-14">
          {/* Pillar 01: Electron Transfer (Real-world charging at Manchester Piccadilly) */}
          <article
            data-testid="mission-pillar-electron-transfer"
            className="flex flex-col justify-between lg:col-span-7 lg:border-r lg:border-white/10 lg:pr-12"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9AA6BA]">
                <span className="font-semibold text-[#FFEB33] tabular-nums">
                  01
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#679CE0]">Manchester Piccadilly</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#C68B59] tabular-nums">
                  {BUSINESS_DETAILS.openingHours} daily
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F9F8F5] sm:text-3xl">
                Electron Transfer
              </h3>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D0D6E0]">
                Real-world evening charging right around Manchester Piccadilly.
                When your phone drops into red between platforms, work, or a
                night out, we meet you on the ground with dependable power—no
                hunting for broken wall sockets or locked charging kiosks.
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#679CE0]">Operating Zone</dt>
                  <dd className="mt-1 text-sm font-medium text-[#F9F8F5]">
                    Manchester Piccadilly
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#679CE0]">Evening Window</dt>
                  <dd className="mt-1 text-sm font-medium text-[#C68B59] tabular-nums">
                    {BUSINESS_DETAILS.openingHours} daily
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#679CE0]">Direct Handoff</dt>
                  <dd className="mt-1 text-sm font-medium text-[#F9F8F5] tabular-nums">
                    {BUSINESS_DETAILS.phoneDisplay}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                data-testid="mission-cta-electron-transfer"
                onClick={() =>
                  onContactWithIntent(
                    'Electron Transfer / Charging',
                    'Looking for real-world Electron Transfer charging near Manchester Piccadilly (6–10 pm).',
                  )
                }
                className="inline-flex items-center gap-2 rounded-sm bg-[#FFEB33] px-6 py-3 text-xs font-bold tracking-wide text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
              >
                <span>Request Electron Transfer</span>
                <ArrowRight
                  className="h-4 w-4 text-[#102C52]"
                  aria-hidden="true"
                />
              </button>

              <span className="text-xs text-[#8E99AD]">
                Fast evening response via phone, WhatsApp, or form
              </span>
            </div>
          </article>

          {/* Pillar 02: Supporting the Project */}
          <article
            data-testid="mission-pillar-support"
            className="flex flex-col justify-between border-t border-white/10 pt-10 lg:col-span-5 lg:border-t-0 lg:pt-0 lg:pl-12"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9AA6BA]">
                <span className="font-semibold text-[#679CE0] tabular-nums">
                  02
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>Community Backed</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="tabular-nums">£999,999 Master Plan</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F9F8F5] sm:text-3xl">
                Supporting the Project
              </h3>

              <p className="mt-4 text-base leading-relaxed text-[#D0D6E0]">
                <EmitionWordmark className="text-lg text-[#FFF8B3]" /> is built
                independently from the streets of Manchester up. Every
                contribution, donation, and direct charger order funds wider
                evening coverage, more portable capacity, and the infrastructure
                to make dead phones a thing of the past.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-6 text-xs text-[#A6B2C6]">
                <button
                  type="button"
                  onClick={onOpenMasterPlan}
                  className="font-medium text-[#FFF8B3] underline decoration-[#FFF8B3]/45 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33] whitespace-nowrap cursor-pointer"
                >
                  View the Master Plan
                </button>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onOpenMission}
                  className="font-medium text-[#C2C7D1] underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#F9F8F5] hover:decoration-white whitespace-nowrap cursor-pointer"
                >
                  Read our Mission
                </button>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                data-testid="mission-cta-support"
                onClick={() =>
                  onContactWithIntent(
                    'Support & Donations',
                    'Interested in supporting Emition and contributing toward the Manchester mission.',
                  )
                }
                className="inline-flex items-center gap-2 rounded-sm border border-[#FFEB33]/65 bg-[#090F1C]/80 px-6 py-3 text-xs font-bold tracking-wide text-[#FFF8B3] transition-colors duration-200 hover:border-[#FFEB33] hover:bg-[#FFEB33] hover:text-[#102C52] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
              >
                <span>Support the Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* Preserved locked Chimera Spawning architectural hairline */}
        {chimeraCategory && (
          <div
            data-testid="product-category-chimera"
            aria-disabled="true"
            className="pointer-events-none mt-16 select-none border-t border-[#3B1519]/70 pt-8"
          >
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-baseline">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="relative inline-block">
                  <h3
                    data-testid="chimera-heading"
                    className="font-display text-2xl font-bold tracking-tight text-[#B52630] sm:text-3xl"
                  >
                    {chimeraCategory.heading}
                  </h3>
                  {chimeraCategory.statusLabel && (
                    <span
                      data-testid="chimera-spawning"
                      className="animate-chimera-spawning pointer-events-none absolute left-1/2 top-[57%] -translate-x-1/2 -translate-y-1/2 -rotate-[5deg] whitespace-nowrap font-sans text-[8.5px] font-[490] tracking-[0.14em] text-[#FFEB33] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] sm:text-[9.1px]"
                    >
                      {chimeraCategory.statusLabel}
                    </span>
                  )}
                </span>
              </div>
              <p className="text-sm text-[#6E353A] sm:text-right">
                {chimeraCategory.subtitle}
              </p>
            </div>
          </div>
        )}

        {/* Quietly tucked at the bottom: Electrified heartbeat-flickering Stretch Tier toggle */}
        <div className="mt-12 border-t border-white/10 pt-10 text-center">
          <button
            type="button"
            data-testid="stretch-tier-toggle"
            aria-expanded={stretchOpen}
            aria-controls="stretch-tier-panel"
            onClick={() => setStretchOpen((prev) => !prev)}
            className="electrified-stretch-btn group inline-flex flex-col items-center gap-2 bg-transparent px-3 py-2 cursor-pointer"
          >
            <span className="electrified-heartbeat-shell inline-flex items-center gap-2.5">
              <span className="relative inline-block text-[15px] sm:text-base">
                {/* Crackling electric-current arc aura directly behind crisp foreground strokes */}
                <span
                  aria-hidden="true"
                  className="electrified-current-arc-aura pointer-events-none absolute inset-0 select-none"
                >
                  {STRETCH_TOGGLE_PHRASE}
                </span>
                {/* Live flowing high-voltage current typography */}
                <span
                  data-testid="stretch-tier-electrified-phrase"
                  className="electrified-current-text relative"
                >
                  {STRETCH_TOGGLE_PHRASE}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#8CD0FF] transition-transform duration-300 ${
                  stretchOpen ? 'rotate-180 text-[#FFEB33]' : ''
                }`}
                aria-hidden="true"
              />
            </span>

            {/* Razor-thin live electric current filament pulsing in sync with the heartbeat */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 10"
              className="h-2.5 w-52 sm:w-64 overflow-visible"
              fill="none"
            >
              <defs>
                <linearGradient
                  id="stretch-current-wire-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="rgba(99,181,255,0)" />
                  <stop offset="28%" stopColor="#6BC0FF" />
                  <stop offset="52%" stopColor="#FFFFFF" />
                  <stop offset="72%" stopColor="#FFEB33" />
                  <stop offset="100%" stopColor="rgba(99,181,255,0)" />
                </linearGradient>
              </defs>
              <path
                d="M4 5 L42 5 L49 2 L55 8 L63 5 L118 5 L124 1.5 L131 8.5 L138 5 L196 5 L203 2.5 L209 7.5 L216 5 L256 5"
                stroke="rgba(103,184,255,0.22)"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 5 L42 5 L49 2 L55 8 L63 5 L118 5 L124 1.5 L131 8.5 L138 5 L196 5 L203 2.5 L209 7.5 L216 5 L256 5"
                stroke="url(#stretch-current-wire-grad)"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="electrified-wire-path"
              />
            </svg>
          </button>

          {stretchOpen && (
            <div
              id="stretch-tier-panel"
              className="mx-auto mt-10 max-w-md text-center"
            >
              <article
                data-testid={`product-card-${STRETCH_TIER_PRODUCT.id}`}
                className="group flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(STRETCH_TIER_PRODUCT)}
                  aria-label={`Order ${STRETCH_TIER_PRODUCT.displayName} (${STRETCH_TIER_PRODUCT.bracketName}) for ${formatGbpPrice(STRETCH_TIER_PRODUCT.priceGbp)}`}
                  className="w-full max-w-[380px] cursor-pointer bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-[#FFEB33]"
                >
                  <ProductVisual product={STRETCH_TIER_PRODUCT} borderless />
                </button>

                <div className="mt-2 flex flex-col items-center">
                  <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5">
                    <h3
                      data-testid="stretch-tier-title"
                      className="font-display text-lg font-bold tracking-tight text-[#F9F8F5] sm:text-xl"
                    >
                      {STRETCH_TIER_PRODUCT.displayName}
                    </h3>
                    <span className="text-sm font-bold text-[#FFEB33] tabular-nums sm:text-base">
                      {formatGbpPrice(STRETCH_TIER_PRODUCT.priceGbp)}
                    </span>
                  </div>

                  {STRETCH_TIER_PRODUCT.bracketName && (
                    <p
                      data-testid="stretch-tier-realname"
                      className="mt-0.5 text-[4px] font-medium leading-tight tracking-[0.03em] text-[#C2C7D1]/90"
                    >
                      ({STRETCH_TIER_PRODUCT.bracketName})
                    </p>
                  )}

                  <p className="mt-1 text-xs font-medium tracking-[0.06em] text-[#C68B59]">
                    Stretch Tier · Deeper Backing
                  </p>

                  <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#B4BECE] sm:text-sm">
                    {STRETCH_TIER_PRODUCT.specNote}
                  </p>

                  <button
                    type="button"
                    data-testid="stretch-tier-buy-btn"
                    onClick={() => onSelectProduct(STRETCH_TIER_PRODUCT)}
                    aria-label={`Order ${STRETCH_TIER_PRODUCT.displayName} for ${formatGbpPrice(STRETCH_TIER_PRODUCT.priceGbp)}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#F9F8F5]/90 transition-colors hover:text-[#FFEB33] whitespace-nowrap cursor-pointer"
                  >
                    <span>Back Stretch Tier</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
