import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProjectCard } from "@/components/project-card";
import { CategoryChips } from "@/components/category-chips";
import { getHomepageData } from "@/lib/home-cache";
import { redis, getUserStarsCacheKey } from "@/lib/redis";

interface HomePageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const { category } = await searchParams;
  const supabase = await createClient();



const getUserStars = async (): Promise<string[]> => {

  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || !userId) return [];

  const cacheKey = getUserStarsCacheKey(userId);

  // 1. Check Redis
  if (redis) {
    try {
      const cached = await redis.get<string[]>(cacheKey);

      if (cached !== null) {
        console.log("User Stars CACHE HIT");

        return cached;
      }

      console.log("User Stars CACHE MISS");
    } catch {
      console.warn("Stars cache read failed");
    }
  }

  // 2. Fetch from Supabase
  const { data: stars, error: starsError } = await supabase
    .from("stars")
    .select("project_id")
    .eq("user_id", userId);

  if (starsError) {
    console.warn("Stars fetching failed");
    return [];
  }

  const starIds = stars?.map((s) => s.project_id) ?? [];

  // 3. Store successful results in Redis
  if (redis) {
    try {
      await redis.set(cacheKey, starIds, {
        ex: 60,
      });
    } catch {
      console.warn("Stars cache write failed");
    }
  }
  return starIds;
};


const [
  { categories, projects, error },
  userStars
] = await Promise.all([
  getHomepageData(category),
  getUserStars()
]);
  
  return (
    <main className="relative flex-1 w-full bg-grid-pattern py-12 sm:py-16 md:py-20 overflow-hidden">
      {/* Decorative Radial Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none dark:bg-indigo-500/5" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none dark:bg-purple-500/5" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Hero Banner */}
        <section className="mb-16 max-w-3xl space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-foreground">
            Find frontend projects <br className="hidden sm:inline" />
            <span className="gradient-text">worth cloning.</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
            Browse beautifully-designed interfaces, interact with them directly using cross-device viewport previews, and clone the source code on GitHub.
          </p>
        </section>

        {/* Categories Section */}
        {categories && categories.length > 0 && (
          <CategoryChips categories={categories} activeCategory={category} />
        )}

        {/* Error Handling */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm mb-6">
            Error loading projects: {error.message}
          </div>
        )}

        {/* Project Grid */}
        {projects && projects.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded-xl bg-card/50 backdrop-blur-xs flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-muted/40 flex items-center justify-center text-muted-foreground/60 mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
              </svg>
            </div>
            <p className="text-foreground font-bold mb-1">No projects found</p>
            <p className="text-xs text-muted-foreground mb-6 max-w-xs">
              {category ? "There are currently no projects matching this category filters." : "Be the first to submit a frontend showcase!"}
            </p>
            <Link 
              href="/submit" 
              className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-indigo-500/10 cursor-pointer"
            >
              Submit a project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects?.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={project as never} 
                hasStarred={userStars.includes(project.id)} 
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
