import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CONCEPT_BUILDS } from '../data/virekData';
import { ButtonLink } from './ui/Button';
import { SectionHeading } from './ui/SectionHeading';

export function ConceptBuildsSection({ index = '03' }: { index?: string }) {
  const [activeId, setActiveId] = useState(CONCEPT_BUILDS[0].id);
  const active = CONCEPT_BUILDS.find((b) => b.id === activeId) ?? CONCEPT_BUILDS[0];

  return (
    <section aria-labelledby="concepts-title" className="py-24 sm:py-32">
      <div className="shell space-y-14">
        <SectionHeading
          id="concepts-title"
          index={index}
          label="Systems we build"
          title={
            <>
              From scattered sheets to <em className="italic text-accent">one</em> calm system.
            </>
          }
          intro="Three common builds, shown as concepts. Each one is scoped to your own workflow before we write code."
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <div role="tablist" aria-label="Concept builds" className="flex gap-2 overflow-x-auto lg:col-span-4 lg:flex-col">
            {CONCEPT_BUILDS.map((build) => {
              const selected = build.id === active.id;
              return (
                <button
                  key={build.id}
                  type="button"
                  role="tab"
                  id={`concept-tab-${build.id}`}
                  aria-selected={selected}
                  aria-controls={`concept-panel-${build.id}`}
                  onClick={() => setActiveId(build.id)}
                  className={`min-w-[15rem] shrink-0 rounded-[1.25rem] border p-5 text-left transition-colors duration-300 lg:min-w-0 ${
                    selected ? 'border-ink bg-ink text-paper' : 'border-line bg-raised text-ink hover:border-line-strong'
                  }`}
                >
                  <span className={`font-mono text-xs tabular-nums ${selected ? 'text-paper/60' : 'text-ink-3'}`}>
                    {build.index} · {build.sector}
                  </span>
                  <span className="mt-2 block font-display text-[1.375rem] leading-[1.1] tracking-[-0.02em]">
                    {build.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`concept-panel-${active.id}`}
            aria-labelledby={`concept-tab-${active.id}`}
            className="overflow-hidden rounded-[1.75rem] border border-line bg-raised lg:col-span-8"
          >
            <div key={active.id} className="grid md:grid-cols-[1fr_auto_1fr] [animation:fade-in_0.5s_var(--ease-out-quint)]">
              <div className="space-y-5 p-7 sm:p-9">
                <p className="eyebrow">{active.before.label}</p>
                <ul className="space-y-4">
                  {active.before.painPoints.map((point) => (
                    <li key={point} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink-2">
                      <span className="mt-[0.6rem] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
                      <span className="decoration-ink-3/40">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-center border-y border-line py-3 md:border-x md:border-y-0 md:px-3 md:py-0" aria-hidden="true">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent">
                  <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" />
                </span>
              </div>
              <div className="space-y-5 bg-accent-soft/40 p-7 sm:p-9">
                <p className="eyebrow text-accent">{active.after.label}</p>
                <ul className="space-y-4">
                  {active.after.outcomes.map((point) => (
                    <li key={point} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-7 py-5 sm:px-9">
              <div className="flex flex-wrap items-center gap-2">
                {active.stack.map((tag) => (
                  <span key={tag} className="rounded-full border border-line px-3 py-1 font-mono text-[0.6875rem] text-ink-2">
                    {tag}
                  </span>
                ))}
                <span className="font-mono text-[0.6875rem] text-ink-3">Typical build: {active.typicalScope}</span>
              </div>
              <ButtonLink
                to={`/contact?track=custom-system&similar=${encodeURIComponent(active.title)}`}
                size="sm"
                variant="ink"
              >
                Plan a build like this
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
