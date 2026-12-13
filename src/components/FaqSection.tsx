import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BUSINESS_DETAILS } from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'piccadilly-charging',
    question: `What is ${BUSINESS_DETAILS.name}'s primary service right now?`,
    answer: `Our primary service is ${BUSINESS_DETAILS.mainService.toLowerCase()}, launching practically with evening mobile phone charging in Manchester Piccadilly.`,
  },
  {
    id: 'opening-hours',
    question: `When can I reach ${BUSINESS_DETAILS.name}?`,
    answer: `We are open daily between ${BUSINESS_DETAILS.openingHours}. For immediate enquiries, call or WhatsApp ${BUSINESS_DETAILS.phoneDisplay}, or email ${BUSINESS_DETAILS.email}.`,
  },
  {
    id: 'dead-phones-commitment',
    question: `What is ${BUSINESS_DETAILS.name}'s commitment?`,
    answer: `We are committed to eradicating dead phones—delivering dependable evening electron transfer across ${BUSINESS_DETAILS.city} whenever mobile batteries run low.`,
  },
  {
    id: 'address',
    question: 'Where is your Manchester address?',
    answer: `${BUSINESS_DETAILS.name} is located at ${BUSINESS_DETAILS.address}, ${BUSINESS_DETAILS.city}. Use the Directions link on this page to open the location directly.`,
  },
];

interface FaqSectionProps {
  onOpenMission: () => void;
}

export function FaqSection({ onOpenMission }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-b border-white/10 bg-[#080D18]/52 py-24 lg:py-28"
    >
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wider text-[#679CE0]">
            Common Questions
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5]">
            Key details about <EmitionWordmark className="text-[#FFF8B3]" />.
          </h2>
        </div>

        <div className="mt-12 divide-y divide-white/10 border-t border-b border-white/10">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-xl font-semibold text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#FFEB33] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="mt-3 pr-8 text-sm leading-relaxed text-[#D7DBE3]"
                  >
                    {item.id === 'dead-phones-commitment' ? (
                      <>
                        We are committed to{' '}
                        <a
                          href="#mission"
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenMission();
                          }}
                          className="font-semibold text-[#FFF8B3] underline decoration-[#FFF8B3]/60 underline-offset-4 transition-colors hover:text-[#FFEB33] hover:decoration-[#FFEB33]"
                        >
                          eradicating dead phones
                        </a>
                        —delivering dependable evening electron transfer across{' '}
                        {BUSINESS_DETAILS.city} whenever mobile batteries run
                        low.
                      </>
                    ) : (
                      item.answer
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
