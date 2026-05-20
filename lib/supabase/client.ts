import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for use in Client Components and browser code.
 * Reads credentials from NEXT_PUBLIC_* env vars at build time.
 *
 * This client respects Row Level Security policies — even though
 * the key is exposed to browsers, users can only access data their
 * RLS policies allow.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}