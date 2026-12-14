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
      <div className="space-y-4 border-b border-[#E2E2DC] dark:border-[#232327] pb-8">
        <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
          Error 500
        </p>
        <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] balance-text">
          Something stopped on this page.
        </h1>
        <p className="mx-auto text-base text-[#555550] dark:text-[#A0A09A]">
          Reload this view or return to the Virek home page. If this error continues, send a note to hello@virek.in.
        </p>
        {errorDetail && (
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88] pt-2">
            {errorDetail}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleReload}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reload Page
        </button>
        <a
          href="/"
          className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2]"
        >
          Return Home
        </a>
        <a
          href="mailto:hello@virek.in"
          className="px-4 py-2.5 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2]"
        >
          hello@virek.in
        </a>
      </div>
    </section>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] text-[#111111] dark:bg-[#0D0D0F] dark:text-[#F5F5F2] flex items-center">
        <SeoHead
          title="500 Application Error | Virek"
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
        title="500 Application Error | Virek"
        description="The page stopped due to an unexpected error."
        canonicalPath="/500"
        noindex
      />
      {content}
    </>
  );
}
