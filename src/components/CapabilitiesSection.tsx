import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { SectionHeading } from './ui/SectionHeading';

const EVERY_PROJECT = [
  { title: 'Written scope', text: 'A fixed scope and price for each milestone before any work starts.' },
  { title: 'Weekly preview', text: 'A private link to the working build from the first week.' },
  { title: 'Full handover', text: 'The repository, keys, accounts and a short guide to run it.' },
  { title: 'No lock-in', text: 'No per-seat fees. You can host it, change it or hire someone else.' },
];

export function CapabilitiesSection({
  showLink = true,
  headingLevel = 'h2',
}: {
  /** Kept for older callers. Section numbers are not shown. */
  index?: string;
  showLink?: boolean;
  headingLevel?: 'h1' | 'h2';
}) {
  const { content } = useStudioData();
  const caps = content.capabilities;

  return (
    <section aria-labelledby="services-title" className="py-24 sm:py-32">
      <div className="shell space-y-14">
        <SectionHeading
          id="services-title"
          as={headingLevel}
          title="What we build."
          intro="Three kinds of project. Each is work we have shipped ourselves and can support after launch."
          aside={
            showLink ? (
              <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <span className="link-underline">More about each service</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : undefined
          }
        />

        <ol className="border-b border-line">
          {caps.map((cap) => (
            <li
              key={cap.id || cap.index}
              className="grid grid-cols-12 gap-x-6 gap-y-5 border-t border-line py-9 sm:py-11"
            >
              <span className="col-span-2 font-mono text-xs tabular-nums text-ink-3 sm:col-span-1">{cap.index}</span>
              <div className="col-span-10 space-y-3 sm:col-span-11 lg:col-span-4">
                <h3 className="font-display text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
                  {cap.title}
                </h3>
                <p className="pretty-text text-base leading-snug text-ink">{cap.outcome}</p>
              </div>
              <p className="pretty-text col-span-12 text-[0.9375rem] leading-relaxed text-ink-2 sm:col-span-11 sm:col-start-2 lg:col-span-4 lg:col-start-auto">
                {cap.description}
              </p>
              <ul className="col-span-12 space-y-2 sm:col-span-11 sm:col-start-2 lg:col-span-3 lg:col-start-auto">
                {cap.deliverables.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-snug text-ink-2">
                    <span className="mt-[0.55em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="space-y-6">
          <h3 className="text-2xl font-medium tracking-[-0.02em] text-ink">Every project includes</h3>
          <dl className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {EVERY_PROJECT.map((item) => (
              <div key={item.title} className="space-y-2 border-t border-ink pt-4">
                <dt className="text-base font-medium text-ink">{item.title}</dt>
                <dd className="text-sm leading-relaxed text-ink-2">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
