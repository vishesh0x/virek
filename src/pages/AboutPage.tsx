import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';

export function AboutPage() {
  const { content } = useStudioData();
  const { siteSettings, studioPrinciples } = content;

  return (
    <>
      <SeoHead
        title="About Virek Studio: Engineering Principles & Ownership | virek.in"
        description="Virek is an Indian software engineering studio building fast websites, offline-first Android tools, and custom business systems with 100% client code ownership."
        canonicalPath="/about"
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-16">
          <div className="mx-auto max-w-3xl text-center space-y-5">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              About Virek Studio
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              {siteSettings.aboutHeadline}
            </h1>
            <p className="mx-auto text-base sm:text-lg leading-[1.65] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
              {siteSettings.aboutIntro}
            </p>
          </div>

          <div className="border-t border-[#E2E2DC] dark:border-[#232327] pt-14 space-y-10">
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                Studio Standards
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2] balance-text">
                Core rules guiding every project we ship
              </h2>
            </div>

            <div className="mx-auto max-w-3xl divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
              {studioPrinciples.map((item) => (
                <div key={item.id || item.index} className="py-6 space-y-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                      {item.index}
                    </span>
                    <h3 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-auto max-w-3xl border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-8 sm:p-10 text-center space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                Ready to review your technical scope?
              </h2>
              <p className="mx-auto text-sm text-[#555550] dark:text-[#A0A09A] max-w-lg">
                {siteSettings.responseSla}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/process"
                className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111]"
              >
                See Our Process
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-[4px] text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2]"
              >
                Start a Project
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
