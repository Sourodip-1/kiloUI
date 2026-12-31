"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type CycleWordEffect = "slide" | "flip" | "blur" | "mask" | "spring";
export type CycleWordHighlight = "plain" | "gradient" | "underline" | "pill";
export type CycleWordDirection = "up" | "down";

export interface CycleWordTextProps {
  /** Static lead-in copy before the rotating word. */
  prefix?: string;
  /** List of phrases/words to cycle through. */
  words?: string[];
  /** Static trailing copy after the rotating word. */
  suffix?: string;
  /** Transition style for swapping words. */
  effect?: CycleWordEffect;
  /** Vertical movement direction for slide/flip/mask transitions. */
  direction?: CycleWordDirection;
  /** Hold duration per word in milliseconds. */
  interval?: number;
  /** Transition animation duration in seconds. */
  duration?: number;
  /** Visual styling applied to the active rotating word. */
  highlightStyle?: CycleWordHighlight;
  /** Primary accent color (hex or CSS color). */
  accentColor?: string;
  /** Secondary accent color used in `gradient` highlight mode. */
  secondaryAccentColor?: string;
  /** Pause cycling while hovering. */
  pauseOnHover?: boolean;
  /** Allow clicking to jump to the next word. */
  clickToAdvance?: boolean;
  /** Continue looping back to the first word after the last. */
  loop?: boolean;
  /** Controlled active word index (optional). */
  activeIndex?: number;
  /** Callback fired when active word changes. */
  onWordChange?: (word: string, index: number) => void;
  /** Semantic HTML tag wrapping the headline. */
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  wordClassName?: string;
}

const DEFAULT_WORDS = ["tactile", "effortless", "cinematic", "magnetic", "timeless"];

