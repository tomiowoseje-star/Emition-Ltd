import {
  BUSINESS_DETAILS,
  formatDirectionsHref,
  formatMailtoHref,
  formatTelHref,
  formatWhatsAppHref,
} from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
  onOpenMasterPlan: () => void;
}

export function Footer({ onNavigateHome, onOpenMasterPlan }: FooterProps) {
  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const whatsappHref = formatWhatsAppHref(BUSINESS_DETAILS.phoneRaw);
  const mailtoHref = formatMailtoHref(BUSINESS_DETAILS.email);
  const directionsHref = formatDirectionsHref(
    BUSINESS_DETAILS.address,
    BUSINESS_DETAILS.city,
  );

  return (
    <footer className="bg-[#06070B]/74 py-14 text-sm text-[#C2C7D1]">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-3xl leading-none text-[#FFF8B3]">
              <EmitionWordmark />
            </p>
            <p className="mt-2.5 text-sm font-medium text-[#F9F8F5]">
              {BUSINESS_DETAILS.businessType} · {BUSINESS_DETAILS.tagline}
            </p>
            <p className="mt-1.5 text-xs text-[#679CE0]">
              {BUSINESS_DETAILS.address}, {BUSINESS_DETAILS.city}
            </p>
            <p className="mt-1 text-xs text-[#C68B59]">
              Hours: {BUSINESS_DETAILS.openingHours}
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-12">
            <div>
              <p className="text-xs font-semibold tracking-wider text-white">
                Direct Contact
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={telHref}
                    className="font-semibold text-[#FFEB33] hover:underline underline-offset-4 tabular-nums"
                  >
                    Call {BUSINESS_DETAILS.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#6BA0E6] hover:text-white transition-colors"
                  >
                    WhatsApp {BUSINESS_DETAILS.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={mailtoHref}
                    className="hover:text-white transition-colors"
                  >
                    {BUSINESS_DETAILS.email}
                  </a>
                </li>
                <li>
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FFEB33] transition-colors"
                  >
                    Directions ({BUSINESS_DETAILS.address})
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-white">
                Sections
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('services');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Powerhouse
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('about');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#location"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('location');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Location
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('contact');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="#master-plan"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenMasterPlan();
                    }}
                    className="text-[#679CE0] hover:text-[#FFEB33] transition-colors"
                  >
                    Master plan
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[#8D95A5] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {BUSINESS_DETAILS.name}. All rights
            reserved.
          </p>
          <p>
            {BUSINESS_DETAILS.address}, {BUSINESS_DETAILS.city}
          </p>
        </div>
      </div>
    </footer>
  );
}
