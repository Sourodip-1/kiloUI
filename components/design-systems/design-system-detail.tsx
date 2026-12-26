"use client";

import * as React from "react";
import Link from "next/link";
import { motion, LayoutGroup, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppShell } from "@/components/app-shell";
import { DesignSystemSandbox } from "@/components/design-systems/design-system-sandbox";
import {
  getCategoryMeta,
  type DesignSystemPreset,
  type PromptAgentTarget,
  type PromptFrameworkTarget,
  type PromptOptions,
  type PromptStylingTarget,
} from "@/lib/design-systems";
import {
  generateCliMcpSnippet,
  generateCssTheme,
  generateW3cTokensJson,
} from "@/lib/design-systems/css-generator";
import { buildAgentInitPrompt } from "@/lib/design-systems/prompt-builder";

type ExportTab = "prompt" | "css" | "json" | "cli";

export interface DesignSystemDetailProps {
  system: DesignSystemPreset;
}

export function DesignSystemDetail({ system }: DesignSystemDetailProps) {
  const { showToast, theme } = useAppShell();
  const prefersReducedMotion = useReducedMotion();
  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.72 };
  const [previewMode, setPreviewMode] = React.useState<"light" | "dark">(
    theme === "light" ? "light" : "dark"
  );
  const [activeTab, setActiveTab] = React.useState<ExportTab>("prompt");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [promptOptions, setPromptOptions] = React.useState<PromptOptions>({
    agent: "universal",
    framework: "nextjs-app",
    styling: "tailwind-v4",
  });

  const categoryMeta = getCategoryMeta(system.category);

  const generatedPrompt = React.useMemo(
    () => buildAgentInitPrompt(system, promptOptions),
    [system, promptOptions]
  );

  const generatedCss = React.useMemo(
    () => generateCssTheme(system, promptOptions.styling),
    [system, promptOptions.styling]
  );

  const generatedJson = React.useMemo(
    () => generateW3cTokensJson(system),
    [system]
  );

  const generatedCli = React.useMemo(
    () => generateCliMcpSnippet(system),
    [system]
  );

  const activeContent =
    activeTab === "prompt"
      ? generatedPrompt
      : activeTab === "css"
        ? generatedCss
        : activeTab === "json"
          ? generatedJson
          : generatedCli;

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`Copied ${label}`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      showToast("Failed to copy to clipboard");
    }
  };

  const handleDownloadPrompt = () => {
    const blob = new Blob([generatedPrompt], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${system.id}-agent-init-prompt.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${system.id}-agent-init-prompt.md`);
  };

  const activeTokens = system.tokens[previewMode];
  const tokenEntries: { label: string; value: string }[] = [
    { label: "background", value: activeTokens.background },
    { label: "surface", value: activeTokens.surface },
    { label: "surfaceSubtle", value: activeTokens.surfaceSubtle },
    { label: "foreground", value: activeTokens.foreground },
    { label: "muted", value: activeTokens.mutedForeground },
    { label: "border", value: activeTokens.border },
    { label: "primary", value: activeTokens.primary },
    { label: "accent", value: activeTokens.accent },
    { label: "destructive", value: activeTokens.destructive },
  ];

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb Return */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/design-systems"
          prefetch={false}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Design Systems</span>
        </Link>

        {system.docsUrl && (
          <a
            href={system.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 px-3.5 py-1.5 rounded-full transition-colors"
          >
            <span>Official Docs</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Editorial Header with Subtle Company Watermark */}
      <div className="relative overflow-hidden flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--border)]/70 pb-6">
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-3 right-0 font-sans font-black tracking-[-0.05em] leading-none text-[4.5rem] sm:text-[6.5rem] text-[var(--text-primary)] opacity-[0.04]"
        >
          {system.company}
        </span>
        <div className="relative z-10 space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="font-sans font-semibold text-xs text-[var(--text-primary)]">
              {system.company}
            </span>
            <span className="text-[var(--border)]">/</span>
            <span className="text-[var(--text-secondary)]">
              {categoryMeta?.label ?? system.category}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border)]/70 bg-[var(--surface-secondary)]/70 px-2 py-0.5 font-sans text-[10px] font-medium capitalize text-[var(--text-secondary)]">
              {system.tokenStatus}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            {system.name}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {system.summary}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {system.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/80 font-mono text-[10px] text-[var(--text-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy("header-prompt", generatedPrompt, "Agent Init Prompt")}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[var(--text-primary)] text-[var(--bg-main)] text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
          >
            {copiedKey === "header-prompt" ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedKey === "header-prompt" ? "Prompt Copied" : "Copy Agent Prompt"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPrompt}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Isolated Live Preview Sandbox */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Scoped Live Preview Sandbox
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Isolated via <code className="text-[var(--text-secondary)]">data-design-system=&quot;{system.id}&quot;</code>
          </span>
        </div>
        <DesignSystemSandbox
          system={system}
          mode={previewMode}
          onModeChange={setPreviewMode}
        />
      </section>

      {/* Token Swatch Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Semantic Color Tokens ({previewMode})
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Click any swatch to copy hex
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {tokenEntries.map((tok) => (
            <button
              key={tok.label}
              type="button"
              onClick={() => handleCopy(tok.label, tok.value, tok.label)}
              className="group text-left border border-[var(--border)]/75 bg-[var(--surface-elevated)]/70 rounded-2xl overflow-hidden hover:border-[var(--border-hover)] transition-colors cursor-pointer"
            >
              <div
                className="h-10 w-full border-b border-[var(--border-subtle)]"
                style={{ backgroundColor: tok.value }}
              />
              <div className="p-2 space-y-0.5">
                <div className="font-mono text-[10px] font-semibold text-[var(--text-primary)] truncate">
                  {tok.label}
                </div>
                <div className="font-mono text-[9px] text-[var(--text-muted)] truncate">
                  {copiedKey === tok.label ? "Copied!" : tok.value}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Do / Don't Guardrails */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-[var(--border)]/75 bg-[var(--surface-elevated)]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-green)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Do</span>
          </div>
          <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
            {system.designRules.do.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-green)] shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[var(--border)]/75 bg-[var(--surface-elevated)]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-red)]">
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>Don&apos;t</span>
          </div>
          <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
            {system.designRules.dont.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-red)] shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4 Export / Copy Tabs */}
      <LayoutGroup id="ds-detail-tabs">
        <section className="space-y-4 border-t border-[var(--border)]/70 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Export formats"
              className="inline-flex flex-wrap items-center gap-0.5 border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 p-1 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              {(
                [
                  { id: "prompt", label: "Agent Init Prompt" },
                  { id: "css", label: "CSS / Tailwind Theme" },
                  { id: "json", label: "W3C JSON Tokens" },
                  { id: "cli", label: "CLI / MCP Snippet" },
                ] as { id: ExportTab; label: string }[]
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="ds-detail-export-tab"
                        transition={spring}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `tab-${activeTab}`,
                    activeContent,
                    activeTab === "prompt"
                      ? "Agent Init Prompt"
                      : activeTab === "css"
                        ? "CSS Theme"
                        : activeTab === "json"
                          ? "W3C JSON Tokens"
                          : "CLI / MCP Snippet"
                  )
                }
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
              >
                {copiedKey === `tab-${activeTab}` ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-green)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === `tab-${activeTab}` ? "Copied" : "Copy"}</span>
              </button>

              {activeTab === "prompt" && (
                <button
                  type="button"
                  onClick={handleDownloadPrompt}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>.md</span>
                </button>
              )}
            </div>
          </div>

          {/* Prompt Generator Option Toggles */}
          {(activeTab === "prompt" || activeTab === "css") && (
            <div className="flex flex-wrap items-center gap-4 border border-[var(--border)]/70 bg-[var(--surface-elevated)]/65 rounded-2xl px-4 py-3 text-xs">
              {activeTab === "prompt" && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
                      Agent
                    </span>
                    <div className="inline-flex flex-wrap items-center gap-0.5 rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/80 p-0.5">
                      {(
                        [
                          { id: "universal", label: "Universal" },
                          { id: "gemini-cli", label: "Gemini CLI" },
                          { id: "claude-code", label: "Claude Code" },
                          { id: "cursor", label: "Cursor" },
                        ] as { id: PromptAgentTarget; label: string }[]
                      ).map((opt) => {
                        const active = promptOptions.agent === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPromptOptions((p) => ({ ...p, agent: opt.id }))
                            }
                            className={cn(
                              "relative px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors",
                              active
                                ? "text-[var(--text-primary)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="ds-agent-pill"
                                transition={spring}
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                              />
                            )}
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
                      Framework
                    </span>
                    <div className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/80 p-0.5">
                      {(
                        [
                          { id: "nextjs-app", label: "Next.js App" },
                          { id: "vite-react", label: "Vite + React" },
                        ] as { id: PromptFrameworkTarget; label: string }[]
                      ).map((opt) => {
                        const active = promptOptions.framework === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPromptOptions((p) => ({ ...p, framework: opt.id }))
                            }
                            className={cn(
                              "relative px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors",
                              active
                                ? "text-[var(--text-primary)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="ds-framework-pill"
                                transition={spring}
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                              />
                            )}
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
                  Styling
                </span>
                <div className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border)]/70 bg-[var(--surface-elevated)]/80 p-0.5">
                  {(
                    [
                      { id: "tailwind-v4", label: "Tailwind v4" },
                      { id: "tailwind-v3", label: "Tailwind v3" },
                    ] as { id: PromptStylingTarget; label: string }[]
                  ).map((opt) => {
                    const active = promptOptions.styling === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setPromptOptions((p) => ({ ...p, styling: opt.id }))
                        }
                        className={cn(
                          "relative px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors",
                          active
                            ? "text-[var(--text-primary)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="ds-styling-pill"
                            transition={spring}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Code Output Pane */}
          <div className="border border-[var(--border)]/75 bg-[#0c0d0f] rounded-2xl overflow-hidden">
            <motion.pre
              key={activeTab}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 sm:p-5 overflow-x-auto max-h-[520px] text-[12px] font-mono leading-relaxed text-[#e4e4e7] custom-scrollbar"
            >
              <code>{activeContent}</code>
            </motion.pre>
          </div>
        </section>
      </LayoutGroup>
    </div>
  );
}

export default DesignSystemDetail;
