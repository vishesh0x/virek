import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ButtonLink } from '../components/ui/Button';
import { PageNext } from '../components/ui/PageIntro';
import { SectionHeading } from '../components/ui/SectionHeading';
import { OptimizedImage } from '../components/OptimizedImage';
import { BrowserFrame, hostOf } from '../components/work/DeviceFrames';
import { ScreenshotSlider } from '../components/work/ScreenshotSlider';
import { hasSpecTabs, SpecTabs, VerseDemo } from '../components/work/ProductDetails';
import { isAppProject } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';
import { PROJECT_CASE_STUDIES, resolveWorkImage, type CaseStudy } from '../data/virekData';
import { toSafeExternalHttpUrl } from '../utils/securityValidation';

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const { content } = useStudioData();
  const index = content.projects.findIndex((item) => item.id === projectId);
  const project = content.projects[index];

  if (!project) {
    return (
      <>
        <SeoHead
          title="Project not found | Virek Studio"
          description="This project is not on the Virek Studio site."
          canonicalPath="/404"
          noindex
        />
        <section className="section-y">
          <div className="shell">
            <p className="meta-label">Project not found</p>
            <h1 className="display-lg mt-6 text-ink">That project is not here.</h1>
            <Link to="/work" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="link-underline">Back to all work</span>
            </Link>
          </div>
        </section>
      </>
    );
  }

  const url = toSafeExternalHttpUrl(project.url);
  const isApp = isAppProject(project);
  const study: CaseStudy | undefined = (PROJECT_CASE_STUDIES as Record<string, CaseStudy>)[project.id];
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
              <Link to="/" className="meta-label hover:text-ink">Home</Link>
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
                  height={540}
                  widths={[480, 720, 960, 1280]}
                  sizes="(max-width: 767px) 100vw, 56vw"
                  quality={80}
                  fit="cover"
                  loading="eager"
                  className="aspect-[16/9] w-full object-cover object-left-top"
                />
              </BrowserFrame>
            </div>
          </section>
        )}

        {study && (
          <section aria-labelledby="problem-title" className="section-y">
            <div className="shell">
              <div className="grid grid-cols-12 gap-x-6 gap-y-6 border-t border-ink pt-6">
                <h2 id="problem-title" className="col-span-12 text-2xl font-medium tracking-[-0.02em] text-ink lg:col-span-4">
                  The problem it solves
                </h2>
                <p className="pretty-text col-span-12 font-display text-[1.5rem] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[1.875rem] lg:col-span-8">
                  {study.problem}
                </p>
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="built-title" className={study ? 'section-pb' : 'section-y'}>
          <div className="shell space-y-14">
            <SectionHeading id="built-title" title="What we built." intro={study?.builtIntro} />
            {project.id === 'gitaverse' && <VerseDemo />}
            {hasSpecTabs(project.id) ? (
              <div className="space-y-6">
                {project.id === 'gitaverse' && (
                  <h3 className="text-2xl font-medium tracking-[-0.02em] text-ink">More in the app</h3>
                )}
                <SpecTabs productId={project.id} exclude={study?.hideSpecTabs} />
              </div>
            ) : (
              <ul className="grid gap-x-6 gap-y-8 md:grid-cols-3">
                {project.highlights.map((item) => (
                  <li key={item} className="border-t border-line pt-5">
                    <p className="pretty-text text-base leading-relaxed text-ink">{item}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {study && study.decisions.length > 0 && (
          <section aria-labelledby="decisions-title" className="section-pb">
            <div className="shell">
              <div className="grid grid-cols-12 gap-x-6 gap-y-8 border-t border-ink pt-6">
                <h2 id="decisions-title" className="col-span-12 text-2xl font-medium tracking-[-0.02em] text-ink lg:col-span-4">
                  Decisions we made
                </h2>
                <dl className="col-span-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:col-span-8">
                  {study.decisions.map((item) => (
                    <div key={item.title} className="space-y-2 border-t border-line pt-4">
                      <dt className="text-lg font-medium text-ink">{item.title}</dt>
                      <dd className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{item.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        )}
      </article>

      <PageNext
        items={[
          ...(next && next.id !== project.id
            ? [{ to: `/work/${next.id}`, label: 'Next project', title: next.name }]
            : []),
          { to: '/work', label: 'All projects', title: 'Our work' },
        ]}
      />
    </>
  );
}
