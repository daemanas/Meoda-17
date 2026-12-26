import { Link } from 'react-router-dom';
import { ShieldCheck, Zap } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';
import Logo from './Logo';

const EXPLORE_LINKS = [
  { to: '/games', label: 'Explore Games' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/custom-room', label: 'Custom Rooms' },
  { to: '/about', label: 'About Platform' },
];

const LEGAL_LINKS = [
  { to: '/contact', label: 'Support & Contact' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/admin/login', label: 'Admin Portal' },
];

const SOCIALS = [
  ['discord', 'Discord'],
  ['twitter', 'X / Twitter'],
  ['youtube', 'YouTube'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
];

export default function Footer() {
  const { settings } = useSite();
  const socials = SOCIALS.filter(([key]) => settings.social?.[key]);
  const customLinks = (settings.footer?.links || []).filter((l) => l.label && l.url);

  return (
    <footer className="relative mt-20 border-t border-slate-200 bg-white dark:border-white/[0.07] dark:bg-ink-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {settings.about?.body ||
                'Next-generation free-to-play HTML5 gaming platform. Server-validated leaderboards, real-time presence, and zero paywalls.'}
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map(([key, label]) => (
                  <a
                    key={key}
                    href={settings.social[key]}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-600 transition hover:border-brand-500 hover:text-brand-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-900 dark:text-white">
              Arena
            </h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-neon-cyan"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-neon-cyan"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {customLinks.map((link, idx) => (
                <li key={`${link.url}-${idx}`}>
                  <a
                    href={link.url}
                    className="text-sm text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-neon-cyan"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-900 dark:text-white">
              Transmission
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
              {settings.contact?.email && <li className="truncate">{settings.contact.email}</li>}
              {settings.contact?.phone && <li>{settings.contact.phone}</li>}
              {settings.contact?.address && <li>{settings.contact.address}</li>}
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-brand-600 hover:underline dark:text-neon-cyan"
                >
                  Open Comms →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-white/[0.06] sm:flex-row">
          <p>{settings.footer?.text || `© ${new Date().getFullYear()} MEODA-17. All rights reserved.`}</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-hud text-[10px] uppercase tracking-wider text-slate-400">
              <ShieldCheck size={13} className="text-emerald-400" /> Fair-Play Verified
            </span>
            <span className="inline-flex items-center gap-1.5 font-hud text-[10px] uppercase tracking-wider text-slate-400">
              <Zap size={13} className="text-neon-cyan" /> 100% Free-To-Play
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
