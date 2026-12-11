"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type GhostTypePreset = "editor" | "terminal" | "minimal" | "typewriter";
export type GhostTypeFont = "inherit" | "mono" | "serif" | "sans";
export type GhostTypeAlign = "left" | "center" | "right";
export type GhostTypeCaret = "bar" | "block" | "underline" | "none";
export type GhostTypeStreamBy = "word" | "char";
export type GhostTypeClearStyle = "select" | "backspace" | "fade";

export interface GhostTypeProps {
  preset?: GhostTypePreset;
  text?: string;
  completions?: string | string[];
  textColor?: string;
  accent?: string;
  font?: GhostTypeFont;
  align?: GhostTypeAlign;
  caret?: GhostTypeCaret;
  streamBy?: GhostTypeStreamBy;
  clearStyle?: GhostTypeClearStyle;
  hintLabel?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  ghostOpacity?: number;
  typeSpeed?: number;
  streamSpeed?: number;
  thinkDelay?: number;
  acceptDelay?: number;
  holdDelay?: number;
  hint?: boolean;
  sweep?: boolean;
  caretBlink?: boolean;
  loop?: boolean;
  pauseOnHover?: boolean;
  clickToAccept?: boolean;
  paused?: boolean;
  className?: string;
}

type Phase =
  | "typing"
  | "thinking"
  | "streaming"
  | "awaiting-accept"
  | "accepted"
  | "clearing";

function parseCompletions(input?: string | string[]): string[] {
  if (Array.isArray(input)) {
    const clean = input.map((s) => s.trim()).filter(Boolean);
    return clean.length > 0 ? clean : ["with a single prompt.", "for your whole team."];
  }
  if (typeof input === "string") {
    const clean = input
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    return clean.length > 0 ? clean : ["with a single prompt.", "for your whole team."];
  }
  return ["with a single prompt.", "for your whole team."];
}

