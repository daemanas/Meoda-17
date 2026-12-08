import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Gamepad2, Trophy } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { formatNumber } from '../lib/format';
import { Button, Card, Skeleton } from '../components/ui';

const EMPTY_STATS = { totalGames: 0, gamesWon: 0 };

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users/me/stats');
      setData(response.data.data);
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

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-500">Player dashboard</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.username}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Your games, recent runs and personal bests in one place.
          </p>
        </div>
        <Link to="/games">
          <Button>
            Browse games <ArrowRight size={16} />
          </Button>
        </Link>
      </div>

      {error && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 border-rose-500/30 p-4">
          <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          <Button size="sm" variant="outline" onClick={load}>Try again</Button>
        </Card>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        {[
          { label: 'Games played', value: stats.totalGames, icon: Gamepad2 },
          { label: 'Games won', value: stats.gamesWon, icon: Trophy },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
              <Icon size={22} />
            </span>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
              {loading ? <Skeleton className="mt-2 h-7 w-16" /> : (
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {formatNumber(value)}
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/5">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Activity size={18} className="text-brand-500" /> Recent games
            </h2>
            <Link to="/profile" className="link-quiet text-xs">Full profile</Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div>
          ) : data?.recentSessions?.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {data.recentSessions.slice(0, 5).map((session) => (
                <li key={session._id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {session.game?.name || 'Game'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {session.finishedAt ? new Date(session.finishedAt).toLocaleDateString() : 'Completed'}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-brand-600 dark:text-brand-300">
                    {formatNumber(session.finalScore || 0)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">Your finished games will appear here.</p>
              <Link to="/games" className="mt-3 inline-block text-sm font-semibold text-brand-600 dark:text-brand-300">
                Play your first game
              </Link>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-white/5">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Trophy size={18} className="text-amber-500" /> Personal bests
            </h2>
            <Link to="/games" className="link-quiet text-xs">Leaderboards</Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div>
          ) : data?.bestScores?.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {data.bestScores.slice(0, 5).map((entry) => (
                <li key={entry._id} className="flex items-center justify-between gap-3 p-4">
                  <Link to={`/games/${entry.game.slug}`} className="truncate text-sm font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-300">
                    {entry.game.name}
                  </Link>
                  <span className="shrink-0 text-sm font-bold text-brand-600 dark:text-brand-300">
                    {formatNumber(entry.best)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">Your best scores will show up after your first run.</p>
              <Link to="/games" className="mt-3 inline-block text-sm font-semibold text-brand-600 dark:text-brand-300">
                Explore games
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
