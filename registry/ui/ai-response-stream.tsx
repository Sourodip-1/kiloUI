"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface StreamCitation {
  id: number;
  title: string;
  domain: string;
  href?: string;
}

export type ResponseStreamVariant = "editorial" | "card" | "minimal";

export interface AiResponseStreamProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Full response text supporting inline `[1]` citation markers. */
  content?: string;
  /** Citation metadata linked to inline markers. */
  citations?: StreamCitation[];
  /** Model badge label in the header. */
  modelLabel?: string;
  /** Milliseconds per token during streaming. */
  speedMs?: number;
  /** Visual container variant. */
  variant?: ResponseStreamVariant;
  /** Display inline citation pills and sources drawer. */
  showCitations?: boolean;
  /** Display live tokens-per-second readout. */
  showMetrics?: boolean;
  /** Start streaming automatically on mount. */
  autoStart?: boolean;
  /** Accent color for the streaming caret and active citations. */
  accentColor?: string;
}

const DEFAULT_CONTENT =
  "To keep animations locked at 60fps during rapid scrolling, drive transforms directly on the compositor thread rather than mutating layout properties [1]. Combine a spring-damped velocity signal with IntersectionObserver pausing so off-screen shaders consume zero GPU cycles [2].";

const DEFAULT_CITATIONS: StreamCitation[] = [
  { id: 1, title: "Compositor-Only Animations Guide", domain: "web.dev", href: "#citation-1" },
  { id: 2, title: "Motion Springs & Scroll Velocity", domain: "motion.dev", href: "#citation-2" },
  { id: 3, title: "IntersectionObserver Lifecycle", domain: "developer.mozilla.org", href: "#citation-3" },
];

export function AiResponseStream({
  content = DEFAULT_CONTENT,
  citations = DEFAULT_CITATIONS,
  modelLabel = "Gemini 4 Pro",
  speedMs = 28,
  variant = "card",
  showCitations = true,
  showMetrics = true,
  autoStart = true,
  accentColor = "#38bdf8",
  className,
  ...props
}: AiResponseStreamProps) {
  const words = React.useMemo(() => content.split(" "), [content]);
  const [visibleCount, setVisibleCount] = React.useState(autoStart ? 0 : words.length);
  const [replaySeed, setReplaySeed] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const [feedback, setFeedback] = React.useState<"up" | "down" | null>(null);
  const [sourcesOpen, setSourcesOpen] = React.useState(false);
  const [activeCitation, setActiveCitation] = React.useState<number | null>(null);

  const isStreaming = visibleCount < words.length;
  const tokPerSec = Math.round(1000 / Math.max(10, speedMs));

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !autoStart) {
      setVisibleCount(words.length);
      return;
    }
    setVisibleCount(0);
    let count = 0;
    const id = window.setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count >= words.length) {
        window.clearInterval(id);
      }
    }, Math.max(10, speedMs));
    return () => window.clearInterval(id);
  }, [words, speedMs, autoStart, replaySeed]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const renderedTokens = React.useMemo(() => {
    return words.slice(0, visibleCount).map((word, idx) => {
      const match = word.match(/^\[(\d+)\]([.,;:]?)$/);
      if (match && showCitations) {
        const num = Number(match[1]);
        const punct = match[2] ?? "";
        const isActive = activeCitation === num;
        return (
          <React.Fragment key={idx}>
            <button
              type="button"
              onClick={() => {
                setActiveCitation(num);
                setSourcesOpen(true);
              }}
              style={
                isActive
                  ? { borderColor: accentColor, color: accentColor }
                  : undefined
              }
              className="mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] px-1 font-mono text-[10px] text-neutral-300 hover:border-white/40 hover:text-white transition-colors cursor-pointer align-middle"
            >
              {num}
            </button>
            {punct}{" "}
          </React.Fragment>
        );
      }
      return <React.Fragment key={idx}>{word} </React.Fragment>;
    });
  }, [words, visibleCount, showCitations, activeCitation, accentColor]);

  return (
    <div
      className={cn(
        "w-full max-w-xl mx-auto text-neutral-100",
        variant === "card" &&
          "rounded-2xl border border-white/[0.1] bg-[#111113] p-5 shadow-xl",
        variant === "editorial" &&
          "rounded-xl border-l-2 border-white/20 bg-white/[0.02] px-5 py-4",
        variant === "minimal" && "p-2",
        className
      )}
      {...props}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05]"
            style={{ color: accentColor }}
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-[12.5px] font-medium text-neutral-200">
            {modelLabel}
          </span>
          {isStreaming && (
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-mono text-neutral-400">
              Streaming
            </span>
          )}
        </div>

        {showMetrics && (
          <span className="font-mono text-[11px] tabular-nums text-neutral-500">
            {tokPerSec} tok/s
          </span>
        )}
      </div>

      {/* Streamed Content */}
      <p className="text-[14px] leading-[1.65] text-neutral-200">
        {renderedTokens}
        {isStreaming && (
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0.25, 1] }}
            transition={{ duration: 0.7, repeat: Infinity }}
            style={{
              backgroundColor: accentColor,
              boxShadow: `0 0 8px ${accentColor}`,
            }}
            className="inline-block h-4 w-1.5 rounded-sm align-middle ml-0.5"
          />
        )}
      </p>

      {/* Expandable Citations Drawer */}
      {showCitations && citations.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setSourcesOpen((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] px-2.5 py-1 text-[11.5px] font-medium text-neutral-300 transition-colors cursor-pointer"
          >
            <span>{citations.length} Sources</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-neutral-400 transition-transform",
                sourcesOpen && "rotate-180"
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {sourcesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {citations.map((c) => (
                    <a
                      key={c.id}
                      href={c.href ?? "#"}
                      className={cn(
                        "group rounded-xl border p-2.5 transition-colors block",
                        activeCitation === c.id
                          ? "border-white/30 bg-white/[0.08]"
                          : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]"
                      )}
                    >
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-neutral-400">
                        <span>[{c.id}] {c.domain}</span>
                        <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                      </div>
                      <p className="mt-1 text-[12px] font-medium text-neutral-200 line-clamp-1">
                        {c.title}
                      </p>
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="h-7 px-2 rounded-md flex items-center gap-1.5 text-[11.5px] text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>

          <button
            type="button"
            onClick={() => setReplaySeed((s) => s + 1)}
            className="h-7 px-2 rounded-md flex items-center gap-1.5 text-[11.5px] text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFeedback((f) => (f === "up" ? null : "up"))}
            aria-label="Helpful response"
            className={cn(
              "h-7 w-7 rounded-md flex items-center justify-center transition-colors cursor-pointer",
              feedback === "up"
                ? "bg-emerald-500/15 text-emerald-400"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"
            )}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setFeedback((f) => (f === "down" ? null : "down"))}
            aria-label="Unhelpful response"
            className={cn(
              "h-7 w-7 rounded-md flex items-center justify-center transition-colors cursor-pointer",
              feedback === "down"
                ? "bg-rose-500/15 text-rose-400"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"
            )}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default AiResponseStream;
