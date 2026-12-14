import { resolveAssetUrl } from '../utils/assets';
import { BUSINESS_DETAILS } from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  onOpenMission: () => void;
}

export function AboutSection({ onOpenMission }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="border-b border-white/10 bg-[#080D18]/56 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: Clean Lime-style urban editorial photograph */}
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-sm border border-white/10 bg-[#07090F]/80">
              <SafeImage
                src={resolveAssetUrl(
                  'src/assets/images/emition_piccadilly_charging_1795901677749.jpg',
                )}
                alt="Portable denim-blue battery unit charging a smartphone in a Manchester Piccadilly concourse setting"
                className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full"
              />
            </div>
          </div>

          {/* Right column: Calm editorial story */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:pl-10">
            <p className="text-xs font-medium tracking-wider text-[#679CE0]">
              About <EmitionWordmark className="text-base text-[#FFF8B3]" />
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              An electron merchant starting right where Manchester moves.
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#D0D6E0]">
              <p>
                <EmitionWordmark className="text-lg text-[#FFF8B3]" /> is an
                independent{' '}
                <span className="text-[#F9F8F5] font-medium">
                  {BUSINESS_DETAILS.businessType.toLowerCase()}
                </span>{' '}
                based at {BUSINESS_DETAILS.address} in {BUSINESS_DETAILS.city}.
                Our work starts on the ground with evening mobile phone charging
                in Manchester Piccadilly between{' '}
                <span className="text-[#C68B59] font-semibold">
                  {BUSINESS_DETAILS.openingHours}
                </span>
                —giving people dependable electron transfer right when batteries
                drop low.
              </p>
              <p>
                Every evening session serves one clear commitment:{' '}
                <a
                  href="#mission"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenMission();
                  }}
                  className="font-semibold text-[#FFF8B3] underline decoration-[#FFF8B3]/55 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
                >
                  eradicating dead phones
                </a>{' '}
                across {BUSINESS_DETAILS.city}.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-start justify-between gap-x-8 gap-y-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-xs text-[#679CE0]">Location</p>
                <p className="mt-1 text-sm font-medium whitespace-nowrap text-[#F9F8F5]">
                  {BUSINESS_DETAILS.address}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#679CE0]">Hours</p>
                <p className="mt-1 text-sm font-medium whitespace-nowrap text-[#C68B59]">
                  {BUSINESS_DETAILS.openingHours}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#679CE0]">Direct Line</p>
                <p className="mt-1 text-sm font-bold whitespace-nowrap text-[#FFEB33] tabular-nums">
                  {BUSINESS_DETAILS.phoneDisplay}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
