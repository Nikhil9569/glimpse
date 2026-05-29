// Shown automatically while app/projects/[id]/page.tsx is loading.
// Mirrors the real page's layout so there's no visual jump when content arrives.

export default function ProjectDetailLoading() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      {/* Back to projects link */}
      <div className="mb-6 h-5 w-32 rounded bg-stone-200 animate-pulse" />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
        {/* Main column */}
        <div>
          {/* Preview area placeholder — matches the ViewportPreview toolbar + canvas */}
          <div className="mb-8 rounded-lg border border-stone-200 bg-stone-50 overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-white">
              <div className="flex gap-1.5">
                <div className="h-7 w-20 rounded bg-stone-200 animate-pulse" />
                <div className="h-7 w-20 rounded bg-stone-200 animate-pulse" />
                <div className="h-7 w-20 rounded bg-stone-200 animate-pulse" />
              </div>
              <div className="h-4 w-12 rounded bg-stone-200 animate-pulse" />
            </div>
            {/* Preview area */}
            <div className="bg-stone-100 p-6 flex justify-center" style={{ minHeight: "480px" }}>
              <div className="bg-white rounded-md shadow-sm w-full max-w-[1280px] h-[600px] animate-pulse" />
            </div>
          </div>

          {/* Category badge */}
          <div className="mb-3 h-6 w-24 rounded-full bg-stone-200 animate-pulse" />

          {/* Title */}
          <div className="h-10 w-3/4 rounded bg-stone-200 animate-pulse mb-3" />

          {/* Metadata row */}
          <div className="flex gap-3 mb-8">
            <div className="h-4 w-16 rounded bg-stone-200 animate-pulse" />
            <div className="h-4 w-32 rounded bg-stone-200 animate-pulse" />
          </div>

          {/* Description block — three lines */}
          <div className="space-y-2 mb-8">
            <div className="h-4 w-full rounded bg-stone-200 animate-pulse" />
            <div className="h-4 w-full rounded bg-stone-200 animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-stone-200 animate-pulse" />
          </div>

          {/* Tech stack chips */}
          <div className="mb-6">
            <div className="h-3 w-20 rounded bg-stone-200 animate-pulse mb-2" />
            <div className="flex gap-2">
              <div className="h-6 w-16 rounded-full bg-stone-200 animate-pulse" />
              <div className="h-6 w-20 rounded-full bg-stone-200 animate-pulse" />
              <div className="h-6 w-14 rounded-full bg-stone-200 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="h-11 rounded-md bg-stone-200 animate-pulse" />
          <div className="h-11 rounded-md bg-stone-200 animate-pulse" />
          <div className="pt-6 border-t border-stone-200">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-stone-200 animate-pulse" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-24 rounded bg-stone-200 animate-pulse" />
                <div className="h-3 w-20 rounded bg-stone-200 animate-pulse" />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}