"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type KineticFlipAxis = "x" | "y" | "diagonal";
export type KineticFlipSplit = "characters" | "words";
export type KineticFlipTrigger = "hover" | "auto" | "inView" | "manual";
export type KineticFlipDirection = "ltr" | "rtl" | "center";

export interface KineticFlipTextProps {
  /** Front face text to display and split. */
  text: string;
  /** Optional back face text shown when flipped. Defaults to `text`. */
  backText?: string;
  /** Split granularity for staggered 3D flips. */
  splitBy?: KineticFlipSplit;
  /** Rotation axis for each flipping glyph or word. */
  axis?: KineticFlipAxis;
  /** What initiates the 3D flip animation. */
  trigger?: KineticFlipTrigger;
  /** Controlled flip state when `trigger="manual"`. */
  flipped?: boolean;
  /** Stagger propagation order across split units. */
  direction?: KineticFlipDirection;
  /** Delay between adjacent units in seconds. */
  stagger?: number;
  /** Duration of a single unit's flip in seconds. */
  duration?: number;
  /** Auto-cycle hold interval in milliseconds when `trigger="auto"`. */
  interval?: number;
  /** CSS 3D perspective distance in pixels. */
  perspective?: number;
  /** Enable per-character interactive hover wave ripple. */
  hoverRipple?: boolean;
  /** Primary front face text color (optional CSS color). */
  frontColor?: string;
  /** Secondary back face accent color (optional CSS color). */
  backColor?: string;
  /** Semantic HTML wrapper tag. */
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  /** Click callback when user clicks the headline. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  className?: string;
}

function getStaggerDelay(
  index: number,
  total: number,
  stagger: number,
  direction: KineticFlipDirection
): number {
  if (total <= 1) return 0;
  if (direction === "rtl") return (total - 1 - index) * stagger;
  if (direction === "center") {
    const mid = (total - 1) / 2;
    return Math.abs(index - mid) * stagger;
  }
  return index * stagger;
}

function getRotation(axis: KineticFlipAxis, isFlipped: boolean) {
  if (!isFlipped) {
    return { rotateX: 0, rotateY: 0 };
  }
  if (axis === "y") return { rotateX: 0, rotateY: 180 };
  if (axis === "diagonal") return { rotateX: 180, rotateY: 180 };
  return { rotateX: 180, rotateY: 0 };
}

function getBackFaceTransform(axis: KineticFlipAxis): string {
  if (axis === "y") return "rotateY(180deg)";
  if (axis === "diagonal") return "rotateX(180deg) rotateY(180deg)";
  return "rotateX(180deg)";
}

export function KineticFlipText({
  text,
  backText,
  splitBy = "characters",
  axis = "x",
  trigger = "hover",
  flipped,
  direction = "ltr",
  stagger = 0.032,
  duration = 0.56,
  interval = 2600,
  perspective = 900,
  hoverRipple = false,
  frontColor,
  backColor = "#22d3ee",
  as: Tag = "span",
  onClick,
  className,
}: KineticFlipTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.35 });

  const [hovered, setHovered] = React.useState(false);
  const [autoFlipped, setAutoFlipped] = React.useState(false);
  const [rippleSet, setRippleSet] = React.useState<Set<number>>(() => new Set());
  const timersRef = React.useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  React.useEffect(() => {
    if (trigger !== "auto") return;
    const id = window.setInterval(() => {
      setAutoFlipped((prev) => !prev);
    }, Math.max(800, interval));
    return () => window.clearInterval(id);
  }, [trigger, interval]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const isGlobalFlipped =
    trigger === "manual"
      ? Boolean(flipped)
      : trigger === "auto"
      ? autoFlipped
      : trigger === "inView"
      ? inView
      : hovered;

  const frontUnits = React.useMemo(
    () => (splitBy === "words" ? text.split(/(\s+)/) : Array.from(text)),
    [text, splitBy]
  );

  const resolvedBack = backText ?? text;
  const backUnits = React.useMemo(
    () => (splitBy === "words" ? resolvedBack.split(/(\s+)/) : Array.from(resolvedBack)),
    [resolvedBack, splitBy]
  );

  const unitCount = Math.max(frontUnits.length, backUnits.length);

  const triggerRippleUnit = React.useCallback((idx: number) => {
    if (!hoverRipple) return;
    setRippleSet((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
    const prevTimer = timersRef.current.get(idx);
    if (prevTimer) clearTimeout(prevTimer);
    const t = setTimeout(() => {
      setRippleSet((prev) => {
        const next = new Set(prev);
        next.delete(idx);
        return next;
      });
      timersRef.current.delete(idx);
    }, Math.max(520, duration * 1000 + 180));
    timersRef.current.set(idx, t);
  }, [hoverRipple, duration]);

  const backFaceTransform = getBackFaceTransform(axis);

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => trigger === "hover" && !hoverRipple && setHovered(true)}
      onMouseLeave={() => trigger === "hover" && !hoverRipple && setHovered(false)}
      onClick={onClick}
      className={cn(
        "inline-flex flex-wrap items-center justify-center select-none cursor-pointer",
        className
      )}
    >
      <Tag className="sr-only">{isGlobalFlipped ? resolvedBack : text}</Tag>
      <span
        aria-hidden="true"
        style={{ perspective: `${perspective}px` }}
        className="inline-flex flex-wrap items-baseline justify-center"
      >
        {Array.from({ length: unitCount }, (_, idx) => {
          const fUnit = frontUnits[idx] ?? "\u00A0";
          const bUnit = backUnits[idx] ?? "\u00A0";
          const isSpace = /^\s+$/.test(fUnit) && /^\s+$/.test(bUnit);

          if (isSpace) {
            return (
              <span key={`sp-${idx}`} className="inline-block whitespace-pre">
                {fUnit === " " ? "\u00A0" : fUnit}
              </span>
            );
          }

          const unitFlipped = hoverRipple ? rippleSet.has(idx) : isGlobalFlipped;
          const rot = prefersReducedMotion
            ? { rotateX: 0, rotateY: 0 }
            : getRotation(axis, unitFlipped);
          const delay =
            hoverRipple && unitFlipped
              ? 0
              : getStaggerDelay(idx, unitCount, stagger, direction);

          return (
            <span
              key={`u-${idx}`}
              onMouseEnter={() => triggerRippleUnit(idx)}
              className="relative inline-grid items-center justify-items-center"
              style={{
                transformStyle: "preserve-3d",
                paddingInline: splitBy === "words" ? "0.02em" : undefined,
              }}
            >
              <motion.span
                animate={rot}
                transition={{
                  duration: prefersReducedMotion ? 0.18 : duration,
                  delay: prefersReducedMotion ? 0 : delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformStyle: "preserve-3d",
                  display: "inline-grid",
                  alignItems: "center",
                  justifyItems: "center",
                }}
                className="relative will-change-transform"
              >
                {/* Front Face */}
                <span
                  style={{
                    gridArea: "1 / 1",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    color: frontColor,
                    opacity: prefersReducedMotion ? (unitFlipped ? 0 : 1) : 1,
                    transition: prefersReducedMotion ? "opacity 0.2s ease" : undefined,
                  }}
                  className="inline-block whitespace-pre"
                >
                  {fUnit === " " ? "\u00A0" : fUnit}
                </span>

                {/* Back Face */}
                <span
                  style={{
                    gridArea: "1 / 1",
                    transform: prefersReducedMotion ? "none" : backFaceTransform,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    color: backColor,
                    opacity: prefersReducedMotion ? (unitFlipped ? 1 : 0) : 1,
                    transition: prefersReducedMotion ? "opacity 0.2s ease" : undefined,
                  }}
                  className="inline-block whitespace-pre"
                >
                  {bUnit === " " ? "\u00A0" : bUnit}
                </span>
              </motion.span>
            </span>
          );
        })}
      </span>
    </div>
  );
}

export default KineticFlipText;
