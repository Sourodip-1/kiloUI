"use client";

import * as React from "react";

export type InkCurtainTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export type InkCurtainEmblem = "spring" | "surface" | "vector" | "grid" | "tokens";

export interface InkCurtainItem {
  num: string;
  wordLeft: string;
  wordRight: string;
  specText: string;
  note: string;
  token: string;
  emblem?: InkCurtainEmblem;
}

export interface InkCurtainIndexProps {
  theme?: InkCurtainTheme;
  items?: InkCurtainItem[];
  className?: string;
}

const DEFAULT_ITEMS: InkCurtainItem[] = [
  {
    num: "01",
    wordLeft: "Motion",
    wordRight: "Engine",
    specText: "1.2 KB · Spring",
    note: "Critically damped RK4 spring solver with zero layout thrash.",
    token: "--motion-spring: 180 / 22",
    emblem: "spring",
  },
  {
    num: "02",
    wordLeft: "Surface",
    wordRight: "Glass",
    specText: "0.9 KB · Tonal",
    note: "Layered tonal elevation using 1px hairlines and calibrated backdrop blur.",
    token: "--surface-blur: 12px",
    emblem: "surface",
  },
  {
    num: "03",
    wordLeft: "Vector",
    wordRight: "Field",
    specText: "1.8 KB · Canvas",
    note: "High-DPI 2D canvas vector matrices with spring angular inertia.",
    token: "--field-density: 12x6",
    emblem: "vector",
  },
  {
    num: "04",
    wordLeft: "Layout",
    wordRight: "Grid",
    specText: "0.7 KB · CSS Grid",
    note: "Asymmetric 12-column hairline rhythm with responsive editorial cadence.",
    token: "--grid-gap: 28px",
    emblem: "grid",
  },
  {
    num: "05",
    wordLeft: "Token",
    wordRight: "System",
    specText: "0.6 KB · Tokens",
    note: "Zero-flash CSS custom properties powering four quiet theme palettes.",
    token: "--theme-modes: 4",
    emblem: "tokens",
  },
];

const THEMES: Record<
  InkCurtainTheme,
  {
    surface: string;
    surfaceSubtle: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    shadow: string;
  }
> = {
  nocturne: {
    surface: "#151513",
    surfaceSubtle: "#1D1D1A",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    surfaceSubtle: "#F4F2EC",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    surfaceSubtle: "#EAEFF5",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    surfaceSubtle: "#EAE5DC",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

const DEFAULT_NOTE = "Hover or use ↑ / ↓ arrows to preview · Click any row to pin";

function renderEmblem(emblem: InkCurtainEmblem | undefined, accent: string) {
  switch (emblem) {
    case "surface":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={1.25}>
          <rect x="3" y="4" width="12" height="12" rx="1.5" />
          <path d="M9 19.5 H19.5 V9" />
        </svg>
      );
    case "vector":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={1.25} strokeLinecap="round">
          <line x1="4" y1="8" x2="10" y2="5" />
          <line x1="14" y1="8" x2="20" y2="5" />
          <line x1="4" y1="16" x2="10" y2="19" />
          <line x1="14" y1="16" x2="20" y2="19" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={1.25}>
          <rect x="3" y="3" width="18" height="18" rx="1.5" />
          <line x1="11" y1="3" x2="11" y2="21" />
          <line x1="11" y1="12" x2="21" y2="12" />
        </svg>
      );
    case "tokens":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={1.25}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.2" fill={accent} stroke="none" />
        </svg>
      );
    case "spring":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12 Q5 4, 8 12 T14 12 T20 12" />
          <circle cx="21" cy="12" r="1.5" fill={accent} stroke="none" />
        </svg>
      );
  }
}

