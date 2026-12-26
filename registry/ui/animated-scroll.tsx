"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { cn } from "@/lib/utils";

export interface AnimatedScrollContent {
  eyebrow?: string;
  heading: string;
  description: React.ReactNode;
}

export interface AnimatedScrollPage {
  leftBgImage?: string | null;
  rightBgImage?: string | null;
  leftContent?: AnimatedScrollContent | null;
  rightContent?: AnimatedScrollContent | null;
}

export interface AnimatedScrollProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Slide definitions for the opposing split-screen curtain panels. */
  pages?: AnimatedScrollPage[];
  /** 1-indexed initial active slide. */
  initialPage?: number;
  /** Transition duration in milliseconds. */
  durationMs?: number;
  /** Confine wheel & keyboard listeners to this container instead of window. */
  contained?: boolean;
  /** Show the right-side rail controls and bottom page index counter. */
  showControls?: boolean;
  /** Automatically cycle through slides (pauses on hover). */
  autoPlay?: boolean;
  /** Interval in milliseconds between autoplay transitions. */
  autoPlayIntervalMs?: number;
  /** Optional callback invoked when the active page changes (1-indexed). */
  onPageChange?: (page: number) => void;
}

export const ANIMATED_SCROLL_DEMO_PAGES: AnimatedScrollPage[] = [
  {
    leftBgImage:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80",
    rightBgImage: null,
    leftContent: null,
    rightContent: {
      eyebrow: "01 / Horizon",
      heading: "Split-Screen Curtain",
      description:
        "Opposing panels glide past one another in calm, weighted lockstep as you scroll.",
    },
  },
  {
    leftBgImage: null,
    rightBgImage:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80",
    leftContent: {
      eyebrow: "02 / Nocturne",
      heading: "Opposing Motion",
      description:
        "Each side travels in counter-direction so typography and photography trade focus effortlessly.",
    },
    rightContent: null,
  },
  {
    leftBgImage:
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=80",
    rightBgImage: null,
    leftContent: null,
    rightContent: {
      eyebrow: "03 / Atmosphere",
      heading: "Midpoint Reveal",
      description:
        "A disciplined editorial rhythm built for lookbooks, case studies, and feature storytelling.",
    },
  },
  {
    leftBgImage: null,
    rightBgImage:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80",
    leftContent: {
      eyebrow: "04 / Elevation",
      heading: "Keyboard & Wheel",
      description:
        "Navigate with mouse wheel, arrow keys, or the floating rail while respecting reduced motion.",
    },
    rightContent: null,
  },
  {
    leftBgImage:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    rightBgImage: null,
    leftContent: null,
    rightContent: {
      eyebrow: "05 / Finale",
      heading: "Seamless Cadence",
      description:
        "Works full-bleed as a viewport showcase or neatly contained inside any documentation frame.",
    },
  },
];

function SlidePanelContent({ content }: { content: AnimatedScrollContent }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6 sm:p-10 md:p-12 text-center">
      {content.eyebrow && (
        <span className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
          {content.eyebrow}
        </span>
      )}
      <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-[-0.03em] text-white max-w-sm">
        {content.heading}
      </h2>
      {typeof content.description === "string" ? (
        <p className="mt-3 max-w-sm text-xs sm:text-sm leading-relaxed text-zinc-400">
          {content.description}
        </p>
      ) : (
        <div className="mt-3 max-w-sm text-xs sm:text-sm leading-relaxed text-zinc-400">
          {content.description}
        </div>
      )}
    </div>
  );
}

