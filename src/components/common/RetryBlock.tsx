'use client';

import type { ReactNode } from 'react';

/** Load error message with a Retry button, shared by the pages that can
 * fail to load their data. */
export function RetryBlock({ message, onRetry }: { message: ReactNode; onRetry: () => void }) {
  return (
    <div className="mt-8">
      <p className="text-red-600 dark:text-red-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
      >
        Retry
      </button>
    </div>
  );
}
