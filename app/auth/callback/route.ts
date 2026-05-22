import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/**
 * GitHub OAuth callback handler.
 *
 * After the user authorizes our app on GitHub, Supabase redirects here
 * with a `?code=...` query param. We exchange that code for a session,
 * which sets the auth cookies that authenticate future requests.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Where to send the user after sign-in succeeds (or fails).
  // Defaults to home, but can be overridden via `?next=/some/path`.
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Success — redirect to the intended destination
      return NextResponse.redirect(`${origin}${next}`);
    }

    // If exchange failed, log the error for debugging
    console.error("Auth callback error:", error.message);
  }

  // Failure — redirect to an error page
  return NextResponse.redirect(`${origin}/auth/error`);
}