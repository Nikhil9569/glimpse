"use client";

import { useState, useTransition, useEffect } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toggleStar } from "@/app/auth/actions/project-actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface StarButtonProps {
  projectId: string;
  initialHasStarred: boolean;
  initialStarCount: number;
  variant?: "pill" | "detail" | "sidebar";
}

export function StarButton({
  projectId,
  initialHasStarred,
  initialStarCount,
  variant = "pill",
}: StarButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [hasStarred, setHasStarred] = useState(initialHasStarred);
  const [starCount, setStarCount] = useState(initialStarCount);

  // Sync state when props change (e.g. server revalidation)
  useEffect(() => {
    setHasStarred(initialHasStarred);
    setStarCount(initialStarCount);
  }, [initialHasStarred, initialStarCount]);

  // Sync state when another StarButton instance triggers a toggle
  useEffect(() => {
    function handleGlobalToggle(e: Event) {
      const customEvent = e as CustomEvent<{
        projectId: string;
        hasStarred: boolean;
        starCount: number;
      }>;
      if (customEvent.detail.projectId === projectId) {
        setHasStarred(customEvent.detail.hasStarred);
        setStarCount(customEvent.detail.starCount);
      }
    }
    window.addEventListener("project-star-toggle", handleGlobalToggle);
    return () => window.removeEventListener("project-star-toggle", handleGlobalToggle);
  }, [projectId]);

  function handleStarToggle(e: React.MouseEvent) {
    // Prevent navigating when clicked inside a parent card Link
    if (variant === "pill") {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isPending) return;

    // Optimistic Update
    const nextHasStarred = !hasStarred;
    const nextStarCount = nextHasStarred ? starCount + 1 : Math.max(0, starCount - 1);
    
    setHasStarred(nextHasStarred);
    setStarCount(nextStarCount);

    // Dispatch global event to sync other instances
    window.dispatchEvent(
      new CustomEvent("project-star-toggle", {
        detail: { projectId, hasStarred: nextHasStarred, starCount: nextStarCount },
      })
    );

    startTransition(async () => {
      const result = await toggleStar(projectId);

      if (!result.ok) {
        // Rollback on error
        setHasStarred(hasStarred);
        setStarCount(starCount);

        // Dispatch rollback event to sync other instances
        window.dispatchEvent(
          new CustomEvent("project-star-toggle", {
            detail: { projectId, hasStarred, starCount },
          })
        );

        if (result.error === "not-signed-in") {
          toast.error("Please sign in to star projects!", {
            description: "You need a GitHub account session to interact.",
          });
        } else {
          toast.error("Error updating star", {
            description: result.error,
          });
        }
      } else {
        if (result.starred) {
          toast.success("Added to starred projects!", {
            description: "This project will now show higher in the showcase feed.",
          });
        } else {
          toast.success("Removed from starred projects.");
        }
      }
    });
  }

  // Pill variant (used on project cards)
  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleStarToggle}
        disabled={isPending}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 border cursor-pointer select-none transition-all duration-200 active:scale-95 disabled:opacity-70",
          hasStarred
            ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 dark:bg-amber-500/20"
            : "bg-zinc-100 dark:bg-zinc-900/50 border-border/30 text-muted-foreground hover:bg-zinc-200/50 dark:hover:bg-zinc-800"
        )}
        title={hasStarred ? "Unstar project" : "Star project"}
      >
        <Star
          size={11}
          className={cn(
            "transition-all duration-300",
            hasStarred ? "text-amber-500 fill-amber-500" : "text-muted-foreground/60 group-hover:text-amber-500"
          )}
        />
        <span className="font-sans font-semibold">{starCount}</span>
      </button>

    );
  }

  // Sidebar button variant (used on sidebar actions)
  if (variant === "sidebar") {
    return (
      <Button
        onClick={handleStarToggle}
        disabled={isPending}
        variant={hasStarred ? "default" : "outline"}
        size="lg"
        className={cn(
          "w-full font-semibold cursor-pointer transition-all duration-300 active:scale-98 disabled:opacity-70",
          hasStarred 
            ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500 shadow-sm shadow-amber-500/10" 
            : "border-border hover:bg-muted/50"
        )}
      >
        <Star 
          size={15} 
          className={cn("mr-2 transition-transform duration-300", hasStarred && "fill-current animate-pulse")} 
        />
        {hasStarred ? "Starred" : "Star Project"}
      </Button>
    );
  }

  // Detail header stats variant
  return (
    <button
      type="button"
      onClick={handleStarToggle}
      disabled={isPending}
      className={cn(
        "flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold transition-all duration-300 cursor-pointer select-none active:scale-95 disabled:opacity-70 shadow-sm",
        hasStarred
          ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 dark:bg-amber-500/20 shadow-amber-500/5"
          : "bg-zinc-100 dark:bg-zinc-900 border-border/40 text-muted-foreground hover:bg-zinc-200 dark:hover:bg-zinc-800"
      )}
    >
      <Star
        size={13}
        className={cn(
          "transition-all duration-300",
          hasStarred ? "text-amber-500 fill-amber-500" : "text-muted-foreground/60"
        )}
      />
      <span>
        {starCount}
      </span>
    </button>
  );
}
