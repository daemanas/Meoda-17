import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gamepad2, Search } from 'lucide-react';
import clsx from 'clsx';
import api from '../lib/api';
import { useSite } from '../contexts/SiteContext';
import { EmptyState, Input, Pagination, Select, Skeleton } from '../components/ui';
import GameCard from '../components/layout/GameCard';

const SORTS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'popular', label: 'Most played' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name A–Z' },
];

export default function GamesPage() {
  const { categories } = useSite();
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

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">Game library</p>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">All games</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Every title is free to play. Pick a game, set a high score and climb the leaderboard.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={clsx(
              'whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition',
              !category
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'border border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300'
            )}
          >
            All games
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id || cat.slug}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={clsx(
                'whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition',
                category === cat.slug
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                  : 'border border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300'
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

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : items.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((game) => (
              <GameCard key={game._id || game.slug} game={game} />
            ))}
          </div>
          <Pagination meta={meta} onChange={(nextPage) => updateParam('page', String(nextPage))} className="mt-10" />
        </>
      ) : (
        <EmptyState
          icon={Gamepad2}
          title="No games match your filters"
          description="Try a different category or clear the search to see the full library."
        />
      )}
    </div>
  );
}
