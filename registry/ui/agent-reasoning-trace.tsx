"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  FileCode,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type TraceStepStatus = "pending" | "running" | "done" | "error";

export interface ReasoningStep {
  id: string;
  title: string;
  detail?: string;
  kind?: "search" | "code" | "terminal" | "think";
  status: TraceStepStatus;
  durationMs?: number;
  snippet?: string;
}

export type ReasoningTraceVariant = "timeline" | "compact" | "terminal";

export interface AgentReasoningTraceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Custom steps array. When omitted, runs an interactive 4-step demo trace. */
  steps?: ReasoningStep[];
  /** Header title for the trace panel. */
  title?: string;
  /** Visual presentation style. */
  variant?: ReasoningTraceVariant;
  /** Whether the trace body starts expanded. */
  defaultExpanded?: boolean;
  /** Automatically progress through the default steps. */
  autoPlay?: boolean;
  /** Interval in ms between demo step transitions. */
  stepIntervalMs?: number;
  /** Accent color for active/done indicators. */
  accentColor?: string;
}

const DEFAULT_STEPS: Omit<ReasoningStep, "status">[] = [
  {
    id: "search",
    title: "Scanning workspace symbols",
    detail: "Matched 14 files in registry/ui/*",
    kind: "search",
    durationMs: 420,
    snippet: "rg -n 'export interface' registry/ui/prompt-bar.tsx",
  },
  {
    id: "think",
    title: "Planning component architecture",
    detail: "Aligning state machine & keyboard shortcuts",
    kind: "think",
    durationMs: 680,
    snippet: "States: idle -> composing -> streaming -> settled",
  },
  {
    id: "code",
    title: "Generating TypeScript primitives",
    detail: "Wrote 214 lines with motion/react transitions",
    kind: "code",
    durationMs: 840,
    snippet: "export function PromptBar({ variant = 'default', ...props })",
  },
  {
    id: "terminal",
    title: "Verifying typecheck & bundle",
    detail: "npx tsc --noEmit exited with code 0",
    kind: "terminal",
    durationMs: 560,
    snippet: "✓ 0 errors · 195/195 static routes ready",
  },
];

function KindIcon({ kind }: { kind?: ReasoningStep["kind"] }) {
  if (kind === "search") return <Search className="h-3.5 w-3.5" />;
  if (kind === "code") return <FileCode className="h-3.5 w-3.5" />;
  if (kind === "terminal") return <Terminal className="h-3.5 w-3.5" />;
  return <Sparkles className="h-3.5 w-3.5" />;
}

