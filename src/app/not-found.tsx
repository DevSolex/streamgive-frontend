import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';

export default async function NotFound() {
  const t = await getTranslations('NotFoundPage');
  return (
    <>
      <Header />
      <main id="main" className="px-6 py-16 sm:px-12">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-2 max-w-md text-gray-600 dark:text-gray-400">
          {t('body')}
        </p>

        <div className="mt-8 flex gap-4">
          <Link
            href="/"
            className="rounded-md bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
          >
            {t('home')}
          </Link>
          <Link
            href="/ngos"
            className="rounded-md border border-gray-300 px-6 py-3 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            {t('explore')}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
