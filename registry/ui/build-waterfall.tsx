"use client";

import * as React from "react";

export interface BuildStage {
  id: string;
  label: string;
  uncachedMs: number;
  cachedMs: number;
  cached: boolean;
}

export interface BuildWaterfallScrubberProps {
  theme?: "dark" | "light";
  initialStages?: BuildStage[];
  className?: string;
}

const INITIAL_STAGES: BuildStage[] = [
  { id: "install", label: "Install deps", uncachedMs: 1420, cachedMs: 180, cached: true },
  { id: "typecheck", label: "Typecheck", uncachedMs: 960, cachedMs: 210, cached: false },
  { id: "compile", label: "SWC compile", uncachedMs: 1180, cachedMs: 160, cached: true },
  { id: "bundle", label: "Turbopack chunk", uncachedMs: 840, cachedMs: 140, cached: false },
  { id: "emit", label: "Edge emit", uncachedMs: 520, cachedMs: 110, cached: false },
];

export function BuildWaterfallScrubber({
  theme = "dark",
  initialStages = INITIAL_STAGES,
  className = "",
}: BuildWaterfallScrubberProps) {
  const dark = theme === "dark";
  const [stages, setStages] = React.useState<BuildStage[]>(initialStages);
  const [scrubPct, setScrubPct] = React.useState<number | null>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);

  const computed = React.useMemo(() => {
    let cursor = 0;
    const rows = stages.map((st) => {
      const duration = st.cached ? st.cachedMs : st.uncachedMs;
      const start = cursor;
      cursor += duration;
      return { ...st, start, duration, end: cursor };
    });
    return { rows, totalMs: Math.max(1, cursor) };
  }, [stages]);

  const toggleCache = (id: string) => {
    setStages((prev) =>
      prev.map((s) => (s.id === id ? { ...s, cached: !s.cached } : s))
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setScrubPct(pct);
  };

  const scrubMs = scrubPct !== null ? Math.round(scrubPct * computed.totalMs) : null;
  const activeStage =
    scrubMs !== null
      ? computed.rows.find((r) => scrubMs >= r.start && scrubMs <= r.end) ?? null
      : null;

  const rootSurface = dark
    ? "bg-black text-[#EDEDED] border-[#222222]"
    : "bg-white text-[#111111] border-[#E5E5E5]";
  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div className={`flex w-full flex-col gap-4 border p-5 ${rootSurface} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <div className="flex items-center gap-3">
          <span className={mutedText}>TOTAL DURATION</span>
          <span className="text-[13px] font-semibold tabular-nums">
            {(computed.totalMs / 1000).toFixed(2)}s
          </span>
        </div>
        <div className={`tabular-nums ${mutedText}`}>
          {scrubMs !== null && activeStage
            ? `T+${scrubMs}ms · ${activeStage.label}`
            : "Click any row to toggle cache HIT / MISS"}
        </div>
      </div>

      <div
        ref={trackRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setScrubPct(null)}
        className={`relative border ${borderCol} select-none`}
      >
        {scrubPct !== null && (
          <div
            style={{ left: `${scrubPct * 100}%` }}
            className={`pointer-events-none absolute top-0 bottom-0 z-20 w-px ${
              dark ? "bg-white" : "bg-black"
            }`}
          />
        )}

        {computed.rows.map((row, idx) => {
          const leftPct = (row.start / computed.totalMs) * 100;
          const widthPct = Math.max(2, (row.duration / computed.totalMs) * 100);
          const isScrubbed = activeStage?.id === row.id;

          return (
            <button
              key={row.id}
              type="button"
              onClick={() => toggleCache(row.id)}
              className={`grid w-full cursor-pointer grid-cols-[118px_1fr_64px] items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                idx > 0 ? `border-t ${borderCol}` : ""
              } ${
                isScrubbed
                  ? dark
                    ? "bg-[#121212]"
                    : "bg-[#F5F5F5]"
                  : dark
                    ? "hover:bg-[#0C0C0C]"
                    : "hover:bg-[#FAFAFA]"
              }`}
            >
              <div className="truncate font-mono text-[11px]">{row.label}</div>

              <div className="relative h-4 w-full">
                <div
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className={`absolute top-0.5 h-3 transition-all duration-200 ${
                    row.cached
                      ? dark
                        ? "border border-[#555555] bg-[#1A1A1A]"
                        : "border border-[#999999] bg-[#EAEAEA]"
                      : dark
                        ? "bg-white"
                        : "bg-black"
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-1.5 font-mono text-[10px] tabular-nums">
                <span
                  className={`border px-1 py-0.5 leading-none ${
                    row.cached
                      ? dark
                        ? "border-[#333333] text-[#888888]"
                        : "border-[#CCCCCC] text-[#666666]"
                      : dark
                        ? "border-white text-white"
                        : "border-black text-black"
                  }`}
                >
                  {row.cached ? "HIT" : "MISS"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div
        className={`flex justify-between font-mono text-[10px] tabular-nums ${mutedText}`}
      >
        <span>0 ms</span>
        <span>{Math.round(computed.totalMs / 2)} ms</span>
        <span>{computed.totalMs} ms</span>
      </div>
    </div>
  );
}

export default BuildWaterfallScrubber;
