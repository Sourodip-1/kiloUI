"use client";

import React, { useId } from "react";
import { Compass, TrendingUp, Clock, Grid } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export type MarketplaceTabId = string;

export interface MarketplaceTabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const DEFAULT_MARKETPLACE_TABS: MarketplaceTabItem[] = [
  { id: "discover", label: "Discover", icon: Compass, count: 1028 },
  { id: "trending", label: "Trending", icon: TrendingUp },
  { id: "recent", label: "Recently Added", icon: Clock },
  { id: "categories", label: "Categories", icon: Grid },
];

export const DEFAULT_CATEGORIES = [
  "All",
  "Developer Tools",
  "Payments",
  "Databases",
  "AI & ML",
  "Security",
  "Cloud & Infra",
  "Communication",
];

export interface MarketplaceTabsProps {
  activeTab: string;
  onChange: (tabId: string) => void;
  tabs?: MarketplaceTabItem[];
  className?: string;
}

export function MarketplaceTabs({
  activeTab,
  onChange,
  tabs = DEFAULT_MARKETPLACE_TABS,
  className,
}: MarketplaceTabsProps) {
  const layoutId = `kilo-marketplace-tab-${useId()}`;

  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-1 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1.5 shadow-xs max-w-full",
        className
      )}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative px-3.5 py-1.5 font-sans text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer select-none whitespace-nowrap",
              isActive
                ? "text-[#E85D2A] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-[var(--bg-main)] border border-[var(--border)] shadow-2xs"
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
              />
            )}
            {Icon && <Icon className={cn("relative z-10 w-3.5 h-3.5", isActive && "text-[#E85D2A]")} />}
            <span className="relative z-10">{tab.label}</span>
            {typeof tab.count === "number" && (
              <span className="relative z-10 text-[10px] opacity-75">({tab.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface MarketplaceCategoryFilterProps {
  selectedCategory: string;
  onSelect: (cat: string) => void;
  categories?: string[];
  className?: string;
}

export function MarketplaceCategoryFilter({
  selectedCategory,
  onSelect,
  categories = DEFAULT_CATEGORIES,
  className,
}: MarketplaceCategoryFilterProps) {
  return (
    <div className={cn("flex items-center gap-2 overflow-x-auto pb-1", className)}>
      {categories.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={cn(
              "px-3 py-1.5 rounded-full font-mono text-xs whitespace-nowrap transition-all border cursor-pointer",
              isSelected
                ? "border-[#E85D2A] bg-[#E85D2A]/12 text-[#E85D2A] font-semibold shadow-2xs"
                : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

export default MarketplaceTabs;

