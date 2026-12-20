"use client";

import * as React from "react";

export type ReflowSurface = "alabaster" | "clay" | "obsidian" | "slate";

export interface ObstacleReflowEditorialProps {
  surface?: ReflowSurface;
  orbRadius?: number;
  fontSize?: number;
  lineHeight?: number;
  text?: string;
  className?: string;
}

const DEFAULT_EDITORIAL_TEXT =
  "Typography in digital interfaces rarely behaves like physical ink on cotton stock. Most layouts lock words inside rigid rectangular columns that ignore everything moving around them. When text computes its own line breaks dynamically against analytic boundary intervals, words part naturally around tactile objects—yielding calm, print-grade editorial flow at full display frame rates without a single DOM layout recalculation.";

const SURFACE_PALETTES: Record<
  ReflowSurface,
  {
    bg: string;
    border: string;
    ink: string;
    muted: string;
    orbBase: string;
    orbHighlight: string;
    orbShadow: string;
    castShadow: string;
  }
> = {
  alabaster: {
    bg: "#FAF9F6",
    border: "rgba(20,20,19,0.12)",
    ink: "#141413",
    muted: "rgba(20,20,19,0.48)",
    orbBase: "#ECEAE2",
    orbHighlight: "#FFFFFF",
    orbShadow: "rgba(20,20,19,0.16)",
    castShadow: "rgba(20,20,19,0.12)",
  },
  clay: {
    bg: "#ECE8DF",
    border: "rgba(28,25,23,0.12)",
    ink: "#1C1917",
    muted: "rgba(28,25,23,0.5)",
    orbBase: "#E2DDD2",
    orbHighlight: "#FBF9F5",
    orbShadow: "rgba(28,25,23,0.22)",
    castShadow: "rgba(28,25,23,0.16)",
  },
  obsidian: {
    bg: "#111113",
    border: "rgba(255,255,255,0.10)",
    ink: "#F4F4F5",
    muted: "rgba(244,244,245,0.45)",
    orbBase: "#242429",
    orbHighlight: "#383840",
    orbShadow: "rgba(0,0,0,0.65)",
    castShadow: "rgba(0,0,0,0.45)",
  },
  slate: {
    bg: "#F1F5F9",
    border: "rgba(15,23,42,0.12)",
    ink: "#0F172A",
    muted: "rgba(15,23,42,0.48)",
    orbBase: "#E2E8F0",
    orbHighlight: "#FFFFFF",
    orbShadow: "rgba(15,23,42,0.2)",
    castShadow: "rgba(15,23,42,0.14)",
  },
};

/**
 * ObstacleReflowEditorial caches word widths via Canvas measureText() and solves
 * greedy line breaks against analytic circular obstacle intervals at 60/120fps,
 * letting users drag a matte 3D claymorphic orb directly through live paragraph copy.
 */
