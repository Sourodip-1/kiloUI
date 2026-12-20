"use client";

import * as React from "react";

export type KineticRibbonVariant = "editorial" | "brutalist" | "neon-ink" | "paper";

export interface KineticMarqueeRibbonProps {
  variant?: KineticRibbonVariant;
  items?: string[];
  /** Base drift speed in px/s. */
  speed?: number;
  /** Ribbon tilt angle in degrees. */
  angle?: number;
  /** Smoothly decelerate on hover. */
  pauseOnHover?: boolean;
  className?: string;
}

const DEFAULT_ITEMS = [
  "TACTILE PHYSICS",
  "WEBGL2 SHADERS",
  "OPTICAL TYPE",
  "ZERO BLOAT",
  "CRAFTED MOTION",
  "KILO PRIMITIVES",
];

const RIBBON_THEMES: Record<
  KineticRibbonVariant,
  {
    bg: string;
    border: string;
    solidColor: string;
    strokeColor: string;
    accentColor: string;
    trackBg: string;
  }
> = {
  editorial: {
    bg: "bg-[#0c0c0e]",
    border: "border-white/10",
    solidColor: "#f4f4f5",
    strokeColor: "rgba(244,244,245,0.42)",
    accentColor: "#38bdf8",
    trackBg: "border-white/10 bg-white/[0.02]",
  },
  brutalist: {
    bg: "bg-[#111111]",
    border: "border-zinc-700",
    solidColor: "#facc15",
    strokeColor: "#f4f4f5",
    accentColor: "#facc15",
    trackBg: "border-zinc-700/80 bg-zinc-900/70",
  },
  "neon-ink": {
    bg: "bg-[#060913]",
    border: "border-cyan-400/20",
    solidColor: "#e0f2fe",
    strokeColor: "rgba(56,189,248,0.58)",
    accentColor: "#22d3ee",
    trackBg: "border-cyan-400/15 bg-cyan-950/20",
  },
  paper: {
    bg: "bg-[#f5f2eb]",
    border: "border-stone-900/15",
    solidColor: "#141413",
    strokeColor: "rgba(20,20,19,0.38)",
    accentColor: "#d94e28",
    trackBg: "border-stone-900/12 bg-stone-900/[0.03]",
  },
};

/**
 * KineticMarqueeRibbon renders dual opposing typographic ribbons (solid & stroked
 * display type) that respond to pointer velocity with damped skew and speed boost.
 */
export function KineticMarqueeRibbon({
  variant = "editorial",
  items = DEFAULT_ITEMS,
  speed = 48,
  angle = -3,
  pauseOnHover = true,
  className = "",
}: KineticMarqueeRibbonProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const trackARef = React.useRef<HTMLDivElement>(null);
  const trackBRef = React.useRef<HTMLDivElement>(null);
  const [selectedWord, setSelectedWord] = React.useState<string | null>(null);

  const hoverRef = React.useRef(false);
  const pointerVelRef = React.useRef(0);
  const lastXRef = React.useRef<number | null>(null);
  const palette = RIBBON_THEMES[variant];

  React.useEffect(() => {
    const host = hostRef.current;
    const trackA = trackARef.current;
    const trackB = trackBRef.current;
    if (!host || !trackA || !trackB) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let offsetA = 0;
    let offsetB = 0;
    let curSpeed = speed;
    let curSkew = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const step = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const halfA = trackA.scrollWidth * 0.5 || 1;
      const halfB = trackB.scrollWidth * 0.5 || 1;

      const targetSpeed =
        reducedMotion || (pauseOnHover && hoverRef.current)
          ? 0
          : speed + pointerVelRef.current * 0.35;

      curSpeed += (targetSpeed - curSpeed) * (1 - Math.exp(-8 * dt));
      pointerVelRef.current *= Math.exp(-6 * dt);

      const targetSkew = Math.max(-10, Math.min(10, pointerVelRef.current * 0.03));
      curSkew += (targetSkew - curSkew) * (1 - Math.exp(-10 * dt));

      offsetA = (offsetA - curSpeed * dt) % halfA;
      if (offsetA > 0) offsetA -= halfA;

      offsetB = (offsetB + curSpeed * 0.85 * dt) % halfB;
      if (offsetB > 0) offsetB -= halfB;

      trackA.style.transform = `translate3d(${offsetA}px, 0, 0) skewX(${curSkew.toFixed(2)}deg)`;
      trackB.style.transform = `translate3d(${offsetB}px, 0, 0) skewX(${(-curSkew).toFixed(2)}deg)`;

      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (!rafId && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) start();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);
    start();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [speed, pauseOnHover]);

  const repeated = React.useMemo(() => [...items, ...items], [items]);

  return (
    <div
      ref={hostRef}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        lastXRef.current = null;
      }}
      onPointerMove={(e) => {
        if (lastXRef.current !== null) {
          const dx = e.clientX - lastXRef.current;
          pointerVelRef.current = Math.max(-420, Math.min(420, dx * 18));
        }
        lastXRef.current = e.clientX;
      }}
      className={`relative flex h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border select-none ${palette.bg} ${palette.border} ${className}`}
    >
      <div
        className="flex w-[115%] flex-col gap-3"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        {/* Track 1: Solid Display Typography */}
        <div className={`overflow-hidden border-y py-3 ${palette.trackBg}`}>
          <div
            ref={trackARef}
            className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
          >
            {repeated.map((word, idx) => {
              const active = selectedWord === word;
              return (
                <button
                  key={`a-${idx}-${word}`}
                  type="button"
                  onClick={() => setSelectedWord(active ? null : word)}
                  className="inline-flex cursor-pointer items-center gap-8 text-2xl font-bold tracking-tight uppercase transition-opacity hover:opacity-80 sm:text-3xl"
                  style={{ color: active ? palette.accentColor : palette.solidColor }}
                >
                  <span>{word}</span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: palette.accentColor }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Track 2: Opposing Outlined Typography */}
        <div className={`overflow-hidden border-y py-3 ${palette.trackBg}`}>
          <div
            ref={trackBRef}
            className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
          >
            {repeated.map((word, idx) => {
              const active = selectedWord === word;
              return (
                <button
                  key={`b-${idx}-${word}`}
                  type="button"
                  onClick={() => setSelectedWord(active ? null : word)}
                  className="inline-flex cursor-pointer items-center gap-8 text-2xl font-bold tracking-tight uppercase transition-opacity hover:opacity-90 sm:text-3xl"
                  style={{
                    color: active ? palette.accentColor : "transparent",
                    WebkitTextStroke: active
                      ? `1px ${palette.accentColor}`
                      : `1.25px ${palette.strokeColor}`,
                  }}
                >
                  <span>{word}</span>
                  <span
                    className="h-1.5 w-1.5 rotate-45 border"
                    style={{ borderColor: palette.accentColor }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedWord && (
        <div
          className="pointer-events-none absolute bottom-3 left-4 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase"
          style={{
            borderColor: palette.accentColor,
            color: palette.accentColor,
          }}
        >
          Selected: {selectedWord}
        </div>
      )}
    </div>
  );
}

export default KineticMarqueeRibbon;
