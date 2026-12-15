import { RefreshCw } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface ServerErrorPageProps {
  errorDetail?: string;
  onRetry?: () => void;
  standalone?: boolean;
}

export function ServerErrorPage({
  errorDetail,
  onRetry,
  standalone = false,
}: ServerErrorPageProps) {
  const handleReload = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.href = '/';
    }
  };

  const content = (
    <section className="mx-auto max-w-xl w-full px-5 sm:px-8 py-24 text-center space-y-8">
      <div className="space-y-4 border-b border-line pb-8">
        <p className="text-[0.8125rem] text-ink-3">
          Error 500
        </p>
        <h1 className="display-lg balance-text">
          Something stopped on this page.
        </h1>
        <p className="mx-auto text-base text-ink-2">
          Reload this view or return to the Virek Studio home page. If this error continues, send a note to hello@virek.in.
        </p>
        {errorDetail && (
          <p className="text-[0.8125rem] text-ink-3 pt-2">
            {errorDetail}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleReload}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-paper bg-ink hover:bg-accent hover:text-on-accent rounded-2xl cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reload page
        </button>
        <a
          href="/"
          className="px-4 py-2.5 text-xs font-medium rounded-2xl border border-line-strong text-ink"
        >
          Go to the home page
        </a>
        <a
          href="mailto:hello@virek.in"
          className="px-4 py-2.5 text-sm rounded-2xl border border-line-strong text-ink"
        >
          hello@virek.in
        </a>
      </div>
    </section>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center">
        <SeoHead
          title="500 Application Error | Virek Studio"
          description="The page stopped due to an unexpected error."
          canonicalPath="/500"
          noindex
        />
        <main className="w-full">{content}</main>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title="500 Application Error | Virek Studio"
        description="The page stopped due to an unexpected error."
        canonicalPath="/500"
        noindex
      />
      {content}
    </>
  );
}
