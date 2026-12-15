import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { PageIntro, PageNext } from '../components/ui/PageIntro';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useStudioData } from '../context/StudioDataContext';

const STACK = [
  { group: 'Web', items: ['React', 'TypeScript', 'Astro', 'Tailwind CSS'] },
  { group: 'Edge and data', items: ['Cloudflare Workers', 'D1 (SQL)', 'R2 storage'] },
  { group: 'Android', items: ['Kotlin', 'Jetpack Compose', 'Material 3'] },
  { group: 'Business', items: ['Razorpay', 'WhatsApp alerts', 'GST invoices'] },
];

export function AboutPage() {
  const { content } = useStudioData();
  const { siteSettings, studioPrinciples } = content;

  return (
    <>
      <SeoHead
        title="About Virek: an independent software studio from India"
        description="Virek is an independent studio from Indore, India that builds fast websites, offline-first Android apps and business systems, and hands over the full source code."
        canonicalPath="/about"
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <PageIntro label="About" title={siteSettings.aboutHeadline} intro={siteSettings.aboutIntro} />

      <section aria-labelledby="principles-title" className="pb-24 sm:pb-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="principles-title"
            label="How we work"
            title="The rules we work by."
            intro="They come from building and running our own products."
          />
          <ol className="border-t border-line">
            {studioPrinciples.map((item) => (
              <li
                key={item.id || item.index}
                className="grid grid-cols-12 gap-x-6 gap-y-3 border-b border-line py-8 sm:py-10"
              >
                <span className="col-span-2 font-mono text-xs tabular-nums text-ink-3 sm:col-span-1">
                  {item.index}
                </span>
                <h3 className="col-span-10 font-display text-[1.625rem] font-medium leading-[1.1] tracking-[-0.03em] text-ink sm:col-span-5">
                  {item.title}
                </h3>
                <p className="pretty-text col-span-12 text-base leading-relaxed text-ink-2 sm:col-span-6">{item.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="stack-title" className="pb-24 sm:pb-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="stack-title"
            label="Tools"
            title="What we build with."
            intro="Tools that your next developer will know, that cost little to host and that stay fast on a phone."
          />
          <dl className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STACK.map((group) => (
              <div key={group.group} className="space-y-4 border-t border-ink pt-4">
                <dt className="eyebrow">{group.group}</dt>
                <dd>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item} className="text-lg leading-snug text-ink">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PageNext
        items={[
          { to: '/work', label: 'See it shipped', title: 'Our work' },
          { to: '/process', label: 'Step by step', title: 'How we work' },
        ]}
      />
    </>
  );
}
