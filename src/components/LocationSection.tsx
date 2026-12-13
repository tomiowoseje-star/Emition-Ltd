import { Navigation } from 'lucide-react';
import {
  BUSINESS_DETAILS,
  formatDirectionsHref,
  formatTelHref,
  formatWhatsAppHref,
} from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';

interface LocationSectionProps {
  onOpenMission: () => void;
}

export function LocationSection({ onOpenMission }: LocationSectionProps) {
  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const whatsappHref = formatWhatsAppHref(
    BUSINESS_DETAILS.phoneRaw,
    `Hello ${BUSINESS_DETAILS.name}, I am enquiring from ${BUSINESS_DETAILS.city}.`,
  );
  const directionsHref = formatDirectionsHref(
    BUSINESS_DETAILS.address,
    BUSINESS_DETAILS.city,
  );

  return (
    <section
      id="location"
      className="border-b border-white/10 bg-[#080D18]/56 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wider text-[#679CE0]">
              Location
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Based in {BUSINESS_DETAILS.city}, serving evening power needs.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D0D6E0]">
              <EmitionWordmark className="text-lg text-[#FFF8B3]" /> operates
              from{' '}
              <span className="font-medium text-[#F9F8F5]">
                {BUSINESS_DETAILS.address}
              </span>
              , delivering evening mobile phone charging around Manchester
              Piccadilly —{' '}
              <a
                href="#mission"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenMission();
                }}
                className="font-semibold text-[#FFF8B3] underline decoration-[#FFF8B3]/55 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
              >
                eradicating dead phones
              </a>
              .
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#C2C7D1]">
              <span className="text-[#F9F8F5]">
                {BUSINESS_DETAILS.address}, {BUSINESS_DETAILS.city}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="font-medium text-[#C68B59]">
                Open {BUSINESS_DETAILS.openingHours}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#FFEB33] px-6 py-3 text-sm font-bold text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap shrink-0"
              >
                <Navigation className="h-4 w-4 text-[#102C52]" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
              <a
                href={telHref}
                className="text-sm font-medium text-[#F9F8F5] underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33] whitespace-nowrap shrink-0 tabular-nums"
              >
                Call {BUSINESS_DETAILS.phoneDisplay}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[#679CE0] underline decoration-[#679CE0]/40 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33] whitespace-nowrap shrink-0"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Open architectural Manchester node visual */}
          <div className="lg:col-span-6">
            <div className="flex flex-col items-center border-t border-white/10 pt-10 text-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <svg
                aria-hidden="true"
                viewBox="0 0 280 160"
                className="h-40 w-full max-w-[280px]"
                fill="none"
              >
                <circle
                  cx="140"
                  cy="80"
                  r="62"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
                <circle
                  cx="140"
                  cy="80"
                  r="38"
                  stroke="rgba(255,235,51,0.45)"
                  strokeWidth="1"
                />
                <line
                  x1="20"
                  y1="80"
                  x2="260"
                  y2="80"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
                <line
                  x1="140"
                  y1="10"
                  x2="140"
                  y2="150"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
                <path
                  d="M145 44 L123 82 H140 L134 116 L157 76 H140 Z"
                  fill="#FFEB33"
                />
              </svg>

              <p className="mt-5 font-display text-2xl font-bold text-[#F9F8F5]">
                {BUSINESS_DETAILS.address}
              </p>
              <p className="mt-1 text-sm text-[#98A6BD]">
                {BUSINESS_DETAILS.city} · Evening Service{' '}
                <span className="text-[#C68B59]">
                  {BUSINESS_DETAILS.openingHours}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
