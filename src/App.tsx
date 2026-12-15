import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StudioDataProvider } from './context/StudioDataContext';
import { ServerErrorPage } from './pages/ServerErrorPage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const PrivacyPage = lazy(() => import('./pages/LegalPages').then((module) => ({ default: module.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/LegalPages').then((module) => ({ default: module.TermsPage })));
const RefundPolicyPage = lazy(() => import('./pages/LegalPages').then((module) => ({ default: module.RefundPolicyPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
const PayPage = lazy(() => import('./pages/PayPage').then((module) => ({ default: module.PayPage })));
const ProcessPage = lazy(() => import('./pages/ProcessPage').then((module) => ({ default: module.ProcessPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((module) => ({ default: module.ServicesPage })));
const WorkPage = lazy(() => import('./pages/WorkPage').then((module) => ({ default: module.WorkPage })));
const ProjectPage = lazy(() => import('./pages/ProjectPage').then((module) => ({ default: module.ProjectPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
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

            <main id="main" className="flex-1">
              <Suspense fallback={<div aria-busy="true" className="min-h-[60vh]" />}>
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
              </Suspense>
            </main>

            <Footer />
          </div>
        </StudioDataProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
