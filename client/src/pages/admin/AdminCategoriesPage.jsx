import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  Textarea,
  Toggle,
} from '../../components/ui';

const EMPTY_FORM = { name: '', slug: '', description: '', color: '#6e4dff', order: 0, isActive: true };

export default function AdminCategoriesPage() {
  const toast = useToast();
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
      const { data } = await api.get('/admin/categories');
      setItems(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load categories.'));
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
    setForm({ ...EMPTY_FORM });
  };

  const openEdit = (category) => {
    setError('');
    setEditing(category);
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      color: category.color || '#6e4dff',
      order: category.order || 0,
      isActive: category.isActive !== false,
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing) {
        const { data } = await api.patch(`/admin/categories/${editing._id}`, payload);
        toast.success(data.message || 'Category updated.');
      } else {
        const { data } = await api.post('/admin/categories', payload);
        toast.success(data.message || 'Category created.');
      }
      setForm(null);
      setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save category.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const { data } = await api.delete(`/admin/categories/${deleteTarget._id}`);
      toast.success(data.message || 'Category deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete category.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Group games into browsable categories.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> New category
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
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Games</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span
                          className="h-8 w-8 shrink-0 rounded-lg"
                          style={{ backgroundColor: category.color || '#6e4dff' }}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 dark:text-slate-100">{category.name}</p>
                          {category.description && (
                            <p className="truncate text-xs text-slate-400">{category.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-slate-500 dark:text-slate-400">{category.slug}</td>
                    <td className="text-slate-600 dark:text-slate-300">{category.gamesCount}</td>
                    <td className="text-slate-500 dark:text-slate-400">{category.order}</td>
                    <td>
                      <Badge tone={category.isActive ? 'success' : 'neutral'}>
                        {category.isActive ? 'Active' : 'Hidden'}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                          aria-label={`Edit ${category.name}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(category)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                          aria-label={`Delete ${category.name}`}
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
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Create your first category to organize the games library."
            action={<Button onClick={openCreate}>New category</Button>}
          />
        )}
      </Card>

      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={editing ? `Edit ${editing.name}` : 'New category'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm(null)} disabled={saving}>
              Cancel
            </Button>
            <Button form="category-form" type="submit" loading={saving}>
              {editing ? 'Save changes' : 'Create category'}
            </Button>
          </>
        }
      >
        {form && (
          <form id="category-form" onSubmit={save} className="space-y-4">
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
              maxLength={40}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <Input
              label="Slug"
              value={form.slug}
              placeholder="auto-generated from name"
              pattern="[a-z0-9-]+"
              onChange={(event) => setForm({ ...form, slug: event.target.value })}
              hint="Lowercase letters, numbers and dashes only."
            />
            <Textarea
              label="Description"
              rows={2}
              value={form.description}
              maxLength={300}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="category-color">
                  Accent color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="category-color"
                    type="color"
                    value={form.color}
                    onChange={(event) => setForm({ ...form, color: event.target.value })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200 bg-transparent dark:border-white/10"
                  />
                  <Input
                    value={form.color}
                    onChange={(event) => setForm({ ...form, color: event.target.value })}
                    className="font-mono"
                  />
                </div>
              </div>
              <Input
                label="Sort order"
                type="number"
                min={0}
                value={form.order}
                onChange={(event) => setForm({ ...form, order: event.target.value })}
              />
            </div>
            <Toggle
              checked={form.isActive}
              onChange={(value) => setForm({ ...form, isActive: value })}
              label="Active"
              description="Inactive categories are hidden from the public library."
            />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description={
          deleteTarget?.gamesCount
            ? `This category is used by ${deleteTarget.gamesCount} game(s) and cannot be deleted until they are moved.`
            : 'This action cannot be undone.'
        }
        confirmLabel="Delete category"
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
