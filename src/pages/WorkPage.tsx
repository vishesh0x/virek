import { ConceptBuildsSection } from '../components/ConceptBuildsSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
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
        title="Work: Android apps, websites and web builds | Virek"
        description="Voffice, an offline office suite for Android; GitaVerse, an offline Bhagavad Gita reader; the websites that launch them; and the WanderHost stays demo."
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

      <section aria-labelledby="apps-title" className="pb-24 sm:pb-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="apps-title"
            index="01"
            label="Apps and web apps"
            title={
              <>
                Built, shipped and <em className="italic text-accent">maintained</em>.
              </>
            }
            intro="Open any project for the full story, real screens and what it took to build."
          />
          <ProjectFeatureList />
        </div>
      </section>

      <section aria-labelledby="sites-title" className="py-24 sm:py-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="sites-title"
            index="02"
            label="Websites"
            title={
              <>
                Sites that <em className="italic text-accent">launch</em> products.
              </>
            }
            intro="Fast, static where possible, and served from the edge. Each one opens in a new tab."
          />
          <WebsiteGrid />
        </div>
      </section>

      <ConceptBuildsSection index="03" />

      <PageNext
        items={[
          { to: '/services', label: 'What we build', title: 'Services' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