export function CycleWordText({
  prefix = "Craft interfaces that feel",
  words = DEFAULT_WORDS,
  suffix = ".",
  effect = "slide",
  direction = "up",
  interval = 2200,
  duration = 0.48,
  highlightStyle = "gradient",
  accentColor = "#22D3EE",
  secondaryAccentColor = "#A855F7",
  pauseOnHover = true,
  clickToAdvance = true,
  loop = true,
  activeIndex,
  onWordChange,
  as: Tag = "h2",
  className,
  wordClassName,
}: CycleWordTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const safeWords = words.length > 0 ? words : DEFAULT_WORDS;

  const [internalIndex, setInternalIndex] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);

  const index =
    typeof activeIndex === "number"
      ? ((activeIndex % safeWords.length) + safeWords.length) % safeWords.length
      : internalIndex % safeWords.length;

  const currentWord = safeWords[index];

  const advance = React.useCallback(() => {
    setInternalIndex((prev) => {
      const next = prev + 1;
      if (next >= safeWords.length) {
        if (!loop) return prev;
        return 0;
      }
      return next;
    });
  }, [safeWords.length, loop]);

  React.useEffect(() => {
    onWordChange?.(currentWord, index);
  }, [currentWord, index, onWordChange]);

  React.useEffect(() => {
    if (typeof activeIndex === "number") return;
    if (pauseOnHover && hovered) return;
    if (!loop && internalIndex >= safeWords.length - 1) return;

    const id = window.setInterval(() => {
      advance();
    }, Math.max(700, interval));

    return () => window.clearInterval(id);
  }, [activeIndex, pauseOnHover, hovered, loop, internalIndex, safeWords.length, interval, advance]);

  React.useLayoutEffect(() => {
    const node = measureRef.current;
    if (!node) return;
    const update = () => {
      const w = Math.ceil(node.getBoundingClientRect().width);
      if (w > 0) setMeasuredWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, [currentWord, highlightStyle, wordClassName]);

  const ySign = direction === "up" ? 1 : -1;

  const variants = React.useMemo(() => {
    if (prefersReducedMotion) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
    }

    switch (effect) {
      case "flip":
        return {
          initial: {
            opacity: 0,
            rotateX: 88 * ySign,
            y: `${40 * ySign}%`,
            transformPerspective: 650,
          },
          animate: {
            opacity: 1,
            rotateX: 0,
            y: "0%",
            transformPerspective: 650,
          },
          exit: {
            opacity: 0,
            rotateX: -88 * ySign,
            y: `${-40 * ySign}%`,
            transformPerspective: 650,
          },
        };
      case "blur":
        return {
          initial: {
            opacity: 0,
            filter: "blur(10px)",
            scale: 0.92,
            y: `${18 * ySign}%`,
          },
          animate: {
            opacity: 1,
            filter: "blur(0px)",
            scale: 1,
            y: "0%",
          },
          exit: {
            opacity: 0,
            filter: "blur(10px)",
            scale: 1.06,
            y: `${-18 * ySign}%`,
          },
        };
      case "mask":
        return {
          initial: {
            opacity: 1,
            clipPath:
              direction === "up"
                ? "inset(100% 0% 0% 0%)"
                : "inset(0% 0% 100% 0%)",
            y: `${22 * ySign}%`,
          },
          animate: {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            y: "0%",
          },
          exit: {
            opacity: 1,
            clipPath:
              direction === "up"
                ? "inset(0% 0% 100% 0%)"
                : "inset(100% 0% 0% 0%)",
            y: `${-22 * ySign}%`,
          },
        };
      case "spring":
        return {
          initial: {
            opacity: 0,
            y: `${72 * ySign}%`,
            scale: 0.84,
            rotate: -4 * ySign,
          },
          animate: {
            opacity: 1,
            y: "0%",
            scale: 1,
            rotate: 0,
          },
          exit: {
            opacity: 0,
            y: `${-65 * ySign}%`,
            scale: 0.86,
            rotate: 4 * ySign,
          },
        };
      case "slide":
      default:
        return {
          initial: {
            opacity: 0,
            y: `${105 * ySign}%`,
            filter: "blur(3px)",
          },
          animate: {
            opacity: 1,
            y: "0%",
            filter: "blur(0px)",
          },
          exit: {
            opacity: 0,
            y: `${-105 * ySign}%`,
            filter: "blur(3px)",
          },
        };
    }
  }, [effect, direction, ySign, prefersReducedMotion]);

  const wordStyle: React.CSSProperties =
    highlightStyle === "gradient"
      ? {
          backgroundImage: `linear-gradient(120deg, ${accentColor}, ${secondaryAccentColor})`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }
      : highlightStyle === "pill"
      ? {
          color: accentColor,
          backgroundColor: `${accentColor}1c`,
          borderColor: `${accentColor}44`,
        }
      : {
          color: accentColor,
        };

  const transition =
    effect === "spring" && !prefersReducedMotion
      ? { type: "spring" as const, stiffness: 360, damping: 24, mass: 0.72 }
      : { duration: prefersReducedMotion ? 0.16 : duration, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <Tag
      onMouseEnter={() => pauseOnHover && setHovered(true)}
      onMouseLeave={() => pauseOnHover && setHovered(false)}
      onClick={() => clickToAdvance && typeof activeIndex !== "number" && advance()}
      className={cn(
        "relative inline-flex flex-wrap items-baseline justify-center gap-x-[0.26em] text-2xl sm:text-4xl font-semibold tracking-tight leading-tight select-none",
        clickToAdvance && "cursor-pointer",
        className
      )}
    >
      {prefix ? <span>{prefix}</span> : null}

      {/* Offscreen live measurement node for seamless layout-width morphing */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none invisible fixed -top-[9999px] left-0 whitespace-nowrap font-semibold tracking-tight",
          highlightStyle === "pill" && "px-3 py-0.5 border",
          wordClassName
        )}
      >
        {currentWord}
      </span>

      <motion.span
        aria-live="polite"
        animate={measuredWidth ? { width: measuredWidth } : undefined}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 380, damping: 32, mass: 0.65 }
        }
        style={{ perspective: "700px" }}
        className={cn(
          "relative inline-flex items-baseline justify-center align-baseline overflow-hidden whitespace-nowrap",
          highlightStyle === "pill" && "rounded-xl border px-3 py-0.5 leading-[1.22]",
          highlightStyle === "underline" && "pb-1",
          highlightStyle !== "pill" && "pb-[0.06em] -mb-[0.06em]"
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={`${currentWord}-${index}`}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={transition}
            style={wordStyle}
            className={cn(
              "inline-block whitespace-nowrap will-change-transform",
              highlightStyle === "pill" && "leading-[1.22]",
              wordClassName
            )}
          >
            {currentWord}
          </motion.span>
        </AnimatePresence>

        {highlightStyle === "underline" && (
          <motion.span
            aria-hidden="true"
            key={`ul-${index}`}
            initial={{ scaleX: 0, opacity: 0.4 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: Math.max(0.24, duration * 0.85), ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundImage: `linear-gradient(90deg, ${accentColor}, ${secondaryAccentColor})`,
              transformOrigin: "left center",
            }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full"
          />
        )}
      </motion.span>

      {suffix ? <span className="-ml-[0.18em]">{suffix}</span> : null}
    </Tag>
  );
}

export default CycleWordText;
