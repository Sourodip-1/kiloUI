"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DotMatrixLoaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  /** Final label shown in the center dot-matrix when loading reaches 100% */
  mark?: string;
  /** Dot color (hex) */
  color?: string;
  /** Total count-up duration in seconds */
  duration?: number;
  /** Diameter of the loader canvas in pixels */
  size?: number;
  /** Loop the loading animation after pausing on the final mark */
  loop?: boolean;
  /** Optional controlled progress (0 to 100); if provided, overrides auto count-up */
  progress?: number;
  /** Background color of the loader container */
  backgroundColor?: string;
  /** Callback fired when progress reaches 100% */
  onComplete?: () => void;
}

function parseHexRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "").trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [243, 239, 230];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function DotMatrixLoader({
  mark = "Ready",
  color = "#F3EFE6",
  duration = 4.6,
  size = 320,
  loop = true,
  progress,
  backgroundColor = "#0a0a0c",
  onComplete,
  className,
  style,
  ...props
}: DotMatrixLoaderProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const onCompleteRef = React.useRef(onComplete);

  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const [r, g, b] = parseHexRgb(color);

    // Dot-matrix sampling grid inside the center circle
    const gridCols = 34;
    const gridRows = 22;
    const sampleW = 170;
    const sampleH = 110;
    const offscreen = document.createElement("canvas");
    offscreen.width = sampleW;
    offscreen.height = sampleH;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });

    const matrixCache = new Map<string, Float32Array>();

    const getPattern = (label: string): Float32Array => {
      const cached = matrixCache.get(label);
      if (cached) return cached;

      const weights = new Float32Array(gridCols * gridRows);
      if (!octx) return weights;

      octx.clearRect(0, 0, sampleW, sampleH);
      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";

      const isNumeric = /^\d+$/.test(label);
      const fontSize = isNumeric
        ? 82
        : label.length <= 4
        ? 54
        : label.length <= 6
        ? 42
        : 32;
      octx.font = `700 ${fontSize}px "JetBrains Mono", "Inter", ui-sans-serif, system-ui, sans-serif`;
      octx.fillText(label, sampleW / 2, sampleH / 2 + 2, sampleW - 12);

      const img = octx.getImageData(0, 0, sampleW, sampleH).data;
      const cellW = sampleW / gridCols;
      const cellH = sampleH / gridRows;

      for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
          const sx = Math.min(sampleW - 1, Math.floor((col + 0.5) * cellW));
          const sy = Math.min(sampleH - 1, Math.floor((row + 0.5) * cellH));
          const alpha = img[(sy * sampleW + sx) * 4 + 3] / 255;
          weights[row * gridCols + col] = alpha > 0.2 ? Math.min(1, alpha * 1.15) : 0;
        }
      }

      matrixCache.set(label, weights);
      return weights;
    };

    // Smoothly interpolated dot weights for morphing between digits/mark
    const currentWeights = new Float32Array(gridCols * gridRows);
    let lastLabel = "";
    let startTime = performance.now();
    let completedFired = false;
    let visible = true;
    let rafId = 0;
    let prevNow = performance.now();

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;

      if (!visible) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const durMs = Math.max(800, duration * 1000);
      const holdMs = 1500;
      const cycleMs = durMs + holdMs;

      let pct = 0;
      let isDone = false;

      if (typeof progress === "number") {
        pct = Math.max(0, Math.min(100, progress));
        isDone = pct >= 100;
      } else if (reducedMotion) {
        pct = 100;
        isDone = true;
      } else {
        const elapsed = now - startTime;
        const cycleElapsed = loop ? elapsed % cycleMs : Math.min(elapsed, durMs);
        if (loop && elapsed % cycleMs < dt * 1000 * 1.5) {
          completedFired = false;
        }
        const rawT = Math.min(1, cycleElapsed / durMs);
        pct = easeInOutCubic(rawT) * 100;
        isDone = rawT >= 0.999;
      }

      if (isDone && !completedFired) {
        completedFired = true;
        onCompleteRef.current?.();
      }

      const displayValue = Math.min(99, Math.floor(pct));
      const label = isDone && mark ? mark : String(displayValue).padStart(2, "0");

      if (label !== lastLabel) {
        lastLabel = label;
      }
      const targetWeights = getPattern(label);
      const morphSpeed = reducedMotion ? 1 : 1 - Math.exp(-18 * dt);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const ringRadius = size * 0.39;
      const ringDotCount = 84;
      const activeFloat = (pct / 100) * ringDotCount;
      const headIdx = Math.min(ringDotCount - 1, Math.floor(activeFloat));

      // 1. Outer dot ring
      for (let i = 0; i < ringDotCount; i++) {
        const angle = -Math.PI / 2 + (i / ringDotCount) * Math.PI * 2;
        const x = cx + Math.cos(angle) * ringRadius;
        const y = cy + Math.sin(angle) * ringRadius;

        const isLit = i <= activeFloat;
        const isHead = i === headIdx && pct > 0.5 && pct < 99.8;

        if (isHead) {
          // Soft radial glow around leading orb
          const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 0.045);
          glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.55)`);
          glow.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.16)`);
          glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, size * 0.045, 0, Math.PI * 2);
          ctx.fill();
        }

        const dotRadius = isHead ? size * 0.0082 : isLit ? size * 0.0048 : size * 0.0038;
        const alpha = isHead ? 1 : isLit ? 0.92 : 0.16;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Center dot-matrix morphing digits / mark
      const matrixW = size * 0.44;
      const matrixH = size * 0.28;
      const startX = cx - matrixW / 2;
      const startY = cy - matrixH / 2;
      const stepX = matrixW / gridCols;
      const stepY = matrixH / gridRows;
      const maxDotR = Math.min(stepX, stepY) * 0.41;

      for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
          const idx = row * gridCols + col;
          const tw = targetWeights[idx];
          currentWeights[idx] += (tw - currentWeights[idx]) * morphSpeed;
          const w = currentWeights[idx];
          if (w < 0.04) continue;

          const x = startX + (col + 0.5) * stepX;
          const y = startY + (row + 0.5) * stepY;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(0.25 + 0.75 * w).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, maxDotR * (0.35 + 0.65 * w), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [mark, color, duration, size, loop, progress]);

  return (
    <div
      role="progressbar"
      aria-label="Loading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={typeof progress === "number" ? Math.round(progress) : undefined}
      className={cn(
        "relative flex items-center justify-center overflow-hidden select-none",
        className
      )}
      style={{
        backgroundColor,
        minHeight: `${size}px`,
        ...style,
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${size}px`, height: `${size}px` }}
        className="block"
      />
    </div>
  );
}

export default DotMatrixLoader;
