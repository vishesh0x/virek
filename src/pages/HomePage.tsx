import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EngagementSection } from '../components/EngagementSection';
import { FaqSection } from '../components/FaqSection';
import { ProcessSection } from '../components/ProcessSection';
import { SeoHead } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { Hero } from '../components/home/Hero';
import { WorkPreview } from '../components/home/WorkPreview';
import { useStudioData } from '../context/StudioDataContext';

export function HomePage() {
  const { content } = useStudioData();

  return (
    <>
      <SeoHead
        title={ROUTE_META['/'].title}
        description={ROUTE_META['/'].description}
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

      <WorkPreview />

      <CapabilitiesSection />
      <ProcessSection />
      <EngagementSection />
      <FaqSection />
    </>
  );
}
