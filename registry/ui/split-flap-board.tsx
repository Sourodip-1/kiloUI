"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-+!?*";

export interface SplitFlapBoardProps {
  /** Lines of text to display on the board. */
  lines?: string[];
  /** Visual style preset. */
  variant?: "departure" | "amber" | "minimal";
  /** Number of character columns per row. */
  cols?: number;
  /** Milliseconds per single character step. */
  stepMs?: number;
  /** Stagger delay in ms between consecutive tiles. */
  staggerMs?: number;
  /** Optional header label above the board. */
  title?: string;
  /** Show a live pulsing status dot in the header. */
  showStatus?: boolean;
  /** Optional preset messages user can cycle by clicking the board. */
  presets?: { label: string; lines: string[] }[];
  className?: string;
}

const DEFAULT_PRESETS: { label: string; lines: string[] }[] = [
  {
    label: "DEPARTURES",
    lines: ["TYO  NRT   14:20", "LDN  LHR   16:05", "NYC  JFK   18:45"],
  },
  {
    label: "ARRIVALS",
    lines: ["PAR  CDG   09:15", "ZRH  ZRH   11:40", "BER  BER   13:55"],
  },
  {
    label: "GATE B12",
    lines: ["BOARDING   NOW  ", "FLIGHT    NH-212", "ON TIME   14:20 "],
  },
];

const VARIANT_STYLES = {
  departure: {
    frame: "bg-[#0d0e11] border-white/10 text-[#f2f1ec]",
    tile: "bg-[#191b20] border-black/70 text-[#f4f3ee]",
    tileTop: "bg-[#1e2026]",
    tileBottom: "bg-[#15171b]",
    hinge: "bg-black/85",
    accent: "text-emerald-400",
    dot: "bg-emerald-400",
    muted: "text-zinc-500",
  },
  amber: {
    frame: "bg-[#110e09] border-amber-500/20 text-amber-100",
    tile: "bg-[#1c160d] border-black/80 text-amber-300",
    tileTop: "bg-[#221b10]",
    tileBottom: "bg-[#17120a]",
    hinge: "bg-black/90",
    accent: "text-amber-400",
    dot: "bg-amber-400",
    muted: "text-amber-500/50",
  },
  minimal: {
    frame: "bg-zinc-950 border-white/10 text-white",
    tile: "bg-zinc-900 border-zinc-800/80 text-zinc-100",
    tileTop: "bg-zinc-900",
    tileBottom: "bg-zinc-950/90",
    hinge: "bg-black/70",
    accent: "text-zinc-300",
    dot: "bg-white",
    muted: "text-zinc-500",
  },
};

function normalizeChar(ch: string): string {
  const up = ch.toUpperCase();
  return CHARSET.includes(up) ? up : " ";
}

interface FlapCellProps {
  target: string;
  delayMs: number;
  stepMs: number;
  styles: (typeof VARIANT_STYLES)["departure"];
}

