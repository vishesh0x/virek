import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ProcessJumpLinks, ProcessStepDetails } from '../components/ProcessSection';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { ENGAGEMENT_TRACKS } from '../data/virekData';
import { useStudioData } from '../context/StudioDataContext';
import { PageIntro, PageNext } from '../components/ui/PageIntro';

const PROGRESS_AND_PAYMENT = [
  {
    title: 'A preview link from the first week',
    text: 'You get a private link to the working build in the first week. Each week you open it on your phone or computer and see where the work is.',
  },
  {
    title: 'A fixed price for each milestone',
    text: 'The written scope splits the work into milestones. You know the price of each one before we start, and it does not change later.',
  },
  {
    title: 'An invoice with a payment link',
    text: 'For each milestone we send an invoice with a payment link for the agreed amount. You can also pay by bank transfer.',
  },
];

const AFTER_LAUNCH = [
  {
    title: 'You own it',
    text: 'When the last milestone is paid, you get the Git repository, the hosting setup and the Android signing keys. You do not pay us to keep using them.',
  },
  {
    title: 'A short guide to run it',
    text: 'The handover includes the code, the keys, the accounts and a setup guide.',
  },
  {
    title: 'No lock-in',
    text: 'No per-seat fees. You can host it, change it or hire someone else.',
  },
];

/** A section title below the page title: smaller than the h1, with a strong rule above it. */
function SectionTitle({
  id,
  title,
  intro,
  aside,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-4 border-t border-ink pt-6">
      <h2 id={id} className="display-md balance-text col-span-12 max-w-[22ch] text-ink lg:col-span-6">
        {title}
      </h2>
      {(intro || aside) && (
        <div className="col-span-12 space-y-3 lg:col-span-5 lg:col-start-8">
          {intro && <p className="pretty-text text-base leading-relaxed text-ink-2">{intro}</p>}
          {aside}
        </div>
      )}
    </div>
  );
}

function ArrowLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink">
      <span className="link-underline">{children}</span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

function FactList({ items, columns }: { items: { title: string; text: string }[]; columns: string }) {
  return (
    <dl className={`grid gap-x-6 gap-y-8 ${columns}`}>
      {items.map((item) => (
        <div key={item.title} className="space-y-2 border-t border-line pt-4">
          <dt className="text-lg font-medium text-ink">{item.title}</dt>
          <dd className="pretty-text max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink-2">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProcessPage() {
  const { content } = useStudioData();
  const website = ENGAGEMENT_TRACKS.find((t) => t.id === 'fixed-scope');
  const system = ENGAGEMENT_TRACKS.find((t) => t.id === 'custom-system');

  return (
    <>
      <SeoHead
        title={ROUTE_META['/process'].title}
        description={ROUTE_META['/process'].description}
        canonicalPath="/process"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Process', path: '/process' },
          ]),
          {
            '@type': 'HowTo',
            name: 'How Virek Studio builds and delivers custom software',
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
      >
        <ProcessJumpLinks />
      </PageIntro>

      <section aria-labelledby="steps-title" className="section-y">
        <div className="shell space-y-12">
          <SectionTitle
            id="steps-title"
            title="The four steps."
            intro={
              website && system
                ? `A website takes ${website.timeline}. An Android app or a business system takes ${system.timeline}, so its steps take longer.`
                : undefined
            }
          />
          <ProcessStepDetails />
        </div>
      </section>

      <section id="progress-and-payment" aria-labelledby="progress-title" className="section-pb scroll-mt-24">
        <div className="shell space-y-10">
          <SectionTitle
            id="progress-title"
            title="How you see progress and pay."
            intro="You see working software every week, and you know the cost of the next milestone before it starts."
            aside={
              <div className="flex flex-wrap gap-x-6">
                <ArrowLink to="/pay">Pay an invoice</ArrowLink>
                <ArrowLink to="/services#pricing-title">How pricing works</ArrowLink>
              </div>
            }
          />
          <FactList items={PROGRESS_AND_PAYMENT} columns="md:grid-cols-3" />
        </div>
      </section>

      <section id="after-launch" aria-labelledby="after-launch-title" className="section-pb scroll-mt-24">
        <div className="shell space-y-10">
          <SectionTitle
            id="after-launch-title"
            title="After launch."
            intro="The software is yours. You decide who runs it next."
          />
          <FactList items={AFTER_LAUNCH} columns="md:grid-cols-3" />
        </div>
      </section>

      <PageNext
        items={[
          { to: '/services', label: 'What we build', title: 'Services' },
          { to: '/about', label: 'Who we are', title: 'About Virek Studio' },
        ]}
      />
    </>
  );
}
