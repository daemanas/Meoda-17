import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Camera,
  Crown,
  Gamepad2,
  MapPin,
  Pencil,
  ShieldAlert,
  Trophy,
  Trash2,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatDate, formatDuration, formatNumber } from '../lib/format';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  StatCard,
  Textarea,
} from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

const RESULT_TONES = { win: 'success', loss: 'danger', draw: 'warning', none: 'neutral' };

export default function ProfilePage() {
  const { user, refresh, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ username: '', bio: '', location: '', phone: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/users/me/stats')
      .then(({ data }) => active && setStats(data.data))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || '',
        bio: user.bio || '',
        location: user.location || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller.');
      return;
    }
    const body = new FormData();
    body.append('avatar', file);
    setUploading(true);
    try {
      const { data } = await api.post('/users/avatar', body);
      await refresh();
      toast.success(data.message || 'Photo updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setFormError('');
    setBusy(true);
    try {
      const { data } = await api.patch('/users/profile', form);
      await refresh();
      toast.success(data.message || 'Profile updated.');
      setEditOpen(false);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not save your profile.'));
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    setBusy(true);
    try {
      await api.delete('/users/account');
      toast.success('Your account has been deleted.');
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete your account.'));
      setBusy(false);
      setDeleteOpen(false);
    }
  };

  if (!user) return null;

  const totalGames = stats?.stats?.totalGames ?? user.stats?.totalGames ?? 0;
  const gamesWon = stats?.stats?.gamesWon ?? user.stats?.gamesWon ?? 0;
  const winRate = totalGames > 0 ? Math.round((gamesWon / totalGames) * 100) : 0;

  return (
    <PageTransition className="container-page py-10">
      <Card className="overflow-hidden">
        <div className="relative h-32 bg-gradient-to-r from-ink-950 via-[#1a103d] to-ink-900 sm:h-40">
          <div className="absolute inset-0 bg-grid-faint bg-[size:36px_36px] opacity-40" />
          <div className="absolute right-8 top-4 h-36 w-36 rounded-full bg-neon-cyan/20 blur-3xl" />
          <div className="absolute left-12 top-4 h-36 w-36 rounded-full bg-brand-500/25 blur-3xl" />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative">
                <Avatar user={user} size={96} ring online className="rounded-xl border-4 border-white dark:border-ink-900" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 rounded-lg bg-brand-500 p-2 text-white shadow-lg transition hover:bg-brand-400 disabled:opacity-60"
                  aria-label="Change profile photo"
                >
                  <Camera size={14} />
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold uppercase text-slate-900 dark:text-white sm:text-3xl">
                    {user.username}
                  </h1>
                  {user.emailVerified && (
                    <Badge tone="success">
                      <BadgeCheck size={12} /> Verified
                    </Badge>
                  )}
                  <Badge tone={user.status === 'active' ? 'brand' : 'warning'}>{user.status}</Badge>
                  {stats?.leaderboardPosition && (
                    <Badge tone="cyan">
                      <Crown size={11} /> Rank #{stats.leaderboardPosition}
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  {user.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} /> {user.location}
                    </span>
                  )}
                  <span>Joined {formatDate(user.createdAt, false)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Users size={12} /> {user.friends?.length || 0} friends
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil size={15} /> Edit Profile
              </Button>
              <Link to="/settings">
                <Button variant="ghost">Settings</Button>
              </Link>
            </div>
          </div>
          {user.bio && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{user.bio}</p>
          )}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Matches Played" value={formatNumber(totalGames)} icon={Gamepad2} tone="brand" />
        <StatCard label="Matches Won" value={formatNumber(gamesWon)} icon={Trophy} tone="amber" />
        <StatCard label="Win Rate" value={`${winRate}%`} icon={BadgeCheck} tone="green" />
        <StatCard label="Squad Friends" value={formatNumber(user.friends?.length || 0)} icon={Users} tone="cyan" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">Recent Matches</h2>
          <div className="mt-4">
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : stats?.recentSessions?.length ? (
              <ul className="space-y-2">
                {stats.recentSessions.map((session) => (
                  <li
                    key={session._id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/50"
                  >
                    <Avatar user={{ username: session.game?.name }} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                        {session.game?.name || 'Game'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(session.finishedAt || session.updatedAt)}
                        {session.durationSeconds ? ` · ${formatDuration(session.durationSeconds)}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-hud text-sm font-bold text-slate-900 dark:text-neon-cyan">
                        {formatNumber(session.finalScore || 0)}
                      </p>
                      <Badge tone={RESULT_TONES[session.result] || 'neutral'} className="mt-0.5">
                        {session.result || 'played'}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Gamepad2}
                title="No games yet"
                description="Play your first game to start building your history."
                action={
                  <Link to="/games">
                    <Button size="sm">Browse games</Button>
                  </Link>
                }
              />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">Personal Bests</h2>
          <div className="mt-4">
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : stats?.bestScores?.length ? (
              <ul className="space-y-2">
                {stats.bestScores.map((entry) => (
                  <li
                    key={entry._id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/50"
                  >
                    <span className="rounded-lg bg-amber-400/15 p-2 text-amber-400">
                      <Trophy size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                        {entry.game?.name || 'Game'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {entry.plays} recorded run{entry.plays === 1 ? '' : 's'}
                      </p>
                    </div>
                    <Link
                      to={entry.game?.slug ? `/games/${entry.game.slug}` : '/games'}
                      className="font-hud text-sm font-bold text-brand-600 dark:text-neon-cyan"
                    >
                      {formatNumber(entry.best)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Trophy} title="No scores yet" description="Your best runs will appear here." />
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6 border-rose-500/25 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold uppercase text-rose-500">
              <ShieldAlert size={17} /> Danger Zone
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Deleting your account permanently removes your profile, game history and friend connections.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={15} /> Delete Account
          </Button>
        </div>
      </Card>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        description="Updates are visible to other players."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button form="profile-form" type="submit" loading={busy}>
              Save changes
            </Button>
          </>
        }
      >
        <form id="profile-form" onSubmit={saveProfile} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {formError}
            </div>
          )}
          <Input
            label="Username"
            value={form.username}
            minLength={3}
            maxLength={24}
            required
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            hint="Letters, numbers, dot, dash and underscore."
          />
          <Input
            label="Location"
            value={form.location}
            maxLength={100}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            placeholder="City, country"
          />
          <Input
            label="Phone (optional)"
            value={form.phone}
            maxLength={20}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            placeholder="+91 90000 00000"
          />
          <Textarea
            label="Bio"
            value={form.bio}
            maxLength={500}
            rows={4}
            onChange={(event) => setForm({ ...form, bio: event.target.value })}
            hint={`${form.bio.length}/500`}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete your account?"
        description="This action cannot be undone. All sessions, scores, notifications and friendships will be erased."
        confirmLabel="Yes, delete everything"
        loading={busy}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={deleteAccount}
      />
    </PageTransition>
  );
}
