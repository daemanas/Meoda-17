import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const SiteContext = createContext(null);

export const DEFAULT_SECTIONS = [
  { key: 'hero', title: 'Hero', visible: true, order: 0 },
  { key: 'featured', title: 'Featured Games', visible: true, order: 1 },
  { key: 'categories', title: 'Categories', visible: true, order: 2 },
  { key: 'popular', title: 'Trending / Popular Games', visible: true, order: 3 },
  { key: 'recent', title: 'Recently Added Games', visible: true, order: 4 },
  { key: 'leaderboard', title: 'Leaderboard Preview', visible: true, order: 5 },
  { key: 'highlights', title: 'Platform Highlights', visible: true, order: 6 },
  { key: 'howItWorks', title: 'How It Works', visible: true, order: 7 },
  { key: 'community', title: 'Community & CTA', visible: true, order: 8 },
];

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
    secondaryCta: { label: 'Discover More', url: '#featured' },
  },
  about: { title: 'About MEODA-17', body: '' },
  contact: { email: 'support@meoda17.local', phone: '', address: '' },
  footer: { text: '© MEODA-17. All rights reserved.', links: [] },
  social: {},
  sections: DEFAULT_SECTIONS,
  announcement: { enabled: false, message: '', link: null, level: 'info' },
  maintenance: { enabled: false, message: '' },
  registration: { enabled: true, requireEmailVerification: true },
  theme: { defaultMode: 'dark' },
  pages: { terms: '', privacy: '' },
};

export function mergeSections(existing = []) {
  const map = new Map();
  DEFAULT_SECTIONS.forEach((sec) => map.set(sec.key, { ...sec }));
  (existing || []).forEach((sec) => {
    if (sec?.key) map.set(sec.key, { ...(map.get(sec.key) || {}), ...sec });
  });
  return Array.from(map.values()).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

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
      const incoming = data.data.settings || {};
      setSettings({
        ...DEFAULT_SETTINGS,
        ...incoming,
        sections: mergeSections(incoming.sections),
      });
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
