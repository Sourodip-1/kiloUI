"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type LatticeStatus = "loading" | "done" | "error" | "idle";
export type LatticePattern = "diagonal" | "spiral" | "ripple" | "scanline" | "random";
export type LatticeVariant = "pill" | "inline" | "card";

export interface LatticeLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current execution state of the agent or task. */
  status?: LatticeStatus;
  /** Primary status label displayed next to the lattice. */
  label?: string;
  /** Optional secondary description (visible in card variant). */
  sublabel?: string;
  /** Grid dimension (N x N). */
  size?: 3 | 4 | 5;
  /** Wave propagation pattern across the lattice cells. */
  pattern?: LatticePattern;
  /** Shape of individual lattice cells. */
  shape?: "square" | "round";
  /** Cell size in pixels. */
  cellSize?: number;
  /** Gap between cells in pixels. */
  gap?: number;
  /** Milliseconds between wave steps. */
  stepMs?: number;
  /** Active cell color during loading. */
  inkColor?: string;
  /** Accent color when status is "done". */
  doneColor?: string;
  /** Accent color when status is "error". */
  errorColor?: string;
  /** Enable subtle glow on active cells. */
  glow?: boolean;
  /** Display live elapsed stopwatch timer. */
  showTimer?: boolean;
  /** Visual container style. */
  variant?: LatticeVariant;
}

function getSpiralOrder(size: number): number[] {
  const order = new Array<number>(size * size).fill(0);
  let top = 0;
  let bottom = size - 1;
  let left = 0;
  let right = size - 1;
  let idx = 0;

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) order[top * size + c] = idx++;
    top++;
    for (let r = top; r <= bottom; r++) order[r * size + right] = idx++;
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) order[bottom * size + c] = idx++;
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) order[r * size + left] = idx++;
      left++;
    }
  }
  return order;
}

function getWaveRanks(size: number, pattern: LatticePattern): { ranks: number[]; maxRank: number } {
  const total = size * size;
  const ranks = new Array<number>(total).fill(0);
  const center = (size - 1) / 2;

  if (pattern === "spiral") {
    const spiral = getSpiralOrder(size);
    return { ranks: spiral, maxRank: total - 1 };
  }

  let maxRank = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = r * size + c;
      let val = 0;
      if (pattern === "diagonal") {
        val = r + c;
      } else if (pattern === "ripple") {
        val = Math.round(Math.hypot(r - center, c - center) * 2);
      } else if (pattern === "scanline") {
        val = idx;
      } else {
        const hash = Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233) * 43758.5453;
        val = Math.floor((hash - Math.floor(hash)) * total);
      }
      ranks[idx] = val;
      if (val > maxRank) maxRank = val;
    }
  }
  return { ranks, maxRank: Math.max(1, maxRank) };
}

export function LatticeLoader({
  status = "loading",
  label = "Synthesizing response",
  sublabel = "Reasoning across workspace context",
  size = 3,
  pattern = "diagonal",
  shape = "square",
  cellSize = 4,
  gap = 2,
  stepMs = 95,
  inkColor = "#f4f4f5",
  doneColor = "#22c55e",
  errorColor = "#ef4444",
  glow = true,
  showTimer = true,
  variant = "pill",
  className,
  ...props
}: LatticeLoaderProps) {
  const [step, setStep] = React.useState(0);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const { ranks, maxRank } = React.useMemo(() => getWaveRanks(size, pattern), [size, pattern]);
  const cycleLength = maxRank + 4;

  React.useEffect(() => {
    if (status !== "loading" || reducedMotion) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % cycleLength);
    }, Math.max(35, stepMs));
    return () => window.clearInterval(id);
  }, [status, stepMs, cycleLength, reducedMotion]);

  React.useEffect(() => {
    if (status === "idle") {
      setElapsedMs(0);
      return;
    }
    if (status !== "loading") return;
    const start = performance.now() - elapsedMs;
    const id = window.setInterval(() => {
      setElapsedMs(performance.now() - start);
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const gridPx = size * cellSize + (size - 1) * gap;
  const formattedTime = `${(elapsedMs / 1000).toFixed(1)}s`;

  const statusColor =
    status === "done" ? doneColor : status === "error" ? errorColor : inkColor;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-3 text-neutral-100 select-none transition-colors",
        variant === "pill" &&
          "rounded-full bg-[#121214] border border-white/[0.1] px-3.5 py-2 shadow-lg",
        variant === "inline" && "bg-transparent px-1 py-1",
        variant === "card" &&
          "w-full max-w-sm rounded-xl bg-[#111113] border border-white/[0.1] px-4 py-3.5 shadow-xl justify-between",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Lattice / Terminal State Icon */}
        <div
          className="relative shrink-0 flex items-center justify-center"
          style={{ width: Math.max(16, gridPx), height: Math.max(16, gridPx) }}
        >
          {status === "done" ? (
            <span
              className="flex items-center justify-center rounded-full"
              style={{
                color: doneColor,
                filter: glow ? `drop-shadow(0 0 6px ${doneColor}66)` : undefined,
              }}
            >
              <Check className="h-4 w-4 stroke-[2.5]" />
            </span>
          ) : status === "error" ? (
            <span
              className="flex items-center justify-center rounded-full"
              style={{
                color: errorColor,
                filter: glow ? `drop-shadow(0 0 6px ${errorColor}66)` : undefined,
              }}
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </span>
          ) : (
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${size}, ${cellSize}px)`,
                gap: `${gap}px`,
              }}
            >
              {ranks.map((rank, i) => {
                let intensity = 0.16;
                if (status === "loading") {
                  if (reducedMotion) {
                    intensity = 0.55;
                  } else {
                    const dist = (step - rank + cycleLength) % cycleLength;
                    if (dist === 0) intensity = 1;
                    else if (dist === 1) intensity = 0.68;
                    else if (dist === 2) intensity = 0.36;
                    else intensity = 0.14;
                  }
                }
                return (
                  <span
                    key={i}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      borderRadius: shape === "round" ? "9999px" : "1px",
                      backgroundColor: statusColor,
                      opacity: intensity,
                      boxShadow:
                        glow && intensity > 0.6
                          ? `0 0 ${cellSize + 3}px ${statusColor}99`
                          : undefined,
                      transition: "opacity 140ms ease, box-shadow 140ms ease",
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Label & optional sublabel */}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium tracking-[-0.01em] text-neutral-100">
            {status === "done"
              ? "Completed"
              : status === "error"
                ? "Execution failed"
                : label}
          </p>
          {variant === "card" && sublabel && (
            <p className="truncate text-[11.5px] text-neutral-400 mt-0.5">
              {sublabel}
            </p>
          )}
        </div>
      </div>

      {showTimer && (
        <span
          className="shrink-0 font-mono text-[11.5px] tabular-nums text-neutral-400 pl-2"
          style={{
            color:
              status === "done"
                ? doneColor
                : status === "error"
                  ? errorColor
                  : undefined,
          }}
        >
          {formattedTime}
        </span>
      )}
    </div>
  );
}

export default LatticeLoader;
