import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Bell,
  ExternalLink,
  Gamepad2,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PanelsTopLeft,
  ShieldCheck,
  Sun,
  Tags,
  Users,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { PERMISSIONS, ROLE_LABELS } from '../../lib/permissions';
import { Avatar, Badge } from '../ui';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW, end: true },
    ],
  },
  {
    title: 'Catalog & Content',
    items: [
      { to: '/admin/games', label: 'Game Management', icon: Gamepad2, permission: PERMISSIONS.GAMES_VIEW },
      { to: '/admin/categories', label: 'Game Categories', icon: Tags, permission: PERMISSIONS.GAMES_VIEW },
      { to: '/admin/cms', label: 'Homepage CMS', icon: PanelsTopLeft, permission: PERMISSIONS.CMS_VIEW },
      { to: '/admin/banners', label: 'Banners', icon: Images, permission: PERMISSIONS.CMS_VIEW },
    ],
  },
  {
    title: 'Players & Comms',
    items: [
      { to: '/admin/users', label: 'User Management', icon: Users, permission: PERMISSIONS.USERS_VIEW },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell, permission: PERMISSIONS.NOTIFICATIONS_SEND },
      { to: '/admin/messages', label: 'Messages', icon: Mail, permission: PERMISSIONS.MESSAGES_VIEW },
    ],
  },
  {
    title: 'Security & Audit',
    items: [
      { to: '/admin/admins', label: 'Admin Accounts', icon: ShieldCheck, permission: PERMISSIONS.ADMINS_MANAGE },
      { to: '/admin/logs', label: 'Activity Logs', icon: Activity, permission: PERMISSIONS.LOGS_VIEW },
    ],
  },
];

export default function AdminLayout() {
  const { admin, can, logout } = useAdminAuth();
  const { isDark, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const currentTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    )?.label || 'Command Center';

  const sidebar = (
    <div className="flex h-full flex-col bg-ink-950 text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
        <Link to="/admin" className="flex items-center gap-2.5">
          <span className="chamfer-sm inline-flex h-8 w-8 items-center justify-center bg-gradient-to-br from-brand-500 to-neon-cyan text-ink-950 shadow-glow">
            <ShieldCheck size={17} />
          </span>
          <div className="leading-none">
            <span className="block font-hud text-xs font-extrabold tracking-[0.16em] text-white">MEODA-17</span>
            <span className="mt-0.5 block font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-neon-cyan">
              Mission Control
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 text-slate-400 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => {
          const allowed = group.items.filter((item) => can(item.permission));
          if (!allowed.length) return null;
          return (
            <div key={group.title}>
              <p className="mb-2 px-3 font-hud text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
                {group.title}
              </p>
              <div className="space-y-1">
                {allowed.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      clsx(
                        'relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-display text-sm font-bold tracking-wide transition',
                        isActive
                          ? 'bg-gradient-to-r from-brand-500/20 to-neon-cyan/10 text-white'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-neon-cyan shadow-glow-cyan" />
                        )}
                        <item.icon size={17} className={isActive ? 'text-neon-cyan' : 'text-slate-400'} />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-display text-sm font-bold text-slate-400 transition hover:bg-white/[0.05] hover:text-neon-cyan"
        >
          <ExternalLink size={17} /> View Live Arena
        </Link>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 font-display text-sm font-bold text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-ink-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.07] bg-ink-950 lg:block">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative h-full w-64 animate-slide-in border-r border-white/10 bg-ink-950">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-xl dark:border-white/[0.07] dark:bg-ink-950/85 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-brand-500 dark:text-neon-cyan">
                Admin Operations
              </p>
              <p className="font-display text-base font-bold uppercase text-slate-900 dark:text-white">
                {currentTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggle}
              className="rounded-lg border border-transparent p-2 text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/5"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-white/10 dark:bg-ink-900">
              <Avatar user={{ username: admin?.name || 'Admin' }} size={28} online />
              <div className="hidden leading-tight sm:block">
                <p className="font-display text-xs font-bold text-slate-800 dark:text-white">{admin?.name}</p>
                <Badge tone="cyan" className="mt-0.5 text-[9px]">
                  {ROLE_LABELS[admin?.role] || admin?.role}
                </Badge>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
