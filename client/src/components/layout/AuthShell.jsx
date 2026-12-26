import { Link } from 'react-router-dom';
import { ArrowLeft, Gamepad2, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';
import Logo from './Logo';

const POINTS = [
  { icon: Sparkles, text: 'Every game is free to play — zero paywalls or deposits.' },
  { icon: Trophy, text: 'Server-validated high scores and live leaderboards.' },
  { icon: ShieldCheck, text: 'Protected sessions with JWT auth and fair-play checks.' },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  const { settings } = useSite();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-ink-950">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-cyber-radial opacity-70 dark:opacity-100" />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-grid-faint bg-[size:56px_56px] opacity-40 dark:opacity-80" />

      <div className="container-page flex min-h-screen flex-col justify-center py-10">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-neon-cyan"
          >
            <ArrowLeft size={15} /> Back to Arena
          </Link>
        </div>

        <div className="grid items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-ink-900/90 lg:grid-cols-[1.05fr_1fr]">
          {/* Left Gaming Artwork Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-10 text-white lg:flex">
            <div className="pointer-events-none absolute inset-0">
              {settings.hero?.backgroundImage && (
                <img
                  src={settings.hero.backgroundImage}
                  alt=""
                  className="h-full w-full object-cover opacity-25 mix-blend-luminosity"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-br from-ink-950/90 via-[#150e36]/85 to-ink-950/95" />
              <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand-600/30 blur-[110px]" />
              <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-neon-cyan/20 blur-[110px]" />
              <svg
                aria-hidden="true"
                viewBox="0 0 600 600"
                className="absolute inset-0 h-full w-full opacity-30"
              >
                <circle cx="480" cy="140" r="140" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="6 6" />
                <circle cx="480" cy="140" r="95" fill="none" stroke="#8b5cf6" strokeWidth="1.5" />
                <path d="M0 520 L300 380 L600 520" fill="none" stroke="#22d3ee" strokeWidth="1" />
                <path d="M0 580 L300 420 L600 580" fill="none" stroke="#7c3aed" strokeWidth="1" />
              </svg>
            </div>

            <div className="relative">
              <span className="hud-tag">
                <Gamepad2 size={12} /> {settings.siteName || 'MEODA-17'} Network
              </span>
              <h2 className="mt-6 font-display text-4xl font-bold uppercase leading-[1.08] tracking-tight text-white">
                {settings.tagline || 'Play. Compete. Level Up.'}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                Sign in to launch instant HTML5 arena games, save personal bests, and squad up with friends.
              </p>
            </div>

            <ul className="relative my-8 space-y-4">
              {POINTS.map((point) => (
                <li
                  key={point.text}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-sm text-slate-200 backdrop-blur-sm"
                >
                  <span className="mt-0.5 rounded-lg bg-neon-cyan/15 p-1.5 text-neon-cyan">
                    <point.icon size={15} />
                  </span>
                  <span>{point.text}</span>
                </li>
              ))}
            </ul>

            <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
              <span>Server-Validated Leaderboards</span>
              <Link to="/leaderboard" className="font-display font-bold uppercase tracking-wider text-neon-cyan hover:underline">
                View Rankings →
              </Link>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>
              {subtitle && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
              <div className="mt-6">{children}</div>
              {footer && (
                <div className="mt-6 border-t border-slate-100 pt-5 text-sm dark:border-white/[0.07]">{footer}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
