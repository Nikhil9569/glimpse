import { Redis } from "@upstash/redis";

export const redis =
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

export const HOME_CACHE_KEY = "glimpse:homepage:v1";

export async function invalidateHomepageCache() {
  try {
    await redis?.del(HOME_CACHE_KEY);
  } catch {
    console.warn("Redis invalidation failed");
  }
}

export function getUserStarsCacheKey(userId: string) {
  return `glimpse:stars:v1:${userId}`;
}

export async function invalidateUserStarsCache(
  userId: string
) {
  try {
    await redis?.del(getUserStarsCacheKey(userId));
  } catch {
    console.warn("User stars cache invalidation failed");
  }
}

export function getProjectCacheKey(projectId: string) {
  return `glimpse:project:v1:${projectId}`;
}

export function getPopularityKey() {
  const date = new Date().toISOString().slice(0, 10);

  return `glimpse:popularity:v1:${date}`;
}

export async function invalidateProjectCache(
  projectId: string
) {
  try {
    await redis?.del(getProjectCacheKey(projectId));
  } catch {
    console.warn("Project cache invalidation failed");
  }
}