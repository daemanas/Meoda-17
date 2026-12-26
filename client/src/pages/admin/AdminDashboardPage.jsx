import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Gamepad2,
  Mail,
  Radio,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';
import api from '../../lib/api';
import { formatNumber, timeAgo } from '../../lib/format';
import { Avatar, Badge, Card, EmptyState, PageHeader, Skeleton, StatCard } from '../../components/ui';

const TOOLTIP_STYLE = {
  background: '#090b14',
  border: '1px solid rgba(34,211,238,0.25)',
  borderRadius: 10,
  fontSize: 12,
  color: '#f8fafc',
};

function ChartCard({ title, subtitle, children }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="font-display text-base font-bold uppercase text-slate-900 dark:text-white">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/dashboard')
      .then(({ data: res }) => active && setData(res.data))
      .catch((err) => active && setError(err.response?.data?.message || 'Could not load dashboard.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error) {
    return <EmptyState icon={Activity} title="Dashboard unavailable" description={error} />;
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Telemetry"
        title="Platform Overview"
        description="Real-time metrics, user growth, match volume, and audit activity from MongoDB."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={formatNumber(stats.totalUsers)}
          hint={`${formatNumber(stats.newUsersToday)} joined today`}
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Online Now"
          value={formatNumber(stats.onlineUsers)}
          hint={`${formatNumber(stats.activeUsers)} active accounts`}
          icon={Radio}
          tone="green"
        />
        <StatCard
          label="Published Games"
          value={formatNumber(stats.publishedGames)}
          hint={`${formatNumber(stats.unpublishedGames)} drafts · ${formatNumber(stats.featuredGames)} featured`}
          icon={Gamepad2}
          tone="cyan"
        />
        <StatCard
          label="Game Sessions"
          value={formatNumber(stats.sessionsTotal)}
          hint={`${formatNumber(stats.sessionsToday)} started today`}
          icon={Zap}
          tone="pink"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Sessions</p>
          <p className="mt-1 font-hud text-2xl font-bold text-slate-900 dark:text-neon-cyan">
            {formatNumber(stats.activeSessions)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-slate-400">Validated Scores</p>
          <p className="mt-1 font-hud text-2xl font-bold text-slate-900 dark:text-white">
            {formatNumber(stats.scoresTotal)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-slate-400">Unread Inbox</p>
          <p className="mt-1 font-hud text-2xl font-bold text-slate-900 dark:text-amber-400">
            {formatNumber(stats.newMessages)}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Player Registrations" subtitle="Last 14 days">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.users || []} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} interval={2} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="count" stroke="#9b6bff" strokeWidth={2.5} fill="url(#usersFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Game Sessions" subtitle="Last 14 days">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.sessions || []} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="sessionsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} interval={2} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="count" stroke="#22d3ee" strokeWidth={2.5} fill="url(#sessionsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Catalog By Category" subtitle="Published + draft">
          <div className="h-56">
            {charts.categories?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.categories}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {charts.categories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color || '#7c3aed'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={Gamepad2} title="No games yet" description="Create a game to see the breakdown." />
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold uppercase text-slate-900 dark:text-white">Newest Players</h2>
            <Link to="/admin/users" className="font-hud text-[10px] uppercase tracking-wider text-brand-500 hover:underline dark:text-neon-cyan">
              View All →
            </Link>
          </div>
          {data?.recentUsers?.length ? (
            <ul className="space-y-2">
              {data.recentUsers.map((user) => (
                <li key={user._id} className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                  <Avatar user={user} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">{user.username}</p>
                    <p className="truncate text-xs text-slate-400">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <Badge tone={user.status === 'active' ? 'success' : user.status === 'banned' ? 'danger' : 'warning'}>
                      {user.status}
                    </Badge>
                    <p className="mt-1 text-[10px] text-slate-400">{timeAgo(user.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Users} title="No users yet" />
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold uppercase text-slate-900 dark:text-white">Admin Audit Trail</h2>
            <Link to="/admin/logs" className="font-hud text-[10px] uppercase tracking-wider text-brand-500 hover:underline dark:text-neon-cyan">
              View Logs →
            </Link>
          </div>
          {data?.recentActivity?.length ? (
            <ul className="space-y-2">
              {data.recentActivity.map((log) => (
                <li key={log._id} className="flex items-start gap-3 rounded-xl px-2.5 py-2 hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                  <span className="mt-0.5 rounded-lg bg-brand-500/15 p-1.5 text-brand-400">
                    <Activity size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-semibold">{log.adminName || 'Admin'}</span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">{log.action}</span>
                    </p>
                    <p className="text-[10px] text-slate-400">{timeAgo(log.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Activity} title="No activity yet" />
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold uppercase text-slate-900 dark:text-white">
            <Trophy size={16} className="text-amber-400" /> Top Games By Plays
          </h2>
          {data?.topGames?.length ? (
            <ul className="space-y-3">
              {data.topGames.map((game, index) => (
                <li key={game._id} className="flex items-center gap-3">
                  <span className={clsx('w-6 text-center font-hud text-xs font-bold', index === 0 ? 'text-amber-400' : 'text-slate-400')}>
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">{game.name}</p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan"
                        style={{
                          width: `${Math.max(4, Math.round(((game.stats?.plays || 0) / Math.max(1, data.topGames[0]?.stats?.plays || 1)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="font-hud text-xs font-bold text-slate-500 dark:text-neon-cyan">
                    {formatNumber(game.stats?.plays || 0)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Gamepad2} title="No plays yet" />
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-display text-base font-bold uppercase text-slate-900 dark:text-white">
            Latest Verified Runs
          </h2>
          {data?.recentSessions?.length ? (
            <ul className="space-y-2.5">
              {data.recentSessions.map((session) => (
                <li key={session._id} className="flex items-center gap-3">
                  <Avatar user={session.user} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                      {session.user?.username || 'Player'}
                    </p>
                    <p className="truncate text-xs text-slate-400">{session.game?.name || 'Game'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-hud text-sm font-bold text-slate-900 dark:text-neon-cyan">
                      {formatNumber(session.finalScore || 0)}
                    </p>
                    <p className="text-[10px] text-slate-400">{timeAgo(session.finishedAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Mail} title="No finished sessions yet" />
          )}
        </Card>
      </div>
    </div>
  );
}
