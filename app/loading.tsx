// Shown automatically while app/page.tsx is loading.
// Used on initial homepage load AND when category filter changes via URL.

export default function HomepageLoading() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      {/* Hero block */}
      <div className="mb-10">
        <div className="h-12 w-2/3 rounded bg-stone-200 animate-pulse mb-3" />
        <div className="h-12 w-1/3 rounded bg-stone-200 animate-pulse mb-5" />
        <div className="h-5 w-full max-w-2xl rounded bg-stone-200 animate-pulse" />
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2 mb-10">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="h-9 rounded-full bg-stone-200 animate-pulse"
            style={{ width: `${60 + (i * 13) % 60}px` }}
          />
        ))}
      </div>

      {/* Project grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-stone-200 overflow-hidden bg-white"
          >
            {/* Hero image area */}
            <div className="aspect-[16/10] bg-stone-200 animate-pulse" />
            {/* Card body */}
            <div className="p-4 space-y-3">
              <div className="h-5 w-3/4 rounded bg-stone-200 animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-full rounded bg-stone-200 animate-pulse" />
                <div className="h-3.5 w-5/6 rounded bg-stone-200 animate-pulse" />
              </div>
              <div className="flex gap-1.5 pt-1">
                <div className="h-5 w-14 rounded-full bg-stone-200 animate-pulse" />
                <div className="h-5 w-16 rounded-full bg-stone-200 animate-pulse" />
                <div className="h-5 w-12 rounded-full bg-stone-200 animate-pulse" />
              </div>
              {/* Author row */}
              <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                <div className="h-5 w-5 rounded-full bg-stone-200 animate-pulse" />
                <div className="h-3.5 w-20 rounded bg-stone-200 animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}