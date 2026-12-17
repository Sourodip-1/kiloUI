"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Cpu, Gauge } from "lucide-react";

export type TokenGaugeVariant = "bar" | "arc" | "compact";

export interface TokenSegment {
  id: string;
  label: string;
  tokens: number;
  color: string;
}

export interface TokenGaugeProps {
  segments?: TokenSegment[];
  maxTokens?: number;
  variant?: TokenGaugeVariant;
  className?: string;
}

export const DEFAULT_TOKEN_SEGMENTS: TokenSegment[] = [
  { id: "system", label: "System Prompt", tokens: 6400, color: "#6366f1" },
  { id: "files", label: "Attached Files", tokens: 38200, color: "#38bdf8" },
  { id: "history", label: "Chat History", tokens: 29500, color: "#34d399" },
  { id: "output", label: "Reserved Output", tokens: 12000, color: "#fbbf24" },
];

export function TokenGauge({
  segments = DEFAULT_TOKEN_SEGMENTS,
  maxTokens = 128000,
  variant = "bar",
  className = "",
}: TokenGaugeProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const usedTokens = React.useMemo(
    () => segments.reduce((sum, s) => sum + s.tokens, 0),
    [segments]
  );
  const ratio = Math.min(1, usedTokens / Math.max(1, maxTokens));
  const pct = Math.round(ratio * 100);
  const remaining = Math.max(0, maxTokens - usedTokens);
  const isCritical = ratio >= 0.85;
  const isWarning = ratio >= 0.65 && ratio < 0.85;

  const activeSeg = segments.find((s) => s.id === hoveredId) ?? null;

  if (variant === "compact") {
    return (
      <div
        className={`inline-flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 px-4 py-2.5 text-zinc-900 shadow-lg dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
      >
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          <span className="text-xs font-semibold">Context</span>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {(usedTokens / 1000).toFixed(1)}k / {(maxTokens / 1000).toFixed(0)}k
          </span>
        </div>

        <div className="flex h-2 w-28 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
          {segments.map((seg) => (
            <div
              key={seg.id}
              style={{
                width: `${(seg.tokens / Math.max(1, maxTokens)) * 100}%`,
                backgroundColor: seg.color,
              }}
              title={`${seg.label}: ${seg.tokens.toLocaleString()} tokens`}
            />
          ))}
        </div>

        <span
          className={`font-mono text-xs font-semibold ${
            isCritical
              ? "text-rose-500"
              : isWarning
                ? "text-amber-500"
                : "text-emerald-500"
          }`}
        >
          {pct}%
        </span>
      </div>
    );
  }

  if (variant === "arc") {
    const r = 52;
    const circ = 2 * Math.PI * r;
    const halfCirc = circ * 0.72;
    let offsetAcc = 0;

    return (
      <div
        className={`w-full max-w-sm rounded-2xl border border-zinc-200/80 bg-white/95 p-5 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Cpu className="h-3.5 w-3.5 text-zinc-500" />
            Token Budget
          </span>
          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {(maxTokens / 1000).toFixed(0)}k max
          </span>
        </div>

        <div className="relative my-3 flex items-center justify-center">
          <svg viewBox="0 0 140 124" className="h-36 w-40">
            <circle
              cx="70"
              cy="72"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.1"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${halfCirc} ${circ}`}
              transform="rotate(140 70 72)"
            />
            {segments.map((seg) => {
              const segLen =
                (seg.tokens / Math.max(1, maxTokens)) * halfCirc;
              const dashOffset = -offsetAcc;
              offsetAcc += segLen;
              const dim = hoveredId && hoveredId !== seg.id;
              return (
                <circle
                  key={seg.id}
                  cx="70"
                  cy="72"
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeOpacity={dim ? 0.25 : 1}
                  strokeWidth={hoveredId === seg.id ? 12 : 10}
                  strokeDasharray={`${Math.max(0, segLen - 2)} ${circ}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(140 70 72)"
                  className="transition-all duration-200"
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
            <span className="font-mono text-2xl font-semibold tracking-tight">
              {pct}%
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {activeSeg
                ? activeSeg.label
                : `${(remaining / 1000).toFixed(1)}k free`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {segments.map((seg) => (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-2.5 py-1.5 text-left text-[11px] transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/20 cursor-pointer"
            >
              <span className="flex items-center gap-1.5 truncate">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </span>
              <span className="font-mono text-[10px] opacity-65">
                {(seg.tokens / 1000).toFixed(1)}k
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Default: "bar"
  return (
    <div
      className={`w-full max-w-lg rounded-2xl border border-zinc-200/80 bg-white/95 p-5 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          <span className="text-xs font-semibold tracking-tight">
            Context Window Telemetry
          </span>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
            isCritical
              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
              : isWarning
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {pct}% USED
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className="font-mono text-2xl font-semibold tracking-tight">
          {usedTokens.toLocaleString()}
          <span className="ml-1.5 text-xs font-normal text-zinc-500 dark:text-zinc-400">
            / {maxTokens.toLocaleString()} tokens
          </span>
        </div>
        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          {remaining.toLocaleString()} free
        </span>
      </div>

      {/* Segmented Bar */}
      <div className="mt-3 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-200 p-0.5 dark:bg-white/10">
        {segments.map((seg) => {
          const widthPct = (seg.tokens / Math.max(1, maxTokens)) * 100;
          const dim = hoveredId && hoveredId !== seg.id;
          return (
            <motion.div
              key={seg.id}
              initial={{ width: 0 }}
              animate={{
                width: `${widthPct}%`,
                opacity: dim ? 0.3 : 1,
              }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="h-full rounded-full cursor-pointer"
              style={{ backgroundColor: seg.color }}
              title={`${seg.label}: ${seg.tokens.toLocaleString()} tokens`}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {segments.map((seg) => {
          const isHovered = hoveredId === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                isHovered
                  ? "border-zinc-900/30 bg-zinc-100 dark:border-white/25 dark:bg-white/[0.08]"
                  : "border-zinc-200/70 bg-zinc-50/60 dark:border-white/[0.07] dark:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </div>
              <div className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {seg.tokens.toLocaleString()}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TokenGauge;
