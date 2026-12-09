"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

export interface CollapsibleCardItem {
  id: string;
  brand: string;
  subtitle?: string;
  quote: string;
  author?: string;
  role?: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}

export type CollapsibleCardsVariant =
  | "monochrome"
  | "hairline"
  | "tinted"
  | "elevated";

export interface CollapsibleCardsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items?: CollapsibleCardItem[];
  variant?: CollapsibleCardsVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  triggerMode?: "click" | "hover";
  showIndex?: boolean;
  onCardAction?: (item: CollapsibleCardItem) => void;
}

function DefaultMarkA({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function DefaultMarkB({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M9 12h6M12 9v6" strokeLinecap="round" />
    </svg>
  );
}

function DefaultMarkC({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
    </svg>
  );
}

function DefaultMarkD({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M4 7h11a4 4 0 0 1 0 8H8l-4 4V7z" strokeLinejoin="round" />
    </svg>
  );
}

function DefaultMarkE({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 11.5L20 4L14.5 21L11.5 13.5L3 11.5Z" />
    </svg>
  );
}

const DEFAULT_ITEMS: CollapsibleCardItem[] = [
  {
    id: "linear-studio",
    brand: "Atelier",
    subtitle: "Shipping collaborative workspaces with instant edge state.",
    quote:
      "Minimal interfaces win when every pixel earns its place. Moving to declarative primitives cut our UI surface complexity in half.",
    author: "Elena Rostova",
    role: "Product Lead, Atelier",
    actionLabel: "Read the story",
    icon: <DefaultMarkA className="h-5 w-5" />,
  },
  {
    id: "monolith-cloud",
    brand: "Monolith",
    subtitle: "Deterministic builds and zero-latency preview clusters.",
    quote:
      "Our engineers inspect schemas directly from the registry and ship production views without fighting brittle CSS overrides.",
    author: "Marcus Vance",
    role: "Staff Engineer, Monolith",
    actionLabel: "Read the story",
    icon: <DefaultMarkB className="h-5 w-5" />,
  },
  {
    id: "vesper-ai",
    brand: "Vesper",
    subtitle: "Autonomous agent telemetry at 60 FPS.",
    quote:
      "Strict monochrome tokens let data and typography breathe while keeping interactive states razor sharp across dark and light modes.",
    author: "Aarav Mehta",
    role: "Design Systems, Vesper",
    actionLabel: "Read the story",
    icon: <DefaultMarkC className="h-5 w-5" />,
  },
  {
    id: "kestrel-ops",
    brand: "Kestrel",
    subtitle: "Real-time observability for distributed workers.",
    quote:
      "Every card and drawer snaps with calibrated physics, giving operators confidence during high-throughput incident triage.",
    author: "Nadia Chen",
    role: "VP Engineering, Kestrel",
    actionLabel: "Read the story",
    icon: <DefaultMarkD className="h-5 w-5" />,
  },
  {
    id: "northstar",
    brand: "Northstar",
    subtitle: "Composable financial workflows at global scale.",
    quote:
      "Zero external runtime bloat meant we could adopt components incrementally and own every line in our repository.",
    author: "David Kim",
    role: "Principal Architect, Northstar",
    actionLabel: "Read the story",
    icon: <DefaultMarkE className="h-5 w-5" />,
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CollapsibleCards({
  items = DEFAULT_ITEMS,
  variant = "monochrome",
  value: controlledValue,
  defaultValue,
  onValueChange,
  triggerMode = "click",
  showIndex = true,
  onCardAction,
  className,
  ...props
}: CollapsibleCardsProps) {
  const [uncontrolledId, setUncontrolledId] = React.useState<string>(
    () => defaultValue ?? items[0]?.id ?? ""
  );

  const activeId =
    controlledValue !== undefined ? controlledValue : uncontrolledId;

  const selectCard = React.useCallback(
    (id: string) => {
      if (controlledValue === undefined) {
        setUncontrolledId(id);
      }
      onValueChange?.(id);
    },
    [controlledValue, onValueChange]
  );

  const isHairline = variant === "hairline";
  const isTinted = variant === "tinted";
  const isElevated = variant === "elevated";

  return (
    <div
      className={cn(
        "w-full flex flex-col md:flex-row gap-2.5 md:h-[360px] select-none",
        className
      )}
      {...props}
    >
      {items.map((item, idx) => {
        const isActive = item.id === activeId;
        const indexLabel = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            onClick={() => selectCard(item.id)}
            onMouseEnter={() => {
              if (triggerMode === "hover") selectCard(item.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectCard(item.id);
              }
            }}
            className={cn(
              "group relative rounded-2xl border overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-green)]",
              "transition-[flex,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              isActive
                ? "md:flex-[4.6] min-h-[260px] md:min-h-0"
                : "md:flex-[0.72] md:min-w-[64px] min-h-[58px] md:min-h-0",
              // Minimalist surface variants
              isHairline
                ? isActive
                  ? "border-[var(--border-hover)] bg-[var(--surface-elevated)]/80"
                  : "border-[var(--border)] bg-transparent hover:bg-[var(--surface-secondary)]/40 hover:border-[var(--border-hover)]"
                : isTinted
                ? isActive
                  ? "border-[var(--accent-green)]/35 bg-[var(--surface-elevated)] shadow-sm"
                  : "border-[var(--border)] bg-[var(--surface-secondary)]/50 hover:bg-[var(--surface-secondary)]"
                : isElevated
                ? isActive
                  ? "border-[var(--border-hover)] bg-[var(--surface-elevated)] shadow-xl"
                  : "border-[var(--border)]/70 bg-[var(--bg-main)] hover:bg-[var(--surface-secondary)]/60"
                : isActive
                ? "border-[var(--border-hover)] bg-[var(--surface-elevated)]"
                : "border-[var(--border)] bg-[var(--surface-secondary)]/55 hover:bg-[var(--surface-secondary)] hover:border-[var(--border-hover)]"
            )}
          >
            {/* Subtle monochrome radial highlight on active card */}
            {isActive && (
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-500",
                  isTinted
                    ? "bg-gradient-to-br from-[var(--accent-green)]/[0.06] via-transparent to-transparent"
                    : "bg-gradient-to-br from-white/[0.03] via-transparent to-transparent"
                )}
              />
            )}

            {isActive ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                  className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-7"
                >
                  {/* Top Header */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[var(--text-primary)]">
                        {item.icon}
                      </span>
                      {showIndex && (
                        <span className="font-mono text-[10px] tracking-widest text-[var(--text-muted)]">
                          {indexLabel}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 max-w-md">
                      <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                        {item.brand}
                      </h3>
                      {item.subtitle && (
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Editorial Quote + Footer */}
                  <div className="space-y-5 pt-6">
                    <p className="text-base sm:text-lg md:text-[19px] font-normal tracking-tight leading-snug text-[var(--text-primary)] max-w-xl">
                      {item.quote}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      {(item.author || item.role) && (
                        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span className="h-5 w-5 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] inline-flex items-center justify-center font-mono text-[9px] font-semibold text-[var(--text-primary)]">
                            {(item.author || item.brand).charAt(0)}
                          </span>
                          <span>
                            {item.author}
                            {item.author && item.role ? ", " : ""}
                            <span className="text-[var(--text-muted)]">
                              {item.role}
                            </span>
                          </span>
                        </div>
                      )}

                      {item.actionLabel && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCardAction?.(item);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-hover)] transition-colors cursor-pointer"
                        >
                          <span>{item.actionLabel}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : (
              /* Collapsed Narrow Strip */
              <div className="relative z-10 h-full w-full flex md:flex-col items-center justify-between px-4 py-3 md:px-2 md:py-6">
                <span className="text-[var(--text-secondary)]/75 group-hover:text-[var(--text-primary)] transition-colors duration-200">
                  {item.icon}
                </span>

                <span className="md:hidden text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                  {item.brand}
                </span>

                {showIndex && (
                  <span className="font-mono text-[10px] text-[var(--text-muted)] opacity-60 group-hover:opacity-100 transition-opacity">
                    {indexLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default CollapsibleCards;
