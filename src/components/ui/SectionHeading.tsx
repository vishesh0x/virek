import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

/** Editorial section header: index + label in mono on a hairline, serif title, optional intro. */
export function SectionHeading({
  index,
  label,
  title,
  intro,
  aside,
  id,
  as: Heading = 'h2',
}: {
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  id?: string;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-6">
      <div className="col-span-12 flex items-center gap-3 border-t border-line pt-4">
        <span className="eyebrow tabular-nums text-ink">{index}</span>
        <span className="eyebrow">{label}</span>
      </div>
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

/** Renders *word* in admin-editable copy as an italic serif emphasis. */
export function Emphasis({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em key={i} className="italic text-accent">
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
