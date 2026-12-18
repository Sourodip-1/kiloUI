"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

export interface SteppedTelemetryBrushProps {
  theme?: "dark" | "light";
  data?: number[];
  className?: string;
}

const DEFAULT_TELEMETRY_DATA = [
  24, 28, 22, 31, 45, 38, 29, 26, 33, 52, 68, 61, 44, 35, 31, 27, 29, 41, 58, 74,
  66, 49, 38, 32, 26, 25, 34, 47, 53, 42, 30, 27,
];

export function SteppedTelemetryBrush({
  theme = "dark",
  data = DEFAULT_TELEMETRY_DATA,
  className = "",
}: SteppedTelemetryBrushProps) {
  const dark = theme === "dark";
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);
  const [dragStart, setDragStart] = React.useState<number | null>(null);
  const [range, setRange] = React.useState<[number, number] | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const getIndexFromPointer = (clientX: number): number => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    return Math.floor(ratio * data.length);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const idx = getIndexFromPointer(e.clientX);
    setDragStart(idx);
    setRange([idx, idx]);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const idx = getIndexFromPointer(e.clientX);
    setHoverIdx(idx);
    if (dragStart !== null) {
      setRange([Math.min(dragStart, idx), Math.max(dragStart, idx)]);
    }
  };

  const handlePointerUp = () => {
    setDragStart(null);
  };

  const slice = React.useMemo(() => {
    const [s, e] = range ?? [0, data.length - 1];
    const items = data.slice(s, e + 1);
    const avg = items.length
      ? Math.round(items.reduce((a, b) => a + b, 0) / items.length)
      : 0;
    const max = items.length ? Math.max(...items) : 0;
    return { start: s, end: e, avg, max };
  }, [data, range]);

  const maxDataVal = React.useMemo(() => Math.max(80, ...data), [data]);

  const rootSurface = dark
    ? "bg-black text-[#EDEDED] border-[#222222]"
    : "bg-white text-[#111111] border-[#E5E5E5]";
  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div className={`flex w-full flex-col gap-4 border p-5 ${rootSurface} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <div className="flex items-center gap-4 tabular-nums">
          <span>
            <span className={mutedText}>AVG </span>
            <strong>{slice.avg}ms</strong>
          </span>
          <span>
            <span className={mutedText}>P99 </span>
            <strong>{slice.max}ms</strong>
          </span>
          <span>
            <span className={mutedText}>WINDOW </span>
            <strong>
              T{slice.start}–T{slice.end}
            </strong>
          </span>
        </div>

        {range && (
          <button
            type="button"
            onClick={() => setRange(null)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[10px] ${borderCol} ${mutedText} hover:text-current`}
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Reset
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          setHoverIdx(null);
          setDragStart(null);
        }}
        className={`relative flex h-[156px] w-full cursor-crosshair items-end gap-[3px] border p-3 select-none touch-pan-y ${borderCol} ${
          dark ? "bg-[#070707]" : "bg-[#FAFAFA]"
        }`}
      >
        {data.map((val, idx) => {
          const inRange = !range || (idx >= range[0] && idx <= range[1]);
          const isHovered = hoverIdx === idx;
          const heightPct = (val / maxDataVal) * 100;

          return (
            <div key={idx} className="relative flex h-full flex-1 flex-col justify-end">
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full transition-colors duration-75 ${
                  isHovered
                    ? dark
                      ? "bg-white"
                      : "bg-black"
                    : inRange
                      ? dark
                        ? "bg-[#666666]"
                        : "bg-[#737373]"
                      : dark
                        ? "bg-[#1D1D1D]"
                        : "bg-[#E5E5E5]"
                }`}
              />
            </div>
          );
        })}
      </div>

      <div
        className={`flex items-center justify-between font-mono text-[10px] tabular-nums ${mutedText}`}
      >
        <span>Drag across buckets to brush-select latency slice</span>
        <span>
          {hoverIdx !== null ? `T${hoverIdx}: ${data[hoverIdx]}ms` : `${data.length} buckets`}
        </span>
      </div>
    </div>
  );
}

export default SteppedTelemetryBrush;
