import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Accessibility');
  return { title: t('title') };
}

export default async function AccessibilityPage() {
  const t = await getTranslations('Accessibility');

  return (
    <main id="main" className="px-6 py-16 sm:px-12">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <div className="mt-4 max-w-2xl space-y-4 text-gray-600 dark:text-gray-400">
        <p>{t('intro')}</p>

        <h2 className="pt-2 text-lg font-semibold text-black dark:text-white">{t('limitationsHeading')}</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>{t('limitationWallet')}</li>
          <li>{t('limitationTranslations')}</li>
          <li>{t('limitationLive')}</li>
        </ul>

        <h2 className="pt-2 text-lg font-semibold text-black dark:text-white">{t('reportHeading')}</h2>
        <p>
          {t('reportBody')}{' '}
          <a
            href="https://github.com/streamgive/streamgive-frontend/issues/new"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-black dark:hover:text-white"
          >
            {t('reportLink')}
            {' '}<span className="sr-only">{t('newTabCue')}</span>
          </a>
          .
        </p>
      </div>
    </main>
  );
}
