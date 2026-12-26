import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Gamepad2, Medal, Trophy } from 'lucide-react';
import clsx from 'clsx';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { formatDate, formatNumber } from '../lib/format';
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, Select, Skeleton } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('global');
  const [period, setPeriod] = useState('all');
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/games', { params: { limit: 60 } })
      .then(({ data }) => setGames(data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const endpoint = selectedSlug === 'global' ? '/games/leaderboard' : `/games/${selectedSlug}/leaderboard`;
    api
      .get(endpoint, { params: { period, limit: 30 } })
      .then(({ data }) => {
        if (active) setBoard(data.data?.leaderboard || []);
      })
      .catch(() => {
        if (active) setBoard([]);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [selectedSlug, period]);

  const topThree = board.slice(0, 3);

  return (
    <PageTransition className="container-page py-10">
      <PageHeader
        eyebrow="Competitive Rankings"
        title="Arena Leaderboard"
        description="Real-time player rankings validated by the MEODA-17 score engine."
        actions={
          <Link to="/games">
            <Button size="sm">
              <Gamepad2 size={15} /> Play To Rank
            </Button>
          </Link>
        }
      />

      <Card className="mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-72">
          <Select
            aria-label="Filter by game"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
          >
            <option value="global">Global Combined Rankings</option>
            {games.map((g) => (
              <option key={g._id || g.slug} value={g.slug}>
                {g.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-ink-950">
          {[
            { value: 'all', label: 'All Time' },
            { value: 'week', label: 'This Week' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPeriod(opt.value)}
              className={clsx(
                'rounded-md px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition',
                period === opt.value
                  ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Card>

      {!loading && topThree.length > 0 && (
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {topThree.map((entry, idx) => {
            const rank = idx + 1;
            return (
              <Card
                key={entry.userId || idx}
                className={clsx(
                  'relative overflow-hidden p-5',
                  rank === 1 && 'border-amber-400/40 bg-gradient-to-b from-amber-500/10 to-ink-950/90'
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-hud text-xs font-bold',
                      rank === 1
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-400'
                        : rank === 2
                          ? 'border-slate-300/40 bg-slate-300/15 text-slate-300'
                          : 'border-orange-400/40 bg-orange-400/15 text-orange-400'
                    )}
                  >
                    {rank === 1 ? <Crown size={14} /> : <Medal size={14} />} Rank #{rank}
                  </span>
                  <span className="font-hud text-xl font-bold text-slate-900 dark:text-neon-cyan">
                    {formatNumber(entry.score)}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Avatar user={entry} size={46} ring={rank === 1} />
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold text-slate-900 dark:text-white">
                      {entry.username}
                    </p>
                    <p className="text-xs text-slate-400">
                      {entry.gamesRanked ? `${entry.gamesRanked} games ranked · ` : ''}
                      {formatDate(entry.achievedAt, false)}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : board.length ? (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Date</th>
                  <th className="text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {board.map((entry, idx) => {
                  const rank = idx + 1;
                  const isMe = user && String(entry.userId) === String(user.id || user._id);
                  return (
                    <tr key={entry.userId || idx} className={isMe ? 'bg-brand-500/10' : undefined}>
                      <td>
                        <span className="font-hud text-xs font-bold text-slate-700 dark:text-slate-200">
                          #{rank}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar user={entry} size={34} />
                          <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {entry.username}
                          </span>
                          {isMe && <Badge tone="cyan">You</Badge>}
                        </div>
                      </td>
                      <td className="text-xs text-slate-400">{formatDate(entry.achievedAt, false)}</td>
                      <td className="text-right font-hud text-base font-bold text-brand-600 dark:text-neon-cyan">
                        {formatNumber(entry.score)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Trophy}
            title="No scores recorded yet"
            description="Launch any game and finish a run to appear on the leaderboard."
            action={
              <Link to="/games">
                <Button size="sm">Browse Games</Button>
              </Link>
            }
          />
        )}
      </Card>
    </PageTransition>
  );
}

