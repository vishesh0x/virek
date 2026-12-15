import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Emphasis } from './SectionHeading';

/** Top of an inner page: breadcrumb, oversized serif title, intro on the right. */
export function PageIntro({
  label,
  title,
  intro,
  children,
}: {
  label: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="pb-16 pt-10 sm:pb-20 sm:pt-16">
      <div className="shell">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2" data-reveal data-revealed="true">
          <Link to="/" className="eyebrow hover:text-ink">
            Virek
          </Link>
          <span className="eyebrow" aria-hidden="true">
            /
          </span>
          <span className="eyebrow text-ink" aria-current="page">
            {label}
          </span>
        </nav>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8 sm:mt-10">
          <h1 className="display-xl balance-text col-span-12 text-ink lg:col-span-9">
            <Emphasis text={title} />
          </h1>
          {(intro || children) && (
            <div className="col-span-12 flex flex-col gap-6 lg:col-span-5 lg:col-start-8">
              {intro && <p className="lede pretty-text">{intro}</p>}
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Closing band used at the bottom of inner pages (the footer CTA stays the main action). */
export function PageNext({ items }: { items: { to: string; label: string; title: string }[] }) {
  return (
    <section className="pb-24 sm:pb-32">
      <div className="shell grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group flex items-end justify-between gap-6 rounded-[1.75rem] border border-line bg-raised p-7 transition-colors duration-500 hover:border-ink sm:p-9"
          >
            <span className="space-y-3">
              <span className="eyebrow block">{item.label}</span>
              <span className="display-md block text-ink transition-colors group-hover:text-accent">{item.title}</span>
            </span>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink transition-[transform,background-color,color,border-color] duration-500 ease-[var(--ease-out-quint)] group-hover:translate-x-1 group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
            >
              →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
