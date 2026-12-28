"use client";

import * as React from "react";

export type OscilloscopeState = "idle" | "listening" | "processing" | "ready";
export type OscilloscopeSurface = "obsidian" | "clay" | "paper" | "phosphor";

export interface OscilloscopeStateBarProps {
  surface?: OscilloscopeSurface;
  state?: OscilloscopeState;
  amplitude?: number;
  frequency?: number;
  onStateChange?: (state: OscilloscopeState) => void;
  className?: string;
}

const STATES: OscilloscopeState[] = ["idle", "listening", "processing", "ready"];

const BAR_THEMES: Record<
  OscilloscopeSurface,
  {
    bg: string;
    wellShadow: string;
    border: string;
    trace: string;
    ink: string;
    muted: string;
  }
> = {
  obsidian: {
    bg: "#121215",
    wellShadow: "inset 0 2px 10px rgba(0,0,0,0.65)",
    border: "rgba(255,255,255,0.10)",
    trace: "#E4E4E7",
    ink: "#F4F4F5",
    muted: "rgba(244,244,245,0.45)",
  },
  clay: {
    bg: "#EAE6DD",
    wellShadow:
      "inset 4px 4px 10px rgba(28,25,23,0.12), inset -4px -4px 10px rgba(255,255,255,0.85)",
    border: "rgba(28,25,23,0.12)",
    trace: "#D94E28",
    ink: "#1C1917",
    muted: "rgba(28,25,23,0.48)",
  },
  paper: {
    bg: "#FAF9F6",
    border: "rgba(20,20,19,0.12)",
    wellShadow: "inset 0 1px 4px rgba(20,20,19,0.06)",
    trace: "#141413",
    ink: "#141413",
    muted: "rgba(20,20,19,0.48)",
  },
  phosphor: {
    bg: "#08120B",
    wellShadow: "inset 0 2px 12px rgba(0,0,0,0.75)",
    border: "rgba(134,239,172,0.18)",
    trace: "#86EFAC",
    ink: "#DCFCE7",
    muted: "rgba(134,239,172,0.5)",
  },
};

/**
 * OscilloscopeStateBar is a minimal Braun-inspired instrument bar with a live
 * parametric Canvas 2D waveform that morphs cleanly across states without
 * blinking dots, gradients, or status pills.
 */
export function OscilloscopeStateBar({
  surface = "obsidian",
  state = "listening",
  amplitude = 1,
  frequency = 1,
  onStateChange,
  className = "",
}: OscilloscopeStateBarProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [activeState, setActiveState] = React.useState<OscilloscopeState>(state);
  const stateRef = React.useRef<OscilloscopeState>(state);
  const theme = BAR_THEMES[surface];

  React.useEffect(() => {
    setActiveState(state);
    stateRef.current = state;
  }, [state]);

  const selectState = (next: OscilloscopeState) => {
    setActiveState(next);
    stateRef.current = next;
    onStateChange?.(next);
  };

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 220;
    let height = 44;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, Math.round(canvas.clientWidth || rect.width || 220));
      height = Math.max(36, Math.round(canvas.clientHeight || rect.height || 44));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    let rafId = 0;
    let isVisible = true;
    let time = 0;
    let last = performance.now();

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!reducedMotion) time += dt;

      ctx.clearRect(0, 0, width, height);
      const midY = height * 0.5;
      const st = stateRef.current;

      ctx.strokeStyle = theme.trace;
      ctx.lineWidth = 1.6;
      ctx.lineJoin = "round";
      ctx.beginPath();

      const samples = 110;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * width;
        const env = Math.sin(u * Math.PI);
        let yOff = 0;

        if (st === "idle") {
          yOff = Math.sin(u * Math.PI * 2 * frequency + time * 1.6) * 4 * amplitude * env;
        } else if (st === "listening") {
          yOff =
            (Math.sin(u * Math.PI * 6 * frequency - time * 5.2) * 0.65 +
              Math.sin(u * Math.PI * 11 * frequency + time * 3.4) * 0.35) *
            13 *
            amplitude *
            env;
        } else if (st === "processing") {
          // Braided dual-harmonic Lissajous fold
          yOff =
            Math.sin(u * Math.PI * 4 * frequency + time * 7.5) *
            Math.cos(u * Math.PI * 2 - time * 2.4) *
            14 *
            amplitude *
            env;
        } else {
          // 'ready' crisp single calibration pulse
          const d = u - 0.5;
          yOff = Math.exp(-d * d * 95) * Math.sin(d * 24) * 14 * amplitude;
        }

        const y = midY + yOff;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      rafId = reducedMotion ? 0 : requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && isVisible) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) start();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);
    start();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [surface, amplitude, frequency, theme]);

  return (
    <div
      ref={hostRef}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.ink,
        boxShadow: theme.wellShadow,
      }}
      className={`flex w-full max-w-xl flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-3.5 select-none ${className}`}
    >
      <div className="h-11 min-w-[160px] flex-1">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      <div className="flex items-center gap-3.5">
        {STATES.map((s) => {
          const active = activeState === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => selectState(s)}
              style={{ color: active ? theme.ink : theme.muted }}
              className="cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors"
            >
              {active ? `[${s}]` : s}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default OscilloscopeStateBar;
