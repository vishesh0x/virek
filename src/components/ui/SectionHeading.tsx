import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

/** Section header: a hairline, the title, and an optional intro. No label above the title. */
export function SectionHeading({
  title,
  intro,
  aside,
  id,
  as: Heading = 'h2',
}: {
  /** Kept for older callers. Section numbers are not shown. */
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  id?: string;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-6">
      <div className="col-span-12 border-t border-line" aria-hidden="true" />
      <Reveal className="col-span-12 lg:col-span-7">
        <Heading id={id} className="display-lg balance-text text-ink">
          {title}
        </Heading>
      </Reveal>
      {(intro || aside) && (
        <Reveal delay={80} className="col-span-12 lg:col-span-4 lg:col-start-9 flex flex-col justify-end gap-5">
          {intro && <p className="lede pretty-text">{intro}</p>}
          {aside}
        </Reveal>
      )}
    </div>
  );
}

/** Renders *word* in admin-editable copy in the accent colour. */
export function Emphasis({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className="text-accent">
            {part.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