export function AgentReasoningTrace({
  steps: controlledSteps,
  title = "Agent Reasoning",
  variant = "timeline",
  defaultExpanded = true,
  autoPlay = true,
  stepIntervalMs = 900,
  accentColor = "#22c55e",
  className,
  ...props
}: AgentReasoningTraceProps) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const [openSnippets, setOpenSnippets] = React.useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = React.useState(autoPlay ? 0 : DEFAULT_STEPS.length);
  const [replaySeed, setReplaySeed] = React.useState(0);

  React.useEffect(() => {
    if (controlledSteps || !autoPlay) return;
    setActiveIndex(0);
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setActiveIndex(idx);
      if (idx >= DEFAULT_STEPS.length) {
        window.clearInterval(id);
      }
    }, Math.max(300, stepIntervalMs));
    return () => window.clearInterval(id);
  }, [controlledSteps, autoPlay, stepIntervalMs, replaySeed]);

  const resolvedSteps: ReasoningStep[] = React.useMemo(() => {
    if (controlledSteps) return controlledSteps;
    return DEFAULT_STEPS.map((s, idx) => ({
      ...s,
      status:
        idx < activeIndex
          ? "done"
          : idx === activeIndex
            ? "running"
            : "pending",
    }));
  }, [controlledSteps, activeIndex]);

  const isRunning = resolvedSteps.some((s) => s.status === "running");
  const totalMs = resolvedSteps.reduce(
    (acc, s) => (s.status === "done" && s.durationMs ? acc + s.durationMs : acc),
    0
  );

  const toggleSnippet = (id: string) => {
    setOpenSnippets((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className={cn(
        "w-full max-w-xl mx-auto rounded-2xl border text-neutral-100 overflow-hidden",
        variant === "terminal"
          ? "bg-[#09090b] border-white/[0.12] font-mono"
          : "bg-[#111113] border-white/[0.1]",
        className
      )}
      {...props}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.06]">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full shrink-0",
              isRunning && "animate-pulse"
            )}
            style={{ backgroundColor: isRunning ? accentColor : "#a1a1aa" }}
          />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-white truncate">
            {title}
          </span>
          <span className="text-[11.5px] font-mono text-neutral-400 shrink-0">
            {isRunning
              ? "Thinking..."
              : `Thought for ${(totalMs / 1000).toFixed(1)}s · ${resolvedSteps.length} steps`}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {!controlledSteps && (
            <button
              type="button"
              onClick={() => setReplaySeed((s) => s + 1)}
              className="h-7 w-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Replay reasoning trace"
              title="Replay"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="h-7 w-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label={expanded ? "Collapse trace" : "Expand trace"}
          >
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                expanded && "rotate-180"
              )}
            />
          </button>
        </div>
      </div>

      {/* Collapsible Body */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className={cn("px-4 py-3", variant === "compact" ? "space-y-1.5" : "space-y-2.5")}>
              {resolvedSteps.map((step, idx) => {
                const isLast = idx === resolvedSteps.length - 1;
                const isSnippetOpen = Boolean(openSnippets[step.id]);
                return (
                  <div key={step.id} className="relative flex gap-3">
                    {/* Vertical Connector */}
                    {variant === "timeline" && !isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[11px] top-6 bottom-[-10px] w-px bg-white/[0.08]"
                      />
                    )}

                    {/* Step Status Node */}
                    <div
                      className={cn(
                        "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-neutral-300",
                        step.status === "done" && "border-white/15 bg-white/[0.06]",
                        step.status === "running" && "border-white/30 bg-white/[0.1]",
                        step.status === "pending" && "border-white/[0.06] bg-transparent text-neutral-600",
                        step.status === "error" && "border-rose-500/40 bg-rose-500/10 text-rose-400"
                      )}
                      style={
                        step.status === "done"
                          ? { borderColor: `${accentColor}55`, color: accentColor }
                          : step.status === "running"
                            ? { borderColor: accentColor, color: accentColor }
                            : undefined
                      }
                    >
                      {step.status === "done" ? (
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      ) : step.status === "error" ? (
                        <X className="h-3 w-3 stroke-[2.5]" />
                      ) : (
                        <KindIcon kind={step.kind} />
                      )}
                    </div>

                    {/* Step Content */}
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => step.snippet && toggleSnippet(step.id)}
                          className={cn(
                            "text-left text-[13px] font-medium truncate",
                            step.status === "pending" ? "text-neutral-500" : "text-neutral-200",
                            step.snippet && "hover:text-white cursor-pointer"
                          )}
                        >
                          {step.title}
                        </button>
                        {step.durationMs !== undefined && step.status === "done" && (
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-500">
                            {step.durationMs}ms
                          </span>
                        )}
                      </div>

                      {variant !== "compact" && step.detail && (
                        <p className="text-[12px] text-neutral-400 mt-0.5 truncate">
                          {step.detail}
                        </p>
                      )}

                      <AnimatePresence initial={false}>
                        {isSnippetOpen && step.snippet && (
                          <motion.pre
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="mt-2 overflow-x-auto rounded-lg border border-white/[0.08] bg-black/50 px-3 py-2 font-mono text-[11.5px] text-neutral-300"
                          >
                            {step.snippet}
                          </motion.pre>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AgentReasoningTrace;
