"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Cpu,
  Layers,
  Bookmark,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  Home,
} from "lucide-react";
import { cn } from "../lib/utils";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export interface DashboardNavSection {
  title: string;
  items: DashboardNavItem[];
}

export const DEFAULT_DASHBOARD_SECTIONS: DashboardNavSection[] = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Overview", href: "#overview", icon: LayoutDashboard },
      { label: "Primitives", href: "#primitives", icon: Cpu, badge: "24" },
      { label: "Bundles", href: "#bundles", icon: Layers },
    ],
  },
  {
    title: "LIBRARY",
    items: [
      { label: "Saved Items", href: "#saved", icon: Bookmark },
      { label: "Analytics", href: "#analytics", icon: BarChart3 },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Settings", href: "#settings", icon: Settings },
      { label: "Security", href: "#security", icon: Shield },
    ],
  },
];

export interface DashboardShellProps {
  brandName?: string;
  sections?: DashboardNavSection[];
  activeHref?: string;
  onNavigate?: (href: string) => void;
  userName?: string;
  userRole?: string;
  defaultCollapsed?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function DashboardShell({
  brandName = "Workspace",
  sections = DEFAULT_DASHBOARD_SECTIONS,
  activeHref = "#overview",
  onNavigate,
  userName = "Alex Rivera",
  userRole = "Pro Plan",
  defaultCollapsed = false,
  children,
  className,
}: DashboardShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [selectedHref, setSelectedHref] = useState(activeHref);

  const currentHref = onNavigate ? activeHref : selectedHref;

  const handleNav = (href: string) => {
    setSelectedHref(href);
    onNavigate?.(href);
    setIsMobileOpen(false);
  };

  return (
    <div
      className={cn(
        "flex h-full min-h-[420px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)]",
        className
      )}
    >
      {/* Sidebar */}
      <aside
        className={cn(
          "relative flex flex-col border-r border-[var(--border)] bg-[var(--bg-sidebar)] transition-all duration-300 shrink-0",
          isCollapsed ? "w-16" : "w-56",
          isMobileOpen ? "fixed inset-y-0 left-0 z-50 w-56 shadow-2xl" : "hidden sm:flex"
        )}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-[var(--border)] shrink-0">
          {!isCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-md bg-[#E85D2A] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                W
              </div>
              <span className="font-mono text-xs font-bold truncate">{brandName}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed((p) => !p)}
            className="hidden sm:flex p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition cursor-pointer ml-auto"
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="sm:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed && (
                <div className="px-2.5 text-[10px] font-mono font-semibold tracking-wider text-[var(--text-muted)] uppercase mb-1.5">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const Icon = item.icon || Home;
                const active = currentHref === item.href;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNav(item.href)}
                    className={cn(
                      "w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-xs font-sans transition cursor-pointer",
                      active
                        ? "bg-[#E85D2A]/12 text-[#E85D2A] font-semibold"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCollapsed && item.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-muted)]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--border)] flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E85D2A] to-[#9A3412] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">{userName}</div>
              <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">{userRole}</div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content + Top Navbar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="sm:hidden p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <span>{brandName}</span>
              <span>/</span>
              <span className="text-[var(--text-primary)] font-medium">{currentHref.replace("#", "")}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-main)] text-[11px] font-mono text-[var(--text-muted)]">
              <Search className="w-3 h-3" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="px-1 rounded bg-[var(--surface-secondary)] text-[9px]">⌘K</kbd>
            </div>
            <Link
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                handleNav("#overview");
              }}
              className="px-2.5 py-1 rounded-full bg-[#E85D2A]/12 text-[#E85D2A] font-mono text-[10px] font-semibold"
            >
              Live
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 overflow-auto">
          {children ?? (
            <div className="h-full min-h-[260px] rounded-xl border border-dashed border-[var(--border)] flex flex-col items-center justify-center text-center p-6 space-y-2">
              <span className="font-mono text-xs font-semibold text-[#E85D2A] uppercase tracking-wider">
                Active Route: {currentHref}
              </span>
              <p className="text-xs text-[var(--text-muted)] max-w-sm">
                Responsive workspace layout with collapsible navigation sections, count badges, and sticky command bar.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default DashboardShell;

