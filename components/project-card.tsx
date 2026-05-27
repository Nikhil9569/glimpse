import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface ProjectCardProps {
  project: {
    id: string;
    title: string;
    description: string;
    category_id: string;
    demo_url: string | null;
    tags: string[];
    tech_stack: string[];
    star_count: number;
    created_at: string;
    profiles?: {
      username: string;
      display_name: string | null;
      avatar_url: string | null;
    } | null;
    categories?: {
      name: string;
    } | null;
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block bg-white border border-stone-200 rounded-lg overflow-hidden hover:border-stone-400 hover:shadow-sm transition-all"
    >
      {/* Hero / preview area — placeholder gradient for now */}
      {/* Hero / preview area */}
<div className="aspect-[16/10] bg-gradient-to-br from-stone-100 via-stone-200 to-stone-300 relative overflow-hidden">
  <div className="absolute inset-0 flex items-center justify-center">
    {project.demo_url ? (
      <div className="flex flex-col items-center gap-2 text-stone-500">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
        <span className="text-xs font-medium">Click to preview</span>
      </div>
    ) : (
      <div className="flex flex-col items-center gap-2 text-stone-400">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </svg>
        <span className="text-xs font-medium">Code only</span>
      </div>
    )}
  </div>
  {project.categories && (
    <Badge
      variant="secondary"
      className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm"
    >
      {project.categories.name}
    </Badge>
  )}
</div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {/* Title + star count */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-stone-900 group-hover:text-stone-700 line-clamp-1 flex-1">
            {project.title}
          </h3>
          <div className="flex items-center gap-1 text-xs text-stone-500 shrink-0">
            <Star size={12} />
            {project.star_count}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-stone-600 line-clamp-2 min-h-[2.5rem]">
          {project.description}
        </p>

        {/* Tech stack badges */}
        {project.tech_stack.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="text-xs font-normal"
              >
                {tech}
              </Badge>
            ))}
            {project.tech_stack.length > 4 && (
              <Badge variant="outline" className="text-xs font-normal">
                +{project.tech_stack.length - 4}
              </Badge>
            )}
          </div>
        )}

        {/* Author */}
        {project.profiles && (
          <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
            {project.profiles.avatar_url && (
              <img
                src={project.profiles.avatar_url}
                alt={project.profiles.username}
                className="w-5 h-5 rounded-full"
              />
            )}
            <span className="text-xs text-stone-600">
              {project.profiles.username}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}