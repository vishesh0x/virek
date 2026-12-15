import type { ReactNode } from 'react';

/** A quiet browser window for website screenshots or typographic covers. */
export function BrowserFrame({
  host,
  children,
  className = '',
}: {
  host: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[1.1rem] border border-line bg-raised shadow-[0_30px_60px_-36px_rgb(var(--shadow-color)/0.45)] ${className}`}
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-3.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-full bg-sunken px-3 py-0.5 font-mono text-[0.6875rem] text-ink-3">
          {host}
        </span>
        <span className="w-[2.6rem]" aria-hidden="true" />
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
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
