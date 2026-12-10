"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface HairlineAccordionItem {
  id: string;
  title: string;
  content: string;
  meta?: string;
}

const DEFAULT_ITEMS: HairlineAccordionItem[] = [
  {
    id: "architecture",
    title: "Pure CSS intrinsic height transitions",
    meta: "01",
    content:
      "Rows animate smoothly from 0fr to 1fr via grid-template-rows alongside opacity over 340ms cubic-bezier(0.22, 1, 0.36, 1) without measuring scrollHeight.",
  },
  {
    id: "hairline-icon",
    title: "CSS hairline plus-to-minus indicator",
    meta: "02",
    content:
      "Each trigger pairs with two 1px hairline bars; the vertical bar rotates 90 degrees and scales to zero when expanded.",
  },
  {
    id: "accessibility",
    title: "Accessible disclosure semantics",
    meta: "03",
    content:
      "Includes aria-expanded, aria-controls, keyboard focus rings, and prefers-reduced-motion media overrides.",
  },
  {
    id: "editorial",
    title: "Editorial hairline rhythm",
    meta: "04",
    content:
      "Separated strictly by 1px hairline borders with zero heavy cards, shadows, or visual clutter.",
  },
];

export interface HairlineAccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: HairlineAccordionItem[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
}

/**
 * HairlineAccordion renders a minimalist editorial disclosure list separated by
 * 1px hairline borders with pure CSS 0fr->1fr height transitions.
 */
export function HairlineAccordion({
  items = DEFAULT_ITEMS,
  allowMultiple = false,
  defaultOpenIds = ["architecture"],
  className,
  ...props
}: HairlineAccordionProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const baseId = React.useId();
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpenIds);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className={cn("w-full max-w-lg border-b border-[var(--border)]", className)} {...props}>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .kilo-ha-grid,
          .kilo-ha-plus-v {
            transition: none !important;
          }
        }
      `}</style>

      {safeItems.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${baseId}-panel-${item.id}`;
        const triggerId = `${baseId}-trigger-${item.id}`;

        return (
          <div key={item.id} className="border-t border-[var(--border)]">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="group flex w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-green)] cursor-pointer select-none"
            >
              <div className="flex items-baseline gap-3 min-w-0">
                {item.meta && (
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    {item.meta}
                  </span>
                )}
                <span className="text-sm font-medium tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors">
                  {item.title}
                </span>
              </div>

              {/* CSS Hairline Plus Icon */}
              <span
                aria-hidden="true"
                className="relative h-3.5 w-3.5 shrink-0 flex items-center justify-center"
              >
                <span className="absolute h-[1px] w-3 bg-[var(--text-secondary)] group-hover:bg-[var(--text-primary)] transition-colors" />
                <span
                  style={{
                    transform: isOpen ? "rotate(90deg) scale(0)" : "rotate(0deg) scale(1)",
                    transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="kilo-ha-plus-v absolute h-3 w-[1px] bg-[var(--text-secondary)] group-hover:bg-[var(--text-primary)]"
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              style={{
                display: "grid",
                gridTemplateRows: isOpen ? "1fr" : "0fr",
                opacity: isOpen ? 1 : 0,
                transition:
                  "grid-template-rows 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="kilo-ha-grid"
            >
              <div className="overflow-hidden">
                <p className="pb-4 pl-0 sm:pl-7 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.content}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
