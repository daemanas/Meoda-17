import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Save, Upload } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useToast } from '../../contexts/ToastContext';
import { PERMISSIONS } from '../../lib/permissions';
import { Button, Card, Input, Select, Skeleton, Textarea, Toggle } from '../../components/ui';

const EMPTY = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  category: '',
  developer: 'MEODA-17 Studios',
  version: '1.0.0',
  orientation: 'landscape',
  playersMin: 1,
  playersMax: 1,
  maxScore: 100000,
  scoreMetric: 'points',
  displayOrder: 0,
  tags: '',
  entryNote: 'Free to play',
  status: 'draft',
  enabled: true,
  featured: false,
  showOnHome: true,
  showInLibrary: true,
};

export default function AdminGameFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { can } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const thumbRef = useRef(null);
  const iconRef = useRef(null);

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [media, setMedia] = useState({ thumbnail: null, icon: null });
  const [gamePath, setGamePath] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const requests = [api.get('/admin/categories')];
    if (isEdit) requests.push(api.get(`/admin/games/${id}`));
    Promise.all(requests)
      .then(([categoriesRes, gameRes]) => {
        if (!active) return;
        setCategories(categoriesRes.data.data || []);
        if (gameRes) {
          const game = gameRes.data.data.game;
          setForm({
            name: game.name || '',
            slug: game.slug || '',
            shortDescription: game.shortDescription || '',
            description: game.description || '',
            category: game.category?._id || game.category || '',
            developer: game.developer || '',
            version: game.version || '',
            orientation: game.orientation || 'landscape',
            playersMin: game.supportedPlayers?.min || 1,
            playersMax: game.supportedPlayers?.max || 1,
            maxScore: game.maxScore || 100000,
            scoreMetric: game.scoreMetric || 'points',
            displayOrder: game.displayOrder || 0,
            tags: (game.tags || []).join(', '),
            entryNote: game.entryNote || 'Free to play',
            status: game.status || 'draft',
            enabled: game.enabled !== false,
            featured: Boolean(game.featured),
            showOnHome: game.showOnHome !== false,
            showInLibrary: game.showInLibrary !== false,
          });
          setMedia({ thumbnail: game.thumbnail || null, icon: game.icon || null });
          setGamePath(game.gamePath || '');
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load the game.'));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const payload = useMemo(
    () => ({
      name: form.name,
      slug: form.slug || undefined,
      shortDescription: form.shortDescription,
      description: form.description,
      category: form.category || null,
      developer: form.developer,
      version: form.version,
      orientation: form.orientation,
      supportedPlayers: { min: Number(form.playersMin) || 1, max: Number(form.playersMax) || 1 },
      maxScore: Number(form.maxScore) || 1,
      scoreMetric: form.scoreMetric,
      displayOrder: Number(form.displayOrder) || 0,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      entryNote: form.entryNote,
      status: form.status,
      enabled: form.enabled,
      featured: form.featured,
      showOnHome: form.showOnHome,
      showInLibrary: form.showInLibrary,
    }),
    [form]
  );

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        const { data } = await api.patch(`/admin/games/${id}`, payload);
        toast.success(data.message || 'Game updated.');
        setGamePath(data.data.gamePath || gamePath);
      } else {
        const { data } = await api.post('/admin/games', payload);
        toast.success('Game created. Upload artwork next.');
        navigate(`/admin/games/${data.data._id}`, { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the game.'));
    } finally {
      setSaving(false);
    }
  };

  const upload = async (kind, file) => {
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
    body.append('image', file);
    setUploading(kind);
    try {
      const { data } = await api.post(`/admin/games/${id}/${kind}`, body);
      setMedia((current) => ({ ...current, [kind]: data.data }));
      toast.success(kind === 'thumbnail' ? 'Thumbnail updated.' : 'Icon updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading('');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/admin/games" className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-brand-600 dark:border-white/10 dark:text-slate-300">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{isEdit ? `Edit ${form.name}` : 'New game'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEdit ? `Playable path: ${gamePath || '—'}` : 'Create the game record, then upload artwork and media.'}
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Basics</h2>
            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Game name" required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                <Input
                  label="Slug"
                  value={form.slug}
                  onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  hint="Lowercase letters, numbers and dashes. Auto-generated from the name if empty."
                />
              </div>
              <Input
                label="Short description"
                maxLength={160}
                value={form.shortDescription}
                onChange={(event) => setForm({ ...form, shortDescription: event.target.value })}
                hint={`${form.shortDescription.length}/160`}
              />
              <Textarea
                label="Full description"
                rows={5}
                maxLength={4000}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
                <Input label="Tags" value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} hint="Comma separated, e.g. arcade, reflex" />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Gameplay</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Orientation" value={form.orientation} onChange={(event) => setForm({ ...form, orientation: event.target.value })}>
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
                <option value="both">Both</option>
              </Select>
              <Select label="Score metric" value={form.scoreMetric} onChange={(event) => setForm({ ...form, scoreMetric: event.target.value })}>
                <option value="points">Points</option>
                <option value="time">Time</option>
                <option value="wins">Wins</option>
              </Select>
              <Input label="Min players" type="number" min={1} max={16} value={form.playersMin} onChange={(event) => setForm({ ...form, playersMin: event.target.value })} />
              <Input label="Max players" type="number" min={1} max={16} value={form.playersMax} onChange={(event) => setForm({ ...form, playersMax: event.target.value })} />
              <Input label="Maximum score" type="number" min={1} value={form.maxScore} onChange={(event) => setForm({ ...form, maxScore: event.target.value })} hint="Server rejects scores above this." />
              <Input label="Display order" type="number" value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: event.target.value })} hint="Lower numbers appear first." />
              <Input label="Price note" value={form.entryNote} onChange={(event) => setForm({ ...form, entryNote: event.target.value })} hint="Shown as a badge. Defaults to Free to play." />
              <div className="flex items-end pb-1 text-xs text-slate-400">
                Place the game files in <code className="mx-1 rounded bg-slate-100 px-1 dark:bg-white/10">games/{form.slug || '<slug>'}/index.html</code>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Publishing</h2>
            <div className="space-y-4">
              <Select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
              <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-white/5">
                <Toggle checked={form.enabled} onChange={(value) => setForm({ ...form, enabled: value })} label="Enabled" description="Master availability switch." />
                <Toggle checked={form.featured} onChange={(value) => setForm({ ...form, featured: value })} label="Featured" description="Requires published status." />
                <Toggle checked={form.showOnHome} onChange={(value) => setForm({ ...form, showOnHome: value })} label="Show on home" />
                <Toggle checked={form.showInLibrary} onChange={(value) => setForm({ ...form, showInLibrary: value })} label="Show in library" />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Artwork</h2>
            {!isEdit ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-400 dark:border-white/10">
                Save the game first to upload a thumbnail and icon.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="label">Thumbnail (16:10)</p>
                  <div className="flex items-center gap-3">
                    <div className="h-20 w-32 overflow-hidden rounded-xl bg-slate-100 dark:bg-white/5">
                      {media.thumbnail?.url && <img src={media.thumbnail.url} alt="Thumbnail" className="h-full w-full object-cover" />}
                    </div>
                    <Button type="button" variant="outline" size="sm" loading={uploading === 'thumbnail'} onClick={() => thumbRef.current?.click()} disabled={!can(PERMISSIONS.MEDIA_UPLOAD)}>
                      <ImagePlus size={14} /> Upload
                    </Button>
                    <input ref={thumbRef} type="file" accept="image/*" className="hidden" onChange={(event) => upload('thumbnail', event.target.files?.[0])} />
                  </div>
                </div>
                <div>
                  <p className="label">Icon (square)</p>
                  <div className="flex items-center gap-3">
                    <div className="h-16 w-16 overflow-hidden rounded-xl bg-slate-100 dark:bg-white/5">
                      {media.icon?.url && <img src={media.icon.url} alt="Icon" className="h-full w-full object-cover" />}
                    </div>
                    <Button type="button" variant="outline" size="sm" loading={uploading === 'icon'} onClick={() => iconRef.current?.click()} disabled={!can(PERMISSIONS.MEDIA_UPLOAD)}>
                      <Upload size={14} /> Upload
                    </Button>
                    <input ref={iconRef} type="file" accept="image/*" className="hidden" onChange={(event) => upload('icon', event.target.files?.[0])} />
                  </div>
                </div>
                <p className="helper">Images are stored via Cloudinary when configured, otherwise on local disk. Max 5MB.</p>
              </div>
            )}
          </Card>

          <Button type="submit" size="lg" className="w-full" loading={saving}>
            <Save size={16} /> {isEdit ? 'Save game' : 'Create game'}
          </Button>
        </div>
      </form>
    </div>
  );
}
