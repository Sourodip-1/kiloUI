"use client";

import * as React from "react";

export type VernierTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export interface VernierDialProps {
  theme?: VernierTheme;
  min?: number;
  max?: number;
  defaultValue?: number;
  unit?: string;
  presets?: number[];
  onValueChange?: (value: number) => void;
  className?: string;
}

const THEMES: Record<
  VernierTheme,
  {
    bg: string;
    surface: string;
    surfaceSubtle: string;
    ink: string;
    muted: string;
    border: string;
    borderStrong: string;
    accent: string;
    shadow: string;
  }
> = {
  nocturne: {
    bg: "#0E0E0D",
    surface: "#151513",
    surfaceSubtle: "#1D1D1A",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    borderStrong: "rgba(244, 243, 238, 0.24)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    bg: "#FAF9F6",
    surface: "#FFFFFF",
    surfaceSubtle: "#F4F2EC",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    borderStrong: "rgba(20, 20, 19, 0.22)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    bg: "#F3F5F8",
    surface: "#FFFFFF",
    surfaceSubtle: "#EAEFF5",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    borderStrong: "rgba(15, 23, 42, 0.22)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    bg: "#F2EFE9",
    surface: "#F9F7F3",
    surfaceSubtle: "#EAE5DC",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    borderStrong: "rgba(28, 25, 23, 0.24)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

const PX_PER_UNIT = 14;

export function VernierDial({
  theme = "nocturne",
  min = 0,
  max = 120,
  defaultValue = 60,
  unit = "HZ",
  presets = [12, 24, 60, 120],
  onValueChange,
  className = "",
}: VernierDialProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const clampedInit = Math.max(min, Math.min(max, defaultValue));
  const [displayValue, setDisplayValue] = React.useState<number>(clampedInit);
  const [activePreset, setActivePreset] = React.useState<number>(Math.round(clampedInit));

  const valueRef = React.useRef<number>(clampedInit);
  const velocityRef = React.useRef<number>(0);
  const targetPresetRef = React.useRef<number | null>(null);
  const isDraggingRef = React.useRef<boolean>(false);
  const lastXRef = React.useRef<number>(0);
  const paletteRef = React.useRef(palette);
  const onChangeRef = React.useRef(onValueChange);

  React.useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  React.useEffect(() => {
    onChangeRef.current = onValueChange;
  }, [onValueChange]);

  React.useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!root || !track || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();
    let lastEmittedRounded = Math.round(valueRef.current * 10);

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = track.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawVernier = () => {
      const rect = track.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);

      const { ink, muted, accent } = paletteRef.current;
      const centerX = w / 2;
      const val = valueRef.current;

      ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";

      for (let i = min; i <= max; i++) {
        const x = centerX + (i - val) * PX_PER_UNIT;
        if (x < -20 || x > w + 20) continue;

        const dist = Math.abs(x - centerX);
        const proximity = Math.max(0, 1 - dist / 90);
        const isMajor = i % 10 === 0;
        const isMid = i % 5 === 0 && !isMajor;

        const baseLen = isMajor ? 28 : isMid ? 18 : 11;
        const len = baseLen + proximity * 12;

        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x, 6 + len);
        ctx.lineWidth = isMajor ? 1.25 : 1;
        ctx.strokeStyle = proximity > 0.72 ? accent : isMajor ? ink : muted;
        ctx.globalAlpha = isMajor ? 0.55 + proximity * 0.45 : 0.25 + proximity * 0.6;
        ctx.stroke();

        if (isMajor) {
          ctx.fillStyle = proximity > 0.72 ? accent : muted;
          ctx.globalAlpha = 0.55 + proximity * 0.45;
          ctx.fillText(String(i), x, h - 6);
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDraggingRef.current) {
        if (targetPresetRef.current !== null) {
          if (reducedMotion) {
            valueRef.current = targetPresetRef.current;
            velocityRef.current = 0;
            targetPresetRef.current = null;
          } else {
            const force = (targetPresetRef.current - valueRef.current) * 140;
            velocityRef.current =
              (velocityRef.current + force * dt) * Math.exp(-13 * dt);
            valueRef.current += velocityRef.current * dt;
            if (
              Math.abs(targetPresetRef.current - valueRef.current) < 0.02 &&
              Math.abs(velocityRef.current) < 0.05
            ) {
              valueRef.current = targetPresetRef.current;
              velocityRef.current = 0;
              targetPresetRef.current = null;
            }
          }
        } else {
          velocityRef.current *= Math.exp(-6.5 * dt);
          valueRef.current += velocityRef.current * dt;

          if (valueRef.current < min) {
            valueRef.current = min;
            velocityRef.current = 0;
          }
          if (valueRef.current > max) {
            valueRef.current = max;
            velocityRef.current = 0;
          }

          if (Math.abs(velocityRef.current) < 3.5) {
            const snapTarget = Math.round(valueRef.current);
            if (reducedMotion) {
              valueRef.current = snapTarget;
              velocityRef.current = 0;
            } else {
              const snapForce = (snapTarget - valueRef.current) * 90;
              velocityRef.current =
                (velocityRef.current + snapForce * dt) * Math.exp(-11 * dt);
              valueRef.current += velocityRef.current * dt;
            }
          }
        }
      }

      const tenths = Math.round(valueRef.current * 10);
      if (tenths !== lastEmittedRounded) {
        lastEmittedRounded = tenths;
        const nextVal = Number(valueRef.current.toFixed(1));
        setDisplayValue(nextVal);
        setActivePreset(Math.round(valueRef.current));
        onChangeRef.current?.(nextVal);
      }

      drawVernier();
      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Only scrub on horizontal wheel/trackpad gesture so vertical page scroll is never trapped
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
        e.preventDefault();
        targetPresetRef.current = null;
        velocityRef.current += e.deltaX * 0.035 * 2.2;
        startLoop();
      }
    };

    root.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      resizeCanvas();
      drawVernier();
    });
    ro.observe(track);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(root);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resizeCanvas();
    drawVernier();
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      root.removeEventListener("wheel", onWheel);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [min, max]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    isDraggingRef.current = true;
    targetPresetRef.current = null;
    velocityRef.current = 0;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    const deltaVal = -dx / PX_PER_UNIT;
    valueRef.current = Math.max(min, Math.min(max, valueRef.current + deltaVal));
    velocityRef.current = deltaVal * 55;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={rootRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative flex w-full flex-col items-center justify-center gap-5 rounded-xl border px-6 py-7 select-none touch-pan-y cursor-ew-resize transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div className="flex w-full max-w-[680px] flex-wrap items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-2.5">
          <span
            className="text-[52px] leading-none tracking-[-0.02em] tabular-nums"
            style={{
              fontFamily: '"Instrument Serif", Georgia, serif',
              color: palette.ink,
            }}
          >
            {displayValue.toFixed(1)}
          </span>
          <span
            className="font-mono text-xs tracking-[0.06em]"
            style={{ color: palette.muted }}
          >
            {unit}
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Vernier presets">
          {presets.map((preset) => {
            const isActive = activePreset === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  targetPresetRef.current = Math.max(min, Math.min(max, preset));
                  velocityRef.current = 0;
                }}
                className="rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors duration-200 cursor-pointer"
                style={{
                  borderColor: isActive ? palette.ink : palette.border,
                  color: isActive ? palette.ink : palette.muted,
                  backgroundColor: isActive ? palette.surfaceSubtle : "transparent",
                }}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={trackRef}
        className="relative h-[84px] w-full max-w-[680px] overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute top-0 left-1/2 z-[4] h-[5px] w-[5px] -translate-x-1/2 -translate-y-[2px] rounded-full"
          style={{ backgroundColor: palette.accent }}
        />
        <div
          className="pointer-events-none absolute top-0 bottom-[18px] left-1/2 z-[3] w-[1.5px] -translate-x-1/2"
          style={{ backgroundColor: palette.accent }}
        />
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      <span
        className="font-mono text-[10.5px] tracking-[0.04em]"
        style={{ color: palette.muted }}
      >
        Drag horizontally to scrub · Click stops to spring-snap
      </span>
    </div>
  );
}

export default VernierDial;
