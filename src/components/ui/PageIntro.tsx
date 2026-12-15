import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Emphasis } from './SectionHeading';

/** Top of an inner page: breadcrumb, title, intro. */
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
    <section className="pb-4 pt-10 sm:pt-16">
      <div className="shell">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2">
          <Link to="/" className="meta-label hover:text-ink">
            Home
          </Link>
          <span className="meta-label" aria-hidden="true">
            /
          </span>
          <span className="meta-label text-ink" aria-current="page">
            {label}
          </span>
        </nav>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8 sm:mt-10">
          <h1 className="display-lg balance-text col-span-12 max-w-[20ch] text-ink lg:col-span-8">
            <Emphasis text={title} />
          </h1>
          {(intro || children) && (
            <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-4 lg:col-start-9">
              {intro && <p className="lede pretty-text">{intro}</p>}
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Links to the next pages, at the bottom of inner pages. */
export function PageNext({ items }: { items: { to: string; label: string; title: string }[] }) {
  return (
    <nav aria-label="More pages" className="pb-24 sm:pb-32">
      <div className="shell grid gap-x-6 md:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group flex items-end justify-between gap-6 border-t border-ink py-6"
          >
            <span className="space-y-2">
              <span className="meta-label block">{item.label}</span>
              <span className="display-md block text-ink transition-colors group-hover:text-accent">{item.title}</span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0 text-ink transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </nav>
  );
}
