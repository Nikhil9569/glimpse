import { createClient } from "@/lib/supabase/server";
import { ProjectCard } from "@/components/project-card";
import { CategoryChips } from "@/components/category-chips";

interface HomePageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const { category } = await searchParams;
  const supabase = await createClient();

  // Fetch categories for the filter chips
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("display_order");

  // Fetch projects with joined profile and category
  let projectsQuery = supabase
    .from("projects")
    .select(
      `
      id,
      title,
      description,
      category_id,
      tags,
      tech_stack,
      star_count,
      created_at,
      profiles ( username, display_name, avatar_url ),
      categories ( name )
    `
    )
    .order("created_at", { ascending: false });

  if (category) {
    projectsQuery = projectsQuery.eq("category_id", category);
  }

  const { data: projects, error } = await projectsQuery;

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      {/* Hero */}
      <section className="mb-12 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
          Find frontend projects worth cloning.
        </h1>
        <p className="text-lg text-stone-600">
          Discover beautifully-designed projects, see how they look across
          devices, and explore the code on GitHub.
        </p>
      </section>

      {/* Category filter */}
      {categories && categories.length > 0 && (
        <CategoryChips categories={categories} />
      )}

      {/* Project grid */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded text-sm mb-6">
          Error loading projects: {error.message}
        </div>
      )}

      {projects && projects.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-stone-200 rounded-lg">
          <p className="text-stone-600 mb-2">
            No projects yet{category ? " in this category" : ""}.
          </p>
          <p className="text-sm text-stone-500">
            Be the first to submit one!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <ProjectCard key={project.id} project={project as never} />
          ))}
        </div>
      )}
    </main>
  );
}