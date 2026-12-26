import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Gamepad2,
  Lock,
  Monitor,
  Save,
  Shield,
  MailCheck,
} from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { Button, Card, Input, PageHeader, Select, Toggle } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

const TABS = [
  { key: 'gameplay', label: 'Gameplay', icon: Gamepad2 },
  { key: 'appearance', label: 'Appearance', icon: Monitor },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'privacy', label: 'Privacy', icon: Shield },
  { key: 'account', label: 'Account', icon: Lock },
];

const DEFAULTS = {
  gameSettings: {
    gameVolume: 80,
    musicVolume: 60,
    sfxVolume: 90,
    gameSpeed: 'normal',
    difficulty: 'medium',
    autoSave: true,
  },
  visualSettings: { theme: 'dark', animationSpeed: 'normal', particleEffects: true, screenShake: true },
  notificationSettings: {
    gameInvites: true,
    friendRequests: true,
    tournamentAlerts: true,
    achievementAlerts: true,
    announcements: true,
    emailNotifications: false,
  },
  privacySettings: {
    profileVisibility: 'public',
    onlineStatus: 'visible',
    gameHistory: 'public',
    allowFriendRequests: true,
  },
};

function mergeSettings(source = {}) {
  return {
    ...DEFAULTS,
    ...source,
    gameSettings: { ...DEFAULTS.gameSettings, ...(source.gameSettings || {}) },
    visualSettings: { ...DEFAULTS.visualSettings, ...(source.visualSettings || {}) },
    notificationSettings: { ...DEFAULTS.notificationSettings, ...(source.notificationSettings || {}) },
    privacySettings: { ...DEFAULTS.privacySettings, ...(source.privacySettings || {}) },
  };
}

