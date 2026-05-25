import Link from "next/link";
import { cn } from "@/lib/utils";

interface CategoryChipsProps {
  categories: { id: string; name: string }[];
  activeCategory?: string;
}

export function CategoryChips({ categories, activeCategory }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      <Link
        href="/"
        className={cn(
          "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
          !activeCategory
            ? "bg-stone-900 text-white"
            : "bg-stone-100 text-stone-700 hover:bg-stone-200"
        )}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/?category=${category.id}`}
          className={cn(
            "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
            activeCategory === category.id
              ? "bg-stone-900 text-white"
              : "bg-stone-100 text-stone-700 hover:bg-stone-200"
          )}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}