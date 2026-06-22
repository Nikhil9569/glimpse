import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DeleteProjectButton } from "@/components/delete-project-button";
import { ViewportPreview } from "@/components/viewport-preview";
import { StarButton } from "@/components/star-button";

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

  // Fetch whether user has starred this project
  let hasStarred = false;
  if (user) {
    const { data: star } = await supabase
      .from("stars")
      .select("user_id")
      .eq("project_id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    hasStarred = !!star;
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
    <main className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full bg-grid-pattern/30">
      {/* Back link */}
      <Link
        href="/"
        className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 mb-8 transition-colors duration-200"
      >
        <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform duration-200" />
        Back to gallery
      </Link>

      {/* Main Page Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left / Main Column */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Header Info */}
          <div className="space-y-4">
            {category && (
              <Badge 
                variant="secondary" 
                className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5"
              >
                {category.name}
              </Badge>
            )}
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              {project.title}
            </h1>
            
            {/* Quick Stats Grid */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-semibold">
              <StarButton
                projectId={project.id}
                initialHasStarred={hasStarred}
                initialStarCount={project.star_count}
                variant="detail"
              />
              <span className="text-border/60 hidden sm:inline">|</span>
              <div className="flex items-center gap-1">
                <span>Submitted {submittedDate}</span>
              </div>
            </div>

          </div>

          {/* Viewport Preview / Hero Image */}
          <div className="w-full">
            {project.demo_url ? (
              <ViewportPreview demoUrl={project.demo_url} />
            ) : (
              <div className="aspect-[16/9] bg-gradient-to-br from-zinc-100 via-zinc-200/50 to-zinc-100 dark:from-zinc-900/40 dark:via-zinc-900/10 dark:to-transparent rounded-xl border border-border flex flex-col items-center justify-center text-center p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-40" />
                <span className="text-muted-foreground text-sm font-bold uppercase tracking-wider mb-2 relative z-10">No live preview</span>
                <span className="text-muted-foreground/70 text-xs max-w-sm relative z-10 leading-relaxed">
                  This showcase item does not provide a live deployment URL. You can inspect its structure and download the codebase using the GitHub link.
                </span>
              </div>
            )}
          </div>

          {/* Description Section */}
          <div className="bg-card border border-border/60 dark:border-border/30 rounded-xl p-6 shadow-sm space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              About Glimpse Showcase
            </h2>
            <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Tech Stack & Tags Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tech Stack */}
            {project.tech_stack && project.tech_stack.length > 0 && (
              <div className="bg-card border border-border/60 dark:border-border/30 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Technologies Used
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.tech_stack.map((tech: string) => (
                    <Badge 
                      key={tech} 
                      variant="outline"
                      className="bg-muted/20 border-border/60 text-muted-foreground font-medium px-2 py-0.5 rounded"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div className="bg-card border border-border/60 dark:border-border/30 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Project Tags
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag: string) => (
                    <Badge 
                      key={tag} 
                      variant="secondary"
                      className="bg-zinc-100 dark:bg-zinc-900 border border-border/30 text-muted-foreground font-semibold px-2 py-0.5 rounded-full"
                    >
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right / Sidebar Column */}
        <aside className="space-y-6">
          
          {/* Action CTAs */}
          <div className="bg-card border border-border/60 dark:border-border/30 rounded-xl p-6 shadow-sm space-y-4 sticky top-24">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Repository Actions
            </h3>
            
            <div className="space-y-3">
              <Button asChild size="lg" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-500/10 cursor-pointer">
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore Codebase
                  <ExternalLink size={14} className="ml-2" />
                </a>
              </Button>

              {project.demo_url && (
                <Button asChild variant="outline" size="lg" className="w-full font-semibold border-border hover:bg-muted/50 cursor-pointer">
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Live Site
                    <ExternalLink size={14} className="ml-2" />
                  </a>
                </Button>
              )}

              <StarButton
                projectId={project.id}
                initialHasStarred={hasStarred}
                initialStarCount={project.star_count}
                variant="sidebar"
              />


              {user?.id === project.user_id && (
                <div className="pt-3 border-t border-border/40 flex flex-col gap-2">
                  <Button asChild variant="outline" size="lg" className="w-full font-semibold border-border hover:bg-muted/50 cursor-pointer">
                    <Link href={`/projects/${project.id}/edit`}>
                      Edit Project Details
                    </Link>
                  </Button>
                  <DeleteProjectButton projectId={project.id} projectTitle={project.title} />
                </div>
              )}
            </div>
          </div>

          {/* Author Details card */}
          {author && (
            <div className="bg-card border border-border/60 dark:border-border/30 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Developer Profile
              </h3>
              
              <div className="flex items-center gap-3">
                {author.avatar_url ? (
                  <img
                    src={author.avatar_url}
                    alt={author.username}
                    className="w-11 h-11 rounded-full ring-2 ring-indigo-500/10 object-cover"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-indigo-500/10 dark:bg-indigo-400/10 flex items-center justify-center text-xs font-bold text-indigo-500">
                    {author.username.substring(0, 2).toUpperCase()}
                  </div>
                )}
                
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">
                    {author.display_name || author.username}
                  </div>
                  {author.github_url && (
                    <a
                      href={author.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline truncate block"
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