"use client";

import * as React from "react";

export type HorizonSplitTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export interface HorizonSplitScrubProps {
  theme?: HorizonSplitTheme;
  defaultPosition?: number;
  tag?: string;
  title?: string;
  description?: string;
  dimensions?: string;
  className?: string;
}

const THEMES: Record<
  HorizonSplitTheme,
  {
    surface: string;
    surfaceSubtle: string;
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
    surfaceSubtle: "#1D1D1A",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    borderStrong: "rgba(244, 243, 238, 0.24)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    surfaceSubtle: "#F4F2EC",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    borderStrong: "rgba(20, 20, 19, 0.22)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    surfaceSubtle: "#EAEFF5",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    borderStrong: "rgba(15, 23, 42, 0.22)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    surfaceSubtle: "#EAE5DC",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    borderStrong: "rgba(28, 25, 23, 0.24)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

export function HorizonSplitScrub({
  theme = "nocturne",
  defaultPosition = 50,
  tag = "Component / Surface",
  title = "Archival Card",
  description = "Balanced 1px hairlines and generous padding let typography breathe.",
  dimensions = "440 × 236",
  className = "",
}: HorizonSplitScrubProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;

  const frameRef = React.useRef<HTMLDivElement>(null);
  const wireframeRef = React.useRef<HTMLDivElement>(null);
  const dividerRef = React.useRef<HTMLDivElement>(null);

  const clampedInit = Math.max(0, Math.min(100, defaultPosition));
  const targetPctRef = React.useRef<number>(clampedInit);
  const curPctRef = React.useRef<number>(clampedInit);
  const draggingRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    const frame = frameRef.current;
    const wf = wireframeRef.current;
    const div = dividerRef.current;
    if (!frame || !wf || !div) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    let rafId = 0;
    let isVisible = true;

    const applyClip = (pct: number) => {
      const rightInset = (100 - pct).toFixed(2);
      wf.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
      (wf.style as CSSStyleDeclaration & { webkitClipPath?: string }).webkitClipPath =
        `inset(0 ${rightInset}% 0 0)`;
      div.style.left = `${pct.toFixed(2)}%`;
    };

    const step = () => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const ease = reducedMotion ? 1 : 0.22;
      curPctRef.current += (targetPctRef.current - curPctRef.current) * ease;
      applyClip(curPctRef.current);

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(step);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(frame);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    applyClip(curPctRef.current);
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const updateFromClientX = (clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0) return;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    targetPctRef.current = (x / rect.width) * 100;
  };

  return (
    <div
      className={`flex w-full items-center justify-center rounded-xl border p-6 select-none transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div
        ref={frameRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          updateFromClientX(e.clientX);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative h-[236px] w-full max-w-[440px] cursor-ew-resize overflow-hidden rounded-[10px] border touch-pan-y"
        style={{ borderColor: palette.border }}
      >
        {/* Rendered Surface (Right) */}
        <div
          className="absolute inset-0 flex flex-col justify-between px-7 py-6"
          style={{ backgroundColor: palette.surface }}
        >
          <div>
            <div
              className="font-mono text-[10px] tracking-[0.1em] uppercase"
              style={{ color: palette.accent }}
            >
              {tag}
            </div>
            <h3
              className="mt-1.5 mb-2 text-[32px] leading-[1.06] font-normal"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              {title}
            </h3>
            <p
              className="max-w-[290px] text-[12.5px] leading-relaxed"
              style={{ color: palette.muted }}
            >
              {description}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <span
              className="pointer-events-none rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium"
              style={{ borderColor: palette.ink, color: palette.ink }}
            >
              Inspect Spec
            </span>
            <span
              className="font-mono text-[10.5px]"
              style={{ color: palette.muted }}
            >
              {dimensions}
            </span>
          </div>
        </div>

        {/* Wireframe Skeleton (Left, clipped) */}
        <div
          ref={wireframeRef}
          className="absolute inset-0 flex flex-col justify-between px-7 py-6"
          style={{
            backgroundColor: palette.surfaceSubtle,
            clipPath: `inset(0 ${100 - clampedInit}% 0 0)`,
          }}
        >
          <div>
            <div
              className="inline-flex items-center justify-between gap-2 rounded border border-dashed px-2 py-1 font-mono text-[9.5px]"
              style={{ borderColor: palette.borderStrong, color: palette.muted }}
            >
              <span>--font-mono</span>
              <span>10px</span>
            </div>
            <div
              className="my-2 flex h-9 w-[78%] items-center justify-between gap-2 rounded border border-dashed px-2 py-1 font-mono text-[9.5px]"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              <span>--font-serif</span>
              <span>32px / 1.06</span>
            </div>
            <div
              className="flex h-9 w-[68%] items-center justify-between gap-2 rounded border border-dashed px-2 py-1 font-mono text-[9.5px]"
              style={{ borderColor: palette.borderStrong, color: palette.muted }}
            >
              <span>--muted</span>
              <span>max-w: 290px</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div
              className="flex h-7 w-[112px] items-center justify-center rounded-full border border-dashed font-mono text-[9.5px]"
              style={{ borderColor: palette.borderStrong, color: palette.muted }}
            >
              <span>radius: 999</span>
            </div>
            <span
              className="font-mono text-[10px]"
              style={{ color: palette.accent }}
            >
              PAD 26 · 28
            </span>
          </div>
        </div>

        {/* Vertical Hairline Divider */}
        <div
          ref={dividerRef}
          className="pointer-events-none absolute top-0 bottom-0 z-[4] w-px"
          style={{ left: `${clampedInit}%`, backgroundColor: palette.accent }}
        >
          <div
            className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] shadow-md"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.accent,
            }}
          >
            <span
              className="mx-[2px] h-2 w-px"
              style={{ backgroundColor: palette.accent }}
            />
            <span
              className="mx-[2px] h-2 w-px"
              style={{ backgroundColor: palette.accent }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default HorizonSplitScrub;
