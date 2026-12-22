import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

const ROW_COUNT = 3;

/** Mirrors the compare page: heading, back link, then the comparison table. */
export default async function CompareNgosLoading() {
  const t = await getTranslations('Explorer');
  return (
    <main id="main" className="px-6 py-16 sm:px-12" aria-busy="true">
      <h1 className="text-2xl font-bold">{t('compareHeading')}</h1>
      <Link href="/ngos" className="mt-2 inline-block text-sm underline">
        {t('compareBack')}
      </Link>

      <div role="status">
        <span className="sr-only">Loading…</span>
      </div>

      <div className="mt-8 space-y-3" aria-hidden="true">
        {Array.from({ length: ROW_COUNT + 1 }, (_, row) => (
          <div
            key={row}
            className="grid animate-pulse grid-cols-3 gap-6 border-t border-gray-200 p-3 motion-reduce:animate-none dark:border-gray-800"
          >
            {Array.from({ length: 3 }, (_, cell) => (
              <div key={cell} className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
