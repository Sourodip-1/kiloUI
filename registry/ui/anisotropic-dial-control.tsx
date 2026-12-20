"use client";

import * as React from "react";

export type DialVariant = "clay" | "obsidian" | "ceramic" | "sand";

export interface AnisotropicDialControlProps {
  variant?: DialVariant;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  label?: string;
  unit?: string;
  onChange?: (value: number) => void;
  className?: string;
}

const DIAL_THEMES: Record<
  DialVariant,
  {
    chassisBg: string;
    wellShadow: string;
    knobBg: string;
    knobShadow: string;
    ink: string;
    muted: string;
    accent: string;
    tick: string;
  }
> = {
  clay: {
    chassisBg: "#EBE7DE",
    wellShadow:
      "inset 6px 6px 14px rgba(28,25,23,0.14), inset -6px -6px 14px rgba(255,255,255,0.85)",
    knobBg: "#F3EFE7",
    knobShadow:
      "8px 10px 20px rgba(28,25,23,0.18), -5px -5px 14px rgba(255,255,255,0.9), inset 1px 1px 2px rgba(255,255,255,0.95)",
    ink: "#1C1917",
    muted: "rgba(28,25,23,0.5)",
    accent: "#D94E28",
    tick: "rgba(28,25,23,0.28)",
  },
  obsidian: {
    chassisBg: "#141417",
    wellShadow:
      "inset 6px 6px 14px rgba(0,0,0,0.78), inset -4px -4px 12px rgba(255,255,255,0.04)",
    knobBg: "#1D1D22",
    knobShadow:
      "8px 12px 24px rgba(0,0,0,0.75), -4px -4px 10px rgba(255,255,255,0.05), inset 1px 1px 1px rgba(255,255,255,0.08)",
    ink: "#F4F4F5",
    muted: "rgba(244,244,245,0.48)",
    accent: "#38BDF8",
    tick: "rgba(244,244,245,0.25)",
  },
  ceramic: {
    chassisBg: "#F4F5F7",
    wellShadow:
      "inset 6px 6px 12px rgba(15,23,42,0.10), inset -6px -6px 12px rgba(255,255,255,0.95)",
    knobBg: "#FFFFFF",
    knobShadow:
      "8px 10px 22px rgba(15,23,42,0.14), -4px -4px 12px rgba(255,255,255,0.95), inset 1px 1px 2px #FFFFFF",
    ink: "#0F172A",
    muted: "rgba(15,23,42,0.48)",
    accent: "#2563EB",
    tick: "rgba(15,23,42,0.22)",
  },
  sand: {
    chassisBg: "#E5DAC8",
    wellShadow:
      "inset 6px 6px 14px rgba(41,32,24,0.16), inset -6px -6px 14px rgba(255,250,240,0.65)",
    knobBg: "#EFE6D8",
    knobShadow:
      "8px 10px 20px rgba(41,32,24,0.20), -4px -4px 12px rgba(255,250,240,0.72), inset 1px 1px 2px rgba(255,255,255,0.6)",
    ink: "#292018",
    muted: "rgba(41,32,24,0.52)",
    accent: "#1F5C4A",
    tick: "rgba(41,32,24,0.28)",
  },
};

/**
 * AnisotropicDialControl is a 3D claymorphic rotary dial with a sculpted
 * recessed well, calibrated tick ring, drag/wheel/arrow-key control, and
 * pointer-reactive anisotropic specular alignment.
 */
