import Link from "next/link";

// Footer link group config — easy to add/remove links later.
const PRODUCT_LINKS = [
  { label: "Explore projects", href: "/" },
  { label: "Submit a project", href: "/submit" },
];

const RESOURCES_LINKS = [
  { label: "About", href: "/about" },
  { label: "GitHub", href: "https://github.com/Nikhil9569/glimpse", external: true },
];

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50 mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Top section — brand and link columns */}
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-8 md:gap-12 mb-10">
          {/* Brand column */}
          <div>
            <Link href="/" className="inline-block">
              <span className="text-2xl font-bold tracking-tight text-stone-900">
                Glimpse
              </span>
            </Link>
            <p className="mt-3 text-sm text-stone-600 max-w-xs leading-relaxed">
              Discover frontend projects and see how they look across devices —
              all in one place.
            </p>
          </div>

          {/* Product column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 mb-4">
              Product
            </h3>
            <ul className="space-y-2.5">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 mb-4">
              Resources
            </h3>
            <ul className="space-y-2.5">
              {RESOURCES_LINKS.map((link) =>
                link.external ? (
                  <li key={link.href}>
                    {/* Fixed: Added the missing '<a' below */}
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} Glimpse. All rights reserved.
          </p>
          <p className="text-xs text-stone-500">
            Built with Next.js, Supabase, and Vercel.
          </p>
        </div>
      </div>
    </footer>
  );
}