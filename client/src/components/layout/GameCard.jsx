import { Link } from 'react-router-dom';
import { Flame, Gamepad2, Heart, Play, Sparkles, Users } from 'lucide-react';
import clsx from 'clsx';
import { formatNumber } from '../../lib/format';
import GameArtwork from './GameArtwork';

export default function GameCard({ game, rank, badgeLabel, className, isFavorited, onToggleFavorite }) {
  const players = game.supportedPlayers || {};
  const playerLabel = players.max > 1 ? `${players.min}-${players.max}P` : '1P';

  return (
    <div
      className={clsx(
        'group card-gaming card-hover relative flex flex-col',
        className
      )}
    >
      <Link to={`/games/${game.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-ink-950">
        <GameArtwork
          game={game}
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Atmospheric dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

        {/* Top-left rank / featured badge */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {rank && (
            <span className="inline-flex items-center gap-1 rounded-md border border-neon-cyan/40 bg-ink-950/85 px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-wider text-neon-cyan backdrop-blur-md">
              <Flame size={11} /> #{rank}
            </span>
          )}
          {badgeLabel ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-brand-400/40 bg-brand-600/85 px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
              <Sparkles size={10} /> {badgeLabel}
            </span>
          ) : game.featured ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-brand-400/40 bg-brand-600/85 px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
              Featured
            </span>
          ) : null}
        </div>

        {/* Category tag top-right */}
        {game.category?.name && (
          <span
            className="absolute right-3 top-3 rounded-md border border-white/15 bg-ink-950/80 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-wider text-slate-100 backdrop-blur-md"
            style={game.category?.color ? { borderColor: `${game.category.color}66` } : undefined}
          >
            {game.category.name}
          </span>
        )}

        {/* Bottom HUD overlay + Play Now reveal */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3.5">
          <div className="flex items-center gap-3 font-hud text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Users size={12} className="text-neon-cyan" /> {playerLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <Gamepad2 size={12} className="text-brand-400" /> {formatNumber(game.stats?.plays || 0)}
            </span>
          </div>

          <span className="inline-flex translate-y-1 items-center gap-1.5 rounded-md bg-gradient-to-r from-brand-500 to-neon-blue px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-white opacity-90 shadow-glow transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Play size={12} className="fill-current" /> Play Now
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/games/${game.slug}`} className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-brand-500 dark:text-white dark:group-hover:text-neon-cyan">
              {game.name}
            </h3>
          </Link>
          {typeof onToggleFavorite === 'function' && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(game);
              }}
              className={clsx(
                'rounded-md p-1.5 transition',
                isFavorited
                  ? 'bg-rose-500/15 text-rose-500'
                  : 'text-slate-400 hover:bg-white/5 hover:text-rose-400'
              )}
              aria-label={isFavorited ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
            >
              <Heart size={15} className={isFavorited ? 'fill-current' : ''} />
            </button>
          )}
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {game.shortDescription || game.description || 'Instant browser HTML5 arena title on MEODA-17.'}
        </p>

        {game.tags?.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
            {game.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-slate-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
