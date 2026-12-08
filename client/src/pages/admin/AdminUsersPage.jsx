import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Search, ShieldCheck, UserCog } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, formatNumber, timeAgo } from '../../lib/format';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Textarea,
  Toggle,
} from '../../components/ui';

const STATUS_TONES = { active: 'success', inactive: 'neutral', suspended: 'warning', banned: 'danger' };

export default function AdminUsersPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [verified, setVerified] = useState('');
  const [page, setPage] = useState(1);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [statusTarget, setStatusTarget] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timeout);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: { page, limit: 20, ...(query ? { search: query } : {}), ...(status ? { status } : {}), ...(verified ? { verified } : {}) },
      });
      setItems(data.data || []);
      setMeta(data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load users.'));
    } finally {
      setLoading(false);
    }
  }, [page, query, status, verified, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetails = async (user) => {
    setDetail({ user, loading: true });
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/admin/users/${user._id}`);
      setDetail({ ...data.data, loading: false });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load user details.'));
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = (user) => {
    setEditError('');
    setEditTarget(user);
    setEditForm({
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || '',
      location: user.location || '',
      status: user.status || 'active',
      emailVerified: Boolean(user.emailVerified),
    });
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setEditError('');
    setSaving(true);
    try {
      const { data } = await api.patch(`/admin/users/${editTarget._id}`, editForm);
      toast.success(data.message || 'User updated.');
      setEditTarget(null);
      setDetail(null);
      await load();
    } catch (err) {
      setEditError(getErrorMessage(err, 'Could not update user.'));
    } finally {
      setSaving(false);
    }
  };

  const applyStatus = async () => {
    if (!statusTarget) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/admin/users/${statusTarget.user._id}/status`, { status: statusTarget.status });
      toast.success(data.message || 'Status updated.');
      setStatusTarget(null);
      setEditTarget(null);
      setDetail(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change status.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage player accounts, statuses and history.</p>
        </div>
        <div className="text-xs text-slate-400">{meta ? `${formatNumber(meta.total)} total users` : ''}</div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input icon={Search} placeholder="Search username, email or phone…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </Select>
          <Select value={verified} onChange={(event) => { setVerified(event.target.value); setPage(1); }} aria-label="Filter by verification">
            <option value="">Any verification</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </Select>
          <Button variant="ghost" onClick={() => { setSearch(''); setStatus(''); setVerified(''); setPage(1); }}>
            Clear filters
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Status</th>
                  <th>Verified</th>
                  <th>Games</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar user={user} size={36} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{user.username}</p>
                          <p className="truncate text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={STATUS_TONES[user.status] || 'neutral'}>{user.status}</Badge>
                    </td>
                    <td>
                      {user.emailVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                          <ShieldCheck size={14} /> Verified
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Unverified</span>
                      )}
                    </td>
                    <td className="text-slate-600 dark:text-slate-300">
                      {formatNumber(user.stats?.totalGames || 0)}
                      <span className="ml-1 text-xs text-slate-400">· {formatNumber(user.stats?.gamesWon || 0)} won</span>
                    </td>
                    <td className="text-xs text-slate-400">{formatDate(user.createdAt, false)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetails(user)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                          aria-label={`View ${user.username}`}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                          aria-label={`Edit ${user.username}`}
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={UserCog} title="No users found" description="Try adjusting the filters." />
        )}
        {meta && <div className="border-t border-slate-100 p-4 dark:border-white/5"><Pagination meta={meta} onChange={setPage} /></div>}
      </Card>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.user?.username || 'User details'}
        description={detail?.user?.email}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => openEdit(detail.user)}>
            <Pencil size={15} /> Edit user
          </Button>
        }
      >
        {detailLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-32" />
          </div>
        ) : detail ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Avatar user={detail.user} size={56} />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{detail.user.username}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Joined {formatDate(detail.user.createdAt)} · Last login {detail.user.lastLoginAt ? timeAgo(detail.user.lastLoginAt) : 'never'}
                </p>
              </div>
              <div className="ml-auto flex gap-2">
                <Badge tone={STATUS_TONES[detail.user.status] || 'neutral'}>{detail.user.status}</Badge>
                <Badge tone="brand">{detail.friendCount} friends</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Games', detail.user.stats?.totalGames || 0],
                ['Wins', detail.user.stats?.gamesWon || 0],
                ['Sessions', detail.sessions?.length || 0],
                ['Scores', detail.scores?.length || 0],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-100 p-3 dark:border-white/5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                  <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">{formatNumber(value)}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Recent sessions</p>
              {detail.sessions?.length ? (
                <ul className="space-y-1.5">
                  {detail.sessions.slice(0, 5).map((session) => (
                    <li key={session._id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-white/5">
                      <span className="text-slate-600 dark:text-slate-300">{session.game?.name || 'Game'}</span>
                      <span className="text-slate-400">
                        {session.status} · {session.finalScore ?? session.currentScore ?? 0} pts · {timeAgo(session.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">No sessions recorded.</p>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Change status</p>
              <div className="flex flex-wrap gap-2">
                {['active', 'inactive', 'suspended', 'banned'].map((value) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={value === 'banned' ? 'danger' : value === 'active' ? 'success' : 'outline'}
                    disabled={detail.user.status === value}
                    onClick={() => setStatusTarget({ user: detail.user, status: value })}
                  >
                    {value}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit ${editTarget?.username || 'user'}`}
        description="Admin changes are logged in the activity trail."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditTarget(null)} disabled={saving}>
              Cancel
            </Button>
            <Button form="admin-user-form" type="submit" loading={saving}>
              Save changes
            </Button>
          </>
        }
      >
        {editForm && (
          <form id="admin-user-form" onSubmit={saveEdit} className="space-y-4">
            {editError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {editError}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Username" value={editForm.username} required minLength={3} maxLength={24} onChange={(event) => setEditForm({ ...editForm, username: event.target.value })} />
              <Input label="Email" type="email" value={editForm.email} required onChange={(event) => setEditForm({ ...editForm, email: event.target.value })} />
            </div>
            <Input label="Location" value={editForm.location} maxLength={100} onChange={(event) => setEditForm({ ...editForm, location: event.target.value })} />
            <Textarea label="Bio" rows={3} value={editForm.bio} maxLength={500} onChange={(event) => setEditForm({ ...editForm, bio: event.target.value })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Account status" value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
                <option value="banned">Banned</option>
              </Select>
              <div className="flex items-end pb-2">
                <Toggle
                  checked={editForm.emailVerified}
                  onChange={(value) => setEditForm({ ...editForm, emailVerified: value })}
                  label="Email verified"
                  description="Manually mark as verified."
                />
              </div>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={`Set status to "${statusTarget?.status}"?`}
        description={
          statusTarget?.status === 'banned'
            ? 'A banned user is immediately logged out and cannot sign back in.'
            : 'The account status changes immediately.'
        }
        confirmLabel="Apply status"
        tone={statusTarget?.status === 'banned' ? 'danger' : 'primary'}
        loading={saving}
        onCancel={() => setStatusTarget(null)}
        onConfirm={applyStatus}
      />
    </div>
  );
}
