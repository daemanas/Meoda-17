import { useCallback, useEffect, useState } from 'react';
import { Activity, Search } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, timeAgo } from '../../lib/format';
import { ROLE_LABELS } from '../../lib/permissions';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Skeleton,
} from '../../components/ui';

const ACTION_TONES = {
  create: 'success',
  update: 'info',
  delete: 'danger',
  publish: 'brand',
  send: 'brand',
  login: 'neutral',
};

const toneFor = (action = '') => {
  const key = Object.keys(ACTION_TONES).find((prefix) => action.startsWith(prefix));
  return key ? ACTION_TONES[key] : 'neutral';
};

export default function AdminLogsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(null);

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
      const { data } = await api.get('/admin/logs', {
        params: {
          page,
          limit: 25,
          ...(query ? { search: query } : {}),
          ...(from ? { from } : {}),
          ...(to ? { to } : {}),
        },
      });
      setItems(data.data || []);
      setMeta(data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load activity logs.'));
    } finally {
      setLoading(false);
    }
  }, [page, query, from, to, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Activity logs</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Every administrative action, recorded for accountability.
          </p>
        </div>
        <div className="text-xs text-slate-400">{meta ? `${meta.total} entries` : ''}</div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            icon={Search}
            placeholder="Search admin, action or target…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Input
            label="From"
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
          />
          <Input
            label="To"
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
          />
          <div className="flex items-end">
            <Button
              variant="ghost"
              onClick={() => {
                setSearch('');
                setFrom('');
                setTo('');
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Admin</th>
                  <th>Target</th>
                  <th>When</th>
                  <th className="text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log._id} className="cursor-pointer" onClick={() => setActive(log)}>
                    <td>
                      <Badge tone={toneFor(log.action)}>{log.action}</Badge>
                    </td>
                    <td>
                      <p className="text-sm text-slate-700 dark:text-slate-200">{log.adminName || 'System'}</p>
                      <p className="text-[11px] text-slate-400">{ROLE_LABELS[log.adminRole] || log.adminRole}</p>
                    </td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">
                      {log.targetType ? `${log.targetType}` : '—'}
                    </td>
                    <td>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{timeAgo(log.createdAt)}</p>
                      <p className="text-[11px] text-slate-400">{formatDate(log.createdAt, false)}</p>
                    </td>
                    <td className="text-right text-xs text-brand-500">View</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Activity} title="No activity yet" description="Admin actions will be logged here." />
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
        title={active?.action}
        description={active ? `${active.adminName || 'System'} · ${formatDate(active.createdAt)}` : ''}
        size="lg"
      >
        {active && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-slate-100 p-3 dark:border-white/5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Target</p>
                <p className="mt-1 text-slate-700 dark:text-slate-200">{active.targetType || '—'}</p>
                {active.targetId && <p className="font-mono text-[10px] text-slate-400">{active.targetId}</p>}
              </div>
              <div className="rounded-xl border border-slate-100 p-3 dark:border-white/5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">IP address</p>
                <p className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-200">{active.ip || '—'}</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Details
              </p>
              <pre className="max-h-64 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-200">
                {JSON.stringify(active.details || {}, null, 2)}
              </pre>
            </div>
            {active.userAgent && <p className="break-all text-[10px] text-slate-400">{active.userAgent}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
