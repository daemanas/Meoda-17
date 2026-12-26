import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CheckCheck,
  Gamepad2,
  Gift,
  Megaphone,
  Trash2,
  UserPlus,
} from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { timeAgo } from '../lib/format';
import { Button, Card, EmptyState, PageHeader, Pagination, Skeleton, Toggle } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

const TYPE_META = {
  friend: { icon: UserPlus, tone: 'bg-sky-500/15 text-sky-400' },
  game: { icon: Gamepad2, tone: 'bg-brand-500/15 text-brand-400' },
  achievement: { icon: Gift, tone: 'bg-amber-500/15 text-amber-400' },
  announcement: { icon: Megaphone, tone: 'bg-pink-500/15 text-pink-400' },
  account: { icon: Bell, tone: 'bg-emerald-500/15 text-emerald-400' },
  system: { icon: Bell, tone: 'bg-slate-500/15 text-slate-400' },
};

export default function NotificationsPage() {
  const { setUnread, refreshUnread } = useSocket();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications', {
        params: { page, limit: 15, ...(unreadOnly ? { unread: 'true' } : {}) },
      });
      setItems(data.data || []);
      setMeta(data.meta || null);
      if (typeof data.meta?.unread === 'number') setUnread(data.meta.unread);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, unreadOnly, setUnread]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const markRead = async (item) => {
    if (item.read) return;
    setItems((current) => current.map((n) => (n._id === item._id ? { ...n, read: true } : n)));
    try {
      await api.post(`/notifications/${item._id}/read`);
      refreshUnread();
    } catch {
      /* revert silently on next load */
    }
  };

  const markAll = async () => {
    setBusy(true);
    try {
      await api.post('/notifications/read-all');
      setItems((current) => current.map((n) => ({ ...n, read: true })));
      setUnread(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update notifications.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    setItems((current) => current.filter((n) => n._id !== item._id));
    try {
      await api.delete(`/notifications/${item._id}`);
      refreshUnread();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete notification.'));
      fetchItems();
    }
  };

  return (
    <PageTransition className="container-page max-w-3xl py-10">
      <PageHeader
        eyebrow="Comms Feed"
        title="Notifications"
        description="Real-time alerts for matches, friend requests, and platform announcements."
        actions={
          <Button variant="outline" onClick={markAll} loading={busy} disabled={!items.some((n) => !n.read)}>
            <CheckCheck size={16} /> Mark All Read
          </Button>
        }
      />

      <Card className="mb-4 flex items-center justify-between px-5 py-3">
        <Toggle
          checked={unreadOnly}
          onChange={(value) => {
            setUnreadOnly(value);
            setPage(1);
          }}
          label="Unread only"
        />
        <span className="font-hud text-xs uppercase tracking-wider text-slate-400">{meta?.unread ?? 0} unread</span>
      </Card>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : items.length ? (
        <>
          <ul className="space-y-2.5">
            {items.map((item) => {
              const metaType = TYPE_META[item.type] || TYPE_META.system;
              return (
                <li
                  key={item._id}
                  className={clsx(
                    'card-gaming group flex items-start gap-3.5 p-4 transition',
                    !item.read && 'border-neon-cyan/40 bg-brand-500/[0.06]'
                  )}
                >
                  <span className={clsx('mt-0.5 rounded-xl p-2.5', metaType.tone)}>
                    <metaType.icon size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                        {item.title}
                      </p>
                      {!item.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-neon-cyan shadow-glow-cyan" />}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.message}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                      <span>{timeAgo(item.createdAt)}</span>
                      {item.link && (
                        <Link
                          to={item.link}
                          onClick={() => markRead(item)}
                          className="font-semibold text-brand-500 hover:underline dark:text-neon-cyan"
                        >
                          Open →
                        </Link>
                      )}
                      {!item.read && (
                        <button type="button" onClick={() => markRead(item)} className="hover:text-slate-600 dark:hover:text-white">
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                    aria-label="Delete notification"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination meta={meta} onChange={setPage} className="mt-6" />
        </>
      ) : (
        <EmptyState
          icon={BellOff}
          title="You're all caught up"
          description={unreadOnly ? 'No unread notifications right now.' : 'New updates will show up here.'}
        />
      )}
    </PageTransition>
  );
}
