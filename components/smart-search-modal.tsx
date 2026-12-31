"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Search,
  X,
  Copy,
  Check,
  ArrowUpRight,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { VectorComponentIcon } from "@/components/vector-icons";
import { ComponentPreviewStage } from "@/components/component-preview-stage";
import {
  QUICK_SEARCH_TOPICS,
  smartSearchRegistry,
  type SmartSearchMatch,
} from "@/lib/smart-search";
import { notifyComponentCopied } from "@/lib/mcp-onboarding";
import { pushPointerSample, shouldHoldPanelIntent } from "@/lib/intent-guard";
import type { PointerSample } from "@/packages/primitives/intent-map";

export interface SmartSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: RegistryItem) => void;
  onCopyCli?: (command: string) => void;
}

const MAX_RESULTS_HEIGHT = 420;

const HEAVY_PREVIEW_SLUGS = new Set([
  "clay-totem-stack",
  "clay-newton-cradle",
  "clay-tumble-tray",
  "ferrofluid-sculpture",
  "holographic-terrain",
  "3d-ai-mascot",
  "cosmic-phenomenon",
  "dither-music-player",
  "orbital-horizon",
  "knitted-wool",
  "silk-ribbons",
  "drift-canvas",
  "spatial-scroll-hero",
  "conveyor-marquee",
  "tactile-spec-rail",
  "tactile-command-deck",
  "asteroid-belt-planet",
  "lanyard",
  "liquid-orbit",
  "caustics-pool",
  "lenticular-card",
  "edge-blur-marquee-hero",
  "scatter-list",
  "grain-dissolve",
  "liquid-metal-background",
  "grainy-grid-shader",
  "grainy-horizon-shader",
  "prismatic-slats-bg",
  "glass-reveal",
  "particle-image",
  "particle-morph",
]);