export function ObstacleReflowEditorial({
  surface = "alabaster",
  orbRadius = 56,
  fontSize = 16,
  lineHeight = 1.55,
  text = DEFAULT_EDITORIAL_TEXT,
  className = "",
}: ObstacleReflowEditorialProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const palette = SURFACE_PALETTES[surface];

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = host.clientWidth || 620;
    let height = host.clientHeight || 340;
    const padX = 28;
    const padY = 28;
    const fontStr = `400 ${fontSize}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;

    ctx.font = fontStr;
    let spaceW = Math.max(ctx.measureText(" ").width, fontSize * 0.28);
    let words = text
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => ({ text: w, width: ctx.measureText(w).width }));

    const orb = {
      x: width * 0.56,
      y: height * 0.48,
      tx: width * 0.56,
      ty: height * 0.48,
      dragging: false,
      dragOffX: 0,
      dragOffY: 0,
    };

    const syncSize = () => {
      width = Math.max(240, Math.round(host.clientWidth || 620));
      height = Math.max(220, Math.round(host.clientHeight || 340));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = fontStr;
      spaceW = Math.max(ctx.measureText(" ").width, fontSize * 0.28);
      words = text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ text: w, width: ctx.measureText(w).width }));
      orb.tx = Math.max(padX + orbRadius, Math.min(width - padX - orbRadius, orb.tx));
      orb.ty = Math.max(padY + orbRadius, Math.min(height - padY - orbRadius, orb.ty));
      orb.x = orb.tx;
      orb.y = orb.ty;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const lineH = fontSize * lineHeight;
      const colLeft = padX;
      const colRight = width - padX;
      const R = orbRadius + 14;
      let y = padY + fontSize;
      let wi = 0;

      ctx.font = fontStr;
      ctx.fillStyle = palette.ink;
      ctx.textBaseline = "alphabetic";

      while (wi < words.length && y < height - padY + fontSize * 0.25) {
        const lineMidY = y - fontSize * 0.35;
        const dy = Math.abs(lineMidY - orb.y);

        // Compute left/right available spans around the circular obstacle
        const segments: Array<[number, number]> = [];
        if (dy < R) {
          const halfChord = Math.sqrt(R * R - dy * dy);
          const obsL = orb.x - halfChord;
          const obsR = orb.x + halfChord;
          if (obsL - colLeft > 36) segments.push([colLeft, obsL]);
          if (colRight - obsR > 36) segments.push([obsR, colRight]);
        } else {
          segments.push([colLeft, colRight]);
        }

        for (const [segL, segR] of segments) {
          if (wi >= words.length) break;
          let cursorX = segL;
          const maxW = segR - segL;
          let lineWords: typeof words = [];
          let lineW = 0;

          while (wi < words.length) {
            const w = words[wi];
            const nextW = lineWords.length === 0 ? w.width : lineW + spaceW + w.width;
            if (nextW <= maxW || lineWords.length === 0) {
              lineWords.push(w);
              lineW = nextW;
              wi++;
              if (nextW > maxW) break;
            } else {
              break;
            }
          }

          for (let i = 0; i < lineWords.length; i++) {
            ctx.fillText(lineWords[i].text, cursorX, y);
            cursorX += lineWords[i].width + spaceW;
          }
        }
        y += lineH;
      }

      // Draw 3D matte claymorphic orb with soft directional cast shadow
      ctx.save();
      ctx.shadowColor = palette.castShadow;
      ctx.shadowBlur = 24;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 12;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orbRadius, 0, Math.PI * 2);
      ctx.fillStyle = palette.orbBase;
      ctx.fill();
      ctx.restore();

      // Inner clay rim highlight (top-left) and soft bottom-right occlusion
      ctx.save();
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orbRadius, 0, Math.PI * 2);
      ctx.clip();

      ctx.strokeStyle = palette.orbHighlight;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(orb.x + 2, orb.y + 2, orbRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = palette.orbShadow;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(orb.x - 2, orb.y - 2, orbRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    syncSize();
    draw();

    const ro = new ResizeObserver(() => {
      syncSize();
      draw();
    });
    ro.observe(host);

    let rafId = 0;
    let isVisible = true;
    let last = performance.now();

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const k = reducedMotion ? 1 : 1 - Math.exp(-15 * dt);
      orb.x += (orb.tx - orb.x) * k;
      orb.y += (orb.ty - orb.y) * k;
      draw();

      const settled =
        !orb.dragging &&
        Math.abs(orb.tx - orb.x) < 0.2 &&
        Math.abs(orb.ty - orb.y) < 0.2;

      if (!settled && !reducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        orb.x = orb.tx;
        orb.y = orb.ty;
        draw();
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && isVisible) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) draw();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const clampOrb = (x: number, y: number) => ({
      x: Math.max(padX + orbRadius, Math.min(width - padX - orbRadius, x)),
      y: Math.max(padY + orbRadius, Math.min(height - padY - orbRadius, y)),
    });

    const onDown = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (width / Math.max(1, rect.width));
      const py = (e.clientY - rect.top) * (height / Math.max(1, rect.height));
      const dist = Math.hypot(px - orb.x, py - orb.y);
      if (dist <= orbRadius + 16) {
        orb.dragging = true;
        orb.dragOffX = orb.x - px;
        orb.dragOffY = orb.y - py;
        host.setPointerCapture(e.pointerId);
      } else {
        const c = clampOrb(px, py);
        orb.tx = c.x;
        orb.ty = c.y;
      }
      wake();
    };

    const onMove = (e: PointerEvent) => {
      if (!orb.dragging) return;
      const rect = host.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (width / Math.max(1, rect.width));
      const py = (e.clientY - rect.top) * (height / Math.max(1, rect.height));
      const c = clampOrb(px + orb.dragOffX, py + orb.dragOffY);
      orb.tx = c.x;
      orb.ty = c.y;
      wake();
    };

    const onUp = (e: PointerEvent) => {
      if (!orb.dragging) return;
      orb.dragging = false;
      try {
        host.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      wake();
    };

    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
    };
  }, [surface, orbRadius, fontSize, lineHeight, text, palette]);

  return (
    <div
      ref={hostRef}
      style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      className={`relative h-[340px] w-full cursor-grab overflow-hidden rounded-2xl border select-none active:cursor-grabbing ${className}`}
    >
      <p className="sr-only">{text}</p>
      <canvas ref={canvasRef} className="block h-full w-full" />
      <span
        aria-hidden="true"
        style={{ color: palette.muted }}
        className="pointer-events-none absolute right-5 bottom-3.5 font-mono text-[10px] tracking-[0.14em] uppercase"
      >
        Drag or click to reflow
      </span>
    </div>
  );
}

export default ObstacleReflowEditorial;
