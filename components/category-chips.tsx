import Link from "next/link";
import { cn } from "@/lib/utils";

interface CategoryChipsProps {
  categories: { id: string; name: string }[];
  activeCategory?: string;
}

export function CategoryChips({ categories, activeCategory }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-border/20">
      <Link
        href="/"
        className={cn(
          "px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase transition-all duration-200 border",
          !activeCategory
            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:bg-indigo-500 dark:border-indigo-500"
            : "bg-background border-border/60 text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:border-border"
        )}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/?category=${category.id}`}
          className={cn(
            "px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase transition-all duration-200 border",
            activeCategory === category.id
              ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:bg-indigo-500 dark:border-indigo-500"
              : "bg-background border-border/60 text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:border-border"
          )}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}