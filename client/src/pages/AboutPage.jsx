import { Link } from 'react-router-dom';
import { Gamepad2, HeartHandshake, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import { useSite } from '../contexts/SiteContext';
import { Button, Card } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

const VALUES = [
  {
    icon: Gamepad2,
    title: 'Free To Play',
    text: 'No deposits, no withdrawals, and no paywalls. Every game is fully unlocked from the moment you join.',
  },
  {
    icon: ShieldCheck,
    title: 'Fair Competition',
    text: 'Scores are validated on the server via the MEODA-17 SDK, keeping every leaderboard transparent and secure.',
  },
  {
    icon: Users,
    title: 'Built For Squads',
    text: 'Add friends, track live online status, launch local custom rooms, and compare personal bests.',
  },
  {
    icon: Trophy,
    title: 'Always Evolving',
    text: 'New HTML5 titles, seasonal events, and competitive platform upgrades are deployed continuously.',
  },
];

export default function AboutPage() {
  const { settings } = useSite();

  return (
    <PageTransition className="container-page py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="hud-tag">
          <Sparkles size={12} /> Platform Manifesto
        </span>
        <h1 className="mt-5 font-display text-3xl font-bold uppercase text-slate-900 dark:text-white sm:text-5xl">
          {settings.about?.title || 'About MEODA-17'}
        </h1>
        <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {settings.about?.body ||
            'MEODA-17 is a free-to-play gaming platform built for players who love quick, competitive fun. No payments. No barriers. Just games.'}
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {VALUES.map((value) => (
          <Card key={value.title} className="flex gap-4 p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-neon-cyan">
              <value.icon size={22} />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">{value.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{value.text}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-10 flex flex-col items-center gap-4 border-brand-500/30 bg-gradient-to-br from-ink-900 via-[#151233] to-ink-950 p-10 text-center text-white">
        <HeartHandshake size={32} className="text-neon-cyan" />
        <h2 className="font-display text-2xl font-bold uppercase sm:text-3xl">Ready To Enter The Arena?</h2>
        <p className="max-w-lg text-sm text-slate-300">
          Create a free account, pick a game, and see how high you can climb.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/games">
            <Button variant="cyan">Explore Games</Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline" className="border-white/25 text-white">
              Contact Us
            </Button>
          </Link>
        </div>
      </Card>
    </PageTransition>
  );
}
