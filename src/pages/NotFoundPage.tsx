import { SeoHead } from '../components/SeoHead';
import { ButtonLink } from '../components/ui/Button';

const LINKS = [
  { to: '/work', label: 'See our work' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
];

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page not found | Virek Studio"
        description="This page does not exist on the Virek Studio site."
        canonicalPath="/404"
        noindex
      />

      <section aria-labelledby="not-found-title" className="section-y">
        <div className="shell">
          <div className="max-w-2xl space-y-6">
            <p className="meta-label">Error 404</p>
            <h1 id="not-found-title" className="display-lg balance-text text-ink">
              We cannot find this page.
            </h1>
            <p className="lede pretty-text">
              The address may be wrong, or the page may have moved. Try one of these pages.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink to="/" variant="ink" arrow={false}>
                Go to the home page
              </ButtonLink>
              {LINKS.map((link) => (
                <ButtonLink key={link.to} to={link.to} variant="ghost" arrow={false}>
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
