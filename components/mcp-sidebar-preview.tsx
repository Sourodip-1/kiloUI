"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  FileText,
  Pause,
  Play,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VectorApiIcon } from "@/components/vector-icons";
import {
  MCP_AI_PROMPT,
  MCP_NPX_COMMAND,
  copyTextWithFallback,
  dismissMcpPreviewForToday,
  formatLiveAnnouncement,
  getIsDesktopSnapshot,
  markMcpCopied,
  shouldShowMcpSidebarPreview,
  subscribeDesktopMedia,
  subscribeOnboarding,
  type McpCopySource,
} from "@/lib/mcp-onboarding";

const PREVIEW_AGENTS = [
  { id: "cursor", label: "Cursor", src: "/images/agents/cursor.png" },
  { id: "claude", label: "Claude", src: "/images/agents/claude.svg" },
  { id: "vscode", label: "VS Code", src: "/images/agents/vscode.svg" },
  { id: "devin", label: "Devin", src: "/images/agents/devin.png" },
  { id: "antigravity", label: "Antigravity", src: "/images/agents/antigravity.png" },
] as const;

const emptySubscribe = () => () => {};

function KiloMiniMark({ className }: { className?: string }) {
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

export interface McpSidebarPreviewProps {
  asideRef: React.RefObject<HTMLElement | null>;
  anchorKey: string;
  suppressed?: boolean;
  hiddenOnRoute?: boolean;
}

export function McpSidebarPreview({
  asideRef,
  anchorKey,
  suppressed = false,
  hiddenOnRoute = false,
}: McpSidebarPreviewProps) {
  const prefersReducedMotion = useReducedMotion();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDesktop = React.useSyncExternalStore(
    subscribeDesktopMedia,
    getIsDesktopSnapshot,
    () => false
  );
  const storeEligible = React.useSyncExternalStore(
    subscribeOnboarding,
    shouldShowMcpSidebarPreview,
    () => false
  );

  const [paused, setPaused] = React.useState(false);
  const [copiedSource, setCopiedSource] = React.useState<McpCopySource | null>(null);
  const [copyFailed, setCopyFailed] = React.useState(false);
  const [liveMsg, setLiveMsg] = React.useState("");
  const [agentIdx, setAgentIdx] = React.useState(0);
  const [tick, setTick] = React.useState(0);
  const [anchorRect, setAnchorRect] = React.useState<{
    centerY: number;
    right: number;
    viewportH: number;
  } | null>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = React.useState(244);
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const eligible = storeEligible || copiedSource !== null;
  const isAnimating = !paused && !prefersReducedMotion && !copiedSource;
  const shouldRender = mounted && isDesktop && eligible && !hiddenOnRoute;
  const visible = shouldRender && !suppressed && anchorRect !== null;

  React.useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!shouldRender) return;

    let rafId = 0;
    let settleRaf = 0;
    let settleEnd = 0;

    const measure = () => {
      const aside = asideRef.current;
      const el = aside?.querySelector<HTMLElement>('[data-mcp-anchor="true"]');
      if (!aside || !el) {
        setAnchorRect(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setAnchorRect(null);
        return;
      }
      const rightEdge = Math.max(rect.right, aside.getBoundingClientRect().right);
      setAnchorRect({
        centerY: rect.top + rect.height / 2,
        right: rightEdge,
        viewportH: window.innerHeight,
      });
    };

    const scheduleMeasure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    const trackTransition = () => {
      settleEnd = performance.now() + 360;
      const tickFrame = () => {
        measure();
        if (performance.now() < settleEnd) {
          settleRaf = requestAnimationFrame(tickFrame);
        }
      };
      cancelAnimationFrame(settleRaf);
      settleRaf = requestAnimationFrame(tickFrame);
    };

    measure();
    trackTransition();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    if (asideRef.current) {
      ro?.observe(asideRef.current);
      const anchor = asideRef.current.querySelector('[data-mcp-anchor="true"]');
      if (anchor) ro?.observe(anchor);
    }

    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, true);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(settleRaf);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
    };
  }, [shouldRender, asideRef, anchorKey]);

  React.useLayoutEffect(() => {
    if (cardRef.current) {
      const h = cardRef.current.offsetHeight;
      if (h > 0) setCardHeight(h);
    }
  }, [visible, copiedSource]);

  React.useEffect(() => {
    if (!visible || !isAnimating) return;

    const cycleLen = MCP_NPX_COMMAND.length + 28;
    const typeTimer = setInterval(() => {
      setTick((prev) => (prev + 1) % cycleLen);
    }, 55);

    const agentTimer = setInterval(() => {
      setAgentIdx((prev) => (prev + 1) % PREVIEW_AGENTS.length);
    }, 2400);

    return () => {
      clearInterval(typeTimer);
      clearInterval(agentTimer);
    };
  }, [visible, isAnimating]);

  const handleCopy = async (source: McpCopySource) => {
    const text = source === "npx" ? MCP_NPX_COMMAND : MCP_AI_PROMPT;
    const ok = await copyTextWithFallback(text);
    if (!ok) {
      setCopyFailed(true);
      setLiveMsg(formatLiveAnnouncement("Copy failed"));
      setTimeout(() => {
        setCopyFailed(false);
        setLiveMsg("");
      }, 2000);
      return;
    }

    setCopyFailed(false);
    setCopiedSource(source);
    setLiveMsg(
      formatLiveAnnouncement(
        source === "npx" ? "Copied NPX command" : "Copied prompt"
      )
    );
    markMcpCopied(source);

    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      setCopiedSource(null);
      setLiveMsg("");
    }, 1400);
  };

  const handleDismissToday = () => {
    dismissMcpPreviewForToday();
  };

  if (!mounted || !isDesktop || !eligible || hiddenOnRoute) return null;

  const activeAgent = PREVIEW_AGENTS[agentIdx];
  const shownLen = isAnimating ? Math.min(tick, MCP_NPX_COMMAND.length) : MCP_NPX_COMMAND.length;
  const clampedTop = anchorRect
    ? Math.max(16, Math.min(anchorRect.viewportH - cardHeight - 16, anchorRect.centerY - cardHeight / 2))
    : 16;
  const arrowTop = anchorRect
    ? Math.max(20, Math.min(cardHeight - 20, anchorRect.centerY - clampedTop))
    : cardHeight / 2;
  const leftPos = anchorRect ? anchorRect.right + 12 : 268;
  const commandReady = shownLen >= MCP_NPX_COMMAND.length;

  return createPortal(
    <AnimatePresence>
      {visible && anchorRect && (
        <motion.aside
          ref={cardRef}
          key="kilo-mcp-sidebar-preview"
          aria-label="Add Kilo UI MCP to your coding tool"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -6, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{ top: clampedTop, left: leftPos }}
          className="fixed z-40 w-[264px] rounded-2xl border border-[var(--border)] bg-[var(--bg-sidebar)] p-2.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.04)] select-none"
        >
          {/* Seamless left pointer arrow */}
          <span
            aria-hidden="true"
            style={{ top: arrowTop }}
            className="pointer-events-none absolute -left-[5px] -translate-y-1/2 h-2.5 w-2.5 rotate-45 border-l border-b border-[var(--border)] bg-[var(--bg-sidebar)]"
          />

          {/* Header row — matches sidebar typography */}
          <div className="flex items-center justify-between gap-2 px-1 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <VectorApiIcon className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" />
              <h3 className="text-[12.5px] font-medium tracking-[-0.01em] text-[var(--text-primary)] truncate">
                MCP Connect
              </h3>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play preview" : "Pause preview"}
                  title={paused ? "Play preview" : "Pause preview"}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                >
                  {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                </button>
              )}
              <button
                type="button"
                onClick={handleDismissToday}
                aria-label="Hide for today"
                title="Hide for today"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Framed monochrome viewport — matches ComponentShowcaseCard */}
          <div className="relative overflow-hidden rounded-xl border border-black/10 dark:border-white/[0.07] bg-[var(--canvas-bg)] p-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.22)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,rgba(0,0,0,0.35)_100%)]"
            />

            <div className="relative z-10 space-y-2.5">
              {/* Minimal monochrome bridge */}
              <div className="flex items-center justify-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)]">
                  <KiloMiniMark className="h-3.5 w-3.5" />
                </span>

                <div
                  aria-hidden="true"
                  className="relative h-px w-12 overflow-hidden bg-[var(--border-hover)]"
                >
                  <span
                    data-running={isAnimating ? "true" : "false"}
                    className="kilo-mcp-signal absolute inset-y-0 left-0 w-4 bg-[var(--text-primary)]"
                  />
                </div>

                <div className="relative h-7 w-7 shrink-0">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeAgent.id}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      title={activeAgent.label}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-main)]"
                    >
                      <img
                        src={activeAgent.src}
                        alt={activeAgent.label}
                        className={cn(
                          "h-3.5 w-3.5 object-contain",
                          activeAgent.id === "devin" && "rounded-full"
                        )}
                      />
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Command strip */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-main)] px-2.5 py-2 font-mono text-[10.5px]">
                <div className="flex items-center gap-1.5 text-[var(--text-primary)] whitespace-nowrap overflow-hidden">
                  <span className="text-[var(--text-muted)] shrink-0">$</span>
                  <span className="truncate">
                    {MCP_NPX_COMMAND.slice(0, shownLen)}
                    <span
                      aria-hidden="true"
                      data-running={isAnimating && !commandReady ? "true" : "false"}
                      className="kilo-mcp-caret ml-[1px] inline-block h-[11px] w-[1.5px] align-middle bg-[var(--text-primary)]/75"
                    />
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-[var(--text-muted)] tabular-nums">
                  <span>{activeAgent.label}</span>
                  <span>{commandReady || copiedSource ? "6 tools" : "stdio"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions — monochrome Kilo UI hierarchy */}
          <div className="pt-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleCopy("npx")}
                className={cn(
                  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-mono font-medium transition-colors cursor-pointer active:scale-[0.98]",
                  copiedSource === "npx"
                    ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-secondary)]"
                )}
              >
                {copiedSource === "npx" ? (
                  <Check className="h-3 w-3 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />
                ) : (
                  <Terminal className="h-3 w-3 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                )}
                <span>{copiedSource === "npx" ? "Copied" : "Copy NPX"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy("prompt")}
                className={cn(
                  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-mono font-medium transition-opacity cursor-pointer active:scale-[0.98]",
                  copiedSource === "prompt"
                    ? "border-[var(--border-hover)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                    : "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90"
                )}
              >
                {copiedSource === "prompt" ? (
                  <Check className="h-3 w-3 shrink-0 text-[var(--accent-green)]" aria-hidden="true" />
                ) : (
                  <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{copiedSource === "prompt" ? "Copied" : "Copy Prompt"}</span>
              </button>
            </div>

            <div className="flex items-center justify-between px-0.5 text-[10px] font-mono text-[var(--text-muted)]">
              <span
                role="status"
                className={cn(
                  "transition-opacity duration-150",
                  liveMsg
                    ? copyFailed
                      ? "opacity-100 text-[var(--accent-red)]"
                      : "opacity-100 text-[var(--text-secondary)]"
                    : "opacity-0"
                )}
              >
                {liveMsg}
              </span>

              <Link
                href="/mcp"
                prefetch={false}
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors shrink-0 ml-auto"
              >
                <span>Open /mcp</span>
                <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>,
    document.body
  );
}
