import { Link } from 'react-router-dom';
import { useSite } from '../../contexts/SiteContext';

export default function Logo({ to = '/', compact = false }) {
  const { settings } = useSite();

  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      {settings.logo?.url ? (
        <img src={settings.logo.url} alt={settings.siteName} className="h-9 w-9 rounded-lg object-contain" />
      ) : (
        <span className="chamfer-sm relative inline-flex h-9 w-9 items-center justify-center bg-gradient-to-br from-brand-500 via-brand-600 to-neon-cyan p-[1px] shadow-glow transition-transform duration-300 group-hover:scale-105">
          <span className="chamfer-sm flex h-full w-full items-center justify-center bg-ink-950">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M4 17V7l4.5 5L13 7v10M16 9h4l-2 8"
                stroke="url(#meodaLogoGrad)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="meodaLogoGrad" x1="4" y1="7" x2="20" y2="17" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#22d3ee" />
                  <stop offset="1" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
          </span>
        </span>
      )}
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-hud text-base font-extrabold tracking-[0.14em] text-slate-900 dark:text-white">
            {settings.siteName || 'MEODA-17'}
          </span>
          <span className="mt-0.5 font-hud text-[9px] font-semibold uppercase tracking-[0.26em] text-brand-500 dark:text-neon-cyan">
            ARENA NETWORK
          </span>
        </div>
      )}
    </Link>
  );
}
