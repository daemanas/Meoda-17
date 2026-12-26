import { Outlet } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { useSite } from '../../contexts/SiteContext';
import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import Footer from './Footer';

export default function UserLayout() {
  const { settings } = useSite();
  const maintenance = settings.maintenance?.enabled;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-slate-100 dark:bg-ink-950">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-cyber-radial opacity-60 dark:opacity-100" />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-grid-faint bg-[size:64px_64px] opacity-35 dark:opacity-75" />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        {maintenance ? (
          <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
            <div className="card-gaming max-w-lg p-8 text-center">
              <div className="mx-auto mb-4 inline-flex rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-500">
                <Wrench size={28} />
              </div>
              <h1 className="font-display text-2xl font-bold uppercase text-slate-900 dark:text-white">
                System Maintenance
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {settings.maintenance.message || 'Scheduled maintenance in progress. Please check back shortly.'}
              </p>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
    </div>
  );
}
