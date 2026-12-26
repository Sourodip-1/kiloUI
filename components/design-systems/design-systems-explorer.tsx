"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Moon,
  Palette,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppShell } from "@/components/app-shell";
import {
  AESTHETIC_STYLES,
  CATEGORY_META,
  DESIGN_SYSTEMS,
  DESIGN_SYSTEM_STATS,
  filterDesignSystems,
  type AestheticStyle,
  type DesignSystemCategory,
  type DesignSystemPreset,
} from "@/lib/design-systems";
import { buildAgentInitPrompt } from "@/lib/design-systems/prompt-builder";

const STYLE_LABELS: Record<AestheticStyle | "all", string> = {
  all: "All Styles",
  flat: "Flat",
  bordered: "Bordered",
  elevated: "Elevated",
  "tactile-3d": "Tactile 3D",
  glass: "Glass",
};

const VALID_CATEGORY_IDS = new Set<string>(CATEGORY_META.map((c) => c.id));

function parseCategoryParam(value: string | null): DesignSystemCategory | "all" {
  if (value && VALID_CATEGORY_IDS.has(value)) {
    return value as DesignSystemCategory;
  }
  return "all";
}

export function DesignSystemsExplorer() {
  const { showToast, theme } = useAppShell();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<DesignSystemCategory | "all">(() =>
    parseCategoryParam(searchParams.get("category"))
  );
  const [activeStyle, setActiveStyle] = React.useState<AestheticStyle | "all">("all");
  const [styleMenuOpen, setStyleMenuOpen] = React.useState(false);
  const styleMenuRef = React.useRef<HTMLDivElement | null>(null);
  const tabRailRef = React.useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);
  const [previewMode, setPreviewMode] = React.useState<"light" | "dark">(
    theme === "light" ? "light" : "dark"
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const checkTabScroll = React.useCallback(() => {
    const el = tabRailRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    setCanScrollLeft(hasOverflow && el.scrollLeft > 4);
    setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  React.useEffect(() => {
    const el = tabRailRef.current;
    if (!el) return;
    checkTabScroll();
    el.addEventListener("scroll", checkTabScroll, { passive: true });
    window.addEventListener("resize", checkTabScroll);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => checkTabScroll());
      ro.observe(el);
    }
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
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
    return () => {
      el.removeEventListener("scroll", checkTabScroll);
      window.removeEventListener("resize", checkTabScroll);
      el.removeEventListener("wheel", onWheel);
      ro?.disconnect();
    };
  }, [checkTabScroll]);

  React.useEffect(() => {
    const el = tabRailRef.current;
    if (!el) return;
    const timer = setTimeout(() => {
      const activeEl = el.querySelector<HTMLElement>('[data-active-tab="true"]');
      if (!activeEl) return;
      const containerRect = el.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      if (
        activeRect.left < containerRect.left + 40 ||
        activeRect.right > containerRect.right - 40
      ) {
        const scrollTarget =
          activeEl.offsetLeft - el.clientWidth / 2 + activeEl.clientWidth / 2;
        el.scrollTo({ left: Math.max(0, scrollTarget), behavior: "smooth" });
      }
    }, 40);
    return () => clearTimeout(timer);
  }, [activeCategory]);

  const scrollTabsBy = (direction: "left" | "right") => {
    const el = tabRailRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.65, 280);
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.72 };

  React.useEffect(() => {
    if (!styleMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (styleMenuRef.current && !styleMenuRef.current.contains(e.target as Node)) {
        setStyleMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStyleMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [styleMenuOpen]);

  const filtered = React.useMemo(
    () =>
      filterDesignSystems(DESIGN_SYSTEMS, {
        category: activeCategory,
        style: activeStyle,
        query,
      }),
    [activeCategory, activeStyle, query]
  );

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { all: DESIGN_SYSTEMS.length };
    for (const ds of DESIGN_SYSTEMS) {
      counts[ds.category] = (counts[ds.category] || 0) + 1;
    }
    return counts;
  }, []);

  const hasActiveFilter = activeCategory !== "all" || activeStyle !== "all" || query.trim().length > 0;

  const handleQuickCopyPrompt = async (system: DesignSystemPreset) => {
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
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Simplified Editorial Header */}
      <header className="space-y-2 border-b border-[var(--border)]/70 pb-5">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          <Palette className="h-3.5 w-3.5 text-[var(--accent-green)]" aria-hidden="true" />
          <span>Design Systems Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Design Systems
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          {DESIGN_SYSTEM_STATS.total} real company systems — live previews, tokens, and agent-ready prompts.
        </p>
      </header>

      {/* Animated Airy Controls Toolbar */}
      <LayoutGroup id="ds-explorer-tabs">
        <section className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Instant Search Capsule */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search company, system, or tag..."
                aria-label="Search design systems"
                className="w-full h-9 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/85 pl-9 pr-8 text-xs font-sans text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] focus:outline-none focus:border-[var(--accent-green)] transition-colors [&::-webkit-search-cancel-button]:hidden"
              />
              <AnimatePresence>
                {query.length > 0 && (
                  <motion.button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Custom Spring-Animated Style Dropdown */}
              <div ref={styleMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={styleMenuOpen}
                  aria-label="Filter by aesthetic style"
                  onClick={() => setStyleMenuOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex items-center gap-2 h-9 rounded-full border bg-[var(--surface-elevated)]/85 px-3.5 text-xs font-medium text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] cursor-pointer transition-colors",
                    styleMenuOpen
                      ? "border-[var(--border-hover)] bg-[var(--surface-secondary)]/85"
                      : "border-[var(--border)]/75 hover:border-[var(--border-hover)]"
                  )}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="whitespace-nowrap">{STYLE_LABELS[activeStyle]}</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      styleMenuOpen && "rotate-180 text-[var(--text-primary)]"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {styleMenuOpen && (
                    <motion.div
                      role="listbox"
                      aria-label="Aesthetic styles"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: -6, scale: 0.96, filter: "blur(4px)" }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4, scale: 0.97, filter: "blur(3px)" }
                      }
                      transition={spring}
                      className="absolute right-0 top-full mt-2 z-40 w-44 origin-top-right rounded-2xl border border-[var(--border)]/80 bg-[var(--surface-elevated)]/95 backdrop-blur-xl p-1.5 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]"
                    >
                      {(["all", ...AESTHETIC_STYLES] as (AestheticStyle | "all")[]).map((style) => {
                        const selected = activeStyle === style;
                        return (
                          <button
                            key={style}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              setActiveStyle(style);
                              setStyleMenuOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors",
                              selected
                                ? "bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                                : "text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]/60 hover:text-[var(--text-primary)]"
                            )}
                          >
                            <span>{STYLE_LABELS[style]}</span>
                            {selected && (
                              <Check className="h-3.5 w-3.5 text-[var(--accent-green)]" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Spring-Gliding Light / Dark Preview Switcher */}
              <div
                role="group"
                aria-label="Swatch preview theme"
                className="inline-flex h-9 items-center rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/85 p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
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
                        "relative inline-flex items-center gap-1.5 h-full px-3 rounded-full text-xs font-medium cursor-pointer transition-colors",
                        active
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="ds-preview-mode-pill"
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
            </div>
          </div>

          {/* Spring-Gliding Category Tab Rail with Left/Right Scroll Buttons */}
          <div className="relative w-full">
            <div
              className={cn(
                "absolute left-0 top-0 bottom-0 z-20 flex items-center pl-1 pr-5 bg-gradient-to-r from-[var(--surface-elevated)] via-[var(--surface-elevated)]/90 to-transparent rounded-l-full transition-opacity duration-200 pointer-events-none",
                canScrollLeft ? "opacity-100" : "opacity-0"
              )}
            >
              <button
                type="button"
                onClick={() => scrollTabsBy("left")}
                className={cn(
                  "p-1 rounded-full border border-[var(--border)]/75 bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] shadow-xs transition-all cursor-pointer",
                  canScrollLeft ? "pointer-events-auto" : "pointer-events-none"
                )}
                aria-label="Scroll categories left"
                title="Scroll left"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={tabRailRef}
              className="rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/70 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-x-auto scroll-smooth overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="inline-flex items-center gap-0.5 min-w-max">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  aria-pressed={activeCategory === "all"}
                  data-active-tab={activeCategory === "all" ? "true" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors",
                    activeCategory === "all"
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {activeCategory === "all" && (
                    <motion.span
                      layoutId="ds-category-active-pill"
                      transition={spring}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
                    />
                  )}
                  <span className="relative z-10">All</span>
                  <span className="relative z-10 text-[10px] tabular-nums opacity-65">
                    {categoryCounts.all}
                  </span>
                </button>

                {CATEGORY_META.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      aria-pressed={active}
                      data-active-tab={active ? "true" : undefined}
                      className={cn(
                        "relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors",
                        active
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="ds-category-active-pill"
                          transition={spring}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
                        />
                      )}
                      <span className="relative z-10">{cat.shortLabel}</span>
                      <span className="relative z-10 text-[10px] tabular-nums opacity-65">
                        {categoryCounts[cat.id] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={cn(
                "absolute right-0 top-0 bottom-0 z-20 flex items-center pr-1 pl-5 bg-gradient-to-l from-[var(--surface-elevated)] via-[var(--surface-elevated)]/90 to-transparent rounded-r-full transition-opacity duration-200 pointer-events-none",
                canScrollRight ? "opacity-100" : "opacity-0"
              )}
            >
              <button
                type="button"
                onClick={() => scrollTabsBy("right")}
                className={cn(
                  "p-1 rounded-full border border-[var(--border)]/75 bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] shadow-xs transition-all cursor-pointer",
                  canScrollRight ? "pointer-events-auto" : "pointer-events-none"
                )}
                aria-label="Scroll categories right"
                title="Scroll right"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {hasActiveFilter && (
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] px-1">
              <span>
                Showing {filtered.length} of {DESIGN_SYSTEM_STATS.total} systems
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setActiveStyle("all");
                  setQuery("");
                }}
                className="rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </section>
      </LayoutGroup>

      {/* Directory Grid with Watermark Cards */}
      {filtered.length === 0 ? (
        <div className="border border-dashed border-[var(--border)]/80 rounded-2xl py-16 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No matching design systems found.
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Try clearing your search or switching category and style filters.
          </p>
        </div>
      ) : (
        <motion.div
          key={`${activeCategory}-${activeStyle}-${previewMode}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filtered.map((system) => {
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

                  {/* Top Row: Prominent Company Name + Compact 5-Dot Swatch Pill */}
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
                            previewMode === "light"
                              ? "border-white/22"
                              : "border-white/20"
                          )}
                          style={{ backgroundColor: s.color }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bottom Micro-Pill: Style & Radius */}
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

                {/* Simplified Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] truncate">
                      {system.name}
                    </h2>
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
                      onClick={() => handleQuickCopyPrompt(system)}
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
      )}
    </div>
  );
}

export default DesignSystemsExplorer;