function RangeRow({ label, value, onChange, hint }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="font-hud text-xs font-bold text-brand-600 dark:text-neon-cyan">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-500 dark:bg-ink-700"
      />
      {hint && <p className="helper mt-1">{hint}</p>}
    </div>
  );
}

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const { setMode } = useTheme();
  const toast = useToast();
  const [tab, setTab] = useState('gameplay');
  const [settings, setSettings] = useState(() => mergeSettings(user?.settings));
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [resending, setResending] = useState(false);

  const setSection = (section, key, value) =>
    setSettings((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));

  useEffect(() => {
    if (user?.settings?.visualSettings?.theme) setMode(user.settings.visualSettings.theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const dirty = useMemo(
    () => Boolean(user) && JSON.stringify(settings) !== JSON.stringify(mergeSettings(user.settings)),
    [settings, user]
  );

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/users/settings', settings);
      await refresh();
      toast.success(data.message || 'Settings saved.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save settings.'));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (password.newPassword !== password.confirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      toast.success('Password updated.');
      setPassword({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPasswordError(getErrorMessage(err, 'Could not change your password.'));
    } finally {
      setPasswordBusy(false);
    }
  };

  const resendVerification = async () => {
    setResending(true);
    try {
      await api.post('/auth/resend-verification');
      toast.success('Verification email sent.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send verification email.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <PageTransition className="container-page py-10">
      <PageHeader
        eyebrow="Configuration"
        title="Account & Arena Settings"
        description="Tune audio, visual effects, privacy controls, and security."
        actions={
          tab !== 'account' ? (
            <Button onClick={save} loading={saving} disabled={!dirty}>
              <Save size={16} /> Save Changes
            </Button>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={clsx(
                'flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-3 font-display text-sm font-bold uppercase tracking-wider transition',
                tab === item.key
                  ? 'bg-gradient-to-r from-brand-500 to-neon-blue text-white shadow-glow'
                  : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/[0.05]'
              )}
            >
              <item.icon size={16} /> {item.label}
            </button>
          ))}
        </nav>

        <Card className="p-6">
          {tab === 'gameplay' && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                Gameplay Preferences
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                <RangeRow
                  label="Master volume"
                  value={settings.gameSettings.gameVolume}
                  onChange={(value) => setSection('gameSettings', 'gameVolume', value)}
                />
                <RangeRow
                  label="Music volume"
                  value={settings.gameSettings.musicVolume}
                  onChange={(value) => setSection('gameSettings', 'musicVolume', value)}
                />
                <RangeRow
                  label="Sound effects"
                  value={settings.gameSettings.sfxVolume}
                  onChange={(value) => setSection('gameSettings', 'sfxVolume', value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Game speed"
                  value={settings.gameSettings.gameSpeed}
                  onChange={(event) => setSection('gameSettings', 'gameSpeed', event.target.value)}
                >
                  <option value="slow">Slow</option>
                  <option value="normal">Normal</option>
                  <option value="fast">Fast</option>
                  <option value="ultra">Ultra</option>
                </Select>
                <Select
                  label="Difficulty"
                  value={settings.gameSettings.difficulty}
                  onChange={(event) => setSection('gameSettings', 'difficulty', event.target.value)}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </Select>
              </div>
              <Toggle
                checked={settings.gameSettings.autoSave}
                onChange={(value) => setSection('gameSettings', 'autoSave', value)}
                label="Auto-save progress"
                description="Submit your score automatically when a run ends."
              />
            </div>
          )}

          {tab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                Appearance
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['dark', 'Obsidian Dark'],
                  ['light', 'Light Mode'],
                  ['system', 'System Sync'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setSection('visualSettings', 'theme', value);
                      setMode(value);
                    }}
                    className={clsx(
                      'rounded-xl border-2 p-4 font-display text-sm font-bold uppercase tracking-wider transition',
                      settings.visualSettings.theme === value
                        ? 'border-neon-cyan bg-brand-500/10 text-brand-600 dark:text-neon-cyan'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300 dark:border-white/10 dark:text-slate-400'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Select
                label="Animation speed"
                value={settings.visualSettings.animationSpeed}
                onChange={(event) => setSection('visualSettings', 'animationSpeed', event.target.value)}
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
                <option value="off">Off</option>
              </Select>
              <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-white/[0.06]">
                <Toggle
                  checked={settings.visualSettings.particleEffects}
                  onChange={(value) => setSection('visualSettings', 'particleEffects', value)}
                  label="Particle effects"
                  description="Show extra visual effects during games."
                />
                <Toggle
                  checked={settings.visualSettings.screenShake}
                  onChange={(value) => setSection('visualSettings', 'screenShake', value)}
                  label="Screen shake"
                  description="Enable camera shake on impacts and collisions."
                />
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                Notifications
              </h2>
              {[
                ['friendRequests', 'Friend requests', 'When someone adds you or accepts your request.'],
                ['gameInvites', 'Game invites', 'When a friend invites you to play.'],
                ['tournamentAlerts', 'Tournament alerts', 'Leaderboard resets and special events.'],
                ['achievementAlerts', 'Achievement alerts', 'When you unlock a new milestone.'],
                ['announcements', 'Platform announcements', 'Important MEODA-17 news.'],
                ['emailNotifications', 'Email notifications', 'Also receive important updates by email.'],
              ].map(([key, label, description]) => (
                <Toggle
                  key={key}
                  checked={settings.notificationSettings[key]}
                  onChange={(value) => setSection('notificationSettings', key, value)}
                  label={label}
                  description={description}
                />
              ))}
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                Privacy
              </h2>
              <Select
                label="Profile visibility"
                value={settings.privacySettings.profileVisibility}
                onChange={(event) => setSection('privacySettings', 'profileVisibility', event.target.value)}
                hint="Controls who can see your profile page."
              >
                <option value="public">Everyone</option>
                <option value="friends">Friends only</option>
                <option value="private">Only me</option>
              </Select>
              <Select
                label="Online status"
                value={settings.privacySettings.onlineStatus}
                onChange={(event) => setSection('privacySettings', 'onlineStatus', event.target.value)}
              >
                <option value="visible">Visible to everyone</option>
                <option value="friends">Visible to friends</option>
                <option value="invisible">Always invisible</option>
              </Select>
              <Select
                label="Game history"
                value={settings.privacySettings.gameHistory}
                onChange={(event) => setSection('privacySettings', 'gameHistory', event.target.value)}
              >
                <option value="public">Everyone</option>
                <option value="friends">Friends only</option>
                <option value="private">Only me</option>
              </Select>
              <Toggle
                checked={settings.privacySettings.allowFriendRequests}
                onChange={(value) => setSection('privacySettings', 'allowFriendRequests', value)}
                label="Allow friend requests"
                description="Other players can send you friend requests."
              />
            </div>
          )}

          {tab === 'account' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                  Account Security
                </h2>
                <div className="mt-3 flex flex-col gap-3 rounded-xl border border-slate-100 p-4 dark:border-white/[0.06] sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Email verification</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {user?.emailVerified ? 'Your email is verified.' : 'Your email is not verified yet.'}
                    </p>
                  </div>
                  {user?.emailVerified ? (
                    <span className="badge border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                      <MailCheck size={12} /> Verified
                    </span>
                  ) : (
                    <Button size="sm" variant="outline" onClick={resendVerification} loading={resending}>
                      Resend verification
                    </Button>
                  )}
                </div>
              </div>

              <form onSubmit={changePassword} className="space-y-4">
                <h3 className="font-hud text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Change Password
                </h3>
                {passwordError && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                    {passwordError}
                  </div>
                )}
                <Input
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password.currentPassword}
                  onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password.newPassword}
                    onChange={(event) => setPassword({ ...password, newPassword: event.target.value })}
                  />
                  <Input
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password.confirm}
                    onChange={(event) => setPassword({ ...password, confirm: event.target.value })}
                  />
                </div>
                <Button type="submit" loading={passwordBusy}>
                  Update Password
                </Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
