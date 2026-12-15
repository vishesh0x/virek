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
  DEFAULT_SITE_COPY,
  FAQ_ITEMS,
  getDefaultProjectScreenshots,
  PROCESS_STEPS,
  SHIPPED_PRODUCTS,
  STUDIO_PRINCIPLES,
} from '../data/virekData';
import type { PublicStudioContent } from '../types/studio';

const DEFAULT_PUBLIC_CONTENT: PublicStudioContent = {
  siteSettings: { ...DEFAULT_SITE_COPY },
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
