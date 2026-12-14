import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { VirekLogo } from './VirekLogo';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Labs', to: '/labs' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5]/90 dark:bg-[#0D0D0F]/90 backdrop-blur-md">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 h-14 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-8">
        {/* Zone 1: Brand logo mark & wordmark */}
        <div className="flex items-center justify-start">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2] rounded-[3px]"
          >
            <VirekLogo />
          </Link>
        </div>

        {/* Zone 2: 4 centered single-line links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-7 text-[13px] font-medium text-[#555550] dark:text-[#A0A09A]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2] rounded-[3px] ${
                  isActive
                    ? 'text-[#111111] dark:text-[#F5F5F2] underline underline-offset-8 decoration-1'
                    : 'hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center justify-end gap-3 shrink-0">
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2]"
          >
            Start a Project
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] text-[#111111] dark:text-[#F5F5F2] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] px-5 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `py-2 text-sm font-medium ${
                    isActive
                      ? 'text-[#111111] dark:text-[#F5F5F2]'
                      : 'text-[#555550] dark:text-[#A0A09A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/process"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-[#555550] dark:text-[#A0A09A]"
            >
              Process
            </Link>
          </nav>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 px-4 text-sm font-medium text-[#F7F7F5] bg-[#111111] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px]"
          >
            Start a Project
          </Link>
        </div>
      )}
    </header>
  );
}
