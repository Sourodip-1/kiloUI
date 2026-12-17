"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check, Copy, GitCompare, RotateCcw, X } from "lucide-react";

export type RevisionMode = "inline" | "split" | "clean";

export interface RevisionLensProps {
  original?: string;
  revised?: string;
  title?: string;
  mode?: RevisionMode;
  showStats?: boolean;
  onAccept?: (revised: string) => void;
  onReject?: (original: string) => void;
  className?: string;
}

interface DiffToken {
  type: "equal" | "add" | "remove";
  text: string;
}

function computeWordDiff(a: string, b: string): DiffToken[] {
  const wordsA = a.split(/(\s+)/);
  const wordsB = b.split(/(\s+)/);
  const m = wordsA.length;
  const n = wordsB.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (wordsA[i] === wordsB[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (wordsA[i] === wordsB[j]) {
      out.push({ type: "equal", text: wordsA[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: "remove", text: wordsA[i] });
      i++;
    } else {
      out.push({ type: "add", text: wordsB[j] });
      j++;
    }
  }
  while (i < m) out.push({ type: "remove", text: wordsA[i++] });
  while (j < n) out.push({ type: "add", text: wordsB[j++] });
  return out;
}

const DEFAULT_ORIGINAL =
  "Our runtime processes user prompts sequentially using a blocking queue, which causes noticeable latency spikes when multiple tool calls execute.";

const DEFAULT_REVISED =
  "Our runtime schedules user prompts concurrently through an async DAG executor, eliminating latency spikes while parallel tool calls stream live.";

export function RevisionLens({
  original = DEFAULT_ORIGINAL,
  revised = DEFAULT_REVISED,
  title = "AI Rewrite Proposal",
  mode: controlledMode,
  showStats = true,
  onAccept,
  onReject,
  className = "",
}: RevisionLensProps) {
  const [internalMode, setInternalMode] = React.useState<RevisionMode>(
    controlledMode ?? "inline"
  );
  const [decision, setDecision] = React.useState<
    "pending" | "accepted" | "rejected"
  >("pending");
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (controlledMode) setInternalMode(controlledMode);
  }, [controlledMode]);

  const activeMode = controlledMode ?? internalMode;

  const tokens = React.useMemo(
    () => computeWordDiff(original, revised),
    [original, revised]
  );

  const stats = React.useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const t of tokens) {
      if (!t.text.trim()) continue;
      if (t.type === "add") added++;
      if (t.type === "remove") removed++;
    }
    return { added, removed };
  }, [tokens]);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(
        decision === "rejected" ? original : revised
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div
      className={`w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-200/85 bg-white text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-zinc-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          <span className="text-xs font-semibold tracking-tight">{title}</span>
          {showStats && (
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-600 dark:text-emerald-400">
                +{stats.added}
              </span>
              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-600 dark:text-rose-400">
                -{stats.removed}
              </span>
            </div>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
          {(["inline", "split", "clean"] as const).map((m) => {
            const active = activeMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setInternalMode(m)}
                className={`relative rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Diff Viewport */}
      <div className="p-4 sm:p-5">
        {activeMode === "split" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-3.5">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Original
              </div>
              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {tokens
                  .filter((t) => t.type !== "add")
                  .map((t, idx) =>
                    t.type === "remove" ? (
                      <span
                        key={idx}
                        className="rounded bg-rose-500/20 px-0.5 text-rose-700 line-through dark:text-rose-300"
                      >
                        {t.text}
                      </span>
                    ) : (
                      <span key={idx}>{t.text}</span>
                    )
                  )}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3.5">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Proposed
              </div>
              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {tokens
                  .filter((t) => t.type !== "remove")
                  .map((t, idx) =>
                    t.type === "add" ? (
                      <span
                        key={idx}
                        className="rounded bg-emerald-500/20 px-0.5 text-emerald-800 dark:text-emerald-300"
                      >
                        {t.text}
                      </span>
                    ) : (
                      <span key={idx}>{t.text}</span>
                    )
                  )}
              </p>
            </div>
          </div>
        ) : activeMode === "clean" ? (
          <motion.p
            key={decision}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200"
          >
            {decision === "rejected" ? original : revised}
          </motion.p>
        ) : (
          <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
            {tokens.map((t, idx) => {
              if (t.type === "remove") {
                if (decision === "accepted") return null;
                return (
                  <span
                    key={idx}
                    className="rounded bg-rose-500/15 px-0.5 text-rose-700 line-through decoration-rose-500/70 dark:text-rose-300"
                  >
                    {t.text}
                  </span>
                );
              }
              if (t.type === "add") {
                if (decision === "rejected") return null;
                return (
                  <span
                    key={idx}
                    className="rounded bg-emerald-500/15 px-0.5 font-medium text-emerald-800 dark:text-emerald-300"
                  >
                    {t.text}
                  </span>
                );
              }
              return <span key={idx}>{t.text}</span>;
            })}
          </p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/80 bg-zinc-50/50 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2 text-xs">
          {decision === "pending" ? (
            <span className="text-zinc-500 dark:text-zinc-400">
              Review changes before applying
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                decision === "accepted"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {decision === "accepted" ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Rewrite applied
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5" /> Kept original
                </>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white cursor-pointer"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>

          {decision !== "pending" ? (
            <button
              type="button"
              onClick={() => setDecision("pending")}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setDecision("rejected");
                  onReject?.(original);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-rose-500/40 hover:text-rose-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-rose-400 cursor-pointer"
              >
                <X className="h-3 w-3" />
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecision("accepted");
                  onAccept?.(revised);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
              >
                <Check className="h-3 w-3" />
                Accept
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default RevisionLens;
