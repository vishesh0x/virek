import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProcessSection } from '../components/ProcessSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';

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

      <section className="pt-14 pb-6 sm:pt-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center space-y-4">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Delivery Workflow
          </p>
          <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Predictable weekly demos and milestone delivery
          </h1>
          <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
            Every build follows clear stages from technical scope to complete repository transfer.
          </p>
        </div>
      </section>

      <ProcessSection />

      <section className="pb-20 sm:pb-28">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="mx-auto max-w-3xl border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-8 sm:p-10 text-center space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                Ready to plan your first milestone?
              </h2>
              <p className="mx-auto text-sm text-[#555550] dark:text-[#A0A09A] max-w-lg">
                Send your requirements to schedule a scope review and receive a step-by-step build plan.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/work"
                className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111]"
              >
                Explore Shipped Work
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-[4px] text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2]"
              >
                Request Scope Call
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
