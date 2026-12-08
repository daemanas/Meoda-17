import { useSite } from '../contexts/SiteContext';
import { Card } from '../components/ui';

function renderContent(text, fallback) {
  const content = text?.trim() ? text : fallback;
  const blocks = content.split(/\n{2,}/).filter(Boolean);
  return blocks.map((block, index) => {
    if (block.startsWith('## ')) {
      return (
        <h2 key={index} className="mt-8 text-lg font-semibold text-slate-900 first:mt-0 dark:text-white">
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={index} className="mt-8 text-xl font-bold text-slate-900 first:mt-0 dark:text-white">
          {block.replace(/^#\s+/, '')}
        </h2>
      );
    }
    return (
      <p key={index} className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {block}
      </p>
    );
  });
}

export default function LegalPage({ kind, title, updatedLabel }) {
  const { settings } = useSite();
  const content = settings.pages?.[kind];

  return (
    <div className="container-page max-w-3xl py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">Legal</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">{title}</h1>
      {updatedLabel && <p className="mt-2 text-xs text-slate-400">{updatedLabel}</p>}
      <Card className="mt-8 p-6 sm:p-8">
        {renderContent(
          content,
          kind === 'terms'
            ? 'These terms have not been published yet. Please check back later.'
            : 'This privacy policy has not been published yet. Please check back later.'
        )}
      </Card>
    </div>
  );
}