export function AnisotropicDialControl({
  variant = "clay",
  min = 0,
  max = 100,
  step = 1,
  defaultValue = 64,
  label = "DAMPING",
  unit = "%",
  onChange,
  className = "",
}: AnisotropicDialControlProps) {
  const dialRef = React.useRef<HTMLDivElement>(null);
  const [value, setValue] = React.useState<number>(defaultValue);
  const [lightAngle, setLightAngle] = React.useState<number>(-45);
  const draggingRef = React.useRef(false);
  const theme = DIAL_THEMES[variant];

  React.useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  const clampAndSnap = React.useCallback(
    (raw: number) => {
      const clamped = Math.max(min, Math.min(max, raw));
      const snapped = Math.round((clamped - min) / step) * step + min;
      return Number(snapped.toFixed(4));
    },
    [min, max, step]
  );

  const commit = React.useCallback(
    (next: number) => {
      const v = clampAndSnap(next);
      setValue(v);
      onChange?.(v);
    },
    [clampAndSnap, onChange]
  );

  const updateFromPointer = React.useCallback(
    (clientX: number, clientY: number) => {
      const el = dialRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const rad = Math.atan2(clientY - cy, clientX - cx);
      let deg = (rad * 180) / Math.PI + 90;
      if (deg > 180) deg -= 360;
      // Map [-135, 135] deg to [min, max]
      const clampedDeg = Math.max(-135, Math.min(135, deg));
      const norm = (clampedDeg + 135) / 270;
      commit(min + norm * (max - min));
      setLightAngle(deg);
    },
    [commit, min, max]
  );

  const norm = max > min ? (value - min) / (max - min) : 0;
  const needleAngle = -135 + norm * 270;
  const ticks = 27;

  return (
    <div
      style={{ backgroundColor: theme.chassisBg, color: theme.ink }}
      className={`inline-flex flex-col items-center gap-4 rounded-3xl p-6 select-none ${className}`}
    >
      {/* Sculpted Recessed Well */}
      <div
        ref={dialRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const deg =
            (Math.atan2(
              e.clientY - (rect.top + rect.height * 0.5),
              e.clientX - (rect.left + rect.width * 0.5)
            ) *
              180) /
            Math.PI;
          setLightAngle(deg);
          if (draggingRef.current) {
            updateFromPointer(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onWheel={(e) => {
          e.preventDefault();
          const dir = e.deltaY < 0 ? 1 : -1;
          commit(value + dir * step);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            commit(value + step);
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            commit(value - step);
          }
        }}
        style={{ boxShadow: theme.wellShadow }}
        className="relative grid h-44 w-44 cursor-grab place-items-center rounded-full focus:outline-none active:cursor-grabbing"
      >
        {/* Calibrated Tick Ring */}
        <svg
          viewBox="0 0 180 180"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {Array.from({ length: ticks }).map((_, i) => {
            const t = i / (ticks - 1);
            const a = ((-135 + t * 270 - 90) * Math.PI) / 180;
            const active = t <= norm + 0.001;
            const r1 = i % 3 === 0 ? 73 : 76;
            const r2 = 82;
            return (
              <line
                key={i}
                x1={90 + Math.cos(a) * r1}
                y1={90 + Math.sin(a) * r1}
                x2={90 + Math.cos(a) * r2}
                y2={90 + Math.sin(a) * r2}
                stroke={active ? theme.accent : theme.tick}
                strokeWidth={i % 3 === 0 ? 1.75 : 1}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Raised 3D Claymorphic Knob */}
        <div
          style={{
            backgroundColor: theme.knobBg,
            boxShadow: theme.knobShadow,
          }}
          className="relative grid h-28 w-28 place-items-center rounded-full"
        >
          {/* Subtle anisotropic specular ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full opacity-35"
            style={{
              background: `conic-gradient(from ${lightAngle}deg, transparent 0deg, rgba(255,255,255,0.45) 40deg, transparent 100deg, rgba(255,255,255,0.35) 220deg, transparent 280deg)`,
            }}
          />

          {/* Indicator notch */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ transform: `rotate(${needleAngle}deg)` }}
          >
            <span
              style={{ backgroundColor: theme.accent }}
              className="mx-auto mt-3 block h-3 w-1 rounded-full"
            />
          </div>

          <span className="relative z-10 font-mono text-lg font-semibold tracking-tight tabular-nums">
            {value}
            <span className="ml-0.5 text-[11px] opacity-60">{unit}</span>
          </span>
        </div>
      </div>

      <span
        style={{ color: theme.muted }}
        className="font-mono text-[10.5px] tracking-[0.2em] uppercase"
      >
        {label}
      </span>
    </div>
  );
}

export default AnisotropicDialControl;
