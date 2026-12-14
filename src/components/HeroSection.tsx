import { Link } from 'react-router-dom';
import { ArrowRight, Code2 } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeDisplayImageUrl } from '../utils/securityValidation';
import { OptimizedImage } from './OptimizedImage';

export function HeroSection() {
  const { content } = useStudioData();
  const { siteSettings } = content;

  const heroImageUrl = toSafeDisplayImageUrl(
    siteSettings.heroImage,
    '/src/assets/images/virek_studio_workspace_1797225978373.jpg'
  );

  return (
    <section id="top" className="pt-14 pb-16 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12 sm:space-y-14">
        {/* Centered Architectural Hero Headline & CTA */}
        <div className="mx-auto max-w-4xl text-center space-y-6">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            {siteSettings.heroEyebrow}
          </p>

          <h1 className="font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            {siteSettings.heroHeadline}
          </h1>

          <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#4A4A46] dark:text-[#B4B4AE] max-w-[56ch]">
            {siteSettings.heroSubheadline}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2]"
            >
              {siteSettings.heroPrimaryCta}
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/work"
              className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[#111111] dark:text-[#F5F5F2] bg-transparent border border-[#D4D4CE] dark:border-[#2E2E33] hover:border-[#111111] dark:hover:border-[#F5F5F2] rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2]"
            >
              {siteSettings.heroSecondaryCta}
            </Link>
          </div>
        </div>

        {/* Clean Wide Studio Frame */}
        <div className="w-full overflow-hidden rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417]">
          <OptimizedImage
            src={heroImageUrl}
            alt={siteSettings.heroImageAlt || 'Virek studio workspace'}
            width={1280}
            widths={[640, 1024, 1440]}
            sizes="(max-width: 1280px) 100vw, 1280px"
            fit="cover"
            loading="eager"
            fetchPriority="high"
            className="w-full h-64 sm:h-96 lg:h-[460px] object-cover"
            fallback={
              <div className="w-full h-64 sm:h-96 lg:h-[460px] flex flex-col items-center justify-center gap-3 text-[#666660]">
                <Code2 className="w-8 h-8" />
                <span className="font-mono text-xs">{siteSettings.studioName} Studio</span>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
