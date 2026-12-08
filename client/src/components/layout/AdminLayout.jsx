import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Bell,
  ChevronLeft,
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  PanelsTopLeft,
  Settings2,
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

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, permission: PERMISSIONS.USERS_VIEW },
  { to: '/admin/games', label: 'Games', icon: Gamepad2, permission: PERMISSIONS.GAMES_VIEW },
  { to: '/admin/categories', label: 'Categories', icon: Tags, permission: PERMISSIONS.GAMES_VIEW },
  { to: '/admin/cms', label: 'Website CMS', icon: PanelsTopLeft, permission: PERMISSIONS.CMS_VIEW },
  { to: '/admin/banners', label: 'Banners', icon: Settings2, permission: PERMISSIONS.CMS_VIEW },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell, permission: PERMISSIONS.NOTIFICATIONS_SEND },
  { to: '/admin/messages', label: 'Messages', icon: Mail, permission: PERMISSIONS.MESSAGES_VIEW },
  { to: '/admin/admins', label: 'Admin accounts', icon: ShieldCheck, permission: PERMISSIONS.ADMINS_MANAGE },
  { to: '/admin/logs', label: 'Activity logs', icon: Activity, permission: PERMISSIONS.LOGS_VIEW },
];

export default function AdminLayout() {
  const { admin, can, logout } = useAdminAuth();
  const { isDark, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const links = NAV.filter((item) => can(item.permission));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/5 px-5">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-neon-pink text-white">
            <PanelsTopLeft size={17} />
          </span>
          <span className="font-display text-sm font-bold text-white">MEODA Admin</span>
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

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-brand-500/15 text-white shadow-inner'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/5 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ExternalLink size={18} /> View website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogOut size={18} /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-ink-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/5 bg-ink-900 lg:block">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative h-full w-64 animate-slide-in border-r border-white/5 bg-ink-900">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-xl dark:border-white/5 dark:bg-ink-950/85 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <p className="hidden text-sm font-medium text-slate-500 dark:text-slate-400 sm:block">
              Admin panel
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-white/10">
              <Avatar user={{ username: admin?.name || 'Admin' }} size={28} />
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-semibold text-slate-800 dark:text-white">{admin?.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {ROLE_LABELS[admin?.role] || admin?.role}
                </p>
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
