import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { Button } from '../components/ui';

export default function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[75vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-hud text-7xl font-extrabold tracking-widest gradient-text sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase text-slate-900 dark:text-white">
        Sector Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        The route you&apos;re looking for doesn&apos;t exist or has been relocated in the MEODA-17 network.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button>
            <Home size={16} /> Back Home
          </Button>
        </Link>
        <Link to="/games">
          <Button variant="outline">
            <Search size={16} /> Explore Games
          </Button>
        </Link>
      </div>
    </div>
  );
}
