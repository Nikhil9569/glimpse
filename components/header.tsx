import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SignInButton } from "@/components/auth/sign-in-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { HeaderNav } from "@/components/header-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight hover:opacity-90 transition-opacity">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-[11px] text-white font-extrabold shadow-sm shadow-indigo-500/20">
            G
          </span>
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
            Glimpse
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <HeaderNav />
              <div className="flex items-center gap-2 pl-2 border-l border-border/40">
                {user.user_metadata?.avatar_url && (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.user_name ?? "User"}
                    className="w-7 h-7 rounded-full ring-2 ring-indigo-500/10 dark:ring-indigo-400/20 object-cover"
                  />
                )}
                <span className="text-xs font-semibold text-muted-foreground hidden sm:inline-block max-w-[100px] truncate">
                  {user.user_metadata?.user_name ??
                    user.user_metadata?.full_name ??
                    user.email}
                </span>
              </div>
              <SignOutButton />
            </>
          ) : (
            <SignInButton />
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}