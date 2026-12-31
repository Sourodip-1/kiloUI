"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Copy,
  FileText,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { REGISTRY_META } from "@/registry/registry-meta";
import { WatermarkText } from "@/components/watermark-text";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupTooltip,
  AvatarImage,
} from "@/components/ui/avatar-group";
import {
  MCP_AI_PROMPT,
  MCP_CLAUDE_CLOUD_JSON,
  MCP_CLOUD_JSON,
  MCP_ENDPOINT,
  MCP_NPX_COMMAND,
  MCP_NPX_JSON,
  MCP_TOOLS_LIST,
  copyTextWithFallback,
  formatLiveAnnouncement,
  markMcpCopied,
  type McpCopySource,
} from "@/lib/mcp-onboarding";

const AGENT_BADGES = [
  { id: "cursor", label: "Cursor", fallback: "CU", src: "/images/agents/cursor.png" },
  { id: "claude", label: "Claude", fallback: "CL", src: "/images/agents/claude.svg" },
  { id: "vscode", label: "VS Code", fallback: "VS", src: "/images/agents/vscode.svg" },
  { id: "devin", label: "Devin", fallback: "DV", src: "/images/agents/devin.png" },
  { id: "antigravity", label: "Antigravity", fallback: "AG", src: "/images/agents/antigravity.png" },
] as const;

function KiloMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="m144.4 264.7l-5.6 12.1v106.2h-79.6v-251.1h79.6v110.6l56.8-110.6h92.9l-72 120.4 72 130.7h-92.9z"
      />
      <path fill="#a6d33d" d="m385.2 127.1h85.2l-73.8 261.1h-79.6z" />
    </svg>
  );
}

function InlineCopyButton({
  text,
  label,
  source,
  variant = "secondary",
  icon = "copy",
  className,
}: {
  text: string;
  label: string;
  source?: McpCopySource;
  variant?: "primary" | "secondary" | "ghost";
  icon?: "copy" | "terminal" | "prompt";
  className?: string;
}) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const [statusText, setStatusText] = React.useState("");
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const ok = await copyTextWithFallback(text);
    if (ok && source) {
      markMcpCopied(source);
    }
    const nextState = ok ? "copied" : "failed";
    setState(nextState);
    setStatusText(formatLiveAnnouncement(ok ? "Copied" : "Copy failed"));
    timerRef.current = setTimeout(() => {
      setState("idle");
      setStatusText("");
    }, 2000);
  };

  const renderIcon = () => {
    if (state === "copied") {
      return <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />;
    }
    if (icon === "terminal") {
      return <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />;
    }
    if (icon === "prompt") {
      return <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    }
    return <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  };

  return (
    <span className={cn("relative inline-flex items-center", variant !== "ghost" && "w-full")}>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex min-h-9 min-w-8 items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-mono font-medium transition-all cursor-pointer select-none active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-hover)]",
          variant !== "ghost" && "w-full",
          state === "copied"
            ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
            : state === "failed"
              ? "border-[var(--accent-red)] bg-[var(--accent-red-subtle)] text-[var(--accent-red)]"
              : variant === "primary"
                ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90"
                : variant === "ghost"
                  ? "min-h-7 border-transparent bg-transparent px-2 py-1 text-[11px] font-mono text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-tertiary)]",
          className
        )}
      >
        {renderIcon()}
        <span>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}</span>
      </button>
      <span role="status" className="sr-only">
        {statusText}
      </span>
    </span>
  );
}

