"use client";

import * as React from "react";
import {
  ArrowLeft,
  ChevronRight,
  CornerDownLeft,
  Search,
  Terminal,
} from "lucide-react";

export interface CommandItem {
  id: string;
  label: string;
  hint: string;
  children?: CommandItem[];
  output?: string;
}

export interface InlineCommandTreeProps {
  theme?: "dark" | "light";
  commands?: CommandItem[];
  className?: string;
}

const DEFAULT_COMMAND_TREE: CommandItem[] = [
  {
    id: "deployments",
    label: "Deployments",
    hint: "3 actions",
    children: [
      {
        id: "promote",
        label: "Promote production",
        hint: "dpl_9a4f",
        output: "Promoted dpl_9a4f to production.",
      },
      {
        id: "rollback",
        label: "Instant rollback",
        hint: "dpl_8c1e",
        output: "Rolled back edge pointer to dpl_8c1e.",
      },
      {
        id: "inspect",
        label: "Inspect build output",
        hint: "4.1s",
        output: "Opened build manifest for dpl_9a4f.",
      },
    ],
  },
  {
    id: "env",
    label: "Environment Variables",
    hint: "2 actions",
    children: [
      {
        id: "pull",
        label: "Pull .env.local",
        hint: "CLI",
        output: "Copied: vercel env pull .env.local",
      },
      {
        id: "rotate",
        label: "Rotate edge signing key",
        hint: "KMS",
        output: "Scheduled KMS key rotation for next emit.",
      },
    ],
  },
  {
    id: "domains",
    label: "Domains & DNS",
    hint: "kiloui.dev",
    children: [
      {
        id: "verify",
        label: "Verify TXT record",
        hint: "DNS",
        output: "DNS TXT verification passed (TTL 60s).",
      },
      {
        id: "tls",
        label: "Renew TLS certificate",
        hint: "Auto",
        output: "TLS 1.3 cert valid through 2027-03-18.",
      },
    ],
  },
  {
    id: "cache",
    label: "Purge Edge Data Cache",
    hint: "Global",
    output: "Purged 14,820 edge cache keys in 42ms.",
  },
];

export function InlineCommandTree({
  theme = "dark",
  commands = DEFAULT_COMMAND_TREE,
  className = "",
}: InlineCommandTreeProps) {
  const dark = theme === "dark";
  const [query, setQuery] = React.useState("");
  const [stack, setStack] = React.useState<CommandItem[]>([]);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [lastOutput, setLastOutput] = React.useState<string>(
    "Ready. Use ↑ ↓ Enter Backspace."
  );

  const currentParent = stack.length > 0 ? stack[stack.length - 1] : null;
  const baseItems = currentParent?.children ?? commands;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseItems;
    return baseItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
  }, [baseItems, query]);

  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query, stack.length]);

  const executeItem = (item: CommandItem) => {
    if (item.children && item.children.length > 0) {
      setStack((prev) => [...prev, item]);
      setQuery("");
    } else if (item.output) {
      setLastOutput(item.output);
    }
  };

  const goBack = () => {
    setStack((prev) => prev.slice(0, -1));
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      executeItem(filtered[selectedIndex]);
    } else if (e.key === "Backspace" && query === "" && stack.length > 0) {
      e.preventDefault();
      goBack();
    }
  };

  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div
      className={`flex w-full flex-col border ${borderCol} ${
        dark ? "bg-[#080808] text-[#EDEDED]" : "bg-white text-[#111111]"
      } ${className}`}
    >
      <div className={`flex items-center gap-2 border-b px-3 py-2.5 ${borderCol}`}>
        {currentParent ? (
          <button
            type="button"
            onClick={goBack}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] ${borderCol} ${mutedText} hover:text-current`}
          >
            <ArrowLeft className="h-3 w-3" />
            {currentParent.label}
          </button>
        ) : (
          <Search className={`h-3.5 w-3.5 shrink-0 ${mutedText}`} />
        )}

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            currentParent ? `Filter ${currentParent.label}...` : "Type a command..."
          }
          className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#666666]"
        />
      </div>

      <div className="divide-y divide-transparent py-1">
        {filtered.length === 0 ? (
          <div className={`px-3 py-6 text-center font-mono text-[11px] ${mutedText}`}>
            No matching commands
          </div>
        ) : (
          filtered.map((item, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => executeItem(item)}
                className={`flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-[13px] transition-colors ${
                  active
                    ? dark
                      ? "bg-[#171717] text-white"
                      : "bg-[#F2F2F2] text-black"
                    : mutedText
                }`}
              >
                <span className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 opacity-60" />
                  <span>{item.label}</span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[11px] opacity-65">
                  <span>{item.hint}</span>
                  {item.children ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <CornerDownLeft className="h-3 w-3" />
                  )}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div
        className={`flex items-center justify-between border-t px-3 py-2 font-mono text-[11px] ${borderCol} ${mutedText}`}
      >
        <span className="truncate">{lastOutput}</span>
        <span className="ml-2 shrink-0 text-[10px]">RET</span>
      </div>
    </div>
  );
}

export default InlineCommandTree;
