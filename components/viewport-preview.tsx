"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  ExternalLink 
} from "lucide-react";

// ============================================================================
// VIEWPORT PRESETS
// ============================================================================

const VIEWPORTS = [
  { id: "mobile", label: "Mobile", width: 375, icon: Smartphone },
  { id: "tablet", label: "Tablet", width: 768, icon: Tablet },
  { id: "desktop", label: "Desktop", width: 1280, icon: Monitor },
] as const;

type ViewportId = (typeof VIEWPORTS)[number]["id"];

interface ViewportPreviewProps {
  demoUrl: string;
}

export function ViewportPreview({ demoUrl }: ViewportPreviewProps) {
  const [activeId, setActiveId] = useState<ViewportId>("desktop");
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(0); // Key to force iframe reload
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Refs and state for dynamic scaling
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Monitor container width to scale down larger viewports
  useEffect(() => {
    if (!containerRef.current) return;
    
    setContainerWidth(containerRef.current.clientWidth);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [activeId]);

  const activeViewport = VIEWPORTS.find((v) => v.id === activeId)!;

  const handleRefresh = () => {
    setIsLoading(true);
    setKey((prev) => prev + 1);
  };

  // Calculate dynamic scale factor
  const targetWidth = activeViewport.width;
  // Account for padding inside container (p-6 is 24px left + 24px right = 48px)
  const availableWidth = Math.max(0, containerWidth - 48);
  const scale = availableWidth < targetWidth ? availableWidth / targetWidth : 1;
  const scaledHeight = 620 * scale;

  return (
    <div className="rounded-xl border border-border bg-card shadow-lg overflow-hidden transition-all duration-300">
      {/* Premium Browser Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-border bg-zinc-50 dark:bg-zinc-900/60">
        
        {/* Mock Browser Window Navigation Actions */}
        <div className="flex items-center gap-4 shrink-0">
          {/* Navigation Arrows */}
          <div className="flex items-center gap-1 text-muted-foreground/40">
            <button type="button" disabled className="p-1 rounded hover:bg-muted/50 transition-colors">
              <ChevronLeft size={15} />
            </button>
            <button type="button" disabled className="p-1 rounded hover:bg-muted/50 transition-colors">
              <ChevronRight size={15} />
            </button>
            <button 
              type="button" 
              onClick={handleRefresh}
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              title="Refresh Preview"
            >
              <RotateCw size={14} className={isLoading ? "animate-spin text-indigo-500" : ""} />
            </button>
          </div>
        </div>

        {/* HTTPS Address Bar */}
        <div className="flex-1 max-w-xl mx-auto w-full min-w-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-background border border-border rounded-lg text-xs font-mono text-muted-foreground/80 shadow-inner">
            <Lock size={12} className="text-emerald-500 shrink-0" />
            <span className="truncate select-all flex-1 text-left">{demoUrl}</span>
            <a 
              href={demoUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-muted-foreground hover:text-indigo-500 shrink-0 p-0.5"
              title="Open in new tab"
            >
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Viewport Selectors */}
        <div className="flex items-center gap-3 justify-end shrink-0">
          <div className="flex items-center gap-0.5 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-border/40 shrink-0">
            {VIEWPORTS.map((viewport) => {
              const Icon = viewport.icon;
              const isActive = activeId === viewport.id;
              return (
                <button
                  key={viewport.id}
                  type="button"
                  onClick={() => setActiveId(viewport.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shrink-0",
                    isActive
                      ? "bg-background text-indigo-600 dark:text-indigo-400 shadow-sm border border-border/30"
                      : "text-muted-foreground hover:text-foreground bg-transparent border border-transparent"
                  )}
                  aria-pressed={isActive}
                >
                  <Icon size={13} className={isActive ? "text-indigo-500" : "text-muted-foreground/75"} />
                  <span className={cn("hidden", isActive ? "sm:inline" : "md:inline")}>
                    {viewport.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-[10px] font-bold font-mono text-muted-foreground/70 bg-zinc-100 dark:bg-zinc-800 border border-border/40 rounded px-1.5 py-1 hidden sm:block shrink-0">
            {activeViewport.width}px
          </div>
        </div>
      </div>

      {/* Interactive Frame Wrapper */}
      <div 
        ref={containerRef}
        className="flex justify-center p-6 bg-zinc-100/50 dark:bg-zinc-900/30 overflow-hidden"
        style={{ height: `${scaledHeight + 48}px` }} // Scaled height + padding (p-6 is 24px top + 24px bottom = 48px)
      >
        <div
          className="bg-background rounded-xl border border-border shadow-xl transition-all duration-300 ease-in-out overflow-hidden relative origin-top shrink-0"
          style={{
            width: `${targetWidth}px`,
            height: "620px",
            transform: `scale(${scale})`,
          }}
        >
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-20 backdrop-blur-xs">
              <div className="flex flex-col items-center gap-3">
                <div className="relative flex items-center justify-center">
                  <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
                  <div className="absolute w-5 h-5 border-2 border-transparent border-t-pink-500 rounded-full animate-spin-reverse duration-1000" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground animate-pulse">Rendering layout...</span>
              </div>
            </div>
          )}

          {/* The iframe viewport */}
          <iframe
            key={key}
            ref={iframeRef}
            src={demoUrl}
            title="Project live preview"
            className="w-full h-full border-0 bg-background"
            onLoad={() => setIsLoading(false)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}