"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BIG_TECH_OS_SYSTEMS } from "@/lib/design-systems/categories/big-tech-os";
import { DEVTOOLS_INFRA_SYSTEMS } from "@/lib/design-systems/categories/devtools-infra";
import { INDIAN_TECH_SYSTEMS } from "@/lib/design-systems/categories/indian-tech";
import {
  CATEGORY_META,
  type AestheticStyle,
  type DesignSystemPreset,
} from "@/lib/design-systems/types";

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

export function LandingDesignSystemsSection() {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-800/80">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-zinc-500">
            <span>{"// DESIGN SYSTEMS HUB"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Real Company Design Systems
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            88 authentic design systems across 10 industries — live-preview on Kilo UI primitives and copy complete AI agent initialization prompts.
          </p>
        </div>

        <Link
          href="/design-systems"
          prefetch={false}
          className="group inline-flex items-center gap-2 self-start md:self-auto h-10 px-5 rounded-full border border-zinc-700/80 bg-zinc-900/80 hover:bg-zinc-800 hover:border-zinc-600 text-xs font-medium text-zinc-200 hover:text-white transition-all whitespace-nowrap"
        >
          <span>Explore all 88 systems</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 6-Card Dark Editorial Watermark Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURED_SYSTEMS.map((system) => {
          const t = system.tokens.dark;
          const swatches = [
            { label: "background", color: t.background },
            { label: "surface", color: t.surface },
            { label: "primary", color: t.primary },
            { label: "accent", color: t.accent },
            { label: "border", color: t.border },
          ];

          return (
            <Link
              key={system.id}
              href={`/design-systems/${system.id}`}
              prefetch={false}
              className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-600/80 hover:bg-zinc-900/60 overflow-hidden transition-all duration-200"
            >
              {/* Dark Tinted Watermark Header Stage */}
              <div
                className="relative h-28 overflow-hidden p-4 flex flex-col justify-between border-b border-white/[0.06]"
                style={{
                  backgroundColor: t.background,
                  backgroundImage: `radial-gradient(110% 90% at 100% 0%, color-mix(in oklab, ${t.primary} 24%, transparent), transparent 70%)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -bottom-2.5 -right-2 font-sans font-black tracking-[-0.05em] leading-none whitespace-nowrap text-[2.65rem] sm:text-[2.9rem] opacity-[0.14] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:-translate-x-1 group-hover:opacity-[0.24]"
                  style={{ color: t.foreground }}
                >
                  {system.company}
                </span>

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
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border shrink-0 backdrop-blur-md"
                    style={{
                      backgroundColor: `color-mix(in oklab, ${t.surface} 68%, transparent)`,
                      borderColor: `color-mix(in oklab, ${t.foreground} 16%, transparent)`,
                    }}
                  >
                    {swatches.map((s) => (
                      <span
                        key={s.label}
                        title={`${s.label}: ${s.color}`}
                        className="h-2.5 w-2.5 rounded-full border border-white/20"
                        style={{ backgroundColor: s.color }}
                      />
                    ))}
                  </div>
                </div>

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
              <div className="p-4 flex items-end justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <h3 className="text-[15px] font-semibold tracking-tight text-white truncate">
                    {system.name}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate">
                    {system.summary}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-zinc-400 group-hover:text-white transition-colors shrink-0">
                  <span>Preview</span>
                  <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Industry Quick-Links */}
      <div className="flex flex-wrap items-center gap-2 mt-6">
        {CATEGORY_META.map((cat) => (
          <Link
            key={cat.id}
            href={`/design-systems?category=${cat.id}`}
            prefetch={false}
            className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-950/70 px-3 py-1 text-[11px] font-medium text-zinc-400 hover:border-zinc-600 hover:bg-zinc-900 hover:text-white transition-colors"
          >
            {cat.shortLabel}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default LandingDesignSystemsSection;
