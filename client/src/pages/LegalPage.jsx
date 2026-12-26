import { useSite } from '../contexts/SiteContext';
import { Card, PageHeader } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

function renderContent(text, fallback) {
  const content = text?.trim() ? text : fallback;
  const blocks = content.split(/\n{2,}/).filter(Boolean);
  return blocks.map((block, index) => {
    if (block.startsWith('## ')) {
      return (
        <h2 key={index} className="mt-8 font-display text-xl font-bold uppercase text-slate-900 first:mt-0 dark:text-white">
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={index} className="mt-8 font-display text-2xl font-bold uppercase text-slate-900 first:mt-0 dark:text-white">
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
    <PageTransition className="container-page max-w-3xl py-12">
      <PageHeader eyebrow="Platform Legal" title={title} description={updatedLabel} />
      <Card className="p-6 sm:p-8">
        {renderContent(
          content,
          kind === 'terms'
            ? 'These terms have not been published yet. Please check back later.'
            : 'This privacy policy has not been published yet. Please check back later.'
        )}
      </Card>
    </PageTransition>
  );
}
