"use client";

import * as React from "react";

export type ElasticThreadTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export interface ElasticThreadTabItem {
  label: string;
  description: string;
}

export interface ElasticThreadTabsProps {
  theme?: ElasticThreadTheme;
  tabs?: ElasticThreadTabItem[];
  defaultIndex?: number;
  onTabChange?: (index: number, tab: ElasticThreadTabItem) => void;
  className?: string;
}

const DEFAULT_TABS: ElasticThreadTabItem[] = [
  {
    label: "Overview",
    description: "Architectural primitives calibrated for quiet, legible interfaces.",
  },
  {
    label: "Tokens",
    description: "CSS custom properties for surface, ink, hairline borders, and accent.",
  },
  {
    label: "Physics",
    description: "Critically damped springs and harmonic oscillators at 60fps.",
  },
  {
    label: "Motion",
    description: "Restrained choreography that respects prefers-reduced-motion.",
  },
  {
    label: "Export",
    description: "Single-file zero-dependency snippets ready for immediate copy.",
  },
];

const THEMES: Record<
  ElasticThreadTheme,
  {
    surface: string;
    ink: string;
    muted: string;
    border: string;
    borderStrong: string;
    accent: string;
    shadow: string;
  }
> = {
  nocturne: {
    surface: "#151513",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    borderStrong: "rgba(244, 243, 238, 0.24)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    borderStrong: "rgba(20, 20, 19, 0.22)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    borderStrong: "rgba(15, 23, 42, 0.22)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    borderStrong: "rgba(28, 25, 23, 0.24)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

export function ElasticThreadTabs({
  theme = "nocturne",
  tabs = DEFAULT_TABS,
  defaultIndex = 0,
  onTabChange,
  className = "",
}: ElasticThreadTabsProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;
  const safeDefault = Math.max(0, Math.min(tabs.length - 1, defaultIndex));

  const [activeIdx, setActiveIdx] = React.useState<number>(safeDefault);
  const [displayedIdx, setDisplayedIdx] = React.useState<number>(safeDefault);
  const [swapping, setSwapping] = React.useState<boolean>(false);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const navWrapRef = React.useRef<HTMLDivElement>(null);
  const svgZoneRef = React.useRef<HTMLDivElement>(null);
  const basePathRef = React.useRef<SVGPathElement>(null);
  const activePathRef = React.useRef<SVGPathElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const segStartRef = React.useRef<number>(0);
  const segEndRef = React.useRef<number>(60);
  const curStartRef = React.useRef<number>(0);
  const curEndRef = React.useRef<number>(60);
  const ctrlXRef = React.useRef<number>(120);
  const ctrlYRef = React.useRef<number>(0);
  const velYRef = React.useRef<number>(0);
  const lastPointerYRef = React.useRef<number | null>(null);
  const activeIdxRef = React.useRef<number>(safeDefault);
  const swapTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const reducedMotionRef = React.useRef<boolean>(false);

  const measureActiveTab = React.useCallback((index: number) => {
    const nav = navWrapRef.current;
    const tab = tabRefs.current[index];
    if (!nav || !tab) return;
    const navRect = nav.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    segStartRef.current = tabRect.left - navRect.left;
    segEndRef.current = tabRect.right - navRect.left;
  }, []);

  const pluck = React.useCallback((x: number, impulseY: number) => {
    if (reducedMotionRef.current) return;
    ctrlXRef.current = x;
    velYRef.current += impulseY;
  }, []);

  React.useEffect(() => {
    reducedMotionRef.current =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    measureActiveTab(activeIdxRef.current);
    curStartRef.current = segStartRef.current;
    curEndRef.current = segEndRef.current;

    const root = rootRef.current;
    const svgZone = svgZoneRef.current;
    if (!root || !svgZone) return;

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const step = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const rect = svgZone.getBoundingClientRect();
      const w = rect.width || 400;
      const midY = rect.height / 2;

      const accY = -260 * ctrlYRef.current - 8.5 * velYRef.current;
      velYRef.current += accY * dt;
      ctrlYRef.current += velYRef.current * dt;

      const lerp = 1 - Math.exp(-14 * dt);
      curStartRef.current += (segStartRef.current - curStartRef.current) * lerp;
      curEndRef.current += (segEndRef.current - curEndRef.current) * lerp;

      const clampedX = Math.max(20, Math.min(w - 20, ctrlXRef.current));
      const cy = midY + Math.max(-24, Math.min(24, ctrlYRef.current));

      basePathRef.current?.setAttribute(
        "d",
        `M 0 ${midY} Q ${clampedX} ${cy} ${w} ${midY}`
      );

      const activeMidX = (curStartRef.current + curEndRef.current) / 2;
      const distFactor = Math.max(
        0,
        1 - Math.abs(activeMidX - clampedX) / (w * 0.65)
      );
      const activeCy = midY + (cy - midY) * distFactor;
      activePathRef.current?.setAttribute(
        "d",
        `M ${curStartRef.current} ${midY} Q ${activeMidX} ${activeCy} ${curEndRef.current} ${midY}`
      );

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const ro = new ResizeObserver(() => {
      measureActiveTab(activeIdxRef.current);
    });
    if (navWrapRef.current) ro.observe(navWrapRef.current);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(root);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [measureActiveTab]);

  const handleSelectTab = (idx: number) => {
    const nav = navWrapRef.current;
    const tab = tabRefs.current[idx];
    if (idx === activeIdx) {
      if (nav && tab) {
        const r = tab.getBoundingClientRect();
        const nr = nav.getBoundingClientRect();
        pluck((r.left + r.right) / 2 - nr.left, 260);
      }
      return;
    }

    activeIdxRef.current = idx;
    setActiveIdx(idx);
    measureActiveTab(idx);
    pluck((segStartRef.current + segEndRef.current) / 2, 320);

    if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    setSwapping(true);
    swapTimerRef.current = setTimeout(() => {
      setDisplayedIdx(idx);
      setSwapping(false);
    }, 150);

    const chosen = tabs[idx];
    if (chosen) onTabChange?.(idx, chosen);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const zone = svgZoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const scaleX = zone.offsetWidth > 0 && rect.width > 0 ? rect.width / zone.offsetWidth : 1;
    const scaleY = zone.offsetHeight > 0 && rect.height > 0 ? rect.height / zone.offsetHeight : 1;
    const x = (e.clientX - rect.left) / scaleX;
    const y = (e.clientY - rect.top) / scaleY;
    const midY = (zone.offsetHeight || rect.height) / 2;

    if (lastPointerYRef.current !== null) {
      if (
        (lastPointerYRef.current < midY && y >= midY) ||
        (lastPointerYRef.current > midY && y <= midY)
      ) {
        const dir = y > lastPointerYRef.current ? 1 : -1;
        const speed = Math.min(45, Math.abs(y - lastPointerYRef.current));
        pluck(x, dir * (180 + speed * 8));
      }
    }
    lastPointerYRef.current = y;
  };

  const currentTab = tabs[displayedIdx] ?? tabs[0];
  const formattedCount = `${String(displayedIdx + 1).padStart(2, "0")} / ${String(
    tabs.length
  ).padStart(2, "0")}`;

  return (
    <div
      ref={rootRef}
      className={`flex w-full flex-col items-center justify-center rounded-xl border px-7 py-8 select-none transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div ref={navWrapRef} className="relative w-full max-w-[480px]">
        <div
          className="relative z-[2] flex items-center justify-between gap-2 pb-3.5"
          role="tablist"
        >
          {tabs.map((tab, idx) => {
            const selected = activeIdx === idx;
            return (
              <button
                key={tab.label}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectTab(idx)}
                className="px-1 py-1.5 text-[13.5px] font-medium transition-colors duration-200 cursor-pointer"
                style={{
                  color: selected ? palette.ink : palette.muted,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          ref={svgZoneRef}
          onPointerMove={handleSvgPointerMove}
          onPointerLeave={() => {
            lastPointerYRef.current = null;
          }}
          title="Sweep across the hairline to pluck"
          className="relative -mt-[26px] -mb-[14px] h-[56px] w-full cursor-ns-resize touch-pan-y"
        >
          <svg
            className="block h-full w-full overflow-visible"
            preserveAspectRatio="none"
          >
            <path
              ref={basePathRef}
              fill="none"
              stroke={palette.borderStrong}
              strokeWidth={1}
            />
            <path
              ref={activePathRef}
              fill="none"
              stroke={palette.accent}
              strokeWidth={1.75}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div
        className="mt-5 flex min-h-[44px] w-full max-w-[480px] items-center justify-between gap-3 border-t pt-4"
        style={{ borderColor: palette.border }}
      >
        <span
          className="text-[13px] transition-all duration-300"
          style={{
            color: palette.muted,
            opacity: swapping ? 0 : 1,
            transform: swapping ? "translateY(6px)" : "translateY(0px)",
          }}
        >
          {currentTab?.description}
        </span>
        <span
          className="shrink-0 font-mono text-[10.5px] tabular-nums"
          style={{ color: palette.accent }}
        >
          {formattedCount}
        </span>
      </div>
    </div>
  );
}

export default ElasticThreadTabs;
