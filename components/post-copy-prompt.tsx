"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  FileText,
  Star,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COMPONENT_COPIED_EVENT,
  GITHUB_REPO_URL,
  MCP_AI_PROMPT,
  MCP_NPX_COMMAND,
  copyTextWithFallback,
  formatLiveAnnouncement,
  hasGithubStarred,
  hasMcpCopied,
  markGithubStarred,
  markMcpCopied,
  subscribeOnboarding,
  type ComponentCopiedDetail,
  type McpCopySource,
} from "@/lib/mcp-onboarding";

const emptySubscribe = () => () => {};

export function PostCopyPrompt() {
  const prefersReducedMotion = useReducedMotion();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const starred = React.useSyncExternalStore(subscribeOnboarding, hasGithubStarred, () => true);
  const mcpConnected = React.useSyncExternalStore(subscribeOnboarding, hasMcpCopied, () => true);

  const [open, setOpen] = React.useState(false);
  const [copiedLabel, setCopiedLabel] = React.useState<string | null>(null);
  const [sessionStarred, setSessionStarred] = React.useState(false);
  const [sessionMcpSource, setSessionMcpSource] = React.useState<McpCopySource | null>(null);
  const [statusMsg, setStatusMsg] = React.useState("");
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const showStar = !starred || sessionStarred;
  const showMcp = !mcpConnected || sessionMcpSource !== null;
  const shouldDisplay = mounted && open && (showStar || showMcp);

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!mounted) return;

    const handleComponentCopied = (event: Event) => {
      const detail = (event as CustomEvent<ComponentCopiedDetail>).detail;
      if (hasGithubStarred() && hasMcpCopied()) {
        return;
      }
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setSessionStarred(false);
      setSessionMcpSource(null);
      setStatusMsg("");
      setCopiedLabel(detail?.label || null);
      setOpen(true);
    };

    window.addEventListener(COMPONENT_COPIED_EVENT, handleComponentCopied);
    return () => window.removeEventListener(COMPONENT_COPIED_EVENT, handleComponentCopied);
  }, [mounted]);

  const scheduleCloseIfDone = React.useCallback((nextStarDone: boolean, nextMcpDone: boolean) => {
    if (nextStarDone && nextMcpDone) {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setOpen(false);
        setSessionStarred(false);
        setSessionMcpSource(null);
        setStatusMsg("");
      }, 1400);
    }
  }, []);

  const handleClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(false);
    setSessionStarred(false);
    setSessionMcpSource(null);
    setStatusMsg("");
  };

  const handleStarClick = () => {
    markGithubStarred();
    setSessionStarred(true);
    setStatusMsg(formatLiveAnnouncement("Thanks for starring Kilo UI on GitHub."));
    scheduleCloseIfDone(true, hasMcpCopied());
  };

  const handleCopyMcp = async (source: McpCopySource) => {
    const text = source === "npx" ? MCP_NPX_COMMAND : MCP_AI_PROMPT;
    const ok = await copyTextWithFallback(text);
    if (!ok) {
      setStatusMsg(formatLiveAnnouncement("Copy failed"));
      return;
    }
    markMcpCopied(source);
    setSessionMcpSource(source);
    setStatusMsg(
      formatLiveAnnouncement(
        source === "npx" ? "Copied NPX command" : "Copied prompt"
      )
    );
    scheduleCloseIfDone(hasGithubStarred(), true);
  };

  return (
    <AnimatePresence>
      {shouldDisplay && (
        <motion.aside
          key="kilo-post-copy-prompt"
          aria-label="Star Kilo UI on GitHub and connect MCP"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{ pointerEvents: "auto" }}
          className="w-[308px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border)] bg-[var(--bg-sidebar)] p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.04)] select-none"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--border)]">
            <div className="min-w-0">
              <h3 className="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--text-primary)] truncate">
                {copiedLabel ? `Copied ${copiedLabel}` : "Component copied"}
              </h3>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                {showStar && showMcp
                  ? "Star on GitHub · Connect MCP"
                  : showStar
                    ? "Star on GitHub"
                    : "Connect MCP"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="pt-2.5 space-y-2.5">
            {/* GitHub Star */}
            {showStar && (
              <div className="flex items-center gap-2">
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleStarClick}
                  className={cn(
                    "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-[11px] font-mono font-medium transition-colors cursor-pointer active:scale-[0.98]",
                    sessionStarred
                      ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-secondary)]"
                  )}
                >
                  {sessionStarred ? (
                    <Check className="h-3 w-3 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />
                  ) : (
                    <Star className="h-3 w-3 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                  )}
                  <span>{sessionStarred ? "Starred" : "Star on GitHub"}</span>
                </a>
                {!sessionStarred && (
                  <button
                    type="button"
                    onClick={handleStarClick}
                    className="shrink-0 rounded-md px-2 py-1.5 text-[10px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                  >
                    Already starred
                  </button>
                )}
              </div>
            )}

            {/* MCP Connect */}
            {showMcp && (
              <div className={cn("space-y-1.5", showStar && "pt-2 border-t border-[var(--border)]")}>
                <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>MCP Connect</span>
                  <Link
                    href="/mcp"
                    prefetch={false}
                    onClick={handleClose}
                    className="inline-flex items-center gap-0.5 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Open /mcp</span>
                    <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyMcp("npx")}
                    className={cn(
                      "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-mono font-medium transition-colors cursor-pointer active:scale-[0.98]",
                      sessionMcpSource === "npx"
                        ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-secondary)]"
                    )}
                  >
                    {sessionMcpSource === "npx" ? (
                      <Check className="h-3 w-3 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />
                    ) : (
                      <Terminal className="h-3 w-3 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                    )}
                    <span>{sessionMcpSource === "npx" ? "Copied" : "Copy NPX"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyMcp("prompt")}
                    className={cn(
                      "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-mono font-medium transition-opacity cursor-pointer active:scale-[0.98]",
                      sessionMcpSource === "prompt"
                        ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                        : "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90"
                    )}
                  >
                    {sessionMcpSource === "prompt" ? (
                      <Check className="h-3 w-3 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />
                    ) : (
                      <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{sessionMcpSource === "prompt" ? "Copied" : "Copy Prompt"}</span>
                  </button>
                </div>
              </div>
            )}

            <p
              role="status"
              className={cn(
                "text-[10px] font-mono text-[var(--text-muted)] transition-opacity duration-150",
                statusMsg ? "opacity-100" : "opacity-0 h-0 overflow-hidden"
              )}
            >
              {statusMsg}
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
