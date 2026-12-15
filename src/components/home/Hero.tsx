import { Link } from 'react-router-dom';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage } from '../../data/virekData';
import { toSafeDisplayImageUrl } from '../../utils/securityValidation';
import { ButtonLink } from '../ui/Button';
import { Emphasis } from '../ui/SectionHeading';
import { BrowserFrame, PhoneFrame, hostOf } from '../work/DeviceFrames';

const FACTS = [
  { value: '2', label: 'Android apps live' },
  { value: '0', label: 'Internet permissions in them' },
  { value: '100%', label: 'Of the code handed to you' },
];

export function Hero() {
  const { content } = useStudioData();
  const s = content.siteSettings;
  const byId = (id: string) => content.projects.find((p) => p.id === id);
  const voffice = byId('voffice');
  const gitaverse = byId('gitaverse');
  const wanderhost = byId('wanderhost');
  const webShot = toSafeDisplayImageUrl(resolveWorkImage(wanderhost?.image));

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-20 pt-10 sm:pt-16 lg:pb-28">
      <div className="shell">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2" data-reveal data-revealed="true">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-raised px-3 py-1">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="eyebrow text-ink-2">{s.heroEyebrow}</span>
          </span>
          <span className="eyebrow hidden sm:inline">{s.locationNote}</span>
        </div>

        <h1
          id="hero-title"
          className="display-xl balance-text mt-8 max-w-[16ch] text-ink sm:mt-10"
        >
          <Emphasis text={s.heroHeadline} />
        </h1>

        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-14 lg:mt-16">
          <div className="col-span-12 flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="space-y-8">
              <p className="lede pretty-text max-w-[34rem]">{s.heroSubheadline}</p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink to="/contact" size="lg">
                  {s.heroPrimaryCta || 'Start a project'}
                </ButtonLink>
                <ButtonLink to="/work" size="lg" variant="ghost" arrow={false}>
                  {s.heroSecondaryCta || 'See our work'}
                </ButtonLink>
              </div>
            </div>

            <dl className="grid grid-cols-3 border-t border-line">
              {FACTS.map((fact, i) => (
                <div key={fact.label} className={`pt-4 ${i > 0 ? 'border-l border-line pl-4' : 'pr-4'}`}>
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="font-display text-[2.25rem] leading-none tracking-[-0.03em] text-ink">
                    {fact.value}
                  </dd>
                  <dd className="mt-2 text-[0.8125rem] leading-snug text-ink-3">{fact.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Real product preview: one web build and two Android apps */}
          <div className="relative col-span-12 lg:col-span-7">
            <div className="blueprint absolute -inset-x-6 -inset-y-8 rounded-[2rem] opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_78%)]" aria-hidden="true" />
            <div className="relative pb-10 pr-[18%] sm:pr-[22%]">
              <Link
                to={wanderhost ? `/work/${wanderhost.id}` : '/work'}
                className="block transition-transform duration-700 ease-[var(--ease-out-quint)] hover:-translate-y-1"
                aria-label={wanderhost ? `${wanderhost.name} case study` : 'Our work'}
              >
                <BrowserFrame host={wanderhost ? hostOf(wanderhost.url) : 'virek.in'}>
                  <div className="aspect-[16/10] bg-sunken">
                    {webShot && (
                      <img
                        src={webShot}
                        alt={wanderhost?.imageAlt ?? ''}
                        width={1366}
                        height={768}
                        fetchPriority="high"
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </div>
                </BrowserFrame>
              </Link>

              {voffice && (
                <Link
                  to={`/work/${voffice.id}`}
                  aria-label={`${voffice.name} case study`}
                  className="absolute bottom-0 right-[9%] w-[24%] min-w-[96px] rotate-[3deg] transition-transform duration-700 ease-[var(--ease-out-quint)] hover:rotate-0 hover:-translate-y-2"
                >
                  <PhoneFrame src={voffice.image} alt={voffice.imageAlt} priority />
                </Link>
              )}
              {gitaverse && (
                <Link
                  to={`/work/${gitaverse.id}`}
                  aria-label={`${gitaverse.name} case study`}
                  className="absolute -bottom-6 right-0 w-[21%] min-w-[84px] translate-x-[8%] -rotate-[4deg] transition-transform duration-700 ease-[var(--ease-out-quint)] hover:rotate-0 hover:-translate-y-2"
                >
                  <PhoneFrame src={gitaverse.image} alt={gitaverse.imageAlt} />
                </Link>
              )}

              <span className="absolute -left-2 top-[62%] hidden items-center gap-2 rounded-full border border-line bg-raised/90 px-3 py-1.5 shadow-sm backdrop-blur sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
                <span className="font-mono text-[0.6875rem] text-ink-2">Shipped and running today</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const MARQUEE_ITEMS = [
  'Company websites',
  'Android apps',
  'Booking portals',
  'GST billing',
  'Stock dashboards',
  'WhatsApp alerts',
  'Payment links',
  'Admin panels',
  'Product launch sites',
  'Internal tools',
];

export function CapabilityMarquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="marquee overflow-hidden border-y border-line py-5" aria-label="What we build">
      <ul className="marquee-track flex w-max items-center gap-10 [--marquee-duration:55s]">
        {items.map((item, i) => (
          <li
            key={`${item}-${i}`}
            aria-hidden={i >= MARQUEE_ITEMS.length}
            className="flex items-center gap-10 font-display text-[1.75rem] italic leading-none tracking-[-0.02em] text-ink-2"
          >
            {item}
            <span className="h-1.5 w-1.5 rotate-45 bg-accent" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  );
}
