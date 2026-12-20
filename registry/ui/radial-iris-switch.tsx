"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

export type IrisSurfaceMode = "midnight" | "daylight";

export interface RadialIrisSwitchProps {
  /** Initial active state ("midnight" or "daylight"). */
  defaultMode?: IrisSurfaceMode;
  /** Controlled active state. */
  mode?: IrisSurfaceMode;
  /** Surrounding card surface theme ("dark" | "light"). */
  theme?: "dark" | "light";
  /** Optional callback fired when the iris toggles. */
  onModeChange?: (mode: IrisSurfaceMode) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

/**
 * RadialIrisSwitch — Click-origin circular clip-path transition.
 * Clicking anywhere on the preview expands or collapses a circular iris
 * directly from the exact pointer coordinates.
 */
export function RadialIrisSwitch({
  defaultMode = "midnight",
  mode: controlledMode,
  theme = "dark",
  onModeChange,
  className = "",
}: RadialIrisSwitchProps) {
  const isDark = theme === "dark";
  const [internalMode, setInternalMode] = React.useState<IrisSurfaceMode>(defaultMode);
  const mode = controlledMode ?? internalMode;
  const midnight = mode === "midnight";
  const [origin, setOrigin] = React.useState({ x: 84, y: 24 });

  const toggleWithOrigin = (x: number, y: number) => {
    setOrigin({ x, y });
    const next: IrisSurfaceMode = midnight ? "daylight" : "midnight";
    if (controlledMode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };

  const handleToggle = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    toggleWithOrigin(x, y);
  };

  return (
    <div
      className={`relative w-full rounded-[24px] p-6 flex flex-col justify-between gap-4 overflow-hidden border ${
        isDark
          ? "bg-[#111216] text-zinc-100 border-white/[0.08] shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
          : "bg-white text-zinc-900 border-zinc-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.06)]"
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-violet-500">
            Click-Origin Iris
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Radial Theme Curtain
          </h3>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-400"
              : "border-zinc-200 bg-zinc-50 text-zinc-500"
          }`}
        >
          {mode}
        </span>
      </div>

      {/* Interactive Clip-Path Stage */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleWithOrigin(50, 50);
          }
        }}
        className={`relative h-40 rounded-2xl overflow-hidden cursor-pointer select-none border ${
          isDark ? "border-white/10" : "border-black/10"
        }`}
      >
        {/* Base Layer: Daylight UI */}
        <div className="absolute inset-0 p-5 flex flex-col justify-between bg-[#faf8f4] text-zinc-900">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
              <Sun className="w-3 h-3" />
              Daylight Mode
            </span>
            <span className="text-[11px] font-mono text-zinc-500">09:41 AM</span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2.5 w-2/3 rounded-full bg-zinc-900/15" />
            <div className="h-2.5 w-1/2 rounded-full bg-zinc-900/10" />
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
            <span>Click anywhere to ripple Midnight</span>
            <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center">
              <Moon className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Top Clipped Layer: Midnight UI */}
        <div
          className="absolute inset-0 p-5 flex flex-col justify-between bg-[#0c0d14] text-zinc-100"
          style={{
            clipPath: midnight
              ? `circle(160% at ${origin.x.toFixed(1)}% ${origin.y.toFixed(1)}%)`
              : `circle(0% at ${origin.x.toFixed(1)}% ${origin.y.toFixed(1)}%)`,
            transition: "clip-path 720ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-violet-500/20 text-violet-300 border border-violet-400/25">
              <Moon className="w-3 h-3" />
              Midnight Mode
            </span>
            <span className="text-[11px] font-mono text-zinc-400">11:24 PM</span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2.5 w-2/3 rounded-full bg-white/20" />
            <div className="h-2.5 w-1/2 rounded-full bg-white/10" />
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>Click anywhere to ripple Daylight</span>
            <span className="w-6 h-6 rounded-full bg-amber-300 text-zinc-950 flex items-center justify-center">
              <Sun className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs opacity-70">
        <span>
          Origin: {Math.round(origin.x)}%, {Math.round(origin.y)}%
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider">
          CLIP-PATH IRIS
        </span>
      </div>
    </div>
  );
}
