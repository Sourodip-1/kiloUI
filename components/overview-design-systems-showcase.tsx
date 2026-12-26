"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Copy, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppShell } from "@/components/app-shell";
import { BIG_TECH_OS_SYSTEMS } from "@/lib/design-systems/categories/big-tech-os";
import { DEVTOOLS_INFRA_SYSTEMS } from "@/lib/design-systems/categories/devtools-infra";
import { INDIAN_TECH_SYSTEMS } from "@/lib/design-systems/categories/indian-tech";
import {
  CATEGORY_META,
  type AestheticStyle,
  type DesignSystemPreset,
} from "@/lib/design-systems/types";
import { buildAgentInitPrompt } from "@/lib/design-systems/prompt-builder";

const STYLE_LABELS: Record<AestheticStyle, string> = {
  flat: "Flat",
  bordered: "Bordered",
  elevated: "Elevated",
  "tactile-3d": "Tactile 3D",
  glass: "Glass",
};

const FEATURED_SYSTEM_IDS = [
  "vercel-geist",
  "apple-hig",
  "google-m3",
  "ibm-carbon",
  "github-primer",
  "cred-neopop",
] as const;

const SYSTEM_POOL: Record<string, DesignSystemPreset> = Object.fromEntries(
  [...BIG_TECH_OS_SYSTEMS, ...DEVTOOLS_INFRA_SYSTEMS, ...INDIAN_TECH_SYSTEMS].map((s) => [
    s.id,
    s,
  ])
);

const FEATURED_SYSTEMS: DesignSystemPreset[] = FEATURED_SYSTEM_IDS.map(
  (id) => SYSTEM_POOL[id]
).filter((s): s is DesignSystemPreset => Boolean(s));

