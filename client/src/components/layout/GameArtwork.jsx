import { useState } from 'react';
import { Gamepad2, Car, Puzzle, Trophy, Zap, Swords, Sparkles } from 'lucide-react';
import clsx from 'clsx';

const THEMES = [
  {
    bg: 'from-[#160b2e] via-[#1c103b] to-[#081326]',
    accent: '#8b5cf6',
    secondary: '#22d3ee',
    grid: 'rgba(139,92,246,0.18)',
  },
  {
    bg: 'from-[#071829] via-[#0e1b38] to-[#190c33]',
    accent: '#22d3ee',
    secondary: '#3b82f6',
    grid: 'rgba(34,211,238,0.16)',
  },
  {
    bg: 'from-[#1f0a24] via-[#140d2e] to-[#071422]',
    accent: '#ec4899',
    secondary: '#8b5cf6',
    grid: 'rgba(236,72,153,0.16)',
  },
  {
    bg: 'from-[#071d1b] via-[#0c1a30] to-[#1a1033]',
    accent: '#34d399',
    secondary: '#22d3ee',
    grid: 'rgba(52,211,153,0.16)',
  },
];

function hashString(str = '') {
  return str.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1), 0);
}

export function getCategoryIcon(slugOrName = '') {
  const key = String(slugOrName).toLowerCase();
  if (key.includes('rac') || key.includes('car') || key.includes('speed')) return Car;
  if (key.includes('puzz') || key.includes('block') || key.includes('logic')) return Puzzle;
  if (key.includes('board') || key.includes('strat') || key.includes('chess')) return Trophy;
  if (key.includes('act') || key.includes('fight') || key.includes('arena')) return Swords;
  if (key.includes('arc') || key.includes('reflex')) return Zap;
  if (key.includes('multi') || key.includes('casual')) return Sparkles;
  return Gamepad2;
}

/**
 * Renders Cloudinary/uploaded game thumbnail when valid, falling back cleanly
 * to bespoke futuristic procedural arena artwork if no image exists or fails to load.
 */
export default function GameArtwork({ game, className, imgClassName, iconSize = 42, showBadge = false }) {
  const [broken, setBroken] = useState(false);
  const url = game?.thumbnail?.url || game?.icon?.url;
  const seed = hashString(game?.slug || game?.name || 'meoda17');
  const theme = THEMES[seed % THEMES.length];
  const Icon = getCategoryIcon(game?.category?.slug || game?.category?.name || game?.slug);

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={game?.name || 'Game artwork'}
        loading="lazy"
        onError={() => setBroken(true)}
        className={clsx('h-full w-full object-cover', imgClassName, className)}
      />
    );
  }

  return (
    <div className={clsx('relative h-full w-full overflow-hidden bg-gradient-to-br', theme.bg, className)}>
      {/* Perspective cyber grid */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-80"
      >
        <defs>
          <radialGradient id={`glow-${seed}`} cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor={theme.accent} stopOpacity="0.38" />
            <stop offset="55%" stopColor={theme.secondary} stopOpacity="0.14" />
            <stop offset="100%" stopColor="#05050a" stopOpacity="0" />
          </radialGradient>
          <pattern id={`grid-${seed}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke={theme.grid} strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="400" height="250" fill={`url(#grid-${seed})`} />
        <rect width="400" height="250" fill={`url(#glow-${seed})`} />
        <circle cx="200" cy="115" r="76" fill="none" stroke={theme.secondary} strokeOpacity="0.28" strokeWidth="1" strokeDasharray="5 5" />
        <circle cx="200" cy="115" r="52" fill="none" stroke={theme.accent} strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M 40 215 L 145 155 L 255 155 L 360 215" fill="none" stroke={theme.secondary} strokeOpacity="0.28" strokeWidth="1.2" />
        <line x1="20" y1="30" x2="72" y2="30" stroke={theme.secondary} strokeOpacity="0.5" strokeWidth="1.5" />
        <line x1="20" y1="30" x2="20" y2="54" stroke={theme.secondary} strokeOpacity="0.5" strokeWidth="1.5" />
        <line x1="380" y1="220" x2="328" y2="220" stroke={theme.accent} strokeOpacity="0.5" strokeWidth="1.5" />
        <line x1="380" y1="220" x2="380" y2="196" stroke={theme.accent} strokeOpacity="0.5" strokeWidth="1.5" />
      </svg>

      <div className="relative flex h-full w-full flex-col items-center justify-center p-4 text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-ink-950/65 shadow-lg backdrop-blur-sm"
          style={{ boxShadow: `0 0 28px -8px ${theme.accent}` }}
        >
          <Icon size={iconSize} style={{ color: theme.secondary }} />
        </div>
        {showBadge && game?.name && (
          <span className="mt-3 font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
            {game.name}
          </span>
        )}
      </div>
    </div>
  );
}
