import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

// A placeholder, not a published policy — see the page body. Kept out of
// search results so it can't be mistaken for StreamGive's actual privacy
// policy once one exists.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Privacy');
  return { title: t('title'), robots: { index: false, follow: true } };
}

export default async function PrivacyPage() {
  const t = await getTranslations('Privacy');
  return (
    <main id="main" className="px-6 py-16 sm:px-12">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <div className="mt-4 max-w-2xl space-y-4 text-gray-600 dark:text-gray-400">
        <p>{t('notPublished')}</p>
        <p>
          {t('dataBeforeCode')}{' '}
          <code className="rounded bg-gray-100 px-1 text-sm dark:bg-gray-800">
            streamgive-backend
          </code>
          {t('dataAfterCode')}
        </p>
        <p>
          {t('questions')}{' '}
          <a
            href="https://github.com/streamgive/streamgive-frontend/issues/new"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-black dark:hover:text-white"
          >
            {t('issueLink')}
            {' '}<span className="sr-only">{t('newTabCue')}</span>
          </a>
          .
        </p>
      </div>
    </main>
  );
}
