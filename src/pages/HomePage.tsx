import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { ConceptBuildsSection } from '../components/ConceptBuildsSection';
import { EngagementSection } from '../components/EngagementSection';
import { FaqSection } from '../components/FaqSection';
import { ProcessSection } from '../components/ProcessSection';
import { SeoHead } from '../components/SeoHead';
import { CapabilityMarquee, Hero } from '../components/home/Hero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ProjectFeatureList, WebsiteGrid } from '../components/work/WorkShowcase';
import { useStudioData } from '../context/StudioDataContext';
import { WEBSITES } from '../data/virekData';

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
      <CapabilityMarquee />

      <section aria-labelledby="work-title" className="py-24 sm:py-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="work-title"
            index="01"
            label="Selected work"
            title={
              <>
                Products we <em className="italic text-accent">built</em> and still run.
              </>
            }
            intro="We build our own products first. It keeps our standards honest and gives you real software to judge us by."
            aside={
              <Link to="/work" className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <span className="link-underline">All work</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <ProjectFeatureList />

          <div className="space-y-10 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
              <h3 className="eyebrow text-ink">Websites we launched</h3>
              <p className="eyebrow">{`${String(WEBSITES.length).padStart(2, "0")} sites`}</p>
            </div>
            <WebsiteGrid />
          </div>
        </div>
      </section>

      <CapabilitiesSection index="02" />
      <ConceptBuildsSection index="03" />
      <ProcessSection index="04" />
      <EngagementSection index="05" />
      <FaqSection index="06" />
    </>
  );
}
