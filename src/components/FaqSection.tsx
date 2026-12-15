import { Plus } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';

export function FaqSection({ index = '06', limit }: { index?: string; limit?: number }) {
  const { content } = useStudioData();
  const faqs = limit ? content.faqs.slice(0, limit) : content.faqs;
  const email = content.siteSettings.contactEmail || 'hello@virek.in';

  return (
    <section id="faq" aria-labelledby="faq-title" className="py-24 sm:py-32">
      <div className="shell grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="flex items-center gap-3 border-t border-line pt-4">
              <span className="eyebrow tabular-nums text-ink">{index}</span>
              <span className="eyebrow">Questions</span>
            </div>
            <h2 id="faq-title" className="display-lg mt-6 text-ink">
              Good <em className="italic text-accent">questions</em>.
            </h2>
            <p className="mt-6 text-[0.9375rem] leading-relaxed text-ink-2">
              Something else on your mind? Write to{' '}
              <a href={`mailto:${email}`} className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                {email}
              </a>
              .
            </p>
          </div>
        </div>

        <div className="col-span-12 border-t border-line lg:col-span-7 lg:col-start-6">
          {faqs.map((item, i) => (
            <details key={item.id} className="group border-b border-line" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
                <span className="font-display text-[1.375rem] leading-[1.2] tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                  {item.question}
                </span>
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-2 transition-[transform,background-color,color] duration-500 ease-[var(--ease-out-quint)] group-open:rotate-45 group-open:bg-ink group-open:text-paper">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </summary>
              <p className="pretty-text max-w-[60ch] pb-7 pr-12 text-base leading-relaxed text-ink-2">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
