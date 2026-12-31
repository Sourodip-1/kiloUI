"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  MapPin,
  Mountain,
  RotateCcw,
  Star,
  Users,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LiquidGlassCard,
  type LiquidGlassBlurIntensity,
  type LiquidGlassTone,
} from "./liquid-glass-card";

export type SpatialScrollHeroVariant = "editorial" | "split" | "glass-panel";

export interface SpatialScrollHeroProps {
  /** End-state spatial liquid glass layout preset. */
  variant?: SpatialScrollHeroVariant;
  /** Glass tint preset calibrated for the mountain vista finale. */
  glassTone?: LiquidGlassTone;
  /** Travel brand wordmark displayed in the persistent navigation bar. */
  brand?: string;
  /** Primary navigation CTA label. */
  ctaLabel?: string;
  /** Optional callback fired when clicking Book / Explore CTAs. */
  onCtaClick?: () => void;
  /** Total extracted frame count in the image sequence. */
  frameCount?: number;
  /** Zero-indexed frame URL resolver (defaults to /frames/spatial-scroll-hero/f_001.webp..). */
  frameUrl?: (index: number) => string;
  /** Opening poster URL loaded first for instant LCP. */
  posterUrl?: string;
  /** Ending vista URL loaded early for reduced motion and preview thumbnails. */
  endPosterUrl?: string;
  /** Optional single video URL fallback instead of a frame sequence. */
  videoSrc?: string;
  /** Scroll runway length as a percentage of viewport/container height (240–650). */
  runwayVh?: number;
  /** Scroll smoothing inertia factor (6 = silky, 22 = snappy). */
  damping?: number;
  /** Backdrop blur intensity for the liquid glass cards. */
  blurIntensity?: LiquidGlassBlurIntensity;
  /** Enable Chromium SVG refraction inside the liquid glass cards (off by default for silky 120 FPS scrolling). */
  refract?: boolean;
  /** Refraction displacement strength (0–90). */
  refractScale?: number;
  /** Allow dragging the liquid glass cards with elastic return spring. */
  draggableCards?: boolean;
  /** Use an internal scrollable runway (true) or full window scroll (false). */
  contained?: boolean;
  /** Explicit height when `contained` is true (e.g. 600 or "100%"). */
  height?: number | string;
  /** Show top persistent travel navigation bar. */
  showNav?: boolean;
  /** Show top 1.5px scroll hairline and clickable chapter pills. */
  showProgress?: boolean;
  /** Show travel hero & cabin storytelling copy. */
  showCaptions?: boolean;
  /** Opening eyebrow location tag. */
  eyebrow?: string;
  /** Opening hero headline. */
  headline?: string;
  /** Supporting line under the opening travel hero headline. */
  subheadline?: string;
  /** Interior cabin chapter caption. */
  cabinCaption?: string;
  /** Location label shown across the hero bar and weather cards. */
  locationLabel?: string;
  /** Thumbnail / overview mode: renders only the single end vista frame (~18 KB) with zero sequence preload. */
  previewMode?: boolean;
  /** Optional custom React content rendered in the vista finale instead of the built-in glass cluster. */
  endContent?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_FRAME_COUNT = 100;
const DEFAULT_FRAME_URL = (index: number) =>
  `/frames/spatial-scroll-hero/f_${String(index + 1).padStart(3, "0")}.webp`;
const DEFAULT_POSTER_URL = "/frames/spatial-scroll-hero/f_001.webp";
const DEFAULT_END_URL = "/frames/spatial-scroll-hero/f_100.webp";

/** Scroll progress where the camera finishes exiting the window onto the cloud sea vista. */
const VIDEO_END_PROGRESS = 0.84;
/** Every Nth frame stays permanently decoded in GPU memory so even fast flick scrolling never stalls. */
const PINNED_STRIDE = 3;
/** Max additional rolling neighbor ImageBitmaps cached around the active scroll frame. */
const MAX_ROLLING_BITMAPS = 38;
/** Cap concurrent ImageBitmap decodes so scrolling never stalls the decoder thread. */
const MAX_CONCURRENT_DECODES = 3;

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

type FrameSource = ImageBitmap | HTMLImageElement;

function getSourceDims(source: FrameSource): { sw: number; sh: number } {
  if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
    return { sw: source.width, sh: source.height };
  }
  const img = source as HTMLImageElement;
  return { sw: img.naturalWidth, sh: img.naturalHeight };
}

const CHAPTERS = [
  { id: "road", label: "01 Arrival", target: 0 },
  { id: "cabin", label: "02 Cabin", target: 0.46 },
  { id: "vista", label: "03 Vista", target: 1 },
] as const;

const NAV_LINKS = [
  { label: "Stays", target: 0 },
  { label: "Cabin", target: 0.46 },
  { label: "Summit", target: 1 },
] as const;

interface SpatialGlassClusterProps {
  variant: SpatialScrollHeroVariant;
  glassTone: LiquidGlassTone;
  blurIntensity: LiquidGlassBlurIntensity;
  refract: boolean;
  refractScale: number;
  draggableCards: boolean;
  locationLabel: string;
  onJump: (targetProgress: number) => void;
  onCtaClick?: () => void;
  compact?: boolean;
}

