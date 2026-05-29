"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/auth/actions/auth-actions";

export function SignOutButton() {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await signOut();
    });
  }

  return (
    <Button onClick={handleClick} disabled={isPending} variant="outline" size="sm">
      {isPending ? (
        <>
          <span className="inline-block w-3.5 h-3.5 mr-2 border-2 border-stone-400/30 border-t-stone-700 rounded-full animate-spin" />
          Signing out...
        </>
      ) : (
        "Sign out"
      )}
    </Button>
  );
}