"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AtSign,
  Bot,
  Code2,
  FileText,
  FolderGit2,
  Search,
  X,
} from "lucide-react";

export type EntityCategory = "file" | "doc" | "symbol" | "agent";
export type EntityDeckVariant = "floating" | "docked" | "compact";

export interface EntityItem {
  id: string;
  label: string;
  detail: string;
  category: EntityCategory;
  tokens: number;
}

export interface EntityDeckProps {
  entities?: EntityItem[];
  variant?: EntityDeckVariant;
  showTokens?: boolean;
  onAttachChange?: (attached: EntityItem[]) => void;
  className?: string;
}

export const DEFAULT_ENTITIES: EntityItem[] = [
  {
    id: "ent-1",
    label: "useAudioEngine.ts",
    detail: "src/hooks/useAudioEngine.ts",
    category: "file",
    tokens: 1840,
  },
  {
    id: "ent-2",
    label: "dither.frag.glsl",
    detail: "src/shaders/dither.frag.glsl",
    category: "file",
    tokens: 920,
  },
  {
    id: "ent-3",
    label: "Shader Spec v2",
    detail: "docs/architecture/shaders.md",
    category: "doc",
    tokens: 2410,
  },
  {
    id: "ent-4",
    label: "computeLogBandEdges",
    detail: "Function · audio-utils.ts:44",
    category: "symbol",
    tokens: 410,
  },
  {
    id: "ent-5",
    label: "@architect",
    detail: "System Design Reviewer Agent",
    category: "agent",
    tokens: 650,
  },
  {
    id: "ent-6",
    label: "Registry Schema",
    detail: "registry/registry-data.ts",
    category: "doc",
    tokens: 1520,
  },
];

const CATEGORY_ICON: Record<EntityCategory, React.ComponentType<{ className?: string }>> = {
  file: FolderGit2,
  doc: FileText,
  symbol: Code2,
  agent: Bot,
};

export function EntityDeck({
  entities = DEFAULT_ENTITIES,
  variant = "floating",
  showTokens = true,
  onAttachChange,
  className = "",
}: EntityDeckProps) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<"all" | EntityCategory>("all");
  const [attachedIds, setAttachedIds] = React.useState<string[]>([
    entities[0]?.id ?? "ent-1",
  ]);
  const [cursor, setCursor] = React.useState(0);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return entities.filter((e) => {
      if (category !== "all" && e.category !== category) return false;
      if (!q) return true;
      return (
        e.label.toLowerCase().includes(q) || e.detail.toLowerCase().includes(q)
      );
    });
  }, [entities, query, category]);

  React.useEffect(() => {
    setCursor(0);
  }, [query, category]);

  const toggleEntity = (item: EntityItem) => {
    setAttachedIds((prev) => {
      const exists = prev.includes(item.id);
      const next = exists
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id];
      onAttachChange?.(entities.filter((e) => next.includes(e.id)));
      return next;
    });
  };

  const attachedItems = entities.filter((e) => attachedIds.includes(e.id));
  const totalTokens = attachedItems.reduce((acc, it) => acc + it.tokens, 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (c + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => (c - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[cursor];
      if (target) toggleEntity(target);
    }
  };

  const containerStyle =
    variant === "docked"
      ? "rounded-xl border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/90"
      : variant === "compact"
        ? "rounded-2xl border border-zinc-200/80 bg-white/95 shadow-lg dark:border-white/10 dark:bg-zinc-950/90"
        : "rounded-2xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/12 dark:bg-zinc-950/95";

  return (
    <div
      className={`w-full max-w-md overflow-hidden text-zinc-900 dark:text-zinc-100 ${containerStyle} ${className}`}
    >
      {/* Attached Chips Row */}
      {attachedItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200/80 px-3 py-2.5 dark:border-white/10">
          <AnimatePresence initial={false}>
            {attachedItems.map((item) => {
              const Icon = CATEGORY_ICON[item.category];
              return (
                <motion.span
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 px-2 py-1 text-[11px] font-medium dark:border-white/10 dark:bg-white/[0.08]"
                >
                  <Icon className="h-3 w-3 opacity-70" />
                  <span>{item.label}</span>
                  <button
                    type="button"
                    onClick={() => toggleEntity(item)}
                    aria-label={`Remove ${item.label}`}
                    className="rounded p-0.5 opacity-50 transition hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </motion.span>
              );
            })}
          </AnimatePresence>
          {showTokens && (
            <span className="ml-auto font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              {totalTokens.toLocaleString()} tok
            </span>
          )}
        </div>
      )}

      {/* Search Input */}
      <div className="flex items-center gap-2 border-b border-zinc-200/80 px-3 py-2.5 dark:border-white/10">
        <AtSign className="h-4 w-4 shrink-0 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Mention files, docs, symbols, or agents..."
          className="w-full bg-transparent text-xs outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
        />
        <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
      </div>

      {/* Category Filter Tabs */}
      {variant !== "compact" && (
        <div className="flex items-center gap-1 border-b border-zinc-200/70 px-3 py-1.5 dark:border-white/[0.07]">
          {(["all", "file", "doc", "symbol", "agent"] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Filtered Entity List */}
      <div className="max-h-60 overflow-y-auto p-1.5">
        {filtered.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-400">
            No matching context entities
          </div>
        ) : (
          filtered.map((item, idx) => {
            const Icon = CATEGORY_ICON[item.category];
            const isAttached = attachedIds.includes(item.id);
            const isHighlighted = idx === cursor;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setCursor(idx)}
                onClick={() => toggleEntity(item)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  isHighlighted
                    ? "bg-zinc-100 dark:bg-white/[0.07]"
                    : "hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-white dark:border-white/10 dark:bg-white/[0.04]">
                    <Icon className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">
                      {item.label}
                    </div>
                    <div className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      {item.detail}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {showTokens && (
                    <span className="font-mono text-[10px] text-zinc-400">
                      {item.tokens}
                    </span>
                  )}
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isAttached
                        ? "bg-emerald-500"
                        : "bg-zinc-300 dark:bg-white/15"
                    }`}
                  />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export default EntityDeck;
