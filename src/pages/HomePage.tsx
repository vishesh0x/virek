import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Globe, Smartphone } from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { OptimizedImage } from '../components/OptimizedImage';
import { SeoHead } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../utils/securityValidation';

export function HomePage() {
  const { content } = useStudioData();
  const homeFaq = content.faqs.slice(0, 3);

  return (
    <>
      <SeoHead
        title="Virek | Fast Websites, Mobile Apps, and Business Systems (virek.in)"
        description="Virek builds fast websites, Android apps, and custom internal business systems for teams in India and worldwide."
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
            mainEntity: homeFaq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
        ]}
      />

      <HeroSection />

      {/* Focused Services Index */}
      <section className="py-20 sm:py-24 border-t border-[#E2E2DC] dark:border-[#232327]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Core Services
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              Three engineering tracks built for real operations
            </h2>
          </div>

          <div className="divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
            {content.capabilities.map((cap) => (
              <div
                key={cap.id || cap.index}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center"
              >
                <div className="md:col-span-4 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                    {cap.index}
                  </span>
                  <h3 className="font-display text-xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                    {cap.title}
                  </h3>
                </div>
                <p className="md:col-span-5 text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  {cap.outcome}
                </p>
                <div className="md:col-span-3 md:text-right">
                  <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                    {cap.deliverables.length} deliverables
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap"
            >
              View All Services
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Shipped Software Overview */}
      <section className="py-20 sm:py-24 border-t border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#111113]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Shipped Products
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              Software we operate on our own domains
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.projects.slice(0, 6).map((product) => {
              const safeImg = toSafeDisplayImageUrl(product.image);
              const safeHref = toSafeExternalHttpUrl(product.url);
              const isWeb = product.category.toLowerCase().includes('web');
              return (
                <article
                  key={product.id}
                  className="border border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#141417] rounded-[4px] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`aspect-[16/10] w-full overflow-hidden border-b border-[#E2E2DC] dark:border-[#232327] ${
                        product.id === 'gitaverse'
                          ? 'bg-[linear-gradient(180deg,#2B5CDD_0%,#ABC6FF_100%)] p-2'
                          : product.id === 'voffice'
                          ? 'bg-[#F7F5F0] p-2'
                          : 'bg-white dark:bg-[#18181B]'
                      }`}
                    >
                      <OptimizedImage
                        src={safeImg}
                        alt={product.imageAlt}
                        width={800}
                        widths={[400, 800]}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        fit={product.id === 'voffice' || product.id === 'gitaverse' ? 'scale-down' : 'cover'}
                        className={`w-full h-full ${
                          product.id === 'voffice' || product.id === 'gitaverse'
                            ? 'object-contain'
                            : 'object-cover object-top'
                        }`}
                        fallback={
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#666660]">
                            {isWeb ? <Globe className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
                            <span className="font-mono text-xs">{product.subdomain}</span>
                          </div>
                        }
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                        {product.subdomain}
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                        {product.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#555550] dark:text-[#A0A09A]">
                        {product.headline}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#666660] dark:text-[#8E8E88]">
                      {product.availability}
                    </span>
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap"
                    >
                      Open Site
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Explore Work and Case Studies
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/labs"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555550] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-white whitespace-nowrap"
            >
              Try Interactive Labs
            </Link>
          </div>
        </div>
      </section>

      {/* Common Answers & Next Step */}
      <section className="py-20 sm:py-24 border-t border-[#E2E2DC] dark:border-[#232327]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              How We Engage
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              Clear milestones, direct communication, full ownership
            </h2>
          </div>

          <dl className="mx-auto max-w-3xl divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327]">
            {homeFaq.map((item) => (
              <div key={item.id} className="py-6 space-y-2">
                <dt className="font-display text-base font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {item.question}
                </dt>
                <dd className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mx-auto max-w-xl text-center space-y-4 pt-4">
            <p className="text-sm text-[#555550] dark:text-[#A0A09A]">
              {content.siteSettings.responseSla}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] whitespace-nowrap"
              >
                Start a Project
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/process"
                className="inline-flex items-center justify-center px-5 py-3 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] border border-[#D4D4CE] dark:border-[#2E2E33] hover:border-[#111111] dark:hover:border-[#F5F5F2] rounded-[4px] whitespace-nowrap"
              >
                See Our Process
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
