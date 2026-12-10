"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

export type CodePreset = "Component" | "Hook" | "API";
export type CodeChrome = "Tabs" | "Window" | "Minimal";
export type CodeFrame = "Inset" | "Flat" | "None";
export type CodeDots = "Mono" | "Color" | "None";
export type CodeTheme = "Auto" | "Dark" | "Light";

export interface AnimatedCodeBlockConfig {
  preset: CodePreset;
  chrome: CodeChrome;
  frame: CodeFrame;
  dots: CodeDots;
  theme: CodeTheme;
  accentColor: string;
  windowColor: string;
  textColor: string;
  fontSize: number;
  lineHeight: number;
  radius: number;
  duration: number;
  interval: number;
  lineNumbers: boolean;
  focus: boolean;
  fit: boolean;
  autoplay: boolean;
  loop: boolean;
  pauseOnHover: boolean;
  copyable: boolean;
}

export const DEFAULT_CONFIG: AnimatedCodeBlockConfig = {
  preset: "Component",
  chrome: "Tabs",
  frame: "Inset",
  dots: "Mono",
  theme: "Auto",
  accentColor: "#A99BFF",
  windowColor: "#111113",
  textColor: "#E7E7EA",
  fontSize: 13.0,
  lineHeight: 1.7,
  radius: 16,
  duration: 800,
  interval: 4200,
  lineNumbers: true,
  focus: false,
  fit: false,
  autoplay: true,
  loop: true,
  pauseOnHover: true,
  copyable: true,
};

export interface CodeTabItem {
  id: string;
  label: string;
  filename: string;
  code: string;
  focusLines?: number[];
}