function FlapCell({ target, delayMs, stepMs, styles }: FlapCellProps) {
  const safeTarget = normalizeChar(target);
  const [current, setCurrent] = React.useState<string>(safeTarget);
  const [nextChar, setNextChar] = React.useState<string>(safeTarget);
  const [isFlipping, setIsFlipping] = React.useState(false);

  const currentRef = React.useRef(current);
  currentRef.current = current;

  React.useEffect(() => {
    if (currentRef.current === safeTarget) return;

    let cancelled = false;
    let stepTimer: number | null = null;
    let flipEndTimer: number | null = null;

    const advance = () => {
      if (cancelled) return;
      const cur = currentRef.current;
      if (cur === safeTarget) {
        setIsFlipping(false);
        return;
      }

      const curIdx = CHARSET.indexOf(cur);
      const tgtIdx = CHARSET.indexOf(safeTarget);
      const dist = (tgtIdx - curIdx + CHARSET.length) % CHARSET.length;
      // Jump faster when far away so long cascades feel snappy yet mechanical
      const jump = dist > 12 ? 3 : dist > 5 ? 2 : 1;
      const upcoming = CHARSET[(curIdx + jump) % CHARSET.length];

      setNextChar(upcoming);
      setIsFlipping(true);

      flipEndTimer = window.setTimeout(() => {
        if (cancelled) return;
        currentRef.current = upcoming;
        setCurrent(upcoming);
        setIsFlipping(false);
        if (upcoming !== safeTarget) {
          stepTimer = window.setTimeout(advance, Math.max(18, stepMs * 0.35));
        }
      }, stepMs);
    };

    const startTimer = window.setTimeout(advance, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      if (stepTimer !== null) window.clearTimeout(stepTimer);
      if (flipEndTimer !== null) window.clearTimeout(flipEndTimer);
    };
  }, [safeTarget, delayMs, stepMs]);

  return (
    <div
      className={cn(
        "relative w-[1.35em] h-[1.85em] rounded-[4px] border overflow-hidden select-none font-mono font-bold leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.45)]",
        styles.tile
      )}
      style={{ perspective: "260px" }}
      aria-hidden="true"
    >
      {/* Static Top Half (shows upcoming char when flipping) */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1/2 overflow-hidden flex items-end justify-center",
          styles.tileTop
        )}
      >
        <span className="translate-y-1/2 block">{isFlipping ? nextChar : current}</span>
      </div>

      {/* Static Bottom Half (shows current char until flip completes) */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-1/2 overflow-hidden flex items-start justify-center",
          styles.tileBottom
        )}
      >
        <span className="-translate-y-1/2 block">{current}</span>
      </div>

      {/* Animated Top Flap folding down */}
      {isFlipping && (
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-1/2 overflow-hidden flex items-end justify-center origin-bottom z-10",
            styles.tileTop
          )}
          style={{
            animation: `kilo-flap-down ${stepMs}ms cubic-bezier(0.4, 0.0, 0.2, 1) forwards`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="translate-y-1/2 block">{current}</span>
        </div>
      )}

      {/* Animated Bottom Flap landing */}
      {isFlipping && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 h-1/2 overflow-hidden flex items-start justify-center origin-top z-20",
            styles.tileBottom
          )}
          style={{
            animation: `kilo-flap-up ${stepMs}ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards`,
            backfaceVisibility: "hidden",
          }}
        >
          <span className="-translate-y-1/2 block">{nextChar}</span>
        </div>
      )}

      {/* Center Mechanical Hinge */}
      <div className={cn("absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 z-30 pointer-events-none", styles.hinge)} />
    </div>
  );
}

export function SplitFlapBoard({
  lines,
  variant = "departure",
  cols = 17,
  stepMs = 55,
  staggerMs = 18,
  title = "DEPARTURES",
  showStatus = false,
  presets = DEFAULT_PRESETS,
  className,
}: SplitFlapBoardProps) {
  const [presetIdx, setPresetIdx] = React.useState(0);
  const styles = VARIANT_STYLES[variant];

  const activeLines = lines && lines.length > 0 ? lines : presets[presetIdx % presets.length].lines;
  const activeLabel = lines && lines.length > 0 ? title : presets[presetIdx % presets.length].label;

  const handleCycle = () => {
    if (lines && lines.length > 0) return;
    setPresetIdx((p) => (p + 1) % presets.length);
  };

  return (
    <>
      <style>{`
        @keyframes kilo-flap-down {
          0% { transform: rotateX(0deg); filter: brightness(1); }
          100% { transform: rotateX(-90deg); filter: brightness(0.55); }
        }
        @keyframes kilo-flap-up {
          0% { transform: rotateX(90deg); filter: brightness(0.55); }
          50% { transform: rotateX(90deg); }
          100% { transform: rotateX(0deg); filter: brightness(1); }
        }
      `}</style>
      <div
        onClick={handleCycle}
        role={lines ? undefined : "button"}
        tabIndex={lines ? undefined : 0}
        onKeyDown={(e) => {
          if (!lines && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handleCycle();
          }
        }}
        aria-label={activeLines.join(" / ")}
        className={cn(
          "inline-flex flex-col gap-3 p-4 sm:p-5 rounded-2xl border shadow-2xl transition-colors select-none",
          !lines && "cursor-pointer hover:border-white/20",
          styles.frame,
          className
        )}
      >
        <div className="flex items-center justify-between gap-4 px-0.5">
          <div className="flex items-center gap-2">
            {showStatus && (
              <span className={cn("h-2 w-2 rounded-full animate-pulse", styles.dot)} />
            )}
            <span className={cn("font-mono text-[10px] tracking-[0.2em] uppercase", styles.accent)}>
              {activeLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-sm sm:text-lg md:text-xl">
          {activeLines.map((rowText, rIdx) => {
            const padded = rowText.padEnd(cols, " ").slice(0, cols);
            return (
              <div key={rIdx} className="flex items-center gap-[3px]">
                {Array.from(padded).map((ch, cIdx) => (
                  <FlapCell
                    key={cIdx}
                    target={ch}
                    delayMs={(rIdx * 4 + cIdx) * staggerMs}
                    stepMs={stepMs}
                    styles={styles}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default SplitFlapBoard;
