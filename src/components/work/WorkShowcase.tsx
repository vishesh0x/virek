import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage, WEBSITES, type WebsiteEntry } from '../../data/virekData';
import type { StudioProject } from '../../types/studio';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../../utils/securityValidation';
import { BrowserFrame, hostOf } from './DeviceFrames';
import { ScreenshotSlider } from './ScreenshotSlider';
import { OptimizedImage } from '../OptimizedImage';

export function isAppProject(project: Pick<StudioProject, 'category'>) {
  return /android|ios|mobile|app\b/i.test(project.category) && !/web app/i.test(project.category);
}

export function ProjectFeature({ project }: { project: StudioProject }) {
  const isApp = isAppProject(project);
  const url = toSafeExternalHttpUrl(project.url);
  const webShot = isApp ? '' : toSafeDisplayImageUrl(resolveWorkImage(project.image));
  const slides = project.screenshots.length > 0
    ? project.screenshots
    : [{ id: 'main', src: project.image, alt: project.imageAlt, title: project.name }];

  return (
    <article id={project.id} aria-labelledby={`project-${project.id}`} className="scroll-mt-24">
      <div className="shell">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 border-t border-ink pt-6">
          <div className="col-span-12 space-y-5 lg:col-span-5">
            <p className="text-[0.8125rem] text-ink-3">
              {project.category}
            </p>
            <h2 id={`project-${project.id}`} className="display-lg balance-text text-ink">
              {project.name}
            </h2>
            <p className="pretty-text text-lg leading-snug text-ink">{project.headline}</p>
            <ul className="space-y-2 pt-1">
              {project.highlights.slice(0, 3).map((item) => (
                <li key={item} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink-2">
                  <span className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-6 pt-1 text-sm font-medium text-ink">
              <Link to={`/work/${project.id}`} className="group inline-flex min-h-11 items-center gap-1.5">
                <span className="link-underline">Case study</span>
                <span className="sr-only">: {project.name}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              {url && (
                <a href={url} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-ink-2 hover:text-ink">
                  <span className="link-underline">{hostOf(project.url)}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
            <p className="text-[0.8125rem] text-ink-3">{project.availability}</p>
          </div>

          {!isApp && (
            <Link to={`/work/${project.id}`} className="group col-span-12 block lg:col-span-7" aria-label={`${project.name} case study`}>
              <BrowserFrame>
                <div className="aspect-[16/10] bg-sunken">
                  {webShot && (
                    <OptimizedImage
                      src={webShot}
                      alt={project.imageAlt}
                      width={800}
                      height={500}
                      widths={[480, 640, 800, 960]}
                      sizes="(max-width: 767px) 100vw, 56vw"
                      quality={80}
                      fit="cover"
                      loading="lazy"
                      className="h-full w-full object-cover object-left-top"
                    />
                  )}
                </div>
              </BrowserFrame>
            </Link>
          )}

          {isApp && (
            <div className="col-span-12 min-w-0 lg:col-span-7">
              <ScreenshotSlider items={slides} label={`${project.name} screenshots`} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectFeatureList({ limit }: { limit?: number }) {
  const { content } = useStudioData();
  const projects = limit ? content.projects.slice(0, limit) : content.projects;
  return (
    <div className="space-y-24 sm:space-y-32">
      {projects.map((project) => (
        <ProjectFeature key={project.id} project={project} />
      ))}
    </div>
  );
}

/** Links to each product and to the websites, for the Work page intro. */
export function WorkJumpLinks() {
  const { content } = useStudioData();
  const links = [
    ...content.projects.map((p) => ({
      href: `#${p.id}`,
      title: p.name,
      note: isAppProject(p) ? 'Android app' : 'Web app',
    })),
    { href: '#websites', title: 'Websites', note: `${WEBSITES.length} sites` },
  ];
  return (
    <ul className="border-b border-line">
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} className="group flex items-baseline justify-between gap-4 border-t border-line py-3">
            <span className="text-base font-medium text-ink transition-colors group-hover:text-accent">{link.title}</span>
            <span className="text-[0.8125rem] text-ink-3">{link.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const COVER_TONES: Record<WebsiteEntry['tone'], string> = {
  paper: 'bg-sunken text-ink',
  ink: 'bg-ink text-paper',
  accent: 'bg-accent text-paper',
  saffron: 'bg-raised text-ink',
};

function WebsiteCover({ site }: { site: WebsiteEntry }) {
  const shot = site.image ? toSafeDisplayImageUrl(site.image) : '';
  if (shot) {
    return (
      <OptimizedImage
        src={shot}
        alt={site.imageAlt ?? ''}
        width={800}
        height={450}
        widths={[480, 640, 800, 960]}
        sizes="(max-width: 767px) 100vw, 50vw"
        quality={80}
        fit="cover"
        loading="lazy"
        className="h-full w-full object-cover object-left-top"
      />
    );
  }
  return (
    <div className={`flex h-full flex-col justify-between p-6 sm:p-8 ${COVER_TONES[site.tone]}`}>
      <span className="text-[0.8125rem] opacity-70">{site.kind}</span>
      <span className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.04em] transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:-translate-y-1">
        {site.name}
      </span>
    </div>
  );
}

export function WebsiteGrid() {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
      {WEBSITES.map((site) => (
        <li key={site.id}>
          <a
            href={toSafeExternalHttpUrl(site.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <BrowserFrame>
              <div className="aspect-[16/9] overflow-hidden bg-sunken">
                <WebsiteCover site={site} />
              </div>
            </BrowserFrame>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-lg font-medium text-ink">
                  {site.name}
                  <ArrowUpRight className="h-4 w-4 text-ink-3 transition-[transform,color] duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </h3>
                <p className="max-w-[44ch] text-sm leading-relaxed text-ink-2">{site.summary}</p>
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="meta-label">{site.kind}</p>
                <p className="mt-1 text-[0.8125rem] text-ink-3">{site.stack}</p>
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
