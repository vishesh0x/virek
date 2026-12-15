import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';
import { BrowserFrame } from './work/DeviceFrames';

const EVERY_BUILD = [
  'A written scope and price before work starts',
  'A private preview link from the first week',
  'The full repository, keys and accounts at handover',
  'No per-seat fees and no lock-in',
];

export function CapabilitiesSection({
  index = '02',
  showLink = true,
  headingLevel = 'h2',
}: {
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
          index={index}
          label="What we build"
          title={
            <>
              Three kinds of work, <em className="italic text-accent">one</em> standard.
            </>
          }
          intro="We keep the list short on purpose. Each track is something we have shipped ourselves and can support after launch."
          aside={
            showLink ? (
              <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <span className="link-underline">How each service works</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : undefined
          }
        />

        <div className="grid gap-4 md:grid-cols-12">
          {caps.map((cap, i) => (
            <Reveal
              key={cap.id || cap.index}
              delay={i * 70}
              as="article"
              className={`flex flex-col justify-between gap-10 rounded-[1.75rem] border border-line bg-raised p-7 sm:p-9 ${
                i === 0 ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'
              }`}
            >
              <div className="flex items-start justify-between gap-6">
                <h3 className={`${i === 0 ? 'display-md max-w-[14ch]' : 'text-[1.625rem] font-display leading-[1.08] tracking-[-0.02em]'} text-ink`}>
                  {cap.title}
                </h3>
                <span className="font-display text-[2.75rem] italic leading-none text-accent tabular-nums" aria-hidden="true">
                  {cap.index}
                </span>
              </div>
              {i === 0 && (
                <Link
                  to="/work"
                  aria-label="See the websites we launched"
                  className="group relative hidden min-h-0 flex-1 md:block"
                >
                  <BrowserFrame host="voffice.virek.in" className="absolute inset-0 transition-transform duration-500 group-hover:-translate-y-1">
                    <img
                      src="/images/work/voffice-home.webp"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-left-top"
                    />
                  </BrowserFrame>
                </Link>
              )}
              <div className="space-y-6">
                <p className={`pretty-text text-ink ${i === 0 ? 'text-xl leading-snug' : 'text-base leading-relaxed'}`}>
                  {cap.outcome}
                </p>
                {i === 0 && <p className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{cap.description}</p>}
                <ul className={`grid gap-x-6 gap-y-2.5 border-t border-line pt-5 ${i === 0 ? 'sm:grid-cols-2' : ''}`}>
                  {cap.deliverables.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-snug text-ink-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}

          <Reveal
            delay={caps.length * 70}
            className="grain flex flex-col justify-between gap-8 overflow-hidden rounded-[1.75rem] bg-ink p-7 text-paper sm:p-9 md:col-span-12 md:flex-row md:items-end"
          >
            <p className="font-display text-[clamp(1.75rem,1.2rem+1.8vw,2.75rem)] leading-[1.05] tracking-[-0.025em] md:max-w-[18ch]">
              In every build, <em className="italic opacity-70">no exceptions.</em>
            </p>
            <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {EVERY_BUILD.map((item, i) => (
                <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug text-paper/85">
                  <span className="font-mono text-xs tabular-nums text-paper/50">{String(i + 1).padStart(2, '0')}</span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
