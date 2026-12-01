"use client";

import React, { useState } from "react";
import { Check, Copy, Layers, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";

export type MandapaPlinthVariant = "featured" | "wide" | "tall" | "compact";

export interface MandapaPlinthCardProps {
  title?: string;
  slug?: string;
  description?: string;
  cli?: string;
  category?: string;
  variant?: MandapaPlinthVariant;
  endpointsCount?: number;
  sampleTools?: string[];
  onInspect?: () => void;
  onCopyCommand?: (command: string) => void;
  className?: string;
}

export function MandapaPlinthCard({
  title = "Stripe Payments API",
  slug = "@stripe-mcp",
  description = "Complete subscriptions, checkout sessions, webhooks, and billing telemetry compiled into lean isolated tools.",
  cli = "npx @kilo-ui/cli add stripe-mcp",
  category = "Payments",
  variant = "compact",
  endpointsCount = 486,
  sampleTools = ["search_charges", "create_checkout", "refund_payment"],
  onInspect,
  onCopyCommand,
  className,
}: MandapaPlinthCardProps) {
  const [copiedBar, setCopiedBar] = useState(false);
  const [copiedAction, setCopiedAction] = useState(false);

  const handleCopyBar = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(cli);
    setCopiedBar(true);
    setTimeout(() => setCopiedBar(false), 1600);
    onCopyCommand?.(cli);
  };

  const handlePrimaryAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCopiedAction(true);
    setTimeout(() => setCopiedAction(false), 1600);
    onInspect?.();
  };

  const isFeatured = variant === "featured";
  const isWide = variant === "wide";
  const isTall = variant === "tall";

  const commandBar = (
    <button
      type="button"
      onClick={handleCopyBar}
      className="group/cmd flex w-full items-center justify-between gap-2 border border-[var(--border)] hover:border-[#EA580C]/60 rounded-lg px-3 py-1.5 text-left font-mono text-[11px] bg-[var(--bg-main)] transition-colors cursor-pointer"
      title="Click to copy command"
    >
      <span className="truncate text-[var(--text-primary)]">{cli}</span>
      {copiedBar ? (
        <Check className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/cmd:text-[var(--text-primary)] shrink-0 transition-colors" />
      )}
    </button>
  );

  return (
    <article
      onClick={onInspect}
      className={cn(
        "group relative h-full flex flex-col justify-between rounded-2xl border cursor-pointer bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-md select-none overflow-hidden",
        isFeatured
          ? "p-5 border-[var(--border-hover)] hover:border-[#EA580C]/60 shadow-xs"
          : "p-4 sm:p-5 border-[var(--border)] hover:border-[var(--text-primary)]/30 shadow-2xs",
        className
      )}
    >
      {isFeatured ? (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 h-full">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-sans text-sm font-semibold group-hover:text-[#EA580C] transition-colors">
                    {title}
                  </h3>
                  {category && (
                    <span className="hidden sm:inline font-sans text-xs text-[var(--text-muted)] shrink-0">
                      · {category}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate font-mono text-xs text-[var(--text-muted)]">
                  {slug}
                  {endpointsCount > 0 && <span className="ml-2 font-sans text-[11px]">· {endpointsCount} endpoints</span>}
                </p>
              </div>
            </div>
            <p className="line-clamp-2 font-sans text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
          </div>

          <div className="flex flex-col justify-center gap-2.5 md:w-[250px] shrink-0 md:border-l md:border-[var(--border)] md:pl-5">
            {commandBar}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyBar}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-3 py-1.5 text-xs font-medium hover:border-[#EA580C]/50 hover:text-[#EA580C] transition cursor-pointer"
              >
                {copiedBar ? "Copied CLI" : "CLI Setup"}
              </button>
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9531E] bg-[#D9531E]/10 px-3 py-1.5 text-xs font-semibold text-[#E85D2A] hover:bg-[#D9531E] hover:text-white transition cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                {copiedAction ? "Inspected" : "Inspect"}
              </button>
            </div>
          </div>
        </div>
      ) : isWide ? (
        <div className="flex flex-col justify-between h-full gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-[#EA580C]" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-sans text-sm font-semibold group-hover:text-[#EA580C] transition-colors">
                    {title}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-xs text-[var(--text-muted)]">
                    {slug} {category && `· ${category}`}
                  </p>
                </div>
              </div>
              {endpointsCount > 0 && (
                <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-main)] px-2 py-0.5 font-sans font-medium text-[11px] tabular-nums">
                  {endpointsCount} ops
                </span>
              )}
            </div>
            <p className="line-clamp-2 font-sans text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
          </div>

          <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border)]">
            <div className="flex-1 min-w-0">{commandBar}</div>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#D9531E] bg-[#D9531E]/10 px-3 py-1.5 text-xs font-semibold text-[#E85D2A] hover:bg-[#D9531E] hover:text-white transition cursor-pointer"
            >
              Inspect
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={isTall ? "space-y-3.5" : "space-y-2.5"}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-[#EA580C]" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-sans text-sm font-semibold group-hover:text-[#EA580C] transition-colors">
                    {title}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-xs text-[var(--text-muted)]">{slug}</p>
                </div>
              </div>
              {endpointsCount > 0 && (
                <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-main)] px-2 py-0.5 font-sans font-medium text-[11px] tabular-nums">
                  {endpointsCount} ops
                </span>
              )}
            </div>

            <p className={cn("font-sans text-xs text-[var(--text-secondary)] leading-relaxed", isTall ? "line-clamp-4" : "line-clamp-2 min-h-[34px]")}>
              {description}
            </p>

            {isTall && sampleTools.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {sampleTools.slice(0, 3).map((tool) => (
                  <span
                    key={tool}
                    className="px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] font-mono text-[10.5px] text-[var(--text-secondary)] truncate max-w-[165px]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3">
            {commandBar}
            <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={handleCopyBar}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-3 py-1 text-xs font-medium hover:border-[#EA580C]/50 hover:text-[#EA580C] transition cursor-pointer"
              >
                {copiedBar ? "Copied" : "Copy CLI"}
              </button>
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9531E] bg-[#D9531E]/10 px-3 py-1 text-xs font-semibold text-[#E85D2A] hover:bg-[#D9531E] hover:text-white transition cursor-pointer"
              >
                {copiedAction ? "Opened" : "Inspect"}
              </button>
            </div>
          </div>
        </>
      )}
    </article>
  );
}

export default MandapaPlinthCard;

