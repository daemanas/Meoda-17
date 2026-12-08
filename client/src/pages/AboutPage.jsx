import { Link } from 'react-router-dom';
import { Gamepad2, HeartHandshake, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import { useSite } from '../contexts/SiteContext';
import { Button, Card } from '../components/ui';

const VALUES = [
  {
    icon: Gamepad2,
    title: 'Free to play',
    text: 'No deposits, no withdrawals and no paywalls. Every game is fully unlocked from the moment you join.',
  },
  {
    icon: ShieldCheck,
    title: 'Fair competition',
    text: 'Scores are validated on the server, leaderboards are transparent and cheating is actively blocked.',
  },
  {
    icon: Users,
    title: 'Built for friends',
    text: 'Add friends, share rooms and compare personal bests across the whole library.',
  },
  {
    icon: Trophy,
    title: 'Always improving',
    text: 'New games, seasonal events and community features are added regularly.',
  },
];

export default function AboutPage() {
  const { settings } = useSite();

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
          <Sparkles size={13} /> Our story
        </span>
        <h1 className="mt-5 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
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
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
              <value.icon size={20} />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{value.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{value.text}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-10 flex flex-col items-center gap-4 bg-gradient-to-br from-brand-600 to-neon-pink p-10 text-center text-white">
        <HeartHandshake size={30} />
        <h2 className="font-display text-2xl font-bold">Come play with us</h2>
        <p className="max-w-lg text-sm text-white/85">
          Create a free account, pick a game and see how high you can climb.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link to="/games">
            <Button variant="secondary">Browse games</Button>
          </Link>
          <Link to="/contact">
            <Button className="border border-white/30 bg-white/10 text-white hover:bg-white/20">Contact us</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
