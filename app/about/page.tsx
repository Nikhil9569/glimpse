export const metadata = {
  title: "About — Glimpse",
  description: "About Glimpse, a frontend project discovery platform.",
};

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
        About Glimpse
      </h1>

      <div className="prose prose-stone max-w-none">
        <p className="text-lg text-stone-700 leading-relaxed mb-6">
          Glimpse is a discovery platform for frontend developers. Submit your
          projects, browse work from others, and see how each one adapts across
          mobile, tablet, and desktop &mdash; all without leaving the page.
        </p>

        <p className="text-stone-600 leading-relaxed mb-6">
          Existing platforms each solve a piece of this problem. GitHub hosts
          the code but has no visual layer. Dribbble shows screenshots but no
          working sites. CodePen is built for editing, not for browsing.
          Awwwards curates editorially. Glimpse fills the gap: a community
          gallery where every project has both a live cross-device preview
          <em> and </em> a direct link to the source code.
        </p>

        <p className="text-stone-600 leading-relaxed">
          Built with Next.js, Supabase, and Tailwind. Source code on{" "}
          <a
            href="https://github.com/Nikhil9569/glimpse"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-900 underline underline-offset-2 hover:text-stone-700"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </main>
  );
}