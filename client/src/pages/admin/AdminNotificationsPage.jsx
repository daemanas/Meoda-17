import { useCallback, useEffect, useState } from 'react';
import { Bell, Search, Send, User, Users } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { timeAgo } from '../../lib/format';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Textarea,
  Toggle,
} from '../../components/ui';

const TYPE_TONES = {
  system: 'neutral',
  game: 'brand',
  friend: 'info',
  achievement: 'warning',
  announcement: 'success',
  account: 'info',
};

const EMPTY_FORM = {
  title: '',
  message: '',
  link: '',
  type: 'announcement',
  audience: 'all',
  userId: '',
  userLabel: '',
  sendEmail: false,
};

export default function AdminNotificationsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/notifications', { params: { page, limit: 20 } });
      setItems(data.data || []);
      setMeta(data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load notifications.'));
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!composing || form.audience !== 'user' || userQuery.trim().length < 2) {
      setUserResults([]);
      return undefined;
    }
    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get('/admin/users', { params: { search: userQuery.trim(), limit: 6 } });
        setUserResults(data.data || []);
      } catch {
        setUserResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timeout);
  }, [userQuery, composing, form.audience]);

  const openCompose = () => {
    setForm({ ...EMPTY_FORM });
    setUserQuery('');
    setUserResults([]);
    setError('');
    setComposing(true);
  };

  const send = async (event) => {
    event.preventDefault();
    setError('');
    if (form.audience === 'user' && !form.userId) {
      setError('Pick a recipient first.');
      return;
    }
    setSending(true);
    try {
      const { data } = await api.post('/admin/notifications', {
        title: form.title,
        message: form.message,
        link: form.link || null,
        type: form.type,
        audience: form.audience,
        ...(form.audience === 'user' ? { userId: form.userId } : {}),
        sendEmail: form.sendEmail,
      });
      toast.success(data.message || 'Notification sent.');
      setComposing(false);
      setPage(1);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send notification.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Send announcements to every player or target a single account.
          </p>
        </div>
        <Button onClick={openCompose}>
          <Send size={16} /> Compose
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : items.length ? (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {items.map((notification) => (
              <div key={notification._id} className="flex gap-3 p-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                  <Bell size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{notification.title}</p>
                    <Badge tone={TYPE_TONES[notification.type] || 'neutral'}>{notification.type}</Badge>
                    {notification.user ? (
                      <span className="text-[11px] text-slate-400">to {notification.user.username}</span>
                    ) : (
                      <span className="text-[11px] text-slate-400">broadcast</span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{notification.message}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(notification.createdAt)}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications sent"
            description="Compose your first announcement to reach your players."
            action={<Button onClick={openCompose}>Compose notification</Button>}
          />
        )}
        {meta && (
          <div className="border-t border-slate-100 p-4 dark:border-white/5">
            <Pagination meta={meta} onChange={setPage} />
          </div>
        )}
      </Card>

      <Modal
        open={composing}
        onClose={() => setComposing(false)}
        title="Compose notification"
        description="Delivered instantly to online players via realtime."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setComposing(false)} disabled={sending}>
              Cancel
            </Button>
            <Button form="notification-form" type="submit" loading={sending}>
              <Send size={15} /> Send
            </Button>
          </>
        }
      >
        <form id="notification-form" onSubmit={send} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'all', label: 'All players', icon: Users },
              { value: 'user', label: 'Single player', icon: User },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm({ ...form, audience: option.value, userId: '', userLabel: '' })}
                className={clsx(
                  'flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition',
                  form.audience === option.value
                    ? 'border-brand-400 bg-brand-500/10 text-brand-600 dark:text-brand-300'
                    : 'border-slate-200 text-slate-600 hover:border-brand-300 dark:border-white/10 dark:text-slate-300'
                )}
              >
                <option.icon size={16} /> {option.label}
              </button>
            ))}
          </div>

          {form.audience === 'user' && (
            <div>
              {form.userId ? (
                <div className="flex items-center justify-between rounded-xl border border-brand-400/40 bg-brand-500/5 px-4 py-3">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{form.userLabel}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setForm({ ...form, userId: '', userLabel: '' })}
                  >
                    Change
                  </Button>
                </div>
              ) : (
                <div>
                  <Input
                    label="Find a player"
                    icon={Search}
                    placeholder="Search by username or email…"
                    value={userQuery}
                    onChange={(event) => setUserQuery(event.target.value)}
                  />
                  <div className="mt-2 space-y-1">
                    {searching && <p className="text-xs text-slate-400">Searching…</p>}
                    {!searching && userQuery.trim().length >= 2 && !userResults.length && (
                      <p className="text-xs text-slate-400">No players found.</p>
                    )}
                    {userResults.map((user) => (
                      <button
                        key={user._id}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, userId: user._id, userLabel: `${user.username} · ${user.email}` })
                        }
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <span className="font-medium text-slate-700 dark:text-slate-200">{user.username}</span>
                        <span className="text-xs text-slate-400">{user.email}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <Input
            label="Title"
            value={form.title}
            required
            minLength={2}
            maxLength={120}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <Textarea
            label="Message"
            rows={4}
            required
            minLength={2}
            maxLength={1000}
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="announcement">Announcement</option>
              <option value="system">System</option>
              <option value="game">Game</option>
              <option value="achievement">Achievement</option>
              <option value="friend">Friend</option>
              <option value="account">Account</option>
            </Select>
            <Input
              label="Link (optional)"
              placeholder="/games"
              value={form.link}
              onChange={(event) => setForm({ ...form, link: event.target.value })}
            />
          </div>
          <Toggle
            checked={form.sendEmail}
            onChange={(value) => setForm({ ...form, sendEmail: value })}
            label="Also send by email"
            description="Sent only to players who enabled email notifications. Requires SMTP."
          />
        </form>
      </Modal>
    </div>
  );
}
