"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/utils";

export type NotchedCorner =
  | "top-right"
  | "top-left"
  | "bottom-right"
  | "bottom-left";

export interface NotchedCornerCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  description?: React.ReactNode;
  corner?: NotchedCorner;
  circleDistance?: number;
  circleSize?: number;
  notchGap?: number;
  cornerRadius?: number;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  variant?: "minimal" | "elevated" | "accent";
}

const fmt = (n: number) => Number(n.toFixed(2));

/**
 * Builds an exact G1-continuous SVG path for a rounded rectangle with one
 * concave circular corner cutout filleted tangentially onto both adjacent edges.
 *
 * Every arc-to-line and arc-to-arc junction has collinear circle centers,
 * eliminating kinks at any circleDistance, circleSize, notchGap, or cornerRadius.
 */
function buildNotchedPath(
  w: number,
  h: number,
  r: number,
  corner: NotchedCorner,
  d: number,
  cutR: number
): string {
  const safeR = Math.max(4, Math.min(r, w / 3, h / 3));
  // Shoulder fillet radius: tangent to straight edge and externally tangent to cutout circle
  const maxSpan = Math.min(w, h) - safeR - 6;
  let rf = Math.min(safeR, 18, Math.max(6, cutR * 0.45));

  // Solve (uf - d)^2 + (rf - d)^2 = (cutR + rf)^2
  const sumR = cutR + rf;
  const dy = rf - d;

  // If the circle is pushed so far inward that it doesn't reach the edge + fillet,
  // fall back cleanly to a standard rounded rectangle.
  if (Math.abs(dy) >= sumR - 0.5) {
    return [
      `M ${fmt(safeR)} 0`,
      `L ${fmt(w - safeR)} 0`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w)} ${fmt(safeR)}`,
      `L ${fmt(w)} ${fmt(h - safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w - safeR)} ${fmt(h)}`,
      `L ${fmt(safeR)} ${fmt(h)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 0 ${fmt(h - safeR)}`,
      `L 0 ${fmt(safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(safeR)} 0`,
      "Z",
    ].join(" ");
  }

  let uf = d + Math.sqrt(sumR * sumR - dy * dy);
  if (uf > maxSpan) {
    rf = Math.max(4, rf * 0.5);
    const s2 = cutR + rf;
    const dy2 = rf - d;
    uf = d + Math.sqrt(Math.max(1, s2 * s2 - dy2 * dy2));
  }

  const totalR = cutR + rf;
  // Exact collinear-center tangency point in local corner coords (u, v):
  // Shoulder 1 center = (uf, rf), Cutout center = (d, d)
  const tu = (d * rf + uf * cutR) / totalR;
  const tv = (d * rf + rf * cutR) / totalR;

  // Concave arc exceeds 180 deg only when (d - rf) > (cutR + rf) / sqrt(2)
  const largeArc = d - rf > totalR * Math.SQRT1_2 ? 1 : 0;

  if (corner === "top-right") {
    return [
      `M ${fmt(safeR)} 0`,
      `L ${fmt(w - uf)} 0`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(w - tu)} ${fmt(tv)}`,
      `A ${fmt(cutR)} ${fmt(cutR)} 0 ${largeArc} 0 ${fmt(w - tv)} ${fmt(tu)}`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(w)} ${fmt(uf)}`,
      `L ${fmt(w)} ${fmt(h - safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w - safeR)} ${fmt(h)}`,
      `L ${fmt(safeR)} ${fmt(h)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 0 ${fmt(h - safeR)}`,
      `L 0 ${fmt(safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(safeR)} 0`,
      "Z",
    ].join(" ");
  }

  if (corner === "top-left") {
    return [
      `M ${fmt(uf)} 0`,
      `L ${fmt(w - safeR)} 0`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w)} ${fmt(safeR)}`,
      `L ${fmt(w)} ${fmt(h - safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w - safeR)} ${fmt(h)}`,
      `L ${fmt(safeR)} ${fmt(h)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 0 ${fmt(h - safeR)}`,
      `L 0 ${fmt(uf)}`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(tv)} ${fmt(tu)}`,
      `A ${fmt(cutR)} ${fmt(cutR)} 0 ${largeArc} 0 ${fmt(tu)} ${fmt(tv)}`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(uf)} 0`,
      "Z",
    ].join(" ");
  }

  if (corner === "bottom-right") {
    return [
      `M ${fmt(safeR)} 0`,
      `L ${fmt(w - safeR)} 0`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w)} ${fmt(safeR)}`,
      `L ${fmt(w)} ${fmt(h - uf)}`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(w - tv)} ${fmt(h - tu)}`,
      `A ${fmt(cutR)} ${fmt(cutR)} 0 ${largeArc} 0 ${fmt(w - tu)} ${fmt(h - tv)}`,
      `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(w - uf)} ${fmt(h)}`,
      `L ${fmt(safeR)} ${fmt(h)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 0 ${fmt(h - safeR)}`,
      `L 0 ${fmt(safeR)}`,
      `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(safeR)} 0`,
      "Z",
    ].join(" ");
  }

  // bottom-left
  return [
    `M ${fmt(safeR)} 0`,
    `L ${fmt(w - safeR)} 0`,
    `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w)} ${fmt(safeR)}`,
    `L ${fmt(w)} ${fmt(h - safeR)}`,
    `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(w - safeR)} ${fmt(h)}`,
    `L ${fmt(uf)} ${fmt(h)}`,
    `A ${fmt(rf)} ${fmt(rf)} 0 0 1 ${fmt(tu)} ${fmt(h - tv)}`,
    `A ${fmt(cutR)} ${fmt(cutR)} 0 ${largeArc} 0 ${fmt(tv)} ${fmt(h - tu)}`,
    `A ${fmt(rf)} ${fmt(rf)} 0 0 1 0 ${fmt(h - uf)}`,
    `L 0 ${fmt(safeR)}`,
    `A ${fmt(safeR)} ${fmt(safeR)} 0 0 1 ${fmt(safeR)} 0`,
    "Z",
  ].join(" ");
}