export default function MCPPage() {
  const componentCount = React.useMemo(() => Object.keys(REGISTRY_META).length, []);

  return (
    <div className="mx-auto w-full max-w-5xl min-h-[calc(100dvh-10rem)] flex flex-col justify-center gap-6 py-4 sm:py-6">
      {/* ── Editorial Hero Header: Dominant Watermark Title (Left) + Overlapping Round Logos (Right) ── */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[var(--border)] pb-6">
        <div className="space-y-2.5 min-w-0">
          <WatermarkText as="h1" size="display" intensity="strong" className="pb-1">
            MCP Connect
          </WatermarkText>
          <p className="font-mono text-[11px] sm:text-xs text-[var(--text-muted)] tabular-nums">
            {componentCount} components · {MCP_TOOLS_LIST.length} tools · Cursor, Claude, VS Code, Devin &amp; Antigravity
          </p>
        </div>

        {/* Round overlapping brand + AvatarGroup (no outer capsule pill) */}
        <div className="flex items-center gap-3.5 shrink-0 md:pb-1">
          <span
            title="Kilo UI"
            className="relative z-10 flex size-12 xl:size-14 items-center justify-center rounded-full border-2 border-[var(--bg-main)] bg-[var(--surface-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border)]"
          >
            <KiloMark className="h-6 w-6 xl:h-7 xl:w-7" />
          </span>

          <span className="h-7 w-px bg-[var(--border)]" aria-hidden="true" />

          <AvatarGroup
            invertOverlap
            translate="-22%"
            tooltipProps={{ side: "top", sideOffset: 12 }}
            className="h-14 -space-x-3"
          >
            {AGENT_BADGES.map((agent) => (
              <Avatar
                key={agent.id}
                className="size-12 xl:size-14 border-2 border-[var(--bg-main)] bg-[var(--surface-elevated)] ring-1 ring-[var(--border)]"
              >
                <AvatarImage
                  src={agent.src}
                  alt={agent.label}
                  className={cn(
                    "object-contain p-2.5 xl:p-3",
                    agent.id === "devin" ? "rounded-full" : "rounded-none"
                  )}
                />
                <AvatarFallback className="bg-[var(--surface-elevated)] font-mono text-[10px] text-[var(--text-secondary)]">
                  {agent.fallback}
                </AvatarFallback>
                <AvatarGroupTooltip className="border-[var(--border)] bg-[var(--bg-sidebar)] font-mono text-[11px] text-[var(--text-primary)]">
                  {agent.label}
                </AvatarGroupTooltip>
              </Avatar>
            ))}
          </AvatarGroup>
        </div>
      </header>

      {/* ── Row 1: NPX Command Island (Left) + Quiet NPX Watermark (Right) ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center">
        <section
          aria-labelledby="mcp-npx-heading"
          className="md:col-span-7 flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 sm:p-5 gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <h2 id="mcp-npx-heading" className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                NPX Command
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
              interactive
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] px-3.5 py-2.5 font-mono text-xs sm:text-[13px] text-[var(--text-primary)] overflow-x-auto">
              <span className="text-[var(--text-muted)] select-none shrink-0">$</span>
              <code id="mcp-npx-cmd" className="whitespace-nowrap select-all">
                {MCP_NPX_COMMAND}
              </code>
            </div>
            <p className="font-mono text-[10px] leading-snug text-[var(--text-muted)]">
              Run in terminal to pick your editor, or use{" "}
              <code className="text-[var(--text-secondary)]">mcp setup cursor|claude|vscode|devin|antigravity</code>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <InlineCopyButton
              text={MCP_NPX_COMMAND}
              label="Copy NPX command"
              source="npx"
              variant="secondary"
              icon="terminal"
              className="sm:flex-1"
            />
            <InlineCopyButton
              text={MCP_ENDPOINT}
              label="Copy URL"
              variant="ghost"
              className="shrink-0"
            />
          </div>
        </section>

        <div className="hidden md:flex md:col-span-5 items-center justify-start overflow-hidden">
          <WatermarkText aria-hidden="true" size="lg" intensity="subtle">
            NPX
          </WatermarkText>
        </div>
      </div>

      {/* ── Row 2: Quiet Agent Watermark (Left) + AI Prompt Island (Right) ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center">
        <div className="hidden md:flex md:col-span-5 items-center justify-end overflow-hidden order-2 md:order-1">
          <WatermarkText aria-hidden="true" size="lg" intensity="subtle">
            Agent
          </WatermarkText>
        </div>

        <section
          aria-labelledby="mcp-prompt-heading"
          className="md:col-span-7 order-1 md:order-2 flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 sm:p-5 gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <h2 id="mcp-prompt-heading" className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                AI Prompt
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
              auto-setup
            </span>
          </div>

          <pre
            tabIndex={0}
            className="max-h-[86px] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-main)] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-hover)]"
          >
            {MCP_AI_PROMPT}
          </pre>

          <InlineCopyButton
            text={MCP_AI_PROMPT}
            label="Copy prompt"
            source="prompt"
            variant="primary"
            icon="prompt"
          />
        </section>
      </div>

      {/* ── Collapsed Secondary Details (Manual JSON, 6 Tools, Self-Host) ── */}
      <details className="group rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden">
        <summary className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/50 cursor-pointer list-none select-none transition-colors">
          <span>Manual configs, {MCP_TOOLS_LIST.length} tools &amp; self-hosting</span>
          <ChevronDown
            className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="border-t border-[var(--border)] p-4 space-y-5 bg-[var(--bg-sidebar)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-main)] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Remote URL (Cursor / VS Code / Antigravity)
                </span>
                <InlineCopyButton
                  text={MCP_CLOUD_JSON}
                  label="Copy JSON"
                  variant="ghost"
                />
              </div>
              <pre className="p-3 text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto">
                <code>{MCP_CLOUD_JSON}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-main)] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  NPX Stdio Config (Any Editor)
                </span>
                <InlineCopyButton
                  text={MCP_NPX_JSON}
                  label="Copy NPX JSON"
                  source="npx"
                  variant="ghost"
                />
              </div>
              <pre className="p-3 text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto">
                <code>{MCP_NPX_JSON}</code>
              </pre>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-main)] overflow-hidden">
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)]">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Claude Desktop (Remote Proxy)
              </span>
              <InlineCopyButton
                text={MCP_CLAUDE_CLOUD_JSON}
                label="Copy Claude JSON"
                variant="ghost"
              />
            </div>
            <pre className="p-3 text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto">
              <code>{MCP_CLAUDE_CLOUD_JSON}</code>
            </pre>
          </div>

          <div className="space-y-2">
            <h3 className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Available Tools ({MCP_TOOLS_LIST.length})
            </h3>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--bg-main)]">
              {MCP_TOOLS_LIST.map((tool) => (
                <div
                  key={tool.name}
                  className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 px-3.5 py-2.5 text-xs"
                >
                  <code className="font-mono text-[11px] text-[var(--text-primary)] shrink-0 sm:w-56">
                    {tool.name}
                  </code>
                  <span className="text-[11px] text-[var(--text-muted)]">{tool.description}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)] pt-1 border-t border-[var(--border)]/70">
            <span>Self-hosted Python: python3 -m server.cli --transport stdio</span>
            <a
              href="https://github.com/Sourodip-1/kiloUI/blob/main/docs/mcp/INTEGRATION_GUIDE.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              Integration guide →
            </a>
          </div>
        </div>
      </details>
    </div>
  );
}
