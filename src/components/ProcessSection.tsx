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
    <section aria-labelledby="process-title" className="section-y">
      <div className="shell space-y-14">
        <SectionHeading
          id="process-title"
          as={headingLevel}
          title={title ?? 'How a project runs.'}
          intro={intro ?? 'You see working software every week, and you know the cost of the next milestone before it starts.'}
        />

        <ol className="relative grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          <span className="absolute inset-x-0 top-5 hidden h-px bg-line-strong lg:block" aria-hidden="true" />
          {steps.map((step) => (
            <li key={step.id || step.step} className="relative flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink bg-paper font-mono text-[0.8125rem] tabular-nums text-ink">
                  {step.step}
                </span>
                <span className="relative rounded-full border border-line bg-paper px-3 py-1 text-[0.8125rem] text-ink-2">
                  {step.duration}
                </span>
              </div>
              <h3 className="mt-2 font-display text-[1.5rem] font-medium leading-[1.1] tracking-[-0.025em] text-ink">{step.title}</h3>
              <p className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{step.description}</p>
              <p className="mt-auto rounded-2xl bg-sunken px-4 py-3 text-sm leading-snug text-ink">
                <span className="block text-[0.8125rem] text-ink-3">You get</span>
                {step.artifact}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

interface StepExtra {
  slug: string;
  fromYou: string[];
  alsoGet: string[];
}

/** Page-only detail for each step, matched to the admin-editable step by its number. */
const STEP_EXTRAS: Record<string, StepExtra> = {
  '01': {
    slug: 'scope',
    fromYou: [
      'A short note on what you want to build, by the contact form or by email',
      'Time for one scope call',
      'Links to the site, sheets or tools you use now, if you have them',
    ],
    alsoGet: ['A fixed price for each milestone, before any work starts'],
  },
  '02': {
    slug: 'first-build',
    fromYou: ['Your text, logo and photos', 'Your notes on the first preview'],
    alsoGet: ['A look at the working software every week'],
  },
  '03': {
    slug: 'finish-and-test',
    fromYou: [
      'Your notes on each weekly preview',
      'Access to your payment or WhatsApp accounts, if the project uses them',
    ],
    alsoGet: [],
  },
  '04': {
    slug: 'launch-and-handover',
    fromYou: ['Access to your domain or your Google Play account', 'Payment of the last milestone'],
    alsoGet: ['The hosting setup and every account in your name', 'A short guide to run it'],
  },
};

function stepSlug(step: { step: string }, idx: number) {
  return `step-${STEP_EXTRAS[step.step]?.slug ?? idx + 1}`;
}

function Dash() {
  return <span className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />;
}

/** Links to each step on the Process page, for the page intro. */
export function ProcessJumpLinks() {
  const { content } = useStudioData();
  return (
    <ul className="border-b border-line">
      {content.processSteps.map((step, idx) => (
        <li key={step.id || step.step}>
          <a
            href={`#${stepSlug(step, idx)}`}
            className="group flex min-h-11 items-baseline justify-between gap-4 border-t border-line py-3"
          >
            <span className="text-base font-medium text-ink transition-colors group-hover:text-accent">{step.title}</span>
            <span className="shrink-0 text-[0.8125rem] text-ink-3">{step.duration}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Each step in full: what happens, what we need from you, what you get and how long it takes. */
export function ProcessStepDetails() {
  const { content } = useStudioData();

  return (
    <ol className="space-y-16 sm:space-y-20">
      {content.processSteps.map((step, idx) => {
        const extra = STEP_EXTRAS[step.step];
        const slug = stepSlug(step, idx);
        const youGet = [step.artifact, ...(extra?.alsoGet ?? [])].filter(Boolean);
        return (
          <li key={step.id || step.step} id={slug} className="scroll-mt-24">
            <div className="grid grid-cols-12 gap-x-6 gap-y-8 border-t border-ink pt-6">
              <div className="col-span-12 space-y-3 lg:col-span-4">
                <p className="flex items-baseline gap-3 text-[0.8125rem] text-ink-3">
                  <span className="tabular-nums text-ink">Step {step.step}</span>
                  <span aria-hidden="true">/</span>
                  <span>{step.duration}</span>
                </p>
                <h3 id={`${slug}-title`} className="display-md balance-text text-ink">
                  {step.title}
                </h3>
              </div>

              <dl className="col-span-12 grid gap-x-6 gap-y-8 md:grid-cols-2 lg:col-span-8">
                <div className="space-y-2 md:col-span-2">
                  <dt className="meta-label">What happens</dt>
                  <dd className="pretty-text max-w-[60ch] text-lg leading-snug text-ink">{step.description}</dd>
                </div>
                {extra && (
                  <div className="space-y-3">
                    <dt className="meta-label">What we need from you</dt>
                    <dd>
                      <ul className="space-y-2.5">
                        {extra.fromYou.map((item) => (
                          <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug text-ink-2">
                            <Dash />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
                <div className="space-y-3">
                  <dt className="meta-label">What you get</dt>
                  <dd>
                    <ul className="space-y-2.5">
                      {youGet.map((item) => (
                        <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug text-ink">
                          <Dash />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
