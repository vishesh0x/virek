import { ArrowRight, Check } from 'lucide-react';
import { ENGAGEMENT_TRACKS } from '../data/virekData';
import type { EngagementModel } from '../utils/businessLogic';

interface EngagementSectionProps {
  selectedModel?: EngagementModel;
  onSelectModel: (model: EngagementModel) => void;
}

export function EngagementSection({ selectedModel, onSelectModel }: EngagementSectionProps) {
  return (
    <section
      id="engagement"
      className="py-20 sm:py-28 border-t border-[#E2E2DC] dark:border-[#232327]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-3">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Project Tracks
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Every project starts with a clear milestone scope
          </h2>
          <p className="mx-auto text-sm sm:text-base text-[#555550] dark:text-[#A0A09A] max-w-2xl">
            We review your workflows and requirements first, then prepare a written milestone quote before work begins. Dedicated Web or Android Application builds follow the same milestone schedule.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[#E2E2DC] dark:border-[#232327] divide-y lg:divide-y-0 lg:divide-x divide-[#E2E2DC] dark:divide-[#232327] bg-white dark:bg-[#141417] rounded-[4px] overflow-hidden">
          {ENGAGEMENT_TRACKS.map((track) => {
            const isSelected = selectedModel === track.id;
            return (
              <article
                key={track.id}
                className={`p-7 sm:p-10 flex flex-col justify-between gap-8 ${
                  isSelected ? 'bg-[#EFEFEA]/55 dark:bg-[#1A1A1E]' : ''
                }`}
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2]">
                      {track.name}
                    </h3>
                    <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88] tabular-nums">
                      {track.timeline}
                    </span>
                  </div>

                  <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                    {track.idealFor}
                  </p>

                  <div className="py-4 border-y border-[#E2E2DC] dark:border-[#232327] space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs text-[#666660] dark:text-[#8E8E88]">
                        Pricing Structure
                      </span>
                      <span className="font-mono text-sm font-medium text-[#111111] dark:text-[#F5F5F2]">
                        {track.quoteModel}
                      </span>
                    </div>
                    <p className="text-xs text-[#666660] dark:text-[#8E8E88]">
                      {track.billingNote}
                    </p>
                  </div>

                  <ul className="space-y-3">
                    {track.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#333330] dark:text-[#D4D4CE]"
                      >
                        <Check className="w-4 h-4 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectModel(track.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    track.id === 'custom-system'
                      ? 'bg-[#111111] hover:bg-[#2A2A28] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] dark:text-[#0D0D0F]'
                      : 'border border-[#D4D4CE] dark:border-[#2E2E33] hover:border-[#111111] dark:hover:border-[#F5F5F2] text-[#111111] dark:text-[#F5F5F2]'
                  }`}
                >
                  {track.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
