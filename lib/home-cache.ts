import { createClient } from "@supabase/supabase-js";
import { redis, HOME_CACHE_KEY } from "@/lib/redis";

async function fetchHomepageData(category?: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );

  const categoriesQuery = supabase
    .from("categories")
    .select("id, name")
    .order("display_order");

  let projectsQuery = supabase
    .from("projects")
    .select(`
      id, title, description, category_id,
      demo_url, hero_image, tags, tech_stack,
      star_count, created_at,
      profiles(username, display_name, avatar_url),
      categories(name)
    `)
    .order("star_count", { ascending: false })
    .order("created_at", { ascending: false });

  if (category) {
    projectsQuery = projectsQuery.eq(
      "category_id",
      category
    );
  }

  const [categories, projects] = await Promise.all([
    categoriesQuery,
    projectsQuery,
  ]);

  return {
    categories: categories.data,
    projects: projects.data,
    error: projects.error,
    categoryError: categories.error,
  };
}

export async function getHomepageData(category?: string) {
  if (!redis || category) {
    return fetchHomepageData(category);
  }

  try {
    const cached = await redis.get<
      Awaited<ReturnType<typeof fetchHomepageData>>
    >(HOME_CACHE_KEY);

    if (cached) {
      console.log("Homepage CACHE HIT");
      return cached;
    }

    console.log("Homepage CACHE MISS");
  } catch {
    console.warn("Redis read failed");
  }

  const result = await fetchHomepageData(category);

  if (!result.error && !result.categoryError) {
    try {
      await redis.set(HOME_CACHE_KEY, result, {
        ex: 120,
      });
    } catch {
      console.warn("Redis write failed");
    }
  }

  return result;
}