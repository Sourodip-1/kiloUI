"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type NeonRibbonVariant =
  | "obsidian-ink"
  | "cobalt-silk"
  | "amber-chalk"
  | "emerald-wash"
  | string;

export interface NeonRibbonCursorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NeonRibbonVariant;
  primaryColor?: string;
  secondaryColor?: string;
  ribbonWidth?: number;
  trailLength?: number;
  tension?: number;
  glow?: number;
  waveSpeed?: number;
  clickBurst?: boolean;
}

const PRESETS: Record<string, { primary: string; secondary: string }> = {
  "obsidian-ink": { primary: "#F4F4F5", secondary: "#71717A" },
  "cobalt-silk": { primary: "#93C5FD", secondary: "#3B82F6" },
  "amber-chalk": { primary: "#FDE68A", secondary: "#D97706" },
  "emerald-wash": { primary: "#A7F3D0", secondary: "#10B981" },
};

interface RibbonNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export function NeonRibbonCursor({
  className,
  variant = "obsidian-ink",
  primaryColor,
  secondaryColor,
  ribbonWidth = 14,
  trailLength = 26,
  tension = 0.28,
  glow = 0.35,
  waveSpeed = 1,
  clickBurst = true,
  children,
  ...props
}: NeonRibbonCursorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const preset = PRESETS[variant] ?? PRESETS["obsidian-ink"];
  const headColor = primaryColor || preset.primary;
  const tailColor = secondaryColor || preset.secondary;

  const pointerRef = React.useRef({
    x: 0,
    y: 0,
    hasMoved: false,
    pulse: 0,
  });

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const maxNodes = Math.max(10, Math.min(60, trailLength));
    const nodes: RibbonNode[] = Array.from({ length: maxNodes }, () => ({
      x: w * 0.5,
      y: h * 0.5,
      vx: 0,
      vy: 0,
      life: 1,
    }));

    let rafId = 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const t = ((now - t0) / 1000) * waveSpeed;

      let tx = pointerRef.current.x;
      let ty = pointerRef.current.y;
      if (!pointerRef.current.hasMoved) {
        tx = w * (0.5 + 0.24 * Math.sin(t * 1.1));
        ty = h * (0.5 + 0.16 * Math.sin(t * 2.2));
      }

      pointerRef.current.pulse *= 0.92;

      // Spring-follow head node
      const k = Math.max(0.08, Math.min(0.65, tension));
      nodes[0].x += (tx - nodes[0].x) * k;
      nodes[0].y += (ty - nodes[0].y) * k;

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        curr.x += (prev.x - curr.x) * (k * 1.35);
        curr.y += (prev.y - curr.y) * (k * 1.35);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (glow > 0.02) {
        ctx.shadowColor = headColor;
        ctx.shadowBlur = Math.min(24, glow * 26);
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 0; i < nodes.length - 1; i++) {
        const p0 = nodes[i];
        const p1 = nodes[i + 1];
        const progress = 1 - i / (nodes.length - 1);
        const speed = Math.hypot(p0.x - p1.x, p0.y - p1.y);
        const width =
          Math.max(1, ribbonWidth * progress * (0.55 + Math.min(0.85, speed * 0.025))) *
          (1 + pointerRef.current.pulse * 0.6);

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = i < nodes.length * 0.35 ? headColor : tailColor;
        ctx.globalAlpha = Math.pow(progress, 1.35) * 0.88;
        ctx.lineWidth = width;
        ctx.stroke();
      }

      // Subtle nib dot at the head
      ctx.beginPath();
      ctx.arc(nodes[0].x, nodes[0].y, Math.max(2, ribbonWidth * 0.22), 0, Math.PI * 2);
      ctx.fillStyle = headColor;
      ctx.globalAlpha = 0.95;
      ctx.fill();

      ctx.restore();
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [headColor, tailColor, ribbonWidth, trailLength, tension, glow, waveSpeed]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
        pointerRef.current.hasMoved = true;
      }}
      onPointerDown={() => {
        if (clickBurst) {
          pointerRef.current.pulse = 1;
        }
      }}
      className={cn("relative w-full h-full overflow-hidden", className)}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default NeonRibbonCursor;
