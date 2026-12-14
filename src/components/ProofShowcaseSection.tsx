import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { PROOF_BUILDS, type ProofBuild } from '../data/virekData';

interface ProofShowcaseSectionProps {
  onRequestSimilar: (projectTitle: string) => void;
}

type ProofFilter = 'compare' | 'before' | 'after';

export function ProofShowcaseSection({ onRequestSimilar }: ProofShowcaseSectionProps) {
  const [viewMode, setViewMode] = useState<ProofFilter>('compare');

  return (
    <section
      id="proof"
      className="py-20 sm:py-28 border-t border-[#E2E2DC] dark:border-[#232327]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-5">
          <div className="space-y-3">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Before and After Systems
            </p>
            <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              How custom systems fix slow workflows
            </h2>
          </div>

          <div
            role="group"
            aria-label="Comparison view mode"
            className="inline-flex flex-wrap items-center justify-center gap-1 p-1 max-w-full rounded-[4px] bg-[#E8E8E3] dark:bg-[#1A1A1E]"
          >
            {(
              [
                { id: 'compare', label: 'Before & After' },
                { id: 'before', label: 'Before Only' },
                { id: 'after', label: 'After Only' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewMode(opt.id)}
                aria-pressed={viewMode === opt.id}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === opt.id
                    ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                    : 'text-[#555550] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
          {PROOF_BUILDS.map((build: ProofBuild) => (
            <article key={build.id} className="py-10 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                    {build.index} · {build.sector}
                  </p>
                  <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2]">
                    {build.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onRequestSimilar(build.title)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Build a Similar System
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  viewMode === 'compare' ? 'md:grid-cols-2' : ''
                } border border-[#E2E2DC] dark:border-[#232327] divide-y md:divide-y-0 ${
                  viewMode === 'compare' ? 'md:divide-x' : ''
                } divide-[#E2E2DC] dark:divide-[#232327] rounded-[4px] overflow-hidden`}
              >
                {viewMode !== 'after' && (
                  <div className="p-6 space-y-4 bg-[#EFEFEA]/60 dark:bg-[#141417]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-[#666660] dark:text-[#8E8E88]">
                        Before · {build.before.label}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#555550] dark:text-[#A0A09A] tabular-nums">
                        {build.before.metric}
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {build.before.painPoints.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-[#555550] dark:text-[#A0A09A]"
                        >
                          <XCircle className="w-4 h-4 mt-0.5 text-[#8E8E88] shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {viewMode !== 'before' && (
                  <div className="p-6 space-y-4 bg-white dark:bg-[#0D0D0F]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-[#111111] dark:text-[#F5F5F2]">
                        After · {build.after.label}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                        {build.after.metric}
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {build.after.outcomes.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-[#111111] dark:text-[#F5F5F2]"
                        >
                          <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
