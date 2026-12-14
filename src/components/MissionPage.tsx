import { ArrowLeft, ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assets';
import {
  BUSINESS_DETAILS,
  formatMailtoHref,
  formatTelHref,
  formatWhatsAppHref,
} from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';
import { SafeImage } from './SafeImage';

interface MissionPageProps {
  onBackHome: () => void;
  onGoToProducts: () => void;
  onGoToContact: () => void;
}

const MISSION_PILLARS = [
  {
    number: '01.',
    focus: 'Manchester Piccadilly · 6-10 pm',
    title: 'Evening Street-Level Rescue',
    summary:
      'When evening batteries hit single digits around Manchester Piccadilly, we deliver immediate, dependable charging so nobody is stranded without maps, tickets, or a way home.',
  },
  {
    number: '02.',
    focus: 'Energy conduit · Force field',
    title: 'Hardware Built to Keep You Powered',
    summary:
      'From fast USB-C wall adapters and MagSafe cables to slim 5K magnetic power banks and 2-in-1 docks, every product we stock is chosen to stop dead batteries before they happen.',
  },
  {
    number: '03.',
    focus: 'Piccadilly Station',
    title: 'Direct Manchester Electron Transfer',
    summary:
      'No call-centre delays or empty promises—reach an independent Manchester electron merchant directly by phone, WhatsApp, or email whenever you need reliable power.',
  },
] as const;

export function MissionPage({
  onBackHome,
  onGoToProducts,
  onGoToContact,
}: MissionPageProps) {
  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const whatsappHref = formatWhatsAppHref(
    BUSINESS_DETAILS.phoneRaw,
    `Hello ${BUSINESS_DETAILS.name}, I would like to enquire about phone charging and chargers in ${BUSINESS_DETAILS.city}.`,
  );
  const mailtoHref = formatMailtoHref(
    BUSINESS_DETAILS.email,
    `${BUSINESS_DETAILS.name} — Mission enquiry`,
  );

  return (
    <section
      data-testid="mission-page"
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

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#679CE0]">
              Our Mission
            </p>
            <h1
              className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F9F8F5] sm:text-5xl leading-tight"
              style={{ textWrap: 'balance' }}
            >
              To{' '}
              <span className="text-[#FFF8B3]">eradicate dead phones</span>{' '}
              across {BUSINESS_DETAILS.city}.
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C2C7D1] sm:text-lg">
              <EmitionWordmark className="text-xl text-[#FFF8B3]" /> exists for
              one straightforward reason: a dead phone should never cut short
              your evening, your journey, or your connection. Starting around
              Manchester Piccadilly between{' '}
              <span className="font-semibold text-[#C68B59]">
                {BUSINESS_DETAILS.openingHours}
              </span>
              , we deliver dependable electron transfer and ready-to-go charging
              gear wherever power runs low.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onGoToProducts}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFEB33] px-7 py-3.5 text-sm font-bold text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap cursor-pointer"
              >
                <span>Browse Chargers</span>
                <ArrowRight className="h-4 w-4 text-[#102C52]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onGoToContact}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#285696]/70 bg-[#0B1528]/80 px-5 py-3.5 text-sm font-medium text-[#F9F8F5] transition-colors hover:border-[#FFEB33] hover:text-[#FFEB33] whitespace-nowrap cursor-pointer"
              >
                <span>{BUSINESS_DETAILS.mainCta}</span>
              </button>

              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-2 py-3 text-sm font-medium text-[#679CE0] transition-colors hover:text-[#FFEB33] tabular-nums whitespace-nowrap"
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
                  'src/assets/images/emition_piccadilly_charging_1795901677749.jpg',
                )}
                alt="Portable denim-blue battery unit charging a smartphone in a Manchester Piccadilly concourse setting"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[#234C87]/60 bg-[#234C87]/40 md:grid-cols-3">
          {MISSION_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="flex flex-col justify-between bg-[#070A12]/80 p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#FFEB33] tabular-nums">
                    {pillar.number}
                  </span>
                  <span className="text-xs font-medium text-[#C68B59]">
                    {pillar.focus}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[#F9F8F5]">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#C2C7D1]">
                  {pillar.summary}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-5 rounded-sm border border-[#234C87]/65 bg-[#0B1528]/78 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#679CE0]">
              Evening Power · {BUSINESS_DETAILS.address}
            </p>
            <p className="mt-1.5 text-base font-medium text-[#F9F8F5]">
              Running low near Manchester Piccadilly between{' '}
              {BUSINESS_DETAILS.openingHours}? Reach us right away.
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
