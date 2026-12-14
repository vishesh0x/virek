import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { VirekLogo } from './VirekLogo';
import { useStudioData } from '../context/StudioDataContext';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'About', to: '/about' },
];

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { content } = useStudioData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const scrollDirection = useRef(0);
  const scrollDistance = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      if (currentY < 80) {
        setHidden(false);
        scrollDirection.current = 0;
        scrollDistance.current = 0;
      } else if (delta !== 0) {
        const direction = delta > 0 ? 1 : -1;
        if (direction !== scrollDirection.current) {
          scrollDirection.current = direction;
          scrollDistance.current = 0;
        }
        scrollDistance.current += Math.abs(delta);
        if (scrollDistance.current >= 12) {
          setHidden(direction > 0);
          if (direction > 0) setMobileOpen(false);
          scrollDistance.current = 0;
        }
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
    <header className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-[transform,opacity] duration-300 ease-out ${hidden ? 'pointer-events-none -translate-y-[calc(100%+1rem)] opacity-0' : 'translate-y-0 opacity-100'}`}>
      <div className="mx-auto grid h-[68px] max-w-[1280px] grid-cols-[1fr_auto] items-center gap-3 px-2 sm:px-5 md:grid-cols-[1fr_auto_1fr]">
        {/* Zone 1: Brand logo mark & wordmark */}
        <div className="flex items-center justify-start">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-[#D4D4CE]/80 bg-[#F7F7F5]/70 px-4 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl transition-colors hover:bg-[#F7F7F5]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:border-white/10 dark:bg-[#17171A]/70 dark:shadow-[0_4px_24px_rgba(0,0,0,0.24)] dark:hover:bg-[#17171A]/90 dark:focus-visible:ring-[#F5F5F2]"
          >
            <VirekLogo wordmark="Virek" />
          </Link>
        </div>

        {/* Zone 2: 4 centered single-line links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-1 rounded-full border border-[#D4D4CE]/80 bg-[#F7F7F5]/70 p-1 text-[13px] font-medium text-[#454540] shadow-[0_4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl md:flex dark:border-white/10 dark:bg-[#17171A]/70 dark:text-[#D0D0CC] dark:shadow-[0_4px_24px_rgba(0,0,0,0.24)]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-4 py-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2] ${
                  isActive
                    ? 'bg-white text-[#111111] shadow-[0_1px_5px_rgba(0,0,0,0.12)] dark:bg-[#303034] dark:text-[#F5F5F2] dark:shadow-[0_1px_5px_rgba(0,0,0,0.3)]'
                    : 'hover:bg-white/70 hover:text-[#111111] dark:hover:bg-white/10 dark:hover:text-[#F5F5F2]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4D4CE]/80 bg-[#F7F7F5]/75 text-[#333330] shadow-sm backdrop-blur-md transition-colors hover:border-[#BDBDB5] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:border-white/10 dark:bg-[#17171A]/75 dark:text-[#F5F5F2] dark:shadow-[0_2px_10px_rgba(0,0,0,0.22)] dark:hover:border-white/20 dark:hover:bg-[#242428] dark:focus-visible:ring-[#F5F5F2]"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <Link
            to="/contact"
            className="hidden whitespace-nowrap rounded-full bg-[#111111] px-4 py-2.5 text-xs font-medium text-[#F7F7F5] transition-colors hover:bg-[#2A2A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111] sm:inline-flex sm:items-center sm:justify-center sm:gap-2 dark:bg-[#F5F5F2] dark:text-[#0D0D0F] dark:hover:bg-[#E0E0DC] dark:focus-visible:ring-[#F5F5F2]"
          >
            {content.siteSettings.navCta}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D4D4CE]/80 text-[#111111] transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] md:hidden dark:border-white/10 dark:text-[#F5F5F2] dark:hover:bg-white/10 dark:focus-visible:ring-[#F5F5F2]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1280px] space-y-3 rounded-2xl border border-[#D4D4CE] bg-[#F7F7F5]/95 px-5 py-4 shadow-lg backdrop-blur-lg dark:border-[#343439] dark:bg-[#17171A]/95 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#111111] dark:bg-[#303034] dark:text-[#F5F5F2]'
                      : 'text-[#555550] hover:bg-white/70 dark:text-[#A0A09A] dark:hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block w-full rounded-full bg-[#111111] px-4 py-2.5 text-center text-sm font-medium text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]"
          >
            {content.siteSettings.navCta}
          </Link>
        </div>
      )}
    </header>
    <div aria-hidden="true" className="h-[88px]" />
    </>
  );
}