export function OverviewDesignSystemsShowcase() {
  const { showToast, theme } = useAppShell();
  const prefersReducedMotion = useReducedMotion();
  const [previewMode, setPreviewMode] = React.useState<"light" | "dark">(
    theme === "light" ? "light" : "dark"
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.72 };

  const handleCopyPrompt = async (system: DesignSystemPreset) => {
    try {
      const prompt = buildAgentInitPrompt(system, {
        agent: "universal",
        framework: "nextjs-app",
        styling: "tailwind-v4",
      });
      await navigator.clipboard.writeText(prompt);
      setCopiedId(system.id);
      showToast(`Copied ${system.company} ${system.name} init prompt`);
      setTimeout(() => setCopiedId((prev) => (prev === system.id ? null : prev)), 2000);
    } catch {
      showToast("Failed to copy prompt");
    }
  };

  return (
    <section className="space-y-4 pt-4 border-t border-[var(--border)]">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Design Systems
            </h2>
            <span className="inline-flex items-center rounded-full border border-[var(--border)]/70 bg-[var(--surface-secondary)]/65 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]">
              88 Systems · 10 Industries
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Real company design languages — live preview on Kilo UI primitives and copy AI agent init prompts.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <LayoutGroup id="overview-ds-mode">
            <div
              role="group"
              aria-label="Design systems swatch preview theme"
              className="inline-flex h-8 items-center rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/85 p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              {(
                [
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = previewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewMode(id)}
                    aria-pressed={active}
                    className={cn(
                      "relative inline-flex items-center gap-1.5 h-full px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors",
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="overview-ds-mode-pill"
                        transition={spring}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
                      />
                    )}
                    <Icon className="relative z-10 h-3 w-3" aria-hidden="true" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <Link
            href="/design-systems"
            prefetch={false}
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            <span>Explore all 88</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      {/* 6-Card Flagship Watermark Grid */}
      <motion.div
        key={previewMode}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {FEATURED_SYSTEMS.map((system) => {
          const t = system.tokens[previewMode];
          const isCopied = copiedId === system.id;
          const swatches = [
            { label: "background", color: t.background },
            { label: "surface", color: t.surface },
            { label: "primary", color: t.primary },
            { label: "accent", color: t.accent },
            { label: "border", color: t.border },
          ];

          return (
            <motion.article
              key={system.id}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-[var(--border)]/70 bg-[var(--surface-elevated)]/65 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden transition-colors duration-200"
            >
              {/* Tinted Watermark Header Stage */}
              <div
                className="relative h-28 overflow-hidden p-4 flex flex-col justify-between border-b border-[var(--border)]/50"
                style={{
                  backgroundColor: t.background,
                  backgroundImage: `radial-gradient(110% 90% at 100% 0%, color-mix(in oklab, ${t.primary} 22%, transparent), transparent 70%)`,
                }}
              >
                {/* Oversized Company Name Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -bottom-2.5 -right-2 font-sans font-black tracking-[-0.05em] leading-none whitespace-nowrap text-[2.65rem] sm:text-[2.9rem] opacity-[0.13] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:-translate-x-1 group-hover:opacity-[0.22]"
                  style={{ color: t.foreground }}
                >
                  {system.company}
                </span>

                {/* Top Row: Company Name + Verified Mark + 5-Dot Swatch Pill */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="text-sm font-bold tracking-[-0.02em] truncate"
                      style={{ color: t.foreground }}
                    >
                      {system.company}
                    </span>
                    {system.tokenStatus === "verified" && (
                      <span
                        title="Verified tokens"
                        aria-label="Verified tokens"
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current/25"
                        style={{ color: t.foreground }}
                      >
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border shrink-0 backdrop-blur-md",
                      previewMode === "light"
                        ? "bg-[#111214]/92 border-white/15 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.35)]"
                        : "border-white/15"
                    )}
                    style={
                      previewMode === "light"
                        ? undefined
                        : {
                            backgroundColor: `color-mix(in oklab, ${t.surface} 68%, transparent)`,
                            borderColor: `color-mix(in oklab, ${t.foreground} 16%, transparent)`,
                          }
                    }
                  >
                    {swatches.map((s) => (
                      <span
                        key={s.label}
                        title={`${s.label}: ${s.color}`}
                        className={cn(
                          "h-2.5 w-2.5 rounded-full border",
                          previewMode === "light" ? "border-white/22" : "border-white/20"
                        )}
                        style={{ backgroundColor: s.color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Bottom Style & Radius Micro-Pill */}
                <div className="relative z-10 flex items-center">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium border backdrop-blur-sm opacity-80"
                    style={{
                      color: t.foreground,
                      borderColor: `color-mix(in oklab, ${t.foreground} 18%, transparent)`,
                      backgroundColor: `color-mix(in oklab, ${t.surface} 42%, transparent)`,
                    }}
                  >
                    <span>{STYLE_LABELS[system.shape.style]}</span>
                    <span className="opacity-50">·</span>
                    <span className="tabular-nums">{system.shape.radiusMd}</span>
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] truncate">
                    {system.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {system.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href={`/design-systems/${system.id}`}
                    prefetch={false}
                    className="inline-flex items-center justify-center gap-1.5 h-8.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-main)] text-xs font-medium hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    <span>Preview</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(system)}
                    className="inline-flex items-center justify-center gap-1.5 h-8.5 rounded-full border border-[var(--border)]/80 bg-[var(--surface-secondary)]/55 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isCopied ? (
                        <motion.span
                          key="copied"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.14 }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Check className="h-3 w-3 text-[var(--accent-green)]" aria-hidden="true" />
                          <span>Copied</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.14 }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy Prompt</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </motion.div>

      {/* Industry Quick-Link Strip */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {CATEGORY_META.map((cat) => (
          <Link
            key={cat.id}
            href={`/design-systems?category=${cat.id}`}
            prefetch={false}
            className="inline-flex items-center rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/55 px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-secondary)]/75 hover:text-[var(--text-primary)] transition-colors"
          >
            {cat.shortLabel}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default OverviewDesignSystemsShowcase;
