import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  Crown,
  Gamepad2,
  Heart,
  Play,
  Settings,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { formatDate, formatNumber, timeAgo } from '../lib/format';
import { Avatar, Badge, Button, Card, EmptyState, Skeleton, StatCard } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';
import GameArtwork from '../components/layout/GameArtwork';

const EMPTY_STATS = { totalGames: 0, gamesWon: 0 };

export default function DashboardPage() {
  const { user } = useAuth();
  const { unread } = useSocket();
  const [data, setData] = useState(null);
  const [friends, setFriends] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, friendsRes, notifRes] = await Promise.all([
        api.get('/users/me/stats'),
        api.get('/friends').catch(() => ({ data: { data: { friends: [] } } })),
        api.get('/notifications', { params: { limit: 4 } }).catch(() => ({ data: { data: [] } })),
      ]);
      setData(statsRes.data.data);
      setFriends(friendsRes.data.data?.friends || []);
      setNotifications(notifRes.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your dashboard could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = data?.stats || EMPTY_STATS;
  const winRate = stats.totalGames > 0 ? Math.round((stats.gamesWon / stats.totalGames) * 100) : 0;
  const favorites = data?.favoriteGames || [];

  return (
    <PageTransition className="container-page py-10">
      {/* PLAYER COMMAND HERO */}
      <Card className="mb-8 overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Avatar user={user} size={68} ring online />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="hud-tag">Player Command Center</span>
                {data?.leaderboardPosition && (
                  <Badge tone="cyan">
                    <Crown size={11} /> Global Rank #{data.leaderboardPosition}
                  </Badge>
                )}
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold uppercase text-slate-900 dark:text-white">
                Welcome back, {user?.username}
              </h1>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Track recent runs, favorite titles, live squad status, and leaderboard standing.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/games">
              <Button variant="cyan">
                <Gamepad2 size={16} /> Explore Games
              </Button>
            </Link>
            <Link to="/custom-room">
              <Button variant="outline">
                <Swords size={16} /> Custom Room
              </Button>
            </Link>
            <Link to="/settings">
              <Button variant="ghost">
                <Settings size={16} /> Settings
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {error && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 border-rose-500/30 p-4">
          <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
            {error}
          </p>
          <Button size="sm" variant="outline" onClick={load}>
            Try again
          </Button>
        </Card>
      )}

      {/* TELEMETRY STATS */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Matches Played"
          value={loading ? '—' : formatNumber(stats.totalGames)}
          icon={Gamepad2}
          tone="brand"
        />
        <StatCard
          label="Total Combined Score"
          value={loading ? '—' : formatNumber(data?.totalScore || 0)}
          icon={Trophy}
          tone="cyan"
        />
        <StatCard
          label="Leaderboard Rank"
          value={loading ? '—' : data?.leaderboardPosition ? `#${data.leaderboardPosition}` : 'Unranked'}
          hint={`${winRate}% win rate · ${formatNumber(stats.gamesWon)} wins`}
          icon={Crown}
          tone="amber"
        />
        <StatCard
          label="Squad Friends"
          value={loading ? '—' : formatNumber(friends.length)}
          hint={`${friends.filter((f) => f.online).length} online now`}
          icon={Users}
          tone="green"
        />
      </div>

      {/* FAVORITE GAMES */}
      <Card className="mb-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
            <Heart size={18} className="text-rose-500" /> Favorite Games
          </h2>
          <Link to="/games" className="link-quiet font-hud text-[11px] uppercase tracking-wider">
            Browse Catalog →
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
        ) : favorites.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favorites.map((game) => (
              <Link
                key={game._id || game.slug}
                to={`/play/${game.slug}`}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-ink-950 transition hover:border-neon-cyan/50 dark:border-white/10"
              >
                <div className="aspect-[16/9]">
                  <GameArtwork game={game} iconSize={28} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-white">{game.name}</p>
                    <p className="text-[10px] text-slate-300">{game.category?.name || 'Arcade'}</p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neon-cyan text-ink-950 transition group-hover:scale-110">
                    <Play size={14} className="fill-current" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="No favorite games pinned yet"
            description="Tap the heart icon on any game card or dossier to pin your go-to titles here."
            action={
              <Link to="/games">
                <Button size="sm" variant="outline">
                  Explore Games
                </Button>
              </Link>
            }
          />
        )}
      </Card>

      {/* ACTIVITY, PERSONAL BESTS, FRIENDS & NOTIFICATIONS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Activity size={18} className="text-brand-400" /> Recently Played
            </h2>
            <Link to="/profile" className="link-quiet text-xs font-semibold">
              Full History
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.recentSessions?.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {data.recentSessions.slice(0, 5).map((session) => (
                <li key={session._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <Link
                      to={session.game?.slug ? `/games/${session.game.slug}` : '/games'}
                      className="truncate font-display text-base font-bold text-slate-800 hover:text-brand-500 dark:text-slate-100 dark:hover:text-neon-cyan"
                    >
                      {session.game?.name || 'Game'}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {session.finishedAt ? formatDate(session.finishedAt) : 'Completed'}
                    </p>
                  </div>
                  <span className="shrink-0 font-hud text-sm font-bold text-brand-600 dark:text-neon-cyan">
                    {formatNumber(session.finalScore || 0)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">Your finished matches will appear here.</p>
              <Link to="/games" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-500 dark:text-neon-cyan">
                Play your first game <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Trophy size={18} className="text-amber-400" /> Personal Bests
            </h2>
            <Link to="/leaderboard" className="link-quiet text-xs font-semibold">
              Leaderboards
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.bestScores?.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {data.bestScores.slice(0, 5).map((entry) => (
                <li key={entry._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <Link
                    to={`/games/${entry.game.slug}`}
                    className="truncate font-display text-base font-bold text-slate-800 hover:text-brand-500 dark:text-slate-100 dark:hover:text-neon-cyan"
                  >
                    {entry.game.name}
                  </Link>
                  <span className="shrink-0 font-hud text-sm font-bold text-brand-600 dark:text-neon-cyan">
                    {formatNumber(entry.best)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">Your best scores will show up after your first run.</p>
              <Link to="/games" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-500 dark:text-neon-cyan">
                Explore games <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Users size={18} className="text-emerald-400" /> Friends & Online Status
            </h2>
            <Link to="/friends" className="link-quiet text-xs font-semibold">
              Manage Squad
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : friends.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {friends.slice(0, 5).map((friend) => (
                <li key={friend._id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar user={friend} size={34} online={Boolean(friend.online)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-white">
                      {friend.username}
                    </p>
                    <p className="text-xs text-slate-400">
                      {friend.online ? 'Online in arena' : 'Offline'} · {formatNumber(friend.stats?.totalGames || 0)} matches
                    </p>
                  </div>
                  <Badge tone={friend.online ? 'success' : 'neutral'}>
                    {friend.online ? 'Online' : 'Offline'}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">No friends added yet.</p>
              <Link to="/friends" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-500 dark:text-neon-cyan">
                Find Players <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Bell size={18} className="text-neon-cyan" /> Notifications {unread > 0 ? `(${unread})` : ''}
            </h2>
            <Link to="/notifications" className="link-quiet text-xs font-semibold">
              View All
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : notifications.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {notifications.map((n) => (
                <li key={n._id} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-white">{n.title}</p>
                    <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">You&apos;re all caught up.</p>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
