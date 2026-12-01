"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export type BentoVariant = "featured" | "wide" | "tall" | "compact";

export interface BentoSignal {
  key: string;
  richness: number;
  itemCount?: number;
  textLength?: number;
  featuredEligible?: boolean;
}

export interface BentoPlacement<T> {
  item: T;
  key: string;
  row: number;
  col: number;
  colSpan: number;
  rowSpan: number;
  variant: BentoVariant;
}

export interface BentoHole {
  key: string;
  row: number;
  col: number;
  colSpan: number;
  rowSpan: number;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function hashKey(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type DesktopPattern = "4+2" | "2+4" | "3+3" | "2+2+2" | "tall-left" | "tall-right";

export function computeBentoLayout<T>(
  items: T[],
  getSignal: (item: T, index: number) => BentoSignal,
  cols: number
): { placements: BentoPlacement<T>[]; holes: BentoHole[]; totalRows: number } {
  if (items.length === 0) return { placements: [], holes: [], totalRows: 0 };

  const signals = items.map((item, idx) => getSignal(item, idx));

  if (cols <= 1) {
    return {
      placements: items.map((item, idx) => ({
        item,
        key: signals[idx].key,
        row: idx,
        col: 0,
        colSpan: 1,
        rowSpan: 1,
        variant: idx === 0 && items.length === 1 ? "featured" : "compact",
      })),
      holes: [],
      totalRows: items.length,
    };
  }

  const placements: BentoPlacement<T>[] = [];
  const holes: BentoHole[] = [];

  if (cols === 4) {
    let i = 0;
    let r = 0;
    let lastPattern = "";
    while (i < items.length) {
      const remaining = items.length - i;
      const sig = signals[i];
      const h = hashKey(sig.key);
      const wantsWide =
        remaining === 1 ||
        (lastPattern !== "4" && ((sig.featuredEligible !== false && (sig.textLength ?? 0) >= 65) || h % 3 === 0));

      if (wantsWide) {
        placements.push({
          item: items[i],
          key: sig.key,
          row: r,
          col: 0,
          colSpan: 4,
          rowSpan: 1,
          variant: r === 0 ? "featured" : "wide",
        });
        i += 1;
        lastPattern = "4";
      } else {
        const take = Math.min(2, remaining);
        for (let k = 0; k < take; k++) {
          placements.push({
            item: items[i + k],
            key: signals[i + k].key,
            row: r,
            col: k * 2,
            colSpan: 2,
            rowSpan: 1,
            variant: "compact",
          });
        }
        i += take;
        lastPattern = "2+2";
      }
      r += 1;
    }
    return { placements, holes, totalRows: r };
  }

  let i = 0;
  let r = 0;
  const recentPatterns: DesktopPattern[] = [];
  const sortedRich = [...signals].map((s) => s.richness).sort((a, b) => b - a);
  const richThreshold = sortedRich[Math.floor(signals.length * 0.35)] ?? 0;

  while (i < items.length) {
    const remaining = items.length - i;
    const s0 = signals[i];
    const s1 = signals[i + 1];
    const s2 = signals[i + 2];

    if (remaining === 1) {
      placements.push({ item: items[i], key: s0.key, row: r, col: 0, colSpan: 4, rowSpan: 1, variant: "featured" });
      holes.push({ key: `hole-${r}-4`, row: r, col: 4, colSpan: 2, rowSpan: 1 });
      i += 1;
      r += 1;
      break;
    }

    if (remaining === 2) {
      if ((s0.textLength ?? 0) > (s1.textLength ?? 0) + 15) {
        placements.push(
          { item: items[i], key: s0.key, row: r, col: 0, colSpan: 4, rowSpan: 1, variant: "featured" },
          { item: items[i + 1], key: s1.key, row: r, col: 4, colSpan: 2, rowSpan: 1, variant: "compact" }
        );
      } else {
        placements.push(
          { item: items[i], key: s0.key, row: r, col: 0, colSpan: 3, rowSpan: 1, variant: "wide" },
          { item: items[i + 1], key: s1.key, row: r, col: 3, colSpan: 3, rowSpan: 1, variant: "wide" }
        );
      }
      i += 2;
      r += 1;
      break;
    }

    const s0Rich = s0.featuredEligible !== false && (s0.richness >= richThreshold || (s0.textLength ?? 0) >= 85);
    const s1Rich = s1.featuredEligible !== false && (s1.richness >= richThreshold || (s1.textLength ?? 0) >= 85);

    const scorePattern = (p: DesktopPattern): number => {
      if (recentPatterns[recentPatterns.length - 1] === p) return -1000;
      if (recentPatterns[recentPatterns.length - 2] === p) return -250;
      if (recentPatterns[recentPatterns.length - 3] === p) return -80;

      const isTall = p === "tall-left" || p === "tall-right";
      const hadTallRecently = recentPatterns.includes("tall-left") || recentPatterns.includes("tall-right");
      if (isTall && hadTallRecently) return -180;
      if (isTall && remaining < 3) return -1000;

      const h = hashKey(`${s0.key}:${r}`);
      let score = h % 17;
      if (p === "4+2") score += s0Rich ? 28 : 5;
      else if (p === "2+4") score += !s0Rich && s1Rich ? 30 : 8;
      else if (p === "3+3") score += Math.abs((s0.textLength ?? 0) - (s1.textLength ?? 0)) < 45 ? 18 : 6;
      else if (p === "2+2+2") score += !s0Rich || (s2 && (s2.textLength ?? 0) < 95) ? 22 : 10;
      else if (p === "tall-left") score += (s0.textLength ?? 0) >= 55 ? 24 : 8;
      else if (p === "tall-right") score += (s2?.textLength ?? 0) >= 55 ? 24 : 8;
      return score;
    };

    const allPatterns: DesktopPattern[] =
      r === 0 ? ["4+2", "3+3", "tall-left", "2+4"] : ["4+2", "2+4", "3+3", "2+2+2", "tall-left", "tall-right"];
    const chosen = allPatterns.reduce((best, curr) => (scorePattern(curr) > scorePattern(best) ? curr : best));

    if (chosen === "4+2") {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 4, rowSpan: 1, variant: "featured" },
        { item: items[i + 1], key: s1.key, row: r, col: 4, colSpan: 2, rowSpan: 1, variant: "compact" }
      );
      i += 2;
      r += 1;
    } else if (chosen === "2+4") {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 2, rowSpan: 1, variant: "compact" },
        { item: items[i + 1], key: s1.key, row: r, col: 2, colSpan: 4, rowSpan: 1, variant: "featured" }
      );
      i += 2;
      r += 1;
    } else if (chosen === "3+3") {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 3, rowSpan: 1, variant: "wide" },
        { item: items[i + 1], key: s1.key, row: r, col: 3, colSpan: 3, rowSpan: 1, variant: "wide" }
      );
      i += 2;
      r += 1;
    } else if (chosen === "tall-left" && s2) {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 2, rowSpan: 2, variant: "tall" },
        { item: items[i + 1], key: s1.key, row: r, col: 2, colSpan: 4, rowSpan: 1, variant: "featured" },
        { item: items[i + 2], key: s2.key, row: r + 1, col: 2, colSpan: 4, rowSpan: 1, variant: "featured" }
      );
      i += 3;
      r += 2;
    } else if (chosen === "tall-right" && s2) {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 4, rowSpan: 1, variant: "featured" },
        { item: items[i + 1], key: s1.key, row: r + 1, col: 0, colSpan: 4, rowSpan: 1, variant: "featured" },
        { item: items[i + 2], key: s2.key, row: r, col: 4, colSpan: 2, rowSpan: 2, variant: "tall" }
      );
      i += 3;
      r += 2;
    } else {
      placements.push(
        { item: items[i], key: s0.key, row: r, col: 0, colSpan: 2, rowSpan: 1, variant: "compact" },
        { item: items[i + 1], key: s1.key, row: r, col: 2, colSpan: 2, rowSpan: 1, variant: "compact" },
        { item: items[i + 2], key: s2.key, row: r, col: 4, colSpan: 2, rowSpan: 1, variant: "compact" }
      );
      i += 3;
      r += 1;
    }

    recentPatterns.push(chosen);
    if (recentPatterns.length > 3) recentPatterns.shift();
  }

  return { placements, holes, totalRows: r };
}