export function InkCurtainIndex({
  theme = "nocturne",
  items = DEFAULT_ITEMS,
  className = "",
}: InkCurtainIndexProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;

  const [hoveredIdx, setHoveredIdx] = React.useState<number>(-1);
  const [pinnedIdx, setPinnedIdx] = React.useState<number>(-1);
  const [bandRect, setBandRect] = React.useState<{
    top: number;
    height: number;
    visible: boolean;
  }>({ top: 0, height: 0, visible: false });

  const rowRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const activeIdx = hoveredIdx !== -1 ? hoveredIdx : pinnedIdx;

  const updateHighlight = React.useCallback((idx: number) => {
    if (idx === -1) {
      setBandRect((prev) => ({ ...prev, visible: false }));
      return;
    }
    const row = rowRefs.current[idx];
    if (!row) return;
    setBandRect({
      top: row.offsetTop,
      height: row.offsetHeight,
      visible: true,
    });
  }, []);

  React.useEffect(() => {
    updateHighlight(activeIdx);
  }, [activeIdx, updateHighlight]);

  React.useEffect(() => {
    const onResize = () => {
      updateHighlight(hoveredIdx !== -1 ? hoveredIdx : pinnedIdx);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hoveredIdx, pinnedIdx, updateHighlight]);

  const activeItem = activeIdx !== -1 ? items[activeIdx] : null;
  const noteText = activeItem ? activeItem.note : DEFAULT_NOTE;
  const statusText = activeItem
    ? pinnedIdx === activeIdx
      ? `PINNED · ${activeItem.token}`
      : activeItem.token
    : "READY";

  return (
    <div
      className={`flex w-full flex-col items-stretch justify-center rounded-xl border px-6 py-5 transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div
        role="listbox"
        aria-label="Architectural Primitives"
        onMouseLeave={() => setHoveredIdx(-1)}
        className="relative flex w-full flex-col"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 left-0 top-0 z-0 border-l-2 transition-all duration-300"
          style={{
            backgroundColor: palette.surfaceSubtle,
            borderLeftColor: palette.accent,
            transform: `translateY(${bandRect.top}px)`,
            height: `${bandRect.height}px`,
            opacity: bandRect.visible ? 1 : 0,
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        {items.map((item, idx) => {
          const isHighlighted = idx === activeIdx;
          const isPinned = idx === pinnedIdx;
          const dimmed = activeIdx !== -1 && !isHighlighted;

          return (
            <div
              key={item.num}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              role="option"
              aria-selected={isPinned}
              tabIndex={0}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => {
                if (hoveredIdx === idx) setHoveredIdx(-1);
              }}
              onClick={() => setPinnedIdx((prev) => (prev === idx ? -1 : idx))}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = (idx + 1) % items.length;
                  rowRefs.current[next]?.focus();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const prev = (idx - 1 + items.length) % items.length;
                  rowRefs.current[prev]?.focus();
                } else if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPinnedIdx((prev) => (prev === idx ? -1 : idx));
                } else if (e.key === "Escape") {
                  setPinnedIdx(-1);
                  setHoveredIdx(-1);
                  e.currentTarget.blur();
                }
              }}
              className="relative z-[1] grid cursor-pointer grid-cols-[44px_1fr_auto] items-center gap-3 border-b px-4 py-4 outline-none transition-opacity duration-200 sm:grid-cols-[52px_1fr_auto] sm:px-5"
              style={{
                borderColor: palette.border,
                borderTopWidth: idx === 0 ? 1 : 0,
                opacity: dimmed ? 0.45 : 1,
              }}
            >
              <span
                className="font-mono text-[11px] tracking-[0.06em] transition-colors duration-200"
                style={{ color: isHighlighted ? palette.accent : palette.muted }}
              >
                {item.num}
                {isPinned ? (
                  <span className="ml-1" style={{ color: palette.accent }}>
                    ·
                  </span>
                ) : null}
              </span>

              <span
                className="inline-flex items-center overflow-hidden whitespace-nowrap text-[clamp(22px,2.8vw,30px)] leading-[1.05] tracking-[-0.01em]"
                style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
              >
                <span>{item.wordLeft}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center justify-center overflow-hidden transition-all duration-300"
                  style={{
                    width: isHighlighted ? 52 : 0,
                    marginLeft: isHighlighted ? 12 : 4,
                    marginRight: isHighlighted ? 12 : 4,
                    opacity: isHighlighted ? 1 : 0,
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center transition-transform duration-300"
                    style={{
                      transform: isHighlighted
                        ? "scale(1) rotate(0deg)"
                        : "scale(0.6) rotate(-18deg)",
                      transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {renderEmblem(item.emblem, palette.accent)}
                  </span>
                </span>
                <span>{item.wordRight}</span>
              </span>

              <span
                className="inline-flex items-center gap-3 whitespace-nowrap font-mono text-[11px]"
                style={{ color: palette.muted }}
              >
                <span className="hidden sm:inline">{item.specText}</span>
                <span
                  className="inline-block text-xs transition-all duration-300"
                  style={{
                    color: isHighlighted ? palette.accent : palette.muted,
                    transform: isHighlighted ? "translate(3px, -3px)" : "translate(0, 0)",
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  ↗
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex min-h-[34px] items-center justify-between gap-4 px-4 pt-3.5 text-xs sm:px-5">
        <span className="truncate" style={{ color: palette.muted }}>
          {noteText}
        </span>
        <span
          className="shrink-0 whitespace-nowrap font-mono text-[10.5px] tracking-[0.04em]"
          style={{ color: palette.accent }}
        >
          {statusText}
        </span>
      </div>
    </div>
  );
}

export default InkCurtainIndex;