export const PRESET_TABS: Record<CodePreset, CodeTabItem[]> = {
  Component: [
    {
      id: "basic",
      label: "Basic",
      filename: "Counter.tsx",
      focusLines: [4, 7, 8, 9],
      code: `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="inline-flex items-center gap-3 rounded-xl border px-3 py-1.5">
      <button onClick={() => setCount((c) => c - 1)}>-</button>
      <span className="min-w-6 text-center font-mono">{count}</span>
      <button onClick={() => setCount((c) => c + 1)}>+</button>
    </div>
  );
}`,
    },
    {
      id: "props",
      label: "Props",
      filename: "Counter.tsx",
      focusLines: [3, 4, 5, 6, 7, 11, 12, 13],
      code: `import { useState } from "react";

export interface CounterProps {
  initialCount?: number;
  step?: number;
  onChange?: (next: number) => void;
}

export function Counter({ initialCount = 0, step = 1, onChange }: CounterProps) {
  const [count, setCount] = useState(initialCount);

  const update = (delta: number) => {
    const next = count + delta;
    setCount(next);
    onChange?.(next);
  };

  return (
    <div className="inline-flex items-center gap-3 rounded-xl border px-3 py-1.5">
      <button onClick={() => update(-step)}>-</button>
      <span className="min-w-6 text-center font-mono">{count}</span>
      <button onClick={() => update(step)}>+</button>
    </div>
  );
}`,
    },
    {
      id: "animated",
      label: "Animated",
      filename: "Counter.tsx",
      focusLines: [2, 20, 21, 22, 23, 24, 25, 26],
      code: `import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export interface CounterProps {
  initialCount?: number;
  step?: number;
  onChange?: (next: number) => void;
}

export function Counter({ initialCount = 0, step = 1, onChange }: CounterProps) {
  const [count, setCount] = useState(initialCount);

  const update = (delta: number) => {
    const next = count + delta;
    setCount(next);
    onChange?.(next);
  };

  return (
    <div className="inline-flex items-center gap-3 rounded-xl border px-3 py-1.5">
      <button onClick={() => update(-step)}>-</button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={count}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -8, opacity: 0 }}
          className="min-w-6 text-center font-mono"
        >
          {count}
        </motion.span>
      </AnimatePresence>
      <button onClick={() => update(step)}>+</button>
    </div>
  );
}`,
    },
  ],
  Hook: [
    {
      id: "basic",
      label: "Basic",
      filename: "useCounter.ts",
      focusLines: [3, 4, 5, 6],
      code: `import { useState } from "react";

export function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  const increment = () => setCount((c) => c + 1);
  const decrement = () => setCount((c) => c - 1);

  return { count, increment, decrement };
}`,
    },
    {
      id: "props",
      label: "Props",
      filename: "useCounter.ts",
      focusLines: [3, 4, 5, 6, 7, 11, 12],
      code: `import { useCallback, useState } from "react";

export interface UseCounterOptions {
  initial?: number;
  min?: number;
  max?: number;
  step?: number;
}

export function useCounter({ initial = 0, min = -Infinity, max = Infinity, step = 1 }: UseCounterOptions = {}) {
  const [count, setCount] = useState(initial);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const increment = useCallback(() => setCount((c) => clamp(c + step)), [step, min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - step)), [step, min, max]);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}`,
    },
    {
      id: "animated",
      label: "Animated",
      filename: "useCounter.ts",
      focusLines: [2, 11, 12, 13, 14, 15],
      code: `import { useCallback, useEffect, useState } from "react";
import { animate, useMotionValue } from "motion/react";

export interface UseCounterOptions {
  initial?: number;
  min?: number;
  max?: number;
  step?: number;
}

export function useCounter({ initial = 0, min = -Infinity, max = Infinity, step = 1 }: UseCounterOptions = {}) {
  const [count, setCount] = useState(initial);
  const [display, setDisplay] = useState(initial);
  const motionValue = useMotionValue(initial);

  useEffect(() => {
    const controls = animate(motionValue, count, {
      duration: 0.35,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [count, motionValue]);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const increment = useCallback(() => setCount((c) => clamp(c + step)), [step, min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - step)), [step, min, max]);

  return { count, display, increment, decrement };
}`,
    },
  ],
  API: [
    {
      id: "basic",
      label: "Basic",
      filename: "route.ts",
      focusLines: [3, 5, 6],
      code: `import { NextResponse } from "next/server";

let count = 0;

export async function GET() {
  return NextResponse.json({ count });
}`,
    },
    {
      id: "props",
      label: "Props",
      filename: "route.ts",
      focusLines: [3, 4, 5, 6, 10, 11, 12],
      code: `import { NextRequest, NextResponse } from "next/server";

interface CounterMutation {
  delta: number;
  min?: number;
  max?: number;
}

let count = 0;

export async function POST(req: NextRequest) {
  const { delta, min = 0, max = 100 } = (await req.json()) as CounterMutation;
  count = Math.min(max, Math.max(min, count + delta));
  return NextResponse.json({ count, clamped: true });
}`,
    },
    {
      id: "animated",
      label: "Animated",
      filename: "route.ts",
      focusLines: [9, 10, 11, 12, 13, 14],
      code: `import { NextRequest, NextResponse } from "next/server";

let count = 0;
const listeners = new Set<(value: number) => void>();

export async function POST(req: NextRequest) {
  const { delta = 1 } = await req.json();
  count += delta;
  listeners.forEach((emit) => emit(count));
  return NextResponse.json({ count });
}

export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      const send = (val: number) =>
        controller.enqueue(\`data: \${JSON.stringify({ count: val })}\\n\\n\`);
      listeners.add(send);
      send(count);
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream" } });
}`,
    },
  ],
};

type TokenKind =
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "type"
  | "function"
  | "operator"
  | "tag"
  | "plain";

interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "function",
  "const",
  "let",
  "return",
  "interface",
  "type",
  "async",
  "await",
  "new",
  "as",
  "default",
  "true",
  "false",
]);

const TYPES = new Set([
  "number",
  "string",
  "boolean",
  "CounterProps",
  "UseCounterOptions",
  "CounterMutation",
  "NextRequest",
  "NextResponse",
  "ReadableStream",
  "Response",
  "Set",
  "Math",
  "JSON",
  "Infinity",
  "AnimatePresence",
  "motion",
]);

