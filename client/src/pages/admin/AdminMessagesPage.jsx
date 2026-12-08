import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MailOpen, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDate } from '../../lib/format';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Modal,
  Pagination,
  Select,
  Skeleton,
} from '../../components/ui';

const STATUS_TONES = { new: 'brand', read: 'info', closed: 'neutral' };

export default function AdminMessagesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/messages', {
        params: { page, limit: 20, ...(status ? { status } : {}) },
      });
      setItems(data.data || []);
      setMeta(data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load messages.'));
    } finally {
      setLoading(false);
    }
  }, [page, status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openMessage = async (message) => {
    setActive(message);
    if (message.status === 'new') {
      try {
        const { data } = await api.patch(`/admin/messages/${message._id}`, { status: 'read' });
        setActive(data.data);
        setItems((prev) => prev.map((item) => (item._id === message._id ? data.data : item)));
      } catch {
        /* non-critical */
      }
    }
  };

  const setMessageStatus = async (message, nextStatus) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/messages/${message._id}`, { status: nextStatus });
      toast.success('Message updated.');
      setActive(data.data);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update message.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.delete(`/admin/messages/${deleteTarget._id}`);
      toast.success('Message deleted.');
      setDeleteTarget(null);
      setActive(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete message.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Contact messages</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Messages submitted through the contact form.</p>
        </div>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="sm:w-48"
        >
          <option value="">All messages</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="closed">Closed</option>
        </Select>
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
            {items.map((message) => (
              <button
                key={message._id}
                type="button"
                onClick={() => openMessage(message)}
                className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-300">
                  {message.status === 'new' ? <Mail size={16} /> : <MailOpen size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{message.subject}</p>
                    <Badge tone={STATUS_TONES[message.status] || 'neutral'}>{message.status}</Badge>
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {message.name} · {message.email}
                  </p>
                  <p className="mt-1 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">{message.message}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">{formatDate(message.createdAt, false)}</span>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState icon={Mail} title="No messages" description="Messages from the contact form will appear here." />
        )}
        {meta && (
          <div className="border-t border-slate-100 p-4 dark:border-white/5">
            <Pagination meta={meta} onChange={setPage} />
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.subject}
        description={active ? `${active.name} · ${active.email} · ${formatDate(active.createdAt)}` : ''}
        size="lg"
        footer={
          active && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(active)}>
                <Trash2 size={15} /> Delete
              </Button>
              <div className="flex-1" />
              {active.status !== 'closed' && (
                <Button variant="outline" size="sm" loading={busy} onClick={() => setMessageStatus(active, 'closed')}>
                  <Check size={15} /> Mark closed
                </Button>
              )}
              {active.status !== 'new' && (
                <Button variant="outline" size="sm" loading={busy} onClick={() => setMessageStatus(active, 'new')}>
                  <Mail size={15} /> Mark unread
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => {
                  window.location.href = `mailto:${active.email}?subject=${encodeURIComponent(`Re: ${active.subject}`)}`;
                }}
              >
                Reply by email
              </Button>
            </>
          )
        }
      >
        {active && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Badge tone={STATUS_TONES[active.status] || 'neutral'}>{active.status}</Badge>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {active.message}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this message?"
        description="This permanently removes the message from the inbox."
        confirmLabel="Delete message"
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