export function AnimatedScroll({
  pages = ANIMATED_SCROLL_DEMO_PAGES,
  initialPage = 1,
  durationMs = 900,
  contained = false,
  showControls = true,
  autoPlay = false,
  autoPlayIntervalMs = 3800,
  onPageChange,
  className,
  style,
  ...props
}: AnimatedScrollProps) {
  const numOfPages = pages.length;
  const clampedInitial = Math.max(1, Math.min(numOfPages, initialPage));

  const [currentPage, setCurrentPage] = React.useState<number>(clampedInitial);
  const [hovered, setHovered] = React.useState<boolean>(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const lockRef = React.useRef<boolean>(false);
  const lockTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentPageRef = React.useRef<number>(clampedInitial);

  React.useEffect(() => {
    currentPageRef.current = currentPage;
    onPageChange?.(currentPage);
  }, [currentPage, onPageChange]);

  const clearLockTimer = React.useCallback(() => {
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearLockTimer, [clearLockTimer]);

  const goToPage = React.useCallback(
    (target: number) => {
      if (numOfPages === 0) return;
      const next = Math.max(1, Math.min(numOfPages, target));
      if (next === currentPageRef.current) return;
      setCurrentPage(next);
    },
    [numOfPages]
  );

  const stepWithLock = React.useCallback(
    (delta: 1 | -1): boolean => {
      if (lockRef.current) return true;
      const next = currentPageRef.current + delta;
      if (next < 1 || next > numOfPages) return false;
      lockRef.current = true;
      setCurrentPage(next);
      clearLockTimer();
      lockTimerRef.current = setTimeout(() => {
        lockRef.current = false;
      }, durationMs);
      return true;
    },
    [clearLockTimer, durationMs, numOfPages]
  );

  React.useEffect(() => {
    if (contained) {
      const node = containerRef.current;
      if (!node) return;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaY) < 6) return;
        const stepped = stepWithLock(e.deltaY > 0 ? 1 : -1);
        if (stepped) e.preventDefault();
      };
      node.addEventListener("wheel", onWheel, { passive: false });
      return () => node.removeEventListener("wheel", onWheel);
    }

    const onWindowWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 6) return;
      stepWithLock(e.deltaY > 0 ? 1 : -1);
    };

    const onWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowUp") {
        if (stepWithLock(-1)) e.preventDefault();
      } else if (e.key === "ArrowDown") {
        if (stepWithLock(1)) e.preventDefault();
      }
    };

    window.addEventListener("wheel", onWindowWheel, { passive: true });
    window.addEventListener("keydown", onWindowKeyDown);
    return () => {
      window.removeEventListener("wheel", onWindowWheel);
      window.removeEventListener("keydown", onWindowKeyDown);
    };
  }, [contained, stepWithLock]);

  React.useEffect(() => {
    if (!autoPlay || hovered || numOfPages <= 1) return;
    const id = setInterval(() => {
      setCurrentPage((prev) => (prev >= numOfPages ? 1 : prev + 1));
    }, autoPlayIntervalMs);
    return () => clearInterval(id);
  }, [autoPlay, autoPlayIntervalMs, hovered, numOfPages]);

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!contained) return;
    if (e.key === "ArrowUp") {
      if (stepWithLock(-1)) e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (stepWithLock(1)) e.preventDefault();
    }
  };

  const formattedCurrent = String(currentPage).padStart(2, "0");
  const formattedTotal = String(numOfPages).padStart(2, "0");
  const easing = "cubic-bezier(0.76, 0, 0.24, 1)";

  return (
    <div
      ref={containerRef}
      tabIndex={contained ? 0 : undefined}
      role="region"
      aria-roledescription="split-screen scroll showcase"
      aria-label={`Animated scroll slide ${currentPage} of ${numOfPages}`}
      onKeyDown={handleContainerKeyDown}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={cn(
        "relative w-full overflow-hidden bg-[#09090b] text-white outline-none focus-visible:ring-2 focus-visible:ring-white/30",
        contained ? "h-full" : "h-screen",
        className
      )}
      style={style}
      {...props}
    >
      {pages.map((page, i) => {
        const idx = i + 1;
        const isActive = currentPage === idx;
        const isPast = idx < currentPage;

        const leftTransform = isActive
          ? "translateY(0%)"
          : isPast
            ? "translateY(-100%)"
            : "translateY(100%)";
        const rightTransform = isActive
          ? "translateY(0%)"
          : isPast
            ? "translateY(100%)"
            : "translateY(-100%)";

        return (
          <div
            key={idx}
            aria-hidden={!isActive}
            className="absolute inset-0"
            style={{
              zIndex: isActive ? 2 : 1,
              pointerEvents: isActive ? "auto" : "none",
            }}
          >
            {/* Left Half */}
            <div
              className="absolute top-0 left-0 h-full w-1/2 transition-transform motion-reduce:transition-none will-change-transform"
              style={{
                transform: leftTransform,
                transitionDuration: `${durationMs}ms`,
                transitionTimingFunction: easing,
              }}
            >
              <div
                className="relative h-full w-full bg-[#0e0f12] bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: page.leftBgImage
                    ? `url(${page.leftBgImage})`
                    : undefined,
                }}
              >
                {page.leftBgImage && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/15"
                  />
                )}
                {page.leftContent && (
                  <SlidePanelContent content={page.leftContent} />
                )}
              </div>
            </div>

            {/* Right Half */}
            <div
              className="absolute top-0 left-1/2 h-full w-1/2 transition-transform motion-reduce:transition-none will-change-transform"
              style={{
                transform: rightTransform,
                transitionDuration: `${durationMs}ms`,
                transitionTimingFunction: easing,
              }}
            >
              <div
                className="relative h-full w-full bg-[#0e0f12] bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: page.rightBgImage
                    ? `url(${page.rightBgImage})`
                    : undefined,
                }}
              >
                {page.rightBgImage && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/15"
                  />
                )}
                {page.rightContent && (
                  <SlidePanelContent content={page.rightContent} />
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Center seam divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px -translate-x-1/2 bg-white/10"
      />

      {showControls && numOfPages > 1 && (
        <>
          {/* Right-side floating rail */}
          <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-white/12 bg-zinc-950/75 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous slide"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
            >
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center gap-2 py-1">
              {pages.map((_, i) => {
                const idx = i + 1;
                const active = idx === currentPage;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToPage(idx)}
                    aria-label={`Go to slide ${idx}`}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "rounded-full transition-all duration-300 cursor-pointer",
                      active
                        ? "h-5 w-1.5 bg-white"
                        : "h-1.5 w-1.5 bg-white/35 hover:bg-white/70"
                    )}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= numOfPages}
              aria-label="Next slide"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
            >
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom-left page index */}
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/12 bg-zinc-950/75 px-3 py-1 font-mono text-[11px] tabular-nums tracking-[0.12em] text-zinc-300 backdrop-blur-md">
            <span className="text-white font-medium">{formattedCurrent}</span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-400">{formattedTotal}</span>
          </div>
        </>
      )}
    </div>
  );
}

export const ScrollAdventure = AnimatedScroll;

export default ScrollAdventure;
