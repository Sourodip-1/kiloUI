"use client";

import * as React from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";

export type SandSurfaceTheme = "dark" | "light";

export interface SandPublishActionProps {
  /** Surface theme: warm obsidian ("dark") or warm archival paper ("light"). */
  theme?: SandSurfaceTheme;
  /** Fractal noise grain overlay opacity (0 to 0.45). */
  grainOpacity?: number;
  /** Release label shown in the ready state. */
  releaseLabel?: string;
  /** Optional callback fired when deployment reaches the live state. */
  onPublished?: () => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

type DeployPhase = "ready" | "deploying" | "live";

interface SandGrain {
  x: number;
  y: number;
  sx: number;
  sy: number;
  arcX: number;
  arcY: number;
  delay: number;
  duration: number;
}

const DEPLOY_STEPS = [
  "Bundling production modules…",
  "Distributing to 38 edge regions…",
  "Verifying TLS & health checks…",
];

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function sampleStroke(
  pts: Array<{ x: number; y: number }>,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  step = 0.045
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(3, Math.round(len / step));
  const wSteps = Math.max(1, Math.round(thickness / step));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = x1 + dx * t;
    const by = y1 + dy * t;
    for (let j = 0; j <= wSteps; j++) {
      const w = (j / wSteps - 0.5) * thickness;
      pts.push({ x: bx + nx * w, y: by + ny * w });
    }
  }
}

function buildLaunchChevron(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  sampleStroke(pts, 0, -0.56, -0.46, -0.06, 0.12, 0.044);
  sampleStroke(pts, 0, -0.56, 0.46, -0.06, 0.12, 0.044);
  sampleStroke(pts, 0, -0.08, -0.46, 0.42, 0.12, 0.044);
  sampleStroke(pts, 0, -0.08, 0.46, 0.42, 0.12, 0.044);
  return pts;
}

function buildCheckmark(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  sampleStroke(pts, -0.5, 0.04, -0.12, 0.44, 0.14, 0.042);
  sampleStroke(pts, -0.12, 0.44, 0.58, -0.42, 0.14, 0.042);
  return pts;
}

function getCardSurfaceStyle(isDark: boolean, highlightColor?: string): React.CSSProperties {
  return {
    background: isDark
      ? "radial-gradient(130% 115% at 15% 8%, #1c1b1f 0%, #101012 62%, #09090b 100%)"
      : "radial-gradient(130% 115% at 15% 8%, #faf8f4 0%, #f1ede5 65%, #e8e2d7 100%)",
    border: highlightColor
      ? `1px solid ${highlightColor}`
      : isDark
      ? "1px solid rgba(255,255,255,0.085)"
      : "1px solid rgba(24,24,27,0.11)",
    boxShadow: isDark
      ? "0 14px 38px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.05)"
      : "0 10px 26px rgba(24,24,27,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
  };
}

function GrainLayer({ opacity, theme }: { opacity: number; theme: SandSurfaceTheme }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      style={{
        opacity,
        mixBlendMode: theme === "dark" ? "overlay" : "multiply",
      }}
    >
      <filter id={`sand-publish-grain-${id}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#sand-publish-grain-${id})`} />
    </svg>
  );
}

/**
 * SandPublishAction — Multi-stage async deploy trigger with sand-morphing emblem.
 * Transitions smoothly from launch chevron -> orbital sand vortex -> verified check.
 */
