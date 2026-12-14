import { useNavigate } from 'react-router-dom';
import { ShippedProductsSection } from '../components/ShippedProductsSection';
import { ProofShowcaseSection } from '../components/ProofShowcaseSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeExternalHttpUrl } from '../utils/securityValidation';

export function WorkPage() {
  const navigate = useNavigate();
  const { content } = useStudioData();

  const handleRequestSimilar = (projectTitle: string) => {
    navigate(
      `/contact?track=custom-system&similar=${encodeURIComponent(projectTitle)}`
    );
  };

  return (
    <>
      <SeoHead
        title="Work & Shipped Apps: Voffice, GitaVerse, WanderHost | Virek"
        description="Inspect Voffice (v2.3.0 offline Android office suite on Google Play), GitaVerse (offline Bhagavad Gita reader), the WanderHost stays UI demo, and Virek case studies."
        canonicalPath="/work"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
          ]),
          ...content.projects.map((p) => ({
            '@type': p.category.toLowerCase().includes('web') ? 'WebApplication' : 'SoftwareApplication',
            name: p.name,
            applicationCategory: p.category,
            url: toSafeExternalHttpUrl(p.url),
            description: p.summary,
          })),
        ]}
      />

      <section className="pt-14 pb-6 sm:pt-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center space-y-4">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Work and Case Studies
          </p>
          <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Live Android apps, web platforms, and operational case studies
          </h1>
          <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
            Explore our shipped products and compare manual workflows before and after custom software.
          </p>
        </div>
      </section>

      <ShippedProductsSection />

      <ProofShowcaseSection onRequestSimilar={handleRequestSimilar} />
    </>
  );
}