export function BentoFillerCard({ index }: { index: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full min-h-[120px] rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden select-none"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            index % 2 === 0
              ? "radial-gradient(110% 90% at 85% 20%, rgba(234, 88, 12, 0.16) 0%, transparent 65%)"
              : "radial-gradient(110% 90% at 20% 80%, rgba(92, 169, 4, 0.15) 0%, transparent 65%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 200" preserveAspectRatio="none">
        <path d="M0,125 C95,75 185,165 295,98 C345,68 378,86 400,74 L400,200 L0,200 Z" fill="rgba(234, 88, 12, 0.08)" />
        <path d="M0,148 C115,112 215,172 400,122" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export interface DynamicBentoGridProps<T> {
  items: T[];
  getSignal: (item: T, index: number) => BentoSignal;
  renderItem: (placement: BentoPlacement<T>, index: number) => React.ReactNode;
  className?: string;
}

export function DynamicBentoGrid<T>({
  items,
  getSignal,
  renderItem,
  className = "",
}: DynamicBentoGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState<number>(6);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateCols = (width: number) => {
      if (width < 520) setCols(1);
      else if (width < 820) setCols(4);
      else setCols(6);
    };

    updateCols(el.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) updateCols(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { placements, holes } = useMemo(
    () => computeBentoLayout(items, getSignal, cols),
    [items, getSignal, cols]
  );

  return (
    <div
      ref={containerRef}
      className={cn("grid gap-3.5 sm:gap-4", className)}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridAutoRows: "auto",
      }}
    >
      {placements.map((placement, idx) => (
        <motion.div
          key={placement.key}
          layout="position"
          initial={{ opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, delay: Math.min(idx * 0.015, 0.2), ease: SMOOTH_EASE }}
          style={
            cols > 1
              ? {
                  gridColumn: `${placement.col + 1} / span ${placement.colSpan}`,
                  gridRow: `${placement.row + 1} / span ${placement.rowSpan}`,
                }
              : undefined
          }
          className="flex flex-col min-w-0 h-full"
        >
          {renderItem(placement, idx)}
        </motion.div>
      ))}

      {holes.map((hole, idx) => (
        <motion.div
          key={hole.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.06, ease: SMOOTH_EASE }}
          style={{
            gridColumn: `${hole.col + 1} / span ${hole.colSpan}`,
            gridRow: `${hole.row + 1} / span ${hole.rowSpan}`,
          }}
          className="flex flex-col min-w-0 h-full"
        >
          <BentoFillerCard index={idx} />
        </motion.div>
      ))}
    </div>
  );
}

export default DynamicBentoGrid;

