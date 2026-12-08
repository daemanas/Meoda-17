import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { Button } from '../components/ui';

export default function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-7xl font-bold gradient-text">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button>
            <Home size={16} /> Back home
          </Button>
        </Link>
        <Link to="/games">
          <Button variant="outline">
            <Search size={16} /> Browse games
          </Button>
        </Link>
      </div>
    </div>
  );
}
