import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../../context/StudioDataContext';
import { ENGAGEMENT_TRACKS } from '../../data/virekData';
import type { StudioCapability } from '../../types/studio';
import type { EngagementModel } from '../../utils/businessLogic';
import { ButtonLink } from '../ui/Button';
import { BrowserFrame } from '../work/DeviceFrames';

type Proof =
  | {
      kind: 'site';
      image: string;
      alt: string;
      caption: string;
      href: string;
      linkLabel: string;
    }
  | {
      kind: 'phones';
      shots: { src: string; alt: string }[];
      caption: string;
      href: string;
      linkLabel: string;
    }
  | {
      kind: 'system';
      title: string;
      items: string[];
      caption: string;
      href: string;
      linkLabel: string;
    };

interface ServiceExtra {
  slug: string;
  track: EngagementModel;
  cta: string;
  goodFor: string;
  proof: Proof;
}

/** Page-only detail for each service, matched to the admin-editable service by its index. */
const SERVICE_EXTRAS: Record<string, ServiceExtra> = {
  '01': {
    slug: 'websites',
    track: 'fixed-scope',
    cta: 'Ask for a website quote',
    goodFor: 'Company websites, online shops, product launch pages and small web apps.',
    proof: {
      kind: 'site',
      image: '/images/work/voffice-home.webp',
      alt: 'Voffice website home page with the headline Your whole office, offline and two phones',
      caption: 'The Voffice website. We designed and built it, and we host it on Cloudflare.',
      href: 'https://voffice.virek.in',
      linkLabel: 'voffice.virek.in',
    },
  },
  '02': {
    slug: 'apps',
    track: 'custom-system',
    cta: 'Ask for an app quote',
    goodFor: 'Android apps for your customers or your staff, and web apps with accounts, bookings and a database.',
    proof: {
      kind: 'phones',
      shots: [
        {
          src: '/images/work/voffice-01.webp',
          alt: 'Voffice home screen showing local files, full-text search, scan, and PDF tools',
        },
        {
          src: '/images/work/gitaverse-01.webp',
          alt: 'GitaVerse light and dark reader screens showing Bhagavad Gita 2.47',
        },
      ],
      caption: 'Voffice and GitaVerse, our two Android apps. We built, launched and still update both.',
      href: '/work',
      linkLabel: 'See both case studies',
    },
  },
  '03': {
    slug: 'systems',
    track: 'custom-system',
    cta: 'Ask for a system quote',
    goodFor: 'Teams that keep billing, stock, bookings or customers in spreadsheets and WhatsApp chats.',
    proof: {
      kind: 'system',
      title: 'We run our own studio on one.',
      items: [
        'An invoice with a fixed amount for each milestone',
        'Online payment from the invoice link',
        'An admin panel for invoices, messages and site content',
        'Data in a Cloudflare D1 database that we own',
      ],
      caption: 'Our own billing system. Clients pay their invoices on it.',
      href: '/pay',
      linkLabel: 'Open the invoice page',
    },
  },
};

function slugFor(cap: StudioCapability, idx: number) {
  return SERVICE_EXTRAS[cap.index]?.slug ?? `service-${idx + 1}`;
}

function trackFor(id: EngagementModel | undefined) {
  return ENGAGEMENT_TRACKS.find((t) => t.id === id) ?? ENGAGEMENT_TRACKS[ENGAGEMENT_TRACKS.length - 1];
}

