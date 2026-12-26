"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Terminal } from "lucide-react";
import { ICONS_LIST } from "@/registry/icons-data";
import { BIG_TECH_OS_SYSTEMS } from "@/lib/design-systems/categories/big-tech-os";
import { DEVTOOLS_INFRA_SYSTEMS } from "@/lib/design-systems/categories/devtools-infra";
import { INDIAN_TECH_SYSTEMS } from "@/lib/design-systems/categories/indian-tech";
import type { DesignSystemPreset } from "@/lib/design-systems/types";

const COMPONENT_CATEGORIES = [
  "Heroes",
  "Actions",
  "Forms & Inputs",
  "Data Display",
  "Navigation",
  "Media & Layout",
  "WebGL Shaders",
  "Cursors",
] as const;

const FEATURED_WEB_HIGHLIGHTS = [
  "Finance Bento",
  "Ash Glow Navbar",
  "Orbital Horizon",
  "Agentic Swarm",
] as const;

const MOBILE_HIGHLIGHTS = [
  "Dynamic Island",
  "Bottom Sheet",
  "Biometric Scanner",
  "Haptic Stepper",
  "Swipe Card",
  "M3 Navigation",
] as const;

const MINI_SYSTEM_IDS = [
  "vercel-geist",
  "apple-hig",
  "google-m3",
  "cred-neopop",
] as const;

const MINI_SYSTEM_POOL: Record<string, DesignSystemPreset> = Object.fromEntries(
  [...BIG_TECH_OS_SYSTEMS, ...DEVTOOLS_INFRA_SYSTEMS, ...INDIAN_TECH_SYSTEMS].map((s) => [
    s.id,
    s,
  ])
);

const MINI_SYSTEMS: DesignSystemPreset[] = MINI_SYSTEM_IDS.map(
  (id) => MINI_SYSTEM_POOL[id]
).filter((s): s is DesignSystemPreset => Boolean(s));

