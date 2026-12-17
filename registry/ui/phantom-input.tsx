"use client";

import * as React from "react";
import { CornerDownRight, Sparkles, Terminal } from "lucide-react";

export type PhantomInputVariant = "editor" | "minimal" | "terminal";

export interface PhantomInputProps {
  suggestions?: string[];
  variant?: PhantomInputVariant;
  placeholder?: string;
  showHints?: boolean;
  onAccept?: (value: string) => void;
  className?: string;
}

export const DEFAULT_PHANTOM_SUGGESTIONS = [
  "Refactor the WebGL shader pass to reuse an offscreen half-float render target",
  "Create a spring-damped motion hook with reduced-motion fallback",
  "Stream token-level reasoning traces with collapsible tool call payloads",
  "Generate TypeScript registry metadata for all interactive UI primitives",
];

export function PhantomInput({
  suggestions = DEFAULT_PHANTOM_SUGGESTIONS,
  variant = "editor",
  placeholder = "Start typing a prompt (e.g. 'Refactor', 'Create', 'Stream')...",
  showHints = true,
  onAccept,
  className = "",
}: PhantomInputProps) {
  const [value, setValue] = React.useState("Refactor ");
  const [cycleIdx, setCycleIdx] = React.useState(0);

  const safeSuggestions =
    suggestions.length > 0 ? suggestions : DEFAULT_PHANTOM_SUGGESTIONS;

  const matchingSuggestions = React.useMemo(() => {
    const lower = value.toLowerCase();
    if (!lower) return safeSuggestions;
    const prefixMatches = safeSuggestions.filter((s) =>
      s.toLowerCase().startsWith(lower)
    );
    return prefixMatches;
  }, [value, safeSuggestions]);

  const activeSuggestion =
    matchingSuggestions.length > 0
      ? matchingSuggestions[cycleIdx % matchingSuggestions.length]
      : null;

  const ghostSuffix =
    activeSuggestion && activeSuggestion.length > value.length
      ? activeSuggestion.slice(value.length)
      : "";

  const acceptAll = () => {
    if (!activeSuggestion) return;
    setValue(activeSuggestion);
    onAccept?.(activeSuggestion);
  };

  const acceptNextWord = () => {
    if (!ghostSuffix) return;
    const match = ghostSuffix.match(/^\s*\S+\s?/);
    if (!match) return acceptAll();
    const next = value + match[0];
    setValue(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab" && ghostSuffix) {
      e.preventDefault();
      acceptAll();
    } else if (e.key === "ArrowRight" && e.altKey && ghostSuffix) {
      e.preventDefault();
      acceptNextWord();
    } else if (e.key === "]" && e.altKey && matchingSuggestions.length > 1) {
      e.preventDefault();
      setCycleIdx((i) => i + 1);
    }
  };

  const isTerminal = variant === "terminal";

  return (
    <div
      className={`w-full max-w-xl rounded-2xl border p-4 transition-colors ${
        isTerminal
          ? "border-emerald-500/25 bg-[#090d0b] font-mono text-emerald-100 shadow-2xl"
          : variant === "minimal"
            ? "border-zinc-200/80 bg-white/90 text-zinc-900 shadow-sm dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
            : "border-zinc-200/90 bg-white text-zinc-900 shadow-xl dark:border-white/12 dark:bg-zinc-950 dark:text-zinc-100"
      } ${className}`}
    >
      {variant !== "minimal" && (
        <div className="mb-2.5 flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium opacity-70">
            {isTerminal ? (
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{isTerminal ? "kilo-cli — ghost prompt" : "Phantom Complete"}</span>
          </span>
          {matchingSuggestions.length > 1 && (
            <button
              type="button"
              onClick={() => setCycleIdx((i) => i + 1)}
              className="rounded-md border border-current/15 px-2 py-0.5 text-[10px] opacity-70 transition hover:opacity-100 cursor-pointer"
            >
              Cycle ({(cycleIdx % matchingSuggestions.length) + 1}/
              {matchingSuggestions.length})
            </button>
          )}
        </div>
      )}

      {/* Overlaid Ghost Text Input */}
      <div
        className={`relative flex items-center rounded-xl border px-3.5 py-3 ${
          isTerminal
            ? "border-emerald-500/20 bg-black/50"
            : "border-zinc-200 bg-zinc-50/70 dark:border-white/10 dark:bg-white/[0.03]"
        }`}
      >
        <div className="relative w-full overflow-hidden text-sm leading-6">
          {/* Ghost Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none flex whitespace-pre select-none"
          >
            <span className="text-transparent">{value}</span>
            <span
              className={
                isTerminal
                  ? "text-emerald-400/40"
                  : "text-zinc-400 dark:text-zinc-500"
              }
            >
              {ghostSuffix}
            </span>
          </div>

          {/* Interactive Input */}
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setCycleIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Phantom autocomplete input"
            className="absolute inset-0 w-full bg-transparent text-sm leading-6 outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
        </div>
      </div>

      {/* Hints & Quick Actions */}
      {showHints && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-70">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-current/20 px-1.5 py-0.5 font-mono text-[10px]">
                Tab
              </kbd>
              Accept all
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-current/20 px-1.5 py-0.5 font-mono text-[10px]">
                Alt+→
              </kbd>
              Next word
            </span>
          </div>

          {ghostSuffix && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={acceptNextWord}
                className="rounded-md border border-current/15 px-2 py-0.5 text-[10px] font-medium transition hover:bg-current/5 cursor-pointer"
              >
                +1 Word
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 cursor-pointer"
              >
                <CornerDownRight className="h-2.5 w-2.5" />
                Complete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default PhantomInput;