function SpatialGlassCluster({
  variant,
  glassTone,
  blurIntensity,
  refract,
  refractScale,
  draggableCards,
  locationLabel,
  onJump,
  onCtaClick,
  compact = false,
}: SpatialGlassClusterProps) {
  const isCrystal = glassTone === "crystal";
  const mutedText = isCrystal ? "text-slate-700/90" : "text-white/82";
  const chipClass = isCrystal
    ? "border border-slate-900/15 bg-slate-900/8 text-slate-900"
    : "border border-white/24 bg-white/12 text-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.32)]";
  const primaryBtnClass = isCrystal
    ? "bg-slate-900 text-white hover:bg-slate-800"
    : "bg-white text-slate-950 hover:bg-white/90";
  const secondaryBtnClass = isCrystal
    ? "border border-slate-900/18 bg-slate-900/6 text-slate-900 hover:bg-slate-900/12"
    : "border border-white/28 bg-white/12 text-white hover:bg-white/20 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.32)]";

  const heroCopyBlock = (insideCard: boolean) => (
    <div className={cn("flex flex-col items-start text-left", compact ? "gap-3" : "gap-4")}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em]",
          insideCard
            ? isCrystal
              ? "border border-slate-900/14 bg-slate-900/8 text-slate-900"
              : "border border-white/20 bg-white/12 text-white"
            : chipClass
        )}
      >
        <MapPin className="h-3 w-3" />
        {locationLabel} · Winter Season
      </span>

      <h2
        className={cn(
          "font-semibold tracking-tight leading-[1.04]",
          insideCard
            ? isCrystal
              ? "text-slate-950"
              : "text-white"
            : "text-white drop-shadow-[0_6px_26px_rgba(0,0,0,0.45)]",
          compact ? "text-2xl sm:text-4xl" : "text-3xl sm:text-5xl"
        )}
      >
        Above the clouds, finally still.
      </h2>

      <p
        className={cn(
          "leading-relaxed max-w-md",
          insideCard
            ? mutedText
            : "text-white/86 drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]",
          compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
        )}
      >
        Four private cedar suites overlooking the Eastern Himalayas. Wake to
        rolling cloud seas, wood-fired warmth, and clear ridge trails.
      </p>

      <div className="mt-1 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => (onCtaClick ? onCtaClick() : onJump(0))}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap",
            insideCard ? primaryBtnClass : "bg-white text-slate-950 hover:bg-white/90"
          )}
        >
          Reserve Your Stay
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onJump(0)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
            insideCard
              ? secondaryBtnClass
              : "border border-white/28 bg-white/12 text-white hover:bg-white/20 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.32)]"
          )}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay Journey
        </button>
      </div>

      <div
        className={cn(
          "mt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t pt-3 text-[11px] sm:text-xs font-medium",
          insideCard
            ? isCrystal
              ? "border-slate-900/12 text-slate-700"
              : "border-white/16 text-white/78"
            : "border-white/20 text-white/82"
        )}
      >
        <span className="tabular-nums">2,840 m Elevation</span>
        <span>4 Private Suites</span>
        <span className="tabular-nums">$240 / night</span>
      </div>
    </div>
  );

  if (variant === "glass-panel") {
    return (
      <div className="relative flex h-full w-full items-center justify-start px-5 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(6,11,16,0.42)_0%,rgba(6,11,16,0.12)_55%,rgba(6,11,16,0)_100%)]"
        />
        <div className={cn("relative z-10 w-full", compact ? "max-w-[450px]" : "max-w-[480px]")}>
          <LiquidGlassCard
            tone={glassTone}
            blurIntensity={blurIntensity}
            refract={refract}
            refractScale={refractScale}
            draggable={draggableCards}
            borderRadius="28px"
            shadowIntensity="md"
            glowIntensity="md"
            className={cn(compact ? "p-5" : "p-7 sm:p-8")}
          >
            {heroCopyBlock(true)}
          </LiquidGlassCard>
        </div>
      </div>
    );
  }

  if (variant === "split") {
    return (
      <div className="relative flex h-full w-full items-end lg:items-center justify-between gap-6 px-5 sm:px-10 pb-6 lg:pb-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(6,11,16,0.72)_0%,rgba(6,11,16,0.42)_46%,rgba(6,11,16,0.08)_78%,rgba(6,11,16,0.04)_100%)]"
        />
        <div className={cn("relative z-10 w-full", compact ? "max-w-[430px]" : "max-w-lg")}>
          {heroCopyBlock(false)}
        </div>

        {/* Single sleek Liquid Glass stay card anchored on the right */}
        <div className="relative z-10 hidden md:block shrink-0 w-[264px]">
          <LiquidGlassCard
            tone={glassTone}
            blurIntensity={blurIntensity}
            refract={refract}
            refractScale={refractScale}
            draggable={draggableCards}
            borderRadius="24px"
            shadowIntensity="md"
            glowIntensity="sm"
            className="p-5"
          >
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className={cn("uppercase tracking-[0.14em]", mutedText)}>
                Featured Suite
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="h-3 w-3 fill-current" />
                4.9
              </span>
            </div>
            <div className="mt-2.5 text-lg font-semibold tracking-tight">
              Cedar Ridge Loft
            </div>
            <div className={cn("mt-0.5 flex items-center gap-1 text-xs", mutedText)}>
              <MapPin className="h-3 w-3" />
              {locationLabel}
            </div>
            <div
              className={cn(
                "mt-4 flex items-baseline justify-between border-t pt-3",
                isCrystal ? "border-slate-900/12" : "border-white/16"
              )}
            >
              <div>
                <span className="text-xl font-semibold tabular-nums">$240</span>
                <span className={cn("text-xs ml-1", mutedText)}>/ night</span>
              </div>
              <button
                type="button"
                onClick={() => (onCtaClick ? onCtaClick() : onJump(0.46))}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer",
                  primaryBtnClass
                )}
              >
                Tour
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    );
  }

  // Default: "editorial" — pure left-aligned Travel Hero with Liquid Glass accents
  return (
    <div className="relative flex h-full w-full items-center justify-start px-5 sm:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(6,11,16,0.74)_0%,rgba(6,11,16,0.46)_42%,rgba(6,11,16,0.1)_74%,rgba(6,11,16,0)_100%)]"
      />
      <div className={cn("relative z-10 w-full", compact ? "max-w-[440px]" : "max-w-lg")}>
        {heroCopyBlock(false)}
      </div>
    </div>
  );
}

