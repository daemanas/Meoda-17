import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Radio,
  Settings,
  ShieldCheck,
  Sun,
  Swords,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useSite } from '../../contexts/SiteContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Avatar, Button } from '../ui';
import { getCategoryIcon } from './GameArtwork';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread, onlineCount } = useSocket();
  const { categories } = useSite();
  const { isDark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);
  const catRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
    setCatOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
      if (catRef.current && !catRef.current.contains(event.target)) setCatOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    clsx(
      'relative flex items-center gap-1.5 rounded-lg px-3 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors',
      isActive
        ? 'text-brand-600 dark:text-neon-cyan'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
    );

  return (
    <header
      className={clsx(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled
          ? 'border-b border-slate-200/80 bg-white/90 shadow-lg backdrop-blur-xl dark:border-white/[0.08] dark:bg-ink-950/90'
          : 'border-b border-slate-200/50 bg-white/75 backdrop-blur-lg dark:border-white/[0.05] dark:bg-ink-950/70'
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            {({ isActive }) => (
              <>
                <span>Home</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan" />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/games" className={navLinkClass}>
            {({ isActive }) => (
              <>
                <Gamepad2 size={15} />
                <span>Explore Games</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan" />
                )}
              </>
            )}
          </NavLink>

          <div
            ref={catRef}
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((o) => !o)}
              className="flex items-center gap-1 rounded-lg px-3 py-2 font-display text-sm font-bold uppercase tracking-wider text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              aria-expanded={catOpen}
            >
              <span>Categories</span>
              <ChevronDown size={14} className={clsx('transition-transform duration-200', catOpen && 'rotate-180')} />
            </button>

            <AnimatePresence>
              {catOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full w-64 pt-1.5"
                >
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-ink-900">
                    <div className="mb-1 px-2.5 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      Game Genres
                    </div>
                    {categories.length ? (
                      <div className="space-y-0.5">
                        {categories.map((cat) => {
                          const Icon = getCategoryIcon(cat.slug || cat.name);
                          return (
                            <Link
                              key={cat._id || cat.slug}
                              to={`/games?category=${cat.slug}`}
                              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                            >
                              <span
                                className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                                style={{ backgroundColor: cat.color || '#7c3aed' }}
                              >
                                <Icon size={14} />
                              </span>
                              <span className="truncate font-display font-bold">{cat.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <Link
                        to="/games"
                        className="block rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-white/5"
                      >
                        Browse all games
                      </Link>
                    )}
                    <div className="mt-1.5 border-t border-slate-100 pt-1.5 dark:border-white/[0.06]">
                      <Link
                        to="/games"
                        className="block rounded-lg px-2.5 py-1.5 text-center font-hud text-[10px] font-bold uppercase tracking-wider text-brand-500 hover:bg-brand-500/10 dark:text-neon-cyan"
                      >
                        View Full Catalog →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/leaderboard" className={navLinkClass}>
            {({ isActive }) => (
              <>
                <Trophy size={15} />
                <span>Leaderboard</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan" />
                )}
              </>
            )}
          </NavLink>

          {user && (
            <>
              <NavLink to="/friends" className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    <Users size={15} />
                    <span>Friends</span>
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan" />
                    )}
                  </>
                )}
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    <LayoutDashboard size={15} />
                    <span>Dashboard</span>
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-brand-500 to-neon-cyan" />
                    )}
                  </>
                )}
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {onlineCount > 0 && (
            <div className="hidden items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-hud text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 xl:flex">
              <Radio size={12} className="animate-pulse" />
              <span>{onlineCount} Online</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggle}
            className="rounded-lg border border-transparent p-2 text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.05] dark:hover:text-white"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {user ? (
            <>
              <Link
                to="/notifications"
                className="relative rounded-lg border border-transparent p-2 text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.05] dark:hover:text-neon-cyan"
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-neon-pink px-1 font-hud text-[9px] font-bold text-white shadow-glow">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-100/80 py-1 pl-1 pr-2.5 transition hover:border-brand-400 dark:border-white/10 dark:bg-ink-900 dark:hover:border-neon-cyan/50"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                >
                  <Avatar user={user} size={30} online />
                  <span className="hidden max-w-[100px] truncate font-display text-sm font-bold text-slate-800 dark:text-white sm:block">
                    {user.username}
                  </span>
                  <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-2xl dark:border-white/15 dark:bg-ink-900"
                    >
                      <div className="border-b border-slate-100 px-4 py-3 dark:border-white/[0.07]">
                        <p className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                          {user.username}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <User size={15} className="text-brand-400" /> My Profile
                        </Link>
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <LayoutDashboard size={15} className="text-neon-cyan" /> Player Dashboard
                        </Link>
                        <Link
                          to="/friends"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <Users size={15} className="text-neon-blue" /> Friends
                        </Link>
                        <Link
                          to="/custom-room"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <Swords size={15} className="text-emerald-400" /> Custom Room
                        </Link>
                        <Link
                          to="/settings"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <Settings size={15} className="text-slate-400" /> Settings
                        </Link>
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                        >
                          <ShieldCheck size={15} className="text-amber-400" /> Admin Panel
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-medium text-rose-500 transition hover:bg-rose-50 dark:border-white/[0.07] dark:hover:bg-rose-500/10"
                      >
                        <LogOut size={15} /> Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Join Arena</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-slate-200 bg-white dark:border-white/[0.07] dark:bg-ink-950 lg:hidden"
          >
            <nav className="container-page flex flex-col gap-1 py-4">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  clsx(
                    'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                    isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                  )
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/games"
                className={({ isActive }) =>
                  clsx(
                    'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                    isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                  )
                }
              >
                Explore Games
              </NavLink>
              <NavLink
                to="/leaderboard"
                className={({ isActive }) =>
                  clsx(
                    'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                    isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                  )
                }
              >
                Leaderboard
              </NavLink>

              {categories.length > 0 && (
                <div className="my-1 border-y border-slate-100 py-2 dark:border-white/[0.06]">
                  <p className="px-3 pb-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id || cat.slug}
                        to={`/games?category=${cat.slug}`}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:text-slate-300"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {user ? (
                <>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      clsx(
                        'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                        isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                      )
                    }
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/friends"
                    className={({ isActive }) =>
                      clsx(
                        'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                        isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                      )
                    }
                  >
                    Friends
                  </NavLink>
                  <NavLink
                    to="/notifications"
                    className={({ isActive }) =>
                      clsx(
                        'rounded-lg px-3 py-2.5 font-display text-sm font-bold uppercase tracking-wider',
                        isActive ? 'bg-brand-500/15 text-brand-500 dark:text-neon-cyan' : 'text-slate-700 dark:text-slate-300'
                      )
                    }
                  >
                    Notifications {unread > 0 ? `(${unread})` : ''}
                  </NavLink>
                </>
              ) : (
                <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.07]">
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button className="w-full" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