export function GhostType({
  preset = "editor",
  text = "Build anything",
  completions = "with a single prompt. | for your whole team.",
  textColor = "#FAFAFA",
  accent = "#8B5CF6",
  font = "inherit",
  align = "center",
  caret = "bar",
  streamBy = "word",
  clearStyle = "select",
  hintLabel = "Tab",
  fontSize = 58,
  fontWeight = 600,
  lineHeight = 1.08,
  letterSpacing = -0.03,
  ghostOpacity = 0.38,
  typeSpeed = 45,
  streamSpeed = 70,
  thinkDelay = 600,
  acceptDelay = 1200,
  holdDelay = 1800,
  hint = true,
  sweep = true,
  caretBlink = true,
  loop = true,
  pauseOnHover = true,
  clickToAccept = true,
  paused = false,
  className,
}: GhostTypeProps) {
  const completionList = React.useMemo(
    () => parseCompletions(completions),
    [completions]
  );

  const [hovered, setHovered] = React.useState(false);
  const [compIndex, setCompIndex] = React.useState(0);
  const [phase, setPhase] = React.useState<Phase>("typing");
  const [typedLen, setTypedLen] = React.useState(0);
  const [streamLen, setStreamLen] = React.useState(0);
  const [selectedClear, setSelectedClear] = React.useState(false);
  const [fadeOut, setFadeOut] = React.useState(false);
  const [sweepActive, setSweepActive] = React.useState(false);

  const isPaused = paused || (pauseOnHover && hovered);
  const currentCompletion = completionList[compIndex % completionList.length] ?? "";

  // Reset cycle cleanly when primary text changes
  React.useEffect(() => {
    setPhase("typing");
    setTypedLen(0);
    setStreamLen(0);
    setSelectedClear(false);
    setFadeOut(false);
    setSweepActive(false);
  }, [text]);

  const acceptNow = React.useCallback(() => {
    setStreamLen(currentCompletion.length);
    setPhase("accepted");
    if (sweep) {
      setSweepActive(true);
    }
  }, [currentCompletion.length, sweep]);

  React.useEffect(() => {
    if (!sweepActive) return;
    const t = window.setTimeout(() => setSweepActive(false), 550);
    return () => window.clearTimeout(t);
  }, [sweepActive]);

  // State machine timer
  React.useEffect(() => {
    if (isPaused) return;

    if (phase === "typing") {
      if (typedLen < text.length) {
        const t = window.setTimeout(() => {
          setTypedLen((n) => Math.min(text.length, n + 1));
        }, Math.max(10, typeSpeed));
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase("thinking");
      }, 60);
      return () => window.clearTimeout(t);
    }

    if (phase === "thinking") {
      const t = window.setTimeout(() => {
        setStreamLen(0);
        setPhase("streaming");
      }, Math.max(50, thinkDelay));
      return () => window.clearTimeout(t);
    }

    if (phase === "streaming") {
      if (streamLen < currentCompletion.length) {
        const t = window.setTimeout(() => {
          if (streamBy === "word") {
            const rest = currentCompletion.slice(streamLen);
            const match = rest.match(/^\s*\S+/);
            const step = match ? match[0].length : 1;
            setStreamLen((n) => Math.min(currentCompletion.length, n + step));
          } else {
            setStreamLen((n) => Math.min(currentCompletion.length, n + 1));
          }
        }, Math.max(15, streamSpeed));
        return () => window.clearTimeout(t);
      }
      setPhase("awaiting-accept");
      return;
    }

    if (phase === "awaiting-accept") {
      const t = window.setTimeout(() => {
        acceptNow();
      }, Math.max(150, acceptDelay));
      return () => window.clearTimeout(t);
    }

    if (phase === "accepted") {
      if (!loop && compIndex >= completionList.length - 1) return;
      const t = window.setTimeout(() => {
        setPhase("clearing");
      }, Math.max(300, holdDelay));
      return () => window.clearTimeout(t);
    }

    if (phase === "clearing") {
      if (clearStyle === "select") {
        if (!selectedClear) {
          setSelectedClear(true);
          const t = window.setTimeout(() => {
            setSelectedClear(false);
            setStreamLen(0);
            setCompIndex((i) => (i + 1) % completionList.length);
            setPhase("thinking");
          }, 340);
          return () => window.clearTimeout(t);
        }
      } else if (clearStyle === "fade") {
        if (!fadeOut) {
          setFadeOut(true);
          const t = window.setTimeout(() => {
            setFadeOut(false);
            setStreamLen(0);
            setCompIndex((i) => (i + 1) % completionList.length);
            setPhase("thinking");
          }, 320);
          return () => window.clearTimeout(t);
        }
      } else {
        // backspace
        if (streamLen > 0) {
          const t = window.setTimeout(() => {
            setStreamLen((n) => Math.max(0, n - 2));
          }, Math.max(12, Math.round(typeSpeed * 0.6)));
          return () => window.clearTimeout(t);
        }
        setCompIndex((i) => (i + 1) % completionList.length);
        setPhase("thinking");
      }
    }
  }, [
    isPaused,
    phase,
    typedLen,
    streamLen,
    text.length,
    currentCompletion,
    typeSpeed,
    thinkDelay,
    streamSpeed,
    streamBy,
    acceptDelay,
    holdDelay,
    loop,
    compIndex,
    completionList.length,
    clearStyle,
    selectedClear,
    fadeOut,
    acceptNow,
  ]);

  const fontClass =
    font === "mono"
      ? "font-mono"
      : font === "serif"
        ? "font-serif"
        : font === "sans"
          ? "font-sans"
          : "";

  const alignClass =
    align === "left"
      ? "text-left"
      : align === "right"
        ? "text-right"
        : "text-center";

  const typedText = text.slice(0, typedLen);
  const ghostText = currentCompletion.slice(0, streamLen);
  const isAccepted = phase === "accepted" || phase === "clearing";
  const showGhost =
    (phase === "streaming" || phase === "awaiting-accept" || isAccepted) &&
    ghostText.length > 0;
  const showHint =
    hint &&
    hintLabel.trim().length > 0 &&
    (phase === "streaming" || phase === "awaiting-accept") &&
    ghostText.length > 0;

  const renderCaret = () => {
    if (caret === "none") return null;
    if (caret === "block") {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "inline-block align-baseline ml-0.5 rounded-[2px]",
            caretBlink && "animate-pulse"
          )}
          style={{
            width: "0.48em",
            height: "0.9em",
            transform: "translateY(0.08em)",
            backgroundColor: accent,
            opacity: 0.85,
          }}
        />
      );
    }
    if (caret === "underline") {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "inline-block align-baseline ml-0.5 rounded-full",
            caretBlink && "animate-pulse"
          )}
          style={{
            width: "0.52em",
            height: "0.08em",
            backgroundColor: accent,
          }}
        />
      );
    }
    // bar
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-block align-baseline mx-[1px] rounded-full",
          caretBlink && "animate-pulse"
        )}
        style={{
          width: "0.06em",
          height: "0.92em",
          transform: "translateY(0.1em)",
          backgroundColor: accent,
        }}
      />
    );
  };

  return (
    <div
      data-preset={preset}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (
          clickToAccept &&
          e.key === "Tab" &&
          (phase === "streaming" || phase === "awaiting-accept")
        ) {
          e.preventDefault();
          acceptNow();
        }
      }}
      tabIndex={clickToAccept ? 0 : undefined}
      className={cn(
        "relative w-full focus:outline-none select-none",
        fontClass,
        alignClass,
        className
      )}
    >
      <div
        className="inline-block max-w-full break-words"
        style={{
          fontSize: `clamp(24px, 5vw, ${fontSize}px)`,
          fontWeight,
          lineHeight,
          letterSpacing: `${letterSpacing}em`,
          color: textColor,
        }}
      >
        <span>{typedText}</span>

        {/* Caret sits between typed text and ghost suggestion (or at end once accepted) */}
        {!isAccepted && renderCaret()}

        {showGhost && (
          <span
            onClick={() => {
              if (clickToAccept && (phase === "streaming" || phase === "awaiting-accept")) {
                acceptNow();
              }
            }}
            className={cn(
              "relative inline transition-all duration-300",
              clickToAccept &&
                (phase === "streaming" || phase === "awaiting-accept") &&
                "cursor-pointer"
            )}
            style={{
              opacity: fadeOut ? 0 : isAccepted ? 1 : ghostOpacity,
              backgroundColor: selectedClear ? `${accent}38` : undefined,
              borderRadius: selectedClear ? "0.1em" : undefined,
              textShadow: sweepActive ? `0 0 22px ${accent}66` : undefined,
            }}
          >
            {" "}
            {ghostText}
          </span>
        )}

        {isAccepted && renderCaret()}

        {showHint && (
          <button
            type="button"
            onClick={() => {
              if (clickToAccept) acceptNow();
            }}
            className="inline-flex items-center justify-center align-middle ml-2.5 px-2 py-0.5 rounded-md border text-[11px] font-mono font-medium tracking-normal transition-opacity hover:opacity-100"
            style={{
              borderColor: "rgba(255,255,255,0.16)",
              backgroundColor: "rgba(255,255,255,0.06)",
              color: textColor,
              opacity: 0.58,
              transform: "translateY(-0.18em)",
            }}
          >
            {hintLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default GhostType;
