import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { PageIntro, PageNext } from '../components/ui/PageIntro';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ProjectFeatureList, WebsiteGrid } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeExternalHttpUrl } from '../utils/securityValidation';

export function WorkPage() {
  const { content } = useStudioData();
  const { siteSettings } = content;

  return (
    <>
      <SeoHead
        title={ROUTE_META['/work'].title}
        description={ROUTE_META['/work'].description}
        canonicalPath="/work"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
          ]),
          ...content.projects.map((p) => ({
            '@type': p.category.toLowerCase().includes('web') ? 'WebApplication' : 'SoftwareApplication',
            name: p.name,
            applicationCategory: p.category,
            url: toSafeExternalHttpUrl(p.url),
            description: p.summary,
          })),
        ]}
      />

      <PageIntro label="Work" title={siteSettings.workHeadline} intro={siteSettings.workIntro} />

      <section aria-labelledby="apps-title" className="space-y-14 pb-24 sm:pb-32">
        <div className="shell">
          <SectionHeading
            id="apps-title"
            label="Apps and web apps"
            title="Two Android apps on Google Play, and one web app."
            intro="Open a project for the full write-up and more screens."
          />
        </div>
        <ProjectFeatureList />
      </section>

      <section aria-labelledby="sites-title" className="py-24 sm:py-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="sites-title"
            label="Websites"
            title="The websites for those products."
            intro="Static where possible and served from Cloudflare. Each one opens in a new tab."
          />
          <WebsiteGrid />
        </div>
      </section>

      <PageNext
        items={[
          { to: '/services', label: 'What we build', title: 'Services' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
