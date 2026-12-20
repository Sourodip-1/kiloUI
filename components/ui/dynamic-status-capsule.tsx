"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Phone, X } from "lucide-react";

export type CapsuleMode = "idle" | "huddle" | "export" | "synced";
export type CapsuleTheme = "dark" | "light";

export interface DynamicStatusCapsuleProps {
  /** Controlled or initial capsule state. */
  mode?: CapsuleMode;
  /** Default state when uncontrolled. */
  defaultMode?: CapsuleMode;
  /** Surface theme for the surrounding stage card. */
  theme?: CapsuleTheme;
  /** Show interactive state selector buttons below the capsule. */
  showControls?: boolean;
  /** Optional callback fired when capsule mode changes. */
  onModeChange?: (mode: CapsuleMode) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

const CAPSULE_DIMENSIONS: Record<CapsuleMode, { w: number; h: number; r: number }> = {
  idle: { w: 164, h: 42, r: 999 },
  huddle: { w: 304, h: 66, r: 24 },
  export: { w: 310, h: 98, r: 26 },
  synced: { w: 196, h: 46, r: 999 },
};

/**
 * DynamicStatusCapsule — Elastic morphing live-activity pill.
 * Smoothly interpolates width, height, and border-radius across Idle, Huddle,
 * Export progress, and Synced confirmation states.
 */
export function DynamicStatusCapsule({
  mode: controlledMode,
  defaultMode = "idle",
  theme = "dark",
  showControls = true,
  onModeChange,
  className = "",
}: DynamicStatusCapsuleProps) {
  const isDark = theme === "dark";
  const [internalMode, setInternalMode] = React.useState<CapsuleMode>(defaultMode);
  const mode = controlledMode ?? internalMode;

  const setMode = React.useCallback(
    (next: CapsuleMode) => {
      if (controlledMode === undefined) setInternalMode(next);
      onModeChange?.(next);
    },
    [controlledMode, onModeChange]
  );

  const [exportPct, setExportPct] = React.useState(0);

  React.useEffect(() => {
    if (mode !== "export") {
      setExportPct(0);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 2600;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setExportPct(Math.round(p * 100));
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setMode("synced");
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, setMode]);

  const dims = CAPSULE_DIMENSIONS[mode];
  const ringCircumference = 2 * Math.PI * 16;
  const ringOffset = ringCircumference * (1 - exportPct / 100);

  return (
    <div
      className={`relative w-full rounded-[24px] p-6 flex flex-col justify-between gap-5 overflow-hidden border ${
        isDark
          ? "bg-[#111216] text-zinc-100 border-white/[0.08] shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
          : "bg-white text-zinc-900 border-zinc-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.06)]"
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-blue-500">
            Elastic Choreography
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Dynamic Status Capsule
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

      {/* Morphing Capsule Stage */}
      <div className="h-28 flex items-center justify-center">
        <motion.div
          animate={{
            width: dims.w,
            height: dims.h,
            borderRadius: dims.r,
          }}
          transition={{
            type: "spring",
            stiffness: 320,
            damping: 28,
            mass: 0.85,
          }}
          className="relative max-w-full overflow-hidden flex items-center justify-center text-white bg-[#09090b] border border-white/12 shadow-[0_16px_38px_rgba(0,0,0,0.32)]"
        >
          <AnimatePresence mode="wait">
            {mode === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2.5 px-4"
              >
                <span className="inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                <span className="text-xs font-medium tracking-tight text-zinc-100 whitespace-nowrap">
                  All systems live
                </span>
              </motion.div>
            )}

            {mode === "huddle" && (
              <motion.div
                key="huddle"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.18 }}
                className="w-full px-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
                    <div className="flex items-end gap-[2.5px] h-4">
                      {[0, 0.14, 0.07, 0.21].map((delay, i) => (
                        <motion.span
                          key={i}
                          animate={{ scaleY: [0.35, 1, 0.4] }}
                          transition={{
                            duration: 0.78,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay,
                          }}
                          className="w-[2.5px] h-full rounded-full bg-indigo-400 origin-bottom"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      Design Crit Huddle
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      Maya & 3 others speaking
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMode("synced")}
                    aria-label="Join huddle"
                    className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("idle")}
                    aria-label="Dismiss huddle"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {mode === "export" && (
              <motion.div
                key="export"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.18 }}
                className="w-full px-5 py-3 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-400">
                    Rendering Motion
                  </div>
                  <div className="text-sm font-semibold text-white truncate mt-0.5">
                    launch-reel-4k.mp4
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Encoding 60fps ProRes stream…
                  </div>
                </div>

                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute text-[10px] font-mono font-semibold tabular-nums text-white">
                    {exportPct}%
                  </span>
                </div>
              </motion.div>
            )}

            {mode === "synced" && (
              <motion.div
                key="synced"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2.5 px-4"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
                    <motion.path
                      d="M4.5 10.5L8.2 14.2L15.5 6.5"
                      stroke="#34d399"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.36, ease: "easeOut" }}
                    />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                  Synced to Workspace
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* State Triggers */}
      {showControls && (
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: "idle", label: "Idle" },
              { id: "huddle", label: "Huddle" },
              { id: "export", label: "Export" },
              { id: "synced", label: "Synced" },
            ] as Array<{ id: CapsuleMode; label: string }>
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? isDark
                      ? "bg-zinc-100 text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : isDark
                    ? "bg-white/[0.04] text-zinc-400 hover:text-zinc-200"
                    : "bg-zinc-100 text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
