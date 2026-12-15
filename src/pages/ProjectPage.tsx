import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ButtonLink } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { BrowserFrame, PhoneFrame, hostOf } from '../components/work/DeviceFrames';
import { SpecTabs, VerseDemo } from '../components/work/ProductDetails';
import { isAppProject } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';
import { resolveWorkImage } from '../data/virekData';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../utils/securityValidation';

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const { content } = useStudioData();
  const index = content.projects.findIndex((item) => item.id === projectId);
  const project = content.projects[index];

  if (!project) {
    return (
      <section className="shell py-32">
        <p className="eyebrow">Project not found</p>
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
        title={`${project.name}: ${project.category} | Virek`}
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
              <Link to="/" className="eyebrow hover:text-ink">Virek</Link>
              <span className="eyebrow" aria-hidden="true">/</span>
              <Link to="/work" className="eyebrow hover:text-ink">Work</Link>
              <span className="eyebrow" aria-hidden="true">/</span>
              <span className="eyebrow text-ink" aria-current="page">{project.name}</span>
            </nav>
            <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-10">
              <div className="col-span-12 lg:col-span-7">
                <p className="eyebrow text-accent">{project.category}</p>
                <h1 className="mt-5 font-display text-[clamp(3.5rem,2rem+8vw,9.5rem)] leading-[0.88] tracking-[-0.045em] text-ink">
                  {project.name}
                </h1>
              </div>
              <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-5">
                <p className="font-display text-[1.75rem] leading-[1.15] tracking-[-0.02em] text-ink">{project.headline}</p>
                <p className="pretty-text text-base leading-relaxed text-ink-2">{project.summary}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {url && (
                    <ButtonLink href={url} external variant="ink">
                      Visit {hostOf(project.url)}
                    </ButtonLink>
                  )}
                  <span className="font-mono text-xs text-ink-3">{project.availability}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Screens */}
        <section aria-label={`${project.name} screens`} className="border-y border-line bg-sunken">
          {isApp ? (
            <div className="blueprint overflow-x-auto py-14 [scrollbar-width:thin] sm:py-20">
              <ul className="flex w-max gap-6 px-[max(1.25rem,calc((100vw-1280px)/2+2.5rem))] sm:gap-8">
                {shots.map((shot, i) => (
                  <li key={shot.id} className="w-[200px] shrink-0 sm:w-[240px]">
                    <figure className="space-y-4">
                      <PhoneFrame src={shot.src} alt={shot.alt} priority={i < 2} />
                      <figcaption className="flex gap-2 text-sm text-ink-2">
                        <span className="font-mono text-xs tabular-nums text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                        {shot.title}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="blueprint py-14 sm:py-20">
              <div className="shell">
                <BrowserFrame host={hostOf(project.url)}>
                  <img
                    src={toSafeDisplayImageUrl(resolveWorkImage(project.image))}
                    alt={project.imageAlt}
                    className="aspect-[16/9] w-full object-cover object-top"
                  />
                </BrowserFrame>
              </div>
            </div>
          )}
        </section>

        {/* What we built */}
        <section className="py-24 sm:py-32">
          <div className="shell space-y-14">
            <SectionHeading index="01" label="What we built" title="The short version." />
            <ol className="grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line md:grid-cols-2">
              {project.highlights.map((item, i) => (
                <Reveal as="li" key={item} delay={i * 60} className="flex gap-5 bg-raised p-7 sm:p-9">
                  <span className="font-display text-[2rem] italic leading-none text-accent tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="pretty-text text-base leading-relaxed text-ink">{item}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {project.id === 'gitaverse' && (
          <section className="pb-24 sm:pb-32">
            <div className="shell space-y-14">
              <SectionHeading
                index="02"
                label="Try it here"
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
                index={project.id === 'gitaverse' ? '03' : '02'}
                label="Under the hood"
                title="The details that matter."
              />
              <SpecTabs productId={project.id} />
            </div>
          </section>
        )}

        <section className="pb-24 sm:pb-32">
          <div className="shell grid gap-4 md:grid-cols-2">
            <Link
              to={`/contact?similar=${encodeURIComponent(project.name)}`}
              className="group grain flex flex-col justify-between gap-12 rounded-[1.75rem] bg-ink p-7 text-paper sm:p-9"
            >
              <span className="font-mono text-xs uppercase tracking-[0.04em] text-paper/60">Have a similar idea?</span>
              <span className="flex items-end justify-between gap-6">
                <span className="display-md">Let’s build yours.</span>
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              </span>
            </Link>
            {next && next.id !== project.id && (
              <Link
                to={`/work/${next.id}`}
                className="group flex flex-col justify-between gap-12 rounded-[1.75rem] border border-line bg-raised p-7 transition-colors hover:border-ink sm:p-9"
              >
                <span className="eyebrow">Next project</span>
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
