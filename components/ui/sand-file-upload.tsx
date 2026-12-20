"use client";

import * as React from "react";
import { FileText, X } from "lucide-react";

export type SandSurfaceTheme = "dark" | "light";

export interface UploadedFileMeta {
  name: string;
  size: string;
}

export interface SandFileUploadProps {
  /** Surface theme: warm obsidian ("dark") or warm archival paper ("light"). */
  theme?: SandSurfaceTheme;
  /** Fractal noise grain overlay opacity (0 to 0.45). */
  grainOpacity?: number;
  /** Optional callback fired when an upload finishes. */
  onUploadComplete?: (file: UploadedFileMeta) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

type UploadState = "idle" | "uploading" | "done";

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

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function sampleStroke(
  pts: Array<{ x: number; y: number; group?: string }>,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  step = 0.045,
  group?: string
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
      pts.push({ x: bx + nx * w, y: by + ny * w, group });
    }
  }
}

function buildUploadArrow(): Array<{ x: number; y: number; group?: string }> {
  const pts: Array<{ x: number; y: number; group?: string }> = [];
  sampleStroke(pts, 0, -0.56, 0, 0.3, 0.12, 0.044, "arrow");
  sampleStroke(pts, 0, -0.6, -0.4, -0.16, 0.12, 0.044, "arrow");
  sampleStroke(pts, 0, -0.6, 0.4, -0.16, 0.12, 0.044, "arrow");
  sampleStroke(pts, -0.64, 0.58, 0.64, 0.58, 0.1, 0.046, "tray");
  sampleStroke(pts, -0.64, 0.36, -0.64, 0.58, 0.1, 0.046, "tray");
  sampleStroke(pts, 0.64, 0.36, 0.64, 0.58, 0.1, 0.046, "tray");
  return pts;
}

function buildCheckmark(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  sampleStroke(pts, -0.5, 0.04, -0.12, 0.44, 0.14, 0.042);
  sampleStroke(pts, -0.12, 0.44, 0.58, -0.42, 0.14, 0.042);
  return pts;
}

function buildProgressRing(count: number): Array<{ x: number; y: number; frac: number }> {
  const pts: Array<{ x: number; y: number; frac: number }> = [];
  for (let i = 0; i < count; i++) {
    const frac = i / count;
    const angle = -Math.PI / 2 + frac * Math.PI * 2;
    const band = ((i % 3) - 1) * 0.042;
    const r = 0.68 + band;
    pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, frac });
  }
  return pts;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
      <filter id={`sand-upload-grain-${id}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#sand-upload-grain-${id})`} />
    </svg>
  );
}

/**
 * SandFileUpload — Seamless sand-particle asset dropzone.
 * Dense monochrome grains morph from a floating upload arrow into a continuous
 * progress ring and finally settle into an emerald checkmark.
 */
