import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';

export default function Logo({ to = '/', compact = false }) {
  const { settings } = useSite();

  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      {settings.logo?.url ? (
        <img src={settings.logo.url} alt={settings.siteName} className="h-9 w-9 rounded-xl object-contain" />
      ) : (
        <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-neon-pink text-white shadow-glow">
          <Gamepad2 size={19} />
        </span>
      )}
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          {settings.siteName || 'MEODA-17'}
        </span>
      )}
    </Link>
  );
}
