import { useNavigate } from 'react-router-dom';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EngagementSection } from '../components/EngagementSection';
import { FaqSection } from '../components/FaqSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import type { EngagementModel } from '../utils/businessLogic';

export function ServicesPage() {
  const navigate = useNavigate();
  const { content } = useStudioData();

  const handleSelectModel = (model: EngagementModel) => {
    navigate(`/contact?track=${encodeURIComponent(model)}`);
  };

  return (
    <>
      <SeoHead
        title="Services: Fast Websites, Android Apps, and Custom Systems | Virek"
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

      <section className="pt-14 pb-6 sm:pt-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center space-y-4">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Services
          </p>
          <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Websites, mobile apps, and operations tools built for your exact workflow
          </h1>
          <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
            We replace slow templates and disconnected sheets with software your team owns outright.
          </p>
        </div>
      </section>

      <CapabilitiesSection />

      <EngagementSection onSelectModel={handleSelectModel} />

      <FaqSection />
    </>
  );
}
