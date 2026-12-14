import { Check } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';

export function CapabilitiesSection() {
  const { content } = useStudioData();
  const capabilities = content.capabilities;

  return (
    <section id="services" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-3">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Core Capabilities
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Three ways we build reliable software for your team
          </h2>
        </div>

        {/* Architectural Ruled Ledger */}
        <div className="divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
          {capabilities.map((cap) => (
            <article
              key={cap.id || cap.index}
              className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
            >
              <div className="lg:col-span-4 space-y-2">
                <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                  {cap.index}
                </span>
                <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2]">
                  {cap.title}
                </h3>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <p className="text-sm font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {cap.outcome}
                </p>
                <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  {cap.description}
                </p>
              </div>

              <ul className="lg:col-span-4 space-y-2.5">
                {cap.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#333330] dark:text-[#D4D4CE]"
                  >
                    <Check className="w-4 h-4 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