function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex =
    /(\/\/.*$|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+(?:\.\d+)?\b|<\/?[A-Za-z][A-Za-z0-9.]*|\b[A-Za-z_$][A-Za-z0-9_$]*\b|=>|[{}()[\].,:;?+-/*=<>!&|]+|\s+)/g;

  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: "plain", value: line.slice(lastIndex, match.index) });
    }
    const val = match[0];
    if (val.startsWith("//")) {
      tokens.push({ kind: "comment", value: val });
    } else if (val.startsWith('"') || val.startsWith("'") || val.startsWith("`")) {
      tokens.push({ kind: "string", value: val });
    } else if (/^\d/.test(val)) {
      tokens.push({ kind: "number", value: val });
    } else if (val.startsWith("<") && val.length > 1) {
      tokens.push({ kind: "tag", value: val });
    } else if (KEYWORDS.has(val)) {
      tokens.push({ kind: "keyword", value: val });
    } else if (TYPES.has(val) || /^[A-Z][A-Za-z0-9]*$/.test(val)) {
      tokens.push({ kind: "type", value: val });
    } else if (/^[a-z_$][A-Za-z0-9_$]*$/.test(val)) {
      const nextChar = line[regex.lastIndex];
      tokens.push({
        kind: nextChar === "(" ? "function" : "plain",
        value: val,
      });
    } else if (/^[=<>!+\-*/&|?:]+$/.test(val)) {
      tokens.push({ kind: "operator", value: val });
    } else {
      tokens.push({ kind: "plain", value: val });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: "plain", value: line.slice(lastIndex) });
  }

  return tokens;
}

export interface AnimatedCodeBlockProps {
  config?: AnimatedCodeBlockConfig;
  tabs?: CodeTabItem[];
  className?: string;
}

/**
 * AnimatedCodeBlock renders an interactive, syntax-highlighted code window
 * with smooth line transitions, active-tab autoplay progress fill, and live
 * visual customization.
 */