/** Links to each service on the page, for the page intro. */
export function ServiceJumpLinks() {
  const { content } = useStudioData();
  return (
    <ul className="border-b border-line">
      {content.capabilities.map((cap, idx) => {
        const extra = SERVICE_EXTRAS[cap.index];
        const track = trackFor(extra?.track);
        return (
          <li key={cap.id || cap.index}>
            <a
              href={`#${slugFor(cap, idx)}`}
              className="group flex items-baseline justify-between gap-4 border-t border-line py-3"
            >
              <span className="text-base font-medium text-ink transition-colors group-hover:text-accent">{cap.title}</span>
              <span className="text-[0.8125rem] text-ink-3">{track.timeline}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function ProofLink({ href, label }: { href: string; label: string }) {
  const external = /^https?:\/\//.test(href);
  const inner = (
    <>
      <span className="link-underline">{label}</span>
      {external ? (
        <ArrowUpRight
          className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      ) : (
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      )}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink">
      {inner}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  ) : (
    <Link to={href} className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink">
      {inner}
    </Link>
  );
}

function ProofVisual({ proof }: { proof: Proof }) {
  if (proof.kind === 'site') {
    return (
      <BrowserFrame>
        <div className="aspect-[16/10] bg-sunken">
          <img src={proof.image} alt={proof.alt} loading="lazy" className="h-full w-full object-cover object-top" />
        </div>
      </BrowserFrame>
    );
  }
  if (proof.kind === 'phones') {
    return (
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {proof.shots.map((shot, i) => (
          <div
            key={shot.src}
            className={`overflow-hidden rounded-[1.6rem] border border-line bg-sunken shadow-[0_30px_60px_-36px_rgb(var(--shadow-color)/0.45)] ${i === 1 ? 'mt-10 sm:mt-16' : ''}`}
          >
            <img src={shot.src} alt={shot.alt} loading="lazy" className="aspect-[9/16] h-full w-full object-cover object-top" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="rounded-[1.1rem] border border-line bg-raised p-7 sm:p-10">
      <p className="display-md max-w-[16ch] text-ink">{proof.title}</p>
      <ul className="mt-8 border-b border-line">
        {proof.items.map((item) => (
          <li key={item} className="flex gap-3 border-t border-line py-3.5 text-[0.9375rem] leading-snug text-ink-2">
            <span className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One full section for each service: what it is, who it suits, what you get, the time it takes and real proof. */
export function ServiceDetails() {
  const { content } = useStudioData();

  return (
    <div className="space-y-24 py-16 sm:space-y-32 sm:py-24">
      {content.capabilities.map((cap, idx) => {
        const extra = SERVICE_EXTRAS[cap.index];
        const track = trackFor(extra?.track);
        const slug = slugFor(cap, idx);
        return (
          <section key={cap.id || cap.index} id={slug} aria-labelledby={`${slug}-title`} className="scroll-mt-24">
            <div className="shell">
              <div className="grid grid-cols-12 gap-x-6 gap-y-12 border-t border-ink pt-6">
                <div className="col-span-12 space-y-8 lg:col-span-5">
                  <div className="space-y-5">
                    <p className="text-[0.8125rem] text-ink-3">
                      {track.timeline}, {track.quoteModel}
                    </p>
                    <h2 id={`${slug}-title`} className="display-lg balance-text text-ink">
                      {cap.title}
                    </h2>
                    <p className="pretty-text text-xl leading-snug text-ink">{cap.outcome}</p>
                    <p className="pretty-text text-base leading-relaxed text-ink-2">{cap.description}</p>
                  </div>

                  <dl className="space-y-6">
                    {extra && (
                      <div className="space-y-2">
                        <dt className="meta-label">Good for</dt>
                        <dd className="pretty-text text-[0.9375rem] leading-relaxed text-ink">{extra.goodFor}</dd>
                      </div>
                    )}
                    <div className="space-y-3">
                      <dt className="meta-label">What you get</dt>
                      <dd>
                        <ul className="space-y-2.5">
                          {cap.deliverables.map((item) => (
                            <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug text-ink">
                              <span className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-3" aria-hidden="true" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>

                  <ButtonLink to={`/contact?track=${encodeURIComponent(track.id)}`} variant="ink">
                    {extra?.cta ?? track.ctaLabel}
                  </ButtonLink>
                </div>

                {extra && (
                  <figure className="col-span-12 space-y-5 lg:col-span-6 lg:col-start-7">
                    <ProofVisual proof={extra.proof} />
                    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                      <span className="max-w-[44ch] text-sm leading-relaxed text-ink-2">{extra.proof.caption}</span>
                      <ProofLink href={extra.proof.href} label={extra.proof.linkLabel} />
                    </figcaption>
                  </figure>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
