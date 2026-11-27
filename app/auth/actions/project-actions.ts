"use server";

import { createClient } from "@/lib/supabase/server";
import { projectSchema } from "@/lib/validation/project-schema";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { invalidateHomepageCache, invalidateUserStarsCache, invalidateProjectCache } from "@/lib/redis";

/**
 * Server action for submitting a new project.
 * Re-validates input using the same Zod schema as the client form.
 * Inserts into Supabase, then redirects to the homepage.
 */
export async function submitProject(formData: FormData) {
  const supabase = await createClient();

  // 1. Check user is signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/?error=not-signed-in");
  }

  // 2. Parse form data
  const rawInput = {
    title: formData.get("title")?.toString() ?? "",
    description: formData.get("description")?.toString() ?? "",
    github_url: formData.get("github_url")?.toString() ?? "",
    demo_url: formData.get("demo_url")?.toString() ?? "",
    hero_image: formData.get("hero_image")?.toString() ?? "",
    category_id: formData.get("category_id")?.toString() ?? "",
    tags: (formData.get("tags")?.toString() ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    tech_stack: (formData.get("tech_stack")?.toString() ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  };

  // 3. Server-side validation with same Zod schema
  const parsed = projectSchema.safeParse(rawInput);

  if (!parsed.success) {
    // For now, return the errors as a simple string.
    // In a future iteration we can return them to the form for inline display.
    const firstError =
      parsed.error.issues[0]?.message ?? "Validation failed";
    return { ok: false as const, error: firstError };
  }

  // 4. Insert into Supabase
  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    github_url: parsed.data.github_url,
    demo_url: parsed.data.demo_url || null,
    hero_image: parsed.data.hero_image || null,
    category_id: parsed.data.category_id,
    tags: parsed.data.tags,
    tech_stack: parsed.data.tech_stack,
  });

  if (error) {
    console.error("Project insert error:", error.message);
    return { ok: false as const, error: error.message };
  }

  // 5. Revalidate the homepage cache so the new project shows up
  await invalidateHomepageCache();
  revalidatePath("/");

  // 6. Redirect to home
  redirect("/");
}

export async function deleteProject(projectId: string) {
  const supabase = await createClient();

  // Verify user is signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Not signed in" };
  }

  // Delete the project. RLS policy ensures only the owner can delete.
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    console.error("Delete error:", error.message);
    return { ok: false as const, error: error.message };
  }
  await Promise.all([
  invalidateHomepageCache(),
  invalidateProjectCache(projectId)
  ]);
  revalidatePath("/");
  redirect("/");
}

export async function toggleStar(projectId: string) {
  const supabase = await createClient();

  // Check user is signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "not-signed-in" };
  }

  // Check if already starred
  const { data: existingStar, error: fetchError } = await supabase
    .from("stars")
    .select("user_id")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    console.error("Fetch star error:", fetchError.message);
    return { ok: false as const, error: fetchError.message };
  }

  if (existingStar) {
    // Unstar
    const { error: deleteError } = await supabase
      .from("stars")
      .delete()
      .eq("project_id", projectId)
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Delete star error:", deleteError.message);
      return { ok: false as const, error: deleteError.message };
    }
  } else {
    // Star
    const { error: insertError } = await supabase
      .from("stars")
      .insert({
        project_id: projectId,
        user_id: user.id,
      });

    if (insertError) {
      console.error("Insert star error:", insertError.message);
      return { ok: false as const, error: insertError.message };
    }
  }

  // Revalidate lists and detail page
  await Promise.all([
  invalidateHomepageCache(),
  invalidateUserStarsCache(user.id),
  invalidateProjectCache(projectId)
  ]);
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`);
  return { ok: true as const, starred: !existingStar };
}

export async function updateProject(projectId: string, formData: FormData) {
  const supabase = await createClient();

  // 1. Check user is signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "Not signed in" };
  }

  // 2. Parse form data
  const rawInput = {
    title: formData.get("title")?.toString() ?? "",
    description: formData.get("description")?.toString() ?? "",
    github_url: formData.get("github_url")?.toString() ?? "",
    demo_url: formData.get("demo_url")?.toString() ?? "",
    hero_image: formData.get("hero_image")?.toString() ?? "",
    category_id: formData.get("category_id")?.toString() ?? "",
    tags: (formData.get("tags")?.toString() ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    tech_stack: (formData.get("tech_stack")?.toString() ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  };

  // 3. Server-side validation
  const parsed = projectSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Validation failed";
    return { ok: false as const, error: firstError };
  }

  // 4. Update in Supabase
  const { error } = await supabase
    .from("projects")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      github_url: parsed.data.github_url,
      demo_url: parsed.data.demo_url || null,
      hero_image: parsed.data.hero_image || null,
      category_id: parsed.data.category_id,
      tags: parsed.data.tags,
      tech_stack: parsed.data.tech_stack,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId);

  if (error) {
    console.error("Project update error:", error.message);
    return { ok: false as const, error: error.message };
  }

  // 5. Revalidate cache
  await Promise.all([
  invalidateHomepageCache(),
  invalidateProjectCache(projectId)
  ]);
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`);

  // 6. Redirect back to the project page
  redirect(`/projects/${projectId}`);
}