export function NotchedCornerCard({
  title = "Precision Surface",
  subtitle = "Dynamic Cutout",
  description = "Move the circular tick to any corner and adjust its distance to reshape the card cutout in real time.",
  corner = "top-right",
  circleDistance = 6,
  circleSize = 40,
  notchGap = 8,
  cornerRadius = 22,
  checked: controlledChecked,
  defaultChecked = true,
  onCheckedChange,
  variant = "minimal",
  className,
  children,
  ...props
}: NotchedCornerCardProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ w: 340, h: 176 });
  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState(defaultChecked);
  const clipId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const isChecked =
    controlledChecked !== undefined ? controlledChecked : uncontrolledChecked;

  const toggleChecked = () => {
    const next = !isChecked;
    if (controlledChecked === undefined) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
  };

  React.useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      // Use unscaled CSS layout dimensions so clipPath aligns even inside CSS-scaled thumbnails
      const nextW = el.offsetWidth;
      const nextH = el.offsetHeight;
      if (nextW > 0 && nextH > 0) {
        setSize((prev) =>
          Math.abs(prev.w - nextW) < 0.5 && Math.abs(prev.h - nextH) < 0.5
            ? prev
            : { w: nextW, h: nextH }
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rCircle = circleSize / 2;
  const d = circleDistance + rCircle;
  const cx =
    corner === "top-right" || corner === "bottom-right"
      ? size.w - d
      : d;
  const cy =
    corner === "top-left" || corner === "top-right"
      ? d
      : size.h - d;

  const cutR = rCircle + notchGap;
  const pathData = buildNotchedPath(
    size.w,
    size.h,
    cornerRadius,
    corner,
    d,
    cutR
  );

  const isTop = corner === "top-left" || corner === "top-right";
  const isLeft = corner === "top-left" || corner === "bottom-left";

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full max-w-sm select-none", className)}
      {...props}
    >
      {/* SVG Background + Crisp Anti-Aliased Border (avoids CSS clip-path jaggedness) */}
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        fill="none"
        shapeRendering="geometricPrecision"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={`notched-inner-${clipId}`}>
            <path d={pathData} />
          </clipPath>
        </defs>
        <path
          d={pathData}
          fill={
            variant === "elevated" || variant === "accent"
              ? "var(--surface-elevated)"
              : "var(--surface-secondary)"
          }
          fillOpacity={variant === "minimal" ? 0.85 : 1}
        />
        <path
          d={pathData}
          clipPath={`url(#notched-inner-${clipId})`}
          stroke={
            variant === "accent" && isChecked
              ? "var(--accent-green)"
              : "var(--border)"
          }
          strokeOpacity={variant === "accent" && isChecked ? 0.65 : 1}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Content Layer */}
      <div
        className={cn(
          "relative z-[1] w-full p-6",
          variant === "elevated" && "drop-shadow-sm"
        )}
      >
        <div
          className={cn(
            "space-y-2.5",
            isTop && (isLeft ? "pl-12" : "pr-12"),
            !isTop && "pb-9"
          )}
        >
          {subtitle && (
            <span className="inline-block font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
              {subtitle}
            </span>
          )}
          {title && (
            <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>

      {/* Corner Circle Tick Button */}
      <button
        type="button"
        role="checkbox"
        aria-checked={isChecked}
        aria-label="Toggle corner selection"
        onClick={toggleChecked}
        style={{
          width: circleSize,
          height: circleSize,
          left: cx - rCircle,
          top: cy - rCircle,
        }}
        className={cn(
          "absolute z-10 flex items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer active:scale-95",
          isChecked
            ? variant === "accent"
              ? "bg-[var(--accent-green)] border-[var(--accent-green)] text-black shadow-sm"
              : "bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-main)] shadow-sm"
            : "bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
        )}
      >
        <Check
          className={cn(
            "transition-transform duration-200",
            isChecked ? "scale-100 opacity-100" : "scale-75 opacity-40"
          )}
          style={{ width: circleSize * 0.42, height: circleSize * 0.42 }}
          strokeWidth={2.4}
        />
      </button>
    </div>
  );
}

export default NotchedCornerCard;
