"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  computePaintWeight,
  useOpticalBudget,
  type OpticalBlockSpec,
} from "@/packages/primitives";

export type OpticalBudgetVariant = "artsy-palette" | "vercel-geist" | "google-m3";

export interface OpticalBudgetProps {
  /** Kilo UI design-system preset variant. */
  variant?: OpticalBudgetVariant;
  /** Maximum frame paint weight before simplifying rows. */
  maxFrameWeight?: number;
  /** Optional override for reduced-motion behavior. */
  reducedMotion?: boolean;
  className?: string;
}

interface FeedItem extends OpticalBlockSpec {
  tag: string;
  title: string;
  summary: string;
  metric: string;
  spark: number[];
  featured: boolean;
}

const FEED_TITLES = [
  { tag: "Design", title: "Monochrome Elevation Studies", summary: "Hairline contrast patterns that hold clarity across brightness levels.", metric: "+14.2%", featured: true, spark: [12, 18, 15, 24, 30, 28, 38] },
  { tag: "Motion", title: "Natural Spring Deceleration", summary: "Keeping tactile feedback calm during rapid list navigation.", metric: "60 fps", featured: false, spark: [16, 16, 18, 17, 19, 20, 20] },
  { tag: "Editorial", title: "Spacing for Dense Reading", summary: "Balanced line lengths and quiet dividers for long-form essays.", metric: "2 min", featured: false, spark: [8, 12, 14, 15, 16, 18, 22] },
  { tag: "Systems", title: "Adaptive Feed Rendering", summary: "Softens ornate cards during fast flicks and restores sharpness on rest.", metric: "0 drops", featured: true, spark: [10, 22, 19, 32, 29, 41, 44] },
  { tag: "Color", title: "Restrained Surface Palettes", summary: "Neutral steps that let product photography and charts carry focus.", metric: "14 tones", featured: false, spark: [14, 15, 17, 17, 20, 19, 21] },
  { tag: "Typography", title: "Tabular Figures in Tables", summary: "Aligned numeric columns prevent jitter while live stats update.", metric: "AA+", featured: false, spark: [12, 14, 18, 18, 18, 22, 25] },
  { tag: "Layout", title: "Zero-Shift Responsive Grids", summary: "Consistent aspect ratios keep scroll positions anchored on resize.", metric: "0.0 CLS", featured: true, spark: [18, 20, 28, 26, 36, 34, 42] },
  { tag: "Interaction", title: "Quiet Hover Micro-States", summary: "Crisp borders and instant focus rings over noisy glow animations.", metric: "12 ms", featured: false, spark: [11, 13, 15, 17, 18, 19, 21] },
  { tag: "Graphics", title: "Lightweight Sparkline Paths", summary: "Single-stroke vector trends render smoothly even on modest devices.", metric: "4 KB", featured: false, spark: [20, 18, 22, 24, 21, 27, 29] },
  { tag: "Review", title: "Release Notes · Autumn", summary: "Refined card spacing, improved dark mode balance, and smoother scroll.", metric: "v1.53", featured: true, spark: [14, 24, 21, 31, 35, 39, 46] },
];

const FEED_BLOCKS: FeedItem[] = FEED_TITLES.map((item, i) => ({
  id: `feed-${i + 1}`,
  y: i * 102,
  height: 92,
  weight: computePaintWeight({
    areaPx: item.featured ? 460 * 140 : 460 * 80,
    hasBlurFilter: item.featured,
    hasShadow: item.featured,
    svgNodeCount: item.featured ? 18 : 4,
    layerCount: item.featured ? 3 : 1,
  }),
  ...item,
}));

function getFeedTheme(variant: OpticalBudgetVariant) {
  if (variant === "artsy-palette") {
    return {
      bg: "#f6f5f2",
      surface: "#ffffff",
      lite: "#efede8",
      fg: "#111111",
      muted: "#6b6862",
      border: "#dfddd7",
      accent: "#5e6eff",
      radius: "0px",
      pillRadius: "2px",
      barBg: "#ffffff",
    };
  }
  if (variant === "google-m3") {
    return {
      bg: "#141218",
      surface: "#211f26",
      lite: "#1a1820",
      fg: "#e6e0e9",
      muted: "#9a94a6",
      border: "#332f3b",
      accent: "#d0bcff",
      radius: "18px",
      pillRadius: "9999px",
      barBg: "#1c1a22",
    };
  }
  return {
    bg: "#09090b",
    surface: "#121215",
    lite: "#0e0e11",
    fg: "#f4f4f5",
    muted: "#8e8e93",
    border: "rgba(255,255,255,0.1)",
    accent: "#ffffff",
    radius: "12px",
    pillRadius: "9999px",
    barBg: "#0d0d10",
  };
}