export function SpatialScrollHero({
  variant = "editorial",
  glassTone = "smoked",
  brand = "ALTITUDE",
  ctaLabel = "Book a Stay",
  onCtaClick,
  frameCount = DEFAULT_FRAME_COUNT,
  frameUrl = DEFAULT_FRAME_URL,
  posterUrl = DEFAULT_POSTER_URL,
  endPosterUrl = DEFAULT_END_URL,
  videoSrc,
  runwayVh = 360,
  damping = 14,
  blurIntensity = "lg",
  refract = false,
  refractScale = 22,
  draggableCards = true,
  contained = false,
  height = 600,
  showNav = true,
  showProgress = true,
  showCaptions = true,
  eyebrow = "East Sikkim · 2,840 m",
  headline = "Sleep above the clouds.",
  subheadline = "Cedar cabins along the old Silk Route — slow mornings, pine air, and Himalayan horizons.",
  cabinCaption = "Remote work, uninterrupted.",
  locationLabel = "Zuluk, Sikkim",
  previewMode = false,
  endContent,
  className,
  style,
}: SpatialScrollHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const runwayRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  // Direct DOM refs updated inside rAF — zero React re-renders during scroll!
  const progressBarRef = React.useRef<HTMLDivElement | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const scrimRef = React.useRef<HTMLDivElement | null>(null);
  const roadRef = React.useRef<HTMLDivElement | null>(null);
  const cabinRef = React.useRef<HTMLDivElement | null>(null);
  const vistaRef = React.useRef<HTMLDivElement | null>(null);
  const glassInteractiveRef = React.useRef<boolean>(Boolean(prefersReducedMotion));

  // Compressed blobs + pre-decoded ImageBitmap LRU cache
  const blobsRef = React.useRef<Array<Blob | null>>([]);
  const bitmapsRef = React.useRef<Map<number, ImageBitmap>>(new Map());
  const decodingRef = React.useRef<Set<number>>(new Set());
  const imgFallbackRef = React.useRef<Array<HTMLImageElement | null>>([]);
  const ensureBitmapRef = React.useRef<((idx: number) => void) | null>(null);

  const coverRectRef = React.useRef<{ dx: number; dy: number; dw: number; dh: number; sw: number; sh: number }>({
    dx: 0,
    dy: 0,
    dw: 0,
    dh: 0,
    sw: 0,
    sh: 0,
  });
  const canvasSizeRef = React.useRef<{ w: number; h: number; dpr: number }>({
    w: 0,
    h: 0,
    dpr: 1,
  });
  const lastDrawnIndexRef = React.useRef<number>(-1);
  const targetProgressRef = React.useRef<number>(prefersReducedMotion ? 1 : 0);
  const currentProgressRef = React.useRef<number>(prefersReducedMotion ? 1 : 0);
  const lastDirectionRef = React.useRef<number>(1);
  const activeChapterRef = React.useRef<"road" | "cabin" | "vista">(
    prefersReducedMotion ? "vista" : "road"
  );
  const rafRef = React.useRef<number>(0);
  const lastTickRef = React.useRef<number>(0);
  const isVisibleRef = React.useRef<boolean>(true);
  const unmountedRef = React.useRef<boolean>(false);

  // Only discrete UI state (updates max 2× across entire scroll!)
  const [activeChapter, setActiveChapter] = React.useState<"road" | "cabin" | "vista">(
    prefersReducedMotion ? "vista" : "road"
  );
  const [preloadRatio, setPreloadRatio] = React.useState<number>(previewMode ? 1 : 0);
  const [selectedGuests, setSelectedGuests] = React.useState<string>("2 Guests");

  const safeFrameCount = Math.max(2, Math.floor(frameCount));
  const useVideoFallback = Boolean(videoSrc) && !previewMode;
  const supportsBitmap = typeof createImageBitmap === "function";

  const isPinned = React.useCallback(
    (idx: number) =>
      idx === 0 || idx === safeFrameCount - 1 || idx % PINNED_STRIDE === 0,
    [safeFrameCount]
  );

  const computeCover = React.useCallback((sw: number, sh: number) => {
    const { w, h } = canvasSizeRef.current;
    if (!sw || !sh || !w || !h) return;
    const scale = Math.max(w / sw, h / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    coverRectRef.current = {
      dx: (w - dw) * 0.5,
      dy: (h - dh) * 0.5,
      dw,
      dh,
      sw,
      sh,
    };
  }, []);

  const drawFrameAtProgress = React.useCallback(
    (progress: number, force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const { w, h } = canvasSizeRef.current;
      if (w <= 0 || h <= 0) return;

      const mediaProgress = clamp01(progress / VIDEO_END_PROGRESS);

      if (useVideoFallback) {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
        const targetTime = mediaProgress * video.duration;
        if (Math.abs(video.currentTime - targetTime) > 0.016) {
          video.currentTime = targetTime;
        }
        computeCover(video.videoWidth, video.videoHeight);
        const r = coverRectRef.current;
        if (r.dw > 0) ctx.drawImage(video, r.dx, r.dy, r.dw, r.dh);
        return;
      }

      const desired = Math.min(
        safeFrameCount - 1,
        Math.max(0, Math.round(mediaProgress * (safeFrameCount - 1)))
      );

      const bitmaps = bitmapsRef.current;
      const fallbacks = imgFallbackRef.current;

      const hasFrame = (idx: number) =>
        bitmaps.has(idx) || Boolean(fallbacks[idx]?.complete && fallbacks[idx]?.naturalWidth);

      let chosen = -1;
      if (hasFrame(desired)) {
        chosen = desired;
      } else {
        for (let d = 1; d < safeFrameCount; d++) {
          const left = desired - d;
          const right = desired + d;
          if (left >= 0 && hasFrame(left)) {
            chosen = left;
            break;
          }
          if (right < safeFrameCount && hasFrame(right)) {
            chosen = right;
            break;
          }
        }
      }

      if (chosen < 0) return;
      if (lastDrawnIndexRef.current === -1 && Math.abs(chosen - desired) > 4) return;
      if (!force && chosen === lastDrawnIndexRef.current) return;

      const src: FrameSource | null = bitmaps.get(chosen) ?? fallbacks[chosen] ?? null;
      if (!src) return;

      const { sw, sh } = getSourceDims(src);
      if (sw !== coverRectRef.current.sw || sh !== coverRectRef.current.sh || coverRectRef.current.dw === 0) {
        computeCover(sw, sh);
      }
      const r = coverRectRef.current;
      if (r.dw > 0 && r.dh > 0) {
        ctx.drawImage(src, r.dx, r.dy, r.dw, r.dh);
        lastDrawnIndexRef.current = chosen;
      }
    },
    [computeCover, safeFrameCount, useVideoFallback]
  );

  // Decode a blob into an ImageBitmap asynchronously off the main thread
  const ensureBitmap = React.useCallback(
    (idx: number) => {
      if (!supportsBitmap || unmountedRef.current) return;
      if (idx < 0 || idx >= safeFrameCount) return;
      if (bitmapsRef.current.has(idx) || decodingRef.current.has(idx)) return;
      if (decodingRef.current.size >= MAX_CONCURRENT_DECODES) return;
      const blob = blobsRef.current[idx];
      if (!blob) return;

      decodingRef.current.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          decodingRef.current.delete(idx);
          if (unmountedRef.current) {
            bmp.close();
            return;
          }
          const map = bitmapsRef.current;
          map.set(idx, bmp);

          // Evict furthest non-pinned bitmaps to keep VRAM lean
          if (map.size > MAX_ROLLING_BITMAPS + Math.ceil(safeFrameCount / PINNED_STRIDE) + 2) {
            const cur = Math.round(
              clamp01(currentProgressRef.current / VIDEO_END_PROGRESS) * (safeFrameCount - 1)
            );
            let worstKey = -1;
            let worstDist = -1;
            for (const key of map.keys()) {
              if (isPinned(key)) continue;
              const d = Math.abs(key - cur);
              if (d > worstDist) {
                worstDist = d;
                worstKey = key;
              }
            }
            if (worstKey >= 0) {
              const old = map.get(worstKey);
              map.delete(worstKey);
              old?.close();
            }
          }

          const curDesired = Math.round(
            clamp01(currentProgressRef.current / VIDEO_END_PROGRESS) * (safeFrameCount - 1)
          );
          const nearEnoughToInit = Math.abs(idx - curDesired) <= 2;
          if (
            (lastDrawnIndexRef.current === -1 && nearEnoughToInit) ||
            (lastDrawnIndexRef.current !== -1 &&
              Math.abs(idx - curDesired) < Math.abs(lastDrawnIndexRef.current - curDesired))
          ) {
            drawFrameAtProgress(currentProgressRef.current, true);
          }
          if (
            !bitmapsRef.current.has(curDesired) &&
            !decodingRef.current.has(curDesired) &&
            blobsRef.current[curDesired]
          ) {
            ensureBitmapRef.current?.(curDesired);
          }
        })
        .catch(() => {
          decodingRef.current.delete(idx);
        });
    },
    [drawFrameAtProgress, isPinned, safeFrameCount, supportsBitmap]
  );

  React.useEffect(() => {
    ensureBitmapRef.current = ensureBitmap;
  }, [ensureBitmap]);

  // Prefetch bitmaps immediately ahead of scroll direction
  const prefetchAround = React.useCallback(
    (progress: number) => {
      if (!supportsBitmap) return;
      const desired = Math.round(
        clamp01(progress / VIDEO_END_PROGRESS) * (safeFrameCount - 1)
      );
      const dir = lastDirectionRef.current >= 0 ? 1 : -1;
      for (let d = 0; d <= 10; d++) {
        ensureBitmap(desired + d * dir);
      }
      for (let d = 1; d <= 4; d++) {
        ensureBitmap(desired - d * dir);
      }
    },
    [ensureBitmap, safeFrameCount, supportsBitmap]
  );

  // Apply scroll-linked visual transforms directly to DOM refs (ZERO React re-renders!)
  const applyVisualProgress = React.useCallback((p: number) => {
    const roadOpacity = 1 - smoothstep(0.11, 0.24, p);
    const roadY = -smoothstep(0.0, 0.24, p) * 26;
    const cabinOpacity =
      smoothstep(0.32, 0.43, p) * (1 - smoothstep(0.64, 0.76, p));
    const cabinY =
      (1 - smoothstep(0.32, 0.45, p)) * 18 - smoothstep(0.64, 0.76, p) * 18;
    const vistaOpacity = smoothstep(0.8, 0.94, p);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (scrimRef.current) {
      scrimRef.current.style.opacity = (0.76 + vistaOpacity * 0.14).toFixed(3);
    }
    if (navRef.current) {
      const frost = smoothstep(0.04, 0.28, p);
      navRef.current.style.backgroundColor = `rgba(10, 16, 22, ${(0.22 + frost * 0.26).toFixed(3)})`;
      navRef.current.style.borderBottomColor = `rgba(255, 255, 255, ${(0.08 + frost * 0.1).toFixed(3)})`;
    }
    if (roadRef.current) {
      roadRef.current.style.opacity = roadOpacity.toFixed(3);
      roadRef.current.style.transform = `translate3d(0, ${roadY.toFixed(1)}px, 0)`;
      roadRef.current.style.visibility = roadOpacity > 0.004 ? "visible" : "hidden";
      roadRef.current.style.pointerEvents = roadOpacity > 0.35 ? "auto" : "none";
    }
    if (cabinRef.current) {
      cabinRef.current.style.opacity = cabinOpacity.toFixed(3);
      cabinRef.current.style.transform = `translate3d(0, ${cabinY.toFixed(1)}px, 0)`;
      cabinRef.current.style.visibility = cabinOpacity > 0.004 ? "visible" : "hidden";
    }
    if (vistaRef.current) {
      const interactive = vistaOpacity > 0.35;
      vistaRef.current.style.opacity = vistaOpacity.toFixed(3);
      vistaRef.current.style.transform = `translate3d(0, ${((1 - vistaOpacity) * 26).toFixed(1)}px, 0) scale(${(
        0.95 + vistaOpacity * 0.05
      ).toFixed(4)})`;
      // Crucial GPU win: completely skip backdrop-filter blur during road & cabin chapters!
      vistaRef.current.style.visibility = vistaOpacity > 0.004 ? "visible" : "hidden";
      if (interactive !== glassInteractiveRef.current) {
        glassInteractiveRef.current = interactive;
        vistaRef.current.style.pointerEvents = interactive ? "auto" : "none";
      }
    }

    const nextChapter: "road" | "cabin" | "vista" =
      p < 0.28 ? "road" : p < 0.74 ? "cabin" : "vista";
    if (nextChapter !== activeChapterRef.current) {
      activeChapterRef.current = nextChapter;
      setActiveChapter(nextChapter);
    }
  }, []);

  const kickLoop = React.useCallback(() => {
    if (rafRef.current || previewMode || !isVisibleRef.current) return;
    lastTickRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickRef.current) / 1000));
      lastTickRef.current = now;

      const target = targetProgressRef.current;
      const cur = currentProgressRef.current;
      const delta = target - cur;
      if (Math.abs(delta) > 0.0002) {
        lastDirectionRef.current = delta >= 0 ? 1 : -1;
      }

      const factor = prefersReducedMotion ? 1 : 1 - Math.exp(-damping * dt);
      const next = cur + delta * factor;
      const settled = Math.abs(target - next) < 0.0004;
      const finalProgress = settled ? target : next;

      currentProgressRef.current = finalProgress;
      prefetchAround(finalProgress);
      drawFrameAtProgress(finalProgress);
      applyVisualProgress(finalProgress);

      if (settled || !isVisibleRef.current) {
        rafRef.current = 0;
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [
    applyVisualProgress,
    damping,
    drawFrameAtProgress,
    prefersReducedMotion,
    prefetchAround,
    previewMode,
  ]);

  // Progressive WebP Blob loader + off-main-thread ImageBitmap decoding
  React.useEffect(() => {
    if (previewMode || useVideoFallback) return;

    unmountedRef.current = false;
    let cancelled = false;
    const controller = new AbortController();
    const blobs: Array<Blob | null> = new Array(safeFrameCount).fill(null);
    const fallbacks: Array<HTMLImageElement | null> = new Array(safeFrameCount).fill(null);
    const bitmapMap = bitmapsRef.current;
    const decodingSet = decodingRef.current;

    for (const bmp of bitmapMap.values()) bmp.close();
    bitmapMap.clear();
    decodingSet.clear();
    blobsRef.current = blobs;
    imgFallbackRef.current = fallbacks;
    lastDrawnIndexRef.current = -1;

    let loadedCount = 0;
    const order: number[] = [];
    const seen = new Set<number>();
    const enqueue = (idx: number) => {
      if (idx < 0 || idx >= safeFrameCount || seen.has(idx)) return;
      seen.add(idx);
      order.push(idx);
    };

    enqueue(0);
    enqueue(safeFrameCount - 1);
    for (let i = 0; i < safeFrameCount; i += 8) enqueue(i);
    for (let i = 0; i < safeFrameCount; i += PINNED_STRIDE) enqueue(i);
    for (let i = 0; i < safeFrameCount; i += 2) enqueue(i);
    for (let i = 0; i < safeFrameCount; i++) enqueue(i);

    let cursor = 0;
    const concurrency = 6;

    const loadOne = async (idx: number) => {
      if (cancelled) return;
      const src =
        idx === 0 && posterUrl !== DEFAULT_POSTER_URL
          ? posterUrl
          : idx === safeFrameCount - 1 && endPosterUrl !== DEFAULT_END_URL
            ? endPosterUrl
            : frameUrl(idx);

      if (supportsBitmap) {
        try {
          const res = await fetch(src, { signal: controller.signal });
          if (!res.ok || cancelled) return;
          const blob = await res.blob();
          if (cancelled) return;
          blobs[idx] = blob;
          loadedCount += 1;
          if (loadedCount <= 4 || loadedCount % 10 === 0 || loadedCount === safeFrameCount) {
            setPreloadRatio(loadedCount / safeFrameCount);
          }
          const curDesired = Math.round(
            clamp01(currentProgressRef.current / VIDEO_END_PROGRESS) * (safeFrameCount - 1)
          );
          if (isPinned(idx) || Math.abs(idx - curDesired) <= 8) {
            ensureBitmap(idx);
          }
          return;
        } catch {
          // Fall through to HTMLImageElement fallback below
        }
      }

      await new Promise<void>((resolve) => {
        if (cancelled) return resolve();
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return resolve();
          fallbacks[idx] = img;
          loadedCount += 1;
          if (loadedCount <= 4 || loadedCount % 10 === 0 || loadedCount === safeFrameCount) {
            setPreloadRatio(loadedCount / safeFrameCount);
          }
          drawFrameAtProgress(currentProgressRef.current);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });
    };

    const worker = async () => {
      while (!cancelled && cursor < order.length) {
        const nextIdx = order[cursor++];
        await loadOne(nextIdx);
      }
    };

    for (let w = 0; w < concurrency; w++) {
      void worker();
    }

    return () => {
      cancelled = true;
      unmountedRef.current = true;
      controller.abort();
      for (const bmp of bitmapMap.values()) bmp.close();
      bitmapMap.clear();
      decodingSet.clear();
    };
  }, [
    drawFrameAtProgress,
    endPosterUrl,
    ensureBitmap,
    frameUrl,
    isPinned,
    posterUrl,
    previewMode,
    safeFrameCount,
    supportsBitmap,
    useVideoFallback,
  ]);

  // Size canvas cleanly to stage container with DPR capped at 2.
  React.useEffect(() => {
    if (previewMode) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(rect.width));
      const heightPx = Math.max(1, Math.round(rect.height));
      if (
        canvasSizeRef.current.w === width &&
        canvasSizeRef.current.h === heightPx &&
        canvasSizeRef.current.dpr === dpr
      ) {
        return;
      }
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(heightPx * dpr);
      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      canvasSizeRef.current = { w: width, h: heightPx, dpr };
      coverRectRef.current.dw = 0;
      drawFrameAtProgress(currentProgressRef.current, true);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [drawFrameAtProgress, previewMode]);

  // Track visibility to pause work offscreen.
  React.useEffect(() => {
    if (previewMode) return;
    const el = contained ? scrollContainerRef.current : runwayRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) {
          drawFrameAtProgress(currentProgressRef.current, true);
          applyVisualProgress(currentProgressRef.current);
          kickLoop();
        } else if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [applyVisualProgress, contained, drawFrameAtProgress, kickLoop, previewMode]);

  // Sync scroll progress from internal container or window (zero React setState on scroll!)
  React.useEffect(() => {
    if (previewMode) return;

    if (prefersReducedMotion) {
      targetProgressRef.current = 1;
      currentProgressRef.current = 1;
      applyVisualProgress(1);
      return;
    }

    const measure = () => {
      if (contained) {
        const scroller = scrollContainerRef.current;
        if (!scroller) return;
        const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
        targetProgressRef.current = clamp01(scroller.scrollTop / maxScroll);
      } else {
        const runway = runwayRef.current;
        if (!runway) return;
        const rect = runway.getBoundingClientRect();
        const maxScroll = Math.max(1, rect.height - window.innerHeight);
        targetProgressRef.current = clamp01(-rect.top / maxScroll);
      }
      kickLoop();
    };

    const target = contained ? scrollContainerRef.current : window;
    if (!target) return;

    measure();
    applyVisualProgress(currentProgressRef.current);
    target.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      target.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [applyVisualProgress, contained, kickLoop, prefersReducedMotion, previewMode]);

  const jumpToProgress = React.useCallback(
    (progress: number) => {
      const clamped = clamp01(progress);
      if (previewMode) return;
      if (contained) {
        const scroller = scrollContainerRef.current;
        if (!scroller) return;
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        scroller.scrollTo({
          top: clamped * maxScroll,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      } else {
        const runway = runwayRef.current;
        if (!runway) return;
        const top = runway.getBoundingClientRect().top + window.scrollY;
        const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: top + clamped * maxScroll,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [contained, prefersReducedMotion, previewMode]
  );

  const isCompactStage = contained && typeof height === "number" && height <= 640;

  // Lightweight overview / discovery card preview (loads ONLY 18 KB end vista!)
  if (previewMode) {
    return (
      <div
        className={cn(
          "relative w-full h-full min-h-[280px] overflow-hidden select-none bg-slate-900",
          className
        )}
        style={style}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={endPosterUrl}
          alt="Snow-capped mountain peaks rising above a sea of clouds"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/42 via-transparent to-slate-950/24"
        />
        {showNav && (
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/15 bg-slate-950/28 px-5 py-3 text-white">
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em]">
              <Mountain className="h-3.5 w-3.5" />
              {brand}
            </div>
            <div className="rounded-full bg-white px-3 py-1 text-[10px] font-medium text-slate-950">
              {ctaLabel}
            </div>
          </div>
        )}
        <div className="relative z-10 flex h-full w-full items-center pt-10 pb-2">
          {endContent ?? (
            <SpatialGlassCluster
              key={variant}
              variant={variant}
              glassTone={glassTone}
              blurIntensity={blurIntensity}
              refract={false}
              refractScale={0}
              draggableCards={false}
              locationLabel={locationLabel}
              onJump={() => undefined}
              compact
            />
          )}
        </div>
      </div>
    );
  }

  const stageContent = (
    <div
      ref={stageRef}
      className={cn(
        "relative w-full overflow-hidden bg-[#141a1d]",
        contained ? "h-full" : "h-[100svh]"
      )}
    >
      {/* Background Frame Sequence Canvas or Video */}
      {useVideoFallback ? (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterUrl}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <>
          {/* Instant static poster behind canvas before first bitmap draws */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={prefersReducedMotion ? endPosterUrl : posterUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <canvas
            ref={canvasRef}
            className="relative z-0 block h-full w-full"
            style={{ transform: "translateZ(0)" }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Atmospheric Vignette Scrim (no CSS transition so it tracks scroll 1:1) */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_top,rgba(8,12,16,0.62)_0%,rgba(8,12,16,0.16)_38%,rgba(8,12,16,0.08)_72%,rgba(8,12,16,0.34)_100%)]"
        style={{ opacity: prefersReducedMotion ? 0.9 : 0.76 }}
      />

      {/* Persistent Travel Website Navigation Bar */}
      {showNav && (
        <header
          ref={navRef}
          className="absolute inset-x-0 top-0 z-40 flex h-14 sm:h-16 items-center justify-between border-b px-5 sm:px-8 text-white backdrop-blur-md"
          style={{
            backgroundColor: "rgba(10, 16, 22, 0.22)",
            borderBottomColor: "rgba(255, 255, 255, 0.08)",
          }}
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => jumpToProgress(0)}
            className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase cursor-pointer"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full border border-white/25 bg-white/12">
              <Mountain className="h-3.5 w-3.5" />
            </span>
            <span>{brand}</span>
          </button>

          {/* Center Nav Links */}
          <nav aria-label="Primary travel navigation" className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide text-white/85">
            {NAV_LINKS.map((link) => {
              const isCurrent =
                (link.target === 0 && activeChapter === "road") ||
                (link.target === 0.46 && activeChapter === "cabin") ||
                (link.target === 1 && activeChapter === "vista");
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => jumpToProgress(link.target)}
                  className={cn(
                    "transition-colors cursor-pointer",
                    isCurrent ? "text-white" : "text-white/70 hover:text-white"
                  )}
                >
                  {link.label}
                </button>
              );
            })}
            <span className="flex items-center gap-1 text-white/60">
              <MapPin className="h-3 w-3" />
              {locationLabel}
            </span>
          </nav>

          {/* Right CTA */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => (onCtaClick ? onCtaClick() : jumpToProgress(1))}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-white/90 cursor-pointer whitespace-nowrap"
            >
              {ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>
      )}

      {/* Beat 1: Proper Travel Website Opening Hero */}
      {showCaptions && !prefersReducedMotion && (
        <div
          ref={roadRef}
          className="absolute inset-x-0 bottom-[68px] z-20 px-5 sm:px-8"
          style={{
            opacity: 1,
            transform: "translate3d(0, 0px, 0)",
            willChange: "transform, opacity",
          }}
        >
          <div className="flex flex-col gap-4 max-w-3xl">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/32 px-3 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-white/92 backdrop-blur-md">
                <MapPin className="h-3 w-3" />
                {eyebrow}
              </span>
              <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.03] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
                {headline}
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-white/86 max-w-md drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                {subheadline}
              </p>
            </div>

            {/* Compact Travel Booking Bar */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 w-fit max-w-full rounded-2xl sm:rounded-full border border-white/24 bg-slate-950/52 p-1.5 sm:pl-4 text-white backdrop-blur-md shadow-[0_18px_40px_rgba(0,0,0,0.34)]">
              <div className="flex items-center gap-2 px-2 py-1 text-xs">
                <MapPin className="h-3.5 w-3.5 text-white/70 shrink-0" />
                <div className="leading-tight">
                  <div className="text-[10px] uppercase tracking-wider text-white/55">Where</div>
                  <div className="font-medium whitespace-nowrap">{locationLabel}</div>
                </div>
              </div>
              <span className="hidden sm:block h-7 w-px bg-white/16" />
              <div className="flex items-center gap-2 px-2 py-1 text-xs">
                <Calendar className="h-3.5 w-3.5 text-white/70 shrink-0" />
                <div className="leading-tight">
                  <div className="text-[10px] uppercase tracking-wider text-white/55">Dates</div>
                  <div className="font-medium whitespace-nowrap tabular-nums">Dec 31 – Jan 3</div>
                </div>
              </div>
              <span className="hidden sm:block h-7 w-px bg-white/16" />
              <button
                type="button"
                onClick={() =>
                  setSelectedGuests((g) =>
                    g === "2 Guests" ? "4 Guests" : g === "4 Guests" ? "Solo Retreat" : "2 Guests"
                  )
                }
                className="flex items-center gap-2 px-2 py-1 text-left text-xs cursor-pointer hover:bg-white/10 rounded-full transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-white/70 shrink-0" />
                <div className="leading-tight">
                  <div className="text-[10px] uppercase tracking-wider text-white/55">Guests</div>
                  <div className="font-medium whitespace-nowrap">{selectedGuests}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => jumpToProgress(1)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 absolute right-8 bottom-2 text-[11px] font-medium tracking-wide text-white/78">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            Scroll to step inside
          </div>
        </div>
      )}

      {/* Beat 2: Cabin Interior Editorial Caption */}
      {showCaptions && !prefersReducedMotion && (
        <div
          ref={cabinRef}
          className="pointer-events-none absolute bottom-[68px] left-5 sm:left-8 z-20 max-w-xs sm:max-w-sm"
          style={{
            opacity: 0,
            visibility: "hidden",
            transform: "translate3d(0, 18px, 0)",
            willChange: "transform, opacity",
          }}
        >
          <div className="rounded-2xl border border-white/20 bg-slate-950/48 px-4 py-3.5 text-white backdrop-blur-md shadow-[0_14px_34px_rgba(0,0,0,0.3)]">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/68">
              02 · The Cedar Cabin
            </div>
            <p className="mt-1 text-base sm:text-lg font-semibold tracking-tight">
              {cabinCaption}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1">
                <Wifi className="h-3 w-3" />
                Fiber Wi-Fi
              </span>
              <span className="inline-flex items-center gap-1">
                <Mountain className="h-3 w-3" />
                East Window
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Beat 3: Window Vista Left-Aligned Travel Hero Finale (hidden during chapters 01/02 for 0 GPU blur cost!) */}
      <div
        ref={vistaRef}
        className="absolute inset-0 z-30 flex items-center pb-12 pt-14"
        style={{
          opacity: prefersReducedMotion ? 1 : 0,
          visibility: prefersReducedMotion ? "visible" : "hidden",
          pointerEvents: prefersReducedMotion ? "auto" : "none",
          transform: prefersReducedMotion
            ? "translate3d(0, 0px, 0) scale(1)"
            : "translate3d(0, 26px, 0) scale(0.95)",
          willChange: "transform, opacity",
        }}
      >
        {endContent ?? (
          <SpatialGlassCluster
            key={variant}
            variant={variant}
            glassTone={glassTone}
            blurIntensity={blurIntensity}
            refract={refract}
            refractScale={refractScale}
            draggableCards={draggableCards}
            locationLabel={locationLabel}
            onJump={jumpToProgress}
            onCtaClick={onCtaClick}
            compact={isCompactStage}
          />
        )}
      </div>

      {/* Top 2px Scroll Progress Hairline */}
      {showProgress && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-50 h-[2px] bg-white/12"
        >
          <div
            ref={progressBarRef}
            className="h-full bg-white/90 origin-left"
            style={{
              transform: `scaleX(${prefersReducedMotion ? 1 : 0})`,
              willChange: "transform",
            }}
          />
        </div>
      )}

      {/* Subtle Preload Status */}
      <AnimatePresence>
        {!useVideoFallback && !prefersReducedMotion && preloadRatio < 0.35 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute right-5 top-[72px] z-40 rounded-full border border-white/18 bg-black/40 px-2.5 py-1 text-[10px] font-medium tabular-nums text-white/82 backdrop-blur-md"
          >
            Buffering {Math.round(preloadRatio * 100)}%
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Chapter Jump Pills */}
      {showProgress && (
        <div className="absolute bottom-3.5 left-1/2 z-40 -translate-x-1/2 flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/42 p-1 backdrop-blur-md">
          {CHAPTERS.map((chapter) => {
            const isActive = activeChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToProgress(chapter.target)}
                className={cn(
                  "rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap",
                  isActive
                    ? "bg-white text-slate-950"
                    : "text-white/78 hover:text-white hover:bg-white/12"
                )}
                aria-current={isActive ? "step" : undefined}
              >
                {chapter.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (contained) {
    const resolvedHeight =
      typeof height === "number" ? `${height}px` : height || "600px";
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl focus-within:ring-2 focus-within:ring-white/40",
          className
        )}
        style={{ height: resolvedHeight, ...style }}
      >
        <div
          ref={scrollContainerRef}
          tabIndex={0}
          aria-label="Spatial scroll hero showcase"
          className="h-full w-full overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div
            ref={runwayRef}
            className="relative w-full"
            style={{
              height: prefersReducedMotion ? "100%" : `${Math.max(240, runwayVh)}%`,
            }}
          >
            <div className="sticky top-0 h-full w-full" style={{ height: resolvedHeight }}>
              {stageContent}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      ref={runwayRef}
      aria-label="Spatial scroll hero showcase"
      className={cn("relative w-full", className)}
      style={{
        height: prefersReducedMotion ? "100svh" : `${Math.max(240, runwayVh)}vh`,
        ...style,
      }}
    >
      <div className="sticky top-0 h-[100svh] w-full">{stageContent}</div>
    </section>
  );
}

export default SpatialScrollHero;
