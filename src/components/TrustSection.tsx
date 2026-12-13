import { BUSINESS_DETAILS } from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';

interface TrustPoint {
  number: string;
  title: string;
  description: string;
}

const TRUST_POINTS: readonly TrustPoint[] = [
  {
    number: '01.',
    title: 'Direct Call, WhatsApp & Email',
    description: `Reach ${BUSINESS_DETAILS.name} directly on ${BUSINESS_DETAILS.phoneDisplay} or email ${BUSINESS_DETAILS.email}.`,
  },
  {
    number: '02.',
    title: `Focused Evening Hours (${BUSINESS_DETAILS.openingHours})`,
    description:
      'Consistent evening availability when commuter phones and portable batteries need reliable electron transfer.',
  },
  {
    number: '03.',
    title: 'Piccadilly Station Base',
    description: `Grounded locally at ${BUSINESS_DETAILS.address}, ${BUSINESS_DETAILS.city}, serving evening commuters and travellers.`,
  },
  {
    number: '04.',
    title: 'Eradicating Dead Phones',
    description: `Keeping mobile phones charged and connected across ${BUSINESS_DETAILS.city} after dark.`,
  },
];

interface TrustSectionProps {
  onOpenMission: () => void;
}

export function TrustSection({ onOpenMission }: TrustSectionProps) {
  return (
    <section
      id="why-choose-us"
      className="border-b border-white/10 bg-[#06070B]/58 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-wider text-[#679CE0]">
            Why Choose <EmitionWordmark className="text-base text-[#FFF8B3]" />
          </p>
          <h2
            className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Practical standards built around real Manchester demand.
          </h2>
        </div>

        {/* Pure Grid.io architectural hairline 4-column strip */}
        <div className="mt-16 grid grid-cols-1 divide-y divide-white/10 border-t border-b border-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {TRUST_POINTS.map((point) => (
            <div key={point.number} className="px-0 py-8 sm:px-6 lg:py-10">
              <span className="text-xs font-semibold text-[#FFEB33] tabular-nums">
                {point.number}
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#F9F8F5]">
                {point.number === '04.' ? (
                  <a
                    href="#mission"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMission();
                    }}
                    className="text-[#FFF8B3] underline decoration-[#FFF8B3]/50 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
                  >
                    {point.title}
                  </a>
                ) : (
                  point.title
                )}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B8C0CE]">
                {point.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bare centered commitment line */}
        <div className="mx-auto mt-16 max-w-2xl text-center">
          <p className="font-display text-2xl font-bold text-[#F9F8F5]">
            “{BUSINESS_DETAILS.tagline}” — committed to{' '}
            <a
              href="#mission"
              onClick={(e) => {
                e.preventDefault();
                onOpenMission();
              }}
              className="text-[#FFF8B3] underline decoration-[#FFF8B3]/55 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
            >
              eradicating dead phones
            </a>
            .
          </p>
          <div className="mt-6">
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-sm bg-[#FFEB33] px-6 py-3 text-xs font-bold tracking-wide text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap shrink-0"
            >
              {BUSINESS_DETAILS.mainCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
