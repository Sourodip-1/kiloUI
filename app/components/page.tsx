"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Layers,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Check,
  Code,
  Terminal,
} from "lucide-react";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { smartSearchRegistry } from "@/lib/smart-search";
import { ComponentCarousel } from "@/components/component-carousel";
import { ComponentShowcaseCard } from "@/components/component-showcase-card";
import { VectorCategoryIcon } from "@/components/vector-icons";
import { SlidingHighlightContainer } from "@/components/sliding-highlight";
import { ComponentsDiscoverySkeleton } from "@/components/skeletons";
import { ComponentRequestMorph } from "@/components/component-request-morph";
import { cn } from "@/lib/utils";

export default function AllComponentsPage() {
  return (
    <React.Suspense fallback={<ComponentsDiscoverySkeleton />}>
      <ComponentsDiscoveryContent />
    </React.Suspense>
  );
}

function ComponentsDiscoveryContent() {
  const searchParams = useSearchParams();
  const activeCategoryParam = searchParams.get("category");
  const [filterQuery, setFilterQuery] = React.useState("");

  const allItems = React.useMemo(() => Object.values(REGISTRY_META).reverse(), []);
  const categories = React.useMemo(
    () => Array.from(new Set(Object.values(REGISTRY_META).map((item) => item.category))),
    []
  );

  // Tiered smart search when filterQuery is active
  const smartResults = React.useMemo(() => {
    if (!filterQuery.trim()) return null;
    return smartSearchRegistry(allItems, filterQuery);
  }, [allItems, filterQuery]);

  const totalMatches = smartResults
    ? smartResults.primary.length + smartResults.allied.length
    : 0;

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* 1. Page Header & Quick Search - CONSTANT FIXED POSITION (NO LAYOUT SHIFT) */}
      <div className="space-y-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-[var(--text-primary)]" />
              <span>All Components</span>
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Explore {allItems.length} production primitives with live previews and visual editors.
            </p>
          </div>

          {/* Quick in-page search */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter components..."
              className="w-full h-9 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 pl-9 pr-3.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] focus:outline-none focus:border-[var(--accent-green)] transition-colors font-mono"
            />
          </div>
        </div>

        {/* Category Pill Filters with Desktop Scrolling Assist & Smooth Highlight */}
        <ScrollableCategoryFilters
          categories={categories}
          allItems={allItems}
          activeCategoryParam={activeCategoryParam}
        />
      </div>

      {/* 2. Dynamic Bottom Content Area with Smooth Motion Transition */}
      <div key={activeCategoryParam || (smartResults ? "search" : "all")} className="animate-fade-rise duration-200">
        {smartResults ? (
          /* Tiered Search Results */
          <div className="space-y-8">
            <div className="font-mono text-xs text-[var(--text-muted)]">
              Found {totalMatches} {totalMatches === 1 ? "component" : "components"} matching &quot;{filterQuery}&quot;
            </div>

            {totalMatches === 0 && (
              <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-6 py-10 text-center">
                <div className="space-y-1.5">
                  <h2 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    No components found for &quot;{filterQuery.trim()}&quot;
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Want us to design and ship this primitive in Kilo UI?
                  </p>
                </div>
                <ComponentRequestMorph
                  variant="inline"
                  source="components-empty-search"
                  defaultComponentName={filterQuery.trim()}
                  triggerLabel={`Request "${filterQuery.trim()}"`}
                />
              </div>
            )}

            {smartResults.primary.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  <span>{smartResults.primaryLabel}</span>
                  <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                    {smartResults.primary.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {smartResults.primary.map(({ item }) => (
                    <ComponentShowcaseCard key={item.name} item={item} />
                  ))}
                </div>
              </div>
            )}

            {smartResults.allied.length > 0 && (
              <div className="space-y-3 border-t border-[var(--border)] pt-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <span>{smartResults.alliedLabel}</span>
                  <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                    {smartResults.allied.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {smartResults.allied.map(({ item }) => (
                    <ComponentShowcaseCard key={item.name} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : activeCategoryParam && categories.includes(activeCategoryParam as any) ? (
          /* Specific Category Selected View */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-sm font-semibold text-[var(--text-primary)]">
                <VectorCategoryIcon
                  category={activeCategoryParam}
                  className="h-4 w-4 text-[var(--accent-green)]"
                />
                <span>{activeCategoryParam}</span>
                <span className="text-xs font-normal text-[var(--text-muted)] rounded border border-[var(--border)] px-1.5 py-0.5">
                  {allItems.filter((i) => i.category === activeCategoryParam).length} components
                </span>
              </div>

              <Link
                href="/components"
                prefetch={false}
                className="font-mono text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1"
              >
                <span>View all categories</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allItems
                .filter((i) => i.category === activeCategoryParam)
                .map((item) => (
                  <ComponentShowcaseCard
                    key={item.name}
                    item={item}
                    badge={null}
                  />
                ))}
            </div>
          </div>
        ) : (
          /* All Categories Carousel View */
          <div className="space-y-12">
            {/* Latest Components across the entire registry */}
            <section className="space-y-3">
              <ComponentCarousel
                title="Latest Components"
                items={allItems.slice(0, 12)}
                itemBadge="New"
              />
            </section>

            {categories.map((category) => {
              const catItems = allItems.filter((i) => i.category === category);
              return (
                <section key={category} className="space-y-3">
                  <ComponentCarousel
                    title={category}
                    category={category}
                    items={catItems.slice(0, 6)}
                    totalCount={catItems.length}
                    seeAllHref={`/components?category=${encodeURIComponent(category)}`}
                    seeAllLabel={`See all ${category}`}
                  />
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface ScrollableCategoryFiltersProps {
  categories: string[];
  allItems: RegistryItem[];
  activeCategoryParam: string | null;
}

function ScrollableCategoryFilters({
  categories,
  allItems,
  activeCategoryParam,
}: ScrollableCategoryFiltersProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  // Drag-to-scroll state
  const isDownRef = React.useRef(false);
  const startXRef = React.useRef(0);
  const scrollLeftRef = React.useRef(0);
  const isDraggingRef = React.useRef(false);
  const [isGrabbing, setIsGrabbing] = React.useState(false);

  // Check scroll boundary state
  const checkScroll = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    setCanScrollLeft(hasOverflow && el.scrollLeft > 4);
    setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  React.useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => checkScroll());
      ro.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      ro?.disconnect();
    };
  }, [checkScroll]);

  // Desktop Mouse Wheel to horizontal scroll conversion
  React.useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;

      // Handle standard vertical wheel or shift-wheel smoothly
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const canLeft = el.scrollLeft > 0;
        const canRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 1;

        if ((e.deltaY > 0 && canRight) || (e.deltaY < 0 && canLeft)) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Smoothly center active category tab on load or selection
  React.useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const timer = setTimeout(() => {
      const activeEl = el.querySelector<HTMLElement>('[data-active="true"]');
      if (activeEl) {
        const containerRect = el.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();

        // If outside or within padding buffer of the visible edges
        if (
          activeRect.left < containerRect.left + 40 ||
          activeRect.right > containerRect.right - 40
        ) {
          const scrollTarget =
            activeEl.offsetLeft - el.clientWidth / 2 + activeEl.clientWidth / 2;
          el.scrollTo({
            left: Math.max(0, scrollTarget),
            behavior: "smooth",
          });
        }
      }
    }, 40);

    return () => clearTimeout(timer);
  }, [activeCategoryParam]);

  // Drag-to-scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    isDownRef.current = true;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
    isDraggingRef.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDownRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const x = e.pageX - el.offsetLeft;
    const walk = x - startXRef.current;
    if (Math.abs(walk) > 4) {
      if (!isDraggingRef.current) {
        isDraggingRef.current = true;
        setIsGrabbing(true);
      }
      el.scrollLeft = scrollLeftRef.current - walk;
    }
  };

  const handleMouseUpOrLeave = () => {
    isDownRef.current = false;
    setIsGrabbing(false);
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 50);
  };

  const scrollByDirection = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.7, 320);
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative w-full max-w-full group/pills">
      {/* Left Scroll Button & Subtle Fade Mask */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 z-20 flex items-center pl-1 pr-5 bg-gradient-to-r from-[var(--surface-elevated)] via-[var(--surface-elevated)]/90 to-transparent rounded-l-full transition-opacity duration-200 pointer-events-none",
          canScrollLeft ? "opacity-100" : "opacity-0"
        )}
      >
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          className={cn(
            "p-1 rounded-full border border-[var(--border)]/75 bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] shadow-xs transition-all cursor-pointer pointer-events-auto",
            !canScrollLeft && "pointer-events-none"
          )}
          aria-label="Scroll categories left"
          title="Scroll left"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Pill Bar Container */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClickCapture={(e) => {
          if (isDraggingRef.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className={cn(
          "w-full select-none",
          isGrabbing ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <SlidingHighlightContainer
          ref={scrollContainerRef}
          className="flex w-full max-w-full flex-nowrap items-center gap-1 overflow-x-auto overscroll-x-contain scroll-smooth rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          pillClassName="bg-[var(--surface-secondary)] border border-[var(--border)]/75 rounded-full shadow-2xs"
          activeSelector='[data-active="true"]'
          activeKey={activeCategoryParam || "all"}
        >
          <Link prefetch={false}
            href="/components"
            data-hover-item="true"
            data-active={!activeCategoryParam ? "true" : undefined}
            draggable={false}
            className={cn(
              "relative z-10 shrink-0 rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors duration-150 select-none whitespace-nowrap",
              !activeCategoryParam
                ? "text-[var(--text-primary)] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium"
            )}
          >
            All ({allItems.length})
          </Link>
          {categories.map((cat) => {
            const count = allItems.filter((i) => i.category === cat).length;
            const isSelected = activeCategoryParam === cat;
            return (
              <Link
                key={cat}
                href={`/components?category=${encodeURIComponent(cat)}`}
                prefetch={false}
                data-hover-item="true"
                data-active={isSelected ? "true" : undefined}
                draggable={false}
                className={cn(
                  "relative z-10 shrink-0 rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors duration-150 select-none whitespace-nowrap",
                  isSelected
                    ? "text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium"
                )}
              >
                {cat} ({count})
              </Link>
            );
          })}
        </SlidingHighlightContainer>
      </div>

      {/* Right Scroll Button & Subtle Fade Mask */}
      <div
        className={cn(
          "absolute right-0 top-0 bottom-0 z-20 flex items-center pr-1 pl-5 bg-gradient-to-l from-[var(--surface-elevated)] via-[var(--surface-elevated)]/90 to-transparent rounded-r-full transition-opacity duration-200 pointer-events-none",
          canScrollRight ? "opacity-100" : "opacity-0"
        )}
      >
        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          className={cn(
            "p-1 rounded-full border border-[var(--border)]/75 bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] shadow-xs transition-all cursor-pointer pointer-events-auto",
            !canScrollRight && "pointer-events-none"
          )}
          aria-label="Scroll categories right"
          title="Scroll right"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
