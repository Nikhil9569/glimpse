"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

/**
 * Initiates GitHub OAuth flow.
 * Server Action — called by clicking the "Sign in with GitHub" button.
 */
export async function signInWithGitHub() {
  const supabase = await createClient();
  const headersList = await headers();
  const origin = headersList.get("origin") ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    console.error("Sign-in error:", error.message);
    redirect("/auth/error");
  }

  if (data.url) {
    redirect(data.url);
  }
}

/**
 * Signs the user out, clears the session cookies, redirects to home.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}