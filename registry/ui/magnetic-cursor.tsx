"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type MagneticCursorVariant =
  | "minimal-ring"
  | "ink-halo"
  | "amber-focus"
  | "emerald-dot"
  | string;

export interface MagneticCursorProps {
  variant?: MagneticCursorVariant;
  targetSelector?: string;
  cursorColor?: string;
  size?: number;
  dotSize?: number;
  hideDefaultCursor?: boolean;
  container?: React.RefObject<HTMLElement | null> | HTMLElement | null;
  children?: React.ReactNode;
  className?: string;
}

const VARIANT_COLORS: Record<string, string> = {
  "minimal-ring": "#FFFFFF",
  "ink-halo": "#E4E4E7",
  "amber-focus": "#FCD34D",
  "emerald-dot": "#6EE7B7",
};

export function MagneticCursor({
  variant = "minimal-ring",
  targetSelector = ".cursor-target",
  cursorColor,
  size = 34,
  dotSize = 5,
  hideDefaultCursor = true,
  container,
  children,
  className,
}: MagneticCursorProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const ringRef = React.useRef<HTMLDivElement>(null);
  const dotRef = React.useRef<HTMLDivElement>(null);
  const resolvedColor =
    cursorColor || VARIANT_COLORS[variant] || VARIANT_COLORS["minimal-ring"];

  React.useEffect(() => {
    const scopeEl =
      (container && "current" in container ? container.current : container) ||
      wrapperRef.current;
    if (!scopeEl) return;

    const pointer = { x: scopeEl.offsetWidth / 2, y: scopeEl.offsetHeight / 2, inside: false };
    const ring = { x: pointer.x, y: pointer.y, w: size, h: size, r: size / 2 };
    let targetEl: HTMLElement | null = null;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const rect = scopeEl.getBoundingClientRect();

      let gx = pointer.x;
      let gy = pointer.y;
      let gw = size;
      let gh = size;
      let gr = size / 2;

      if (targetEl && pointer.inside) {
        const tr = targetEl.getBoundingClientRect();
        const cx = tr.left - rect.left + tr.width / 2;
        const cy = tr.top - rect.top + tr.height / 2;
        gx = cx + (pointer.x - cx) * 0.14;
        gy = cy + (pointer.y - cy) * 0.14;
        gw = tr.width + 12;
        gh = tr.height + 12;
        gr = (parseFloat(getComputedStyle(targetEl).borderTopLeftRadius) || 12) + 6;
      }

      ring.x += (gx - ring.x) * 0.18;
      ring.y += (gy - ring.y) * 0.18;
      ring.w += (gw - ring.w) * 0.2;
      ring.h += (gh - ring.h) * 0.2;
      ring.r += (gr - ring.r) * 0.2;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x.toFixed(1)}px, ${ring.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        ringRef.current.style.width = `${ring.w.toFixed(1)}px`;
        ringRef.current.style.height = `${ring.h.toFixed(1)}px`;
        ringRef.current.style.borderRadius = `${ring.r.toFixed(1)}px`;
        ringRef.current.style.opacity = pointer.inside ? "1" : "0";
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointer.x.toFixed(1)}px, ${pointer.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = pointer.inside && !targetEl ? "1" : "0";
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = scopeEl.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside = true;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const found = (el?.closest?.(targetSelector) as HTMLElement) || null;
      targetEl = found && scopeEl.contains(found) ? found : null;
    };

    const onLeave = () => {
      pointer.inside = false;
      targetEl = null;
    };

    scopeEl.addEventListener("pointermove", onMove, { passive: true });
    scopeEl.addEventListener("pointerleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      scopeEl.removeEventListener("pointermove", onMove);
      scopeEl.removeEventListener("pointerleave", onLeave);
    };
  }, [container, targetSelector, size]);

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative w-full h-full overflow-hidden",
        hideDefaultCursor && "cursor-none",
        className
      )}
    >
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-40 border transition-opacity duration-200 mix-blend-difference"
        style={{
          borderColor: resolvedColor,
          borderWidth: 1.5,
          opacity: 0,
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-40 rounded-full transition-opacity duration-150 mix-blend-difference"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: resolvedColor,
          opacity: 0,
        }}
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default MagneticCursor;