function MiniSpark({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const pts = data
    .map((v, i) => `${((i / (data.length - 1)) * 72).toFixed(1)},${(24 - (v / max) * 20).toFixed(1)}`)
    .join(" ");
  return (
    <svg width="72" height="26" viewBox="0 0 72 26" aria-hidden="true" className="shrink-0">
      <polyline fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

export function OpticalBudget({
  variant = "artsy-palette",
  maxFrameWeight = 95,
  reducedMotion: reducedMotionOverride,
  className,
}: OpticalBudgetProps) {
  const theme = getFeedTheme(variant);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = React.useState(false);

  const { state, simulateFling } = useOpticalBudget(FEED_BLOCKS, scrollRef, {
    maxFrameWeight,
    flingVelocityPxPerSec: 820,
    balancedVelocityPxPerSec: 320,
    settleVelocityPxPerSec: 80,
    lookaheadMs: 140,
    reducedMotionOverride,
  });

  const simplifiedSet = React.useMemo(() => new Set(state.downgradedIds), [state.downgradedIds]);
  const statusLabel =
    state.tier === "full" ? "Full Detail" : state.tier === "balanced" ? "Smoothing" : "Fast Scroll";

  return (
    <div
      className={cn("w-full max-w-[560px] border overflow-hidden", className)}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        borderRadius: theme.radius,
        color: theme.fg,
      }}
    >
      {/* Clean top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ backgroundColor: theme.barBg, borderColor: theme.border }}
      >
        <div className="flex items-center gap-2 text-xs font-medium">
          <span
            className="size-2 rounded-full transition-colors"
            style={{
              backgroundColor:
                state.tier === "full" ? "#22c55e" : state.tier === "balanced" ? theme.accent : "#f59e0b",
            }}
          />
          <span>{statusLabel}</span>
          <span className="text-[11px]" style={{ color: theme.muted }}>
            · {state.velocityPxPerSec > 40 ? `${Math.round(state.velocityPxPerSec)} px/s` : "At rest"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            const el = scrollRef.current;
            if (!el) return;
            const goingUp = el.scrollTop > 260;
            setAtBottom(!goingUp);
            simulateFling(goingUp ? 0 : el.scrollHeight);
          }}
          className="inline-flex h-7 items-center gap-1.5 px-3 border text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.fg,
            borderRadius: theme.pillRadius,
          }}
        >
          {atBottom ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
          {atBottom ? "Scroll Up" : "Quick Scroll"}
        </button>
      </div>

      {/* Scrollable feed */}
      <div
        ref={scrollRef}
        onScroll={(e) => setAtBottom(e.currentTarget.scrollTop > 260)}
        className="h-[296px] overflow-y-auto p-3 space-y-2.5"
      >
        {FEED_BLOCKS.map((item) => {
          const simplified = simplifiedSet.has(item.id);
          return (
            <article
              key={item.id}
              className="border px-4 py-3.5 transition-all duration-150"
              style={{
                backgroundColor: simplified ? theme.lite : theme.surface,
                borderColor: simplified ? theme.border : item.featured ? theme.border : theme.border,
                borderRadius: theme.radius === "0px" ? "0px" : `${Math.max(4, parseInt(theme.radius, 10) - 4)}px`,
                opacity: simplified ? 0.65 : 1,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: theme.accent }}
                    >
                      {item.tag}
                    </span>
                    {item.featured && !simplified && (
                      <Sparkles className="size-2.5" style={{ color: theme.muted }} />
                    )}
                  </div>
                  <h4 className="text-[13.5px] font-semibold leading-snug truncate">{item.title}</h4>
                  <p className="text-[11.5px] leading-relaxed line-clamp-1" style={{ color: theme.muted }}>
                    {simplified ? "Lightweight preview while scrolling…" : item.summary}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="text-[11px] font-semibold tabular-nums" style={{ color: theme.fg }}>
                    {item.metric}
                  </span>
                  {simplified ? (
                    <div
                      className="w-[72px] h-[2px] mt-3"
                      style={{ backgroundColor: theme.border }}
                    />
                  ) : (
                    <MiniSpark data={item.spark} color={theme.accent} />
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default OpticalBudget;
