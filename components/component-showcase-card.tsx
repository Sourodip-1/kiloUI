"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { ComponentPreviewStage } from "@/components/component-preview-stage";
import { cn } from "@/lib/utils";

export interface ComponentShowcaseCardProps {
  item: RegistryItem;
  /** Optional pill badge text next to the title (defaults to item.category). Pass null to hide. */
  badge?: string | null;
  /** Optional extra action element rendered beside the top-right arrow (e.g., favorite button). */
  headerAction?: React.ReactNode;
  /** Optional footer slot below the description (e.g., CLI install snippet). */
  footerExtra?: React.ReactNode;
  /** Additional classes for the outer card container. */
  className?: string;
}

const FULL_BLEED_THUMBNAILS = new Set([
  "pendulum-wipe-hero",
  "grow-reveal-hero",
  "curtain-split-hero",
  "equation-synthesis-hero",
  "camera-choreography-hero",
  "spotlight-iris-hero",
  "circular-gallery",
  "not-found-screen",
  "arc-list",
  "tuck-pile-footer",
  "grain-dissolve",
  "noise-reveal",
  "audio-geometry",
  "optical-budget",
  "intent-map",
  "dot-matrix-loader",
  "blurred-carousel",
  "scroll-marquee",
  "directional-marquee",
  "dashboard-shell",
  "finance-bento",
  "animated-scroll",
  "radial-bloom-menu",
  "liquid-metal-background",
  "grainient",
  "gradient-ascii",
  "ascii-ripple",
  "orbital-horizon",
  "knitted-wool",
  "silk-ribbons",
  "spatial-scroll-hero",
  "liquid-glass-card",
  "contour-navbar",
  "drift-canvas",
  "polaroid-arc",
  "folio-spread",
  "shutter-blinds",
  "contact-sheet-loupe",
  "neon-script-partners",
  "subject-depth-stage",
]);

export function ComponentShowcaseCard({
  item,
  badge,
  headerAction,
  footerExtra,
  className,
}: ComponentShowcaseCardProps) {
  const isFullBleed =
    item.category === "Cursors" ||
    item.category === "Heroes" ||
    item.category === "Backgrounds & Shaders" ||
    FULL_BLEED_THUMBNAILS.has(item.name);

  const badgeText = badge === undefined ? item.category : badge;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-2xl border border-[var(--border)]/70 bg-[var(--surface-elevated)]/60 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 p-2.5 gap-3 overflow-hidden",
        className
      )}
    >
      {/* Top: Uniform 16:10 Live Preview Viewport */}
      <div
        className={cn(
          "relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-black/10 dark:border-white/[0.07] bg-[var(--canvas-bg)] flex items-center justify-center",
          !isFullBleed && "p-2.5"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle ambient radial vignette for framed depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.22)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,rgba(0,0,0,0.35)_100%)]"
        />

        <div className="relative z-10 w-full h-full flex items-center justify-center">
          <ComponentPreviewStage
            item={item}
            interactive={true}
            showKnobs={false}
            className="border-none bg-transparent p-0 shadow-none space-y-0 w-full h-full"
          />
        </div>
      </div>

      {/* Bottom: Stylized Title, Badge, Arrow & 2-Line Description */}
      <div className="px-1 pb-0.5 flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={`/components/${item.name}`}
              prefetch={false}
              className="font-sans text-sm font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors truncate"
            >
              {item.title}
            </Link>
            {badgeText && (
              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none bg-[var(--surface-secondary)]/75 text-[var(--text-secondary)] border border-[var(--border)]/65 shrink-0">
                {badgeText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {headerAction}
            <Link
              href={`/components/${item.name}`}
              prefetch={false}
              aria-label={`View ${item.title}`}
              className="p-0.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <Link href={`/components/${item.name}`} prefetch={false} className="block">
          <p className="text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2 min-h-[2.25rem]">
            {item.description}
          </p>
        </Link>

        {footerExtra}
      </div>
    </article>
  );
}

export default ComponentShowcaseCard;
