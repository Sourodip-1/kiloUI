"use client";

import React, { useState, useEffect } from "react";
import { Check, Copy, X, Terminal, MessageSquare, Code2 } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export type TargetIdeKey = "cursor" | "claude" | "antigravity" | "vscode";

export interface InspectorDetailDrawerProps {
  open?: boolean;
  contained?: boolean;
  onClose?: () => void;
  title?: string;
  handle?: string;
  category?: string;
  description?: string;
  cliCommand?: string;
  defaultTab?: "config" | "notes";
  className?: string;
}

const IDE_LABELS: Record<TargetIdeKey, string> = {
  cursor: "Cursor",
  claude: "Claude",
  antigravity: "Antigravity",
  vscode: "VS Code",
};

export function InspectorDetailDrawer({
  open = true,
  contained = false,
  onClose,
  title = "Stripe Payments Runtime",
  handle = "@stripe-mcp",
  category = "Payments",
  description = "Compile Stripe OpenAPI specs into isolated Code Mode tools with zero schema bloat.",
  cliCommand = "npx @kilo-ui/cli add stripe-mcp",
  defaultTab = "config",
  className,
}: InspectorDetailDrawerProps) {
  const [activeIde, setActiveIde] = useState<TargetIdeKey>("cursor");
  const [drawerTab, setDrawerTab] = useState<"config" | "notes">(defaultTab);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  useEffect(() => {
    if (!open || contained) return;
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
  }, [contained, open, onClose]);

  if (!open && !contained) return null;

  const cleanSlug = handle.replace(/^[@/]/, "");
  const getIdeConfig = () => {
    if (activeIde === "antigravity") {
      return JSON.stringify(
        { mcp: { servers: { [cleanSlug]: { command: "npx", args: ["-y", cleanSlug] } } } },
        null,
        2
      );
    }
    if (activeIde === "vscode") {
      return JSON.stringify(
        { "mcp.servers": { [cleanSlug]: { command: "npx", args: ["-y", cleanSlug] } } },
        null,
        2
      );
    }
    return JSON.stringify(
      { mcpServers: { [cleanSlug]: { command: "npx", args: ["-y", cleanSlug] } } },
      null,
      2
    );
  };

  const configCode = getIdeConfig();

  const card = (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "relative w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-2xl p-5 space-y-4 overflow-hidden",
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] flex items-center justify-center shrink-0">
            <Code2 className="w-5 h-5 text-[#E85D2A]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-sans font-bold text-base">{title}</h2>
              <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-muted)]">
                {category}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">{handle}</p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
            aria-label="Close inspector"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>

      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDrawerTab("config")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition cursor-pointer",
              drawerTab === "config"
                ? "bg-[#E85D2A]/12 text-[#E85D2A] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>IDE Config</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawerTab("notes")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition cursor-pointer",
              drawerTab === "notes"
                ? "bg-[#E85D2A]/12 text-[#E85D2A] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Runtime Specs</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(cliCommand);
            setCopiedCli(true);
            setTimeout(() => setCopiedCli(false), 1600);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] text-[11px] font-mono hover:border-[#E85D2A] transition cursor-pointer"
        >
          {copiedCli ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          <span>{copiedCli ? "Copied CLI" : cliCommand}</span>
        </button>
      </div>

      {drawerTab === "config" ? (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(Object.keys(IDE_LABELS) as TargetIdeKey[]).map((ide) => (
              <button
                key={ide}
                type="button"
                onClick={() => setActiveIde(ide)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-mono text-[11px] border transition cursor-pointer",
                  activeIde === ide
                    ? "border-[#E85D2A] bg-[#E85D2A]/12 text-[#E85D2A] font-semibold"
                    : "border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-muted)]"
                )}
              >
                {IDE_LABELS[ide]}
              </button>
            ))}
          </div>

          <div className="relative rounded-xl border border-[var(--border)] bg-[#0B0B0B] p-3.5 font-mono text-[11px] text-zinc-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(configCode);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1600);
              }}
              className="absolute top-2.5 right-2.5 px-2 py-1 rounded border border-white/10 bg-white/5 text-[10px] hover:bg-white/10 transition cursor-pointer inline-flex items-center gap-1"
            >
              {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCode ? "Copied" : "Copy"}</span>
            </button>
            <pre className="leading-relaxed">{configCode}</pre>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-main)] p-4 text-xs space-y-2 font-mono text-[var(--text-secondary)]">
          <div>Transport: stdio / Streamable HTTP</div>
          <div>Token Footprint: ~380 tokens (99.4% reduction)</div>
          <div>Sandbox Isolation: Strict read-only schema resolution</div>
        </div>
      )}
    </motion.div>
  );

  if (contained) return card;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs" onClick={onClose}>
      {card}
    </div>
  );
}

export default InspectorDetailDrawer;

