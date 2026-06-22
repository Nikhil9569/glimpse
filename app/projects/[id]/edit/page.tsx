import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { ProjectForm } from "@/components/project-form";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // 1. Fetch current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/?error=signin-required`);
  }

  // 2. Fetch project
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, title, description, github_url, demo_url, hero_image, category_id, tags, tech_stack, user_id")
    .eq("id", id)
    .single();

  if (error || !project) {
    notFound();
  }

  // 3. Verify user ownership
  if (user.id !== project.user_id) {
    redirect(`/projects/${id}?error=unauthorized`);
  }

  // 4. Fetch categories for selection
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("display_order");

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Edit project details
        </h1>
        <p className="text-stone-600 text-sm">
          Update your project details below. Changes will be reflected immediately.
        </p>
      </div>

      <ProjectForm categories={categories ?? []} project={project as never} />
    </main>
  );
}
