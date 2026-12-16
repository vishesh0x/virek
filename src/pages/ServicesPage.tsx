import { EveryProjectIncludes } from '../components/CapabilitiesSection';
import { FaqSection } from '../components/FaqSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { useStudioData } from '../context/StudioDataContext';
import { PageIntro, PageNext } from '../components/ui/PageIntro';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ServiceDetails, ServiceJumpLinks } from '../components/services/ServiceDetails';

const PRICING = [
  {
    title: 'A fixed price after a scope call',
    text: 'We ask about your screens, data and integrations first. Then we give you a price that does not change later.',
  },
  {
    title: 'Paid by milestone',
    text: 'For each milestone you get an invoice with a payment link. You can also pay by bank transfer.',
  },
];

export function ServicesPage() {
  const { content } = useStudioData();

  return (
    <>
      <SeoHead
        title={ROUTE_META['/services'].title}
        description={ROUTE_META['/services'].description}
        canonicalPath="/services"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
          ]),
          {
            '@type': 'ItemList',
            name: 'Virek Studio services',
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
        title="Websites, Android apps and business systems."
        intro="Each project starts with a written scope, moves in weekly previews and ends with the code in your hands."
      >
        <ServiceJumpLinks />
      </PageIntro>

      <ServiceDetails />

      <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-24 section-y">
        <div className="shell space-y-14">
          <SectionHeading
            id="pricing-title"
            title="How pricing works."
            intro="You know the price of each milestone before we start, and you own everything at the end."
          />
          <dl className="grid gap-x-6 gap-y-8 md:grid-cols-2">
            {PRICING.map((item) => (
              <div key={item.title} className="space-y-2 border-t border-ink pt-4">
                <dt className="text-lg font-medium text-ink">{item.title}</dt>
                <dd className="pretty-text max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink-2">{item.text}</dd>
              </div>
            ))}
          </dl>
          <EveryProjectIncludes />
        </div>
      </section>

      <FaqSection />
      <PageNext
        items={[
          { to: '/work', label: 'See it shipped', title: 'Our work' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
