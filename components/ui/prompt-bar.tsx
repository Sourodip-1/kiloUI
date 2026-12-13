"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  FileText,
  Mic,
  Paperclip,
  Slash,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface PromptModel {
  id: string;
  label: string;
  tag?: string;
}

export interface PromptSource {
  id: string;
  label: string;
  kind?: string;
}

export interface PromptCommand {
  id: string;
  command: string;
  description: string;
}

export type PromptBarVariant = "default" | "floating" | "minimal";

export interface PromptBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Input placeholder text. */
  placeholder?: string;
  /** Available models in the model picker popover. */
  models?: PromptModel[];
  /** Available context sources triggered by `@`. */
  sources?: PromptSource[];
  /** Available slash commands triggered by `/`. */
  commands?: PromptCommand[];
  /** Controlled busy/streaming state override. */
  busy?: boolean;
  /** Ink accent color for the send button charge fill. */
  accentColor?: string;
  /** Visual presentation style. */
  variant?: PromptBarVariant;
  /** Show attachment paperclip action. */
  showAttachments?: boolean;
  /** Show microphone dictation toggle. */
  showDictation?: boolean;
  /** Show model selector button. */
  showModelPicker?: boolean;
  /** Callback fired on prompt submission. */
  onSubmit?: (payload: {
    prompt: string;
    model: string;
    sources: string[];
    attachments: string[];
  }) => void;
  /** Callback fired when stop button is clicked while busy. */
  onStop?: () => void;
}

const DEFAULT_MODELS: PromptModel[] = [
  { id: "gemini-4-pro", label: "Gemini 4 Pro", tag: "Reasoning" },
  { id: "claude-4-sonnet", label: "Claude 4 Sonnet", tag: "Code" },
  { id: "gpt-5", label: "GPT-5", tag: "General" },
  { id: "kilo-fast", label: "Kilo Fast", tag: "Fast" },
];

const DEFAULT_SOURCES: PromptSource[] = [
  { id: "codebase", label: "Codebase", kind: "Repo" },
  { id: "docs", label: "Documentation", kind: "Index" },
  { id: "web", label: "Web Search", kind: "Live" },
  { id: "tokens", label: "Design Tokens", kind: "Theme" },
];

const DEFAULT_COMMANDS: PromptCommand[] = [
  { id: "explain", command: "/explain", description: "Break down the selected architecture" },
  { id: "refactor", command: "/refactor", description: "Simplify logic and extract helpers" },
  { id: "summarize", command: "/summarize", description: "Condense into key takeaways" },
  { id: "generate-ui", command: "/generate-ui", description: "Scaffold a responsive component" },
];

const SAMPLE_ATTACHMENTS = ["architecture.md", "preview.png", "tokens.json"];

