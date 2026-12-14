import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  CAPABILITIES,
  FAQ_ITEMS,
  getDefaultProjectScreenshots,
  PROCESS_STEPS,
  SHIPPED_PRODUCTS,
  STUDIO_PRINCIPLES,
} from '../data/virekData';
import type { PublicStudioContent } from '../types/studio';

const DEFAULT_PUBLIC_CONTENT: PublicStudioContent = {
  siteSettings: {
    studioName: 'Virek',
    domain: 'Virek',
    contactEmail: 'hello@virek.in',
    whatsappNumber: '',
    heroEyebrow: 'Virek Studio · Websites, Mobile Apps, and Custom Systems',
    heroHeadline: 'We build fast websites, mobile apps, and business systems.',
    heroSubheadline:
      'We replace slow websites and manual spreadsheets with fast software that your team owns outright.',
    heroImage: '/src/assets/images/virek_studio_workspace_1797225978373.jpg',
    heroImageAlt: 'Minimalist Virek studio desk in natural daylight',
    aboutHeadline: 'We build reliable software that teams own without recurring lock-in',
    aboutIntro:
      'Virek operates from India and delivers websites, Android utilities, and internal operations software for teams worldwide.',
    footerTagline:
      'Virek builds fast websites, Android apps, and internal business systems for teams in India and globally.',
    locationNote: 'Built in India · Serving teams worldwide',
    responseSla:
      'We reply within one business day with a clear technical plan and milestone schedule.',
    heroPrimaryCta: 'Start a Project',
    heroSecondaryCta: 'Explore Shipped Work',
    navCta: 'Start a Project',
    workHeadline: 'Live Android apps, web platforms, and operational case studies',
    workIntro: 'Explore our shipped products and compare manual workflows before and after custom software.',
    footerCtaHeadline: 'Let’s make your next idea real.',
    footerPrimaryCta: 'Start a project',
    footerSecondaryCta: 'Explore our work',
  },
  projects: SHIPPED_PRODUCTS.map((p, idx) => ({
    ...p,
    screenshots: getDefaultProjectScreenshots(p.id),
    isFeatured: idx === 0,
  })),
  capabilities: CAPABILITIES.map((c, idx) => ({
    id: `cap-${idx + 1}`,
    ...c,
  })),
  processSteps: PROCESS_STEPS.map((s, idx) => ({
    id: `step-${idx + 1}`,
    ...s,
  })),
  faqs: FAQ_ITEMS.map((f) => ({ ...f })),
  studioPrinciples: STUDIO_PRINCIPLES.map((p, idx) => ({
    id: `principle-${idx + 1}`,
    ...p,
  })),
};

interface StudioDataContextValue {
  content: PublicStudioContent;
  loading: boolean;
  refreshContent: () => Promise<void>;
  setLocalContent: (next: PublicStudioContent) => void;
}

const StudioDataContext = createContext<StudioDataContextValue>({
  content: DEFAULT_PUBLIC_CONTENT,
  loading: false,
  refreshContent: async () => {},
  setLocalContent: () => {},
});

export function StudioDataProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PublicStudioContent>(DEFAULT_PUBLIC_CONTENT);
  const [loading, setLoading] = useState(false);

  const refreshContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { success?: boolean; content?: PublicStudioContent };
      if (data.success && data.content) {
        setContent(data.content);
      }
    } catch {
      // Keep default/cached content cleanly when offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  return (
    <StudioDataContext.Provider
      value={{
        content,
        loading,
        refreshContent,
        setLocalContent: setContent,
      }}
    >
      {children}
    </StudioDataContext.Provider>
  );
}

export function useStudioData() {
  return useContext(StudioDataContext);
}
