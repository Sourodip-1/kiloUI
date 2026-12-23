"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { ComponentShowcaseCard } from "@/components/component-showcase-card";

interface ComponentCarouselProps {
  title?: string;
  category?: string;
  items: RegistryItem[];
  totalCount?: number;
  seeAllHref?: string;
  seeAllLabel?: string;
  itemBadge?: string | null;
  className?: string;
}

export function ComponentCarousel({
  title,
  category,
  items,
  totalCount,
  seeAllHref,
  seeAllLabel = "See all",
  itemBadge,
  className = "",
}: ComponentCarouselProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);

  const checkScroll = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  React.useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, items]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.min(el.clientWidth * 0.8, 380);
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className={`space-y-3.5 ${className}`}>
      {/* Category / Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {title && (
            <h2 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <span>{title}</span>
              {category && (
                <span className="text-[10px] text-[var(--text-muted)] font-normal rounded border border-[var(--border)] px-1.5 py-0.5">
                  {totalCount ?? items.length}
                </span>
              )}
            </h2>
          )}
        </div>

        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link
              href={seeAllHref}
              prefetch={false}
              className="group flex items-center gap-1 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors mr-1 cursor-pointer"
            >
              <span>{seeAllLabel}</span>
              <ArrowRight className="h-3 w-3 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all" />
            </Link>
          )}

          {/* Restrained Carousel Navigation Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="p-1 rounded border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="p-1 rounded border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Container with uniform-height cards */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto overflow-y-hidden pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth items-stretch"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((item) => (
          <ComponentShowcaseCard
            key={item.name}
            item={item}
            badge={itemBadge}
            className="w-[min(300px,calc(100vw-2rem))] sm:w-[325px] shrink-0 snap-start"
          />
        ))}
      </div>
    </div>
  );
}
