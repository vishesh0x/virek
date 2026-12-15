import type { ReactNode } from 'react';
import { useStudioData } from '../context/StudioDataContext';
import { SectionHeading } from './ui/SectionHeading';

export function ProcessSection({
  headingLevel = 'h2',
  title,
  intro,
}: {
  /** Kept for older callers. Section numbers are not shown. */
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
          label="Process"
          title={title ?? 'How a project runs.'}
          intro={intro ?? 'You see working software every week, and you know the cost of the next milestone before it starts.'}
        />

        <ol className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.id || step.step} className="flex flex-col gap-4 border-t border-ink pt-5">
              <div className="flex items-baseline justify-between gap-4 font-mono text-xs text-ink-3">
                <span className="tabular-nums text-ink">{step.step}</span>
                <span>{step.duration}</span>
              </div>
              <h3 className="font-display text-[1.5rem] font-medium leading-[1.1] tracking-[-0.025em] text-ink">{step.title}</h3>
              <p className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{step.description}</p>
              <p className="mt-auto text-sm text-ink">
                <span className="text-ink-3">You get: </span>
                {step.artifact}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
