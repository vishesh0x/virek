import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { PageIntro, PageNext } from '../components/ui/PageIntro';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useStudioData } from '../context/StudioDataContext';
import { resolveWorkImage } from '../data/virekData';
import { toSafeDisplayImageUrl } from '../utils/securityValidation';

const STACK = [
  { group: 'Web', items: ['React', 'TypeScript', 'Astro', 'Tailwind CSS'] },
  { group: 'Edge and data', items: ['Cloudflare Workers', 'D1 (SQL)', 'R2 storage'] },
  { group: 'Android', items: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Rust core'] },
  { group: 'Business', items: ['Razorpay', 'WhatsApp alerts', 'GST invoices'] },
];

export function AboutPage() {
  const { content } = useStudioData();
  const { siteSettings, studioPrinciples } = content;
  const image = toSafeDisplayImageUrl(resolveWorkImage(siteSettings.heroImage));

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

      {image && (
        <section aria-hidden={!siteSettings.heroImageAlt} className="pb-24 sm:pb-32">
          <div className="shell">
            <Reveal className="overflow-hidden rounded-[2rem] border border-line bg-sunken">
              <img
                src={image}
                alt={siteSettings.heroImageAlt}
                width={1600}
                height={900}
                loading="lazy"
                className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
              />
            </Reveal>
          </div>
        </section>
      )}

      <section aria-labelledby="principles-title" className="pb-24 sm:pb-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="principles-title"
            index="01"
            label="What we believe"
            title={
              <>
                A few rules we <em className="italic text-accent">keep</em>.
              </>
            }
            intro="They come from building and running our own products. They are also why our quotes take a day, not an hour."
          />
          <ol className="border-t border-line">
            {studioPrinciples.map((item, i) => (
              <Reveal
                as="li"
                key={item.id || item.index}
                delay={i * 60}
                className="grid grid-cols-12 gap-x-6 gap-y-3 border-b border-line py-8 sm:py-10"
              >
                <span className="col-span-2 font-display text-[2.5rem] italic leading-none text-accent tabular-nums sm:col-span-1">
                  {item.index}
                </span>
                <h3 className="col-span-10 font-display text-[1.75rem] leading-[1.1] tracking-[-0.02em] text-ink sm:col-span-5">
                  {item.title}
                </h3>
                <p className="pretty-text col-span-12 text-base leading-relaxed text-ink-2 sm:col-span-6">{item.summary}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="stack-title" className="pb-24 sm:pb-32">
        <div className="shell space-y-14">
          <SectionHeading
            id="stack-title"
            index="02"
            label="Tools we use"
            title={
              <>
                Boring, proven, <em className="italic text-accent">fast</em>.
              </>
            }
            intro="We pick tools that your next developer will know, that cost little to host and that stay fast on a phone."
          />
          <dl className="grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STACK.map((group) => (
              <div key={group.group} className="space-y-5 bg-raised p-7">
                <dt className="eyebrow">{group.group}</dt>
                <dd>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item} className="font-display text-[1.375rem] leading-tight tracking-[-0.015em] text-ink">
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
