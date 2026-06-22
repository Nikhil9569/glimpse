import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { StarButton } from "@/components/star-button";

interface ProjectCardProps {
  project: {
    id: string;
    title: string;
    description: string;
    category_id: string;
    demo_url: string | null;
    hero_image: string | null;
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
  hasStarred?: boolean;
}

export function ProjectCard({ project, hasStarred = false }: ProjectCardProps) {

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block bg-card border border-border/50 rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1.5 hover:border-indigo-500/30 dark:hover:border-indigo-500/20 transition-all duration-300"
    >
      {/* Thumbnail Area */}
      <div className="aspect-[16/10] bg-muted/30 relative overflow-hidden">
        {project.hero_image ? (
          <img
            src={project.hero_image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/40 via-purple-50/20 to-pink-50/10 dark:from-indigo-950/20 dark:via-purple-950/10 dark:to-transparent flex items-center justify-center">
            {project.demo_url ? (
              <div className="flex flex-col items-center gap-2 text-indigo-500/60 dark:text-indigo-400/50 group-hover:scale-105 transition-transform duration-300">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span className="text-[10px] uppercase font-bold tracking-wider">Live Preview Available</span>
              </div>
            ) : (
              <span className="text-muted-foreground/50 text-[11px] uppercase font-bold tracking-wider">Code Repository Only</span>
            )}
          </div>
        )}

        {project.categories && (
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-sm border border-border/30 text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md"
          >
            {project.categories.name}
          </Badge>
        )}
      </div>

      {/* Body / Info */}
      <div className="p-5 space-y-4">
        {/* Title + Star Button */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold text-base text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200 line-clamp-1 flex-1">
            {project.title}
          </h3>
          <StarButton
            projectId={project.id}
            initialHasStarred={hasStarred}
            initialStarCount={project.star_count}
            variant="pill"
          />
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 min-h-[2.5rem]">
          {project.description}
        </p>

        {/* Tech Stack Badges */}
        {project.tech_stack.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.tech_stack.slice(0, 3).map((tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="text-[10px] font-medium border-border/50 text-muted-foreground bg-muted/10 px-1.5 py-0 rounded"
              >
                {tech}
              </Badge>
            ))}
            {project.tech_stack.length > 3 && (
              <Badge variant="outline" className="text-[10px] font-medium border-border/50 text-muted-foreground bg-muted/10 px-1.5 py-0 rounded">
                +{project.tech_stack.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Author / Footer */}
        {project.profiles && (
          <div className="flex items-center gap-2 pt-3.5 border-t border-border/40">
            {project.profiles.avatar_url ? (
              <img
                src={project.profiles.avatar_url}
                alt={project.profiles.username}
                className="w-5.5 h-5.5 rounded-full ring-2 ring-indigo-500/10 object-cover"
              />
            ) : (
              <div className="w-5.5 h-5.5 rounded-full bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-[10px] font-bold text-indigo-500">
                {project.profiles.username.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground font-semibold leading-none">
                {project.profiles.display_name || project.profiles.username}
              </span>
              <span className="text-[8px] text-muted-foreground/60">
                @{project.profiles.username}
              </span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}