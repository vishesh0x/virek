import { useStudioData } from '../../context/StudioDataContext';
import { ButtonLink } from '../ui/Button';
import { Emphasis } from '../ui/SectionHeading';

/** Home page hero: a wide headline, with the intro and the calls to action in a right column. */
export function Hero() {
  const { content } = useStudioData();
  const s = content.siteSettings;

  return (
    <section aria-labelledby="hero-title" className="pb-4 pt-12 sm:pt-20">
      <div className="shell">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8">
          <h1 id="hero-title" className="display-xl balance-text col-span-12 max-w-[18ch] text-ink lg:col-span-8 lg:max-w-none">
            <Emphasis text={s.heroHeadline} />
          </h1>
          <div className="col-span-12 flex flex-col justify-end gap-8 lg:col-span-4 lg:col-start-9">
            <p className="lede pretty-text max-w-[36rem]">{s.heroSubheadline}</p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink to="/contact" size="lg">
                {s.heroPrimaryCta || 'Start a project'}
              </ButtonLink>
              <ButtonLink to="/work" size="lg" variant="ghost" arrow={false}>
                {s.heroSecondaryCta || 'See our work'}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
