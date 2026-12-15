import { Link } from 'react-router-dom';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage } from '../../data/virekData';
import { toSafeDisplayImageUrl } from '../../utils/securityValidation';
import { ButtonLink } from '../ui/Button';
import { Emphasis } from '../ui/SectionHeading';
import { BrowserFrame, hostOf } from '../work/DeviceFrames';

export function Hero() {
  const { content } = useStudioData();
  const s = content.siteSettings;
  const byId = (id: string) => content.projects.find((p) => p.id === id);
  const voffice = byId('voffice');
  const gitaverse = byId('gitaverse');
  const wanderhost = byId('wanderhost');
  const webShot = toSafeDisplayImageUrl(resolveWorkImage(wanderhost?.image));

  const apps = [voffice, gitaverse].filter(Boolean) as NonNullable<typeof voffice>[];

  return (
    <section aria-labelledby="hero-title" className="pb-20 pt-12 sm:pt-20 lg:pb-28">
      <div className="shell">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8">
          <h1 id="hero-title" className="display-xl balance-text col-span-12 max-w-[15ch] text-ink lg:col-span-9">
            <Emphasis text={s.heroHeadline} />
          </h1>
          <div className="col-span-12 flex flex-col gap-8 lg:col-span-6">
            <p className="lede pretty-text max-w-[36rem]">{s.heroSubheadline}</p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink to="/contact" size="lg">
                {s.heroPrimaryCta || 'Start a project'}
              </ButtonLink>
              <ButtonLink to="/work" size="lg" variant="ghost" arrow={false}>
                {s.heroSecondaryCta || 'See our work'}
              </ButtonLink>
            </div>
          </div>
          <p className="col-span-12 self-end font-mono text-xs leading-relaxed text-ink-3 lg:col-span-4 lg:col-start-9 lg:text-right">
            {s.locationNote}
          </p>
        </div>

        {/* Real work: one web build and the Play Store pages of two Android apps */}
        {/* On wider screens all three pictures share one height (--shot-h). */}
        <div className="mt-14 flex flex-col gap-4 [--shot-h:clamp(16rem,28vw,26rem)] sm:mt-20 md:flex-row">
          <Link
            to={wanderhost ? `/work/${wanderhost.id}` : '/work'}
            className="group block min-w-0 md:flex-1"
            aria-label={wanderhost ? `${wanderhost.name} case study` : 'Our work'}
          >
            <BrowserFrame
              host={wanderhost ? hostOf(wanderhost.url) : 'virek.in'}
              className="md:h-[var(--shot-h)]"
            >
              <div className="aspect-[16/10] bg-sunken md:aspect-auto md:h-full">
                {webShot && (
                  <img
                    src={webShot}
                    alt={wanderhost?.imageAlt ?? ''}
                    width={1366}
                    height={854}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
            </BrowserFrame>
            {wanderhost && (
              <span className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-ink group-hover:text-accent">{wanderhost.name}</span>
                <span className="text-ink-3">{wanderhost.category}</span>
              </span>
            )}
          </Link>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:flex md:shrink-0">
            {apps.map((app, i) => {
              const shot = toSafeDisplayImageUrl(resolveWorkImage(app.image));
              return (
                <Link key={app.id} to={`/work/${app.id}`} className="group block" aria-label={`${app.name} case study`}>
                  <span className="block aspect-[9/16] overflow-hidden rounded-[1.1rem] border border-line bg-sunken md:h-[var(--shot-h)]">
                    {shot && (
                      <img
                        src={shot}
                        alt={app.imageAlt}
                        width={720}
                        height={1280}
                        fetchPriority={i === 0 ? 'high' : undefined}
                        className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:scale-[1.02]"
                      />
                    )}
                  </span>
                  <span className="mt-3 flex justify-between gap-2 text-sm">
                    <span className="text-ink group-hover:text-accent">{app.name}</span>
                    <span className="text-ink-3">Android</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
