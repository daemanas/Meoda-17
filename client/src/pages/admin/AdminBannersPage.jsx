import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Images, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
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

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  imageUrl: '',
  link: '',
  section: 'home',
  order: 0,
  isActive: true,
};

export default function AdminBannersPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/cms/banners');
      setItems(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load banners.'));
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

  const openEdit = (banner) => {
    setError('');
    setEditing(banner);
    setForm({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      imageUrl: banner.image?.url || '',
      link: banner.link || '',
      section: banner.section || 'home',
      order: banner.order || 0,
      isActive: banner.isActive !== false,
    });
  };

  const uploadImage = async (file) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.append('image', file);
      body.append('type', 'banner');
      const { data } = await api.post('/admin/cms/upload', body);
      setForm((prev) => ({ ...prev, imageUrl: data.data.url }));
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        image: form.imageUrl ? { url: form.imageUrl } : {},
        link: form.link || null,
        section: form.section,
        order: Number(form.order) || 0,
        isActive: form.isActive,
      };
      if (editing) {
        const { data } = await api.patch(`/admin/cms/banners/${editing._id}`, payload);
        toast.success(data.message || 'Banner updated.');
      } else {
        const { data } = await api.post('/admin/cms/banners', payload);
        toast.success(data.message || 'Banner created.');
      }
      setForm(null);
      setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save banner.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const { data } = await api.delete(`/admin/cms/banners/${deleteTarget._id}`);
      toast.success(data.message || 'Banner deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete banner.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Banners</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Promotional banners shown on the homepage and games library.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> New banner
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((banner) => (
            <Card key={banner._id} className="overflow-hidden">
              <div className="relative aspect-[2/1] bg-gradient-to-br from-brand-500/20 to-neon-pink/20">
                {banner.image?.url ? (
                  <img src={banner.image.url} alt={banner.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <Images size={28} />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge tone={banner.isActive ? 'success' : 'neutral'}>{banner.isActive ? 'Active' : 'Hidden'}</Badge>
                  <Badge tone="brand">{banner.section}</Badge>
                </div>
              </div>
              <div className="p-4">
                <p className="truncate font-semibold text-slate-900 dark:text-white">{banner.title}</p>
                {banner.subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{banner.subtitle}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Order {banner.order}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(banner)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                      aria-label={`Edit ${banner.title}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(banner)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                      aria-label={`Delete ${banner.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Images}
          title="No banners yet"
          description="Create a banner to highlight events, new games or announcements."
          action={<Button onClick={openCreate}>New banner</Button>}
        />
      )}

      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={editing ? `Edit ${editing.title}` : 'New banner'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm(null)} disabled={saving}>
              Cancel
            </Button>
            <Button form="banner-form" type="submit" loading={saving}>
              {editing ? 'Save changes' : 'Create banner'}
            </Button>
          </>
        }
      >
        {form && (
          <form id="banner-form" onSubmit={save} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title"
                value={form.title}
                required
                minLength={2}
                maxLength={120}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />
              <div>
                <label className="label" htmlFor="banner-section">
                  Section
                </label>
                <select
                  id="banner-section"
                  className="input"
                  value={form.section}
                  onChange={(event) => setForm({ ...form, section: event.target.value })}
                >
                  <option value="home">Home</option>
                  <option value="games">Games</option>
                  <option value="announcement">Announcement</option>
                </select>
              </div>
            </div>
            <Textarea
              label="Subtitle"
              rows={2}
              maxLength={240}
              value={form.subtitle}
              onChange={(event) => setForm({ ...form, subtitle: event.target.value })}
            />
            <div>
              <p className="label">Image</p>
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                  {form.imageUrl ? (
                    <img src={form.imageUrl} alt="Banner preview" className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlus size={22} className="text-slate-400" />
                  )}
                </div>
                <div className="flex-1">
                  <Input
                    value={form.imageUrl}
                    placeholder="https://… or upload"
                    onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadImage(file);
                      event.target.value = '';
                    }}
                  />
                  <div className="mt-2 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} Upload
                    </Button>
                    {form.imageUrl && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setForm({ ...form, imageUrl: '' })}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Link URL (optional)"
                value={form.link}
                placeholder="/games/snake"
                onChange={(event) => setForm({ ...form, link: event.target.value })}
              />
              <Input
                label="Order"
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
              description="Hidden banners are not shown on the website."
            />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="The banner and its uploaded image will be removed."
        confirmLabel="Delete banner"
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
