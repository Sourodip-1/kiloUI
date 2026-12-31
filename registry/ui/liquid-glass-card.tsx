"use client";

import * as React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

export type LiquidGlassBlurIntensity = "none" | "sm" | "md" | "lg" | "xl";
export type LiquidGlassDepth = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type LiquidGlassTone = "smoked" | "crystal" | "clear";

export interface LiquidGlassCardProps
  extends Omit<
    HTMLMotionProps<"div">,
    "children" | "className" | "style" | "drag" | "onClick"
  > {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Enable elastic drag-to-pull interaction that springs back to rest. */
  draggable?: boolean;
  /** Click anywhere non-interactive to spring between collapsed and expanded sizes. */
  expandable?: boolean;
  /** Controlled expanded state (optional). */
  expanded?: boolean;
  /** Callback fired when expanded state toggles. */
  onExpandedChange?: (expanded: boolean) => void;
  width?: string;
  height?: string;
  expandedWidth?: string;
  expandedHeight?: string;
  /** Backdrop blur strength. */
  blurIntensity?: LiquidGlassBlurIntensity;
  /** Inner glass bevel rim highlight intensity. */
  shadowIntensity?: LiquidGlassDepth;
  /** Outer atmospheric drop shadow & soft halo glow intensity. */
  glowIntensity?: LiquidGlassDepth;
  /** Tint surface preset calibrated for bright skies, dark scenes, or ultra-clear glass. */
  tone?: LiquidGlassTone;
  /** Apply lightweight single-octave SVG refraction on Chromium (disable over animated canvases for 120 FPS). */
  refract?: boolean;
  /** Refraction displacement strength (0 to 90). Keep modest (14–28) for optical edge bending. */
  refractScale?: number;
  /** Corner radius CSS value. */
  borderRadius?: string;
  /** Render directional top-left specular sheen highlight. */
  specular?: boolean;
  /** Optional click handler (called when not swallowed by drag). */
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const BLUR_PX: Record<LiquidGlassBlurIntensity, number> = {
  none: 0,
  sm: 8,
  md: 14,
  lg: 18,
  xl: 26,
};

const INNER_RIM_STYLES: Record<LiquidGlassDepth, string> = {
  none: "inset 0 0 0 0 rgba(255,255,255,0)",
  xs: "inset 0 1px 0 0 rgba(255,255,255,0.28), inset 1px 0 0 0 rgba(255,255,255,0.12), inset 0 -1px 0 0 rgba(255,255,255,0.08)",
  sm: "inset 0 1px 0 0 rgba(255,255,255,0.38), inset 1px 0 0 0 rgba(255,255,255,0.18), inset -1px -1px 0 0 rgba(255,255,255,0.1), inset 0 0 18px rgba(255,255,255,0.04)",
  md: "inset 0 1.2px 0 0 rgba(255,255,255,0.5), inset 1px 0 0 0 rgba(255,255,255,0.24), inset -1px -1px 1px 0 rgba(255,255,255,0.14), inset 0 0 24px rgba(255,255,255,0.06)",
  lg: "inset 0 1.5px 0 0 rgba(255,255,255,0.58), inset 1.5px 0 0 0 rgba(255,255,255,0.28), inset -1.5px -1.5px 2px 0 rgba(255,255,255,0.18), inset 0 0 28px rgba(255,255,255,0.08)",
  xl: "inset 0 2px 1px 0 rgba(255,255,255,0.66), inset 2px 0 1px 0 rgba(255,255,255,0.32), inset -2px -2px 3px 0 rgba(255,255,255,0.22), inset 0 0 34px rgba(255,255,255,0.1)",
  "2xl":
    "inset 0 2.5px 2px 0 rgba(255,255,255,0.74), inset 2px 0 2px 0 rgba(255,255,255,0.38), inset -2px -2px 4px 0 rgba(255,255,255,0.26), inset 0 0 42px rgba(255,255,255,0.12)",
};

const OUTER_GLOW_STYLES: Record<LiquidGlassDepth, string> = {
  none: "0 2px 8px rgba(0,0,0,0.06)",
  xs: "0 8px 24px rgba(6,12,20,0.14), 0 1px 2px rgba(0,0,0,0.12)",
  sm: "0 12px 32px rgba(6,12,20,0.2), 0 2px 6px rgba(0,0,0,0.12), 0 0 22px rgba(255,255,255,0.06)",
  md: "0 16px 40px rgba(6,12,20,0.26), 0 2px 8px rgba(0,0,0,0.16), 0 0 30px rgba(255,255,255,0.1)",
  lg: "0 20px 50px rgba(6,12,20,0.32), 0 4px 12px rgba(0,0,0,0.18), 0 0 38px rgba(255,255,255,0.14)",
  xl: "0 24px 60px rgba(6,12,20,0.36), 0 6px 16px rgba(0,0,0,0.22), 0 0 46px rgba(255,255,255,0.18)",
  "2xl":
    "0 28px 72px rgba(6,12,20,0.42), 0 8px 20px rgba(0,0,0,0.26), 0 0 58px rgba(255,255,255,0.22)",
};

const TONE_SURFACE: Record<
  LiquidGlassTone,
  { bg: string; border: string; sheen: string; text: string }
> = {
  smoked: {
    bg: "linear-gradient(150deg, rgba(16, 25, 35, 0.48) 0%, rgba(11, 18, 26, 0.36) 55%, rgba(15, 23, 33, 0.46) 100%)",
    border: "rgba(255, 255, 255, 0.24)",
    sheen:
      "radial-gradient(120% 85% at 14% 0%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0) 70%)",
    text: "text-white",
  },
  crystal: {
    bg: "linear-gradient(150deg, rgba(255, 255, 255, 0.58) 0%, rgba(240, 246, 252, 0.38) 55%, rgba(255, 255, 255, 0.5) 100%)",
    border: "rgba(255, 255, 255, 0.68)",
    sheen:
      "radial-gradient(120% 85% at 14% 0%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0) 72%)",
    text: "text-slate-900",
  },
  clear: {
    bg: "linear-gradient(150deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 60%, rgba(255, 255, 255, 0.14) 100%)",
    border: "rgba(255, 255, 255, 0.3)",
    sheen:
      "radial-gradient(110% 80% at 12% 0%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 72%)",
    text: "text-white",
  },
};

function subscribeNoop() {
  return () => undefined;
}

function getSvgBackdropSnapshot(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent;
  const isChromium =
    /(Chrome|Chromium|Edg)\//.test(ua) && !/OPR\//.test(ua)
      ? true
      : /OPR\//.test(ua);
  const cssSupports =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("backdrop-filter", "url(#x)");
  return isChromium && cssSupports;
}

function useCanSvgBackdropFilter(): boolean {
  return React.useSyncExternalStore(
    subscribeNoop,
    getSvgBackdropSnapshot,
    () => false
  );
}

export function LiquidGlassCard({
  children,
  className,
  style,
  draggable = true,
  expandable = false,
  expanded: controlledExpanded,
  onExpandedChange,
  width,
  height,
  expandedWidth,
  expandedHeight,
  blurIntensity = "lg",
  shadowIntensity = "md",
  glowIntensity = "sm",
  tone = "smoked",
  refract = false,
  refractScale = 22,
  borderRadius = "24px",
  specular = true,
  onClick,
  ...props
}: LiquidGlassCardProps) {
  const rawId = React.useId();
  const filterId = `kg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const prefersReducedMotion = useReducedMotion();
  const canSvgRefract = useCanSvgBackdropFilter();
  const [internalExpanded, setInternalExpanded] = React.useState(false);

  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  const effectiveDrag = draggable && !prefersReducedMotion;
  const clampedScale = Math.max(0, Math.min(90, refractScale));
  const useRefract = refract && canSvgRefract && clampedScale > 0;

  const blurPx = BLUR_PX[blurIntensity];
  const toneTokens = TONE_SURFACE[tone];

  const backdropValue = React.useMemo(() => {
    const parts: string[] = [];
    if (useRefract) parts.push(`url(#${filterId})`);
    if (blurPx > 0) parts.push(`blur(${blurPx}px)`);
    parts.push(tone === "crystal" ? "saturate(1.55) brightness(1.06)" : "saturate(1.48)");
    return parts.join(" ");
  }, [blurPx, filterId, tone, useRefract]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (!expandable) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button, input, select, textarea, [role='button']")) {
      return;
    }
    const next = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const variants = expandable
    ? {
        collapsed: {
          width: width ?? "auto",
          height: height ?? "auto",
          transition: prefersReducedMotion
            ? { duration: 0.01 }
            : { type: "spring" as const, stiffness: 280, damping: 26, mass: 0.85 },
        },
        expanded: {
          width: expandedWidth ?? width ?? "auto",
          height: expandedHeight ?? height ?? "auto",
          transition: prefersReducedMotion
            ? { duration: 0.01 }
            : { type: "spring" as const, stiffness: 260, damping: 24, mass: 0.9 },
        },
      }
    : undefined;

  return (
    <>
      {useRefract && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none fixed left-0 top-0 opacity-0"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              x="-6%"
              y="-6%"
              width="112%"
              height="112%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.009 0.015"
                numOctaves="1"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={clampedScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <motion.div
        {...props}
        variants={variants}
        animate={expandable ? (isExpanded ? "expanded" : "collapsed") : undefined}
        drag={effectiveDrag}
        dragConstraints={
          effectiveDrag ? { left: 0, right: 0, top: 0, bottom: 0 } : undefined
        }
        dragElastic={effectiveDrag ? 0.24 : undefined}
        dragTransition={
          effectiveDrag
            ? { bounceStiffness: 340, bounceDamping: 22, power: 0.25 }
            : undefined
        }
        whileDrag={effectiveDrag ? { scale: 1.02 } : undefined}
        whileHover={
          !prefersReducedMotion && (effectiveDrag || expandable)
            ? { scale: 1.008 }
            : undefined
        }
        whileTap={
          !prefersReducedMotion && (effectiveDrag || expandable)
            ? { scale: 0.988 }
            : undefined
        }
        onClick={handleClick}
        className={cn(
          "relative overflow-hidden isolate",
          toneTokens.text,
          effectiveDrag && "cursor-grab active:cursor-grabbing",
          expandable && !effectiveDrag && "cursor-pointer",
          className
        )}
        style={{
          borderRadius,
          border: `1px solid ${toneTokens.border}`,
          boxShadow: OUTER_GLOW_STYLES[glowIntensity],
          ...(width && !expandable ? { width } : {}),
          ...(height && !expandable ? { height } : {}),
          ...style,
        }}
      >
        {/* Optical Backdrop Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            borderRadius,
            backdropFilter: backdropValue,
            WebkitBackdropFilter: backdropValue,
            background: toneTokens.bg,
          }}
        />

        {/* Directional Specular Sheen */}
        {specular && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              borderRadius,
              background: toneTokens.sheen,
            }}
          />
        )}

        {/* Inner Bevel Rim Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            borderRadius,
            boxShadow: INNER_RIM_STYLES[shadowIntensity],
          }}
        />

        {/* Content */}
        <div className="relative z-30 h-full">{children}</div>
      </motion.div>
    </>
  );
}

export default LiquidGlassCard;
