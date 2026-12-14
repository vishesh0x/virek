import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { VirekLogo } from './VirekLogo';

export function Footer() {
  const { content } = useStudioData();
  const { siteSettings, projects } = content;
  const mutedLink = 'transition-colors hover:text-[#111111] dark:hover:text-white';

  return (
    <footer className="dark mx-3 mb-3 overflow-hidden rounded-[22px] bg-[#ECECE7] text-[#111111] sm:mx-5 dark:bg-[#17171A] dark:text-[#F7F7F5]">
      <div className="mx-auto max-w-[1280px] px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4D4CE] pb-5 dark:border-white/15">
          <Link to="/" className="inline-flex items-center">
            <VirekLogo wordmark="Virek" inverse />
          </Link>
          <p className="max-w-xl text-xs leading-relaxed text-[#555550] dark:text-white/65">{siteSettings.footerTagline}</p>
          <div className="flex items-center gap-2">
            <a href={`mailto:${siteSettings.contactEmail}`} aria-label="Email Virek" className="grid h-9 w-9 place-items-center rounded-full border border-[#C8C8C0] text-[#333330] hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10">
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="grid gap-10 py-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="space-y-6">
            <h2 className="max-w-[14ch] font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] sm:text-6xl">{siteSettings.footerCtaHeadline}</h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-medium text-white hover:bg-[#2A2A28] dark:bg-[#F7F7F5] dark:text-[#111111] dark:hover:bg-white">
                {siteSettings.footerPrimaryCta}<ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link to="/work" className="inline-flex items-center gap-2 rounded-full border border-[#C8C8C0] px-5 py-3 text-xs font-medium text-[#222220] hover:bg-black/5 dark:border-white/25 dark:text-white dark:hover:bg-white/10">
                {siteSettings.footerSecondaryCta}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-8 text-sm">
            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666660] dark:text-white/50">Navigate</h3>
              <ul className="space-y-2 text-[#333330] dark:text-white/85">
                <li><Link to="/" className={mutedLink}>Home</Link></li>
                <li><Link to="/services" className={mutedLink}>Services</Link></li>
                <li><Link to="/work" className={mutedLink}>Work</Link></li>
                <li><Link to="/about" className={mutedLink}>About</Link></li>
                <li><Link to="/process" className={mutedLink}>Process</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666660] dark:text-white/50">Projects & info</h3>
              <ul className="space-y-2 text-[#333330] dark:text-white/85">
                {projects.slice(0, 4).map((project) => <li key={project.id}><Link to={`/work/${project.id}`} className={mutedLink}>{project.name}</Link></li>)}
                <li><Link to="/pay" className={mutedLink}>Client billing</Link></li>
                <li><Link to="/contact" className={mutedLink}>Contact</Link></li>
              </ul>
            </div>
            <div className="col-span-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#D4D4CE] pt-5 text-xs text-[#666660] dark:border-white/15 dark:text-white/55">
              <a href={`mailto:${siteSettings.contactEmail}`} className="transition-colors hover:text-[#111111] dark:hover:text-white">{siteSettings.contactEmail}</a>
              <Link to="/privacy" className="transition-colors hover:text-[#111111] dark:hover:text-white">Privacy</Link>
              <Link to="/terms" className="transition-colors hover:text-[#111111] dark:hover:text-white">Terms</Link>
              <Link to="/refund-policy" className="transition-colors hover:text-[#111111] dark:hover:text-white">Refund policy</Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#D4D4CE] pt-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/15">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#666660] dark:text-white/50">All rights reserved</p>
            <p className="mt-1 font-display text-3xl tracking-[-0.035em] sm:text-4xl">© {new Date().getFullYear()} Virek</p>
          </div>
          <p className="text-xs text-[#666660] dark:text-white/60">{siteSettings.locationNote}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="grid h-10 w-10 place-items-center self-start rounded-full border border-[#C8C8C0] text-[#333330] hover:bg-black/5 sm:self-auto dark:border-white/25 dark:text-white dark:hover:bg-white/10">
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
