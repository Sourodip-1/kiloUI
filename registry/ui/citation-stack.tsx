"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Globe,
  Layers,
  Sparkles,
} from "lucide-react";

export type CitationStackVariant = "stack" | "rail" | "compact";

export interface CitationSource {
  id: string;
  title: string;
  domain: string;
  url: string;
  excerpt: string;
  relevance: number;
  tag?: string;
  published?: string;
}

export interface CitationStackProps {
  sources?: CitationSource[];
  variant?: CitationStackVariant;
  showScores?: boolean;
  onSelectSource?: (source: CitationSource, index: number) => void;
  className?: string;
}

export const DEFAULT_CITATIONS: CitationSource[] = [
  {
    id: "src-1",
    title: "Ordered Bayer Dithering & Perceptual Quantization in WebGL2",
    domain: "graphics.kilo.dev",
    url: "#citation-1",
    excerpt:
      "Using an 8x8 normalized threshold matrix avoids spatial clustering while preserving high-frequency luminance edges across variable DPI displays.",
    relevance: 98,
    tag: "Paper",
    published: "2026",
  },
  {
    id: "src-2",
    title: "Spring-Damped Pointer Physics for Tactile Interfaces",
    domain: "motion.kilo.dev",
    url: "#citation-2",
    excerpt:
      "Under-damped harmonic springs tuned between 140–220 stiffness yield immediate responsiveness without artificial overshoot on 120Hz panels.",
    relevance: 94,
    tag: "Guide",
    published: "2026",
  },
  {
    id: "src-3",
    title: "Composable AI Primitives: Human-in-the-Loop Patterns",
    domain: "research.kilo.dev",
    url: "#citation-3",
    excerpt:
      "Surface tool arguments, risk classification, and provenance inline so operators verify intent before execution without breaking flow.",
    relevance: 89,
    tag: "Spec",
    published: "2025",
  },
  {
    id: "src-4",
    title: "Context Window Budgeting & Semantic Chunk Prioritization",
    domain: "docs.kilo.dev",
    url: "#citation-4",
    excerpt:
      "Allocating deterministic token caps for system prompts, active files, and retrieval snippets prevents silent truncation.",
    relevance: 82,
    tag: "Docs",
    published: "2025",
  },
];

export function CitationStack({
  sources = DEFAULT_CITATIONS,
  variant = "stack",
  showScores = true,
  onSelectSource,
  className = "",
}: CitationStackProps) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [expanded, setExpanded] = React.useState(true);
  const safeSources = sources.length > 0 ? sources : DEFAULT_CITATIONS;
  const active = safeSources[activeIdx % safeSources.length];

  const handleSelect = (idx: number) => {
    setActiveIdx(idx);
    onSelectSource?.(safeSources[idx], idx);
  };

  if (variant === "compact") {
    return (
      <div
        className={`w-full max-w-xl rounded-2xl border border-zinc-200/80 bg-white/95 p-3.5 text-zinc-900 shadow-lg dark:border-white/10 dark:bg-zinc-950/90 dark:text-zinc-100 ${className}`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-300">
            <BookOpen className="h-3 w-3" />
            {safeSources.length} Citations
          </span>
          {safeSources.map((src, i) => {
            const isSelected = i === activeIdx;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => handleSelect(i)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-all cursor-pointer ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                    : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                <span className="font-mono text-[10px] opacity-65">
                  [{i + 1}]
                </span>
                <span className="max-w-[140px] truncate font-medium">
                  {src.domain}
                </span>
                {showScores && (
                  <span className="font-mono text-[10px] opacity-70">
                    {src.relevance}%
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-3 rounded-xl border border-zinc-200/70 bg-zinc-50/80 p-3 dark:border-white/8 dark:bg-white/[0.03]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold leading-snug">
                {active.title}
              </p>
              <a
                href={active.url}
                aria-label={`Open ${active.title}`}
                className="shrink-0 rounded-md p-1 opacity-55 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {active.excerpt}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  if (variant === "rail") {
    return (
      <div
        className={`w-full max-w-2xl rounded-2xl border border-zinc-200/80 bg-white/95 p-4 text-zinc-900 shadow-xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Layers className="h-3.5 w-3.5" />
            <span>Grounded Sources</span>
          </div>
          <span className="font-mono text-[11px] text-zinc-400">
            {safeSources.length} verified
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {safeSources.map((src, i) => {
            const isSelected = i === activeIdx;
            return (
              <motion.button
                key={src.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleSelect(i)}
                className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-zinc-900/30 bg-zinc-900/[0.04] dark:border-white/30 dark:bg-white/[0.07]"
                    : "border-zinc-200/80 bg-zinc-50/50 hover:border-zinc-300 dark:border-white/8 dark:bg-white/[0.02] dark:hover:border-white/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-mono text-zinc-500 dark:text-zinc-400">
                      <Globe className="h-3 w-3" />
                      {src.domain}
                    </span>
                    {src.tag && (
                      <span className="rounded-md bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-white/10 dark:text-zinc-300">
                        {src.tag}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-2 line-clamp-2 text-xs font-semibold leading-snug">
                    {src.title}
                  </h4>
                </div>

                {showScores && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-zinc-900 dark:bg-white"
                        style={{ width: `${src.relevance}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      {src.relevance}%
                    </span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="mt-3 flex items-start justify-between gap-4 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                <span>EXCERPT · #{activeIdx + 1}</span>
                {active.published && <span>· {active.published}</span>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {active.excerpt}
              </p>
            </div>
            <a
              href={active.url}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/15"
            >
              Open <ArrowUpRight className="h-3 w-3" />
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Default: "stack" — layered interactive deck with expandable active citation drawer
  return (
    <div
      className={`w-full max-w-lg rounded-2xl border border-zinc-200/80 bg-white/95 p-4 text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-semibold tracking-tight">
              Citation Stack
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {safeSources.length} retrieved references
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
        >
          <span>{expanded ? "Collapse" : "Inspect"}</span>
          <ChevronRight
            className={`h-3 w-3 transition-transform duration-200 ${
              expanded ? "rotate-90" : ""
            }`}
          />
        </button>
      </div>

      {/* Stacked Fanned Pills */}
      <div className="space-y-1.5">
        {safeSources.map((src, i) => {
          const isSelected = i === activeIdx;
          return (
            <motion.button
              key={src.id}
              type="button"
              layout
              onClick={() => handleSelect(i)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? "border-zinc-900/30 bg-zinc-900/[0.05] dark:border-white/25 dark:bg-white/[0.08]"
                  : "border-zinc-200/70 bg-zinc-50/50 hover:border-zinc-300 dark:border-white/[0.07] dark:bg-white/[0.02] dark:hover:border-white/15"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-semibold ${
                    isSelected
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                      : "bg-zinc-200/80 text-zinc-600 dark:bg-white/10 dark:text-zinc-400"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium">{src.title}</div>
                  <div className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {src.domain}
                  </div>
                </div>
              </div>

              {showScores && (
                <div className="flex shrink-0 items-center gap-2">
                  <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10 sm:block">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${src.relevance}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {src.relevance}%
                  </span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Expandable Active Excerpt Drawer */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                <span>
                  SOURCE [{activeIdx + 1}] · {active.tag ?? "Reference"}
                </span>
                <a
                  href={active.url}
                  className="inline-flex items-center gap-1 text-zinc-700 hover:underline dark:text-zinc-200"
                >
                  Verify <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                “{active.excerpt}”
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CitationStack;
