"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { ComponentPreviewStage } from "@/components/component-preview-stage";
import { DriftCanvas } from "@/registry/ui/drift-canvas";
import { useAppShell } from "@/components/app-shell";
import { notifyComponentCopied } from "@/lib/mcp-onboarding";
import { cn } from "@/lib/utils";

interface BentoSpec {
  slug: string;
  span: string;
  tag: string;
  fullBleed?: boolean;
  minHeight?: string;
}

const BENTO_ITEMS: BentoSpec[] = [
  {
    slug: "drift-canvas",
    span: "md:col-span-7 md:row-span-2",
    tag: "Interactive Shader",
    fullBleed: true,
    minHeight: "min-h-[360px] md:min-h-0",
  },
  {
    slug: "dither-music-player",
    span: "md:col-span-5 md:row-span-1",
    tag: "WebGL Audio",
    fullBleed: false,
  },
  {
    slug: "token-gauge",
    span: "md:col-span-5 md:row-span-1",
    tag: "AI Primitive",
    fullBleed: false,
  },
  {
    slug: "3d-ai-mascot",
    span: "md:col-span-4 md:row-span-1",
    tag: "3D Mascot",
    fullBleed: true,
  },
  {
    slug: "cosmic-phenomenon",
    span: "md:col-span-4 md:row-span-1",
    tag: "WebGL Shader",
    fullBleed: true,
  },
  {
    slug: "editorial-column-showcase",
    span: "md:col-span-4 md:row-span-1",
    tag: "Editorial",
    fullBleed: true,
  },
];

export function FeaturedBentoGrid() {
  const { showToast } = useAppShell();
  const [copiedSlug, setCopiedSlug] = React.useState<string | null>(null);

  const handleCopy = async (slug: string) => {
    const cmd = `npx @kilo-ui/cli add ${slug}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedSlug(slug);
      showToast(`Copied "${cmd}"`);
      notifyComponentCopied(REGISTRY_META[slug]?.title || slug);
      setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 1600);
    } catch {
      showToast("Failed to copy CLI command");
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Featured Components
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Hand-picked interactive primitives &amp; shaders
          </p>
        </div>

        <Link prefetch={false}
          href="/components"
          className="group inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span>Browse all</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 md:auto-rows-[255px] gap-4">
        {BENTO_ITEMS.map((spec) => {
          const item: RegistryItem | undefined = REGISTRY_META[spec.slug];
          if (!item) return null;
          const isCopied = copiedSlug === item.name;

          return (
            <article
              key={item.name}
              className={cn(
                "group relative flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/65 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] transition-all duration-200 overflow-hidden [contain:layout_style_paint]",
                spec.minHeight ?? "min-h-[260px] md:min-h-0",
                spec.span
              )}
            >
              {/* Preview Viewport */}
              <div
                className={cn(
                  "relative flex-1 min-h-0 w-full overflow-hidden bg-[var(--canvas-bg)] flex items-center justify-center",
                  spec.fullBleed ? "p-0" : "p-2"
                )}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.22)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,rgba(0,0,0,0.35)_100%)]"
                />

                <span className="pointer-events-none absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-medium text-white/90">
                  {spec.tag}
                </span>

                <div className="relative z-10 w-full h-full flex items-center justify-center">
                  {spec.slug === "drift-canvas" ? (
                    <DriftCanvas
                      variant="snow"
                      text="2027"
                      showControls={true}
                      className="h-full w-full"
                    />
                  ) : (
                    <ComponentPreviewStage
                      item={item}
                      interactive={true}
                      showKnobs={false}
                      className="border-none bg-transparent p-0 shadow-none space-y-0 w-full h-full"
                    />
                  )}
                </div>
              </div>

              {/* Bottom Metadata Bar */}
              <div className="relative z-20 flex items-center justify-between gap-3 border-t border-[var(--border)]/70 bg-[var(--surface-elevated)] px-3.5 py-2.5">
                <Link
                  href={`/components/${item.name}`}
                  prefetch={false}
                  className="min-w-0 flex-1 block"
                >
                  <div className="font-sans text-sm font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors truncate">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {item.description}
                  </p>
                </Link>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.name)}
                    aria-label={`Copy CLI command for ${item.title}`}
                    title={`npx @kilo-ui/cli add ${item.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-secondary)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent-green)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <Link
                    href={`/components/${item.name}`}
                    prefetch={false}
                    aria-label={`Open ${item.title}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-secondary)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedBentoGrid;
