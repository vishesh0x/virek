import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { PageIntro, PageNext } from '../components/ui/PageIntro';
import { useStudioData } from '../context/StudioDataContext';

const STACK = [
  { group: 'Web', items: ['React', 'TypeScript', 'Astro', 'Tailwind CSS'] },
  { group: 'Edge and data', items: ['Cloudflare Workers', 'D1 (SQL)', 'R2 storage'] },
  { group: 'Android', items: ['Kotlin', 'Jetpack Compose', 'Material 3'] },
  { group: 'Business', items: ['Razorpay', 'WhatsApp alerts', 'GST invoices'] },
];

/** Section ids on the Services page, matched to each service by its index. */
const SERVICE_ANCHORS: Record<string, string> = {
  '01': 'websites',
  '02': 'apps',
  '03': 'systems',
};

/** A section title below the page title: smaller than the h1, with a strong rule above it. */
function SectionTitle({
  id,
  title,
  intro,
  aside,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-4 border-t border-ink pt-6">
      <h2 id={id} className="display-md balance-text col-span-12 max-w-[22ch] text-ink lg:col-span-6">
        {title}
      </h2>
      {(intro || aside) && (
        <div className="col-span-12 space-y-3 lg:col-span-5 lg:col-start-8">
          {intro && <p className="pretty-text text-base leading-relaxed text-ink-2">{intro}</p>}
          {aside}
        </div>
      )}
    </div>
  );
}

function ArrowLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink">
      <span className="link-underline">{children}</span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

export function AboutPage() {
  const { content } = useStudioData();
  const { siteSettings, studioPrinciples, capabilities, projects } = content;

  return (
    <>
      <SeoHead
        title={ROUTE_META['/about'].title}
        description={ROUTE_META['/about'].description}
        canonicalPath="/about"
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <PageIntro label="About" title={siteSettings.aboutHeadline} intro={siteSettings.aboutIntro}>
        <dl className="border-b border-line">
          <div className="flex items-center justify-between gap-4 border-t border-line py-3">
            <dt className="meta-label shrink-0">Based in</dt>
            <dd className="text-right text-[0.9375rem] font-medium text-ink">Indore, India</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-line py-3">
            <dt className="meta-label shrink-0">Clients</dt>
            <dd className="text-right text-[0.9375rem] font-medium text-ink">Teams in India and abroad</dd>
          </div>
          {siteSettings.contactEmail && (
            <div className="flex items-center justify-between gap-4 border-t border-line">
              <dt className="meta-label shrink-0">Email</dt>
              <dd className="min-w-0 text-right">
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="inline-flex min-h-11 items-center break-all text-[0.9375rem] font-medium text-ink hover:text-accent"
                >
                  <span className="link-underline">{siteSettings.contactEmail}</span>
                </a>
              </dd>
            </div>
          )}
        </dl>
      </PageIntro>

      <section aria-labelledby="build-title" className="section-y">
        <div className="shell space-y-10">
          <SectionTitle
            id="build-title"
            title="What we build."
            intro="Three kinds of project. We have shipped each kind for our own products, so we know the work from start to finish."
          />
          <ul className="grid gap-x-6 gap-y-8 md:grid-cols-3">
            {capabilities.map((cap) => {
              const anchor = SERVICE_ANCHORS[cap.index];
              return (
                <li key={cap.id || cap.index} className="space-y-2 border-t border-line pt-3">
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-ink">
                    <Link
                      to={anchor ? `/services#${anchor}` : '/services'}
                      className="group inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-accent"
                    >
                      <span>{cap.title}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </h3>
                  <p className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{cap.outcome}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="products-title" className="section-pb">
          <div className="shell space-y-10">
            <SectionTitle
              id="products-title"
              title="Products we run ourselves."
              intro="We built and launched these, and we still look after them. They are the best way to judge how we work."
              aside={<ArrowLink to="/work">All work and websites</ArrowLink>}
            />
            <ul className="border-b border-line">
              {projects.map((project) => (
                <li key={project.id} className="grid grid-cols-12 gap-x-6 gap-y-3 border-t border-line py-6 sm:py-8">
                  <div className="col-span-12 space-y-1 md:col-span-4">
                    <h3 className="font-display text-[1.625rem] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
                      {project.name}
                    </h3>
                    <p className="text-[0.8125rem] text-ink-3">{project.category}</p>
                  </div>
                  <p className="pretty-text col-span-12 text-base leading-relaxed text-ink-2 md:col-span-5">
                    {project.headline}
                  </p>
                  <div className="col-span-12 md:col-span-3 md:text-right">
                    <ArrowLink to={`/work/${project.id}`}>{`${project.name} case study`}</ArrowLink>
                    <p className="text-[0.8125rem] text-ink-3">{project.availability}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="principles-title" className="section-pb">
        <div className="shell space-y-10">
          <SectionTitle
            id="principles-title"
            title="The rules we work by."
            intro="They come from building and running our own products. On every project you also see the build each week and pay by milestone."
            aside={<ArrowLink to="/process">How a project runs</ArrowLink>}
          />
          <ol className="border-b border-line">
            {studioPrinciples.map((item) => (
              <li key={item.id || item.index} className="grid grid-cols-12 gap-x-6 gap-y-2 border-t border-line py-6 sm:py-8">
                <h3 className="col-span-12 text-xl font-medium tracking-[-0.02em] text-ink md:col-span-5">{item.title}</h3>
                <p className="pretty-text col-span-12 text-base leading-relaxed text-ink-2 md:col-span-7">{item.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="stack-title" className="section-pb">
        <div className="shell space-y-10">
          <SectionTitle
            id="stack-title"
            title="What we build with."
            intro="Tools that your next developer will know, that cost little to host and that stay fast on a phone."
          />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {STACK.map((group) => (
              <div key={group.group} className="space-y-3 border-t border-line pt-3">
                <dt className="meta-label">{group.group}</dt>
                <dd>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li key={item} className="text-base leading-snug text-ink sm:text-lg">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PageNext
        items={[
          { to: '/work', label: 'See it shipped', title: 'Our work' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
