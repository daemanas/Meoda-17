import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Crown, Gamepad2, Heart, Medal, Play, Trophy, Users } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useSite } from '../contexts/SiteContext';
import { useToast } from '../contexts/ToastContext';
import { formatDate, formatNumber } from '../lib/format';
import { Avatar, Badge, Button, Card, EmptyState, SectionHeading, Skeleton } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';
import GameCard from '../components/layout/GameCard';
import GameArtwork from '../components/layout/GameArtwork';

export default function GameDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, refresh: refreshUser } = useAuth();
  const { refresh } = useSite();
  const toast = useToast();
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

  const isFavorited = useMemo(
    () => Boolean(data?.game?._id && (user?.favoriteGames || []).some((id) => String(id?._id || id) === String(data.game._id))),
    [user?.favoriteGames, data?.game?._id]
  );

  const toggleFavorite = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/games/${slug}` } });
      return;
    }
    try {
      const res = await api.post(`/users/favorites/${data.game._id}`);
      await refreshUser();
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorites.'));
    }
  };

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
        <Skeleton className="h-80 w-full" />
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

  return (
    <PageTransition className="container-page py-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="link-quiet mb-5 inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <Card className="overflow-hidden">
          <div className="relative aspect-[16/9] bg-ink-950">
            <GameArtwork game={game} iconSize={62} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {game.category?.name && <Badge tone="brand">{game.category.name}</Badge>}
                  {game.featured && <Badge tone="cyan">Featured</Badge>}
                  <Badge tone="success">{game.entryNote || 'Free to play'}</Badge>
                </div>
                <h1 className="mt-2 font-display text-3xl font-bold uppercase text-white sm:text-4xl">
                  {game.name}
                </h1>
              </div>

              <div className="flex items-center gap-2.5">
                <Button variant="outline" size="lg" onClick={toggleFavorite} className="border-white/20 text-white">
                  <Heart size={17} className={isFavorited ? 'fill-rose-500 text-rose-500' : ''} />
                </Button>
                <Button variant="cyan" size="lg" onClick={play}>
                  <Play size={18} className="fill-current" /> Launch Game
                </Button>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6 dark:border-white/[0.07] sm:grid-cols-4">
              {[
                { label: 'Players', value: players.max > 1 ? `${players.min}-${players.max}` : '1P', icon: Users },
                { label: 'Total Plays', value: formatNumber(game.stats?.plays || 0), icon: Gamepad2 },
                { label: 'Max Score', value: formatNumber(game.maxScore || 0), icon: Crown },
                { label: 'Your Best', value: personalBest != null ? formatNumber(personalBest) : '—', icon: Trophy },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-white/[0.06] dark:bg-ink-950/60">
                  <p className="flex items-center gap-1.5 font-hud text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <stat.icon size={12} className="text-neon-cyan" /> {stat.label}
                  </p>
                  <p className="mt-1 font-hud text-lg font-bold text-slate-900 dark:text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-6 font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
              Mission Briefing
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {game.description || game.shortDescription || 'A free-to-play HTML5 game on MEODA-17.'}
            </p>

            {game.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {game.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} className="text-brand-400" /> Deployed {formatDate(game.createdAt, false)}
              </span>
              {game.developer && <span>Studio: {game.developer}</span>}
              {game.version && <span>Build v{game.version}</span>}
              <span className="capitalize">Display: {game.orientation}</span>
            </div>
          </div>
        </Card>

        <Card className="h-fit p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Trophy size={18} className="text-amber-400" /> Top Players
            </h2>
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-ink-950">
              {[
                { value: 'all', label: 'All Time' },
                { value: 'week', label: 'Week' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriod(option.value)}
                  className={clsx(
                    'rounded-md px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wider transition',
                    period === option.value
                      ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow'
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
            <ul className="space-y-1.5">
              {board.map((entry, index) => (
                <li
                  key={entry.userId || index}
                  className={clsx(
                    'flex items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 transition',
                    String(entry.userId) === String(user?.id)
                      ? 'border-neon-cyan/30 bg-brand-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  )}
                >
                  <span
                    className={clsx(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-hud text-[11px] font-bold',
                      index === 0
                        ? 'bg-amber-400/20 text-amber-400'
                        : index === 1
                          ? 'bg-slate-300/25 text-slate-300'
                          : index === 2
                            ? 'bg-orange-400/20 text-orange-400'
                            : 'bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-400'
                    )}
                  >
                    {index === 0 ? <Crown size={13} /> : index <= 2 ? <Medal size={13} /> : index + 1}
                  </span>
                  <Avatar user={entry} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                      {entry.username}
                    </p>
                    <p className="text-[10px] text-slate-400">{formatDate(entry.achievedAt, false)}</p>
                  </div>
                  <span className="font-hud text-sm font-bold text-brand-600 dark:text-neon-cyan">
                    {formatNumber(entry.score)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              No scores yet. Be the first to set a record!
            </p>
          )}
        </Card>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeading eyebrow="Similar Arena Titles" title="More Like This" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <GameCard key={item._id || item.slug} game={item} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}
