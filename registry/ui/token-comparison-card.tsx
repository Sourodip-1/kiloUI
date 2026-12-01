"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export interface BenchmarkRow {
  name: string;
  subtitle: string;
  baselineValue: number;
  optimizedValue: number;
  savedPercent: string;
}

export const DEFAULT_BENCHMARKS: BenchmarkRow[] = [
  { name: "GitHub v3 REST", subtitle: "642 endpoints", baselineValue: 507000, optimizedValue: 380, savedPercent: "99.9%" },
  { name: "Stripe Payments", subtitle: "486 endpoints", baselineValue: 367000, optimizedValue: 380, savedPercent: "99.9%" },
  { name: "Kubernetes API", subtitle: "410 endpoints", baselineValue: 312000, optimizedValue: 380, savedPercent: "99.9%" },
  { name: "Google Workspace", subtitle: "265 endpoints", baselineValue: 194000, optimizedValue: 380, savedPercent: "99.8%" },
  { name: "Slack Web API", subtitle: "158 endpoints", baselineValue: 104000, optimizedValue: 380, savedPercent: "99.6%" },
];

export interface TokenComparisonCardProps {
  title?: string;
  kicker?: string;
  rows?: BenchmarkRow[];
  defaultView?: "bars" | "scaling";
  className?: string;
}

export function TokenComparisonCard({
  title = "Raw JSON Schemas vs. Lean Code Mode",
  kicker = "Context Footprint",
  rows = DEFAULT_BENCHMARKS,
  defaultView = "bars",
  className,
}: TokenComparisonCardProps) {
  const [chartView, setChartView] = useState<"bars" | "scaling">(defaultView);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const maxBaseline = Math.max(...rows.map((r) => r.baselineValue), 1);

  return (
    <div
      className={cn(
        "w-full rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 sm:p-7 shadow-sm space-y-5 text-[var(--text-primary)]",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#E85D2A] font-semibold block">
            {kicker}
          </span>
          <h3 className="font-sans text-xl sm:text-2xl font-semibold tracking-tight mt-1">{title}</h3>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setChartView("bars")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer",
              chartView === "bars"
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] font-semibold border border-[var(--border)] shadow-2xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            By API
          </button>
          <button
            type="button"
            onClick={() => setChartView("scaling")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer",
              chartView === "scaling"
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] font-semibold border border-[var(--border)] shadow-2xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            Scaling Curve
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[var(--text-muted)]/35 border border-[var(--border)]" />
            <span>Baseline Schema</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#E85D2A]" />
            <span className="text-[var(--text-primary)] font-medium">Optimized Isolate</span>
          </span>
        </div>
        <span className="text-[11px]">Tokens / prompt turn</span>
      </div>

      {chartView === "bars" ? (
        <div className="space-y-3">
          {rows.map((item, idx) => {
            const widthPct = Math.max(8, Math.round((item.baselineValue / maxBaseline) * 100));
            const isHovered = hoveredRow === idx;
            return (
              <div
                key={item.name}
                onMouseEnter={() => setHoveredRow(idx)}
                onMouseLeave={() => setHoveredRow(null)}
                className={cn(
                  "p-3 rounded-2xl border transition-colors",
                  isHovered
                    ? "border-[#E85D2A]/45 bg-[var(--surface-secondary)]/60"
                    : "border-[var(--border)] bg-[var(--bg-main)]/40"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs font-mono">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-[var(--text-primary)]">{item.name}</span>
                    <span className="text-[11px] text-[var(--text-muted)]">{item.subtitle}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[var(--text-muted)]">{Math.round(item.baselineValue / 1000)}k</span>
                    <span className="text-[var(--text-muted)]">&rarr;</span>
                    <span className="text-[#E85D2A] font-bold">{item.optimizedValue} tok</span>
                    <span className="text-emerald-500 font-semibold">-{item.savedPercent}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${widthPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: idx * 0.05 }}
                      className="h-full rounded-full bg-[var(--text-muted)]/35"
                    />
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "2%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.1 + idx * 0.05 }}
                      className="h-full min-w-[10px] rounded-full bg-[#E85D2A]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="pt-2 overflow-x-auto">
          <svg viewBox="0 0 700 220" className="w-full h-auto min-w-[420px] text-[var(--text-primary)]" role="img" aria-label="Scaling Chart">
            {[0, 1, 2, 3, 4].map((step) => {
              const y = 24 + step * 40;
              const labels = ["2.8M", "2.1M", "1.4M", "700k", "0"];
              return (
                <g key={step}>
                  <line x1="56" y1={y} x2="660" y2={y} stroke="currentColor" strokeOpacity="0.14" strokeDasharray={step === 4 ? undefined : "4 4"} strokeWidth="1" />
                  <text x="48" y={y + 4} textAnchor="end" fill="currentColor" fillOpacity="0.55" fontSize="10" fontFamily="monospace">
                    {labels[step]}
                  </text>
                </g>
              );
            })}
            <path d="M56 180 C180 165, 340 120, 660 28 L660 184 L56 184 Z" fill="currentColor" fillOpacity="0.08" />
            <path d="M56 180 C180 165, 340 120, 660 28" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2.2" fill="none" />
            <line x1="56" y1="181" x2="660" y2="179" stroke="#E85D2A" strokeWidth="2.5" />
            <text x="655" y="169" textAnchor="end" fill="#E85D2A" fontSize="10" fontFamily="monospace" fontWeight="bold">
              Flat ~380–1,460 tokens
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}

export default TokenComparisonCard;

