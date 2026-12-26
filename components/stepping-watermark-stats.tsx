"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SteppingWatermarkStatsProps {
  variant: "hero-corner" | "monumental";
  className?: string;
}

const HERO_CORNER_STATS = [
  { target: 250, suffix: "+", label: "Components", duration: 1100 },
  { target: 88, suffix: "", label: "Design Systems", duration: 1000 },
] as const;

const MONUMENTAL_STATS = [
  {
    target: 250,
    suffix: "+",
    label: "Web Components",
    desc: "Copy-paste React, WebGL & physics",
    href: "/components",
    duration: 1300,
  },
  {
    target: 88,
    suffix: "",
    label: "Design Systems",
    desc: "Real company tokens & agent prompts",
    href: "/design-systems",
    duration: 1100,
  },
  {
    target: 152,
    suffix: "+",
    label: "Vector Icons",
    desc: "Monoline sets, motion & SVG loaders",
    href: "/icons",
    duration: 1200,
  },
  {
    target: 42,
    suffix: "+",
    label: "Mobile Primitives",
    desc: "Material 3 & iOS touch patterns",
    href: "/mobile-primitives",
    duration: 1000,
  },
] as const;

function useStepUp(target: number, active: boolean, durationMs = 1100): number {
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!active || prefersReducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, target, durationMs, prefersReducedMotion]);

  return prefersReducedMotion ? target : value;
}

export function SteppingWatermarkStats({
  variant,
  className,
}: SteppingWatermarkStatsProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const webCount = useStepUp(250, isVisible, 1300);
  const systemsCount = useStepUp(88, isVisible, 1100);
  const iconsCount = useStepUp(152, isVisible, 1200);
  const mobileCount = useStepUp(42, isVisible, 1000);

  if (variant === "hero-corner") {
    const heroCounts = [webCount, systemsCount];
    return (
      <div
        ref={containerRef}
        aria-label="Library scale: 250+ Components, 88 Design Systems"
        className={cn(
          "flex flex-col items-end gap-5 pointer-events-none select-none",
          className
        )}
      >
        {HERO_CORNER_STATS.map((stat, idx) => (
          <div key={stat.label} className="text-right">
            <div className="font-sans font-black tracking-[-0.06em] leading-[0.86] tabular-nums text-6xl lg:text-7xl bg-gradient-to-b from-white/35 via-white/16 to-white/[0.03] bg-clip-text text-transparent">
              {heroCounts[idx]}
              {stat.suffix}
            </div>
            <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/40 mt-1.5">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const monumentalCounts = [webCount, systemsCount, iconsCount, mobileCount];

  return (
    <section
      ref={containerRef}
      aria-label="Kilo UI platform scale"
      className={cn(
        "relative z-20 w-full border-y border-zinc-800/75 bg-[#070709]",
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-zinc-800/75">
          {MONUMENTAL_STATS.map((stat, idx) => (
            <Link
              key={stat.label}
              href={stat.href}
              prefetch={false}
              className={cn(
                "group relative flex flex-col justify-between gap-6 min-w-0 overflow-hidden text-left py-10 sm:py-12 px-2 sm:px-6 lg:px-7 transition-colors duration-200 hover:bg-white/[0.02]",
                idx === 1 && "sm:border-l sm:border-zinc-800/75 lg:border-l-0",
                idx >= 2 && "sm:border-t sm:border-zinc-800/75 lg:border-t-0",
                idx === 3 && "sm:border-l sm:border-zinc-800/75 lg:border-l-0"
              )}
            >
              <div className="relative overflow-hidden min-w-0 pr-2">
                <div className="whitespace-nowrap font-sans font-black tracking-[-0.06em] leading-[0.85] tabular-nums text-6xl sm:text-7xl lg:text-[4.75rem] xl:text-[5.75rem] bg-gradient-to-b from-white/35 via-white/16 to-white/[0.03] bg-clip-text text-transparent group-hover:from-white/55 group-hover:via-white/25 transition-all duration-300 select-none">
                  {monumentalCounts[idx]}
                  {stat.suffix}
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-12"
                  style={{
                    WebkitBackdropFilter: "blur(3px)",
                    backdropFilter: "blur(3px)",
                    WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 100%)",
                    maskImage: "linear-gradient(to right, transparent 0%, black 100%)",
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-16"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(7,7,9,0) 0%, rgba(7,7,9,0.75) 58%, #070709 100%)",
                  }}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-200 group-hover:text-white transition-colors">
                    {stat.label}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-zinc-600 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors leading-relaxed">
                  {stat.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SteppingWatermarkStats;
