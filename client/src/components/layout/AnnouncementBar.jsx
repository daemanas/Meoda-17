import { Link } from 'react-router-dom';
import { Megaphone, X } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../contexts/SiteContext';

const TONES = {
  info: 'border-brand-500/30 bg-gradient-to-r from-brand-700 via-brand-600 to-neon-blue text-white',
  success: 'border-emerald-500/30 bg-gradient-to-r from-emerald-700 to-cyan-700 text-white',
  warning: 'border-amber-500/30 bg-gradient-to-r from-amber-500 to-orange-500 text-ink-950',
};

export default function AnnouncementBar() {
  const { settings } = useSite();
  const [dismissed, setDismissed] = useState(false);
  const announcement = settings.announcement;

  if (!announcement?.enabled || !announcement.message || dismissed) return null;

  return (
    <div className={`relative border-b ${TONES[announcement.level] || TONES.info}`}>
      <div className="container-page flex items-center justify-center gap-2 py-2 pr-8 text-center font-display text-xs font-bold tracking-wide sm:text-sm">
        <Megaphone size={14} className="shrink-0" />
        {announcement.link ? (
          <Link to={announcement.link} className="hover:underline">
            {announcement.message}
          </Link>
        ) : (
          <span>{announcement.message}</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 opacity-75 transition hover:opacity-100"
        aria-label="Dismiss announcement"
      >
        <X size={14} />
      </button>
    </div>
  );
}
