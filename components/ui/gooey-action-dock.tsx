"use client";

import * as React from "react";
import { Calendar, Download, FileText, Link2, Plus } from "lucide-react";

export type GooeyDockTheme = "dark" | "light";

export interface GooeyActionItem {
  id: string;
  label: string;
  feedback: string;
  icon: React.FC<{ className?: string }>;
}

export interface GooeyActionDockProps {
  /** Surface theme: carbon ("dark") or gallery ("light"). */
  theme?: GooeyDockTheme;
  /** Horizontal spread distance of the outer action pills in px. */
  spread?: number;
  /** Optional callback fired when an action orb is clicked. */
  onSelect?: (actionId: string) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

const DEFAULT_ACTIONS: GooeyActionItem[] = [
  { id: "doc", label: "New Doc", feedback: "Created untitled-brief.md", icon: FileText },
  { id: "link", label: "Share Link", feedback: "Invite URL copied to clipboard", icon: Link2 },
  { id: "export", label: "Export", feedback: "Queued vector bundle export", icon: Download },
  { id: "schedule", label: "Schedule", feedback: "Added sync to tomorrow 10:00 AM", icon: Calendar },
];

/**
 * GooeyActionDock — SVG liquid metaball quick-action bar.
 * Clicking the center orb extrudes 4 spring-damped satellite buttons through
 * an SVG Gaussian blur + alpha threshold filter.
 */
export function GooeyActionDock({
  theme = "dark",
  spread = 148,
  onSelect,
  className = "",
}: GooeyActionDockProps) {
  const isDark = theme === "dark";
  const gooId = React.useId().replace(/:/g, "");
  const [open, setOpen] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = React.useState<string>(
    "Click the center orb to extrude quick actions."
  );

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const offsets = React.useMemo(
    () => [-spread, -Math.round(spread * 0.5), Math.round(spread * 0.5), spread],
    [spread]
  );

  const blobFill = isDark ? "#f4f4f5" : "#18181b";
  const iconColor = isDark ? "text-zinc-950" : "text-white";

  const handleAction = (action: GooeyActionItem) => {
    setLastFeedback(action.feedback);
    onSelect?.(action.id);
    setOpen(false);
    setHoveredId(null);
  };

  return (
    <div
      className={`relative w-full rounded-[24px] p-6 flex flex-col justify-between gap-5 overflow-visible border ${
        isDark
          ? "bg-[#111216] text-zinc-100 border-white/[0.08] shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
          : "bg-white text-zinc-900 border-zinc-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.06)]"
      } ${className}`}
    >
      {/* Hidden SVG Metaball Filter */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <filter id={`liquid-goo-${gooId}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-orange-500">
            Liquid Metaball
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Quick-Create Dock
          </h3>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-400"
              : "border-zinc-200 bg-zinc-50 text-zinc-500"
          }`}
        >
          {open ? "Open" : "Ready"}
        </span>
      </div>

      {/* Liquid Metaball Interactive Stage */}
      <div className="relative h-28 flex items-center justify-center overflow-visible">
        <div
          className="absolute -inset-6 flex items-center justify-center pointer-events-none"
          style={{ filter: `url(#liquid-goo-${gooId})` }}
        >
          {DEFAULT_ACTIONS.map((action, idx) => {
            const isHovered = hoveredId === action.id;
            const offsetX = offsets[idx] ?? 0;
            return (
              <div
                key={action.id}
                className="absolute w-11 h-11 rounded-full"
                style={{
                  backgroundColor: blobFill,
                  transform: open
                    ? `translate3d(${offsetX}px, ${isHovered ? -4 : 0}px, 0) scale(${
                        isHovered ? 1.12 : 1
                      })`
                    : "translate3d(0px, 0px, 0) scale(0.55)",
                  transition: `transform 660ms cubic-bezier(0.34, 1.56, 0.64, 1) ${
                    open ? idx * 42 : (3 - idx) * 24
                  }ms`,
                }}
              />
            );
          })}

          <div
            className="absolute w-14 h-14 rounded-full"
            style={{
              backgroundColor: blobFill,
              transform: open ? "scale(0.92)" : "scale(1.04)",
              transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        </div>

        <div className="relative z-10 flex items-center justify-center w-full h-full">
          {DEFAULT_ACTIONS.map((action, idx) => {
            const Icon = action.icon;
            const isHovered = hoveredId === action.id;
            const offsetX = offsets[idx] ?? 0;
            return (
              <button
                key={action.id}
                type="button"
                aria-label={action.label}
                tabIndex={open ? 0 : -1}
                onMouseEnter={() => setHoveredId(action.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleAction(action)}
                className={`absolute w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus:outline-none ${iconColor}`}
                style={{
                  pointerEvents: open ? "auto" : "none",
                  opacity: open ? 1 : 0,
                  transform: open
                    ? `translate3d(${offsetX}px, ${isHovered ? -4 : 0}px, 0) scale(${
                        isHovered ? 1.12 : 1
                      })`
                    : "translate3d(0px, 0px, 0) scale(0.4)",
                  transition: `transform 660ms cubic-bezier(0.34, 1.56, 0.64, 1) ${
                    open ? idx * 42 : (3 - idx) * 24
                  }ms, opacity 240ms ease ${open ? idx * 42 + 70 : 0}ms`,
                }}
              >
                <Icon className="w-4 h-4" />
                <span
                  className={`pointer-events-none absolute -top-8 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                    isDark ? "bg-zinc-800 text-zinc-100" : "bg-zinc-900 text-white"
                  } ${isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`}
                >
                  {action.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-label={open ? "Close quick actions" : "Open quick actions"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`relative z-20 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer focus:outline-none ${iconColor}`}
            style={{
              transform: open ? "rotate(135deg) scale(0.94)" : "rotate(0deg)",
              transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <Plus className="w-5 h-5 stroke-[2.4]" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div
        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs ${
          isDark ? "bg-white/[0.04] text-zinc-300" : "bg-zinc-100/90 text-zinc-700"
        }`}
      >
        <span className="truncate font-medium">{lastFeedback}</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[11px] font-semibold opacity-75 hover:opacity-100 cursor-pointer shrink-0"
        >
          {open ? "Collapse" : "Expand"}
        </button>
      </div>
    </div>
  );
}
