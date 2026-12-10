"use client";

import * as React from "react";
import { Check, CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandSheetAction {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
}

const DEFAULT_ACTIONS: CommandSheetAction[] = [
  { id: "new-doc", label: "Create new document", group: "File", shortcut: "⌘N" },
  { id: "copy-link", label: "Copy permalink to selection", group: "Share", shortcut: "⌘L" },
  { id: "toggle-theme", label: "Switch color theme", group: "View", shortcut: "⌘T" },
  { id: "export-json", label: "Export tokens as JSON", group: "Build", shortcut: "⌘E" },
  { id: "run-lint", label: "Run workspace diagnostics", group: "Build", shortcut: "⌘D" },
  { id: "open-docs", label: "Open keyboard shortcuts", group: "Help", shortcut: "?" },
];

export interface CommandSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  actions?: CommandSheetAction[];
  placeholder?: string;
  onExecute?: (action: CommandSheetAction) => void;
}

/**
 * CommandSheet renders a minimalist inline keyboard command sheet with zero shadows
 * or dark glassmorphism, instant filtering, and a gliding offsetTop/offsetHeight bar.
 */
export function CommandSheet({
  actions = DEFAULT_ACTIONS,
  placeholder = "Type a command...",
  onExecute,
  className,
  ...props
}: CommandSheetProps) {
  const safeActions = actions.length > 0 ? actions : DEFAULT_ACTIONS;
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const listRef = React.useRef<HTMLDivElement>(null);
  const rowRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [highlight, setHighlight] = React.useState<{
    top: number;
    height: number;
    visible: boolean;
  }>({ top: 0, height: 0, visible: false });

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return safeActions;
    return safeActions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.group && a.group.toLowerCase().includes(q))
    );
  }, [query, safeActions]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const measureActiveRow = React.useCallback(() => {
    const row = rowRefs.current[activeIndex];
    if (!row || filtered.length === 0) {
      setHighlight((prev) => ({ ...prev, visible: false }));
      return;
    }
    setHighlight({
      top: row.offsetTop,
      height: row.offsetHeight,
      visible: true,
    });
  }, [activeIndex, filtered.length]);

  React.useLayoutEffect(() => {
    measureActiveRow();
  }, [measureActiveRow, filtered]);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measureActiveRow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measureActiveRow]);

  const executeAction = (action: CommandSheetAction) => {
    onExecute?.(action);
    setStatusMessage(`Executed: ${action.label}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        executeAction(target);
      }
    }
  };

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-main)] overflow-hidden select-none",
        className
      )}
      {...props}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .kilo-cs-highlight {
            transition: none !important;
          }
        }
      `}</style>

      {/* Borderless Hairline Search Input */}
      <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-3.5 py-2.5">
        <Search className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Filter commands"
          className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
          ↑↓ ↵
        </span>
      </div>

      {/* Action List with Gliding Highlight Bar */}
      <div ref={listRef} role="listbox" className="relative p-1.5">
        <div
          aria-hidden="true"
          style={{
            transform: `translateY(${highlight.top - 6}px)`,
            height: `${highlight.height}px`,
            opacity: highlight.visible ? 1 : 0,
            transition:
              "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease",
          }}
          className="kilo-cs-highlight pointer-events-none absolute left-1.5 right-1.5 top-1.5 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)]"
        />

        {filtered.length === 0 ? (
          <div className="px-3 py-6 text-center font-mono text-[11px] text-[var(--text-muted)]">
            No matching commands
          </div>
        ) : (
          filtered.map((action, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={action.id}
                ref={(node) => {
                  rowRefs.current[idx] = node;
                }}
                type="button"
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  setActiveIndex(idx);
                  executeAction(action);
                }}
                className="relative z-10 flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left cursor-pointer focus:outline-none"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {action.group && (
                    <span className="font-mono text-[10px] text-[var(--text-muted)] w-10 shrink-0">
                      {action.group}
                    </span>
                  )}
                  <span
                    className={cn(
                      "text-xs truncate transition-colors",
                      isActive
                        ? "text-[var(--text-primary)] font-medium"
                        : "text-[var(--text-secondary)]"
                    )}
                  >
                    {action.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {action.shortcut && (
                    <kbd className="font-mono text-[10px] text-[var(--text-muted)]">
                      {action.shortcut}
                    </kbd>
                  )}
                  {isActive && (
                    <CornerDownLeft className="h-3 w-3 text-[var(--text-muted)]" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Quiet Confirmation Status */}
      <div
        aria-live="polite"
        className="flex items-center justify-between border-t border-[var(--border)] px-3.5 py-2 text-[11px] font-mono text-[var(--text-muted)]"
      >
        <span className="flex items-center gap-1.5 truncate">
          {statusMessage ? (
            <>
              <Check className="h-3 w-3 text-[var(--accent-green)] shrink-0" />
              <span className="text-[var(--text-secondary)] truncate">{statusMessage}</span>
            </>
          ) : (
            <span>Ready</span>
          )}
        </span>
        <span className="shrink-0">{filtered.length} actions</span>
      </div>
    </div>
  );
}
