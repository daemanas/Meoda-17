import { Wrench } from 'lucide-react';
import { useSite } from '../contexts/SiteContext';
import { Card } from '../components/ui';

export default function MaintenancePage() {
  const { settings } = useSite();

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <Card className="max-w-lg p-10 text-center">
        <div className="mx-auto mb-5 inline-flex rounded-2xl bg-amber-500/10 p-4 text-amber-500">
          <Wrench size={30} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">We&apos;ll be right back</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {settings.maintenance?.message ||
            'MEODA-17 is undergoing scheduled maintenance. Please check back in a few minutes.'}
        </p>
      </Card>
    </div>
  );
}
