import { RefreshCw } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ButtonLink } from '../components/ui/Button';

interface ServerErrorPageProps {
  errorDetail?: string;
  standalone?: boolean;
}

export function ServerErrorPage({
  errorDetail,
  standalone = false,
}: ServerErrorPageProps) {
  // A full reload also fetches page files that changed in a new deploy.
  const handleReload = () => {
    window.location.reload();
  };

  const seo = (
    <SeoHead
      title="Something went wrong | Virek Studio"
      description="The page stopped because of an unexpected error."
      canonicalPath="/500"
      noindex
    />
  );

  const content = (
    <section aria-labelledby="server-error-title" className="section-y">
      <div className="shell">
        <div className="max-w-2xl space-y-6">
          <p className="meta-label">Error 500</p>
          <h1 id="server-error-title" className="display-lg balance-text text-ink">
            Something went wrong on this page.
          </h1>
          <p className="lede pretty-text">
            Reload the page. If the error comes back, go to the home page or write to us at hello@virek.in.
          </p>
          {errorDetail && <p className="meta-label pretty-text">{errorDetail}</p>}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-5 text-[0.9375rem] font-medium tracking-[-0.01em] text-paper transition-colors duration-300 hover:bg-accent hover:text-on-accent"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reload the page
            </button>
            {/* Plain links, so the browser loads the site again from the start. */}
            <ButtonLink href="/" variant="ghost" arrow={false}>
              Go to the home page
            </ButtonLink>
            <ButtonLink href="mailto:hello@virek.in" variant="ghost" arrow={false}>
              Email hello@virek.in
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );

  if (standalone) {
    return (
      <div className="flex min-h-screen items-center bg-paper text-ink">
        {seo}
        <main id="main" className="w-full">
          {content}
        </main>
      </div>
    );
  }

  return (
    <>
      {seo}
      {content}
    </>
  );
}
