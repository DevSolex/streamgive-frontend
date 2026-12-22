const FIELD_COUNT = 3;

/** Mirrors the donate page: the heading, then the narrow stream form. */
export default function DonateLoading() {
  return (
    <main id="main" className="px-6 py-16 sm:px-12" aria-busy="true">
      <div role="status">
        <span className="sr-only">Loading…</span>
        <div className="h-8 w-2/3 max-w-sm animate-pulse rounded bg-gray-200 motion-reduce:animate-none dark:bg-gray-800" />
      </div>

      <div className="mt-8 max-w-md space-y-6" aria-hidden="true">
        {Array.from({ length: FIELD_COUNT }, (_, i) => (
          <div key={i} className="animate-pulse motion-reduce:animate-none">
            <div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="mt-2 h-10 rounded-md bg-gray-100 dark:bg-gray-900" />
          </div>
        ))}
        <div className="h-10 w-32 animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none dark:bg-gray-800" />
      </div>
    </main>
  );
}
