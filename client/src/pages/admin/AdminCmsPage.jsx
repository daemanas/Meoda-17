import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Info, Loader2, Megaphone, Palette, Plus, Save, Trash2, Wrench } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { mergeSections, useSite } from '../../contexts/SiteContext';
import { Button, Card, Input, Skeleton, Textarea, Toggle } from '../../components/ui';

const TABS = [
  { id: 'branding', label: 'Branding', icon: Palette },
  { id: 'home', label: 'Home & hero', icon: ImagePlus },
  { id: 'content', label: 'Content & legal', icon: Info },
  { id: 'announcement', label: 'Announcement', icon: Megaphone },
  { id: 'system', label: 'Registration & system', icon: Wrench },
];

function MediaField({ label, value, onChange, uploading, onUpload, hint }) {
  const inputRef = useRef(null);
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-white/10 dark:bg-white/5">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-contain" />
          ) : (
            <ImagePlus size={20} className="text-slate-400" />
          )}
        </div>
        <div className="flex-1">
          <Input
            value={value || ''}
            placeholder="https://… or upload"
            onChange={(event) => onChange(event.target.value)}
          />
          <div className="mt-2 flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onUpload(file);
                event.target.value = '';
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} Upload
            </Button>
            {value && (
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
                Remove
              </Button>
            )}
          </div>
          {hint && <p className="helper mt-1.5">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

export default function AdminCmsPage() {
  const toast = useToast();
  const { refresh: refreshSite } = useSite();
  const [tab, setTab] = useState('branding');
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/cms/settings');
      setForm({
        ...data.data,
        sections: mergeSections(data.data?.sections),
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load website settings.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (path, value) => {
    setForm((prev) => {
      const next = structuredClone(prev);
      const keys = path.split('.');
      let cursor = next;
      for (let i = 0; i < keys.length - 1; i += 1) {
        cursor[keys[i]] = cursor[keys[i]] || {};
        cursor = cursor[keys[i]];
      }
      cursor[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const uploadAsset = async (type, path, file) => {
    setUploading(path);
    try {
      const body = new FormData();
      body.append('image', file);
      body.append('type', type);
      const { data } = await api.post('/admin/cms/upload', body);
      set(path, data.data.url);
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading('');
    }
  };

  const uploadBrand = async (field, file) => {
    setUploading(field);
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await api.post(`/admin/cms/${field}`, body);
      set(field, data.data);
      toast.success(`${field === 'logo' ? 'Logo' : 'Favicon'} updated.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setUploading('');
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        siteName: form.siteName,
        tagline: form.tagline,
        logo: form.logo,
        favicon: form.favicon,
        hero: form.hero,
        about: form.about,
        contact: form.contact,
        footer: form.footer,
        social: form.social,
        sections: form.sections,
        announcement: form.announcement,
        maintenance: form.maintenance,
        registration: form.registration,
        theme: form.theme,
        pages: form.pages,
      };
      const { data } = await api.patch('/admin/cms/settings', payload);
      setForm(data.data);
      toast.success(data.message || 'Website settings saved.');
      await refreshSite();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save settings.'));
    } finally {
      setSaving(false);
    }
  };

  const setFooterLink = (index, key, value) => {
    const links = [...(form.footer.links || [])];
    links[index] = { ...links[index], [key]: value };
    set('footer.links', links);
  };

  if (loading || !form) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Website CMS</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Control your site identity, homepage content and legal pages.
          </p>
        </div>
        <Button onClick={save} loading={saving}>
          <Save size={16} /> Save changes
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={clsx(
              'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition',
              tab === item.id
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'bg-white text-slate-600 hover:text-brand-600 dark:bg-ink-900 dark:text-slate-300 dark:hover:text-white'
            )}
          >
            <item.icon size={15} /> {item.label}
          </button>
        ))}
      </div>

      {tab === 'branding' && (
        <Card className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Site name" value={form.siteName} onChange={(event) => set('siteName', event.target.value)} />
            <Input label="Tagline" value={form.tagline} onChange={(event) => set('tagline', event.target.value)} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <MediaField
              label="Logo"
              value={form.logo?.url}
              uploading={uploading === 'logo'}
              onUpload={(file) => uploadBrand('logo', file)}
              onChange={(url) => set('logo', { url, publicId: null })}
              hint="Square PNG or SVG works best."
            />
            <MediaField
              label="Favicon"
              value={form.favicon?.url}
              uploading={uploading === 'favicon'}
              onUpload={(file) => uploadBrand('favicon', file)}
              onChange={(url) => set('favicon', { url, publicId: null })}
              hint="32×32 or 64×64 PNG/ICO."
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Social links
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {['facebook', 'instagram', 'twitter', 'youtube', 'discord'].map((key) => (
                <Input
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  value={form.social?.[key] || ''}
                  placeholder="https://…"
                  onChange={(event) => set(`social.${key}`, event.target.value)}
                />
              ))}
            </div>
          </div>
        </Card>
      )}

      {tab === 'home' && (
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Hero</h2>
            <Input label="Title" value={form.hero?.title || ''} onChange={(event) => set('hero.title', event.target.value)} />
            <Textarea
              label="Subtitle"
              rows={2}
              value={form.hero?.subtitle || ''}
              onChange={(event) => set('hero.subtitle', event.target.value)}
            />
            <MediaField
              label="Background image"
              value={form.hero?.backgroundImage}
              uploading={uploading === 'hero'}
              onUpload={(file) => uploadAsset('general', 'hero.backgroundImage', file)}
              onChange={(url) => set('hero.backgroundImage', url)}
              hint="Optional. Leave empty for the gradient background."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Primary CTA label"
                  value={form.hero?.primaryCta?.label || ''}
                  onChange={(event) => set('hero.primaryCta.label', event.target.value)}
                />
                <Input
                  label="Primary CTA URL"
                  value={form.hero?.primaryCta?.url || ''}
                  onChange={(event) => set('hero.primaryCta.url', event.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Secondary CTA label"
                  value={form.hero?.secondaryCta?.label || ''}
                  onChange={(event) => set('hero.secondaryCta.label', event.target.value)}
                />
                <Input
                  label="Secondary CTA URL"
                  value={form.hero?.secondaryCta?.url || ''}
                  onChange={(event) => set('hero.secondaryCta.url', event.target.value)}
                />
              </div>
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Homepage sections</h2>
            <div className="space-y-2">
              {(form.sections || []).map((section, index) => (
                <div
                  key={section.key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3 dark:border-white/5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{section.title || section.key}</p>
                    <p className="font-mono text-[10px] text-slate-400">{section.key}</p>
                  </div>
                  <Toggle
                    checked={section.visible !== false}
                    onChange={(value) => set(`sections.${index}.visible`, value)}
                    label={section.visible !== false ? 'Visible' : 'Hidden'}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'content' && (
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">About</h2>
            <Input label="Title" value={form.about?.title || ''} onChange={(event) => set('about.title', event.target.value)} />
            <Textarea
              label="Body"
              rows={4}
              value={form.about?.body || ''}
              onChange={(event) => set('about.body', event.target.value)}
            />
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Email" type="email" value={form.contact?.email || ''} onChange={(event) => set('contact.email', event.target.value)} />
              <Input label="Phone" value={form.contact?.phone || ''} onChange={(event) => set('contact.phone', event.target.value)} />
              <Input label="Address" value={form.contact?.address || ''} onChange={(event) => set('contact.address', event.target.value)} />
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 dark:text-white">Footer links</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={() => set('footer.links', [...(form.footer?.links || []), { label: '', url: '' }])}
              >
                <Plus size={14} /> Add link
              </Button>
            </div>
            <Input label="Footer text" value={form.footer?.text || ''} onChange={(event) => set('footer.text', event.target.value)} />
            {(form.footer?.links || []).map((link, index) => (
              <div key={index} className="flex items-end gap-2">
                <Input
                  label="Label"
                  value={link.label}
                  onChange={(event) => setFooterLink(index, 'label', event.target.value)}
                />
                <Input
                  label="URL"
                  value={link.url}
                  onChange={(event) => setFooterLink(index, 'url', event.target.value)}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => set('footer.links', form.footer.links.filter((_, i) => i !== index))}
                  aria-label="Remove link"
                >
                  <Trash2 size={16} className="text-rose-500" />
                </Button>
              </div>
            ))}
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Legal pages</h2>
            <Textarea
              label="Terms of Service"
              rows={8}
              value={form.pages?.terms || ''}
              onChange={(event) => set('pages.terms', event.target.value)}
              hint="Markdown-style. Use ## for section headings."
            />
            <Textarea
              label="Privacy Policy"
              rows={8}
              value={form.pages?.privacy || ''}
              onChange={(event) => set('pages.privacy', event.target.value)}
              hint="Markdown-style. Use ## for section headings."
            />
          </Card>
        </div>
      )}

      {tab === 'announcement' && (
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold text-slate-900 dark:text-white">Announcement bar</h2>
          <Toggle
            checked={Boolean(form.announcement?.enabled)}
            onChange={(value) => set('announcement.enabled', value)}
            label="Show announcement bar"
            description="Appears at the very top of the public website."
          />
          <Textarea
            label="Message"
            rows={2}
            maxLength={300}
            value={form.announcement?.message || ''}
            onChange={(event) => set('announcement.message', event.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Link (optional)"
              value={form.announcement?.link || ''}
              onChange={(event) => set('announcement.link', event.target.value)}
            />
            <div>
              <label className="label" htmlFor="announcement-level">
                Tone
              </label>
              <select
                id="announcement-level"
                className="input"
                value={form.announcement?.level || 'info'}
                onChange={(event) => set('announcement.level', event.target.value)}
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {tab === 'system' && (
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Registration</h2>
            <Toggle
              checked={Boolean(form.registration?.enabled)}
              onChange={(value) => set('registration.enabled', value)}
              label="Allow new registrations"
              description="When disabled, the register page is closed to new players."
            />
            <Toggle
              checked={Boolean(form.registration?.requireEmailVerification)}
              onChange={(value) => set('registration.requireEmailVerification', value)}
              label="Require email verification"
              description="New accounts must verify their email before playing."
              disabled
            />
            <p className="helper">
              Email verification is also controlled by the server environment variable. Disable the feature flag here
              only after configuring SMTP in the server environment.
            </p>
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Maintenance mode</h2>
            <Toggle
              checked={Boolean(form.maintenance?.enabled)}
              onChange={(value) => set('maintenance.enabled', value)}
              label="Enable maintenance mode"
              description="Visitors see a maintenance screen instead of the website. Admins keep full access."
            />
            <Textarea
              label="Maintenance message"
              rows={2}
              value={form.maintenance?.message || ''}
              onChange={(event) => set('maintenance.message', event.target.value)}
            />
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-semibold text-slate-900 dark:text-white">Appearance</h2>
            <div>
              <label className="label" htmlFor="default-mode">
                Default theme for new visitors
              </label>
              <select
                id="default-mode"
                className="input"
                value={form.theme?.defaultMode || 'dark'}
                onChange={(event) => set('theme.defaultMode', event.target.value)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
              <p className="helper mt-1.5">Visitors can still toggle their own theme.</p>
            </div>
          </Card>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={save} loading={saving}>
          <Save size={16} /> Save changes
        </Button>
      </div>
    </div>
  );
}
