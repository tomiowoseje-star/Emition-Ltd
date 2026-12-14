import { ArrowLeft, ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assets';
import {
  BUSINESS_DETAILS,
  formatMailtoHref,
  formatTelHref,
  formatWhatsAppHref,
} from '../utils/business';
import {
  computeFundraisingPercent,
  formatFundraisingCounter,
  type FundraisingState,
} from '../utils/fundraising';
import { EmitionWordmark } from './EmitionWordmark';
import { SafeImage } from './SafeImage';

interface MasterPlanPageProps {
  fundraising: FundraisingState;
  onBackHome: () => void;
  onGoToContact: () => void;
}

const PLAN_STAGES = [
  {
    number: '01.',
    horizon: 'Today · Manchester Piccadilly',
    title: 'Eradicate Dead Phones',
    summary:
      'Launch dependable evening mobile phone charging (6-10 pm) around Manchester Piccadilly—delivering immediate electron transfer where commuters and city visitors need it most.',
  },
  {
    number: '02.',
    horizon: 'Expansion · Across Manchester',
    title: 'Local Electron Transfer Nodes',
    summary:
      'Scale portable battery capacity and regulated voltage hubs outward from Piccadilly Station across Manchester neighbourhoods and busy evening corridors.',
  },
  {
    number: '03.',
    horizon: 'Long-Term Vision · 2040',
    title: '100% Sustainable Manchester by 2040',
    summary:
      'Evolve from street-level electron merchant operations into a clean electricity distribution network designed to convert Manchester into a 100% sustainable city by 2040.',
  },
] as const;

export function MasterPlanPage({
  fundraising,
  onBackHome,
  onGoToContact,
}: MasterPlanPageProps) {
  const fundraisingLabel = formatFundraisingCounter(fundraising.raisedGbp);
  const fundraisingPercent = computeFundraisingPercent(fundraising.raisedGbp);
  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const whatsappHref = formatWhatsAppHref(
    BUSINESS_DETAILS.phoneRaw,
    `Hello ${BUSINESS_DETAILS.name}, I would like to discuss your Master plan for Manchester.`,
  );
  const mailtoHref = formatMailtoHref(
    BUSINESS_DETAILS.email,
    `${BUSINESS_DETAILS.name} — Master plan enquiry`,
  );

  return (
    <section
      data-testid="master-plan-page"
      className="min-h-[82vh] border-b border-[#234C87]/45 bg-[#07090F]/56 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#679CE0] transition-colors hover:text-[#FFEB33] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to main page</span>
        </button>

        {/* Fundraising progress readout above Master Plan */}
        <div
          data-testid="master-plan-fundraising"
          className="mt-6 max-w-md border-b border-[#234C87]/50 pb-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xs font-medium text-[#C2C7D1]">
              Master Plan Fundraising
            </span>
            <span
              data-testid="master-plan-fundraising-counter"
              className="text-sm font-bold text-[#FFEB33] tabular-nums"
            >
              {fundraisingLabel}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#10203A]">
            <div
              className="h-full bg-[#FFEB33] transition-all duration-300"
              style={{ width: `${fundraisingPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#679CE0]">
              Master plan
            </p>
            <h1
              className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F9F8F5] sm:text-5xl leading-tight"
              style={{ textWrap: 'balance' }}
            >
              From eradicating dead phones to a{' '}
              <span className="text-[#FFEB33]">
                100% sustainable Manchester by 2040
              </span>
              .
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C2C7D1] sm:text-lg">
              <EmitionWordmark className="text-xl text-[#FFF8B3]" /> begins
              with a practical first step—charging mobile phones in Manchester
              Piccadilly between{' '}
              <span className="font-semibold text-[#C68B59]">
                {BUSINESS_DETAILS.openingHours}
              </span>
              —while laying the groundwork for clean, city-wide electron transfer
              and electricity distribution across {BUSINESS_DETAILS.city}.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onGoToContact}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFEB33] px-7 py-3.5 text-sm font-bold text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap cursor-pointer"
              >
                <span>{BUSINESS_DETAILS.mainCta}</span>
                <ArrowRight className="h-4 w-4 text-[#102C52]" aria-hidden="true" />
              </button>

              <a
                href={telHref}
                className="inline-flex items-center gap-2 rounded-sm border border-[#285696]/70 bg-[#0B1528]/80 px-5 py-3.5 text-sm font-medium text-[#F9F8F5] transition-colors hover:border-[#FFEB33] hover:text-[#FFEB33] tabular-nums whitespace-nowrap"
              >
                <Phone className="h-4 w-4 text-[#FFEB33]" aria-hidden="true" />
                <span>{BUSINESS_DETAILS.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-sm border border-[#234C87]/65 bg-[#0B1528]/75">
              <SafeImage
                src={resolveAssetUrl(
                  'src/assets/images/emition_electron_grid_1795901677238.jpg',
                )}
                alt="Modular solid-state energy storage modules and copper voltage busbars with glowing yellow photon pathways"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[#234C87]/60 bg-[#234C87]/40 md:grid-cols-3">
          {PLAN_STAGES.map((stage) => (
            <article
              key={stage.number}
              className="flex flex-col justify-between bg-[#070A12]/80 p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#FFEB33] tabular-nums">
                    {stage.number}
                  </span>
                  <span className="text-xs font-medium text-[#C68B59]">
                    {stage.horizon}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[#F9F8F5]">
                  {stage.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#C2C7D1]">
                  {stage.summary}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-5 rounded-sm border border-[#234C87]/65 bg-[#0B1528]/78 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#679CE0]">
              Direct Enquiries · {BUSINESS_DETAILS.address}
            </p>
            <p className="mt-1.5 text-base font-medium text-[#F9F8F5]">
              Interested in our long-term Manchester electron transfer roadmap?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#679CE0] hover:text-[#FFEB33] transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#C68B59] hover:text-[#FFEB33] transition-colors"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{BUSINESS_DETAILS.email}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