export function AnimatedCodeBlock({
  config = DEFAULT_CONFIG,
  tabs: customTabs,
  className = "",
}: AnimatedCodeBlockProps) {
  const tabs = customTabs ?? PRESET_TABS[config.preset];
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isCodeHovered, setIsCodeHovered] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [systemDark, setSystemDark] = React.useState(true);

  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const progressRef = React.useRef(0);
  const activeTab = tabs[activeIndex] ?? tabs[0];

  React.useEffect(() => {
    setActiveIndex(0);
    progressRef.current = 0;
    setProgress(0);
  }, [config.preset]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const isDark =
    config.theme === "Dark"
      ? true
      : config.theme === "Light"
        ? false
        : systemDark || true;

  // Keep Auto resolving cleanly to Dark in this dark-mode playground unless Light is chosen,
  // while still supporting Light theme contrast.
  const effectiveDark = config.theme === "Light" ? false : config.theme === "Dark" ? true : isDark;

  const isPaused = config.pauseOnHover && isHovered;

  React.useEffect(() => {
    if (!config.autoplay || isPaused || tabs.length <= 1) return;
    if (!config.loop && activeIndex >= tabs.length - 1 && progressRef.current >= 1) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      const next = progressRef.current + dt / Math.max(400, config.interval);

      if (next >= 1) {
        if (activeIndex < tabs.length - 1) {
          progressRef.current = 0;
          setProgress(0);
          setActiveIndex((prev) => prev + 1);
          return;
        } else if (config.loop) {
          progressRef.current = 0;
          setProgress(0);
          setActiveIndex(0);
          return;
        } else {
          progressRef.current = 1;
          setProgress(1);
          return;
        }
      }

      progressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, config.autoplay, config.interval, config.loop, isPaused, tabs.length]);

  const selectTab = (index: number) => {
    setActiveIndex(index);
    progressRef.current = 0;
    setProgress(0);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;

    e.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const lines = React.useMemo(() => activeTab.code.split("\n"), [activeTab.code]);
  const prevLinesRef = React.useRef<string[]>(lines);
  const [lineEnterSet, setLineEnterSet] = React.useState<Set<number>>(new Set());

  React.useEffect(() => {
    const prevSet = new Set(prevLinesRef.current);
    const changed = new Set<number>();
    lines.forEach((line, idx) => {
      if (!prevSet.has(line)) changed.add(idx);
    });
    prevLinesRef.current = lines;
    setLineEnterSet(changed);
    const timer = setTimeout(() => setLineEnterSet(new Set()), config.duration);
    return () => clearTimeout(timer);
  }, [activeTab.id, config.preset, config.duration, lines]);

  const windowBg = effectiveDark ? config.windowColor : "#FFFFFF";
  const baseText = effectiveDark ? config.textColor : "#18181B";
  const borderColor = effectiveDark
    ? "rgba(255, 255, 255, 0.08)"
    : "rgba(0, 0, 0, 0.09)";
  const mutedText = effectiveDark
    ? "rgba(231, 231, 234, 0.45)"
    : "rgba(24, 24, 27, 0.48)";
  const headerBg = effectiveDark
    ? "rgba(255, 255, 255, 0.02)"
    : "rgba(0, 0, 0, 0.025)";

  const tokenColor = (kind: TokenKind): string => {
    if (effectiveDark) {
      switch (kind) {
        case "keyword":
          return config.accentColor;
        case "string":
          return "#9FE8B2";
        case "comment":
          return "rgba(231, 231, 234, 0.42)";
        case "number":
          return "#F4C28E";
        case "type":
          return "#89D4FF";
        case "function":
          return "#D4C8FF";
        case "tag":
          return "#FF9DBB";
        case "operator":
          return "rgba(231, 231, 234, 0.65)";
        default:
          return baseText;
      }
    }
    switch (kind) {
      case "keyword":
        return "#6D4AFF";
      case "string":
        return "#0E7A4B";
      case "comment":
        return "rgba(24, 24, 27, 0.45)";
      case "number":
        return "#B45309";
      case "type":
        return "#0369A1";
      case "function":
        return "#5B21B6";
      case "tag":
        return "#BE185D";
      case "operator":
        return "rgba(24, 24, 27, 0.65)";
      default:
        return baseText;
    }
  };

  const renderDots = () => {
    if (config.dots === "None") return null;
    const colors =
      config.dots === "Color"
        ? ["#FF5F56", "#FFBD2E", "#27C93F"]
        : effectiveDark
          ? [
              "rgba(255,255,255,0.18)",
              "rgba(255,255,255,0.18)",
              "rgba(255,255,255,0.18)",
            ]
          : ["rgba(0,0,0,0.18)", "rgba(0,0,0,0.18)", "rgba(0,0,0,0.18)"];

    return (
      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
        {colors.map((c, i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    );
  };

  const outerFrameStyle: React.CSSProperties =
    config.frame === "Inset"
      ? {
          borderRadius: `${config.radius + 4}px`,
          border: `1px solid ${borderColor}`,
          backgroundColor: effectiveDark
            ? "rgba(255, 255, 255, 0.025)"
            : "rgba(0, 0, 0, 0.03)",
          padding: "6px",
        }
      : {};

  const windowStyle: React.CSSProperties = {
    backgroundColor: windowBg,
    color: baseText,
    borderRadius: `${config.radius}px`,
    border: config.frame === "None" ? "none" : `1px solid ${borderColor}`,
  };

  return (
    <div
      className={`${config.fit ? "w-fit max-w-full" : "w-full"} transition-all ${className}`}
      style={{
        ...outerFrameStyle,
        transitionDuration: `${Math.min(config.duration, 350)}ms`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="overflow-hidden" style={windowStyle}>
        {config.chrome !== "Minimal" && (
          <div
            className="flex items-center justify-between gap-3 px-3.5 py-2.5"
            style={{
              borderBottom: `1px solid ${borderColor}`,
              backgroundColor: headerBg,
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              {renderDots()}

              {config.chrome === "Tabs" ? (
                <div
                  role="tablist"
                  aria-label={`${config.preset} evolution stages`}
                  className="flex items-center gap-1 overflow-x-auto"
                >
                  {tabs.map((tab, index) => {
                    const selected = index === activeIndex;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`acb-tab-${tab.id}`}
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => selectTab(index)}
                        onKeyDown={(e) => handleTabKeyDown(e, index)}
                        className="relative overflow-hidden rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{
                          color: selected ? baseText : mutedText,
                          backgroundColor: selected
                            ? effectiveDark
                              ? "rgba(255,255,255,0.06)"
                              : "rgba(0,0,0,0.06)"
                            : "transparent",
                          outlineColor: config.accentColor,
                        }}
                      >
                        {selected && config.autoplay && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 opacity-20"
                            style={{
                              width: `${Math.min(100, progress * 100)}%`,
                              backgroundColor: config.accentColor,
                            }}
                          />
                        )}
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
                            style={{
                              backgroundColor: config.accentColor,
                              transform: config.autoplay
                                ? `scaleX(${Math.max(0.08, progress)})`
                                : "scaleX(1)",
                              transformOrigin: "left center",
                            }}
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="truncate font-mono text-xs"
                    style={{ color: mutedText }}
                  >
                    {activeTab.filename}
                  </span>
                  <div
                    role="tablist"
                    aria-label={`${config.preset} stages`}
                    className="flex items-center gap-1"
                  >
                    {tabs.map((tab, index) => {
                      const selected = index === activeIndex;
                      return (
                        <button
                          key={tab.id}
                          ref={(el) => {
                            tabRefs.current[index] = el;
                          }}
                          type="button"
                          role="tab"
                          id={`acb-tab-${tab.id}`}
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => selectTab(index)}
                          onKeyDown={(e) => handleTabKeyDown(e, index)}
                          className="rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer"
                          style={{
                            color: selected ? config.accentColor : mutedText,
                            backgroundColor: selected
                              ? effectiveDark
                                ? "rgba(255,255,255,0.06)"
                                : "rgba(0,0,0,0.06)"
                              : "transparent",
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {config.copyable && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? "Copied code" : "Copy code"}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  border: `1px solid ${borderColor}`,
                  color: copied ? config.accentColor : mutedText,
                  backgroundColor: effectiveDark
                    ? "rgba(255,255,255,0.03)"
                    : "rgba(0,0,0,0.03)",
                  outlineColor: config.accentColor,
                }}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        <div
          role="tabpanel"
          aria-labelledby={`acb-tab-${activeTab.id}`}
          className="relative overflow-x-auto px-4 py-3.5"
          onMouseEnter={() => setIsCodeHovered(true)}
          onMouseLeave={() => setIsCodeHovered(false)}
        >
          {config.chrome === "Minimal" && config.copyable && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "Copied code" : "Copy code"}
              className="absolute right-3 top-3 z-10 inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium transition-colors cursor-pointer"
              style={{
                border: `1px solid ${borderColor}`,
                color: copied ? config.accentColor : mutedText,
                backgroundColor: effectiveDark
                  ? "rgba(22, 22, 24, 0.9)"
                  : "rgba(255, 255, 255, 0.9)",
              }}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            </button>
          )}

          <pre
            className="font-mono m-0"
            style={{
              fontSize: `${config.fontSize}px`,
              lineHeight: config.lineHeight,
            }}
          >
            <code>
              {lines.map((line, idx) => {
                const lineNumber = idx + 1;
                const isFocused =
                  !config.focus ||
                  isCodeHovered ||
                  (activeTab.focusLines?.includes(lineNumber) ?? true);
                const isEntering = lineEnterSet.has(idx);
                const tokens = tokenizeLine(line);

                return (
                  <div
                    key={`${activeTab.id}-${idx}-${line}`}
                    className="flex items-baseline rounded-sm px-1 -mx-1"
                    style={{
                      opacity: isFocused ? 1 : 0.34,
                      filter: isFocused ? "none" : "blur(0.35px)",
                      backgroundColor:
                        config.focus &&
                        !isCodeHovered &&
                        activeTab.focusLines?.includes(lineNumber)
                          ? effectiveDark
                            ? "rgba(255, 255, 255, 0.035)"
                            : "rgba(0, 0, 0, 0.035)"
                          : "transparent",
                      animation: isEntering
                        ? `acbLineEnter ${config.duration}ms cubic-bezier(0.22, 1, 0.36, 1) both`
                        : undefined,
                      animationDelay: isEntering
                        ? `${Math.min(idx * 18, 220)}ms`
                        : undefined,
                      transition: `opacity ${Math.min(config.duration, 400)}ms ease, filter ${Math.min(config.duration, 400)}ms ease, background-color 200ms ease`,
                    }}
                  >
                    {config.lineNumbers && (
                      <span
                        className="mr-4 inline-block w-6 shrink-0 select-none text-right tabular-nums"
                        style={{ color: mutedText, fontSize: "0.85em" }}
                        aria-hidden="true"
                      >
                        {lineNumber}
                      </span>
                    )}
                    <span className="whitespace-pre">
                      {tokens.length === 0
                        ? " "
                        : tokens.map((token, tIdx) => (
                            <span
                              key={tIdx}
                              style={{ color: tokenColor(token.kind) }}
                            >
                              {token.value}
                            </span>
                          ))}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>

          {config.chrome === "Minimal" && config.autoplay && (
            <div
              aria-hidden="true"
              className="mt-3 h-[2px] w-full overflow-hidden rounded-full"
              style={{ backgroundColor: borderColor }}
            >
              <div
                className="h-full"
                style={{
                  width: `${Math.min(100, progress * 100)}%`,
                  backgroundColor: config.accentColor,
                }}
              />
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes acbLineEnter {
          from {
            opacity: 0;
            transform: translateY(4px);
            filter: blur(2px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 1ms !important;
            transition-duration: 1ms !important;
          }
        }
      `}</style>
    </div>
  );
}