export function PromptBar({
  placeholder = "Ask anything, type @ for sources or / for commands...",
  models = DEFAULT_MODELS,
  sources = DEFAULT_SOURCES,
  commands = DEFAULT_COMMANDS,
  busy: controlledBusy,
  accentColor = "#f4f4f5",
  variant = "default",
  showAttachments = true,
  showDictation = true,
  showModelPicker = true,
  onSubmit,
  onStop,
  className,
  ...props
}: PromptBarProps) {
  const [prompt, setPrompt] = React.useState("");
  const [selectedModel, setSelectedModel] = React.useState(models[0]?.id ?? "gemini-4-pro");
  const [selectedSources, setSelectedSources] = React.useState<string[]>([]);
  const [attachments, setAttachments] = React.useState<string[]>([]);
  const [openMenu, setOpenMenu] = React.useState<"sources" | "commands" | "models" | null>(null);
  const [isDictating, setIsDictating] = React.useState(false);
  const [internalBusy, setInternalBusy] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const busyTimerRef = React.useRef<number | null>(null);

  const isBusy = controlledBusy !== undefined ? controlledBusy : internalBusy;
  const activeModel = models.find((m) => m.id === selectedModel) ?? models[0];
  const canSend = prompt.trim().length > 0 || attachments.length > 0;

  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(168, Math.max(44, el.scrollHeight))}px`;
  }, [prompt]);

  React.useEffect(() => {
    return () => {
      if (busyTimerRef.current) window.clearTimeout(busyTimerRef.current);
    };
  }, []);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setPrompt(val);
    if (val.endsWith("@")) {
      setOpenMenu("sources");
    } else if (val === "/") {
      setOpenMenu("commands");
    } else if (openMenu === "sources" && !val.includes("@")) {
      setOpenMenu(null);
    } else if (openMenu === "commands" && !val.startsWith("/")) {
      setOpenMenu(null);
    }
  };

  const toggleSource = (id: string) => {
    setSelectedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
    if (prompt.endsWith("@")) {
      setPrompt((p) => p.slice(0, -1));
    }
    setOpenMenu(null);
    textareaRef.current?.focus();
  };

  const pickCommand = (cmd: string) => {
    setPrompt(`${cmd} `);
    setOpenMenu(null);
    textareaRef.current?.focus();
  };

  const addAttachment = () => {
    const next = SAMPLE_ATTACHMENTS.find((f) => !attachments.includes(f));
    if (next) setAttachments((prev) => [...prev, next]);
  };

  const triggerSubmit = () => {
    if (isBusy) {
      if (busyTimerRef.current) window.clearTimeout(busyTimerRef.current);
      if (controlledBusy === undefined) setInternalBusy(false);
      onStop?.();
      return;
    }
    if (!canSend) return;

    onSubmit?.({
      prompt: prompt.trim(),
      model: selectedModel,
      sources: selectedSources,
      attachments,
    });

    setPrompt("");
    setOpenMenu(null);
    if (controlledBusy === undefined) {
      setInternalBusy(true);
      busyTimerRef.current = window.setTimeout(() => {
        setInternalBusy(false);
      }, 2800);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSubmit();
    } else if (e.key === "Escape") {
      setOpenMenu(null);
    }
  };

  return (
    <div className={cn("relative w-full max-w-2xl mx-auto", className)} {...props}>
      {/* Floating Popover Menus */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-full left-0 mb-2.5 z-30 w-72 rounded-xl border border-white/[0.1] bg-[#141416]/95 backdrop-blur-xl p-1.5 shadow-2xl"
          >
            <div className="px-2.5 py-1.5 text-[10.5px] font-mono uppercase tracking-wider text-neutral-400">
              {openMenu === "sources"
                ? "Context Sources"
                : openMenu === "commands"
                  ? "Slash Commands"
                  : "Select Model"}
            </div>

            {openMenu === "sources" &&
              sources.map((src) => {
                const active = selectedSources.includes(src.id);
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => toggleSource(src.id)}
                    className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] text-neutral-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <AtSign className="h-3.5 w-3.5 text-neutral-400" />
                      <span>{src.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                      {src.kind}
                      {active && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                    </span>
                  </button>
                );
              })}

            {openMenu === "commands" &&
              commands.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCommand(c.command)}
                  className="w-full rounded-lg px-2.5 py-2 text-left hover:bg-white/[0.07] transition-colors cursor-pointer"
                >
                  <div className="font-mono text-[12.5px] font-medium text-white">
                    {c.command}
                  </div>
                  <div className="text-[11.5px] text-neutral-400 truncate">
                    {c.description}
                  </div>
                </button>
              ))}

            {openMenu === "models" &&
              models.map((m) => {
                const active = m.id === selectedModel;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedModel(m.id);
                      setOpenMenu(null);
                    }}
                    className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] text-neutral-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-neutral-400" />
                      <span>{m.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {m.tag && (
                        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-neutral-400">
                          {m.tag}
                        </span>
                      )}
                      {active && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                    </span>
                  </button>
                );
              })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Composer Surface */}
      <div
        className={cn(
          "relative rounded-2xl transition-all",
          variant === "default" &&
            "bg-[#111113] border border-white/[0.1] shadow-xl focus-within:border-white/25",
          variant === "floating" &&
            "bg-[#131316]/90 backdrop-blur-xl border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.55)] focus-within:border-white/30",
          variant === "minimal" &&
            "bg-transparent border border-white/[0.12] focus-within:border-white/30"
        )}
      >
        {/* Active Context Chips */}
        {(selectedSources.length > 0 || attachments.length > 0 || isDictating) && (
          <div className="flex flex-wrap items-center gap-1.5 px-3.5 pt-3">
            {selectedSources.map((id) => {
              const src = sources.find((s) => s.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-md bg-white/[0.07] border border-white/[0.08] px-2 py-0.5 text-[11.5px] text-neutral-200"
                >
                  <AtSign className="h-3 w-3 text-neutral-400" />
                  {src?.label ?? id}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSources((prev) => prev.filter((item) => item !== id))
                    }
                    className="ml-0.5 text-neutral-400 hover:text-white cursor-pointer"
                    aria-label={`Remove ${src?.label ?? id}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
            {attachments.map((file) => (
              <span
                key={file}
                className="inline-flex items-center gap-1 rounded-md bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 text-[11.5px] text-neutral-300"
              >
                <FileText className="h-3 w-3 text-neutral-400" />
                {file}
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((f) => f !== file))
                  }
                  className="ml-0.5 text-neutral-400 hover:text-white cursor-pointer"
                  aria-label={`Remove ${file}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {isDictating && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[11.5px] text-rose-300">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
                Listening...
              </span>
            )}
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={prompt}
          onChange={handlePromptChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Prompt input"
          className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[14px] leading-relaxed text-neutral-100 placeholder:text-neutral-500 outline-none"
        />

        {/* Bottom Action Bar */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "sources" ? null : "sources"))}
              className={cn(
                "h-8 px-2 rounded-lg text-[12px] font-medium flex items-center gap-1 transition-colors cursor-pointer",
                openMenu === "sources"
                  ? "bg-white/10 text-white"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]"
              )}
              title="Add @ source"
            >
              <AtSign className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sources</span>
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "commands" ? null : "commands"))}
              className={cn(
                "h-8 px-2 rounded-lg text-[12px] font-medium flex items-center gap-1 transition-colors cursor-pointer",
                openMenu === "commands"
                  ? "bg-white/10 text-white"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]"
              )}
              title="Insert / command"
            >
              <Slash className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Commands</span>
            </button>

            {showAttachments && (
              <button
                type="button"
                onClick={addAttachment}
                className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05] transition-colors cursor-pointer"
                aria-label="Attach file"
                title="Attach sample file"
              >
                <Paperclip className="h-3.5 w-3.5" />
              </button>
            )}

            {showDictation && (
              <button
                type="button"
                onClick={() => setIsDictating((d) => !d)}
                className={cn(
                  "h-8 w-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                  isDictating
                    ? "bg-rose-500/20 text-rose-300"
                    : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.05]"
                )}
                aria-label="Toggle voice dictation"
                title="Toggle dictation"
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {showModelPicker && activeModel && (
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "models" ? null : "models"))}
                className="h-8 rounded-lg border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] px-2.5 text-[12px] font-medium text-neutral-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{activeModel.label}</span>
                <ChevronDown className="h-3 w-3 text-neutral-400" />
              </button>
            )}

            {/* Ink-Charging Send / Stop Button */}
            <motion.button
              type="button"
              onClick={triggerSubmit}
              disabled={!canSend && !isBusy}
              whileTap={{ scale: 0.94 }}
              aria-label={isBusy ? "Stop generation" : "Send prompt"}
              className={cn(
                "relative h-8 w-8 rounded-lg overflow-hidden border flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed",
                isBusy || canSend
                  ? "border-white/25 text-[#09090b]"
                  : "border-white/[0.08] bg-white/[0.04] text-neutral-500"
              )}
            >
              {/* Rising Ink Fill */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  scaleY: isBusy || canSend ? 1 : 0,
                  opacity: isBusy || canSend ? 1 : 0,
                }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  backgroundColor: accentColor,
                  transformOrigin: "bottom",
                }}
                className="absolute inset-0"
              />

              <AnimatePresence mode="wait" initial={false}>
                {isBusy ? (
                  <motion.span
                    key="stop"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.14 }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="send"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.14 }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <ArrowUp className="h-4 w-4 stroke-[2.25]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PromptBar;
