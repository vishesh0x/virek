import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ButtonLink } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { OptimizedImage } from '../components/OptimizedImage';
import { BrowserFrame, hostOf } from '../components/work/DeviceFrames';
import { ScreenshotSlider } from '../components/work/ScreenshotSlider';
import { SpecTabs, VerseDemo } from '../components/work/ProductDetails';
import { isAppProject } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';
import { resolveWorkImage } from '../data/virekData';
import { toSafeExternalHttpUrl } from '../utils/securityValidation';

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const { content } = useStudioData();
  const index = content.projects.findIndex((item) => item.id === projectId);
  const project = content.projects[index];

  if (!project) {
    return (
      <section className="shell py-32">
        <p className="meta-label">Project not found</p>
        <h1 className="display-lg mt-6 text-ink">That project is not here.</h1>
        <Link to="/work" className="mt-10 inline-flex items-center gap-2 text-sm text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="link-underline">Back to all work</span>
        </Link>
      </section>
    );
  }

  const url = toSafeExternalHttpUrl(project.url);
  const isApp = isAppProject(project);
  const next = content.projects[(index + 1) % content.projects.length];
  const shots = project.screenshots.length > 0
    ? project.screenshots
    : [{ id: 'main', title: project.name, src: project.image, alt: project.imageAlt }];

  return (
    <>
      <SeoHead
        title={`${project.name}: ${project.category} | Virek Studio`}
        description={project.summary}
        canonicalPath={`/work/${project.id}`}
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
            { name: project.name, path: `/work/${project.id}` },
          ]),
          {
            '@type': isApp ? 'SoftwareApplication' : 'WebApplication',
            name: project.name,
            description: project.summary,
            applicationCategory: project.category,
            url,
          },
        ]}
      />

      <article>
        <header className="pb-14 pt-10 sm:pt-16">
          <div className="shell">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2">
              <Link to="/" className="meta-label hover:text-ink">Virek</Link>
              <span className="meta-label" aria-hidden="true">/</span>
              <Link to="/work" className="meta-label hover:text-ink">Work</Link>
              <span className="meta-label" aria-hidden="true">/</span>
              <span className="meta-label text-ink" aria-current="page">{project.name}</span>
            </nav>
            <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-10">
              <div className="col-span-12 lg:col-span-7">
                <p className="meta-label text-accent">{project.category}</p>
                <h1 className="mt-5 font-display text-[clamp(3rem,1.8rem+6vw,7.5rem)] font-medium leading-[0.92] tracking-[-0.05em] text-ink">
                  {project.name}
                </h1>
              </div>
              <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-5">
                <p className="font-display text-[1.625rem] font-medium leading-[1.15] tracking-[-0.03em] text-ink">{project.headline}</p>
                <p className="pretty-text text-base leading-relaxed text-ink-2">{project.summary}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {url && (
                    <ButtonLink href={url} external variant="ink">
                      Visit {hostOf(project.url)}
                    </ButtonLink>
                  )}
                  <span className="text-[0.8125rem] text-ink-3">{project.availability}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Screens */}
        {isApp ? (
          <section className="border-y border-line bg-sunken py-12 sm:py-16">
            <ScreenshotSlider items={shots} label={`${project.name} screenshots`} bleed priorityFirst />
          </section>
        ) : (
          <section aria-label={`${project.name} home page`} className="border-y border-line bg-sunken py-12 sm:py-16">
            <div className="shell">
              <BrowserFrame>
                <OptimizedImage
                  src={resolveWorkImage(project.image)}
                  alt={project.imageAlt}
                  width={960}
                  height={600}
                  widths={[480, 720, 960, 1280]}
                  sizes="(max-width: 767px) 100vw, 56vw"
                  quality={80}
                  fit="cover"
                  loading="eager"
                  className="aspect-[16/10] w-full object-cover object-top"
                />
              </BrowserFrame>
            </div>
          </section>
        )}

        {/* What we built */}
        <section className="py-24 sm:py-32">
          <div className="shell space-y-14">
            <SectionHeading title="What it does." />
            <ul className="grid gap-x-6 gap-y-8 md:grid-cols-2">
              {project.highlights.map((item) => (
                <li key={item} className="border-t border-line pt-5">
                  <p className="pretty-text text-base leading-relaxed text-ink">{item}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {project.id === 'gitaverse' && (
          <section className="pb-24 sm:pb-32">
            <div className="shell space-y-14">
              <SectionHeading
                title="Tap a word. Read its meaning."
                intro="This is the reading view from the app, rebuilt for the web. Switch layers on and off, then tap any Sanskrit word."
              />
              <VerseDemo />
            </div>
          </section>
        )}

        {(project.id === 'voffice' || project.id === 'gitaverse') && (
          <section className="pb-24 sm:pb-32">
            <div className="shell space-y-14">
              <SectionHeading
                title="How it is built."
              />
              <SpecTabs productId={project.id} />
            </div>
          </section>
        )}

        <section className="pb-24 sm:pb-32">
          <div className="shell grid gap-4 md:grid-cols-2">
            <Link
              to={`/contact?similar=${encodeURIComponent(project.name)}`}
              className="group flex flex-col justify-between gap-12 bg-ink p-7 text-paper sm:p-9"
            >
              <span className="text-[0.8125rem] text-paper/60">Have a similar project?</span>
              <span className="flex items-end justify-between gap-6">
                <span className="display-md">Tell us about it.</span>
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              </span>
            </Link>
            {next && next.id !== project.id && (
              <Link
                to={`/work/${next.id}`}
                className="group flex flex-col justify-between gap-12 border border-line bg-raised p-7 transition-colors hover:border-ink sm:p-9"
              >
                <span className="meta-label">Next project</span>
                <span className="flex items-end justify-between gap-6">
                  <span className="display-md text-ink transition-colors group-hover:text-accent">{next.name}</span>
                  <span className="text-sm text-ink-3">{next.category}</span>
                </span>
              </Link>
            )}
          </div>
        </section>
      </article>
    </>
  );
}
