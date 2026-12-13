import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppPage } from '../App';
import { BUSINESS_DETAILS } from '../utils/business';
import {
  evaluatePowerhouseFlicker,
  type PowerhouseFlickerState,
} from '../utils/powerhouseFlicker';
import {
  computeFundraisingPercent,
  formatFundraisingCounter,
} from '../utils/fundraising';
import { EmitionWordmark } from './EmitionWordmark';

interface NavbarProps {
  activePage: AppPage;
  fundraisingRaisedGbp: number;
  onNavigateHome: (sectionId?: string) => void;
  onOpenMasterPlan: () => void;
  onPrimaryAction: () => void;
}

const SECONDARY_SECTION_LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Location', id: 'location' },
  { label: 'Contact', id: 'contact' },
] as const;

export function Navbar({
  activePage,
  fundraisingRaisedGbp,
  onNavigateHome,
  onOpenMasterPlan,
  onPrimaryAction,
}: NavbarProps) {
  const fundraisingLabel = formatFundraisingCounter(fundraisingRaisedGbp);
  const fundraisingPercent = computeFundraisingPercent(fundraisingRaisedGbp);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [flickerState, setFlickerState] = useState<PowerhouseFlickerState>(() => {
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('testFlicker') === '1'
    ) {
      return evaluatePowerhouseFlicker(800, true);
    }
    return { label: 'Powerhouse', isMitochondria: false, opacity: 1 };
  });

  useEffect(() => {
    const triggerOnStart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('testFlicker') === '1';
    const startedAt = performance.now();

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const next = evaluatePowerhouseFlicker(elapsed, triggerOnStart);
      setFlickerState((prev) =>
        prev.label === next.label &&
        prev.isMitochondria === next.isMitochondria &&
        prev.opacity === next.opacity
          ? prev
          : next,
      );
    }, 60);

    return () => window.clearInterval(intervalId);
  }, []);

  const handleSectionClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  const handleMasterPlanClick = () => {
    setMobileOpen(false);
    onOpenMasterPlan();
  };

  const handleMobileAction = () => {
    setMobileOpen(false);
    onPrimaryAction();
  };

  return (
    <header
      data-testid="site-header"
      className="sticky top-0 z-40 border-b border-[#234C87]/45 bg-[#070A12]/82 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-3.5 pb-1.5 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Emition reduced by 20% (24px) with Electron Merchant made 80% smaller */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSectionClick();
          }}
          className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0"
        >
          <span
            data-testid="navbar-emition"
            className="text-[24px] leading-none text-[#FFF8B3]"
          >
            <EmitionWordmark />
          </span>
          <span
            data-testid="navbar-electron-merchant"
            className="text-[1.44px] font-semibold tracking-[0.04em] text-[#679CE0] leading-none"
          >
            {BUSINESS_DETAILS.businessType}
          </span>
        </a>

        {/* Zone 2: Powerhouse (shifted left 3cm, flickers to Mitochondria every 30s) + About..Master plan (moved 3cm further away from Powerhouse & 30% smaller) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center md:gap-4 lg:gap-6 text-sm font-medium text-[#C2C7D1]"
        >
          <a
            href="#services"
            data-testid="nav-powerhouse-link"
            data-flicker-label={flickerState.label}
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('services');
            }}
            style={{ opacity: flickerState.opacity }}
            className={`relative inline-flex w-[5.5rem] items-center justify-center overflow-visible py-1 transition-colors duration-150 whitespace-nowrap shrink-0 md:-translate-x-4 lg:-translate-x-10 xl:-translate-x-[3cm] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#FFEB33] after:transition-all after:duration-200 hover:after:w-full ${
              flickerState.isMitochondria
                ? 'font-viner font-normal text-[0.96rem] leading-none text-[#FFF8B3] drop-shadow-[0_0_10px_rgba(255,248,179,0.45)]'
                : 'hover:text-white'
            }`}
          >
            {flickerState.label}
          </a>

          <div
            data-testid="nav-secondary-group"
            className="inline-flex items-center md:gap-4 lg:gap-5 text-[9.8px] md:translate-x-6 lg:translate-x-12 xl:translate-x-[2cm]"
          >
            {SECONDARY_SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-testid={`nav-link-${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(item.id);
                }}
                className="relative py-1 transition-colors duration-200 hover:text-white whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#FFEB33] after:transition-all after:duration-200 hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
            <div className="relative inline-flex items-center shrink-0">
              <span
                data-testid="navbar-fundraising-counter"
                title="Master Plan profit fundraising progress toward £999,999 goal"
                className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 inline-flex flex-col items-center whitespace-nowrap"
              >
                <span className="text-[7px] font-bold leading-none tracking-wide text-[#FFEB33] tabular-nums">
                  {fundraisingLabel}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-0.5 block h-[1.5px] w-full min-w-[46px] overflow-hidden rounded-full bg-[#234C87]/70"
                >
                  <span
                    className="block h-full bg-[#FFEB33] transition-all duration-300"
                    style={{ width: `${fundraisingPercent}%` }}
                  />
                </span>
              </span>
              <a
                href="#master-plan"
                data-testid="nav-link-master-plan"
                onClick={(e) => {
                  e.preventDefault();
                  handleMasterPlanClick();
                }}
                aria-current={activePage === 'master-plan' ? 'page' : undefined}
                className={`relative py-1 transition-colors duration-200 whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-[#FFEB33] after:transition-all after:duration-200 ${
                  activePage === 'master-plan'
                    ? 'text-[#FFEB33] after:w-full'
                    : 'hover:text-white after:w-0 hover:after:w-full'
                }`}
              >
                Master plan
              </a>
            </div>
          </div>
        </nav>

        {/* Zone 3: Shifted cleanly left of the top-right Apple battery on BOTH mobile and desktop */}
        <div className="relative z-40 mr-[74px] flex items-center gap-3 shrink-0 sm:mr-28 md:mr-32 lg:mr-32 xl:mr-36">
          <button
            type="button"
            data-testid="navbar-light-the-way-btn"
            onClick={onPrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#FFEB33] px-5 py-2.5 text-xs font-bold tracking-wide text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {BUSINESS_DETAILS.mainCta}
          </button>

          <button
            type="button"
            data-testid="mobile-menu-toggle-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="relative z-40 inline-flex md:hidden items-center justify-center rounded-sm border border-[#1D4273] bg-[#0B1322] p-2 text-white transition-colors hover:border-[#FFEB33] hover:text-[#FFEB33] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-[#1D4273]/60 bg-[#050507] px-6 py-5"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-4">
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                handleSectionClick('services');
              }}
              style={{ opacity: flickerState.opacity }}
              className={`py-1.5 text-base transition-colors ${
                flickerState.isMitochondria
                  ? 'font-viner font-normal text-base text-[#FFF8B3]'
                  : 'font-medium text-white hover:text-[#FFEB33]'
              }`}
            >
              {flickerState.label}
            </a>
            {SECONDARY_SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(item.id);
                }}
                className="py-1.5 text-base font-medium text-white hover:text-[#FFEB33] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="flex flex-col py-1.5">
              <span className="text-[11px] font-bold tracking-wide text-[#FFEB33] tabular-nums">
                {fundraisingLabel}
              </span>
              <a
                href="#master-plan"
                onClick={(e) => {
                  e.preventDefault();
                  handleMasterPlanClick();
                }}
                aria-current={activePage === 'master-plan' ? 'page' : undefined}
                className={`text-base font-medium transition-colors ${
                  activePage === 'master-plan'
                    ? 'text-[#FFEB33]'
                    : 'text-white hover:text-[#FFEB33]'
                }`}
              >
                Master plan
              </a>
            </div>
            <button
              type="button"
              onClick={handleMobileAction}
              className="mt-2 inline-flex w-full items-center justify-center rounded-sm bg-[#FFEB33] px-5 py-3 text-sm font-bold text-[#102C52] transition-colors hover:bg-[#FFF480] cursor-pointer"
            >
              {BUSINESS_DETAILS.mainCta}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
