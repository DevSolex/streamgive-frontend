'use client';

import { useEffect, useRef } from 'react';

import { useLatestRequest } from '@/lib/useLatestRequest';

type RequestGuard = Pick<ReturnType<typeof useLatestRequest>, 'begin' | 'cancel'>;

export type UsePollingOptions<T> = {
  /** Fetches the data. Must honour `signal` so an abandoned request is cut short. */
  fetcher: (signal: AbortSignal) => Promise<T>;
  intervalMs: number;
  /** Called with the result of the latest request only; stale results are dropped. */
  onData: (data: T) => void;
  /** Called when the latest request fails. `aborted` is true for an AbortError,
   * which is expected on unmount or when a newer request supersedes this one and
   * is not a real load failure. */
  onError?: (error: unknown, aborted: boolean) => void;
  /** Polling is off while false. Defaults to true. */
  enabled?: boolean;
  /** Fetch once as soon as polling starts, before the first interval. Defaults to false. */
  immediate?: boolean;
  /** Changing this stops polling and starts it again from scratch. */
  resetKey?: unknown;
  /** Share a request guard with other fetches (for example a manual refresh) so
   * a poll and that fetch can never overlap and land out of order. */
  guard?: RequestGuard;
};

/**
 * Re-fetches on an interval while the tab is visible.
 *
 * - The interval is stopped, not just skipped, while the tab is hidden, and one
 *   fetch catches up as soon as it becomes visible again.
 * - Each request supersedes the one before it, and is aborted on unmount, so a
 *   slow response can never overwrite newer data or update an unmounted component.
 * - Failures go to `onError`; the caller decides what to show.
 */
export function usePolling<T>({
  fetcher,
  intervalMs,
  onData,
  onError,
  enabled = true,
  immediate = false,
  resetKey,
  guard,
}: UsePollingOptions<T>): void {
  const ownGuard = useLatestRequest();
  const { begin, cancel } = guard ?? ownGuard;

  // Read through a ref so a new callback each render does not restart polling.
  const callbacks = useRef({ fetcher, onData, onError });
  useEffect(() => {
    callbacks.current = { fetcher, onData, onError };
  });

  useEffect(() => {
    if (!enabled) return;

    let interval: ReturnType<typeof setInterval> | null = null;

    function poll() {
      const request = begin();
      callbacks.current
        .fetcher(request.signal)
        .then((data) => {
          if (request.isCurrent()) callbacks.current.onData(data);
        })
        .catch((error: unknown) => {
          if (!request.isCurrent()) return;
          const aborted = error instanceof DOMException && error.name === 'AbortError';
          callbacks.current.onError?.(error, aborted);
        });
    }

    function startPolling() {
      if (interval !== null) return;
      interval = setInterval(poll, intervalMs);
    }

    function stopPolling() {
      if (interval === null) return;
      clearInterval(interval);
      interval = null;
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        poll();
        startPolling();
      } else {
        stopPolling();
      }
    }

    if (immediate) poll();
    if (document.visibilityState === 'visible') startPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancel();
    };
  }, [enabled, immediate, intervalMs, resetKey, begin, cancel]);
}