export function SandFileUpload({
  theme = "dark",
  grainOpacity = 0.2,
  onUploadComplete,
  className = "",
}: SandFileUploadProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = React.useState<UploadState>("idle");
  const [isDragging, setIsDragging] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [fileMeta, setFileMeta] = React.useState<UploadedFileMeta | null>(null);

  const statusRef = React.useRef<UploadState>(status);
  const progressRef = React.useRef<number>(progress);
  const draggingRef = React.useRef<boolean>(isDragging);
  const onCompleteRef = React.useRef(onUploadComplete);

  React.useEffect(() => {
    statusRef.current = status;
  }, [status]);

  React.useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  React.useEffect(() => {
    draggingRef.current = isDragging;
  }, [isDragging]);

  React.useEffect(() => {
    onCompleteRef.current = onUploadComplete;
  }, [onUploadComplete]);

  const isDark = theme === "dark";

  const startUpload = (meta: UploadedFileMeta) => {
    setFileMeta(meta);
    setStatus("uploading");
    setProgress(0);
  };

  React.useEffect(() => {
    if (status !== "uploading") return;
    let rafId = 0;
    const start = performance.now();
    const duration = 2000;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setStatus("done");
        if (fileMeta) onCompleteRef.current?.(fileMeta);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [status, fileMeta]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const arrowPts = buildUploadArrow();
    const checkPts = buildCheckmark();
    const total = Math.max(arrowPts.length, checkPts.length, 380);
    const ringPts = buildProgressRing(total);

    const size = 128;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const scale = 42;

    const grains: SandGrain[] = Array.from({ length: total }, (_, i) => {
      const pt = arrowPts[i % arrowPts.length];
      return {
        x: cx + pt.x * scale,
        y: cy + pt.y * scale,
        sx: cx + pt.x * scale,
        sy: cy + pt.y * scale,
        arcX: 0,
        arcY: 0,
        delay: 0,
        duration: 0.85,
      };
    });

    let prevState: UploadState = statusRef.current;
    let transitionStart = -10;
    let rafId = 0;
    let isVisible = true;
    const mountTime = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - mountTime) * 0.001;
      const curState = statusRef.current;

      if (curState !== prevState) {
        prevState = curState;
        transitionStart = t;
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          g.sx = g.x;
          g.sy = g.y;
          g.delay = (i / grains.length) * 0.28;
          g.duration = 0.72 + (i % 9) * 0.035;
          const ang = (i * 2.39996) % (Math.PI * 2);
          g.arcX = Math.cos(ang) * 11;
          g.arcY = Math.sin(ang) * 11;
        }
      }

      ctx.clearRect(0, 0, size, size);

      const primaryColor = isDark ? "#f5f5f4" : "#1c1917";
      const dragColor = isDark ? "#fde68a" : "#b45309";
      const doneColor = isDark ? "#6ee7b7" : "#059669";

      const floatY =
        curState === "idle"
          ? Math.sin(t * 1.9) * (draggingRef.current ? 4.5 : 2.4)
          : 0;

      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        let tx = cx;
        let ty = cy;
        let alpha = 0.9;
        let radius = 1.18;
        let fill = primaryColor;

        if (curState === "idle") {
          const pt = arrowPts[i % arrowPts.length];
          tx = cx + pt.x * scale;
          ty = cy + pt.y * scale + (pt.group === "arrow" ? floatY : 0);
          alpha = pt.group === "tray" ? 0.55 : 0.92;
          if (draggingRef.current) {
            fill = dragColor;
            alpha = pt.group === "tray" ? 0.72 : 0.98;
          }
        } else if (curState === "uploading") {
          const rp = ringPts[i];
          tx = cx + rp.x * scale;
          ty = cy + rp.y * scale;
          const lit = rp.frac <= progressRef.current;
          alpha = lit ? 0.96 : 0.16;
          radius = lit ? 1.28 : 0.95;
          fill = primaryColor;
        } else {
          const cp = checkPts[i % checkPts.length];
          tx = cx + cp.x * scale;
          ty = cy + cp.y * scale;
          alpha = 0.96;
          radius = 1.24;
          fill = doneColor;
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
        ctx.arc(g.x, g.y, radius, 0, Math.PI * 2);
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

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    startUpload({ name: f.name, size: formatBytes(f.size) });
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStatus("idle");
    setProgress(0);
    setFileMeta(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const borderHighlight = isDragging
    ? isDark
      ? "rgba(253, 230, 138, 0.55)"
      : "rgba(180, 83, 9, 0.5)"
    : status === "done"
    ? isDark
      ? "rgba(110, 231, 183, 0.32)"
      : "rgba(5, 150, 105, 0.35)"
    : undefined;

  return (
    <div
      ref={rootRef}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => {
        if (status === "idle") inputRef.current?.click();
      }}
      className={`relative w-full rounded-[22px] overflow-hidden p-6 sm:p-7 transition-all duration-300 ${
        isDark ? "text-zinc-100" : "text-zinc-900"
      } ${status === "idle" ? "cursor-pointer" : "cursor-default"} ${className}`}
      style={getCardSurfaceStyle(isDark, borderHighlight)}
    >
      <GrainLayer opacity={grainOpacity} theme={theme} />
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full transition-opacity duration-500"
        style={{
          opacity: status === "done" ? 0.2 : isDragging ? 0.22 : 0.08,
          background:
            status === "done"
              ? "radial-gradient(circle, rgba(110,231,183,0.45) 0%, transparent 70%)"
              : isDragging
              ? "radial-gradient(circle, rgba(253,230,138,0.45) 0%, transparent 70%)"
              : isDark
              ? "radial-gradient(circle, rgba(255,255,255,0.28) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(28,25,23,0.14) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-30 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative shrink-0 w-[128px] h-[128px] flex items-center justify-center">
          <canvas ref={canvasRef} className="w-[128px] h-[128px] block" />
          {status === "uploading" && (
            <span
              className={`pointer-events-none absolute font-mono text-xs font-medium tabular-nums ${
                isDark ? "text-zinc-200" : "text-zinc-800"
              }`}
            >
              {Math.round(progress * 100)}%
            </span>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0">
          <span
            className={`inline-block text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5 ${
              status === "done"
                ? isDark
                  ? "text-emerald-300"
                  : "text-emerald-700"
                : isDragging
                ? isDark
                  ? "text-amber-200"
                  : "text-amber-700"
                : isDark
                ? "text-zinc-400"
                : "text-zinc-500"
            }`}
          >
            {status === "idle"
              ? isDragging
                ? "Release to Upload"
                : "Asset Dropzone"
              : status === "uploading"
              ? "Streaming Asset"
              : "Upload Complete"}
          </span>

          <h3 className="text-lg font-semibold tracking-tight mb-1">
            {status === "idle"
              ? "Drop any file or click to browse"
              : status === "uploading"
              ? fileMeta?.name
              : "Verified and ready"}
          </h3>

          <p
            className={`text-xs leading-relaxed mb-4 ${
              isDark ? "text-zinc-400" : "text-zinc-600"
            }`}
          >
            {status === "idle"
              ? "Supports SVG, JSON, PNG, or PDF up to 25 MB."
              : status === "uploading"
              ? "Encrypting chunks and validating SHA-256 integrity…"
              : "Asset stored in edge bucket and available immediately."}
          </p>

          {status === "idle" && (
            <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isDark
                    ? "bg-zinc-100 text-zinc-950 hover:bg-white"
                    : "bg-zinc-900 text-stone-100 hover:bg-zinc-800"
                }`}
              >
                Choose File
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startUpload({
                    name: "design-tokens-v4.json",
                    size: "148.2 KB",
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  isDark
                    ? "bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25"
                    : "bg-black/[0.03] border-black/10 text-zinc-700 hover:border-black/25"
                }`}
              >
                Simulate Upload
              </button>
            </div>
          )}

          {status !== "idle" && fileMeta && (
            <div
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border max-w-full ${
                isDark
                  ? "bg-white/[0.03] border-white/10 text-zinc-200"
                  : "bg-black/[0.03] border-black/10 text-zinc-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
              <span className="text-xs font-mono truncate">{fileMeta.name}</span>
              <span className="text-[11px] opacity-55 shrink-0">
                {fileMeta.size}
              </span>
              {status === "done" && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Remove uploaded file"
                  className="ml-1 p-0.5 rounded-md opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
