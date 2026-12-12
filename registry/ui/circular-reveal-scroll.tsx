"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export type CircularRevealTheme = "ember" | "crimson" | "cobalt" | "image";

export interface CircularRevealScrollProps {
  /** Scroll container height (e.g., "250vh" or "220%") */
  scrollHeight?: string;
  /** First headline line */
  headlineTop?: string;
  /** Second headline line prefix before the circular point */
  headlineLeft?: string;
  /** Second headline line suffix after the circular point */
  headlineRight?: string;
  /** Starting circle radius in px */
  initialRadius?: number;
  /** Background color of the initial dark screen */
  backgroundColor?: string;
  /** Visual style of the revealed screen */
  revealTheme?: CircularRevealTheme;
  /** Optional image URL when revealTheme="image" (or background behind overlay) */
  revealImage?: string;
  /** Title displayed inside the revealed screen */
  revealTitle?: string;
  /** Subtitle displayed inside the revealed screen */
  revealSubtitle?: string;
  /** Optional external scroll container ref (useful inside scrollable preview panes) */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

const REVEAL_GRADIENTS: Record<Exclude<CircularRevealTheme, "image">, string> = {
  ember:
    "radial-gradient(circle at 30% 25%, #fb923c 0%, #ea580c 38%, #9a3412 75%, #431407 100%)",
  crimson:
    "radial-gradient(circle at 70% 30%, #f43f5e 0%, #e11d48 40%, #881337 78%, #2a0612 100%)",
  cobalt:
    "radial-gradient(circle at 50% 25%, #60a5fa 0%, #2563eb 42%, #1e3a8a 80%, #09122c 100%)",
};

export function CircularRevealScroll({
  scrollHeight = "250vh",
  headlineTop = "Every big picture starts",
  headlineLeft = "as one",
  headlineRight = "small point.",
  initialRadius = 22,
  backgroundColor = "#141414",
  revealTheme = "ember",
  revealImage = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=85",
  revealTitle = "The Full Canvas.",
  revealSubtitle = "Everything expands from a single point of focus.",
  scrollContainerRef,
  className,
}: CircularRevealScrollProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const gapRef = React.useRef<HTMLSpanElement>(null);

  const [center, setCenter] = React.useState<{ x: string; y: string }>({
    x: "50%",
    y: "54%",
  });

  // Measure the inline gap center inside the sticky stage so the circular mask
  // sits precisely between `headlineLeft` and `headlineRight` on any screen size.
  React.useEffect(() => {
    const updateCenter = () => {
      const stage = stageRef.current;
      const gap = gapRef.current;
      if (!stage || !gap) return;
      const sr = stage.getBoundingClientRect();
      const gr = gap.getBoundingClientRect();
      if (!sr.width || !sr.height) return;
      const xPct = (((gr.left + gr.width / 2 - sr.left) / sr.width) * 100).toFixed(2);
      const yPct = (((gr.top + gr.height / 2 - sr.top) / sr.height) * 100).toFixed(2);
      setCenter({ x: `${xPct}%`, y: `${yPct}%` });
    };

    updateCenter();
    const ro = new ResizeObserver(updateCenter);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener("resize", updateCenter);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateCenter);
    };
  }, [headlineTop, headlineLeft, headlineRight]);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    container: scrollContainerRef,
    offset: ["start start", "end end"],
  });

  const clipPath = useTransform(scrollYProgress, (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    // Smooth cubic ease-in-out expansion from initialRadius px to 150vmax
    const eased =
      clamped < 0.5
        ? 4 * clamped * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
    return `circle(calc(${initialRadius}px + ${(eased * 150).toFixed(2)}vmax) at ${center.x} ${center.y})`;
  });

  const headlineOpacity = useTransform(scrollYProgress, [0, 0.14, 0.42], [1, 0.9, 0]);
  const revealTextOpacity = useTransform(scrollYProgress, [0.48, 0.78], [0, 1]);
  const revealTextY = useTransform(scrollYProgress, [0.48, 0.78], [24, 0]);

  return (
    <div
      ref={wrapperRef}
      className={cn("relative w-full", className)}
      style={{ height: scrollHeight }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center"
        style={{ backgroundColor }}
      >
        {/* Initial Charcoal Headline */}
        <motion.div
          style={{ opacity: headlineOpacity }}
          className="relative z-10 px-6 text-center select-none pointer-events-none max-w-5xl"
        >
          <h2 className="font-sans text-[clamp(2rem,5.2vw,4.75rem)] font-medium tracking-[-0.04em] leading-[1.12] text-[#D4D4D8]">
            <span className="block">{headlineTop}</span>
            <span className="inline-flex flex-wrap items-center justify-center gap-x-[0.26em]">
              <span>{headlineLeft}</span>
              <span
                ref={gapRef}
                aria-hidden="true"
                className="inline-block align-middle rounded-full"
                style={{
                  width: Math.max(36, initialRadius * 2.1),
                  height: Math.max(36, initialRadius * 2.1),
                }}
              />
              <span>{headlineRight}</span>
            </span>
          </h2>
        </motion.div>

        {/* Circular Mask Window Peeking into Next Full-Screen Section */}
        <motion.div
          style={{ clipPath, WebkitClipPath: clipPath }}
          className="pointer-events-none absolute inset-0 z-20 will-change-[clip-path]"
        >
          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{
              background:
                revealTheme === "image"
                  ? "#111111"
                  : REVEAL_GRADIENTS[revealTheme] ?? REVEAL_GRADIENTS.ember,
            }}
          >
            {revealTheme === "image" && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={revealImage}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-black/20" />

            <motion.div
              style={{ opacity: revealTextOpacity, y: revealTextY }}
              className="relative z-10 px-6 text-center max-w-2xl"
            >
              <h3 className="text-[clamp(2rem,5vw,4.25rem)] font-medium tracking-[-0.035em] leading-[1.05] text-white">
                {revealTitle}
              </h3>
              <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed">
                {revealSubtitle}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default CircularRevealScroll;
