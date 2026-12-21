"use client";

import * as React from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export type NeonScriptTheme = "paper" | "obsidian";

export interface NeonScriptBrand {
  name: string;
  extraClass: string;
}

export interface NeonScriptPartnersProps {
  /** Surface color theme. */
  theme?: NeonScriptTheme;
  /** Color of the hand-drawn brush signature behind the typography. */
  accentColor?: string;
  /** Two-line uppercase section heading. */
  headingLines?: [string, string];
  /** Supporting copy aligned opposite the heading. */
  description?: string;
  /** Typeset partner brand marks shown across the bottom row. */
  brands?: NeonScriptBrand[];
  /** Opacity of the unscaled SVG grain overlay (0 to 0.4). */
  grainOpacity?: number;
  /** Compact height mode for previews and cards instead of 94vh. */
  compact?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

const DEFAULT_BRANDS: NeonScriptBrand[] = [
  {
    name: "NORDKAP",
    extraClass: "font-sans text-[17px] font-bold tracking-[-0.02em]",
  },
  {
    name: "Vellum",
    extraClass: "font-serif text-[22px] tracking-[0.01em]",
  },
  {
    name: "H A L O",
    extraClass: "font-sans text-[14px] font-semibold tracking-[0.1em]",
  },
  {
    name: "Kesslerwerk",
    extraClass: "font-sans text-[15px] font-medium border px-2.5 py-1",
  },
  {
    name: "orb",
    extraClass: "font-sans text-[24px] font-bold lowercase tracking-[-0.05em]",
  },
  {
    name: "CAMBRIC",
    extraClass: "font-mono text-[13px] tracking-[0.18em]",
  },
  {
    name: "Tallow & Co",
    extraClass: "font-serif text-[18px] italic",
  },
];

const STROKES: { d: string; length: number }[] = [
  {
    d: "M325 203c-1 1 0 0-1 2s-1 2-3 8-3 9-6 20-6 18-12 36-9 30-17 55-13 41-23 71-15 45-24 75-15 46-24 73-12 39-20 63-11 34-18 57-11 35-18 59-11 37-18 59-9 34-14 50-7 24-10 32-5 9-3 12 11 3 14 3 1-2 1-3-1-3-2-4-1-2-2-2-3-1-4 0-2 0-4 1-4 1-2 3 10 6 13 5 1-2 3-11 4-16 9-32 8-29 15-50 10-36 17-60 10-35 18-58 10-33 18-57 11-36 20-63 14-43 24-73 15-46 24-75 15-46 23-71 12-36 18-54 8-25 12-37 4-14 6-19 2-6 3-8 0 1 0 0 0-2 0-4 0-2-1-3-1-2-2-3-3-1-4 0-2 0-4 0-1 3-2 3z",
    length: 715,
  },
  {
    d: "M72 597c2 0 2-1 6-1s8-1 18-3 15-2 31-4 26-3 48-6 36-5 62-8 45-6 72-10 41-5 61-8 31-4 40-5 2-1 3-1 2-2 2-3 1-2 1-4-1-2-2-3-1-2-2-2 5-1-4 0-20 2-40 5-34 4-61 8-44 6-71 9-41 5-63 8-32 4-48 6-21 3-31 4-13 2-18 2-5 1-7 2-2 1-3 1-2 2-2 3-1 3 0 4 0 2 1 4 2 1 3 2 2 0 4 0z",
    length: 357,
  },
  {
    d: "M433 557c-1-2-1-3-3-6s-4-4-9-6-8-3-15-3-11 1-20 5-15 7-25 14-17 13-29 24-17 17-27 31-16 21-24 37-13 25-19 43-8 29-9 47-2 29 0 45 6 25 15 35 17 14 31 13 23-7 40-18 26-21 43-39 27-28 43-48 23-31 36-50 18-28 26-45 10-23 14-37 4-20 2-31-3-17-8-25-10-10-17-14-11-5-17-6-8-1-11-1-3 0-4 1-2 1-3 2-1 2-1 4 0 2 1 4 1 2 3 3 0 0 3 0 5 0 9 1 8 1 13 4 8 4 12 10 5 9 6 18 1 15-2 27-5 19-13 34-13 25-25 44-20 29-35 48-25 31-42 48-26 26-41 36-23 15-33 16-14-1-20-8-8-15-11-29-2-24-1-41 4-27 10-44 9-26 17-41 13-21 23-34 16-19 26-30 17-15 27-22 15-9 23-13 10-3 15-3 6 0 9 1 3 2 3 3 1 2 2 3 1 2 2 2 2 1 4 1 2 0 4-1 1-1 2-2 1-2 1-4 0-2-1-3z",
    length: 403,
  },
  {
    d: "M688 549c0-3 1-5-1-10s-1-10-4-16-5-11-12-15-11-6-20-6-15 1-25 5-18 8-30 17-18 14-29 25-17 19-26 32-14 21-20 35-8 20-9 32-1 18 3 27 9 14 18 17 16 4 28 2 20-5 34-12 22-11 37-22 22-17 36-30 20-20 32-34 16-21 25-33 12-18 17-28 7-14 9-21 5-11 2-15-11-4-16-1-5 6-9 14-6 14-10 25-6 16-11 32-6 23-11 45-9 34-16 64-10 47-19 83-13 57-23 97-16 63-26 101-15 57-25 90-15 49-24 76-15 39-24 58-14 28-22 39-12 14-18 18-7 4-11 1-7-3-11-11-6-15-9-28-4-22-4-39 1-28 4-49 6-32 12-54 12-36 20-57 13-31 20-46 11-23 14-29 1-2 1-4-1-2-1-3-2-2-3-3-2-1-4 0-2 0-3 1 1-4-2 2-8 15-15 30-12 26-20 47-13 35-20 58-9 35-12 56-4 32-4 51 1 27 3 42 5 21 10 31 10 16 18 19 15 2 24-3 13-10 23-22 13-21 22-41 15-32 24-60 15-43 25-76 14-52 25-90 16-62 26-102 14-61 23-97 13-54 20-83 10-42 15-64 7-29 12-44 6-20 10-31 7-17 10-24 8-8 7-11-7-5-9-4 1 1-1 6-4 10-9 19-8 15-16 27-13 19-24 32-18 21-31 33-21 19-35 29-21 14-34 21-20 8-30 10-14 1-20-1-8-4-11-10-3-10-2-19 3-17 8-29 10-19 18-32 15-19 25-30 17-16 28-24 17-11 26-14 14-5 20-5 8 1 12 4 5 5 7 10 3 7 3 11 1 7 1 10 0 2 1 3 2 2 3 2 2 1 4 1 2 0 3-1 2-2 3-3 0-1 0-4z",
    length: 819,
  },
  {
    d: "M798 641c2-1 3-2 7-6s7-6 14-12 11-9 19-17 13-13 22-22 15-15 24-26 13-17 21-28 12-16 18-27 9-16 13-26 6-15 7-24 1-14-4-19-10-6-18-4-12 5-21 13-15 13-26 25-16 19-26 34-16 22-24 38-13 23-18 38-8 24-11 40-2 23-1 38 3 24 9 36 11 19 22 24 20 5 35 1 25-12 40-21 24-18 36-28 19-17 24-22 1-2 2-3 0-2 0-4-1-2-2-3-1-2-3-2-2 0-3 0 2-3-4 1-11 12-23 22-20 17-34 27-24 15-37 19-17 3-25 0-11-8-16-18-6-17-7-30-1-21 1-35 4-22 10-37 9-22 17-36 14-23 24-37 15-21 25-32 16-17 24-24 12-8 16-10 2-2 3-1 1 3 1 9-3 11-6 20-6 14-12 24-10 15-18 26-12 16-21 26-13 16-22 26-14 14-22 22-13 11-19 17-9 8-13 11-5 4-7 6-2 2-3 3 0 2 0 4 1 2 2 3 1 2 3 2 2 1 3 1 2 0 4-2z",
    length: 341,
  },
  {
    d: "M1165 145c0 1 0 1-1 5s-1 7-4 17-4 15-9 31-8 26-15 49-11 38-20 64-13 43-22 70-12 41-20 66-11 37-17 58-9 30-13 46-7 24-10 39-6 23-9 34-4 17-6 23-3 5 0 5 10 2 14-1 1-8 3-14 2-10 2-13 1-2 0-4-1-2-2-3-2-1-3-1-3-1-4 0-2 1-3 2-1 0-2 3-1 8-3 13-4 9-2 14 9 12 12 12 1-3 3-10 2-11 5-23 4-19 8-34 5-21 10-38 7-26 13-46 9-33 17-58 12-39 20-66 14-43 22-69 13-42 21-65 10-33 15-49 6-22 9-32 3-12 4-17 1-4 1-6 0-2 0-4-1-2-2-3-2-1-4-1-2-1-3 0-2 1-4 2 0 2-1 4z",
    length: 546,
  },
  {
    d: "M1001 490c1 0 1 0 3 0s4 0 9-1 8 0 16-1 12-2 22-4 16-2 28-5 19-3 32-7 21-7 35-16 22-13 36-26 22-23 35-38 19-24 28-37 14-22 17-28 1-2 2-3-1-3-1-4-1-2-3-3-2 0-3-1-2 1-4 1 2-3-2 3-9 14-17 27-16 22-28 36-20 25-34 37-20 17-33 24-20 10-32 14-19 5-31 7-17 4-27 5-15 3-22 3-10 1-15 2-6 0-8 0-2 0-3 0-3 0-4 1-2 1-2 3-1 2-1 3 0 2 1 4 1 2 2 2 2 1 4 2z",
    length: 321,
  },
  {
    d: "M1322 70c-1 2 0 3-1 9s-2 9-4 21-4 20-9 38-7 30-14 55-12 41-21 71-14 46-23 76-14 45-22 72-12 39-19 60-9 31-14 47-6 21-9 32-5 16-5 24 0 14 4 16 10-1 16-6 8-8 15-17 11-16 21-28 14-19 25-33 17-20 28-34 18-20 29-32 17-18 27-26 14-12 20-16 8-4 10-4 2 0 3 5 1 9 0 19-2 16-5 28-5 20-9 33-6 21-10 35-6 21-9 33-4 18-5 28-1 15 3 21 8 10 16 11 12-2 22-7 15-9 26-18 19-15 31-27 21-21 33-35 20-23 32-38 17-23 26-38 14-23 20-38 9-21 12-33 5-19 2-27-7-15-14-17-13 3-23 10-15 13-25 25-17 21-28 36-16 24-25 40-13 24-19 40-9 23-11 38-3 22 0 35 5 18 12 26 13 12 25 15 18 3 31 1 21-5 36-12 22-11 37-22 22-17 35-30 21-21 32-35 17-22 25-36 13-20 19-32 9-17 12-25 5-12 6-18 1-12-3-14-9 2-13 6-5 8-8 15-6 13-10 23-7 17-12 29-6 19-10 31-6 18-9 29-5 15-7 23-5 10-4 15 8 12 11 12 3-4 5-9 3-9 6-18 5-16 9-28 7-19 12-33 8-21 14-37 10-24 18-40 11-26 20-43 14-25 24-40 16-23 26-35 16-16 26-23 16-9 26-13 16-3 26-4 16 0 25 1 13 2 19 3 9 2 12 3 3 0 4 0 2-1 3-2 2-2 2-4 0-2 0-3-1-2-2-3-1-1-4-2-5-2-12-3-11-3-21-3-15-2-27-1-18 1-29 5-18 7-30 14-17 14-28 26-17 21-27 36-16 25-25 42-13 26-21 43-11 25-18 41-9 23-14 37-8 21-12 34-7 18-10 27-5 14-6 18-3 2 0 3 9 5 12 3 2-8 4-15 3-13 6-23 5-17 9-29 7-18 11-30 7-18 11-28 6-15 10-23 7-10 7-13-4-1-6-2-2-4-4-1-2 7-5 15-6 14-11 25-10 18-18 31-14 21-25 34-17 22-30 34-21 19-34 29-22 15-35 21-21 8-32 10-17 2-26-1-11-4-17-10-7-10-9-20-2-17 0-30 4-21 9-35 10-23 19-38 14-25 25-39 16-23 27-34 16-17 23-24 10-6 13-7 1 0 1 5 1 11-2 22-5 18-10 31-11 21-19 36-15 22-26 37-18 22-31 37-20 21-32 33-20 18-31 27-16 12-24 16-11 5-15 5-2 1-3-2-2-6-1-14 2-14 4-26 5-19 9-32 6-21 10-35 6-21 9-33 4-20 5-31 2-16 0-24-7-13-13-15-12 1-21 5-13 9-23 18-16 16-27 28-18 19-29 32-18 21-29 34-16 22-26 34-14 18-20 27-12 12-14 16 1 3 2 4 1 2 2-2 2-11 5-22 4-17 8-32 8-25 14-47 11-34 19-60 13-42 22-72 14-47 23-76 14-46 21-71 10-37 15-55 6-27 9-39 3-16 4-22 1-7 1-9 0-3 0-4-2-2-3-3-2-1-3-1-2 0-4 0-2 1-3 3-1 1-1 3z",
    length: 902,
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function NeonScriptPartners({
  theme = "paper",
  accentColor = "#ff6a13",
  headingLines = ["Partners", "& Campaigns"],
  description = "The list stays short on purpose. Each partner gets one campaign a season, planned around the race calendar instead of around a launch date.",
  brands = DEFAULT_BRANDS,
  grainOpacity = 0.22,
  compact = false,
  className = "",
}: NeonScriptPartnersProps) {
  const reduce = Boolean(useReducedMotion());
  const field = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: field,
    offset: ["start end", "end start"],
  });
  const row = useTransform(scrollYProgress, [0, 1], ["3.5%", "-3.5%"]);
  const inImage = useInView(field, { once: true, amount: 0.15 });
  const isDark = theme === "obsidian";

  return (
    <section
      ref={field}
      className={`relative flex w-full items-center overflow-hidden transition-colors duration-300 ${
        compact
          ? "min-h-[520px] py-16 md:min-h-[560px] md:py-20"
          : "min-h-[780px] py-28 md:min-h-[94vh] md:py-40"
      } ${isDark ? "bg-[#0b0b0d]" : "bg-[#f7f7f5]"} ${className}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-[1] ${
          isDark ? "mix-blend-screen" : "mix-blend-multiply"
        }`}
        style={{
          backgroundImage: GRAIN,
          backgroundSize: "120px 120px",
          opacity: isDark ? Math.min(0.14, grainOpacity * 0.55) : grainOpacity,
        }}
      />

      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="relative z-10 grid gap-10 md:grid-cols-12 md:gap-8">
          <motion.h2
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE }}
            className={`font-sans text-[clamp(2.1rem,6.4vw,4.2rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] md:col-span-6 ${
              isDark ? "text-neutral-100" : "text-neutral-900"
            }`}
          >
            <span className="block">{headingLines[0]}</span>
            <span className="block">{headingLines[1]}</span>
          </motion.h2>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className={`max-w-sm self-start font-sans text-[15px] leading-relaxed md:col-span-5 md:col-start-8 md:text-[16px] ${
              isDark ? "text-neutral-400" : "text-neutral-700"
            }`}
          >
            {description}
          </motion.p>
        </div>