export function LandingPlatformBento() {
  return (
    <section className="relative z-20 py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="mb-10 space-y-2 max-w-2xl">
        <div className="flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-zinc-500">
          <span>{"// COMPLETE UI PLATFORM"}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Everything You Need To Ship
        </h2>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Five unified surfaces built on strict TypeScript, Tailwind CSS v4, and zero runtime lock-in.
        </p>
      </div>

      {/* 12-Column Responsive Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* 1. Web Components (7 cols) */}
        <Link
          href="/components"
          prefetch={false}
          className="group relative lg:col-span-7 flex flex-col justify-between gap-8 rounded-2xl border border-zinc-800/80 bg-zinc-950/55 hover:border-zinc-600/80 hover:bg-zinc-900/50 p-6 sm:p-7 overflow-hidden transition-all duration-200"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-3 -bottom-6 font-sans font-black tracking-[-0.06em] leading-none text-[7rem] sm:text-[9rem] text-white opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
          >
            250+
          </span>

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                01 · Core Registry
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Web Components
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
                Accessible primitives, interactive physics, editorial layouts, and real-time WebGL2 shaders copied directly into your repo.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 text-zinc-500 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {COMPONENT_CATEGORIES.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center rounded-full border border-zinc-800 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                >
                  {cat}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] font-mono text-zinc-500">
              <span className="text-zinc-400">Latest:</span>
              {FEATURED_WEB_HIGHLIGHTS.map((name, idx) => (
                <React.Fragment key={name}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{name}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </Link>

        {/* 2. Company Design Systems (5 cols) */}
        <Link
          href="/design-systems"
          prefetch={false}
          className="group relative lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/55 hover:border-zinc-600/80 hover:bg-zinc-900/50 p-6 sm:p-7 overflow-hidden transition-all duration-200"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 -bottom-6 font-sans font-black tracking-[-0.06em] leading-none text-[7rem] sm:text-[8.5rem] text-white opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
          >
            88
          </span>

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                02 · Token Presets
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Company Design Systems
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Preview real design languages live and copy complete AI agent initialization prompts.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 text-zinc-500 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-2">
            {MINI_SYSTEMS.map((sys) => {
              const t = sys.tokens.dark;
              return (
                <div
                  key={sys.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-zinc-800/90 bg-black/55 p-3"
                >
                  <div className="text-xs font-semibold text-zinc-100 truncate">
                    {sys.company}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-zinc-500 truncate">
                      {sys.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[t.background, t.surface, t.primary, t.accent].map((c, i) => (
                        <span
                          key={i}
                          className="h-2 w-2 rounded-full border border-white/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Link>

        {/* 3. Kilo/Icons & Loaders (4 cols) */}
        <Link
          href="/icons"
          prefetch={false}
          className="group relative lg:col-span-4 flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/55 hover:border-zinc-600/80 hover:bg-zinc-900/50 p-6 overflow-hidden transition-all duration-200"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 -bottom-5 font-sans font-black tracking-[-0.06em] leading-none text-[5.75rem] text-white opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
          >
            152+
          </span>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                03 · Iconography
              </div>
              <h3 className="text-lg font-bold tracking-tight text-white">
                Kilo/Icons &amp; Loaders
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Monoline sets, morphing icons, and 60fps SVG loaders.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 text-zinc-500 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 grid grid-cols-6 gap-2 rounded-xl border border-zinc-800/80 bg-black/50 p-3.5">
            {ICONS_LIST.slice(0, 12).map((icon) => (
              <div
                key={icon.id}
                className="flex h-7 items-center justify-center text-zinc-400 group-hover:text-zinc-100 transition-colors"
              >
                {icon.render({ strokeWidth: 1.5, className: "h-4 w-4" })}
              </div>
            ))}
          </div>
        </Link>

        {/* 4. Mobile Studio (4 cols) */}
        <Link
          href="/mobile-primitives"
          prefetch={false}
          className="group relative lg:col-span-4 flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/55 hover:border-zinc-600/80 hover:bg-zinc-900/50 p-6 overflow-hidden transition-all duration-200"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 -bottom-5 font-sans font-black tracking-[-0.06em] leading-none text-[6rem] text-white opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
          >
            42+
          </span>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                04 · Touch UI
              </div>
              <h3 className="text-lg font-bold tracking-tight text-white">
                Mobile Studio
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Material 3 and iOS gesture primitives with interactive device frames.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 text-zinc-500 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 flex flex-wrap gap-1.5">
            {MOBILE_HIGHLIGHTS.map((name) => (
              <span
                key={name}
                className="inline-flex items-center rounded-full border border-zinc-800 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
              >
                {name}
              </span>
            ))}
          </div>
        </Link>

        {/* 5. CLI & MCP Server (4 cols) */}
        <Link
          href="/mcp"
          prefetch={false}
          className="group relative lg:col-span-4 flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/80 bg-zinc-950/55 hover:border-zinc-600/80 hover:bg-zinc-900/50 p-6 overflow-hidden transition-all duration-200"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 -bottom-5 font-sans font-black tracking-[-0.06em] leading-none text-[5.75rem] text-white opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
          >
            MCP
          </span>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                05 · Agent Tooling
              </div>
              <h3 className="text-lg font-bold tracking-tight text-white">
                CLI &amp; MCP Server
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Install source files with one command or connect coding agents directly.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 text-zinc-500 group-hover:text-[var(--accent-green)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 space-y-2.5">
            <div className="rounded-xl border border-zinc-800/80 bg-black/60 p-3 font-mono text-[11px] space-y-1.5">
              <div className="flex items-center gap-2 text-zinc-200 truncate">
                <Terminal className="h-3 w-3 text-[var(--accent-green)] shrink-0" aria-hidden="true" />
                <span className="truncate">npx @kilo-ui/cli add finance-bento</span>
              </div>
              <div className="text-[10px] text-zinc-500 truncate">
                https://www.kiloui.dev/api/mcp
              </div>
            </div>
            <div className="inline-flex items-center rounded-full border border-zinc-800 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
              6 MCP Tools · 0 KB Runtime
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

export default LandingPlatformBento;
