"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Search, X, Check, Plus, Layers } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export interface PickerCatalogItem {
  id: string;
  title: string;
  handle: string;
  description: string;
  tag?: string;
}

export const DEFAULT_PICKER_ITEMS: PickerCatalogItem[] = [
  { id: "github", title: "GitHub API", handle: "@github", description: "Repositories, pull requests, issues, and CI workflows.", tag: "DevTools" },
  { id: "stripe", title: "Stripe Payments", handle: "@stripe", description: "Subscriptions, invoices, checkout sessions, and webhooks.", tag: "Payments" },
  { id: "postgres", title: "PostgreSQL", handle: "@postgres", description: "Schema inspection, safe queries, and migrations.", tag: "Database" },
  { id: "slack", title: "Slack Workspace", handle: "@slack", description: "Channels, threads, reactions, and bot notifications.", tag: "Messaging" },
  { id: "linear", title: "Linear Issues", handle: "@linear", description: "Sprint tracking, roadmaps, and issue triage.", tag: "Productivity" },
];

export interface SearchablePickerModalProps {
  isOpen?: boolean;
  contained?: boolean;
  onClose?: () => void;
  title?: string;
  items?: PickerCatalogItem[];
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchablePickerModal({
  isOpen = true,
  contained = false,
  onClose,
  title = "Add Integration",
  items = DEFAULT_PICKER_ITEMS,
  selectedIds: controlledIds,
  onSelect,
  placeholder = "Search integrations (e.g. GitHub, Stripe, Postgres)...",
  className,
}: SearchablePickerModalProps) {
  const [query, setQuery] = useState("");
  const [internalSelected, setInternalSelected] = useState<string[]>(["github"]);
  const activeIds = controlledIds ?? internalSelected;

  useEffect(() => {
    if (!isOpen || contained) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [contained, isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.handle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!isOpen && !contained) return null;

  const handleToggle = (id: string) => {
    if (!controlledIds) {
      setInternalSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }
    onSelect?.(id);
  };

  const panel = (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className={cn(
        "relative w-full max-w-2xl flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-2xl overflow-hidden",
        contained ? "max-h-[420px]" : "max-h-[85vh]",
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
        <h3 className="font-sans text-sm sm:text-base font-semibold">{title}</h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-3.5 border-b border-[var(--border)] bg-[var(--bg-main)]/50">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 text-xs font-mono border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] rounded-xl focus:outline-none focus:border-[#E85D2A] transition"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-2 max-h-[260px]">
        {filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs font-mono text-[var(--text-muted)]">
            No items matching &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filteredItems.map((item) => {
            const isAdded = activeIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-main)]/40 hover:border-[var(--border-hover)] transition"
              >
                <div className="flex items-center gap-3 min-w-0 pr-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-[#E85D2A]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-medium text-xs sm:text-sm truncate">{item.title}</span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)] truncate">{item.handle}</span>
                    </div>
                    <p className="font-sans text-[11px] text-[var(--text-muted)] truncate mt-0.5">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer shrink-0 border",
                    isAdded
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                      : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[#E85D2A] hover:text-[#E85D2A]"
                  )}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="px-5 py-2.5 border-t border-[var(--border)] bg-[var(--bg-main)]/50 flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
        <span>{activeIds.length} selected</span>
        {onClose && (
          <button type="button" onClick={onClose} className="text-[var(--text-primary)] hover:text-[#E85D2A] font-medium cursor-pointer">
            Done
          </button>
        )}
      </div>
    </motion.div>
  );

  if (contained) return panel;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80" onClick={onClose}>
      {panel}
    </div>
  );
}

export const McpPickerModal = SearchablePickerModal;
export default SearchablePickerModal;

