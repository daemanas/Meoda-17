import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Crown, Gamepad2, Play, Trophy, Users } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useSite } from '../contexts/SiteContext';
import { formatDate, formatNumber } from '../lib/format';
import { Avatar, Badge, Button, Card, EmptyState, Skeleton } from '../components/ui';
import GameCard from '../components/layout/GameCard';

const GRADIENTS = [
  'from-brand-600 via-brand-500 to-neon-pink',
  'from-cyan-500 via-brand-500 to-brand-700',
  'from-emerald-500 via-cyan-500 to-brand-600',
  'from-pink-500 via-rose-500 to-amber-500',
];

export default function GameDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refresh } = useSite();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('all');
  const [board, setBoard] = useState([]);
  const [boardLoading, setBoardLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/games/${slug}`)
      .then(({ data: res }) => {
        if (!active) return;
        setData(res.data);
        setBoard(res.data.leaderboard || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'This game could not be loaded.'));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!data) return undefined;
    let active = true;
    setBoardLoading(true);
    api
      .get(`/games/${slug}/leaderboard`, { params: { period, limit: 10 } })
      .then(({ data: res }) => {
        if (active) setBoard(res.data.leaderboard || []);
      })
      .catch(() => {})
      .finally(() => active && setBoardLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, slug]);

  useEffect(() => {
    if (data?.game?.name) document.title = `${data.game.name} — MEODA-17`;
  }, [data?.game?.name]);

  const play = () => {
    if (!user) {
      navigate('/login', { state: { from: `/play/${slug}` } });
      return;
    }
    refresh();
    navigate(`/play/${slug}`);
  };

  if (loading) {
    return (
      <div className="container-page space-y-6 py-10">
        <Skeleton className="h-72 w-full" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error || !data?.game) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Gamepad2}
          title="Game unavailable"
          description={error || 'This game may have been unpublished or removed.'}
          action={
            <Link to="/games">
              <Button>Back to games</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { game, related = [], personalBest } = data;
  const players = game.supportedPlayers || {};
  const gradient = GRADIENTS[(game.slug || '').length % GRADIENTS.length];

  return (
    <div className="container-page py-8">
      <button type="button" onClick={() => navigate(-1)} className="link-quiet mb-5 inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="card overflow-hidden">
          <div className="relative aspect-[16/9]">
            {game.thumbnail?.url ? (
              <img src={game.thumbnail.url} alt={game.name} className="h-full w-full object-cover" />
            ) : (
              <div className={clsx('flex h-full w-full items-center justify-center bg-gradient-to-br', gradient)}>
                <Gamepad2 size={64} className="text-white/80" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {game.category?.name && <Badge tone="brand">{game.category.name}</Badge>}
                  {game.featured && <Badge tone="warning">Featured</Badge>}
                  <Badge tone="success">{game.entryNote || 'Free to play'}</Badge>
                </div>
                <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">{game.name}</h1>
              </div>
              <Button size="lg" onClick={play}>
                <Play size={18} /> Play now
              </Button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6 dark:border-white/5 sm:grid-cols-4">
              {[
                { label: 'Players', value: players.max > 1 ? `${players.min}-${players.max}` : '1', icon: Users },
                { label: 'Plays', value: formatNumber(game.stats?.plays || 0), icon: Gamepad2 },
                { label: 'Max score', value: formatNumber(game.maxScore || 0), icon: Crown },
                { label: 'Your best', value: personalBest != null ? formatNumber(personalBest) : '—', icon: Trophy },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <stat.icon size={13} /> {stat.label}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">About this game</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {game.description || game.shortDescription || 'A free-to-play HTML5 game on MEODA-17.'}
            </p>

            {game.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {game.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} /> Added {formatDate(game.createdAt, false)}
              </span>
              {game.developer && <span>Developer: {game.developer}</span>}
              {game.version && <span>Version {game.version}</span>}
              <span>Orientation: {game.orientation}</span>
            </div>
          </div>
        </div>

        <Card className="h-fit p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
              <Trophy size={18} className="text-amber-500" /> Leaderboard
            </h2>
            <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-white/5">
              {[
                { value: 'all', label: 'All time' },
                { value: 'week', label: 'This week' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriod(option.value)}
                  className={clsx(
                    'rounded-md px-2.5 py-1 text-[11px] font-semibold transition',
                    period === option.value
                      ? 'bg-white text-slate-900 shadow dark:bg-ink-700 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {boardLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : board.length ? (
            <ul className="space-y-1">
              {board.map((entry, index) => (
                <li
                  key={entry.userId || index}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl px-2.5 py-2',
                    String(entry.userId) === String(user?.id) && 'bg-brand-500/10'
                  )}
                >
                  <span
                    className={clsx(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                      index === 0
                        ? 'bg-amber-400/20 text-amber-500'
                        : index === 1
                          ? 'bg-slate-300/30 text-slate-500'
                          : index === 2
                            ? 'bg-orange-400/20 text-orange-500'
                            : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
                    )}
                  >
                    {index + 1}
                  </span>
                  <Avatar user={entry} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{entry.username}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(entry.achievedAt, false)}</p>
                  </div>
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {formatNumber(entry.score)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              No scores yet. Be the first to set a record!
            </p>
          )}
        </Card>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-bold text-slate-900 dark:text-white">More like this</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <GameCard key={item._id || item.slug} game={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
