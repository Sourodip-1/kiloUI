"use client";

import * as React from "react";
import { Sliders } from "lucide-react";

export type ElasticSliderTheme = "dark" | "light";

export interface ElasticRubberSliderProps {
  /** Initial slider value (0 to 100). */
  defaultValue?: number;
  /** Controlled slider value (0 to 100). */
  value?: number;
  /** Surface theme ("dark" | "light"). */
  theme?: ElasticSliderTheme;
  /** Active track & badge accent hex color. */
  accentColor?: string;
  /** Optional callback fired when slider value changes. */
  onChange?: (value: number) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

/**
 * ElasticRubberSlider — SVG quadratic Bézier track that physically bows
 * vertically under pointer tension and twangs back via a damped harmonic spring.
 */
export function ElasticRubberSlider({
  defaultValue = 62,
  value: controlledValue,
  theme = "dark",
  accentColor = "#f43f5e",
  onChange,
  className = "",
}: ElasticRubberSliderProps) {
  const isDark = theme === "dark";
  const clipId = React.useId().replace(/:/g, "");
  const trackRef = React.useRef<HTMLDivElement>(null);

  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const value = controlledValue ?? internalValue;

  const [bowY, setBowY] = React.useState(0);
  const [tilt, setTilt] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);

  const bowRef = React.useRef(0);
  const velBowRef = React.useRef(0);
  const tiltRef = React.useRef(0);
  const velTiltRef = React.useRef(0);
  const lastXRef = React.useRef(0);
  const springRafRef = React.useRef(0);

  const stopSpring = React.useCallback(() => {
    if (springRafRef.current) {
      cancelAnimationFrame(springRafRef.current);
      springRafRef.current = 0;
    }
  }, []);

  React.useEffect(() => stopSpring, [stopSpring]);

  const startSpringReturn = React.useCallback(() => {
    stopSpring();
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - last) / 1000));
      last = now;

      // Damped harmonic spring (k = 260, c = 14) for tactile rubber-band twang
      const stiffness = 260;
      const damping = 14;

      const aBow = -stiffness * bowRef.current - damping * velBowRef.current;
      velBowRef.current += aBow * dt;
      bowRef.current += velBowRef.current * dt;

      const aTilt = -stiffness * tiltRef.current - damping * velTiltRef.current;
      velTiltRef.current += aTilt * dt;
      tiltRef.current += velTiltRef.current * dt;

      if (
        Math.abs(bowRef.current) < 0.08 &&
        Math.abs(velBowRef.current) < 0.15 &&
        Math.abs(tiltRef.current) < 0.08 &&
        Math.abs(velTiltRef.current) < 0.15
      ) {
        bowRef.current = 0;
        velBowRef.current = 0;
        tiltRef.current = 0;
        velTiltRef.current = 0;
        setBowY(0);
        setTilt(0);
        springRafRef.current = 0;
        return;
      }

      setBowY(bowRef.current);
      setTilt(tiltRef.current);
      springRafRef.current = requestAnimationFrame(step);
    };

    springRafRef.current = requestAnimationFrame(step);
  }, [stopSpring]);

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
    const nextVal = Math.round(pct * 100);
    if (controlledValue === undefined) setInternalValue(nextVal);
    onChange?.(nextVal);

    const dy = clientY - (rect.top + rect.height / 2);
    const nextBow = Math.max(-28, Math.min(28, dy * 0.48));
    bowRef.current = nextBow;
    setBowY(nextBow);

    const vx = clientX - lastXRef.current;
    lastXRef.current = clientX;
    const nextTilt = Math.max(-18, Math.min(18, vx * 1.15));
    tiltRef.current = nextTilt;
    setTilt(nextTilt);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stopSpring();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    lastXRef.current = e.clientX;
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    startSpringReturn();
  };

  const svgW = 320;
  const midY = 44;
  const thumbX = (value / 100) * svgW;
  // Quadratic Bézier control point at (thumbX, midY + bowY * 1.35)
  // Exact curve y at x = thumbX (approx t = value/100):
  const t = value / 100;
  const ctrlY = midY + bowY * 1.4;
  const knobOffsetY = 2 * (1 - t) * t * (ctrlY - midY);
  const fullPathD = `M 0 ${midY} Q ${thumbX} ${ctrlY} ${svgW} ${midY}`;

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
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em]"
            style={{ color: accentColor }}
          >
            <Sliders className="w-3.5 h-3.5" />
            Elastic String Physics
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Rubber Band Slider
          </h3>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border tabular-nums ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-300"
              : "border-zinc-200 bg-zinc-50 text-zinc-600"
          }`}
        >
          {value}%
        </span>
      </div>

      {/* Interactive Elastic Track Stage */}
      <div className="h-36 flex flex-col justify-center">
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-24 flex items-center select-none touch-none cursor-ew-resize"
        >
          {/* Floating Velocity-Tilted Value Pill */}
          <div
            className="pointer-events-none absolute -top-2 px-2.5 py-1 rounded-lg text-xs font-mono font-bold tabular-nums text-white shadow-lg"
            style={{
              backgroundColor: accentColor,
              left: `${value}%`,
              transform: `translate(-50%, ${knobOffsetY * 0.65}px) rotate(${tilt}deg) scale(${
                dragging ? 1.1 : 1
              })`,
            }}
          >
            {value}%
          </div>

          {/* Elastic SVG String */}
          <svg
            viewBox={`0 0 ${svgW} 88`}
            preserveAspectRatio="none"
            className="w-full h-[88px] overflow-visible"
          >
            <defs>
              <clipPath id={`rubber-clip-${clipId}`}>
                <rect x="0" y="-40" width={thumbX} height="168" />
              </clipPath>
            </defs>

            {/* Full background elastic string */}
            <path
              d={fullPathD}
              fill="none"
              stroke={isDark ? "rgba(255,255,255,0.14)" : "rgba(24,24,27,0.14)"}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Clipped active tension segment along exact same Bézier */}
            <path
              d={fullPathD}
              fill="none"
              stroke={accentColor}
              strokeWidth="5"
              strokeLinecap="round"
              clipPath={`url(#rubber-clip-${clipId})`}
            />
          </svg>

          {/* Tactile Thumb Knob */}
          <div
            className="pointer-events-none absolute w-5 h-5 rounded-full border-2 bg-white shadow-md"
            style={{
              borderColor: accentColor,
              left: `${value}%`,
              top: "50%",
              transform: `translate(-50%, calc(-50% + ${knobOffsetY}px)) scale(${
                dragging ? 1.16 : 1
              })`,
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs opacity-75">
        <span>Drag horizontally & pull vertically to bow the track.</span>
        <span className="font-mono text-[10px] uppercase tracking-wider shrink-0">
          SVG BÉZIER
        </span>
      </div>
    </div>
  );
}
