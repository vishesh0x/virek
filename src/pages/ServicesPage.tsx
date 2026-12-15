import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EngagementSection } from '../components/EngagementSection';
import { FaqSection } from '../components/FaqSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import { PageIntro, PageNext } from '../components/ui/PageIntro';

export function ServicesPage() {
  const { content } = useStudioData();

  return (
    <>
      <SeoHead
        title="Services: websites, Android apps and business systems | Virek"
        description="Virek engineers fast websites, native Android utilities, and custom internal business systems on a milestone quote model."
        canonicalPath="/services"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
          ]),
          {
            '@type': 'ItemList',
            name: 'Virek Engineering Services',
            itemListElement: content.capabilities.map((cap, idx) => ({
              '@type': 'Service',
              position: idx + 1,
              name: cap.title,
              description: cap.description,
              provider: { '@id': 'https://virek.in/#organization' },
              areaServed: ['IN', 'US', 'GB', 'SG', 'AE'],
            })),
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

      <PageIntro
        label="Services"
        title="Software built around *how you work*."
        intro="Websites, Android and web apps, and business systems. Each one starts with a written scope, ships in weekly demos and ends with the code in your hands."
      />

      <CapabilitiesSection index="01" showLink={false} />
      <EngagementSection index="02" />
      <FaqSection index="03" />
      <PageNext
        items={[
          { to: '/work', label: 'See it shipped', title: 'Our work' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
