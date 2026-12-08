import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { formatDate, timeAgo } from '../../lib/format';
import { ROLE_LABELS } from '../../lib/permissions';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  Skeleton,
  Toggle,
} from '../../components/ui';

const ROLE_TONES = { super_admin: 'danger', admin: 'brand', game_manager: 'info', support_manager: 'warning' };
const ROLES = ['super_admin', 'admin', 'game_manager', 'support_manager'];

export default function AdminAdminsPage() {
  const toast = useToast();
  const { admin: currentAdmin } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/admins');
      setItems(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load admin accounts.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setError('');
    setEditing(null);
    setForm({ name: '', email: '', password: '', role: 'admin', isActive: true });
  };

  const openEdit = (admin) => {
    setError('');
    setEditing(admin);
    setForm({ name: admin.name || '', email: admin.email, password: '', role: admin.role, isActive: admin.isActive !== false });
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const payload = { name: form.name, role: form.role, isActive: form.isActive };
        if (form.password) payload.password = form.password;
        const { data } = await api.patch(`/admin/admins/${editing._id}`, payload);
        toast.success(data.message || 'Admin updated.');
      } else {
        const { data } = await api.post('/admin/admins', {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        });
        toast.success(data.message || 'Admin created.');
      }
      setForm(null);
      setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save admin.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const { data } = await api.delete(`/admin/admins/${deleteTarget._id}`);
      toast.success(data.message || 'Admin deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete admin.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin accounts</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage staff access and role-based permissions.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> New admin
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Admin</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last login</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((admin) => (
                  <tr key={admin._id}>
                    <td>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {admin.name}
                          {admin._id === currentAdmin?._id && (
                            <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-brand-500">You</span>
                          )}
                        </p>
                        <p className="truncate text-xs text-slate-400">{admin.email}</p>
                      </div>
                    </td>
                    <td>
                      <Badge tone={ROLE_TONES[admin.role] || 'neutral'}>{ROLE_LABELS[admin.role] || admin.role}</Badge>
                    </td>
                    <td>
                      <Badge tone={admin.isActive ? 'success' : 'neutral'}>{admin.isActive ? 'Active' : 'Disabled'}</Badge>
                    </td>
                    <td className="text-xs text-slate-400">
                      {admin.lastLoginAt ? timeAgo(admin.lastLoginAt) : 'Never'}
                    </td>
                    <td className="text-xs text-slate-400">{formatDate(admin.createdAt, false)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(admin)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                          aria-label={`Edit ${admin.name}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(admin)}
                          disabled={admin._id === currentAdmin?._id}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Delete ${admin.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ShieldCheck} title="No admin accounts" action={<Button onClick={openCreate}>New admin</Button>} />
        )}
      </Card>

      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={editing ? `Edit ${editing.name}` : 'New admin account'}
        description="Role changes take effect on the admin's next request."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm(null)} disabled={saving}>
              Cancel
            </Button>
            <Button form="admin-form" type="submit" loading={saving}>
              {editing ? 'Save changes' : 'Create admin'}
            </Button>
          </>
        }
      >
        {form && (
          <form id="admin-form" onSubmit={save} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
            <Input
              label="Name"
              value={form.name}
              required
              minLength={2}
              maxLength={60}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              required
              disabled={Boolean(editing)}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Role" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </Select>
              <Input
                label={editing ? 'New password (optional)' : 'Password'}
                type="password"
                icon={KeyRound}
                value={form.password}
                required={!editing}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
            </div>
            {editing && (
              <Toggle
                checked={form.isActive}
                onChange={(value) => setForm({ ...form, isActive: value })}
                label="Account active"
                description="Disabled admins cannot sign in to the panel."
              />
            )}
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        description="The admin account is permanently removed. Existing activity logs are kept."
        confirmLabel="Delete admin"
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
