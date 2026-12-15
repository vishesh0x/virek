import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EngagementSection } from '../components/EngagementSection';
import { FaqSection } from '../components/FaqSection';
import { ProcessSection } from '../components/ProcessSection';
import { SeoHead } from '../components/SeoHead';
import { Hero } from '../components/home/Hero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ProjectFeatureList, WebsiteGrid } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';

export function HomePage() {
  const { content } = useStudioData();

  return (
    <>
      <SeoHead
        title="Virek | Websites, Android apps and business systems you own"
        description="Virek is an independent studio from India. We design and build fast websites, Android and web apps, and internal business systems, and hand over the full source code."
        canonicalPath="/"
        schema={[
          {
            '@type': 'WebSite',
            '@id': 'https://virek.in/#website',
            url: 'https://virek.in/',
            name: content.siteSettings.studioName || 'Virek',
          },
          {
            '@type': 'FAQPage',
            mainEntity: content.faqs.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          },
        ]}
      />

      <Hero />

      <section aria-labelledby="work-title" className="space-y-14 py-24 sm:py-32">
        <div className="shell">
          <SectionHeading
            id="work-title"
            label="Work"
            title="Software we built, launched and still look after."
            intro="Two Android apps on Google Play and a web app. They are the best way to judge how we work."
            aside={
              <Link to="/work" className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <span className="link-underline">All work and websites</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
        <ProjectFeatureList />
        <div className="shell space-y-8 pt-10">
          <h3 className="eyebrow border-t border-line pt-4">The websites for these products</h3>
          <WebsiteGrid />
        </div>
      </section>

      <CapabilitiesSection />
      <ProcessSection />
      <EngagementSection />
      <FaqSection />
    </>
  );
}
