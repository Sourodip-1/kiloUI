"use client";

import * as React from "react";

export type OrigamiFoldTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export interface OrigamiPanelItem {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface OrigamiFoldNoteProps {
  theme?: OrigamiFoldTheme;
  title?: string;
  subtitle?: string;
  panels?: OrigamiPanelItem[];
  defaultOpen?: boolean;
  className?: string;
}

const DEFAULT_PANELS: OrigamiPanelItem[] = [
  {
    label: "01 / Typography",
    value: "Instrument Serif paired with tabular JetBrains Mono",
  },
  {
    label: "02 / Motion",
    value: "Critically damped 60fps springs with reduced-motion guard",
  },
  {
    label: "03 / Footprint",
    value: "Zero dependencies · 1.2 kB gzip",
    highlight: true,
  },
];

const THEMES: Record<
  OrigamiFoldTheme,
  {
    surface: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    creaseDark: string;
    creaseLight: string;
    shadow: string;
  }
> = {
  nocturne: {
    surface: "#151513",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    accent: "#E8A838",
    creaseDark: "rgba(0, 0, 0, 0.34)",
    creaseLight: "rgba(255, 255, 255, 0.04)",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    accent: "#D94E28",
    creaseDark: "rgba(20, 20, 19, 0.06)",
    creaseLight: "rgba(255, 255, 255, 0.65)",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    accent: "#2563EB",
    creaseDark: "rgba(15, 23, 42, 0.06)",
    creaseLight: "rgba(255, 255, 255, 0.70)",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    accent: "#1F5C4A",
    creaseDark: "rgba(28, 25, 23, 0.07)",
    creaseLight: "rgba(255, 253, 248, 0.60)",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

export function OrigamiFoldNote({
  theme = "nocturne",
  title = "Release Notes — v2.4 Airy Primitive",
  subtitle = "3 creased panels · pure CSS 3D",
  panels = DEFAULT_PANELS,
  defaultOpen = false,
  className = "",
}: OrigamiFoldNoteProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;
  const [open, setOpen] = React.useState<boolean>(defaultOpen);

  React.useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen]);

  return (
    <div
      className={`flex w-full items-start justify-center rounded-xl border px-6 pt-10 pb-8 transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div
        className="w-full max-w-[420px]"
        style={{ perspective: "1100px" }}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="relative z-[4] flex w-full items-center justify-between gap-3 border px-5 py-4 text-left transition-all duration-300 cursor-pointer"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
            borderRadius: open ? "8px 8px 0 0" : "8px",
            boxShadow: "0 4px 14px -8px rgba(0, 0, 0, 0.12)",
          }}
        >
          <div>
            <div className="text-[13.5px] font-medium tracking-[-0.01em]">
              {title}
            </div>
            <div
              className="mt-0.5 font-mono text-[10.5px]"
              style={{ color: palette.muted }}
            >
              {subtitle}
            </div>
          </div>
          <span
            className="shrink-0 font-mono text-[10.5px] tracking-[0.08em] uppercase"
            style={{ color: palette.accent }}
          >
            {open ? "Fold" : "Unfold"}
          </span>
        </button>

        <div
          aria-hidden={!open}
          className="relative grid transition-[grid-template-rows] duration-[620ms]"
          style={{
            transformStyle: "preserve-3d",
            gridTemplateRows: open ? "1fr" : "0fr",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div className="overflow-hidden" style={{ transformStyle: "preserve-3d" }}>
            {panels.map((panel, idx) => {
              const isLast = idx === panels.length - 1;
              const isMiddle = idx % 2 === 1;
              const closedAngle = idx === 0 ? -86 : isMiddle ? 78 : -72;
              const closedOpacity = idx === 0 ? 0.2 : isMiddle ? 0.1 : 0.05;
              const delayMs = idx * 55;

              const bgImage = open
                ? isMiddle
                  ? `linear-gradient(to bottom, transparent 0%, ${palette.creaseDark} 100%)`
                  : `linear-gradient(to bottom, ${palette.creaseDark} 0%, transparent 20%)`
                : isMiddle
                  ? `linear-gradient(to top, ${palette.creaseDark} 0%, ${palette.creaseLight} 100%)`
                  : `linear-gradient(to bottom, ${palette.creaseDark} 0%, transparent 45%)`;

              return (
                <div
                  key={panel.label}
                  className="relative border-r border-b border-l px-5 py-4 transition-all duration-[620ms]"
                  style={{
                    backgroundColor: palette.surface,
                    backgroundImage: bgImage,
                    borderColor: palette.border,
                    borderBottomLeftRadius: isLast ? "8px" : undefined,
                    borderBottomRightRadius: isLast ? "8px" : undefined,
                    transformOrigin: "top center",
                    backfaceVisibility: "hidden",
                    transform: open ? "rotateX(0deg)" : `rotateX(${closedAngle}deg)`,
                    opacity: open ? 1 : closedOpacity,
                    transitionDelay: `${delayMs}ms`,
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span
                      className="shrink-0 font-mono text-[10.5px] tracking-[0.06em] uppercase"
                      style={{ color: palette.muted }}
                    >
                      {panel.label}
                    </span>
                    <span
                      className={panel.highlight ? "font-mono text-[11px]" : "text-right"}
                      style={{
                        color: panel.highlight ? palette.accent : palette.ink,
                      }}
                    >
                      {panel.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrigamiFoldNote;
