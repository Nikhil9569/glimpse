import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProjectForm } from "@/components/project-form";

export default async function SubmitPage() {
  const supabase = await createClient();

  // Check user is signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/?error=signin-required");
  }

  // Fetch categories for the dropdown
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("display_order");

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Submit a project
        </h1>
        <p className="text-stone-600 text-sm">
          Share your frontend project with the community. It will appear on
          the homepage after submission.
        </p>
      </div>

      <ProjectForm categories={categories ?? []} />
    </main>
  );
}