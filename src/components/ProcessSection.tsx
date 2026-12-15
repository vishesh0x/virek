import type { ReactNode } from 'react';
import { useStudioData } from '../context/StudioDataContext';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

export function ProcessSection({
  index = '04',
  headingLevel = 'h2',
  title,
  intro,
}: {
  index?: string;
  headingLevel?: 'h1' | 'h2';
  title?: ReactNode;
  intro?: string;
}) {
  const { content } = useStudioData();
  const steps = content.processSteps;

  return (
    <section aria-labelledby="process-title" className="py-24 sm:py-32">
      <div className="shell space-y-14">
        <SectionHeading
          id="process-title"
          as={headingLevel}
          index={index}
          label="How we work"
          title={
            title ?? (
              <>
                Four steps. <em className="italic text-accent">No</em> surprises.
              </>
            )
          }
          intro={intro ?? 'You see working software every week, and you always know what the next milestone costs.'}
        />

        <ol className="relative grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.id || step.step}
              delay={i * 80}
              className="group flex flex-col justify-between gap-12 bg-raised p-7 transition-colors duration-500 hover:bg-paper sm:p-8"
            >
              <div className="space-y-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-[3.5rem] italic leading-none tracking-[-0.04em] text-ink-3 transition-colors duration-500 group-hover:text-accent">
                    {step.step}
                  </span>
                  <span className="font-mono text-[0.6875rem] uppercase tracking-[0.04em] text-ink-3">{step.duration}</span>
                </div>
                <h3 className="font-display text-[1.5rem] leading-[1.1] tracking-[-0.02em] text-ink">{step.title}</h3>
                <p className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{step.description}</p>
              </div>
              <p className="flex items-center gap-2 border-t border-line pt-4 text-sm text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>
                  <span className="sr-only">You get: </span>
                  {step.artifact}
                </span>
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
