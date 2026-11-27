
import { createClient } from "@supabase/supabase-js";
import {
  redis,
  getProjectCacheKey,
  getPopularityKey
} from "@/lib/redis";

const HOT_THRESHOLD = 3;
const CACHE_TTL = 120;

async function fetchProject(id: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    }
  );

  return supabase
    .from("projects")
    .select(`
      id, title, description,
      github_url, demo_url, category_id,
      tags, tech_stack, star_count,
      view_count, created_at, user_id,
      profiles(username, display_name, avatar_url, github_url),
      categories(name)
    `)
    .eq("id", id)
    .single();
}

type Project = NonNullable<
  Awaited<ReturnType<typeof fetchProject>>["data"]
>;

async function trackAccess(id: string) {
  if (!redis) return 0;

  const key = getPopularityKey();

  const [frequency] = await redis
    .multi()
    .zincrby(key, 1, id)
    .expire(key, 172800)
    .exec<[number, number]>();

  return frequency;
}

export async function getProjectData(id: string) {
  const cacheKey = getProjectCacheKey(id);

  if (redis) {
    try {
      const cached = await redis.get<Project>(cacheKey);

      if (cached !== null) {
        console.log("Project CACHE HIT");

        try {
          await trackAccess(id);
        } catch {
          console.warn("Access tracking failed");
        }

        return { data: cached, error: null };
      }

      console.log("Project CACHE MISS");
    } catch {
      console.warn("Project cache read failed");
    }
  }

  const result = await fetchProject(id);

  if (!result.error && result.data && redis) {
    try {
      const frequency = await trackAccess(id);

      console.log("Project access frequency:", frequency);

      if (frequency >= HOT_THRESHOLD) {
        await redis.set(cacheKey, result.data, {
          ex: CACHE_TTL
        });

        console.log("HOT PROJECT CACHED");
      }
    } catch {
      console.warn("Project caching failed");
    }
  }

  return result;
}
