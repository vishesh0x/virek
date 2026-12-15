import { ENGAGEMENT_TRACKS } from '../data/virekData';
import type { EngagementModel } from '../utils/businessLogic';
import { ButtonLink } from './ui/Button';
import { SectionHeading } from './ui/SectionHeading';

export function EngagementSection({
  selectedModel,
}: {
  /** Kept for older callers. Section numbers are not shown. */
  index?: string;
  selectedModel?: EngagementModel;
}) {
  return (
    <section id="engagement" aria-labelledby="engagement-title" className="py-24 sm:py-32">
      <div className="shell space-y-14">
        <SectionHeading
          id="engagement-title"
          label="Pricing"
          title="How pricing works."
          intro="We quote after a short scope review, so the price matches your real screens, data and integrations. You pay by milestone."
        />

        <div className="grid gap-x-6 gap-y-14 lg:grid-cols-2">
          {ENGAGEMENT_TRACKS.map((track) => {
            const selected = selectedModel === track.id;
            return (
              <article
                key={track.id}
                className={`flex flex-col gap-8 border-t pt-6 ${selected ? 'border-accent' : 'border-ink'}`}
              >
                <div className="space-y-4">
                  <p className="font-mono text-xs text-ink-3">
                    {track.timeline} · {track.quoteModel}
                  </p>
                  <h3 className="display-md max-w-[18ch] text-ink">{track.name}</h3>
                  <p className="pretty-text text-base leading-relaxed text-ink-2">{track.idealFor}</p>
                </div>
                <ul className="space-y-2.5">
                  {track.included.map((item) => (
                    <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug text-ink-2">
                      <span className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="max-w-[30ch] text-sm text-ink-3">{track.billingNote}</p>
                  <ButtonLink to={`/contact?track=${encodeURIComponent(track.id)}`} variant="ink">
                    {track.ctaLabel}
                  </ButtonLink>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
