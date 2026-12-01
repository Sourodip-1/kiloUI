"use client";

import React, { useEffect, useState } from "react";
import { Check, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";

type AnimPhase = "placeholder" | "mistake" | "removing-braces" | "valid";

const PHASE_DURATION_MS: Record<AnimPhase, number> = {
  placeholder: 1400,
  mistake: 2000,
  "removing-braces": 1300,
  valid: 2600,
};

const PHASE_ORDER: AnimPhase[] = ["placeholder", "mistake", "removing-braces", "valid"];

export interface AnimatedEnvGuideProps {
  slug?: string;
  configFile?: string;
  packageName?: string;
  envName?: string;
  sampleToken?: string;
  open?: boolean;
  onClose?: () => void;
  contained?: boolean;
  className?: string;
}

export function AnimatedEnvGuide({
  slug = "github",
  configFile = "mcp.json",
  packageName = "@kilo-ui/cli",
  envName = "GITHUB_TOKEN",
  sampleToken = "ghp_9xK2mP7vL4qR8nW...",
  open = true,
  onClose,
  contained = false,
  className,
}: AnimatedEnvGuideProps) {
  const [phase, setPhase] = useState<AnimPhase>("placeholder");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!open || dismissed) return;
    const timer = setTimeout(() => {
      const idx = PHASE_ORDER.indexOf(phase);
      setPhase(PHASE_ORDER[(idx + 1) % PHASE_ORDER.length]);
    }, PHASE_DURATION_MS[phase]);
    return () => clearTimeout(timer);
  }, [open, dismissed, phase]);

  if (!open || dismissed) {
    return contained ? (
      <div className="p-5 rounded-xl border border-dashed border-[var(--border)] text-center">
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="px-3.5 py-1.5 rounded-lg bg-[#E85D2A] text-white font-mono text-xs cursor-pointer"
        >
          Reopen Env Setup Guide
        </button>
      </div>
    ) : null;
  }

  return (
    <div
      className={cn(
        contained
          ? "relative w-full max-w-[420px] mx-auto"
          : "fixed bottom-7 right-5 sm:right-6 z-[120] w-[calc(100vw-2.5rem)] max-w-[410px] animate-in fade-in slide-in-from-bottom-4 duration-200",
        className
      )}
      role="dialog"
      aria-label={`Environment variable setup guide for ${slug}`}
    >
      <div className="relative w-full rounded-xl border border-white/15 bg-[#111110] text-[#F4F2EE] p-3.5 pb-5 shadow-2xl">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E85D2A]/15 text-[#E85D2A] font-mono text-[10px] font-semibold">
            <Check className="w-2.5 h-2.5" />
            Copied
          </span>
          <h2 className="text-xs font-medium text-[#E7E4DD] truncate">
            In <code className="text-white">{configFile}</code>, remove{" "}
            <code className="text-amber-300">{"${"}</code> and <code className="text-amber-300">{"}"}</code> for{" "}
            <code className="text-[#93C5FD]">{envName}</code>
          </h2>
        </div>

        <div className="grid grid-cols-4 gap-1 text-[10px] font-mono mb-2.5">
          <button
            type="button"
            onClick={() => setPhase("placeholder")}
            className={cn(
              "px-1.5 py-1 rounded text-left truncate transition-colors cursor-pointer",
              phase === "placeholder" ? "bg-white/15 text-white" : "bg-white/5 text-[#8E8A82]"
            )}
          >
            1. Default
          </button>
          <button
            type="button"
            onClick={() => setPhase("mistake")}
            className={cn(
              "px-1.5 py-1 rounded text-left truncate transition-colors cursor-pointer",
              phase === "mistake" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-white/5 text-[#8E8A82]"
            )}
          >
            2. No {"${ }"}
          </button>
          <button
            type="button"
            onClick={() => setPhase("removing-braces")}
            className={cn(
              "px-1.5 py-1 rounded text-left truncate transition-colors cursor-pointer",
              phase === "removing-braces" ? "bg-[#E85D2A]/25 text-orange-300 border border-[#E85D2A]/40" : "bg-white/5 text-[#8E8A82]"
            )}
          >
            3. Strip
          </button>
          <button
            type="button"
            onClick={() => setPhase("valid")}
            className={cn(
              "px-1.5 py-1 rounded text-left truncate transition-colors cursor-pointer",
              phase === "valid" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-white/5 text-[#8E8A82]"
            )}
          >
            4. Ready
          </button>
        </div>

        <div className="rounded-lg bg-[#0B0B0A] border border-white/10 px-3 py-2.5 font-mono text-[11px] leading-relaxed overflow-x-auto">
          <div className="text-[#8E8A82]">{`"${slug}": {`}</div>
          <div className="pl-3.5 text-[#A8A39A]">{`"command": "npx",`}</div>
          <div className="pl-3.5 text-[#A8A39A]">{`"args": ["-y", "${packageName}", "mcp"],`}</div>
          <div className="pl-3.5 text-[#A8A39A]">{`"env": {`}</div>

          <div className="pl-7 flex items-center flex-wrap gap-0.5 min-h-[24px]">
            <span className="text-[#93C5FD]">&quot;{envName}&quot;</span>
            <span className="text-[#A8A39A]">:</span>{" "}
            <span className="text-[#D4CFC4]">&quot;</span>

            {phase === "placeholder" && (
              <span className="px-1 py-0.5 rounded bg-white/10 text-[#C9C4BA] transition-all duration-300">
                {`\${${envName}}`}
              </span>
            )}

            {phase === "mistake" && (
              <span className="inline-flex items-center transition-all duration-300">
                <span className="px-1 rounded bg-red-500/25 text-red-300 border border-red-400/50 font-bold">
                  {"${"}
                </span>
                <span className="text-amber-200">{sampleToken}</span>
                <span className="px-1 rounded bg-red-500/25 text-red-300 border border-red-400/50 font-bold">
                  {"}"}
                </span>
              </span>
            )}

            {phase === "removing-braces" && (
              <span className="inline-flex items-center transition-all duration-500">
                <span className="line-through opacity-35 text-red-400 scale-75 transition-all duration-500">
                  {"${"}
                </span>
                <span className="text-emerald-300 font-medium px-0.5 transition-all duration-500">
                  {sampleToken}
                </span>
                <span className="line-through opacity-35 text-red-400 scale-75 transition-all duration-500">
                  {"}"}
                </span>
              </span>
            )}

            {phase === "valid" && (
              <span className="px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 transition-all duration-300">
                {sampleToken}
              </span>
            )}

            <span className="text-[#D4CFC4]">&quot;</span>
          </div>

          <div className="pl-3.5 text-[#A8A39A]">{`}`}</div>
          <div className="text-[#8E8A82]">{`}`}</div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px] min-h-[18px]">
          <div className="truncate">
            {phase === "placeholder" && <span className="text-[#A8A39A]">Placeholder includes braces by default.</span>}
            {phase === "mistake" && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                Remove braces around your token.
              </span>
            )}
            {phase === "removing-braces" && (
              <span className="inline-flex items-center gap-1 text-orange-300">
                <Sparkles className="w-3 h-3 shrink-0" />
                Stripping template delimiters...
              </span>
            )}
            {phase === "valid" && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Check className="w-3 h-3 shrink-0" />
                Clean secret inside quotes — ready!
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            onClose?.();
          }}
          className="absolute -bottom-3 right-3 px-4 py-1 rounded-full bg-[#E85D2A] hover:bg-[#D24F1F] text-white text-xs font-semibold shadow-lg border border-white/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}

export default AnimatedEnvGuide;

