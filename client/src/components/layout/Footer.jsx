import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';
import Logo from './Logo';

const LINKS = [
  { to: '/games', label: 'Games' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
];

const SOCIALS = [
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['twitter', 'X / Twitter'],
  ['youtube', 'YouTube'],
  ['discord', 'Discord'],
];

export default function Footer() {
  const { settings } = useSite();
  const socials = SOCIALS.filter(([key]) => settings.social?.[key]);

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-white/5 dark:bg-ink-950">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {settings.about?.body || 'Free-to-play HTML5 games, leaderboards and friends. No payments, no barriers — just play.'}
            </p>
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map(([key, label]) => (
                  <a
                    key={key}
                    href={settings.social[key]}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-slate-300"
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Explore</h3>
            <ul className="mt-3 space-y-2">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Get in touch</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              {settings.contact?.email && <li>{settings.contact.email}</li>}
              {settings.contact?.phone && <li>{settings.contact.phone}</li>}
              {settings.contact?.address && <li>{settings.contact.address}</li>}
              <li className="pt-2">
                <Link to="/contact" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
                  Send us a message →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 dark:border-white/5 sm:flex-row">
          <p>{settings.footer?.text || `© ${new Date().getFullYear()} MEODA-17. All rights reserved.`}</p>
          <p className="inline-flex items-center gap-1.5">
            Built with <Heart size={12} className="text-neon-pink" /> for players
          </p>
        </div>
      </div>
    </footer>
  );
}