export function SandPublishAction({
  theme = "dark",
  grainOpacity = 0.2,
  releaseLabel = "Release v2.4.0",
  onPublished,
  className = "",
}: SandPublishActionProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = React.useState<DeployPhase>("ready");
  const [stepIdx, setStepIdx] = React.useState(0);

  const phaseRef = React.useRef<DeployPhase>(phase);
  const onPublishedRef = React.useRef(onPublished);

  React.useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  React.useEffect(() => {
    onPublishedRef.current = onPublished;
  }, [onPublished]);

  const isDark = theme === "dark";

  React.useEffect(() => {
    if (phase !== "deploying") return;
    setStepIdx(0);
    const t1 = window.setTimeout(() => setStepIdx(1), 850);
    const t2 = window.setTimeout(() => setStepIdx(2), 1700);
    const t3 = window.setTimeout(() => {
      setPhase("live");
      onPublishedRef.current?.();
    }, 2600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const chevronPts = buildLaunchChevron();
    const checkPts = buildCheckmark();
    const total = Math.max(chevronPts.length, checkPts.length, 320);

    const size = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const scale = 38;

    const grains: SandGrain[] = Array.from({ length: total }, (_, i) => {
      const pt = chevronPts[i % chevronPts.length];
      return {
        x: cx + pt.x * scale,
        y: cy + pt.y * scale,
        sx: cx + pt.x * scale,
        sy: cy + pt.y * scale,
        arcX: 0,
        arcY: 0,
        delay: 0,
        duration: 0.78,
      };
    });

    let prevPhase: DeployPhase = phaseRef.current;
    let transitionStart = -10;
    let rafId = 0;
    let isVisible = true;
    const mountTime = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - mountTime) * 0.001;
      const curPhase = phaseRef.current;

      if (curPhase !== prevPhase) {
        prevPhase = curPhase;
        transitionStart = t;
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          g.sx = g.x;
          g.sy = g.y;
          g.delay = (i / grains.length) * 0.22;
          g.duration = 0.68 + (i % 7) * 0.035;
          const ang = (i * 2.1) % (Math.PI * 2);
          g.arcX = Math.cos(ang) * 10;
          g.arcY = Math.sin(ang) * 10;
        }
      }

      ctx.clearRect(0, 0, size, size);

      const primary = isDark ? "#f5f5f4" : "#1c1917";
      const doneColor = isDark ? "#6ee7b7" : "#059669";

      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        let tx = cx;
        let ty = cy;
        let alpha = 0.92;
        let fill = primary;

        if (curPhase === "ready") {
          const cp = chevronPts[i % chevronPts.length];
          const lift = Math.sin(t * 2.0) * 2.2;
          tx = cx + cp.x * scale;
          ty = cy + cp.y * scale + lift;
        } else if (curPhase === "deploying") {
          const orbit = i % 2 === 0 ? 0.68 : 0.44;
          const dir = i % 2 === 0 ? 1 : -1.35;
          const baseAng = (i / grains.length) * Math.PI * 2;
          const ang = baseAng + t * 2.4 * dir;
          tx = cx + Math.cos(ang) * orbit * scale;
          ty = cy + Math.sin(ang) * orbit * scale;
          alpha = i % 2 === 0 ? 0.92 : 0.48;
        } else {
          const ck = checkPts[i % checkPts.length];
          tx = cx + ck.x * scale;
          ty = cy + ck.y * scale;
          fill = doneColor;
          alpha = 0.96;
        }

        const elapsed = t - transitionStart - g.delay;
        if (elapsed <= 0) {
          g.x = g.sx;
          g.y = g.sy;
        } else if (elapsed < g.duration) {
          const u = easeInOutCubic(elapsed / g.duration);
          const inv = 1 - u;
          const mx = (g.sx + tx) * 0.5 + g.arcX;
          const my = (g.sy + ty) * 0.5 + g.arcY;
          g.x = inv * inv * g.sx + 2 * inv * u * mx + u * u * tx;
          g.y = inv * inv * g.sy + 2 * inv * u * my + u * u * ty;
        } else {
          g.x = tx;
          g.y = ty;
        }

        ctx.beginPath();
        ctx.arc(g.x, g.y, 1.18, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    drawFrame(mountTime);
    rafId = requestAnimationFrame(animate);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <div
      ref={rootRef}
      className={`relative w-full rounded-[22px] overflow-hidden p-6 sm:p-7 transition-all duration-300 ${
        isDark ? "text-zinc-100" : "text-zinc-900"
      } ${className}`}
      style={getCardSurfaceStyle(
        isDark,
        phase === "live"
          ? isDark
            ? "rgba(110, 231, 183, 0.32)"
            : "rgba(5, 150, 105, 0.35)"
          : undefined
      )}
    >
      <GrainLayer opacity={grainOpacity} theme={theme} />

      <div className="relative z-30 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <canvas
            ref={canvasRef}
            className="shrink-0 w-[112px] h-[112px] -my-3 -ml-2 block"
          />

          <div>
            <span
              className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                phase === "live"
                  ? isDark
                    ? "text-emerald-300"
                    : "text-emerald-700"
                  : isDark
                  ? "text-zinc-400"
                  : "text-zinc-500"
              }`}
            >
              {phase === "ready"
                ? releaseLabel
                : phase === "deploying"
                ? `Step ${stepIdx + 1} of 3`
                : "Production Live"}
            </span>

            <h3 className="text-base sm:text-lg font-semibold tracking-tight mt-0.5">
              {phase === "ready"
                ? "Ready to publish to edge"
                : phase === "deploying"
                ? DEPLOY_STEPS[stepIdx]
                : "Deployment verified globally"}
            </h3>

            <p className={`text-xs mt-1 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
              {phase === "ready"
                ? "Zero-downtime atomic swap across all active regions."
                : phase === "deploying"
                ? "Keep this window open while sand nodes synchronize."
                : "Commit 8f4c1a9 is now serving 100% of production traffic."}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {phase === "ready" && (
            <button
              type="button"
              onClick={() => setPhase("deploying")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isDark
                  ? "bg-zinc-100 text-zinc-950 hover:bg-white"
                  : "bg-zinc-900 text-stone-100 hover:bg-zinc-800"
              }`}
            >
              <span>Publish Release</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}

          {phase === "deploying" && (
            <span
              className={`px-4 py-2 rounded-xl text-xs font-mono border ${
                isDark
                  ? "bg-white/[0.03] border-white/10 text-zinc-300"
                  : "bg-black/[0.03] border-black/10 text-zinc-700"
              }`}
            >
              Deploying…
            </span>
          )}

          {phase === "live" && (
            <button
              type="button"
              onClick={() => setPhase("ready")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.04] border-white/10 text-zinc-200 hover:border-white/25"
                  : "bg-black/[0.04] border-black/10 text-zinc-800 hover:border-black/25"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
