import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Globe, Smartphone } from "lucide-react";
import { useStudioData } from "../../context/StudioDataContext";
import { toSafeExternalHttpUrl } from "../../utils/securityValidation";
import { hostOf } from "../work/DeviceFrames";
import { isAppProject } from "../work/WorkShowcase";

/** A short card for each product on the home page. The hero above shows their screens. */
export function WorkPreview() {
  const { content } = useStudioData();

  return (
    <section aria-labelledby="work-title" className="section-y">
      <div className="shell space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id="work-title" className="display-md max-w-[22ch] text-ink">
            Software we built and still look after.
          </h2>
          <Link
            to="/work"
            className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink"
          >
            <span className="link-underline">All work and websites</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {content.projects.map((project) => {
            const url = toSafeExternalHttpUrl(project.url);
            const Icon = isAppProject(project) ? Smartphone : Globe;
            return (
              <li key={project.id}>
                <article
                  aria-labelledby={`preview-${project.id}`}
                  className="group/card relative flex h-full flex-col rounded-[1.5rem] border border-line bg-raised p-6 transition-colors duration-300 hover:border-line-strong sm:p-7"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Icon
                        className="h-[1.15rem] w-[1.15rem]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-right text-[0.8125rem] text-ink-3">
                      {project.category}
                    </span>
                  </div>
                  <h3
                    id={`preview-${project.id}`}
                    className="mt-8 font-display text-[1.625rem] font-medium leading-[1.05] tracking-[-0.035em] text-ink lg:text-[2rem]"
                  >
                    {project.name}
                  </h3>
                  <p className="pretty-text mt-3 text-[0.9375rem] leading-relaxed text-ink-2">
                    {project.headline}
                  </p>
                  <div className="mt-auto pt-8">
                    {project.availability && (
                      <p className="mb-4 text-[0.8125rem] text-ink-3">
                        {project.availability}
                      </p>
                    )}
                    <div className="flex flex-col items-start gap-x-6 border-t border-line pt-4 text-sm font-medium xl:flex-row xl:items-center">
                      <Link
                        to={`/work/${project.id}`}
                        className="group inline-flex min-h-11 items-center gap-1.5 text-ink"
                      >
                        <span className="link-underline">Case study</span>
                        <span className="sr-only">: {project.name}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex min-h-11 items-center gap-1.5 text-ink-2 hover:text-ink"
                        >
                          <span className="link-underline">
                            {hostOf(project.url)}
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
