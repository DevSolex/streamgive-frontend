const STAT_COUNT = 4;

/** Loading state for the impact route: the same heading and stat grid as
 * the page, announced to screen readers as a busy region. */
export default function ImpactLoading() {
  return (
    <main id="main" className="px-6 py-16 sm:px-12" aria-busy="true">
      <h1 className="text-2xl font-bold">Platform impact</h1>
      <div
        role="status"
        className="mt-8 grid animate-pulse grid-cols-2 gap-6 motion-reduce:animate-none sm:grid-cols-4"
      >
        {Array.from({ length: STAT_COUNT }, (_, i) => (
          <div key={i} aria-hidden="true">
            <div className="h-5 w-24 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="mt-2 h-8 w-32 rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        ))}
        <span className="sr-only">Loading…</span>
      </div>
    </main>
  );
}
