import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Gamepad2,
  Medal,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import api, { getErrorMessage } from '../lib/api';
import { mergeSections, useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { formatDate, formatNumber } from '../lib/format';
import { Avatar, Badge, Button, Card, SectionHeading, Skeleton } from '../components/ui';
import { Reveal, StaggerGrid, StaggerItem } from '../components/ui/Motion';
import GameCard from '../components/layout/GameCard';
import GameArtwork, { getCategoryIcon } from '../components/layout/GameArtwork';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Users,
    title: 'Create Your Profile',
    text: 'Register free in seconds. No payment gateways, no deposits — every title is unlocked from day one.',
  },
  {
    step: '02',
    icon: Gamepad2,
    title: 'Launch In Browser',
    text: 'Jump directly into instant HTML5 games on desktop or mobile with zero downloads or installers.',
  },
  {
    step: '03',
    icon: Trophy,
    title: 'Dominate Rankings',
    text: 'Every run is validated server-side via the MEODA-17 SDK and ranked live across global leaderboards.',
  },
];

function CtaAction({ cta, variant = 'primary', size = 'lg', className, children }) {
  const url = cta?.url || '/games';
  if (url.startsWith('#')) {
    return (
      <a
        href={url}
        onClick={(e) => {
          const target = document.querySelector(url);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      >
        <Button variant={variant} size={size} className={className}>
          {children}
        </Button>
      </a>
    );
  }
  return (
    <Link to={url}>
      <Button variant={variant} size={size} className={className}>
        {children}
      </Button>
    </Link>
  );
}

export default function HomePage() {
  const { settings, categories } = useSite();
  const { user, refresh: refreshUser } = useAuth();
  const { onlineCount } = useSocket();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const trendingRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get('/games/home')
      .then(({ data: res }) => {
        if (active) setData(res.data);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const hero = settings.hero || {};
  const featured = data?.featured || [];
  const popular = data?.popular || [];
  const recent = data?.recent || [];
  const banners = data?.banners || [];
  const leaderboard = data?.leaderboard || [];
  const highlights = data?.highlights || {};

  const spotlightGames = useMemo(() => {
    const map = new Map();
    [...featured, ...popular, ...recent].forEach((g) => map.set(g._id || g.slug, g));
    return Array.from(map.values()).slice(0, 4);
  }, [featured, popular, recent]);

  const activeSpotlight = spotlightGames[spotlightIndex] || spotlightGames[0] || null;
  const heroBg = hero.backgroundImage || banners[0]?.image?.url || null;

  const favoriteIds = useMemo(
    () => new Set((user?.favoriteGames || []).map((id) => String(id?._id || id))),
    [user?.favoriteGames]
  );

  const toggleFavorite = async (game) => {
    if (!user) {
      toast.info('Sign in to save favorite games.');
      return;
    }
    try {
      const res = await api.post(`/users/favorites/${game._id}`);
      await refreshUser();
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorites.'));
    }
  };

  const orderedSections = useMemo(() => mergeSections(settings.sections), [settings.sections]);
  const isVisible = (key) => {
    const found = orderedSections.find((s) => s.key === key);
    return found ? found.visible !== false : true;
  };

  const scrollTrending = (dir) => {
    if (!trendingRef.current) return;
    trendingRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <div className="pb-6">
      {/* HERO SECTION */}
      {isVisible('hero') && (
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-ink-950 text-white dark:border-white/[0.07]">
          {/* Atmospheric artwork / cyber lighting */}
          <div className="pointer-events-none absolute inset-0">
            {heroBg && (
              <img
                src={heroBg}
                alt=""
                className="h-full w-full object-cover opacity-30 mix-blend-luminosity"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-950/85 to-[#0b0d21]/90" />
            <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-600/25 blur-[130px]" />
            <div className="absolute right-0 top-10 h-96 w-96 rounded-full bg-neon-cyan/15 blur-[130px]" />
            <div className="absolute bottom-0 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-neon-blue/15 blur-[120px]" />
            {/* Cyber vector perspective horizon */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 520"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-25"
            >
              <path d="M0 440 L720 310 L1440 440" fill="none" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.4" />
              <path d="M0 500 L720 340 L1440 500" fill="none" stroke="#8b5cf6" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="720" y1="0" x2="720" y2="520" stroke="#7c3aed" strokeWidth="0.8" strokeOpacity="0.25" />
            </svg>
          </div>

          <div className="container-page relative grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hud-tag border-neon-cyan/35 bg-neon-cyan/10 text-neon-cyan">
                <Radio size={12} className="animate-pulse" />
                <span>Next-Gen HTML5 Arena · 100% Free-To-Play</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold uppercase leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {hero.title || 'Enter The MEODA-17 Arena'}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {hero.subtitle ||
                  'Compete in high-velocity HTML5 games, lock in server-verified high scores, and climb the live leaderboards.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <CtaAction cta={hero.primaryCta} size="lg" className="group">
                  <span>{hero.primaryCta?.label || 'Explore Games'}</span>
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </CtaAction>

                <CtaAction
                  cta={
                    hero.secondaryCta?.url && hero.secondaryCta.url !== '/register'
                      ? hero.secondaryCta
                      : { label: 'Discover More', url: '#featured' }
                  }
                  variant="outline"
                  size="lg"
                  className="border-white/20 text-white hover:border-neon-cyan hover:text-neon-cyan"
                >
                  <span>
                    {hero.secondaryCta?.label && hero.secondaryCta.label !== 'Create Account'
                      ? hero.secondaryCta.label
                      : 'Discover More'}
                  </span>
                </CtaAction>
              </div>

              {/* Telemetry Metrics Bar */}
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {[
                  {
                    label: 'Live Titles',
                    value: formatNumber(highlights.totalGames ?? spotlightGames.length),
                  },
                  {
                    label: 'Total Plays',
                    value: formatNumber(highlights.totalPlays ?? 0),
                  },
                  {
                    label: 'Online Now',
                    value: formatNumber(onlineCount),
                    live: true,
                  },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="flex items-center gap-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {stat.live && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                      {stat.label}
                    </dt>
                    <dd className="mt-1.5 font-hud text-2xl font-bold text-white sm:text-3xl">
                      {loading ? <Skeleton className="h-8 w-16 bg-white/10" /> : stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            {/* Featured Game Spotlight Deck */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="pointer-events-none absolute -inset-4 rounded-2xl bg-gradient-to-tr from-brand-500/20 via-transparent to-neon-cyan/20 blur-2xl" />
              {loading ? (
                <Skeleton className="aspect-[16/11] w-full rounded-xl bg-white/10" />
              ) : activeSpotlight ? (
                <div className="relative overflow-hidden rounded-xl border border-white/15 bg-ink-900/90 shadow-2xl">
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-neon-cyan to-transparent" />
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <GameArtwork game={activeSpotlight} />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/45 to-transparent" />

                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="hud-tag border-neon-cyan/40 bg-ink-950/85 text-neon-cyan backdrop-blur-md">
                        <Sparkles size={11} /> Featured Spotlight
                      </span>
                      {activeSpotlight.category?.name && (
                        <span className="rounded-md border border-white/15 bg-ink-950/80 px-2.5 py-1 font-display text-xs font-bold uppercase text-white backdrop-blur-md">
                          {activeSpotlight.category.name}
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <h2 className="font-display text-2xl font-bold uppercase text-white sm:text-3xl">
                        {activeSpotlight.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 max-w-lg text-xs text-slate-300 sm:text-sm">
                        {activeSpotlight.shortDescription || activeSpotlight.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-4 font-hud text-[11px] uppercase tracking-wider text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Gamepad2 size={14} className="text-neon-cyan" />{' '}
                            {formatNumber(activeSpotlight.stats?.plays || 0)} plays
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Users size={14} className="text-brand-400" />{' '}
                            {(activeSpotlight.supportedPlayers?.max || 1) > 1
                              ? `${activeSpotlight.supportedPlayers.min}-${activeSpotlight.supportedPlayers.max}P`
                              : 'Solo'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link to={`/games/${activeSpotlight.slug}`}>
                            <Button variant="outline" size="sm" className="border-white/20 text-white">
                              Details
                            </Button>
                          </Link>
                          <Link to={`/play/${activeSpotlight.slug}`}>
                            <Button variant="cyan" size="sm">
                              <Play size={14} className="fill-current" /> Play Now
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>

                  {spotlightGames.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 border-t border-white/10 bg-ink-950/90 p-2.5">
                      {spotlightGames.map((item, idx) => (
                        <button
                          key={item._id || item.slug}
                          type="button"
                          onClick={() => setSpotlightIndex(idx)}
                          className={clsx(
                            'group relative overflow-hidden rounded-lg border p-1.5 text-left transition',
                            idx === spotlightIndex
                              ? 'border-neon-cyan bg-neon-cyan/10'
                              : 'border-white/5 bg-white/[0.02] hover:border-white/20'
                          )}
                        >
                          <div className="aspect-[16/9] overflow-hidden rounded">
                            <GameArtwork game={item} iconSize={18} />
                          </div>
                          <p className="mt-1 truncate font-display text-[11px] font-bold text-white">
                            {item.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="card-gaming flex aspect-[16/10] items-center justify-center p-8 text-center">
                  <div>
                    <Gamepad2 size={44} className="mx-auto text-neon-cyan" />
                    <p className="mt-3 font-display text-lg font-bold uppercase text-white">
                      Arena Ready
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Publish games from the Admin Panel to showcase them here.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* MAIN HOMEPAGE SECTIONS */}
      <div className="container-page mt-12 space-y-20">
        {/* Promotional Banners from CMS */}
        {banners.length > 0 && (
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2">
              {banners.slice(0, 2).map((banner) => (
                <Link
                  key={banner._id}
                  to={banner.link || '/games'}
                  className="group relative flex min-h-[150px] items-center overflow-hidden rounded-xl border border-white/10 bg-ink-900 p-6 transition hover:border-neon-cyan/50"
                >
                  {banner.image?.url && (
                    <img
                      src={banner.image.url}
                      alt={banner.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-transparent" />
                  <div className="relative z-10 max-w-md">
                    <span className="hud-tag mb-2">Arena Event</span>
                    <h3 className="font-display text-xl font-bold uppercase text-white sm:text-2xl">
                      {banner.title}
                    </h3>
                    {banner.subtitle && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-300 sm:text-sm">{banner.subtitle}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        {/* FEATURED GAMES */}
        {isVisible('featured') && (
          <section id="featured" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Hand-Picked Arena"
              title="Featured Games"
              description="Curated competitive titles ready for instant browser launch."
              action={
                <Link to="/games">
                  <Button variant="outline" size="sm">
                    Explore Catalog <ArrowRight size={14} />
                  </Button>
                </Link>
              }
            />
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-72" />
                ))}
              </div>
            ) : featured.length ? (
              <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(0, 8).map((game) => (
                  <StaggerItem key={game._id || game.slug}>
                    <GameCard
                      game={game}
                      isFavorited={favoriteIds.has(String(game._id))}
                      onToggleFavorite={user ? toggleFavorite : undefined}
                    />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <Card className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Featured games are being queued. Browse the full library in the meantime.
              </Card>
            )}
          </section>
        )}

        {/* GAME CATEGORIES */}
        {isVisible('categories') && categories.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Select Your Genre"
              title="Game Categories"
              description="Filter the arena by genre and playstyle."
            />
            <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => {
                const Icon = getCategoryIcon(category.slug || category.name);
                const color = category.color || '#7c3aed';
                return (
                  <StaggerItem key={category._id || category.slug}>
                    <Link
                      to={`/games?category=${category.slug}`}
                      className="group card-gaming card-hover flex items-center justify-between gap-4 p-5"
                    >
                      <div
                        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-45"
                        style={{ backgroundColor: color }}
                      />
                      <div className="relative min-w-0">
                        <p className="font-display text-xl font-bold uppercase tracking-tight text-slate-900 transition-colors group-hover:text-brand-500 dark:text-white dark:group-hover:text-neon-cyan">
                          {category.name}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {category.description || 'Browse competitive titles'}
                        </p>
                      </div>
                      <span
                        className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                        style={{
                          background: `linear-gradient(135deg, ${color}, #0e111f)`,
                          boxShadow: `0 0 24px -8px ${color}`,
                        }}
                      >
                        <Icon size={20} />
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </section>
        )}

        {/* TRENDING / POPULAR GAMES — HORIZONTAL SHOWCASE */}
        {isVisible('popular') && (popular.length > 0 || loading) && (
          <section>
            <SectionHeading
              eyebrow="Live Play Velocity"
              title="Trending Now"
              description="Most-played games ranked by real match counts."
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollTrending(-1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-500 hover:text-brand-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
                    aria-label="Scroll trending left"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTrending(1)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-500 hover:text-brand-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
                    aria-label="Scroll trending right"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <Link to="/games?sort=popular" className="hidden sm:block">
                    <Button variant="ghost" size="sm">
                      All Popular <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              }
            />

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-72" />
                ))}
              </div>
            ) : (
              <div
                ref={trendingRef}
                className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
              >
                {popular.slice(0, 8).map((game, index) => (
                  <div
                    key={game._id || game.slug}
                    className="w-[82vw] shrink-0 snap-start sm:w-[320px] lg:w-[310px]"
                  >
                    <GameCard
                      game={game}
                      rank={index + 1}
                      badgeLabel={index < 3 ? 'Trending' : undefined}
                      isFavorited={favoriteIds.has(String(game._id))}
                      onToggleFavorite={user ? toggleFavorite : undefined}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* RECENTLY ADDED GAMES */}
        {isVisible('recent') && recent.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Fresh Deployments"
              title="Recently Added"
              description="Newest titles launched into the MEODA-17 library."
              action={
                <Link to="/games?sort=newest">
                  <Button variant="outline" size="sm">
                    View Newest <ArrowRight size={14} />
                  </Button>
                </Link>
              }
            />
            <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recent.slice(0, 4).map((game) => (
                <StaggerItem key={game._id || game.slug}>
                  <GameCard
                    game={game}
                    badgeLabel="New"
                    isFavorited={favoriteIds.has(String(game._id))}
                    onToggleFavorite={user ? toggleFavorite : undefined}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* LEADERBOARD PREVIEW */}
        {isVisible('leaderboard') && (
          <section>
            <SectionHeading
              eyebrow="Top Competitors"
              title="Global Leaderboard"
              description="Combined high scores verified across all arena games."
              action={
                <Link to="/leaderboard">
                  <Button variant="outline" size="sm">
                    Full Rankings <ArrowRight size={14} />
                  </Button>
                </Link>
              }
            />
            <Reveal>
              <Card className="overflow-hidden">
                {loading ? (
                  <div className="space-y-2 p-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-14" />
                    ))}
                  </div>
                ) : leaderboard.length ? (
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {leaderboard.map((entry, idx) => {
                      const rank = idx + 1;
                      const isMe = user && String(entry.userId) === String(user.id || user._id);
                      return (
                        <div
                          key={entry.userId || idx}
                          className={clsx(
                            'flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03]',
                            isMe && 'bg-brand-500/10'
                          )}
                        >
                          <div
                            className={clsx(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-hud text-xs font-bold',
                              rank === 1
                                ? 'border-amber-400/50 bg-amber-400/15 text-amber-400'
                                : rank === 2
                                  ? 'border-slate-300/40 bg-slate-300/15 text-slate-300'
                                  : rank === 3
                                    ? 'border-orange-400/40 bg-orange-400/15 text-orange-400'
                                    : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400'
                            )}
                          >
                            {rank === 1 ? <Crown size={15} /> : rank <= 3 ? <Medal size={15} /> : `#${rank}`}
                          </div>

                          <Avatar user={entry} size={38} ring={rank === 1} />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                                {entry.username}
                              </p>
                              {isMe && <Badge tone="cyan">You</Badge>}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {entry.gamesRanked || 1} game{(entry.gamesRanked || 1) === 1 ? '' : 's'} ranked · Last run{' '}
                              {formatDate(entry.achievedAt, false)}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-hud text-base font-bold text-brand-600 dark:text-neon-cyan sm:text-lg">
                              {formatNumber(entry.score)}
                            </p>
                            <p className="font-hud text-[9px] uppercase tracking-widest text-slate-400">PTS</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                    <Trophy size={32} className="text-amber-400" />
                    <p className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                      Season Rankings Open
                    </p>
                    <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                      Set a high score in any game to claim the #1 spot on the global leaderboard.
                    </p>
                    <Link to="/games" className="mt-4">
                      <Button size="sm">Play Now</Button>
                    </Link>
                  </div>
                )}
              </Card>
            </Reveal>
          </section>
        )}

        {/* PLATFORM HIGHLIGHTS & HOW IT WORKS */}
        {(isVisible('highlights') || isVisible('howItWorks')) && (
          <Reveal>
            <section className="card-gaming relative overflow-hidden p-7 sm:p-10">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-neon-cyan/10 blur-3xl" />

              <div className="relative grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
                <div>
                  <span className="hud-tag">Platform Architecture</span>
                  <h2 className="mt-3 font-display text-3xl font-bold uppercase text-slate-900 dark:text-white">
                    Built For Pure Competition
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Every score on MEODA-17 flows through our authenticated game session SDK, protecting leaderboards
                    against tampering while keeping every game completely free.
                  </p>

                  {isVisible('highlights') && (
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      {[
                        { label: 'Active Players', value: formatNumber(highlights.totalPlayers ?? 0), icon: Users },
                        { label: 'Published Games', value: formatNumber(highlights.totalGames ?? 0), icon: Gamepad2 },
                        { label: 'Matches Logged', value: formatNumber(highlights.totalPlays ?? 0), icon: Flame },
                        { label: 'Fair-Play SDK', value: 'v1.0', icon: ShieldCheck },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-ink-950/70"
                        >
                          <div className="flex items-center gap-1.5 font-hud text-[10px] uppercase tracking-wider text-slate-400">
                            <item.icon size={12} className="text-neon-cyan" />
                            <span>{item.label}</span>
                          </div>
                          <p className="mt-1 font-hud text-xl font-bold text-slate-900 dark:text-white">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {isVisible('howItWorks') && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {HOW_IT_WORKS.map((step) => (
                      <div
                        key={step.title}
                        className="rounded-xl border border-slate-200 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-ink-950/75"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-neon-cyan">
                            <step.icon size={18} />
                          </span>
                          <span className="font-hud text-xs font-bold text-slate-400">{step.step}</span>
                        </div>
                        <h3 className="mt-4 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{step.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </Reveal>
        )}

        {/* COMMUNITY & CALL TO ACTION */}
        {isVisible('community') && (
          <Reveal>
            <section className="relative overflow-hidden rounded-2xl border border-brand-500/30 bg-gradient-to-br from-ink-900 via-[#151233] to-ink-950 p-8 text-white shadow-glow sm:p-12">
              <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[size:42px_42px] opacity-30" />
              <div className="pointer-events-none absolute -right-16 top-0 h-72 w-72 rounded-full bg-neon-cyan/20 blur-[110px]" />

              <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="hud-tag border-brand-400/40 bg-brand-500/15 text-brand-200">
                    <Swords size={12} /> Squad & Social Hub
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                    Challenge Friends. Own The Leaderboard.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Add rivals to your friends list, track live online status, launch local pass-and-play custom rooms,
                    and defend your personal bests.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link to={user ? '/friends' : '/register'}>
                    <Button variant="cyan" size="lg">
                      <Zap size={16} />
                      {user ? 'Open Friends Hub' : 'Create Free Account'}
                    </Button>
                  </Link>
                  <Link to={user ? '/custom-room' : '/games'}>
                    <Button variant="outline" size="lg" className="border-white/25 text-white">
                      {user ? 'Launch Custom Room' : 'Browse Games'}
                    </Button>
                  </Link>
                </div>
              </div>
            </section>
          </Reveal>
        )}
      </div>
    </div>
  );
}
