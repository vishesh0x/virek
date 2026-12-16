import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { buildWhatsAppInquiryUrl } from '../utils/businessLogic';
import { instagramProfileUrl } from '../utils/securityValidation';
import { VirekMark } from './VirekLogo';
import { ButtonLink } from './ui/Button';
import { Emphasis } from './ui/SectionHeading';

const linkCls = 'link-underline text-paper/75 transition-colors hover:text-paper';

export function Footer() {
  const { content } = useStudioData();
  const { pathname } = useLocation();
  // The contact and pay pages are already the next step, so the closing call to action would repeat them.
  const showCta = !['/contact', '/pay'].includes(pathname.replace(/\/+$/, '') || '/');
  const { siteSettings, projects } = content;
  const [copied, setCopied] = useState(false);
  const email = siteSettings.contactEmail || 'hello@virek.in';
  const whatsappUrl = siteSettings.whatsappNumber
    ? buildWhatsAppInquiryUrl(
        { name: '', company: '', contact: '', engagementModel: 'fixed-scope', brief: '' },
        siteSettings.whatsappNumber
      )
    : '';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="bg-ink text-paper">
      <div className={`shell ${showCta ? 'pt-16 sm:pt-24' : ''}`}>
        {/* Closing call to action */}
        {showCta && (
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 border-b border-paper/15 pb-16">
          <div className="col-span-12 lg:col-span-8">
            <h2 className="display-lg balance-text max-w-[18ch]">
              <Emphasis text={siteSettings.footerCtaHeadline || 'Tell us what you need built.'} />
            </h2>
          </div>
          <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-4">
            <p className="text-paper/70 pretty-text">{siteSettings.responseSla}</p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink to="/contact" variant="primary" size="lg">
                {siteSettings.footerPrimaryCta || 'Start a project'}
              </ButtonLink>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-13 items-center gap-2 rounded-full border border-paper/25 px-5 text-[0.9375rem] text-paper transition-colors hover:border-paper"
                aria-label={`Copy ${email}`}
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                <span className="font-mono text-sm">{copied ? 'Copied' : email}</span>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 text-[0.9375rem] md:grid-cols-4">
          <div className="space-y-4">
            <h3 className="meta-label !text-paper/50">Studio</h3>
            <ul className="space-y-2.5">
              <li><Link to="/work" className={linkCls}>Work</Link></li>
              <li><Link to="/services" className={linkCls}>Services</Link></li>
              <li><Link to="/process" className={linkCls}>Process</Link></li>
              <li><Link to="/about" className={linkCls}>About</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="meta-label !text-paper/50">Shipped</h3>
            <ul className="space-y-2.5">
              {projects.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to={`/work/${p.id}`} className={linkCls}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="meta-label !text-paper/50">Clients</h3>
            <ul className="space-y-2.5">
              <li><Link to="/contact" className={linkCls}>Start a project</Link></li>
              <li><Link to="/pay" className={linkCls}>Pay an invoice</Link></li>
              <li><Link to="/privacy" className={linkCls}>Privacy</Link></li>
              <li><Link to="/terms" className={linkCls}>Terms</Link></li>
              <li><Link to="/refund-policy" className={linkCls}>Refund policy</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="meta-label !text-paper/50">Contact</h3>
            <ul className="space-y-2.5">
              <li><a href={`mailto:${email}`} className={linkCls}>{email}</a></li>
              {whatsappUrl && (
                <li>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                    WhatsApp
                  </a>
                </li>
              )}
              {siteSettings.instagramHandle && (
                <li>
                  <a
                    href={instagramProfileUrl(siteSettings.instagramHandle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkCls}
                  >
                    Instagram @{siteSettings.instagramHandle}
                  </a>
                </li>
              )}
              <li className="text-paper/50">{siteSettings.locationNote}</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-paper/15">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-5 text-sm text-paper/60">
          <div className="flex items-center gap-3">
            <VirekMark size={22} tone="inverse" />
            <span>© {new Date().getFullYear()} {siteSettings.studioName || 'Virek'}, Indore, India</span>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 text-paper/70 transition-colors hover:text-paper"
          >
            Back to top
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
