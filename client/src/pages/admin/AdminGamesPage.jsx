import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Gamepad2, Pencil, Plus, Search, Settings2, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useToast } from '../../contexts/ToastContext';
import { PERMISSIONS } from '../../lib/permissions';
import { formatNumber } from '../../lib/format';
import {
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
  Toggle,
} from '../../components/ui';

export default function AdminGamesPage() {
  const { can } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [visibility, setVisibility] = useState(null);
  const [visibilityForm, setVisibilityForm] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    api
      .get('/admin/categories')
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/games', {
        params: {
          page,
          limit: 20,
          ...(query ? { search: query } : {}),
          ...(status ? { status } : {}),
          ...(category ? { category } : {}),
          ...(archived ? { archived: 'true' } : {}),
        },
      });
      setItems(data.data || []);
      setMeta(data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load games.'));
    } finally {
      setLoading(false);
    }
  }, [page, query, status, category, archived, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePublish = async (game) => {
    setBusy(true);
    try {
      const published = game.status !== 'published';
      const { data } = await api.patch(`/admin/games/${game._id}/publish`, { published });
      toast.success(data.message);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update publish state.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const { data } = await api.delete(`/admin/games/${deleting._id}`);
      toast.success(data.message);
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete game.'));
    } finally {
      setBusy(false);
    }
  };

  const openVisibility = (game) => {
    setVisibility(game);
    setVisibilityForm({
      enabled: game.enabled,
      featured: game.featured,
      showOnHome: game.showOnHome,
      showInLibrary: game.showInLibrary,
    });
  };

  const saveVisibility = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/games/${visibility._id}/visibility`, visibilityForm);
      toast.success(data.message);
      setVisibility(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update visibility.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Games</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Publishing and visibility are managed independently.
          </p>
        </div>
        {can(PERMISSIONS.GAMES_EDIT) && (
          <Link to="/admin/games/new">
            <Button>
              <Plus size={16} /> New game
            </Button>
          </Link>
        )}
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input icon={Search} placeholder="Search games…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter status">
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <Select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} aria-label="Filter category">
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </Select>
          <Select value={archived ? 'true' : ''} onChange={(event) => { setArchived(event.target.value === 'true'); setPage(1); }} aria-label="Filter archived">
            <option value="">Active games</option>
            <option value="true">Archived games</option>
          </Select>
          <Button variant="ghost" onClick={() => { setSearch(''); setStatus(''); setCategory(''); setArchived(false); setPage(1); }}>
            Clear filters
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Visibility</th>
                  <th>Plays</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((game) => (
                  <tr key={game._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-brand-500 to-neon-pink">
                          {game.thumbnail?.url && (
                            <img src={game.thumbnail.url} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{game.name}</p>
                          <p className="truncate text-xs text-slate-400">/{game.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">{game.category?.name || '—'}</td>
                    <td>
                      <Badge tone={game.isArchived ? 'neutral' : game.status === 'published' ? 'success' : 'warning'}>
                        {game.isArchived ? 'archived' : game.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {game.enabled ? <Badge tone="info">enabled</Badge> : <Badge tone="neutral">disabled</Badge>}
                        {game.featured && <Badge tone="warning">featured</Badge>}
                        {game.showOnHome && <Badge tone="brand">home</Badge>}
                        {game.showInLibrary && <Badge tone="neutral">library</Badge>}
                      </div>
                    </td>
                    <td className="text-slate-600 dark:text-slate-300">{formatNumber(game.stats?.plays || 0)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {can(PERMISSIONS.GAMES_PUBLISH) && !game.isArchived && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => togglePublish(game)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                            aria-label={game.status === 'published' ? 'Unpublish' : 'Publish'}
                          >
                            {game.status === 'published' ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        )}
                        {can(PERMISSIONS.GAMES_EDIT) && !game.isArchived && (
                          <button
                            type="button"
                            onClick={() => openVisibility(game)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                            aria-label="Visibility settings"
                          >
                            <Settings2 size={16} />
                          </button>
                        )}
                        {can(PERMISSIONS.GAMES_EDIT) && (
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/games/${game._id}`)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-white/5"
                            aria-label="Edit game"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {can(PERMISSIONS.GAMES_DELETE) && (
                          <button
                            type="button"
                            onClick={() => setDeleting(game)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                            aria-label="Delete game"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Gamepad2}
            title="No games found"
            description="Create your first game or adjust the filters."
            action={
              can(PERMISSIONS.GAMES_EDIT) ? (
                <Link to="/admin/games/new">
                  <Button size="sm">
                    <Plus size={14} /> New game
                  </Button>
                </Link>
              ) : null
            }
          />
        )}
        {meta && <div className="border-t border-slate-100 p-4 dark:border-white/5"><Pagination meta={meta} onChange={setPage} /></div>}
      </Card>

      <Modal
        open={Boolean(visibility)}
        onClose={() => setVisibility(null)}
        title={`Visibility · ${visibility?.name || ''}`}
        description="Control where this game appears. Publishing is separate."
        footer={
          <>
            <Button variant="ghost" onClick={() => setVisibility(null)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={saveVisibility} loading={busy}>
              Save visibility
            </Button>
          </>
        }
      >
        {visibilityForm && (
          <div className="space-y-4">
            <Toggle
              checked={visibilityForm.enabled}
              onChange={(value) => setVisibilityForm({ ...visibilityForm, enabled: value })}
              label="Enabled"
              description="Master switch. Disabled games cannot be played even if published."
            />
            <Toggle
              checked={visibilityForm.featured}
              onChange={(value) => setVisibilityForm({ ...visibilityForm, featured: value })}
              label="Featured"
              description="Requires the game to be published."
            />
            <Toggle
              checked={visibilityForm.showOnHome}
              onChange={(value) => setVisibilityForm({ ...visibilityForm, showOnHome: value })}
              label="Show on home page"
            />
            <Toggle
              checked={visibilityForm.showInLibrary}
              onChange={(value) => setVisibilityForm({ ...visibilityForm, showInLibrary: value })}
              label="Show in game library"
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete "${deleting?.name}"?`}
        description="Games with play history are archived instead of deleted. This cannot be undone."
        confirmLabel="Delete game"
        loading={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </div>
  );
}
