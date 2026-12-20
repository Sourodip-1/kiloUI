"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { Compass, Home, Inbox, Search, Settings, Terminal } from "lucide-react";

export type MagneticDockTheme = "dark" | "light";

export interface MagneticDockItem {
  id: string;
  label: string;
  accent: string;
  icon: React.FC<{ className?: string }>;
}

export interface MagneticAppDockProps {
  /** Surface theme ("dark" | "light"). */
  theme?: MagneticDockTheme;
  /** Peak icon scale factor under the pointer (1.2 to 2.0). */
  magnification?: number;
  /** Default active route ID. */
  defaultActiveId?: string;
  /** Optional callback fired when a dock item is selected. */
  onSelect?: (id: string) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

const NAV_ITEMS: MagneticDockItem[] = [
  { id: "home", label: "Overview", icon: Home, accent: "#38bdf8" },
  { id: "search", label: "Command", icon: Search, accent: "#a855f7" },
  { id: "inbox", label: "Inbox", icon: Inbox, accent: "#f97316" },
  { id: "explore", label: "Discover", icon: Compass, accent: "#10b981" },
  { id: "console", label: "Console", icon: Terminal, accent: "#ec4899" },
  { id: "settings", label: "Settings", icon: Settings, accent: "#eab308" },
];

const BASE_SIZE = 40;
const INFLUENCE = 120;

function DockIconButton({
  item,
  mouseX,
  magnification,
  isActive,
  isDark,
  onSelect,
}: {
  item: MagneticDockItem;
  mouseX: MotionValue<number>;
  magnification: number;
  isActive: boolean;
  isDark: boolean;
  onSelect: () => void;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = React.useState(false);
  const Icon = item.icon;

  const distance = useTransform(mouseX, (val) => {
    const el = ref.current;
    if (!el || val === Infinity) return Infinity;
    const rect = el.getBoundingClientRect();
    return val - (rect.left + rect.width / 2);
  });

  const targetSize = useTransform(distance, (d) => {
    if (!Number.isFinite(d)) return BASE_SIZE;
    const abs = Math.abs(d);
    if (abs >= INFLUENCE) return BASE_SIZE;
    const curve = Math.cos((abs / INFLUENCE) * (Math.PI / 2));
    return BASE_SIZE * (1 + (magnification - 1) * curve);
  });

  const size = useSpring(targetSize, { mass: 0.12, stiffness: 260, damping: 18 });
  const iconScale = useTransform(size, [BASE_SIZE, BASE_SIZE * magnification], [1, 1.3]);

  return (
    <div className="relative flex flex-col items-center">
      <span
        className={`pointer-events-none absolute -top-8 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all duration-150 ${
          isDark ? "bg-zinc-800 text-zinc-100" : "bg-zinc-900 text-white"
        } ${hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`}
      >
        {item.label}
      </span>

      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onSelect}
        style={{ width: size, height: size }}
        className={`rounded-xl flex items-center justify-center cursor-pointer border transition-colors ${
          isActive
            ? isDark
              ? "bg-zinc-100 text-zinc-950 border-white"
              : "bg-zinc-900 text-white border-zinc-900"
            : isDark
            ? "bg-white/[0.06] text-zinc-200 border-white/10 hover:bg-white/[0.12]"
            : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
        }`}
      >
        <motion.span style={{ scale: iconScale }} className="flex items-center justify-center">
          <Icon className="w-4 h-4" />
        </motion.span>
      </motion.button>

      <span
        className="mt-1.5 w-1 h-1 rounded-full transition-opacity duration-200"
        style={{
          backgroundColor: item.accent,
          opacity: isActive ? 1 : 0,
        }}
      />
    </div>
  );
}

/**
 * MagneticAppDock — Cosine-curve magnification navigation dock.
 * Uses Framer Motion `useMotionValue` + `useSpring` so icons magnify at 60fps
 * with zero React re-renders on pointer move.
 */
export function MagneticAppDock({
  theme = "dark",
  magnification = 1.55,
  defaultActiveId = "home",
  onSelect,
  className = "",
}: MagneticAppDockProps) {
  const isDark = theme === "dark";
  const mouseX = useMotionValue(Infinity);
  const [activeId, setActiveId] = React.useState<string>(defaultActiveId);

  const activeItem = NAV_ITEMS.find((i) => i.id === activeId) ?? NAV_ITEMS[0];

  return (
    <div
      className={`relative w-full rounded-[24px] p-6 flex flex-col justify-between gap-5 overflow-hidden border ${
        isDark
          ? "bg-[#111216] text-zinc-100 border-white/[0.08] shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
          : "bg-white text-zinc-900 border-zinc-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.06)]"
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-emerald-500">
            Cosine Proximity
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Magnetic App Dock
          </h3>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-400"
              : "border-zinc-200 bg-zinc-50 text-zinc-500"
          }`}
        >
          {activeItem.label}
        </span>
      </div>

      {/* Interactive Magnification Stage */}
      <div className="h-36 flex flex-col items-center justify-end pb-2">
        <div
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className={`inline-flex items-end gap-2 px-3.5 py-2.5 rounded-2xl border ${
            isDark
              ? "bg-zinc-950/90 border-white/10 shadow-[0_14px_34px_rgba(0,0,0,0.5)]"
              : "bg-zinc-100/90 border-zinc-200 shadow-[0_10px_26px_rgba(15,23,42,0.08)]"
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <DockIconButton
              key={item.id}
              item={item}
              mouseX={mouseX}
              magnification={magnification}
              isActive={activeId === item.id}
              isDark={isDark}
              onSelect={() => {
                setActiveId(item.id);
                onSelect?.(item.id);
              }}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs opacity-75">
        <span>
          Active route: <strong className="font-semibold">{activeItem.label}</strong>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider">
          COSINE CURVE
        </span>
      </div>
    </div>
  );
}
