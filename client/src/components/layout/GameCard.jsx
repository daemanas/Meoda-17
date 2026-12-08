import { Link } from 'react-router-dom';
import { Gamepad2, Play, Users } from 'lucide-react';
import { formatNumber } from '../../lib/format';

const GRADIENTS = [
  'from-brand-600 via-brand-500 to-neon-pink',
  'from-cyan-500 via-brand-500 to-brand-700',
  'from-emerald-500 via-cyan-500 to-brand-600',
  'from-pink-500 via-rose-500 to-amber-500',
];

function gradientFor(slug = '') {
  const sum = slug.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return GRADIENTS[sum % GRADIENTS.length];
}

export default function GameCard({ game }) {
  const players = game.supportedPlayers || {};
  const playerLabel = players.max > 1 ? `${players.min}-${players.max} players` : 'Single player';

  return (
    <Link
      to={`/games/${game.slug}`}
      className="group card card-hover relative flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {game.thumbnail?.url ? (
          <img
            src={game.thumbnail.url}
            alt={game.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradientFor(game.slug)}`}
          >
            <Gamepad2 size={44} className="text-white/80" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-ink-950 shadow-lg">
            <Play size={14} /> Play now
          </span>
        </span>
        {game.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-neon-pink/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-base font-semibold text-slate-900 dark:text-white">{game.name}</h3>
          {game.category?.name && (
            <span className="shrink-0 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-semibold text-brand-600 dark:text-brand-300">
              {game.category.name}
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {game.shortDescription || game.description || 'A free-to-play HTML5 game on MEODA-17.'}
        </p>
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Users size={12} /> {playerLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Gamepad2 size={12} /> {formatNumber(game.stats?.plays || 0)} plays
          </span>
        </div>
      </div>
    </Link>
  );
}
