import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  calculateRoundedBatteryFillWidthPx,
  didBatteryChargeIncrease,
  getBatteryPercent,
  type WalletState,
} from '../utils/illumination';

const BATTERY_INNER_WIDTH_PX = 52;
const BATTERY_INNER_HEIGHT_PX = 24;
const BATTERY_INNER_RADIUS_PX = 5.5;

interface PhotonWalletProps {
  wallet: WalletState;
  onClaimCredits: () => void;
  onIlluminate: () => void;
  onResetDarkness: () => void;
}

export function PhotonWallet({
  wallet,
  onClaimCredits,
  onIlluminate,
  onResetDarkness,
}: PhotonWalletProps) {
  const batteryPercent = getBatteryPercent(wallet);
  const batteryFillWidthPx = calculateRoundedBatteryFillWidthPx(
    BATTERY_INNER_WIDTH_PX,
    BATTERY_INNER_HEIGHT_PX,
    BATTERY_INNER_RADIUS_PX,
    batteryPercent
  );
  const isDark = wallet.phase === 'dark';
  const isDead = isDark && !wallet.hasClaimedGrant;
  const isChargedDark = isDark && wallet.hasClaimedGrant;
  const isPluggedIn = batteryPercent >= 1;

  // Reveal "Let here be light" with a flicker-on effect ~2 seconds after plugging in the charger
  const [showIlluminateCta, setShowIlluminateCta] = useState(false);

  // Subtle internal electrical flow ripple whenever the charge percentage increases
  const prevPercentRef = useRef(batteryPercent);
  const [rippleCount, setRippleCount] = useState(0);
  const [isRippling, setIsRippling] = useState(false);

  useEffect(() => {
    const previous = prevPercentRef.current;
    prevPercentRef.current = batteryPercent;

    if (!didBatteryChargeIncrease(previous, batteryPercent)) {
      return;
    }

    setRippleCount((count) => count + 1);
    setIsRippling(true);

    const timer = window.setTimeout(() => {
      setIsRippling(false);
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [batteryPercent]);

  useEffect(() => {
    if (!isChargedDark) {
      setShowIlluminateCta(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setShowIlluminateCta(true);
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [isChargedDark]);

  if (wallet.phase === 'cutscene') {
    return null;
  }

  return (
    <>
      <aside
        aria-label="Power battery"
        data-testid="photon-wallet"
        data-battery-state={isDead ? 'dead' : 'charging-1'}
        data-battery-percent={batteryPercent}
        className="pointer-events-none fixed right-3 top-[16px] z-50 sm:right-5 sm:top-[18px]"
      >
        <div className="pointer-events-auto flex flex-col items-end">
        {/* Horizontal row: 20% smaller white USB cord tip (dark phase) + 20% smaller Apple-style battery */}
        <div className="flex items-center">
          {isDark && (
            <button
              type="button"
              data-testid="claim-photons-btn"
              onClick={isDead ? onClaimCredits : undefined}
              disabled={!isDead}
              aria-label={
                isDead
                  ? 'Plug in white USB cord to charge battery by 1'
                  : 'USB cord plugged into battery at 1'
              }
              className={`group relative flex items-center justify-end bg-transparent py-1 focus-visible:outline-2 focus-visible:outline-white ${
                isDead
                  ? 'pr-2 cursor-pointer'
                  : '-mr-[1.5px] transition-all duration-300 ease-out cursor-default'
              }`}
            >
              {/* 1.6cm white USB-C plug tip (20% smaller), illuminated clearly against dark site */}
              <svg
                data-testid="usb-cord-tip"
                viewBox="0 0 76 28"
                aria-hidden="true"
                className={`h-[14.5px] w-[1.6cm] overflow-visible drop-shadow-[0_0_8px_rgba(255,255,255,0.68)] transition-transform duration-200 ${
                  isDead ? 'animate-usb-nudge group-hover:scale-105' : ''
                }`}
              >
                <defs>
                  <linearGradient id="usb-cable-fade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                  </linearGradient>
                  <linearGradient id="usb-tip-metal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="50%" stopColor="#E6ECF5" />
                    <stop offset="100%" stopColor="#CFD8E6" />
                  </linearGradient>
                </defs>

                {/* Short white cord tail fading cleanly so only the tip is lit */}
                <rect
                  x="0"
                  y="11.5"
                  width="35"
                  height="5"
                  rx="2.5"
                  fill="url(#usb-cable-fade)"
                />
                {/* Sleek white strain-relief collar */}
                <rect
                  x="33"
                  y="9.5"
                  width="9"
                  height="9"
                  rx="2"
                  fill="#F3F6FA"
                />
                {/* Pure white Apple-style USB-C connector housing */}
                <rect
                  x="41"
                  y="6.5"
                  width="20"
                  height="15"
                  rx="3.5"
                  fill="#FFFFFF"
                />
                {/* Subtle molded specular line */}
                <line
                  x1="44"
                  y1="9"
                  x2="58"
                  y2="9"
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                {/* Precision USB-C connector tip pointing into the left side of the battery */}
                <rect
                  x="61"
                  y="9.5"
                  width="13.5"
                  height="9"
                  rx="2"
                  fill="url(#usb-tip-metal)"
                />
                <rect
                  x="65"
                  y="12.5"
                  width="6.5"
                  height="3"
                  rx="1"
                  fill="#94A3B8"
                  opacity="0.55"
                />
              </svg>
            </button>
          )}

          {/* 20% smaller Apple-style battery (54x26px) with soft near-translucent white outer border */}
          <button
            type="button"
            data-testid="apple-battery"
            data-ripple-active={isRippling ? 'true' : 'false'}
            data-ripple-count={rippleCount}
            onClick={
              isDead
                ? onClaimCredits
                : isChargedDark && showIlluminateCta
                  ? onIlluminate
                  : undefined
            }
            aria-label={
              isDead
                ? 'Dead battery at 0. Click to plug in USB cord and charge to 1.'
                : isChargedDark
                  ? 'Battery charging at 1. Click to light the site.'
                  : 'Battery charging at 1'
            }
            className={`apple-battery-shell relative flex items-center bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-white/70 ${
              isDead || (isChargedDark && showIlluminateCta)
                ? 'cursor-pointer'
                : 'cursor-default'
            }`}
          >
            {/* Outer rounded Apple battery body (54x26px, softened almost-translucent white boundary) */}
            <span
              className="relative flex h-[26px] w-[54px] items-center overflow-hidden rounded-[6.5px] border border-white/28 bg-[#0C0F16]/90 p-0 shadow-[0_0_12px_rgba(255,255,255,0.14),inset_0_0_0.5px_rgba(255,255,255,0.16)] transition-all duration-400"
            >
              {/* Inner clipped chamber flush to the softened border (exact 1% interior area red hint + internal electric ripple) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5.5px]"
              >
                {isPluggedIn && (
                  <svg
                    data-testid="apple-battery-fill"
                    data-fill-width-px={batteryFillWidthPx}
                    viewBox={`0 0 ${BATTERY_INNER_WIDTH_PX} ${BATTERY_INNER_HEIGHT_PX}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 z-10 h-full w-full"
                  >
                    <defs>
                      <clipPath id="battery-inner-area-clip">
                        <rect
                          x="0"
                          y="0"
                          width={BATTERY_INNER_WIDTH_PX}
                          height={BATTERY_INNER_HEIGHT_PX}
                          rx={BATTERY_INNER_RADIUS_PX}
                          ry={BATTERY_INNER_RADIUS_PX}
                        />
                      </clipPath>
                    </defs>
                    <rect
                      x="0"
                      y="0"
                      width={batteryFillWidthPx}
                      height={BATTERY_INNER_HEIGHT_PX}
                      fill="#FF3B30"
                      clipPath="url(#battery-inner-area-clip)"
                    />
                  </svg>
                )}

                {/* Subtle internal electrical flow ripple triggered whenever charge percentage increases */}
                {isRippling && (
                  <span
                    key={rippleCount}
                    data-testid="battery-charge-ripple"
                    className="pointer-events-none absolute inset-0 z-15 overflow-hidden"
                  >
                    <span className="animate-battery-ripple-ring absolute left-0 top-1/2 h-[22px] w-[22px] rounded-full border border-white/55" />
                    <span className="animate-battery-ripple-sweep absolute inset-y-0 left-0 w-[62%]" />
                  </span>
                )}
              </span>

              {/* Numeric charge percent readout (NO % sign): centered in the middle, sized to match the lightning bolt */}
              <span
                data-testid="battery-percent"
                className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-[17px] font-bold leading-none tracking-tight text-white tabular-nums select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.88)]"
              >
                {batteryPercent}
              </span>

              {/* Crisp white electricity bolt in the right third, strictly within the battery boundary */}
              {isPluggedIn && (
                <svg
                  data-testid="battery-bolt-icon"
                  viewBox="0 0 14 20"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[5px] top-1/2 z-20 h-[15px] w-[10.5px] -translate-y-1/2 drop-shadow-[0_0_4px_rgba(255,255,255,0.45)]"
                >
                  <path
                    d="M8.3 0.5L1.4 11.0H6.6L5.5 19.5L12.6 8.8H7.4L8.3 0.5Z"
                    fill="#FFFFFF"
                  />
                </svg>
              )}
            </span>

            {/* Softened near-translucent Apple battery positive terminal nub (20% smaller) */}
            <span
              aria-hidden="true"
              className={`ml-[1.5px] h-[10px] w-[3px] rounded-r-[2px] transition-all duration-300 ${
                isDead
                  ? 'bg-white/30 shadow-[0_0_8px_rgba(255,255,255,0.14)]'
                  : 'bg-white/28'
              }`}
            />
          </button>
        </div>

        {/* Dark mode charged to 1: flicker 'Let here be light' on ~2 seconds after plugging in */}
        {isChargedDark && showIlluminateCta && (
          <button
            type="button"
            data-testid="illuminate-btn"
            onClick={onIlluminate}
            className="animate-light-flicker-on mt-3 inline-flex items-center justify-center rounded-sm bg-[#FFEB33] px-5 py-2.5 text-sm font-bold leading-tight text-[#102C52] shadow-[0_0_24px_rgba(255,235,51,0.38)] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap cursor-pointer"
          >
            Let here be light
          </button>
        )}

        </div>
      </aside>

      {/* Illuminated state: Dim Lights docked cleanly at bottom-right above the baseline so it never overlaps hero light/text on mobile or desktop */}
      {!isDark && (
        <button
          type="button"
          data-testid="dim-lights-btn"
          onClick={onResetDarkness}
          className="fixed bottom-16 right-3 z-40 inline-flex items-center gap-1.5 rounded-sm border border-[#1D4273]/85 bg-[#0B1322]/90 px-2.5 py-1.5 text-[10px] font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-[#FFEB33] hover:text-[#FFEB33] whitespace-nowrap cursor-pointer sm:bottom-14 sm:right-5 sm:px-3 sm:text-[11px]"
        >
          <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Dim Lights</span>
        </button>
      )}
    </>
  );
}

