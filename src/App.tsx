import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StudioDataProvider } from './context/StudioDataContext';
import { ServerErrorPage } from './pages/ServerErrorPage';

const CHUNK_RELOAD_KEY = 'virek:chunk-reload';

// After a deploy, a tab that was open before it asks for page files that no longer exist.
// Reload once to get the new files, instead of showing the error page.
function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() =>
    load().catch((error: unknown) => {
      try {
        const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0);
        if (Date.now() - last > 10_000) {
          sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
          return new Promise<never>(() => {});
        }
      } catch {
        // Storage is blocked. Show the error page.
      }
      throw error;
    }),
  );
}

const AboutPage = lazyPage(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const AdminPage = lazyPage(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })));
const ContactPage = lazyPage(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const HomePage = lazyPage(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const PrivacyPage = lazyPage(() => import('./pages/LegalPages').then((module) => ({ default: module.PrivacyPage })));
const TermsPage = lazyPage(() => import('./pages/LegalPages').then((module) => ({ default: module.TermsPage })));
const RefundPolicyPage = lazyPage(() => import('./pages/LegalPages').then((module) => ({ default: module.RefundPolicyPage })));
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
const PayPage = lazyPage(() => import('./pages/PayPage').then((module) => ({ default: module.PayPage })));
const ProcessPage = lazyPage(() => import('./pages/ProcessPage').then((module) => ({ default: module.ProcessPage })));
const ServicesPage = lazyPage(() => import('./pages/ServicesPage').then((module) => ({ default: module.ServicesPage })));
const WorkPage = lazyPage(() => import('./pages/WorkPage').then((module) => ({ default: module.WorkPage })));
const ProjectPage = lazyPage(() => import('./pages/ProjectPage').then((module) => ({ default: module.ProjectPage })));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const id = hash ? decodeURIComponent(hash.slice(1)) : '';
    if (!id) {
      window.scrollTo(0, 0);
      return;
    }
    // Pages load on demand, so wait a moment for the section to exist, then go to it.
    // Images above the section can still change the layout after the first jump,
    // so go to the section again a little later, unless the visitor has scrolled.
    let tries = 0;
    const followUps: number[] = [];
    const timer = window.setInterval(() => {
      const el = document.getElementById(id);
      tries += 1;
      if (el) {
        window.clearInterval(timer);
        el.scrollIntoView();
        let expected = window.scrollY;
        for (const delay of [300, 900]) {
          followUps.push(
            window.setTimeout(() => {
              if (Math.abs(window.scrollY - expected) > 4) return;
              el.scrollIntoView();
              expected = window.scrollY;
            }, delay),
          );
        }
      } else if (tries > 30) {
        window.clearInterval(timer);
      }
    }, 50);
    return () => {
      window.clearInterval(timer);
      followUps.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  // Save the theme only after the visitor picks one, so a first visit keeps
  // following the system setting.
  const themeChosen = useRef(false);
  const chooseTheme = (next: 'light' | 'dark') => {
    themeChosen.current = true;
    setTheme(next);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (!themeChosen.current) return;
    try {
      localStorage.setItem('virek-theme', theme);
    } catch {
      // Ignore restricted storage environments
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <StudioDataProvider>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-paper text-ink">
            <Navbar theme={theme} onToggleTheme={chooseTheme} />

            <Suspense
              fallback={(
                <main id="main" className="flex-1">
                  <div aria-busy="true" className="min-h-[60vh]" />
                </main>
              )}
            >
              <main id="main" className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/work" element={<WorkPage />} />
                  <Route path="/work/:projectId" element={<ProjectPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/process" element={<ProcessPage />} />
                  <Route path="/pay" element={<PayPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/refund-policy" element={<RefundPolicyPage />} />
                  <Route path="/500" element={<ServerErrorPage />} />
                  <Route path="/404" element={<NotFoundPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </Suspense>
          </div>
        </StudioDataProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
