"use client";

import * as React from "react";

export type MagneticGlyphTheme = "nocturne" | "alabaster" | "mist" | "parchment";
export type GlyphFieldMode = "compass" | "tangent" | "wave";

export interface MagneticGlyphFieldProps {
  theme?: MagneticGlyphTheme;
  defaultMode?: GlyphFieldMode;
  cols?: number;
  rows?: number;
  height?: number;
  className?: string;
}

const THEMES: Record<
  MagneticGlyphTheme,
  {
    surface: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    shadow: string;
  }
> = {
  nocturne: {
    surface: "#151513",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

function shortestAngleDiff(target: number, current: number) {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function MagneticGlyphField({
  theme = "nocturne",
  defaultMode = "compass",
  cols = 12,
  rows = 6,
  height = 300,
  className = "",
}: MagneticGlyphFieldProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;

  const [mode, setMode] = React.useState<GlyphFieldMode>(defaultMode);
  const modeRef = React.useRef<GlyphFieldMode>(defaultMode);
  const paletteRef = React.useRef(palette);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pointerRef = React.useRef({ x: -999, y: -999, active: false });
  const ripplesRef = React.useRef<
    Array<{ x: number; y: number; radius: number; alpha: number }>
  >([]);

  React.useEffect(() => {
    setMode(defaultMode);
    modeRef.current = defaultMode;
  }, [defaultMode]);

  React.useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  React.useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    const glyphs: Array<{ r: number; c: number; angle: number; vel: number; len: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        glyphs.push({ r, c, angle: 0, vel: 0, len: 14 });
      }
    }

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const resizeField = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      const logicalW = stage.clientWidth || rect.width;
      canvas.width = Math.max(1, Math.floor(logicalW * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const step = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const rect = canvas.getBoundingClientRect();
      const w = canvas.clientWidth || rect.width;
      const h = canvas.clientHeight || rect.height;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);

        const { ink, accent } = paletteRef.current;
        const ripples = ripplesRef.current;
        const pointer = pointerRef.current;
        const activeMode = modeRef.current;

        for (let i = ripples.length - 1; i >= 0; i--) {
          ripples[i].radius += 260 * dt;
          ripples[i].alpha -= 0.9 * dt;
          if (ripples[i].alpha <= 0) ripples.splice(i, 1);
        }

        const padX = Math.min(56, w * 0.1);
        const padY = Math.min(48, h * 0.16);
        const cellW = cols > 1 ? (w - padX * 2) / (cols - 1) : 0;
        const cellH = rows > 1 ? (h - padY * 2) / (rows - 1) : 0;

        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          const gx = padX + g.c * cellW;
          const gy = padY + g.r * cellH;

          let targetAngle = 0;
          let proximity = 0;

          if (activeMode === "wave") {
            targetAngle = Math.sin(now * 0.0018 + g.c * 0.45 + g.r * 0.35) * 0.85;
          }

          if (pointer.active) {
            const dx = pointer.x - gx;
            const dy = pointer.y - gy;
            const dist = Math.hypot(dx, dy);
            proximity = Math.max(0, 1 - dist / 210);

            if (activeMode === "compass") {
              targetAngle = Math.atan2(dy, dx);
            } else if (activeMode === "tangent") {
              targetAngle = Math.atan2(dy, dx) + Math.PI / 2;
            } else if (activeMode === "wave") {
              targetAngle += Math.atan2(dy, dx) * proximity * 0.55;
            }
          }

          let rippleBoost = 0;
          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const d = Math.hypot(gx - rp.x, gy - rp.y);
            const band = Math.max(0, 1 - Math.abs(d - rp.radius) / 52);
            if (band > 0) {
              rippleBoost += band * rp.alpha;
              targetAngle += band * rp.alpha * 1.1;
            }
          }

          const diff = shortestAngleDiff(targetAngle, g.angle);
          if (reducedMotion) {
            g.angle = targetAngle;
          } else {
            g.vel = (g.vel + diff * 120 * dt) * Math.exp(-10 * dt);
            g.angle += g.vel * dt;
          }

          const targetLen = 13 + proximity * 10 + rippleBoost * 9;
          g.len += (targetLen - g.len) * 0.18;

          const half = g.len / 2;
          const cos = Math.cos(g.angle);
          const sin = Math.sin(g.angle);

          ctx.beginPath();
          ctx.moveTo(gx - cos * half, gy - sin * half);
          ctx.lineTo(gx + cos * half, gy + sin * half);
          ctx.lineWidth = 1.25;
          ctx.lineCap = "round";
          const highlight = Math.min(1, proximity + rippleBoost);
          ctx.strokeStyle = highlight > 0.45 ? accent : ink;
          ctx.globalAlpha = 0.28 + highlight * 0.72;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const ro = new ResizeObserver(resizeField);
    ro.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(stage);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resizeField();
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cols, rows, height]);

  const handleSelectMode = (nextMode: GlyphFieldMode) => {
    setMode(nextMode);
    modeRef.current = nextMode;
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = (canvas.clientWidth || 1) / (rect.width || 1);
        const scaleY = (canvas.clientHeight || 1) / (rect.height || 1);
        pointerRef.current.x = (e.clientX - rect.left) * scaleX;
        pointerRef.current.y = (e.clientY - rect.top) * scaleY;
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = (canvas.clientWidth || 1) / (rect.width || 1);
        const scaleY = (canvas.clientHeight || 1) / (rect.height || 1);
        ripplesRef.current.push({
          x: (e.clientX - rect.left) * scaleX,
          y: (e.clientY - rect.top) * scaleY,
          radius: 0,
          alpha: 1,
        });
      }}
      className={`relative w-full cursor-crosshair overflow-hidden rounded-xl border select-none touch-pan-y transition-colors duration-300 ${className}`}
      style={{
        height: `${height}px`,
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div
        role="group"
        aria-label="Vector field mode"
        className="absolute top-3.5 right-4 z-[3] inline-flex items-center gap-0.5 rounded-full border p-0.5 backdrop-blur-md"
        style={{
          borderColor: palette.border,
          backgroundColor: palette.surface,
        }}
      >
        {(
          [
            { id: "compass", label: "Compass" },
            { id: "tangent", label: "Tangent" },
            { id: "wave", label: "Wave" },
          ] as const
        ).map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectMode(item.id);
              }}
              className="rounded-full px-2.5 py-1 font-mono text-[10.5px] transition-colors duration-200 cursor-pointer"
              style={{
                backgroundColor: active ? palette.ink : "transparent",
                color: active ? palette.surface : palette.muted,
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <canvas ref={canvasRef} className="block h-full w-full" />

      <span
        className="pointer-events-none absolute bottom-3.5 left-4.5 font-mono text-[10px]"
        style={{ color: palette.muted }}
      >
        Move pointer to align · Click to send radial ripple
      </span>
    </div>
  );
}

export default MagneticGlyphField;
