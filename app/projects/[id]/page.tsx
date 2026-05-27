import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, ArrowLeft, ExternalLink } from "lucide-react";
import { DeleteProjectButton } from "@/components/delete-project-button";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const supabase = await createClient();

// Fetch current user (to determine if they own this project)
const {
  data: { user },
} = await supabase.auth.getUser();

  // Fetch project with joined author and category
  const { data: project, error } = await supabase
    .from("projects")
    .select(
      `
      id,
      title,
      description,
      github_url,
      demo_url,
      category_id,
      tags,
      tech_stack,
      star_count,
      view_count,
      created_at,
      user_id,
      profiles ( username, display_name, avatar_url, github_url ),
      categories ( name )
    `
    )
    .eq("id", id)
    .single();

  if (error || !project) {
    notFound();
  }

  // TypeScript: Supabase nested selects return objects, but the generated
  // types think they're arrays. Cast for clarity.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const author = project.profiles as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const category = project.categories as any;

  const submittedDate = new Date(project.created_at).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 mb-6"
      >
        <ArrowLeft size={14} />
        Back to projects
      </Link>

      {/* Hero preview placeholder */}
      <div className="aspect-[16/9] bg-gradient-to-br from-stone-100 via-stone-200 to-stone-300 rounded-lg mb-8 relative">
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-stone-500 text-sm font-medium mb-2">
            Responsive preview coming in v2
          </span>
          <span className="text-stone-400 text-xs max-w-md">
            You&apos;ll be able to view this project across mobile, tablet, and
            desktop viewports directly here.
          </span>
        </div>
        {category && (
          <Badge
            variant="secondary"
            className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm"
          >
            {category.name}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Title + meta */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              {project.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-stone-600">
              <div className="flex items-center gap-1">
                <Star size={14} />
                {project.star_count} {project.star_count === 1 ? "star" : "stars"}
              </div>
              <span className="text-stone-400">·</span>
              <span>Submitted {submittedDate}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
              About
            </h2>
            <p className="text-stone-700 whitespace-pre-wrap leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Tech stack */}
          {project.tech_stack && project.tech_stack.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
                Tech stack
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech: string) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500 mb-3">
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* CTA buttons */}
          <div className="space-y-3 sticky top-6">
            <Button asChild size="lg" className="w-full">
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on GitHub
                <ExternalLink size={14} className="ml-2" />
              </a>
            </Button>

            {project.demo_url && (
              <Button asChild variant="outline" size="lg" className="w-full">
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Live Demo
                  <ExternalLink size={14} className="ml-2" />
                </a>
              </Button>
            )}

            {user?.id === project.user_id && (
  <div className="pt-3 border-t border-stone-200">
    <DeleteProjectButton projectId={project.id} projectTitle={project.title} />
  </div>
          )}
          </div>

          {/* Author card */}
          {author && (
            <div className="border border-stone-200 rounded-lg p-4 bg-white">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                Submitted by
              </h3>
              <div className="flex items-center gap-3">
                {author.avatar_url && (
                  <img
                    src={author.avatar_url}
                    alt={author.username}
                    className="w-10 h-10 rounded-full"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {author.display_name || author.username}
                  </div>
                  {author.github_url && (
                    <a
                      href={author.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-stone-500 hover:text-stone-900 truncate block"
                    >
                      @{author.username}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}