"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type EquationHeroVariant = "dark" | "light";

export interface EquationSynthesisHeroProps {
  /** Pure monochrome surface variant. */
  variant?: EquationHeroVariant;
  /** Top-left brand mark label. */
  brand?: string;
  /** Display headline revealed when its equation resolves. */
  headline?: string;
  /** Supporting editorial copy revealed when its equation resolves. */
  subheadline?: string;
  /** Primary inverted monochrome CTA label. */
  ctaLabel?: string;
  /** Callback fired when clicking the primary CTA. */
  onCtaClick?: () => void;
  /** Minimum height of the hero section. */
  height?: number | string;
  /** Typing speed multiplier (0.5 to 2.5). */
  typingSpeed?: number;
  /** Automatically run parallel equation synthesis on mount. */
  autoplay?: boolean;
  /** Show top navigation bar. */
  showNav?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

interface MonoTheme {
  bg: string;
  surface: string;
  surfaceSubtle: string;
  fg: string;
  muted: string;
  subtle: string;
  border: string;
  borderStrong: string;
  primaryBg: string;
  primaryFg: string;
  chartStroke: string;
  chartFillTop: string;
}

const MONO_THEMES: Record<EquationHeroVariant, MonoTheme> = {
  dark: {
    bg: "#000000",
    surface: "#0a0a0a",
    surfaceSubtle: "#141414",
    fg: "#ededed",
    muted: "#a1a1a1",
    subtle: "#666666",
    border: "#222222",
    borderStrong: "#333333",
    primaryBg: "#ffffff",
    primaryFg: "#000000",
    chartStroke: "#ededed",
    chartFillTop: "rgba(237, 237, 237, 0.16)",
  },
  light: {
    bg: "#ffffff",
    surface: "#fafafa",
    surfaceSubtle: "#f2f2f2",
    fg: "#171717",
    muted: "#666666",
    subtle: "#999999",
    border: "#eaeaea",
    borderStrong: "#d4d4d4",
    primaryBg: "#171717",
    primaryFg: "#ffffff",
    chartStroke: "#171717",
    chartFillTop: "rgba(23, 23, 23, 0.12)",
  },
};

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = ["Primitives", "Systems", "Benchmarks", "Changelog"];

type TimeframeKey = "1H" | "24H" | "7D";

const LATENCY_SERIES: Record<
  TimeframeKey,
  { value: string; delta: string; points: number[]; ticks: string[] }
> = {
  "1H": {
    value: "12.4ms",
    delta: "-18%",
    points: [38, 34, 36, 28, 31, 24, 26, 20, 22, 18, 19, 15, 16, 12],
    ticks: ["00m", "20m", "40m", "now"],
  },
  "24H": {
    value: "14.1ms",
    delta: "-9%",
    points: [42, 39, 44, 35, 32, 37, 29, 25, 28, 22, 24, 19, 21, 16],
    ticks: ["00:00", "08:00", "16:00", "now"],
  },
  "7D": {
    value: "11.8ms",
    delta: "-24%",
    points: [48, 42, 39, 41, 34, 30, 32, 26, 22, 24, 19, 17, 15, 11],
    ticks: ["Mon", "Wed", "Fri", "Sun"],
  },
};

const DEPLOY_CHECKS = [
  {
    label: "Compiled 256 primitives",
    time: "0.8s",
    startMs: 240,
    equation: "compile(256) ⊢ 0.8s",
  },
  {
    label: "Edge cache warm",
    time: "0.3s",
    startMs: 300,
    equation: "cache(hit: 100%) ⊢ 0.3s",
  },
  {
    label: "Zero layout shift",
    time: "CLS 0",
    startMs: 360,
    equation: "CLS = ∑ impact·dist = 0",
  },
] as const;

const TOKEN_ROWS = [
  {
    key: "hairline" as const,
    label: "1px Hairline",
    startMs: 250,
    equation: "b₀ ∈ {0,1} ↦ border(1px)",
  },
  {
    key: "tabular" as const,
    label: "Mono Tabular",
    startMs: 310,
    equation: "b₁ ∈ {0,1} ↦ tabular",
  },
  {
    key: "contrast" as const,
    label: "Strict Contrast",
    startMs: 370,
    equation: "b₂ ∈ {0,1} ↦ CR ≥ 7:1",
  },
] as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

function buildSparklinePaths(points: number[], width: number, height: number) {
  const max = Math.max(...points) + 6;
  const min = Math.max(0, Math.min(...points) - 6);
  const range = Math.max(1, max - min);
  const coords = points.map((pt, idx) => {
    const x = r1((idx / Math.max(1, points.length - 1)) * width);
    const y = r1(height - ((pt - min) / range) * (height - 8) - 4);
    return { x, y };
  });
  const line = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x},${c.y}`)
    .join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  const last = coords[coords.length - 1];
  return { line, area, last };
}

interface EquationSlotProps {
  equation: string;
  startMs: number;
  charsPerSec: number;
  holdMs?: number;
  elapsedMs: number;
  forceEquation: boolean;
  reducedMotion: boolean;
  theme: MonoTheme;
  align?: "left" | "center" | "right";
  className?: string;
  equationClassName?: string;
  children: React.ReactNode;
}

/**
 * Borderless in-place CSS grid stack: types the equation directly in the real
 * position & scale of the target component, then smoothly glides and resolves
 * into the live UI element with zero layout shift.
 */
function EquationSlot({
  equation,
  startMs,
  charsPerSec,
  holdMs = 170,
  elapsedMs,
  forceEquation,
  reducedMotion,
  theme,
  align = "left",
  className,
  equationClassName,
  children,
}: EquationSlotProps) {
  const typeDurationMs = (equation.length / Math.max(1, charsPerSec)) * 1000;
  const resolveAt = startMs + typeDurationMs + holdMs;
  const rawProgress = (elapsedMs - startMs) / Math.max(1, typeDurationMs);
  const clamped = Math.max(0, Math.min(1, rawProgress));
  const charsShown = forceEquation
    ? equation.length
    : Math.floor(clamped * equation.length);
  const isTyping =
    !forceEquation && elapsedMs >= startMs && elapsedMs < startMs + typeDurationMs;
  const isResolved = !forceEquation && elapsedMs >= resolveAt;
  const showEquation = !isResolved;

  const justifyClass =
    align === "center"
      ? "justify-center text-center"
      : align === "right"
        ? "justify-end text-right"
        : "justify-start text-left";

  const dur = reducedMotion ? 0.01 : 0.42;

  return (
    <div className={cn("relative grid max-w-full", className)}>
      {/* Real UI element holds exact intrinsic dimensions */}
      <motion.div
        initial={false}
        animate={{
          opacity: isResolved ? 1 : 0,
          y: isResolved ? 0 : 6,
          filter: isResolved ? "blur(0px)" : "blur(5px)",
        }}
        transition={{ duration: dur, ease: EASE_SMOOTH }}
        className={cn(
          "col-start-1 row-start-1 flex min-w-0 items-center",
          justifyClass,
          !isResolved && "pointer-events-none select-none"
        )}
        aria-hidden={!isResolved}
      >
        {children}
      </motion.div>

      {/* Borderless typed mathematical equation in place */}
      <motion.div
        initial={false}
        animate={{
          opacity: showEquation ? 1 : 0,
          y: showEquation ? 0 : -6,
          filter: showEquation ? "blur(0px)" : "blur(5px)",
        }}
        transition={{ duration: dur, ease: EASE_SMOOTH }}
        aria-hidden={!showEquation}
        className={cn(
          "col-start-1 row-start-1 flex min-w-0 items-center overflow-hidden",
          justifyClass,
          !showEquation && "pointer-events-none",
          equationClassName
        )}
      >
        <code
          className="max-w-full truncate font-mono tabular-nums tracking-[-0.02em]"
          style={{ color: isTyping || forceEquation ? theme.fg : theme.subtle }}
        >
          {charsShown > 0 ? equation.slice(0, charsShown) : ""}
          {isTyping && (
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-[0.9em] w-[1.5px] align-middle"
              style={{ backgroundColor: theme.fg }}
            />
          )}
        </code>
      </motion.div>
    </div>
  );
}

export function EquationSynthesisHero({
  variant = "dark",
  brand = "KILO / STUDIO",
  headline = "Build interfaces that compute.",
  subheadline = "Zero-runtime monochrome primitives compiled directly from mathematical constraints, crisp hairlines, and typographic precision.",
  ctaLabel = "Start Building",
  onCtaClick,
  height = 540,
  typingSpeed = 1,
  autoplay = true,
  showNav = true,
  className,
  style,
}: EquationSynthesisHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const theme = MONO_THEMES[variant] ?? MONO_THEMES.dark;
  const clampedSpeed = Math.max(0.5, Math.min(2.5, typingSpeed));
  const charsPerSec = 42 * clampedSpeed;

  const maxDurationMs = React.useMemo(() => {
    const longestEq = 44;
    return Math.ceil(420 + (longestEq / charsPerSec) * 1000 + 260);
  }, [charsPerSec]);

  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [hasReplayed, setHasReplayed] = React.useState(false);
  const [showEquations, setShowEquations] = React.useState(false);

  // Real interactive widget state
  const [timeframe, setTimeframe] = React.useState<TimeframeKey>("1H");
  const [copiedCli, setCopiedCli] = React.useState(false);
  const [tokens, setTokens] = React.useState({
    hairline: true,
    tabular: true,
    contrast: true,
  });

  const copyTimerRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const staticResolved = !hasReplayed && (!autoplay || prefersReducedMotion === true);
  const effectiveElapsed = staticResolved
    ? maxDurationMs
    : Math.min(elapsedMs, maxDurationMs);
  const isComplete = effectiveElapsed >= maxDurationMs;

  React.useEffect(() => {
    if (isPaused || staticResolved || effectiveElapsed >= maxDurationMs) {
      return;
    }
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTs);
      lastTs = now;
      setElapsedMs((prev) => {
        const next = prev + dt;
        return next >= maxDurationMs ? maxDurationMs : next;
      });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, staticResolved, effectiveElapsed, maxDurationMs]);

  const handleReplay = () => {
    setShowEquations(false);
    setHasReplayed(true);
    setIsPaused(false);
    setElapsedMs(0);
  };

  const handleTogglePlay = () => {
    if (isComplete) {
      handleReplay();
      return;
    }
    setIsPaused((prev) => !prev);
  };

  const handleCopyCli = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("npx @kilo-ui/cli init").catch(() => {});
    }
    setCopiedCli(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedCli(false), 1800);
  };

  const latency = LATENCY_SERIES[timeframe];
  const sparkline = React.useMemo(
    () => buildSparklinePaths(latency.points, 320, 74),
    [latency.points]
  );

  // Split headline for subtle Vercel two-tone emphasis
  const headlineWords = headline.trim().split(/\s+/);
  const splitIdx = headlineWords.length > 2 ? Math.ceil(headlineWords.length / 2) : headlineWords.length;
  const headlineLead = headlineWords.slice(0, splitIdx).join(" ");
  const headlineTail = headlineWords.slice(splitIdx).join(" ");

  const gradId = React.useId();

  return (
    <section
      aria-label="Equation synthesis hero"
      className={cn(
        "relative flex w-full flex-col justify-between overflow-hidden select-none",
        className
      )}
      style={{
        minHeight: height,
        backgroundColor: theme.bg,
        color: theme.fg,
        ...style,
      }}
    >
      {/* Minimal Top Navigation Bar */}
      {showNav && (
        <header
          className="relative z-20 flex h-12 shrink-0 items-center justify-between gap-4 border-b px-5 sm:px-7"
          style={{ borderColor: theme.border }}
        >
          {/* Brand */}
          <EquationSlot
            equation="△ = {(0,12), (7,0), (14,12)} ∪ brand"
            startMs={0}
            charsPerSec={charsPerSec * 0.7}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            equationClassName="text-[11px]"
          >
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                width="13"
                height="11"
                viewBox="0 0 14 12"
                fill="none"
              >
                <path d="M7 0L14 12H0L7 0Z" fill={theme.fg} />
              </svg>
              <span
                className="font-mono text-[11px] font-medium uppercase tracking-[0.14em]"
                style={{ color: theme.fg }}
              >
                {brand}
              </span>
            </div>
          </EquationSlot>

          {/* Center nav links */}
          <div className="hidden md:flex">
            <EquationSlot
              equation="Nav = flex(row, gap: 20px) × {4 routes}"
              startMs={90}
              charsPerSec={charsPerSec}
              elapsedMs={effectiveElapsed}
              forceEquation={showEquations}
              reducedMotion={Boolean(prefersReducedMotion)}
              theme={theme}
              align="center"
              equationClassName="text-[11px]"
            >
              <nav aria-label="Primary" className="flex items-center gap-5">
                {NAV_LINKS.map((link) => (
                  <span
                    key={link}
                    className="cursor-default text-[12px] font-medium transition-opacity hover:opacity-100"
                    style={{ color: theme.muted }}
                  >
                    {link}
                  </span>
                ))}
              </nav>
            </EquationSlot>
          </div>

          {/* Right controls */}
          <EquationSlot
            equation="view ∈ {eq, ui} · reset(t → 0)"
            startMs={140}
            charsPerSec={charsPerSec * 0.8}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            align="right"
            equationClassName="text-[11px]"
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowEquations((prev) => !prev)}
                aria-label={
                  showEquations
                    ? "Show compiled components"
                    : "Inspect raw equations"
                }
                className="inline-flex h-7 cursor-pointer items-center rounded-[6px] border px-2 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  borderColor: showEquations ? theme.fg : theme.border,
                  backgroundColor: showEquations ? theme.primaryBg : theme.surface,
                  color: showEquations ? theme.primaryFg : theme.fg,
                  outlineColor: theme.fg,
                }}
              >
                f(x)
              </button>
              {!isComplete && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPaused ? "Resume synthesis" : "Pause synthesis"}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                    color: theme.fg,
                    outlineColor: theme.fg,
                  }}
                >
                  {isPaused ? (
                    <Play className="h-3 w-3" strokeWidth={1.8} />
                  ) : (
                    <Pause className="h-3 w-3" strokeWidth={1.8} />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay equations"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.fg,
                  outlineColor: theme.fg,
                }}
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                <span className="hidden sm:inline">Replay</span>
              </button>
            </div>
          </EquationSlot>
        </header>
      )}

      {/* Main Asymmetric Two-Column Product Hero */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-6 px-5 py-6 md:grid-cols-12 md:gap-8 md:px-7 md:py-7">
        {/* Left Column: Pure Monochrome Typography & Actions */}
        <div className="flex flex-col items-start gap-4 md:col-span-6">
          {/* Eyebrow Pill */}
          <EquationSlot
            equation="pill(r: 999px, b: 1px) ↦ Kilo v2.0"
            startMs={40}
            charsPerSec={charsPerSec}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            equationClassName="text-[11px]"
          >
            <span
              className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.04em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.muted,
              }}
            >
              <span style={{ color: theme.fg }}>Kilo Engine</span>
              <span aria-hidden="true" style={{ color: theme.subtle }}>
                ·
              </span>
              <span>v2.0</span>
            </span>
          </EquationSlot>

          {/* Display Headline — borderless equation typed at display scale */}
          <EquationSlot
            equation="H₁ = 16·φ²·⁴px · ls(−0.04em) ↦ 2 lines"
            startMs={60}
            charsPerSec={charsPerSec * 0.95}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            className="w-full"
            equationClassName="text-[16px] sm:text-[20px] md:text-[22px] leading-[1.2]"
          >
            <h1
              className="text-balance font-semibold leading-[1.03] tracking-[-0.04em]"
              style={{
                fontSize: "clamp(1.95rem, 3.8vw, 3.1rem)",
                color: theme.fg,
              }}
            >
              {headlineLead}
              {headlineTail ? (
                <>
                  {" "}
                  <span style={{ color: theme.muted }}>{headlineTail}</span>
                </>
              ) : null}
            </h1>
          </EquationSlot>

          {/* Supporting copy */}
          <EquationSlot
            equation="p(w ≤ 448px, lh: 1.6) · α = 0.63"
            startMs={160}
            charsPerSec={charsPerSec * 1.1}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            className="w-full max-w-md"
            equationClassName="text-[12px]"
          >
            <p
              className="text-pretty text-[13.5px] leading-relaxed sm:text-[14.5px]"
              style={{ color: theme.muted }}
            >
              {subheadline}
            </p>
          </EquationSlot>

          {/* Interactive CTA + CLI Copy Pill */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <EquationSlot
              equation={`btn(h: 36px, r: 6px, bg: ${variant === "light" ? "#171717" : "#FFF"}) ↦ CTA`}
              startMs={220}
              charsPerSec={charsPerSec}
              elapsedMs={effectiveElapsed}
              forceEquation={showEquations}
              reducedMotion={Boolean(prefersReducedMotion)}
              theme={theme}
              equationClassName="text-[11px]"
            >
              <button
                type="button"
                onClick={onCtaClick}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] px-4 text-[13px] font-medium transition-opacity hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: theme.primaryBg,
                  color: theme.primaryFg,
                  outlineColor: theme.fg,
                }}
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </EquationSlot>

            <EquationSlot
              equation={'onClick ↦ clip("npx @kilo-ui/cli init")'}
              startMs={270}
              charsPerSec={charsPerSec}
              elapsedMs={effectiveElapsed}
              forceEquation={showEquations}
              reducedMotion={Boolean(prefersReducedMotion)}
              theme={theme}
              equationClassName="text-[11px]"
            >
              <button
                type="button"
                onClick={handleCopyCli}
                aria-label="Copy CLI init command"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[6px] border px-3 font-mono text-[11.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.fg,
                  outlineColor: theme.fg,
                }}
              >
                <span style={{ color: theme.subtle }}>$</span>
                <span>npx @kilo-ui/cli init</span>
                {copiedCli ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                ) : (
                  <Copy
                    className="h-3.5 w-3.5"
                    strokeWidth={1.7}
                    style={{ color: theme.muted }}
                  />
                )}
              </button>
            </EquationSlot>
          </div>

          {/* Inline Spec Strip */}
          <EquationSlot
            equation="p99 ≤ 14ms ∧ js = 0kB ∧ CR ≥ 4.5:1"
            startMs={320}
            charsPerSec={charsPerSec}
            elapsedMs={effectiveElapsed}
            forceEquation={showEquations}
            reducedMotion={Boolean(prefersReducedMotion)}
            theme={theme}
            className="pt-2"
            equationClassName="text-[11px]"
          >
            <div
              className="flex items-center gap-3 font-mono text-[11px] tabular-nums"
              style={{ color: theme.muted }}
            >
              <span>14ms p99</span>
              <span
                aria-hidden="true"
                className="h-3 w-px"
                style={{ backgroundColor: theme.borderStrong }}
              />
              <span>0kB runtime</span>
              <span
                aria-hidden="true"
                className="h-3 w-px"
                style={{ backgroundColor: theme.borderStrong }}
              />
              <span>WCAG AA</span>
            </div>
          </EquationSlot>
        </div>

        {/* Right Column: Live Interactive Monochrome Product Bento */}
        <div className="flex flex-col gap-3 md:col-span-6">
          {/* Card 1: Interactive Edge Latency & Sparkline (5 atomic equation slots) */}
          <div
            className="overflow-hidden rounded-[10px] border p-4"
            style={{
              borderColor: tokens.hairline ? theme.borderStrong : theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div className="flex w-full flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <EquationSlot
                    equation='label("Edge Latency", 10px)'
                    startMs={90}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    equationClassName="text-[10px]"
                  >
                    <p
                      className="font-mono text-[10px] uppercase tracking-[0.14em]"
                      style={{ color: theme.muted }}
                    >
                      Edge Latency
                    </p>
                  </EquationSlot>

                  <EquationSlot
                    equation={`μ(p) = (1/14)∑pᵢ · Δ=${latency.delta}`}
                    startMs={140}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    equationClassName="text-[14px]"
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        className={cn(
                          "text-2xl font-semibold tracking-[-0.03em]",
                          tokens.tabular && "font-mono tabular-nums"
                        )}
                        style={{ color: theme.fg }}
                      >
                        {latency.value}
                      </span>
                      <span
                        className="font-mono text-[11px] tabular-nums"
                        style={{ color: theme.muted }}
                      >
                        {latency.delta}
                      </span>
                    </div>
                  </EquationSlot>
                </div>

                {/* Interactive timeframe tabs */}
                <EquationSlot
                  equation="T ∈ {1H,24H,7D}"
                  startMs={180}
                  charsPerSec={charsPerSec}
                  elapsedMs={effectiveElapsed}
                  forceEquation={showEquations}
                  reducedMotion={Boolean(prefersReducedMotion)}
                  theme={theme}
                  align="right"
                  className="shrink-0"
                  equationClassName="text-[10px]"
                >
                  <div
                    role="group"
                    aria-label="Latency timeframe"
                    className="inline-flex rounded-[6px] border p-0.5"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bg,
                    }}
                  >
                    {(["1H", "24H", "7D"] as TimeframeKey[]).map((key) => {
                      const active = key === timeframe;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setTimeframe(key)}
                          aria-pressed={active}
                          className="h-6 cursor-pointer rounded-[4px] px-2 font-mono text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                          style={{
                            backgroundColor: active
                              ? theme.primaryBg
                              : "transparent",
                            color: active ? theme.primaryFg : theme.muted,
                            outlineColor: theme.fg,
                          }}
                        >
                          {key}
                        </button>
                      );
                    })}
                  </div>
                </EquationSlot>
              </div>

              {/* Crisp monochrome SVG area sparkline */}
              <div className="flex w-full flex-col gap-1">
                <EquationSlot
                  equation="yᵢ = H − ((pᵢ − min) / Δp) · H, i=0..13"
                  startMs={210}
                  charsPerSec={charsPerSec}
                  elapsedMs={effectiveElapsed}
                  forceEquation={showEquations}
                  reducedMotion={Boolean(prefersReducedMotion)}
                  theme={theme}
                  align="center"
                  className="w-full"
                  equationClassName="min-h-[68px] text-[11px]"
                >
                  <svg
                    viewBox="0 0 320 74"
                    className="block h-[68px] w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={theme.chartFillTop} />
                        <stop offset="100%" stopColor="transparent" />
                      </linearGradient>
                    </defs>
                    <path d={sparkline.area} fill={`url(#${gradId})`} />
                    <path
                      d={sparkline.line}
                      fill="none"
                      stroke={theme.chartStroke}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {sparkline.last && (
                      <circle
                        cx={sparkline.last.x}
                        cy={sparkline.last.y}
                        r="3"
                        fill={theme.chartStroke}
                      />
                    )}
                  </svg>
                </EquationSlot>

                <EquationSlot
                  equation="ticks = {t₀, t₁, t₂, now}"
                  startMs={310}
                  charsPerSec={charsPerSec}
                  elapsedMs={effectiveElapsed}
                  forceEquation={showEquations}
                  reducedMotion={Boolean(prefersReducedMotion)}
                  theme={theme}
                  className="w-full"
                  equationClassName="text-[9.5px]"
                >
                  <div
                    className="flex w-full justify-between font-mono text-[9.5px] tabular-nums"
                    style={{ color: theme.subtle }}
                  >
                    {latency.ticks.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </EquationSlot>
              </div>
            </div>
          </div>

          {/* Bottom 2-Card Row */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Card 2: Production Deploy Pipeline (5 atomic equation slots) */}
            <div
              className="overflow-hidden rounded-[10px] border p-3.5"
              style={{
                borderColor: tokens.hairline ? theme.borderStrong : theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="flex w-full flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <EquationSlot
                    equation="git(main, 8f3a1c9)"
                    startMs={130}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    className="min-w-0"
                    equationClassName="text-[10px]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <GitBranch
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.8}
                        style={{ color: theme.muted }}
                      />
                      <span
                        className="truncate font-mono text-[11px] font-medium"
                        style={{ color: theme.fg }}
                      >
                        main · 8f3a1c9
                      </span>
                    </div>
                  </EquationSlot>

                  <EquationSlot
                    equation="http(200) ↦ Ready"
                    startMs={190}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    align="right"
                    className="shrink-0"
                    equationClassName="text-[9.5px]"
                  >
                    <span
                      className="rounded-[4px] border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em]"
                      style={{
                        borderColor: theme.borderStrong,
                        color: theme.fg,
                      }}
                    >
                      Ready
                    </span>
                  </EquationSlot>
                </div>

                <div
                  className="flex flex-col border-t pt-2"
                  style={{ borderColor: theme.border }}
                >
                  {DEPLOY_CHECKS.map((row, idx) => (
                    <div
                      key={row.label}
                      className={cn(
                        "py-1.5 first:pt-0 last:pb-0",
                        idx < DEPLOY_CHECKS.length - 1 && "border-b"
                      )}
                      style={{ borderColor: theme.border }}
                    >
                      <EquationSlot
                        equation={row.equation}
                        startMs={row.startMs}
                        charsPerSec={charsPerSec}
                        elapsedMs={effectiveElapsed}
                        forceEquation={showEquations}
                        reducedMotion={Boolean(prefersReducedMotion)}
                        theme={theme}
                        className="w-full"
                        equationClassName="text-[10px]"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className="flex min-w-0 items-center gap-1.5 truncate text-[11px]"
                            style={{ color: theme.muted }}
                          >
                            <Check
                              className="h-3 w-3 shrink-0"
                              strokeWidth={2.2}
                              style={{ color: theme.fg }}
                            />
                            <span className="truncate">{row.label}</span>
                          </span>
                          <span
                            className="shrink-0 font-mono text-[10px] tabular-nums"
                            style={{ color: theme.subtle }}
                          >
                            {row.time}
                          </span>
                        </div>
                      </EquationSlot>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Interactive Kilo Token Switches (5 atomic equation slots) */}
            <div
              className="overflow-hidden rounded-[10px] border p-3.5"
              style={{
                borderColor: tokens.hairline ? theme.borderStrong : theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="flex w-full flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <EquationSlot
                    equation='label("Kilo Tokens", 10px)'
                    startMs={150}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    className="min-w-0"
                    equationClassName="text-[10px]"
                  >
                    <span
                      className="font-mono text-[10px] uppercase tracking-[0.14em]"
                      style={{ color: theme.muted }}
                    >
                      Kilo Tokens
                    </span>
                  </EquationSlot>

                  <EquationSlot
                    equation="∑ Tᵢ / 3"
                    startMs={200}
                    charsPerSec={charsPerSec}
                    elapsedMs={effectiveElapsed}
                    forceEquation={showEquations}
                    reducedMotion={Boolean(prefersReducedMotion)}
                    theme={theme}
                    align="right"
                    className="shrink-0"
                    equationClassName="text-[10px]"
                  >
                    <span
                      className="font-mono text-[10px] tabular-nums"
                      style={{ color: theme.subtle }}
                    >
                      {Object.values(tokens).filter(Boolean).length}/3
                    </span>
                  </EquationSlot>
                </div>

                <div className="flex flex-col gap-2 pt-0.5">
                  {TOKEN_ROWS.map((item) => {
                    const active = tokens[item.key];
                    return (
                      <EquationSlot
                        key={item.key}
                        equation={item.equation}
                        startMs={item.startMs}
                        charsPerSec={charsPerSec}
                        elapsedMs={effectiveElapsed}
                        forceEquation={showEquations}
                        reducedMotion={Boolean(prefersReducedMotion)}
                        theme={theme}
                        className="w-full"
                        equationClassName="text-[10px]"
                      >
                        <button
                          type="button"
                          role="switch"
                          aria-checked={active}
                          onClick={() =>
                            setTokens((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[11.5px] focus-visible:outline-2 focus-visible:outline-offset-2"
                          style={{
                            color: active && tokens.contrast ? theme.fg : theme.muted,
                            outlineColor: theme.fg,
                          }}
                        >
                          <span>{item.label}</span>
                          <span
                            aria-hidden="true"
                            className="relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors"
                            style={{
                              borderColor: active ? theme.primaryBg : theme.borderStrong,
                              backgroundColor: active
                                ? theme.primaryBg
                                : theme.surfaceSubtle,
                            }}
                          >
                            <span
                              className="block h-2.5 w-2.5 rounded-full transition-transform duration-200"
                              style={{
                                backgroundColor: active
                                  ? theme.primaryFg
                                  : theme.muted,
                                transform: active
                                  ? "translateX(13px)"
                                  : "translateX(2px)",
                              }}
                            />
                          </span>
                        </button>
                      </EquationSlot>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EquationSynthesisHero;
