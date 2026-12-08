import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const SiteContext = createContext(null);

export const DEFAULT_SETTINGS = {
  siteName: 'MEODA-17',
  tagline: 'Play. Compete. Level up.',
  logo: { url: null },
  favicon: { url: null },
  hero: {
    title: 'Welcome to MEODA-17',
    subtitle: 'Play premium HTML5 games, climb the leaderboards and challenge your friends.',
    backgroundImage: null,
    primaryCta: { label: 'Explore Games', url: '/games' },
    secondaryCta: { label: 'Create Account', url: '/register' },
  },
  about: { title: 'About MEODA-17', body: '' },
  contact: { email: 'support@meoda17.local', phone: '', address: '' },
  footer: { text: '© MEODA-17. All rights reserved.', links: [] },
  social: {},
  sections: [],
  announcement: { enabled: false, message: '', link: null, level: 'info' },
  maintenance: { enabled: false, message: '' },
  registration: { enabled: true, requireEmailVerification: true },
  theme: { defaultMode: 'dark' },
  pages: { terms: '', privacy: '' },
};

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/site');
      setSettings({ ...DEFAULT_SETTINGS, ...(data.data.settings || {}) });
      setCategories(data.data.categories || []);
      setBanners(data.data.banners || []);
    } catch {
      /* keep defaults so the site still renders */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const name = settings.siteName || 'MEODA-17';
    document.title = `${name} — ${settings.tagline || 'Play. Compete. Level up.'}`;
    if (settings.favicon?.url) {
      const link = document.querySelector("link[rel='icon']");
      if (link) link.href = settings.favicon.url;
    }
  }, [settings.siteName, settings.tagline, settings.favicon?.url]);

  const value = useMemo(
    () => ({ settings, categories, banners, loading, refresh }),
    [settings, categories, banners, loading, refresh]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
