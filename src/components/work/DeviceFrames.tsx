import type { ReactNode } from 'react';

/** A plain frame for a real screenshot: a hairline and a soft shadow, no drawn browser bar. */
export function BrowserFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.1rem] border border-line bg-raised shadow-[0_30px_60px_-36px_rgb(var(--shadow-color)/0.45)] ${className}`}
    >
      {children}
    </div>
  );
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
}
