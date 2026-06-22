export const metadata = {
  title: "About — Glimpse",
  description: "About Glimpse, a frontend project discovery platform.",
};

export default function AboutPage() {
  return (
    <main className="relative flex-1 w-full bg-grid-pattern py-16 overflow-hidden">
      <div className="absolute top-0 left-1/3 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-3xl mx-auto px-6 relative z-10 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-[10px] uppercase font-bold tracking-widest text-indigo-700 dark:text-indigo-300">
            ℹ️ Mission Statement
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            About <span className="gradient-text">Glimpse</span>
          </h1>
        </div>

        <div className="bg-card border border-border/60 dark:border-border/30 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <p className="text-base sm:text-lg text-foreground/80 leading-relaxed font-medium">
            Glimpse is a discovery platform for frontend developers. Submit your
            projects, browse work from others, and see how each one adapts across
            mobile, tablet, and desktop &mdash; all without leaving the page.
          </p>

          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              Existing platforms each solve a piece of this problem. GitHub hosts
              the code but has no visual layer. Dribbble shows screenshots but no
              working sites. CodePen is built for editing, not for browsing.
              Awwwards curates editorially.
            </p>
            <p className="border-l-2 border-indigo-500 pl-4 italic text-muted-foreground/95 bg-muted/20 py-2 pr-2 rounded-r-md">
              Glimpse fills the gap: a community gallery where every project has both a live cross-device preview and a direct link to the source code.
            </p>
            <p>
              By offering fully interactive viewport simulators, we enable creators to showcase the responsiveness and precision of their code directly to reviewers and peers.
            </p>
          </div>

          <div className="pt-6 border-t border-border/40 flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground">
            <span>Built with Next.js, Supabase, and Tailwind CSS.</span>
            <span className="hidden sm:inline">·</span>
            <a
              href="https://github.com/Nikhil9569/glimpse"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Source Code on GitHub
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}