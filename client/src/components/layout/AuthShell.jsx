import { Link } from 'react-router-dom';
import { Gamepad2, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';
import Logo from './Logo';

const POINTS = [
  { icon: Sparkles, text: 'Every game is free to play — no payments or deposits.' },
  { icon: Trophy, text: 'Server-validated scores and live leaderboards.' },
  { icon: ShieldCheck, text: 'Secure sessions with hashed passwords and JWT auth.' },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  const { settings } = useSite();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-ink-950">
      <div className="container-page grid min-h-[calc(100vh-4rem)] items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-neon-pink p-10 text-white lg:block">
          <div className="absolute inset-0 bg-grid-faint bg-[size:42px_42px] opacity-20" />
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex h-full flex-col">
            <div className="inline-flex w-fit rounded-2xl bg-white/10 p-2.5 backdrop-blur">
              <Gamepad2 size={24} />
            </div>
            <h2 className="mt-6 font-display text-3xl font-bold leading-tight">
              {settings.tagline || 'Play. Compete. Level up.'}
            </h2>
            <p className="mt-3 max-w-sm text-sm text-white/80">
              Join {settings.siteName || 'MEODA-17'} and jump straight into the games. Accounts are free — no card required.
            </p>
            <ul className="mt-8 space-y-4">
              {POINTS.map((point) => (
                <li key={point.text} className="flex items-start gap-3 text-sm text-white/85">
                  <span className="mt-0.5 rounded-lg bg-white/10 p-1.5">
                    <point.icon size={15} />
                  </span>
                  {point.text}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-10">
              <Link to="/games" className="text-sm font-semibold underline-offset-4 hover:underline">
                Browse the game library →
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <div className="card p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
            <div className="mt-6">{children}</div>
            {footer && <div className="mt-6 border-t border-slate-100 pt-5 text-sm dark:border-white/5">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
