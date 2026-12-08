import { Link } from 'react-router-dom';
import { Megaphone, X } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../contexts/SiteContext';

const TONES = {
  info: 'bg-brand-600 text-white',
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-500 text-ink-950',
};

export default function AnnouncementBar() {
  const { settings } = useSite();
  const [dismissed, setDismissed] = useState(false);
  const announcement = settings.announcement;

  if (!announcement?.enabled || !announcement.message || dismissed) return null;

  return (
    <div className={`relative ${TONES[announcement.level] || TONES.info}`}>
      <div className="container-page flex items-center justify-center gap-2 py-2 pr-8 text-center text-xs font-medium sm:text-sm">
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
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 opacity-70 transition hover:opacity-100"
        aria-label="Dismiss announcement"
      >
        <X size={14} />
      </button>
    </div>
  );
}
