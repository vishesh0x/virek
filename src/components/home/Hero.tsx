import { Link } from 'react-router-dom';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage } from '../../data/virekData';
import type { StudioProject } from '../../types/studio';
import { toSafeDisplayImageUrl } from '../../utils/securityValidation';
import { OptimizedImage } from '../OptimizedImage';
import { ButtonLink } from '../ui/Button';
import { Emphasis } from '../ui/SectionHeading';
import { isAppProject } from '../work/WorkShowcase';

/** A tall app store screen in a light frame. */
function PhoneShot({ project, className }: { project: StudioProject; className: string }) {
  const src = toSafeDisplayImageUrl(resolveWorkImage(project.image));
  if (!src) return null;
  return (
    <Link
      to={`/work/${project.id}`}
      aria-label={`${project.name} case study`}
      className={`phone-bezel absolute block overflow-hidden rounded-[1.6rem] transition-transform duration-700 ease-[var(--ease-out-quint)] hover:-translate-y-2 ${className}`}
    >
      <OptimizedImage
        src={src}
        alt={project.imageAlt}
        width={480}
        height={853}
        widths={[320, 480, 640]}
        sizes="(max-width: 639px) 36vw, 240px"
        quality={80}
        fit="cover"
        loading="eager"
        className="block aspect-[9/16] w-full object-cover"
      />
    </Link>
  );
}

/** A web page screenshot in a plain window. */
function WebShot({ project, className }: { project: StudioProject; className: string }) {
  const src = toSafeDisplayImageUrl(resolveWorkImage(project.image));
  if (!src) return null;
  return (
    <Link
      to={`/work/${project.id}`}
      aria-label={`${project.name} case study`}
      className={`absolute block overflow-hidden rounded-[0.9rem] border border-line bg-raised shadow-[0_40px_80px_-40px_rgb(var(--shadow-color)/0.55)] transition-transform duration-700 ease-[var(--ease-out-quint)] hover:-translate-y-1.5 ${className}`}
    >
      <div className="flex h-7 items-center gap-1.5 border-b border-line bg-raised px-3" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
      </div>
      <OptimizedImage
        src={src}
        alt={project.imageAlt}
        width={1366}
        height={768}
        widths={[640, 960, 1280]}
        sizes="(max-width: 639px) 90vw, 760px"
        quality={80}
        fit="cover"
        loading="eager"
        fetchPriority="high"
        className="block aspect-[16/9] w-full object-cover object-left-top"
      />
    </Link>
  );
}

/** Home page hero: the headline, the intro and the calls to action, then real product screens. */
export function Hero() {
  const { content } = useStudioData();
  const s = content.siteSettings;
  const apps = content.projects.filter(isAppProject);
  const web = content.projects.find((p) => !isAppProject(p));

  return (
    <section aria-labelledby="hero-title" className="pb-8 pt-10 sm:pt-16">
      <div className="shell">
        <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-line bg-raised px-3.5 py-1.5 text-[0.8125rem] text-ink-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {s.heroEyebrow || 'Independent software studio'}
          <span className="text-ink-3" aria-hidden="true">
            /
          </span>
          Indore, India
        </p>

        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          <h1
            id="hero-title"
            className="display-xl balance-text col-span-12 max-w-[18ch] text-ink lg:col-span-8 lg:max-w-none"
          >
            <Emphasis text={s.heroHeadline} />
          </h1>
          <div className="col-span-12 flex flex-col justify-end gap-8 lg:col-span-4 lg:col-start-9">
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
        </div>

        {(web || apps.length > 0) && (
          <div className="hero-stage relative mt-14 overflow-hidden rounded-[1.75rem] border border-line sm:mt-20">
            <div className="hero-stage-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[2.15/1]">
              {web && (
                <WebShot
                  project={web}
                  className="left-[6%] top-[7%] w-[88%] sm:left-[5%] sm:top-[11%] sm:w-[62%]"
                />
              )}
              {apps[0] && (
                <PhoneShot
                  project={apps[0]}
                  className="-bottom-[9%] left-[11%] w-[36%] -rotate-[4deg] sm:bottom-auto sm:left-auto sm:right-[26%] sm:top-[24%] sm:w-[20%]"
                />
              )}
              {apps[1] && (
                <PhoneShot
                  project={apps[1]}
                  className="-bottom-[3%] right-[11%] w-[36%] rotate-[3deg] sm:bottom-auto sm:right-[5%] sm:top-[8%] sm:w-[20%]"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
