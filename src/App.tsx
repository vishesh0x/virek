import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StudioDataProvider } from './context/StudioDataContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LabsPage } from './pages/LabsPage';
import { PrivacyPage, RefundPolicyPage, TermsPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { PayPage } from './pages/PayPage';
import { ProcessPage } from './pages/ProcessPage';
import { ServerErrorPage } from './pages/ServerErrorPage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';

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

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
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
          <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111111] dark:bg-[#0D0D0F] dark:text-[#F5F5F2] transition-colors duration-150">
            <Navbar />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route
                  path="/labs"
                  element={<LabsPage theme={theme} onToggleTheme={setTheme} />}
                />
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

            <Footer theme={theme} onToggleTheme={setTheme} />
          </div>
        </StudioDataProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