        <Lettering
          write={reduce || inImage}
          reduce={reduce}
          accentColor={accentColor}
          compact={compact}
        />

        <motion.ul
          style={{ x: reduce ? 0 : row }}
          className={`relative z-10 mt-12 grid grid-cols-2 items-center gap-x-6 gap-y-8 md:flex md:flex-wrap md:justify-between md:gap-x-10 ${
            compact ? "md:mt-32" : "md:mt-48"
          }`}
        >
          {brands.map((m, i) => (
            <motion.li
              key={m.name}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: EASE }}
              className={`${
                isDark
                  ? "border-neutral-200 text-neutral-100"
                  : "border-neutral-900 text-neutral-900"
              } ${m.extraClass}`}
            >
              {m.name}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

function Lettering({
  write,
  reduce,
  accentColor,
  compact,
}: {
  write: boolean;
  reduce: boolean;
  accentColor: string;
  compact: boolean;
}) {
  const id = React.useId().replace(/:/g, "");
  let time = 0.2;
  const plan = STROKES.map((s) => {
    const writeTime = Math.min(0.85, Math.max(0.16, s.length / 1100));
    const start = time;
    time += writeTime + 0.06;
    return { ...s, start, writeTime };
  });

  return (
    <svg
      aria-hidden
      viewBox="40 40 1890 1240"
      className={`pointer-events-none mx-auto mt-10 block w-[88%] max-w-none -rotate-[5deg] select-none md:absolute md:left-[46%] md:mt-0 md:-translate-x-1/2 md:-translate-y-1/2 ${
        compact
          ? "md:top-[66%] md:w-[min(62%,580px)]"
          : "md:top-[68%] md:w-[min(56vw,760px)]"
      }`}
    >
      <defs>
        {plan.map((s, i) => (
          <mask
            key={i}
            id={`${id}-m${i}`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1970"
            height="1320"
          >
            <motion.path
              d={s.d}
              fill="none"
              stroke="white"
              strokeWidth={46}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: write ? 1 : 0 }}
              transition={{
                duration: s.writeTime * 2,
                delay: s.start,
                ease: "linear",
              }}
            />
          </mask>
        ))}
      </defs>
      {plan.map((s, i) => (
        <motion.path
          key={i}
          d={s.d}
          fill={accentColor}
          stroke={accentColor}
          strokeWidth={9}
          strokeLinejoin="round"
          mask={`url(#${id}-m${i})`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: write ? 1 : 0 }}
          transition={{ duration: 0.04, delay: s.start }}
        />
      ))}
    </svg>
  );
}

export default NeonScriptPartners;
