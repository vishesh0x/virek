import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { VirekLogo } from './VirekLogo';
import { ButtonLink } from './ui/Button';
import { useStudioData } from '../context/StudioDataContext';
import { buildWhatsAppInquiryUrl } from '../utils/businessLogic';
import { resolveWorkImage } from '../data/virekData';
import { toSafeDisplayImageUrl } from '../utils/securityValidation';

const NAV_LINKS = [
  { label: 'Work', to: '/work' },
  { label: 'Services', to: '/services' },
  { label: 'Process', to: '/process' },
  { label: 'About', to: '/about' },
];

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

function ThemeToggle({ theme, onToggleTheme }: NavbarProps) {
  const next = theme === 'light' ? 'dark' : 'light';
  return (
    <button
      type="button"
      onClick={() => onToggleTheme(next)}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-sunken hover:text-ink"
    >
      {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  `inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors ${
    isActive ? 'bg-sunken text-ink' : 'text-ink-2 hover:text-ink'
  }`;

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { content } = useStudioData();
  const { siteSettings, projects } = content;
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);

  // Hide on scroll down, show on scroll up, so the bar never covers what people read.
  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      setScrolled(y > 12);
      if (y < 120) setHidden(false);
      else if (Math.abs(delta) > 8) setHidden(delta > 0);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const email = siteSettings.contactEmail || 'hello@virek.in';
  const whatsappUrl = siteSettings.whatsappNumber
    ? buildWhatsAppInquiryUrl(
        {},
        siteSettings.whatsappNumber
      )
    : '';
  const ctaLabel = siteSettings.navCta || 'Start a project';
  const menuProjects = projects.slice(0, 3);
  const mobileLinks = [{ label: 'Home', to: '/' }, ...NAV_LINKS, { label: 'Contact', to: '/contact' }];

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 pt-3 transition-[transform,opacity] duration-500 ease-[var(--ease-out-quint)] ${
          hidden && !menuOpen ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="shell">
          <div
            className={`relative flex h-14 items-center justify-between gap-4 rounded-full border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300 ${
              scrolled || menuOpen
                ? 'border-line bg-paper/80 shadow-[0_8px_30px_-12px_rgb(var(--shadow-color)/0.18)] backdrop-blur-xl'
                : 'border-transparent'
            }`}
          >
            <Link to="/" aria-label="Virek home" className="relative z-10 rounded-full">
              <VirekLogo size={26} wordmark={siteSettings.studioName || 'Virek'} />
            </Link>

            <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
              <ul className="flex items-center gap-1">
                {NAV_LINKS.map((item) =>
                  item.to === '/work' ? (
                    <li key={item.to} className="group/menu relative">
                      <NavLink to={item.to} className={desktopLink}>
                        {item.label}
                        <span className="font-mono text-[0.6875rem] tabular-nums text-ink-3">
                          {String(projects.length).padStart(2, '0')}
                        </span>
                      </NavLink>
                      {/* Dropdown: shipped products with thumbnails */}
                      <div className="invisible absolute left-1/2 top-full w-[34rem] -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition-[opacity,visibility,transform] duration-300 ease-[var(--ease-out-quint)] group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100 group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100">
                        <div className="grid grid-cols-3 gap-1 rounded-[1.75rem] border border-line bg-raised p-2 shadow-[0_24px_60px_-24px_rgb(var(--shadow-color)/0.35)]">
                          {menuProjects.map((p) => (
                            <Link
                              key={p.id}
                              to={`/work/${p.id}`}
                              className="group/card flex flex-col gap-2 rounded-[1.25rem] p-2 transition-colors hover:bg-sunken"
                            >
                              <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-sunken">
                                {toSafeDisplayImageUrl(resolveWorkImage(p.image)) && (
                                  <img
                                    src={toSafeDisplayImageUrl(resolveWorkImage(p.image))}
                                    alt=""
                                    loading="lazy"
                                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover/card:scale-[1.04]"
                                  />
                                )}
                              </span>
                              <span className="px-1 text-sm font-medium text-ink">{p.name}</span>
                              <span className="line-clamp-2 px-1 pb-1 text-xs leading-snug text-ink-3">
                                {p.category}
                              </span>
                            </Link>
                          ))}
                          <Link
                            to="/work"
                            className="col-span-3 mt-1 flex items-center justify-between rounded-[1.25rem] px-3 py-3 text-sm text-ink-2 transition-colors hover:bg-sunken hover:text-ink"
                          >
                            <span>Every app and website we have shipped</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  ) : (
                    <li key={item.to}>
                      <NavLink to={item.to} className={desktopLink}>
                        {item.label}
                      </NavLink>
                    </li>
                  )
                )}
              </ul>
            </nav>

            <div className="relative z-10 flex items-center gap-1">
              <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
              <ButtonLink to="/contact" size="sm" variant="ink" className="hidden sm:inline-flex">
                {ctaLabel}
              </ButtonLink>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="inline-flex h-10 items-center gap-2.5 rounded-full px-3 text-sm font-medium text-ink md:hidden"
              >
                <span className="relative block h-3 w-5" aria-hidden="true">
                  <span
                    className={`absolute left-0 h-px w-5 bg-current transition-[top,transform] duration-300 ${
                      menuOpen ? 'top-1.5 rotate-45' : 'top-0'
                    }`}
                  />
                  <span
                    className={`absolute left-0 h-px w-5 bg-current transition-[top,transform] duration-300 ${
                      menuOpen ? 'top-1.5 -rotate-45' : 'top-3'
                    }`}
                  />
                </span>
                <span className="sm:hidden">{menuOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-paper transition-[opacity,visibility] duration-500 md:hidden ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="shell flex h-full flex-col justify-between overflow-y-auto pb-8 pt-24">
          <nav aria-label="Mobile">
            <ul className="border-t border-line">
              {mobileLinks.map((item, i) => (
                <li key={item.to} className="border-b border-line">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    tabIndex={menuOpen ? 0 : -1}
                    className={({ isActive }) =>
                      `flex items-baseline justify-between py-3.5 transition-[opacity,transform] duration-500 ease-[var(--ease-out-quint)] ${
                        menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                      } ${isActive ? 'text-accent' : 'text-ink'}`
                    }
                    style={{ transitionDelay: menuOpen ? `${80 + i * 45}ms` : '0ms' }}
                  >
                    <span className="font-display text-[2.5rem] leading-none tracking-[-0.03em]">{item.label}</span>
                    <span className="font-mono text-xs tabular-nums text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10 space-y-5">
            <div className="flex flex-col gap-1">
              <span className="eyebrow">Write to us</span>
              <a href={`mailto:${email}`} tabIndex={menuOpen ? 0 : -1} className="text-lg text-ink">
                {email}
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={menuOpen ? 0 : -1}
                  className="text-ink-2"
                >
                  Message on WhatsApp
                </a>
              )}
            </div>
            <ButtonLink to="/contact" size="lg" className="w-full">
              {ctaLabel}
            </ButtonLink>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="h-20" />
    </>
  );
}