export function SmartSearchModal({
  open,
  onClose,
  onSelect,
  onCopyCli,
}: SmartSearchModalProps) {
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [copiedCli, setCopiedCli] = React.useState<string | null>(null);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const resultsContentRef = React.useRef<HTMLDivElement>(null);
  const previewPaneRef = React.useRef<HTMLDivElement>(null);
  const intentHistoryRef = React.useRef<PointerSample[]>([]);
  const intentSettleRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [measuredHeight, setMeasuredHeight] = React.useState(0);

  const allItems = React.useMemo(() => Object.values(REGISTRY_META), []);

  const hasQuery = query.trim().length > 0;
  const normalizedQuery = query.trim().toLowerCase();

  const searchResult = React.useMemo(() => {
    if (!hasQuery) {
      return {
        primary: [] as SmartSearchMatch[],
        allied: [] as SmartSearchMatch[],
        primaryLabel: "",
        alliedLabel: "",
      };
    }
    return smartSearchRegistry(allItems, query);
  }, [allItems, query, hasQuery]);

  const flatResults = React.useMemo(
    () => [...searchResult.primary, ...searchResult.allied],
    [searchResult.primary, searchResult.allied]
  );

  const activeMatch = flatResults[activeIndex] ?? flatResults[0] ?? null;

  // Debounced preview item so rapid keyboard/mouse sweeps don't thrash heavy WebGL canvases
  const [debouncedPreview, setDebouncedPreview] = React.useState<SmartSearchMatch | null>(null);
  React.useEffect(() => {
    if (!open || !hasQuery || !activeMatch) {
      setDebouncedPreview(null);
      return;
    }
    const isHeavy = HEAVY_PREVIEW_SLUGS.has(activeMatch.item.name);
    const delay = isHeavy ? 110 : 35;
    const timer = window.setTimeout(() => {
      setDebouncedPreview(activeMatch);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, hasQuery, activeMatch]);

  // Reset state when modal closes/opens
  React.useEffect(() => {
    if (open) {
      const id = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    } else {
      setQuery("");
      setActiveIndex(0);
      setCopiedCli(null);
      setMeasuredHeight(0);
    }
  }, [open]);

  // Reset active index when query changes
  React.useEffect(() => {
    if (intentSettleRef.current) {
      clearTimeout(intentSettleRef.current);
      intentSettleRef.current = null;
    }
    intentHistoryRef.current = [];
    setActiveIndex(0);
  }, [normalizedQuery]);

  // Measure results list height for smooth container expansion up to MAX_RESULTS_HEIGHT
  React.useLayoutEffect(() => {
    const el = resultsContentRef.current;
    if (!el || !open || !hasQuery) {
      setMeasuredHeight(0);
      return;
    }

    const update = () => {
      setMeasuredHeight(el.scrollHeight);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, hasQuery, flatResults.length, normalizedQuery]);

  // Keep active keyboard item scrolled into view
  React.useEffect(() => {
    if (!open || !hasQuery) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      `[data-search-index="${activeIndex}"]`
    );
    if (activeEl) {
      const top = activeEl.offsetTop;
      const bottom = top + activeEl.offsetHeight;
      if (top < container.scrollTop) {
        container.scrollTo({ top: Math.max(0, top - 8), behavior: "smooth" });
      } else if (bottom > container.scrollTop + container.clientHeight) {
        container.scrollTo({
          top: bottom - container.clientHeight + 8,
          behavior: "smooth",
        });
      }
    }
  }, [activeIndex, open, hasQuery]);

  // Clean up intent-map settle timer on close / unmount
  React.useEffect(() => {
    return () => {
      if (intentSettleRef.current) {
        clearTimeout(intentSettleRef.current);
        intentSettleRef.current = null;
      }
    };
  }, []);

  React.useEffect(() => {
    if (!open) {
      if (intentSettleRef.current) {
        clearTimeout(intentSettleRef.current);
        intentSettleRef.current = null;
      }
      intentHistoryRef.current = [];
    }
  }, [open]);

  const handleSplitPointerMove = React.useCallback((e: React.PointerEvent<HTMLElement>) => {
    pushPointerSample(intentHistoryRef.current, e.clientX, e.clientY);
  }, []);

  const handleRowPointerEnter = React.useCallback(
    (flatIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
      if (intentSettleRef.current) {
        clearTimeout(intentSettleRef.current);
        intentSettleRef.current = null;
      }
      pushPointerSample(intentHistoryRef.current, e.clientX, e.clientY);

      const currentItem = flatResults[activeIndex]?.item;
      if (
        flatIdx !== activeIndex &&
        currentItem &&
        shouldHoldPanelIntent(
          intentHistoryRef.current,
          currentItem.name,
          previewPaneRef.current?.getBoundingClientRect(),
          scrollContainerRef.current?.getBoundingClientRect(),
          { lookaheadMs: 140, reducedMotion: Boolean(reducedMotion) }
        )
      ) {
        // Hold active search preview while cursor sweeps diagonally to the preview pane
        intentSettleRef.current = setTimeout(() => {
          intentSettleRef.current = null;
          setActiveIndex(flatIdx);
        }, 220);
        return;
      }

      setActiveIndex(flatIdx);
    },
    [activeIndex, flatResults, reducedMotion]
  );

  const handlePreviewPaneEnter = React.useCallback(() => {
    if (intentSettleRef.current) {
      clearTimeout(intentSettleRef.current);
      intentSettleRef.current = null;
    }
  }, []);

  const handleSelectItem = React.useCallback(
    (item: RegistryItem) => {
      onSelect(item);
    },
    [onSelect]
  );

  const handleCopyCommand = React.useCallback(
    (item: RegistryItem) => {
      const cmd = `npx @kilo-ui/cli add ${item.name}`;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(cmd).catch(() => {});
      }
      setCopiedCli(item.name);
      onCopyCli?.(cmd);
      notifyComponentCopied(item.title);
      window.setTimeout(() => {
        setCopiedCli((prev) => (prev === item.name ? null : prev));
      }, 1500);
    },
    [onCopyCli]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "PageDown" ||
      e.key === "PageUp" ||
      (e.ctrlKey && (e.key.toLowerCase() === "n" || e.key.toLowerCase() === "p"))
    ) {
      if (intentSettleRef.current) {
        clearTimeout(intentSettleRef.current);
        intentSettleRef.current = null;
      }
    }
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key.toLowerCase() === "n")) {
      e.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatResults.length);
      }
    } else if (e.key === "ArrowUp" || (e.ctrlKey && e.key.toLowerCase() === "p")) {
      e.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
      }
    } else if (e.key === "PageDown") {
      e.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex((prev) => Math.min(flatResults.length - 1, prev + 5));
      }
    } else if (e.key === "PageUp") {
      e.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex((prev) => Math.max(0, prev - 5));
      }
    } else if (e.key === "Enter") {
      const target = flatResults[activeIndex] ?? flatResults[0];
      if (target) {
        e.preventDefault();
        handleSelectItem(target.item);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  if (!open) return null;

  const hasResults = flatResults.length > 0;
  const targetHeight = hasQuery
    ? Math.min(Math.max(measuredHeight, 128), MAX_RESULTS_HEIGHT)
    : 0;
  const isScrollable = measuredHeight > MAX_RESULTS_HEIGHT;

  const renderRow = (match: SmartSearchMatch, flatIdx: number) => {
    const isActive = flatIdx === activeIndex;
    const { item } = match;
    return (
      <motion.button
        key={`${normalizedQuery}::${item.name}`}
        id={`global-search-option-${item.name}`}
        data-search-index={flatIdx}
        role="option"
        aria-selected={isActive}
        type="button"
        initial={
          reducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: 7,
                filter: "blur(8px)",
                clipPath: "inset(0 0 26% 0)",
              }
        }
        animate={
          reducedMotion
            ? { opacity: 1 }
            : {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                clipPath: "inset(0 0 0% 0)",
              }
        }
        transition={{
          duration: 0.38,
          delay: Math.min(flatIdx, 10) * 0.035,
          ease: [0.22, 1, 0.36, 1],
        }}
        onMouseEnter={(e) => handleRowPointerEnter(flatIdx, e)}
        onFocus={() => {
          if (intentSettleRef.current) {
            clearTimeout(intentSettleRef.current);
            intentSettleRef.current = null;
          }
          setActiveIndex(flatIdx);
        }}
        onClick={() => handleSelectItem(item)}
        className={cn(
          "w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer group",
          isActive
            ? "bg-[var(--surface-secondary)] ring-1 ring-[var(--border-hover)]"
            : "hover:bg-[var(--surface-secondary)]/70"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <VectorComponentIcon
            name={item.name}
            className={cn(
              "h-4 w-4 transition-colors shrink-0",
              isActive
                ? "text-[var(--accent-green)]"
                : "text-[var(--text-primary)] group-hover:text-[var(--accent-green)]"
            )}
          />
          <div className="min-w-0">
            <div
              className={cn(
                "text-xs font-medium transition-colors truncate",
                isActive
                  ? "text-[var(--accent-green)]"
                  : "text-[var(--text-primary)] group-hover:text-[var(--accent-green)]"
              )}
            >
              {item.title}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] line-clamp-1">
              {item.description}
            </div>
          </div>
        </div>
        <span className="font-mono text-[9px] text-[var(--text-muted)] uppercase tracking-wider rounded border border-[var(--border)] px-1.5 py-0.5 shrink-0 whitespace-nowrap bg-[var(--surface-secondary)]/50">
          {item.category}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Expanding Search Dialog */}
      <motion.div
        initial={
          reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.97, y: -8, filter: "blur(6px)" }
        }
        animate={
          reducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }
        }
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "relative z-50 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] shadow-2xl overflow-hidden transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          hasQuery && hasResults ? "max-w-4xl" : "max-w-xl"
        )}
      >
        {/* Top Search Input */}
        <div className="flex items-center border-b border-[var(--border)] px-3.5 py-2.5 gap-2">
          <Search className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            autoFocus
            role="combobox"
            aria-expanded={open}
            aria-controls="global-search-listbox"
            aria-activedescendant={
              activeMatch
                ? `global-search-option-${activeMatch.item.name}`
                : undefined
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search 3D, clay, shaders, cursors, or component name..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none font-sans"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-1.5 py-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded border border-[var(--border)] bg-[var(--surface-secondary)]/50 cursor-pointer"
          >
            <kbd className="font-mono text-[10px] text-[var(--text-muted)]">ESC</kbd>
          </button>
        </div>

        {/* Empty State: Quick Topic Chips */}
        {!hasQuery && (
          <div className="px-3.5 py-3 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
              Explore:
            </span>
            {QUICK_SEARCH_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() => {
                  setQuery(topic.query);
                  inputRef.current?.focus();
                }}
                className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-secondary)]/50 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] text-[11px] font-mono text-[var(--text-secondary)] transition-colors cursor-pointer"
              >
                {topic.label}
              </button>
            ))}
          </div>
        )}

        {/* Auto-Expanding Results + Live Hover Preview Split */}
        {hasQuery && (
          <motion.div
            initial={false}
            animate={{ height: targetHeight }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onPointerMove={handleSplitPointerMove}
            className="overflow-hidden flex"
          >
            {/* Left Column: Tiered Search Results */}
            <div
              ref={scrollContainerRef}
              id="global-search-listbox"
              role="listbox"
              data-lenis-prevent
              style={{ maxHeight: MAX_RESULTS_HEIGHT }}
              className={cn(
                "flex-1 min-w-0",
                isScrollable ? "overflow-y-auto" : "overflow-y-hidden"
              )}
            >
              <div ref={resultsContentRef} className="p-2.5 space-y-3">
                {!hasResults ? (
                  <div className="py-10 px-4 text-center space-y-2">
                    <div className="text-xs font-mono text-[var(--text-muted)]">
                      No primitives matching &quot;{query}&quot;
                    </div>
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      {QUICK_SEARCH_TOPICS.slice(0, 5).map((topic) => (
                        <button
                          key={topic.label}
                          type="button"
                          onClick={() => setQuery(topic.query)}
                          className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-secondary)]/40 text-[10px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          Try {topic.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Primary Matches */}
                    {searchResult.primary.length > 0 && (
                      <div className="space-y-1">
                        <motion.div
                          key={`hdr-primary::${normalizedQuery}`}
                          initial={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: "blur(6px)" }
                          }
                          animate={{ opacity: 1, filter: "blur(0px)" }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center justify-between px-2 py-1"
                        >
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {searchResult.primaryLabel}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {searchResult.primary.length}
                          </span>
                        </motion.div>
                        <div className="space-y-0.5">
                          {searchResult.primary.map((match, idx) =>
                            renderRow(match, idx)
                          )}
                        </div>
                      </div>
                    )}

                    {/* Allied & Related Matches */}
                    {searchResult.allied.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-[var(--border)]">
                        <motion.div
                          key={`hdr-allied::${normalizedQuery}`}
                          initial={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, filter: "blur(6px)" }
                          }
                          animate={{ opacity: 1, filter: "blur(0px)" }}
                          transition={{ duration: 0.22, delay: 0.05 }}
                          className="flex items-center justify-between px-2 py-1"
                        >
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {searchResult.alliedLabel}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {searchResult.allied.length}
                          </span>
                        </motion.div>
                        <div className="space-y-0.5">
                          {searchResult.allied.map((match, idx) =>
                            renderRow(match, searchResult.primary.length + idx)
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right Column: Live Hover Preview Stage */}
            {hasResults && activeMatch && (
              <div
                ref={previewPaneRef}
                onMouseEnter={handlePreviewPaneEnter}
                className="hidden md:flex w-[350px] shrink-0 border-l border-[var(--border)] bg-[var(--bg-main)]/40 p-3.5 flex-col justify-between gap-3"
              >
                {/* Preview Viewport */}
                <div className="space-y-2.5">
                  <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--canvas-bg)] flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {debouncedPreview ? (
                        <motion.div
                          key={debouncedPreview.item.name}
                          initial={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.97, filter: "blur(10px)" }
                          }
                          animate={
                            reducedMotion
                              ? { opacity: 1 }
                              : { opacity: 1, scale: 1, filter: "blur(0px)" }
                          }
                          exit={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.98, filter: "blur(6px)" }
                          }
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          <ComponentPreviewStage
                            item={debouncedPreview.item}
                            interactive={true}
                            showKnobs={false}
                            className="border-none bg-transparent p-0 shadow-none space-y-0 w-full h-full"
                          />
                        </motion.div>
                      ) : (
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">
                          Loading preview...
                        </div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-green)]">
                        {activeMatch.tier === "primary" ? "Primary" : "Allied"} ·{" "}
                        {activeMatch.reason}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {activeMatch.item.category}
                      </span>
                    </div>
                    <div className="text-sm font-semibold tracking-tight text-[var(--text-primary)] truncate">
                      {activeMatch.item.title}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                      {activeMatch.item.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Action Row */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(activeMatch.item)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[10px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer truncate"
                    title={`Copy npx @kilo-ui/cli add ${activeMatch.item.name}`}
                  >
                    {copiedCli === activeMatch.item.name ? (
                      <Check className="h-3 w-3 text-[var(--accent-green)] shrink-0" />
                    ) : (
                      <Terminal className="h-3 w-3 shrink-0" />
                    )}
                    <span className="truncate">
                      {copiedCli === activeMatch.item.name
                        ? "Copied CLI"
                        : `add ${activeMatch.item.name}`}
                    </span>
                    {copiedCli !== activeMatch.item.name && (
                      <Copy className="h-2.5 w-2.5 opacity-60 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectItem(activeMatch.item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border)] bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90 text-[11px] font-mono font-medium transition-opacity cursor-pointer shrink-0"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[var(--border)] px-3.5 py-1.5 bg-[var(--surface-secondary)]/30 text-[10px] font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span className="hidden sm:inline">hover to preview</span>
            <span>ESC close</span>
          </div>
          <span>
            {hasQuery
              ? `${flatResults.length} results`
              : `${allItems.length} primitives`}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
