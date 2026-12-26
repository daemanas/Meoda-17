import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gamepad2, Search } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Card, EmptyState, Input, PageHeader, Pagination, Select, Skeleton } from '../components/ui';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/ui/Motion';
import GameCard from '../components/layout/GameCard';

const SORTS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'popular', label: 'Most Played' },
  { value: 'newest', label: 'Newest Drops' },
  { value: 'name', label: 'Name A–Z' },
];

export default function GamesPage() {
  const { categories } = useSite();
  const { user, refresh: refreshUser } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');

  const category = params.get('category') || '';
  const sort = params.get('sort') || 'featured';
  const page = Number(params.get('page') || 1);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (search.trim()) next.set('search', search.trim());
      else next.delete('search');
      next.delete('page');
      if (next.toString() !== params.toString()) setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/games', {
        params: {
          page,
          limit: 12,
          ...(params.get('search') ? { search: params.get('search') } : {}),
          ...(category ? { category } : {}),
          ...(sort && sort !== 'featured' ? { sort } : {}),
        },
      })
      .then(({ data }) => {
        if (!active) return;
        setItems(data.data || []);
        setMeta(data.meta || null);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setMeta(null);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, category, sort, params.get('search')]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const favoriteIds = useMemo(
    () => new Set((user?.favoriteGames || []).map((id) => String(id?._id || id))),
    [user?.favoriteGames]
  );

  const toggleFavorite = async (game) => {
    if (!user) return;
    try {
      const res = await api.post(`/users/favorites/${game._id}`);
      await refreshUser();
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorites.'));
    }
  };

  return (
    <PageTransition className="container-page py-10">
      <PageHeader
        eyebrow="MEODA-17 Catalog"
        title="Explore Games"
        description="Every title is free to play with instant browser launch and server-validated leaderboards."
      />

      <Card className="mb-7 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => updateParam('category', '')}
              className={clsx(
                'whitespace-nowrap rounded-lg px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition',
                !category
                  ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow-glow'
                  : 'border border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/40'
              )}
            >
              All Titles
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id || cat.slug}
                type="button"
                onClick={() => updateParam('category', cat.slug)}
                className={clsx(
                  'whitespace-nowrap rounded-lg px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition',
                  category === cat.slug
                    ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow-glow'
                    : 'border border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/40'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:w-64">
              <Input
                icon={Search}
                placeholder="Search games…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search games"
              />
            </div>
            <div className="w-full sm:w-44">
              <Select value={sort} onChange={(event) => updateParam('sort', event.target.value)} aria-label="Sort games">
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      ) : items.length ? (
        <>
          <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((game) => (
              <StaggerItem key={game._id || game.slug}>
                <GameCard
                  game={game}
                  isFavorited={favoriteIds.has(String(game._id))}
                  onToggleFavorite={user ? toggleFavorite : undefined}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
          <Pagination meta={meta} onChange={(nextPage) => updateParam('page', String(nextPage))} className="mt-10" />
        </>
      ) : (
        <EmptyState
          icon={Gamepad2}
          title="No games match your filters"
          description="Try a different category or clear the search to see the full library."
        />
      )}
    </PageTransition>
  );
}
