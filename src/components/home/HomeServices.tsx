import { Link } from "react-router-dom";
import {
  ArrowRight,
  Boxes,
  Globe,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { useStudioData } from "../../context/StudioDataContext";
import { EVERY_PROJECT } from "../CapabilitiesSection";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS: LucideIcon[] = [Globe, Smartphone, Boxes];

/** The three services as cards, then the four promises that come with every project. */
export function HomeServices() {
  const { content } = useStudioData();

  return (
    <section aria-labelledby="services-title" className="section-y">
      <div className="shell space-y-12">
        <SectionHeading
          id="services-title"
          title="What we build."
          intro="Three kinds of project. Each is work we have shipped ourselves and can support after launch."
          aside={
            <Link
              to="/services"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink"
            >
              <span className="link-underline">More about each service</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          }
        />

        <ul className="grid gap-4 lg:grid-cols-3">
          {content.capabilities.map((cap, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li
                key={cap.id || cap.index}
                className="flex flex-col rounded-[1.5rem] border border-line bg-raised p-6 sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-paper">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[0.8125rem] text-ink-3 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
                  {cap.title}
                </h3>
                <p className="pretty-text mt-2 text-base leading-snug text-ink">
                  {cap.outcome}
                </p>
                <p className="pretty-text mt-4 text-[0.9375rem] leading-relaxed text-ink-2">
                  {cap.description}
                </p>
                <div className="mt-auto pt-8">
                  <ul className="grid gap-y-2.5 border-t border-line pt-5 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1">
                    {cap.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-sm leading-snug text-ink-2"
                      >
                        <span
                          className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="rounded-[1.75rem] bg-accent p-7 text-on-accent sm:p-10">
          <h3 className="display-md max-w-[20ch]">Every project includes</h3>
          <dl className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {EVERY_PROJECT.map((item) => (
              <div
                key={item.title}
                className="space-y-2 border-t border-current/25 pt-4"
              >
                <dt className="text-base font-medium">{item.title}</dt>
                <dd className="text-sm leading-relaxed opacity-85">
                  {item.text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
