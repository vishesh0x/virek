import type { ElementType, ReactNode } from 'react';

/**
 * A plain wrapper. Content shows at once: no fade-in on scroll, so the page reads
 * the same for people, crawlers and screenshots. Kept so callers can choose the tag.
 */
export function Reveal({
  as: Tag = 'div',
  className = '',
  children,
  id,
}: {
  as?: ElementType;
  /** Kept for older callers. It has no effect. */
  delay?: number;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <Tag id={id} className={className || undefined}>
      {children}
    </Tag>
  );
}
