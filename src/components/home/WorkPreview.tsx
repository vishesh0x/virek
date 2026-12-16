import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../../context/StudioDataContext';
import { resolveWorkImage } from '../../data/virekData';
import type { StudioProject } from '../../types/studio';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../../utils/securityValidation';
import { OptimizedImage } from '../OptimizedImage';
import { hostOf } from '../work/DeviceFrames';
import { isAppProject } from '../work/WorkShowcase';

/** One image for a product: a phone screen for an app, the top left of the page for a web app. */
function PreviewImage({ project }: { project: StudioProject }) {
  const src = toSafeDisplayImageUrl(resolveWorkImage(project.image));
  if (!src) return null;

  if (isAppProject(project)) {
    return (
      <OptimizedImage
        src={src}
        alt={project.imageAlt}
        width={480}
        height={853}
        widths={[320, 480, 640]}
        sizes="(max-width: 767px) 44vw, 180px"
        quality={80}
        fit="cover"
        loading="eager"
        className="absolute left-1/2 top-[8%] w-[44%] -translate-x-1/2 rounded-t-[1.1rem] border border-b-0 border-line shadow-[0_30px_60px_-36px_rgb(var(--shadow-color)/0.45)]"
      />
    );
  }

  return (
    <OptimizedImage
      src={src}
      alt={project.imageAlt}
      width={960}
      height={540}
      widths={[480, 720, 960]}
      sizes="(max-width: 767px) 100vw, 400px"
      quality={80}
      fit="cover"
      loading="eager"
      className="absolute left-[8%] top-[10%] h-full w-full rounded-tl-[0.9rem] border-l border-t border-line object-cover object-left-top shadow-[0_30px_60px_-36px_rgb(var(--shadow-color)/0.45)]"
    />
  );
}

/** A short look at each product on the home page: one image, one line and two links. */
export function WorkPreview() {
  const { content } = useStudioData();

  return (
    <section aria-labelledby="work-title" className="section-y">
      <div className="shell space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-line pt-6">
          <h2 id="work-title" className="text-2xl font-medium tracking-[-0.02em] text-ink">
            Software we built and still look after
          </h2>
          <Link to="/work" className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
            <span className="link-underline">All work and websites</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-3">
          {content.projects.map((project) => {
            const url = toSafeExternalHttpUrl(project.url);
            return (
              <li key={project.id}>
                <article aria-labelledby={`preview-${project.id}`} className="flex h-full flex-col">
                  <Link
                    to={`/work/${project.id}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-[4/3] overflow-hidden rounded-[1.1rem] border border-line bg-sunken"
                  >
                    <PreviewImage project={project} />
                  </Link>
                  <p className="mt-5 text-[0.8125rem] text-ink-3">{project.category}</p>
                  <h3 id={`preview-${project.id}`} className="mt-1.5 font-display text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
                    {project.name}
                  </h3>
                  <p className="pretty-text mt-3 text-[0.9375rem] leading-relaxed text-ink-2">{project.headline}</p>
                  <div className="mt-auto flex flex-col items-start gap-x-6 pt-3 text-sm font-medium xl:flex-row xl:items-center">
                    <Link to={`/work/${project.id}`} className="group inline-flex min-h-11 items-center gap-1.5 text-ink">
                      <span className="link-underline">Case study</span>
                      <span className="sr-only">: {project.name}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-11 items-center gap-1.5 text-ink-2 hover:text-ink"
                      >
                        <span className="link-underline">{hostOf(project.url)}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
