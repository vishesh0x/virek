import { ProcessSection } from '../components/ProcessSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import { EngagementSection } from '../components/EngagementSection';
import { PageIntro, PageNext } from '../components/ui/PageIntro';

export function ProcessPage() {
  const { content } = useStudioData();

  return (
    <>
      <SeoHead
        title="Build Process: Scope to Code Handover | Virek"
        description="See how Virek takes websites, Android apps, and internal business systems from initial technical scope to full source code handover."
        canonicalPath="/process"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Process', path: '/process' },
          ]),
          {
            '@type': 'HowTo',
            name: 'How Virek builds and delivers custom software',
            step: content.processSteps.map((s, idx) => ({
              '@type': 'HowToStep',
              position: idx + 1,
              name: s.title,
              text: s.description,
            })),
          },
        ]}
      />

      <PageIntro
        label="Process"
        title="From the first call to the handover."
        intro="Every build moves through the same four steps, from the first scope call to the moment we hand over the repository and the keys."
      />

      <ProcessSection index="01" />
      <EngagementSection index="02" />
      <PageNext
        items={[
          { to: '/services', label: 'What we build', title: 'Services' },
          { to: '/about', label: 'Who we are', title: 'About Virek' },
        ]}
      />
    </>
  );
}
