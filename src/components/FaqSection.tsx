import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';

export function FaqSection() {
  const { content } = useStudioData();
  const faqs = content.faqs;
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id ?? '');

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 border-t border-[#E2E2DC] dark:border-[#232327]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">FAQ</p>
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Common questions
          </h2>
          <p className="text-sm text-[#555550] dark:text-[#A0A09A]">
            Direct answers on project scope, code ownership, delivery timelines, and support.
          </p>
        </div>

        <div className="mx-auto max-w-3xl divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
          {faqs.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2]"
                >
                  <span className="font-display text-base sm:text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#666660] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-5 pr-8 text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                    {item.answer}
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
