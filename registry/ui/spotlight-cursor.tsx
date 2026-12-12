"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type SpotlightVariant =
  | "warm-aperture"
  | "cool-quartz"
  | "amber-loupe"
  | "emerald-lens"
  | string;

export interface SpotlightCursorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SpotlightVariant;
  color?: string;
  radius?: number;
  falloff?: number;
  ambientDarkness?: number;
  springTension?: number;
  revealGrid?: boolean;
  specular?: boolean | number;
  pulseOnClick?: boolean;
}

const VARIANT_COLORS: Record<string, string> = {
  "warm-aperture": "#F4F1EA",
  "cool-quartz": "#E2E8F0",
  "amber-loupe": "#FDE68A",
  "emerald-lens": "#A7F3D0",
};

export function SpotlightCursor({
  className,
  variant = "warm-aperture",
  color,
  radius = 220,
  falloff = 0.65,
  ambientDarkness = 0.86,
  springTension = 0.14,
  revealGrid = true,
  specular = true,
  pulseOnClick = true,
  children,
  ...props
}: SpotlightCursorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const maskLayerRef = React.useRef<HTMLDivElement>(null);
  const ringRef = React.useRef<HTMLDivElement>(null);
  const glowColor = color || VARIANT_COLORS[variant] || VARIANT_COLORS["warm-aperture"];

  const pos = React.useRef({
    tx: 0.56,
    ty: 0.46,
    x: 0.56,
    y: 0.46,
    inside: false,
    pulse: 0,
  });

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const st = pos.current;
      if (!st.inside) {
        const t = (now - t0) / 1000;
        st.tx = 0.5 + 0.16 * Math.sin(t * 0.65);
        st.ty = 0.48 + 0.12 * Math.cos(t * 0.85);
      }

      const k = Math.max(0.05, Math.min(0.45, springTension));
      st.x += (st.tx - st.x) * k;
      st.y += (st.ty - st.y) * k;
      st.pulse *= 0.9;

      const w = el.offsetWidth || 600;
      const h = el.offsetHeight || 400;
      const cx = st.x * w;
      const cy = st.y * h;
      const r = radius * (1 + st.pulse * 0.28);

      if (maskLayerRef.current) {
        const innerStop = Math.round(falloff * 45);
        const mask = `radial-gradient(circle ${r.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, #000 ${innerStop}%, rgba(0,0,0,0.45) 68%, transparent 100%)`;
        maskLayerRef.current.style.maskImage = mask;
        maskLayerRef.current.style.webkitMaskImage = mask;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1 + st.pulse * 0.15).toFixed(3)})`;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [radius, falloff, springTension]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pos.current.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
        pos.current.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
        pos.current.inside = true;
      }}
      onPointerLeave={() => {
        pos.current.inside = false;
      }}
      onPointerDown={() => {
        if (pulseOnClick) pos.current.pulse = 1;
      }}
      className={cn("relative w-full h-full overflow-hidden", className)}
      {...props}
    >
      {/* Dimmed ambient base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: `rgba(6, 7, 10, ${ambientDarkness})`,
        }}
      />

      {/* Revealed architectural dot-matrix / optical surface inside aperture */}
      <div
        ref={maskLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: revealGrid
            ? `radial-gradient(${glowColor}38 1px, transparent 1px)`
            : undefined,
          backgroundSize: revealGrid ? "22px 22px" : undefined,
          backgroundColor: `${glowColor}0A`,
        }}
      />

      {/* Delicate optical lens ring */}
      {Boolean(specular) && (
        <div
          ref={ringRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-full border"
          style={{
            width: Math.round(radius * 0.42),
            height: Math.round(radius * 0.42),
            borderColor: `${glowColor}2E`,
            boxShadow: `0 0 28px ${glowColor}14`,
            opacity: typeof specular === "number" ? Math.max(0, Math.min(1, specular)) : 1,
          }}
        />
      )}

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default SpotlightCursor;
