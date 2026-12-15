import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage, WEBSITES, type WebsiteEntry } from '../../data/virekData';
import type { StudioProject } from '../../types/studio';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../../utils/securityValidation';
import { Reveal } from '../ui/Reveal';
import { BrowserFrame, PhoneFrame, hostOf } from './DeviceFrames';

export function isAppProject(project: Pick<StudioProject, 'category'>) {
  return /android|ios|mobile|app\b/i.test(project.category) && !/web app/i.test(project.category);
}

function ProjectVisual({ project }: { project: StudioProject }) {
  if (isAppProject(project)) {
    const shots = project.screenshots.length > 0
      ? project.screenshots.slice(0, 3)
      : [{ id: 'main', src: project.image, alt: project.imageAlt, title: project.name }];
    return (
      <div className="flex h-full items-end justify-center gap-3 px-6 pt-10 sm:gap-5 sm:px-10">
        {shots.map((shot, i) => (
          <PhoneFrame
            key={shot.id}
            src={shot.src}
            alt={shot.alt}
            className={`w-[30%] max-w-[190px] transition-transform duration-700 ease-[var(--ease-out-quint)] ${
              i === 1 ? 'translate-y-0 group-hover:-translate-y-3' : 'translate-y-8 group-hover:translate-y-5'
            }`}
          />
        ))}
      </div>
    );
  }
  const shot = toSafeDisplayImageUrl(resolveWorkImage(project.image));
  return (
    <div className="flex h-full items-end px-6 pt-10 sm:px-10">
      <BrowserFrame
        host={hostOf(project.url)}
        className="w-full translate-y-6 transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:translate-y-3"
      >
        <div className="aspect-[16/10] bg-sunken">
          {shot && (
            <img src={shot} alt={project.imageAlt} loading="lazy" className="h-full w-full object-cover object-top" />
          )}
        </div>
      </BrowserFrame>
    </div>
  );
}

export function ProjectFeature({ project, index }: { project: StudioProject; index: number }) {
  const flip = index % 2 === 1;
  return (
    <Reveal as="article" className="group">
      <Link
        to={`/work/${project.id}`}
        className="grid overflow-hidden rounded-[2rem] border border-line bg-raised transition-colors duration-500 hover:border-line-strong lg:grid-cols-12"
      >
        <div
          className={`flex flex-col justify-between gap-10 p-7 sm:p-10 lg:col-span-5 ${flip ? 'lg:order-2' : ''}`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="eyebrow tabular-nums text-ink">{String(index + 1).padStart(2, '0')}</span>
              <span className="eyebrow truncate">{project.availability}</span>
            </div>
            <h3 className="display-md text-ink">{project.name}</h3>
            <p className="eyebrow !normal-case !tracking-normal text-ink-2">{project.category}</p>
            <p className="pretty-text text-[1.0625rem] leading-relaxed text-ink-2">{project.headline}</p>
          </div>
          <ul className="space-y-2.5 border-t border-line pt-5">
            {project.highlights.slice(0, 2).map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
            <span className="link-underline">Read the case study</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </span>
        </div>
        <div
          className={`relative min-h-[22rem] overflow-hidden bg-sunken lg:col-span-7 lg:min-h-[34rem] ${
            flip ? 'lg:order-1' : ''
          }`}
        >
          <div className="blueprint absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative h-full">
            <ProjectVisual project={project} />
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export function ProjectFeatureList({ limit }: { limit?: number }) {
  const { content } = useStudioData();
  const projects = limit ? content.projects.slice(0, limit) : content.projects;
  return (
    <div className="space-y-6 sm:space-y-8">
      {projects.map((project, i) => (
        <ProjectFeature key={project.id} project={project} index={i} />
      ))}
    </div>
  );
}

const COVER_TONES: Record<WebsiteEntry['tone'], string> = {
  paper: 'bg-[#efeadf] text-[#15140f]',
  ink: 'bg-[#15140f] text-[#efeadf]',
  accent: 'bg-[#2b35e8] text-white',
  saffron: 'bg-[#f2dfb8] text-[#5b2c06]',
};

function WebsiteCover({ site }: { site: WebsiteEntry }) {
  const shot = site.image ? toSafeDisplayImageUrl(site.image) : '';
  if (shot) {
    return (
      <img
        src={shot}
        alt={site.imageAlt ?? ''}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-out-quint)] group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <div className={`flex h-full flex-col justify-between p-6 sm:p-8 ${COVER_TONES[site.tone]}`}>
      <span className="font-mono text-[0.6875rem] uppercase tracking-[0.06em] opacity-70">{site.kind}</span>
      <span className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.04em] transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:-translate-y-1">
        {site.name}
        <span className="italic opacity-60">.</span>
      </span>
    </div>
  );
}

export function WebsiteGrid() {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
      {WEBSITES.map((site, i) => (
        <Reveal as="li" key={site.id} delay={(i % 2) * 90}>
          <a
            href={toSafeExternalHttpUrl(site.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <BrowserFrame host={site.host}>
              <div className="aspect-[16/10] overflow-hidden bg-sunken">
                <WebsiteCover site={site} />
              </div>
            </BrowserFrame>
            <div className="mt-5 flex items-start justify-between gap-6">
              <div className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-lg font-medium text-ink">
                  {site.name}
                  <ArrowUpRight className="h-4 w-4 text-ink-3 transition-[transform,color] duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </h3>
                <p className="max-w-[44ch] text-sm leading-relaxed text-ink-2">{site.summary}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="eyebrow">{site.kind}</p>
                <p className="mt-1 font-mono text-[0.6875rem] text-ink-3">{site.stack}</p>
              </div>
            </div>
          </a>
        </Reveal>
      ))}
    </ul>
  );
}
