"use client";

import * as React from "react";
import { motion } from "motion/react";
import { BookMarked, Clock } from "lucide-react";

export type SectionRailVariant = "vertical" | "floating" | "minimal";

export interface SectionChapter {
  id: string;
  num: string;
  title: string;
  summary: string;
  readMinutes: number;
}

export interface SectionRailProps {
  chapters?: SectionChapter[];
  variant?: SectionRailVariant;
  showReadTime?: boolean;
  activeId?: string;
  onSelectChapter?: (chapter: SectionChapter, index: number) => void;
  className?: string;
}

export const DEFAULT_CHAPTERS: SectionChapter[] = [
  {
    id: "ch-1",
    num: "01",
    title: "Architecture & Principles",
    summary: "Deterministic state, GPU compositing, and accessible DOM layers.",
    readMinutes: 3,
  },
  {
    id: "ch-2",
    num: "02",
    title: "Spring Kinematics",
    summary: "Tuning stiffness and damping for 120Hz pointer interaction.",
    readMinutes: 4,
  },
  {
    id: "ch-3",
    num: "03",
    title: "Ordered Dither Shaders",
    summary: "8x8 Bayer quantization and radial dissolve transitions.",
    readMinutes: 5,
  },
  {
    id: "ch-4",
    num: "04",
    title: "CLI & Registry Distribution",
    summary: "Zero-config component installation via @kilo-ui/cli.",
    readMinutes: 2,
  },
];

export function SectionRail({
  chapters = DEFAULT_CHAPTERS,
  variant = "vertical",
  showReadTime = true,
  activeId: controlledActiveId,
  onSelectChapter,
  className = "",
}: SectionRailProps) {
  const safeChapters = chapters.length > 0 ? chapters : DEFAULT_CHAPTERS;
  const [internalId, setInternalId] = React.useState(safeChapters[0].id);
  const activeId = controlledActiveId ?? internalId;

  const activeIdx = Math.max(
    0,
    safeChapters.findIndex((c) => c.id === activeId)
  );
  const activeChapter = safeChapters[activeIdx];
  const progressPct = Math.round(((activeIdx + 1) / safeChapters.length) * 100);
  const remainingMinutes = safeChapters
    .slice(activeIdx)
    .reduce((acc, ch) => acc + ch.readMinutes, 0);

  const handleSelect = (ch: SectionChapter, idx: number) => {
    setInternalId(ch.id);
    onSelectChapter?.(ch, idx);
  };

  if (variant === "floating") {
    return (
      <div
        className={`w-full max-w-xl rounded-2xl border border-zinc-200/85 bg-white/95 p-3 text-zinc-900 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
      >
        <div className="mb-2.5 flex items-center justify-between px-1 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <BookMarked className="h-3.5 w-3.5 text-zinc-500" />
            {activeChapter.num} · {activeChapter.title}
          </span>
          {showReadTime && (
            <span className="inline-flex items-center gap-1 font-mono text-zinc-500 dark:text-zinc-400">
              <Clock className="h-3 w-3" />
              {remainingMinutes}m left
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {safeChapters.map((ch, idx) => {
            const isPastOrCurrent = idx <= activeIdx;
            const isCurrent = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelect(ch, idx)}
                className="group flex flex-1 flex-col gap-1.5 text-left cursor-pointer"
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isPastOrCurrent
                        ? "w-full bg-zinc-900 dark:bg-white"
                        : "w-0"
                    }`}
                  />
                </div>
                <span
                  className={`truncate text-[10px] font-medium transition-opacity ${
                    isCurrent
                      ? "opacity-100"
                      : "opacity-45 group-hover:opacity-80"
                  }`}
                >
                  {ch.num} {ch.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <nav
        aria-label="Chapter progress"
        className={`w-full max-w-xs space-y-1 text-zinc-900 dark:text-zinc-100 ${className}`}
      >
        {safeChapters.map((ch, idx) => {
          const isCurrent = ch.id === activeId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleSelect(ch, idx)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                isCurrent
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-semibold"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span className="font-mono text-[10px] opacity-65">
                  {ch.num}
                </span>
                <span className="truncate">{ch.title}</span>
              </span>
              {showReadTime && (
                <span className="font-mono text-[10px] opacity-65">
                  {ch.readMinutes}m
                </span>
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  // Default: "vertical"
  return (
    <div
      className={`w-full max-w-sm rounded-2xl border border-zinc-200/85 bg-white/95 p-4 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-tight">
          Chapter Rail
        </span>
        <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
          <span>{progressPct}%</span>
          {showReadTime && <span>· {remainingMinutes}m left</span>}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
        <motion.div
          className="h-full rounded-full bg-zinc-900 dark:bg-white"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <nav aria-label="Document chapters" className="relative space-y-1">
        {safeChapters.map((ch, idx) => {
          const isCurrent = ch.id === activeId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleSelect(ch, idx)}
              className={`relative flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isCurrent
                  ? "bg-zinc-100 dark:bg-white/[0.07]"
                  : "hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
              }`}
            >
              {isCurrent && (
                <motion.span
                  layoutId="section-rail-indicator"
                  className="absolute top-2.5 bottom-2.5 left-0 w-0.5 rounded-full bg-zinc-900 dark:bg-white"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="mt-0.5 font-mono text-[10px] font-semibold text-zinc-400">
                {ch.num}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-xs ${
                      isCurrent ? "font-semibold" : "font-medium opacity-80"
                    }`}
                  >
                    {ch.title}
                  </span>
                  {showReadTime && (
                    <span className="shrink-0 font-mono text-[10px] opacity-50">
                      {ch.readMinutes}m
                    </span>
                  )}
                </div>
                {isCurrent && (
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {ch.summary}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default SectionRail;
