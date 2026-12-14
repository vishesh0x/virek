import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="404 Page Not Found | Virek"
        description="This page does not exist on the Virek site."
        canonicalPath="/404"
        noindex
      />

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-xl px-5 sm:px-8 text-center space-y-8">
          <div className="space-y-4 border-b border-[#E2E2DC] dark:border-[#232327] pb-8">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Error 404
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              We cannot find this page.
            </h1>
            <p className="mx-auto text-base text-[#555550] dark:text-[#A0A09A]">
              Check the URL address or return to a main Virek page below.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return Home
            </Link>
            <Link
              to="/services"
              className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2]"
            >
              Services
            </Link>
            <Link
              to="/work"
              className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2]"
            >
              Shipped Work
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2]"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
