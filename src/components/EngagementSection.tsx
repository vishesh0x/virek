import { Check } from 'lucide-react';
import { ENGAGEMENT_TRACKS } from '../data/virekData';
import type { EngagementModel } from '../utils/businessLogic';
import { ButtonLink } from './ui/Button';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

export function EngagementSection({
  index = '05',
  selectedModel,
}: {
  index?: string;
  selectedModel?: EngagementModel;
}) {
  return (
    <section id="engagement" aria-labelledby="engagement-title" className="py-24 sm:py-32">
      <div className="shell space-y-14">
        <SectionHeading
          id="engagement-title"
          index={index}
          label="Ways to work together"
          title={
            <>
              Pick a track. We <em className="italic text-accent">scope</em> it with you.
            </>
          }
          intro="Prices follow a short scope review, so the quote matches your real screens, data and integrations. You pay by milestone."
        />

        <div className="grid gap-4 lg:grid-cols-2">
          {ENGAGEMENT_TRACKS.map((track, i) => {
            const featured = i === 1;
            const selected = selectedModel === track.id;
            return (
              <Reveal
                as="article"
                key={track.id}
                delay={i * 90}
                className={`flex flex-col justify-between gap-10 rounded-[1.75rem] border p-7 sm:p-10 ${
                  featured ? 'grain border-ink bg-ink text-paper' : 'border-line bg-raised text-ink'
                } ${selected ? 'ring-2 ring-accent ring-offset-4 ring-offset-paper' : ''}`}
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className={`font-mono text-xs uppercase tracking-[0.04em] ${featured ? 'text-paper/60' : 'text-ink-3'}`}>
                      {track.timeline}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[0.6875rem] ${
                        featured ? 'bg-paper/10 text-paper/80' : 'bg-sunken text-ink-2'
                      }`}
                    >
                      {track.quoteModel}
                    </span>
                  </div>
                  <h3 className="display-md max-w-[16ch]">{track.name}</h3>
                  <p className={`pretty-text text-base leading-relaxed ${featured ? 'text-paper/75' : 'text-ink-2'}`}>
                    {track.idealFor}
                  </p>
                </div>
                <ul className={`space-y-3 border-t pt-6 ${featured ? 'border-paper/15' : 'border-line'}`}>
                  {track.included.map((item) => (
                    <li key={item} className={`flex gap-3 text-[0.9375rem] leading-snug ${featured ? 'text-paper/85' : 'text-ink-2'}`}>
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? 'text-paper' : 'text-accent'}`} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className={`max-w-[28ch] text-sm ${featured ? 'text-paper/60' : 'text-ink-3'}`}>{track.billingNote}</p>
                  <ButtonLink
                    to={`/contact?track=${encodeURIComponent(track.id)}`}
                    variant={featured ? 'primary' : 'ink'}
                  >
                    {track.ctaLabel}
                  </ButtonLink>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
