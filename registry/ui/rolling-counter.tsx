"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RollingCounterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Initial counter value (default: 42) */
  defaultValue?: number;
  /** Controlled counter value */
  value?: number;
  /** Callback when value changes */
  onValueChange?: (val: number) => void;
  /** Minimum allowed value (default: 0) */
  min?: number;
  /** Maximum allowed value (default: 9999) */
  max?: number;
  /** Zero-padded digit count (default: 4) */
  digits?: number;
  /** Quick preset values (default: [0, 42, 128, 1024]) */
  presets?: number[];
  /** Optional label above the counter */
  label?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * RollingCounter renders a minimalist mechanical rolling digit counter where
 * each zero-padded digit reel translates independently inside an overflow-hidden mask.
 */
export function RollingCounter({
  defaultValue = 42,
  value: controlledValue,
  onValueChange,
  min = 0,
  max = 9999,
  digits = 4,
  presets = [0, 42, 128, 1024],
  label = "Total Units",
  className,
  ...props
}: RollingCounterProps) {
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    Math.max(min, Math.min(max, defaultValue))
  );
  const current = controlledValue !== undefined ? controlledValue : uncontrolled;
  const clamped = Math.max(min, Math.min(max, Math.round(current)));

  const updateValue = (next: number) => {
    const safe = Math.max(min, Math.min(max, Math.round(next)));
    if (controlledValue === undefined) {
      setUncontrolled(safe);
    }
    onValueChange?.(safe);
  };

  const padLen = Math.max(1, Math.min(8, Math.round(digits)));
  const chars = String(Math.abs(clamped)).padStart(padLen, "0").slice(-padLen).split("");

  return (
    <div
      className={cn(
        "w-full max-w-xs rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 select-none space-y-4",
        className
      )}
      {...props}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .kilo-rc-reel {
            transition: none !important;
          }
        }
      `}</style>

      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </span>
        <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
          {min}–{max}
        </span>
      </div>

      {/* Mechanical Reel Readout + Stepper */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => updateValue(clamped - 1)}
          disabled={clamped <= min}
          aria-label="Decrement counter"
          className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex items-center justify-center font-mono text-3xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums"
        >
          <span className="sr-only">{clamped}</span>
          {chars.map((ch, idx) => {
            const digit = Number(ch) || 0;
            return (
              <span
                key={idx}
                aria-hidden="true"
                className="relative inline-block h-[1.2em] w-[0.72em] overflow-hidden"
              >
                <span
                  style={{
                    transform: `translateY(-${digit * 10}%)`,
                    transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="kilo-rc-reel flex flex-col will-change-transform"
                >
                  {DIGITS.map((d) => (
                    <span
                      key={d}
                      className="flex h-[1.2em] items-center justify-center leading-none"
                    >
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => updateValue(clamped + 1)}
          disabled={clamped >= max}
          aria-label="Increment counter"
          className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Subtle Preset Chips */}
      {presets.length > 0 && (
        <div className="flex items-center justify-center gap-1.5 pt-1 border-t border-[var(--border)]/60">
          {presets.map((p) => {
            const isActive = p === clamped;
            return (
              <button
                key={p}
                type="button"
                onClick={() => updateValue(p)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-mono text-[11px] tabular-nums transition-colors cursor-pointer",
                  isActive
                    ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border-hover)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/60 border border-transparent"
                )}
              >
                {p}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
