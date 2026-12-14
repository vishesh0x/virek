import { Link } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeExternalHttpUrl } from '../utils/securityValidation';
import { VirekLogo } from './VirekLogo';

interface FooterProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  const { content } = useStudioData();
  const { siteSettings, projects } = content;

  return (
    <footer className="border-t border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-10">
        {/* Centered Studio Mark & Tagline */}
        <div className="mx-auto max-w-md text-center space-y-3">
          <Link to="/" className="inline-flex items-center justify-center">
            <VirekLogo wordmark={siteSettings.domain || 'virek.in'} />
          </Link>
          <p className="text-xs leading-relaxed text-[#555550] dark:text-[#A0A09A]">
            {siteSettings.footerTagline}
          </p>
        </div>

        {/* Symmetrical Centered Navigation Columns */}
        <div className="mx-auto max-w-3xl grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8 text-center">
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#111111] dark:text-[#F5F5F2]">Studio</p>
            <ul className="space-y-1 text-xs text-[#555550] dark:text-[#A0A09A]">
              <li><Link to="/services" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Services</Link></li>
              <li><Link to="/work" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Work</Link></li>
              <li><Link to="/labs" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Labs</Link></li>
              <li><Link to="/about" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">About Studio</Link></li>
              <li><Link to="/process" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Process</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#111111] dark:text-[#F5F5F2]">Products</p>
            <ul className="space-y-1 text-xs font-mono text-[#555550] dark:text-[#A0A09A]">
              {projects.slice(0, 5).map((product) => (
                <li key={product.id}>
                  <a
                    href={toSafeExternalHttpUrl(product.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1 hover:text-[#111111] dark:hover:text-white break-all"
                  >
                    {product.subdomain}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 space-y-2.5">
            <p className="text-xs font-medium text-[#111111] dark:text-[#F5F5F2]">Legal and Access</p>
            <ul className="space-y-1 text-xs text-[#555550] dark:text-[#A0A09A]">
              <li className="font-mono">
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="inline-block py-1 hover:text-[#111111] dark:hover:text-white"
                >
                  {siteSettings.contactEmail}
                </a>
              </li>
              <li><Link to="/contact" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Start a Project</Link></li>
              <li><Link to="/pay" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Client Billing</Link></li>
              <li><Link to="/privacy" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Terms of Service</Link></li>
              <li><Link to="/refund-policy" className="inline-block py-1 hover:text-[#111111] dark:hover:text-white">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Centered Theme Control & Copyright */}
        <div className="pt-8 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-col items-center justify-center gap-4 text-center">
          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#333330] dark:text-[#D4D4CE] hover:border-[#111111] dark:hover:border-[#F5F5F2] cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                Use Dark Theme
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                Use Light Theme
              </>
            )}
          </button>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 text-xs text-[#666660] dark:text-[#8E8E88]">
            <p>© 2026 {siteSettings.studioName}</p>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <p>{siteSettings.locationNote}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
