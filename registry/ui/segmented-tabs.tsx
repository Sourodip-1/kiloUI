"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedTabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

const DEFAULT_TABS: SegmentedTabItem[] = [
  {
    id: "overview",
    label: "Overview",
    content: (
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[var(--text-primary)]">
          Precision-measured pill indicator
        </p>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Measures the active trigger&apos;s offsetLeft and offsetWidth with refs and glides smoothly behind the labels.
        </p>
      </div>
    ),
  },
  {
    id: "specs",
    label: "Specs",
    content: (
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[var(--text-primary)]">
          320ms cubic-bezier(0.22, 1, 0.36, 1)
        </p>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Full ArrowLeft / ArrowRight keyboard navigation, ARIA tablist/tab semantics, and reduced-motion support.
        </p>
      </div>
    ),
  },
  {
    id: "tokens",
    label: "Tokens",
    content: (
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-[var(--text-primary)]">
          Adaptive surface tokens
        </p>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Zero extra dependencies—uses native ResizeObserver and CSS transitions for crisp light and dark mode contrast.
        </p>
      </div>
    ),
  },
];

export interface SegmentedTabsProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: SegmentedTabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (id: string) => void;
}

/**
 * SegmentedTabs renders a minimalist segmented tab control with a ref-measured
 * elevated pill indicator, keyboard navigation, and subtle panel fade-in.
 */
export function SegmentedTabs({
  items = DEFAULT_TABS,
  defaultValue,
  value: controlledValue,
  onValueChange,
  className,
  ...props
}: SegmentedTabsProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_TABS;
  const baseId = React.useId();

  const [uncontrolled, setUncontrolled] = React.useState(
    () => defaultValue || safeItems[0].id
  );
  const activeId = controlledValue ?? uncontrolled;
  const activeIndex = Math.max(
    0,
    safeItems.findIndex((t) => t.id === activeId)
  );
  const resolvedId = safeItems[activeIndex]?.id ?? safeItems[0].id;

  const listRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = React.useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = React.useCallback(() => {
    const activeEl = tabRefs.current[activeIndex];
    if (!activeEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeIndex]);

  React.useLayoutEffect(() => {
    measure();
  }, [measure, safeItems]);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const selectTab = (id: string, focusIdx?: number) => {
    if (controlledValue === undefined) {
      setUncontrolled(id);
    }
    onValueChange?.(id);
    if (focusIdx !== undefined) {
      tabRefs.current[focusIdx]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const len = safeItems.length;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % len;
      selectTab(safeItems[next].id, next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + len) % len;
      selectTab(safeItems[prev].id, prev);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab(safeItems[0].id, 0);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab(safeItems[len - 1].id, len - 1);
    }
  };

  const activeItem = safeItems[activeIndex] ?? safeItems[0];

  return (
    <div className={cn("w-full max-w-md space-y-3", className)} {...props}>
      <style>{`
        @keyframes kilo-st-fade {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .kilo-st-panel {
          animation: kilo-st-fade 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .kilo-st-pill,
          .kilo-st-panel {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      {/* Segmented Tab List */}
      <div
        ref={listRef}
        role="tablist"
        aria-orientation="horizontal"
        className="relative inline-flex w-full items-center rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-1"
      >
        <div
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translateX(${indicator.left - 4}px)`,
            opacity: indicator.ready ? 1 : 0,
            transition:
              "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease",
          }}
          className="kilo-st-pill pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
        />

        {safeItems.map((item, idx) => {
          const isSelected = item.id === resolvedId;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[idx] = node;
              }}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "relative z-10 flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-green)]/50 cursor-pointer select-none",
                isSelected
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div
        key={activeItem.id}
        id={`${baseId}-panel-${activeItem.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeItem.id}`}
        tabIndex={0}
        className="kilo-st-panel rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 focus:outline-none"
      >
        {activeItem.content}
      </div>
    </div>
  );
}
