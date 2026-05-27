"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// ============================================================================
// VIEWPORT PRESETS
// ============================================================================
// These widths match typical real-world device viewports. The site loaded
// inside the iframe will see these as its window width and reflow accordingly.

const VIEWPORTS = [
  { id: "mobile", label: "Mobile", width: 375, icon: "📱" },
  { id: "tablet", label: "Tablet", width: 768, icon: "💻" },
  { id: "desktop", label: "Desktop", width: 1280, icon: "🖥️" },
] as const;

type ViewportId = (typeof VIEWPORTS)[number]["id"];

// ============================================================================
// COMPONENT
// ============================================================================

interface ViewportPreviewProps {
  demoUrl: string;
}

export function ViewportPreview({ demoUrl }: ViewportPreviewProps) {
  // Active viewport id ("mobile" | "tablet" | "desktop")
  const [activeId, setActiveId] = useState<ViewportId>("desktop");

  // Loading state for the iframe
  const [isLoading, setIsLoading] = useState(true);

  // We use a ref to detect if the iframe never fires its `load` event
  // (could indicate the site is blocking embedding via X-Frame-Options)
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // On first mount, set a smart default based on the visitor's device.
  // This runs only in the browser, never on the server.
  useEffect(() => {
    const w = window.innerWidth;
    if (w < 768) setActiveId("mobile");
    else if (w < 1024) setActiveId("tablet");
    else setActiveId("desktop");
  }, []);

  // Whenever the active viewport changes, reset the loading state so
  // the skeleton flashes briefly during the new render. (Iframe doesn't
  // actually re-fetch — just re-renders at new width.)
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [activeId]);

  const activeViewport = VIEWPORTS.find((v) => v.id === activeId)!;

  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 bg-white">
        {/* Viewport buttons */}
        <div className="flex items-center gap-1">
          {VIEWPORTS.map((viewport) => (
            <button
              key={viewport.id}
              type="button"
              onClick={() => setActiveId(viewport.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                activeId === viewport.id
                  ? "bg-stone-900 text-white"
                  : "bg-transparent text-stone-600 hover:bg-stone-100"
              )}
              aria-pressed={activeId === viewport.id}
            >
              <span>{viewport.icon}</span>
              <span>{viewport.label}</span>
            </button>
          ))}
        </div>

        {/* Current width indicator */}
        <div className="text-xs font-mono text-stone-500">
          {activeViewport.width}px
        </div>
      </div>

      {/* Preview area */}
      <div className="flex justify-center p-6 bg-stone-100 min-h-[480px]">
        <div
          className="bg-white rounded-md shadow-sm transition-all duration-300 ease-in-out overflow-hidden relative"
          style={{
            width: `${activeViewport.width}px`,
            maxWidth: "100%",
            height: "600px",
          }}
        >
          {/* Loading skeleton — visible while the iframe is loading */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-50 z-10">
              <div className="flex flex-col items-center gap-2 text-stone-400">
                <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin" />
                <span className="text-xs">Loading preview...</span>
              </div>
            </div>
          )}

          {/* The actual iframe */}
          <iframe
            ref={iframeRef}
            src={demoUrl}
            title="Project preview"
            className="w-full h-full border-0"
            onLoad={() => setIsLoading(false)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}