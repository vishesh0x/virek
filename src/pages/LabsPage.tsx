import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OperationsWorkbench } from '../components/OperationsWorkbench';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';

interface LabsPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export function LabsPage({ theme, onToggleTheme }: LabsPageProps) {
  return (
    <>
      <SeoHead
        title="Interactive Labs: Clinic Alerts, GST Ledger & Voffice Specs | Virek"
        description="Test live interactive Virek modules in your browser: clinic WhatsApp alerts, CGST/SGST ledger calculations, and Voffice offline specs."
        canonicalPath="/labs"
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Labs', path: '/labs' },
        ])}
      />

      <section className="pt-14 pb-12 sm:pt-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center space-y-5">
          <div className="space-y-4">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Interactive Labs
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              Test working modules in the browser
            </h1>
            <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
              Try sample clinic slot reminders, live CGST and SGST calculations, and Voffice file format specs below.
            </p>
          </div>
          <div className="flex justify-center pt-1">
            <Link
              to="/contact?track=custom-system"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] whitespace-nowrap shrink-0"
            >
              Request Custom Build
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <OperationsWorkbench theme={theme} onToggleTheme={onToggleTheme} />
    </>
  );
}
