import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Sparkles, Trophy, Users, Zap } from 'lucide-react';
import api from '../lib/api';
import { useSite } from '../contexts/SiteContext';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { formatNumber } from '../lib/format';
import { Button, Card, Skeleton } from '../components/ui';
import GameCard from '../components/layout/GameCard';

const HOW_IT_WORKS = [
  { icon: Users, title: 'Create your account', text: 'Sign up free in under a minute. No payment details, ever.' },
  { icon: Gamepad2, title: 'Pick any game', text: 'Every game is unlocked and free to play on any device.' },
  { icon: Trophy, title: 'Climb the rankings', text: 'Scores are validated server-side and ranked on live leaderboards.' },
];

export default function HomePage() {
  const { settings, categories } = useSite();
  const { user } = useAuth();
  const { onlineCount } = useSocket();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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
  const allGames = useMemo(() => {
    const map = new Map();
    [...featured, ...popular].forEach((game) => map.set(game._id || game.slug, game));
    return Array.from(map.values());
  }, [featured, popular]);
  const totalPlays = allGames.reduce((sum, game) => sum + (game.stats?.plays || 0), 0);

  const heroImage = data?.banners?.[0]?.image?.url;
  const visibleSections = new Set((settings.sections || []).filter((s) => s.visible).map((s) => s.key));

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-600/30 blur-[110px]" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-neon-cyan/15 blur-[120px]" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-neon-pink/20 blur-[120px]" />
          {heroImage && (
            <img src={heroImage} alt="" className="h-full w-full object-cover opacity-20" />
          )}
        </div>

        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
              <Sparkles size={13} /> 100% free-to-play · no payments
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              {hero.title || 'Welcome to MEODA-17'}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={hero.primaryCta?.url || '/games'}>
                <Button size="lg" className="group">
                  {hero.primaryCta?.label || 'Explore Games'}
                  <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to={user ? '/profile' : hero.secondaryCta?.url || '/register'}>
                <Button size="lg" variant="outline">
                  {user ? 'View my profile' : hero.secondaryCta?.label || 'Create account'}
                </Button>
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                { label: 'Games', value: formatNumber(allGames.length) },
                { label: 'Plays', value: formatNumber(totalPlays) },
                { label: 'Online now', value: formatNumber(onlineCount) },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {loading ? <Skeleton className="h-7 w-14" /> : stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 -m-6 rounded-[2rem] bg-gradient-to-br from-brand-500/20 via-transparent to-neon-pink/20 blur-2xl" />
            <div className="relative grid grid-cols-2 gap-4">
              {(featured.length ? featured : allGames).slice(0, 4).map((game, index) => (
                <div key={game._id || game.slug} className={index % 2 ? 'translate-y-6' : ''}>
                  <GameCard game={game} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page space-y-16 pb-8">
        {(visibleSections.has('featured') || !settings.sections?.length) && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Featured games</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Hand-picked highlights from the MEODA-17 library.</p>
              </div>
              <Link to="/games" className="link-quiet hidden text-sm font-semibold sm:inline-flex sm:items-center sm:gap-1">
                View all <ArrowRight size={15} />
              </Link>
            </div>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-64" />
                ))}
              </div>
            ) : featured.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(0, 8).map((game) => (
                  <GameCard key={game._id || game.slug} game={game} />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Featured games are being prepared. Browse the full library in the meantime.
              </Card>
            )}
          </section>
        )}

        {(visibleSections.has('categories') || !settings.sections?.length) && categories.length > 0 && (
          <section>
            <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Browse by category</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category._id || category.slug}
                  to={`/games?category=${category.slug}`}
                  className="group card card-hover flex items-center justify-between p-5"
                >
                  <div>
                    <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">{category.name}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {category.description || 'Explore games'}
                    </p>
                  </div>
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition group-hover:rotate-6"
                    style={{ backgroundColor: category.color || '#6e4dff' }}
                  >
                    <Zap size={18} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {(visibleSections.has('popular') || !settings.sections?.length) && popular.length > 0 && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Popular right now</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Ranked by real play counts.</p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popular.slice(0, 8).map((game) => (
                <GameCard key={game._id || game.slug} game={game} />
              ))}
            </div>
          </section>
        )}

        {(visibleSections.has('howItWorks') || !settings.sections?.length) && (
          <section className="card relative overflow-hidden p-8 sm:p-12">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">How MEODA-17 works</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((step, index) => (
                <div key={step.title} className="relative">
                  <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                    <step.icon size={20} />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{step.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(visibleSections.has('community') || !settings.sections?.length) && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-neon-pink p-8 text-white sm:p-12">
            <div className="absolute inset-0 bg-grid-faint bg-[size:40px_40px] opacity-20" />
            <div className="relative max-w-2xl">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Bring your friends. Beat their scores.</h2>
              <p className="mt-3 text-sm text-white/85 sm:text-base">
                Add friends, track each other&apos;s best runs and see who tops the leaderboard this week.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={user ? '/friends' : '/register'}>
                  <Button variant="secondary" size="lg">
                    {user ? 'Find friends' : 'Join free'}
                  </Button>
                </Link>
                <Link to="/games">
                  <Button
                    size="lg"
                    className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
                  >
                    Browse games
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
