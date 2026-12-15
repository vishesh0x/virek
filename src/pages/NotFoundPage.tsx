import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="404 Page Not Found | Virek Studio"
        description="This page does not exist on the Virek Studio site."
        canonicalPath="/404"
        noindex
      />

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-xl px-5 sm:px-8 text-center space-y-8">
          <div className="space-y-4 border-b border-line pb-8">
            <p className="text-[0.8125rem] text-ink-3">
              Error 404
            </p>
            <h1 className="display-lg text-ink balance-text">
              We cannot find this page.
            </h1>
            <p className="mx-auto text-base text-ink-2">
              Check the address, or open one of the pages below.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-paper bg-ink hover:bg-accent hover:text-on-accent rounded-2xl"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Go to the home page
            </Link>
            <Link
              to="/services"
              className="px-4 py-2.5 text-xs font-medium rounded-2xl border border-line-strong text-ink"
            >
              Services
            </Link>
            <Link
              to="/work"
              className="px-4 py-2.5 text-xs font-medium rounded-2xl border border-line-strong text-ink"
            >
              See our work
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2.5 text-xs font-medium rounded-2xl border border-line-strong text-ink"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
