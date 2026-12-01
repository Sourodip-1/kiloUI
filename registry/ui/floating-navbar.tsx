"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";

const rubberySpring = { type: "spring" as const, stiffness: 420, damping: 14, mass: 0.7 };

export interface FloatingNavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface FloatingNavbarProps {
  brand?: React.ReactNode;
  links?: FloatingNavItem[];
  actions?: React.ReactNode;
  scrolled?: boolean;
  contained?: boolean;
  className?: string;
}

const DEFAULT_LINKS: FloatingNavItem[] = [
  { label: "Components", href: "/components", active: true },
  { label: "Shaders", href: "/components?category=Backgrounds+%26+Shaders" },
  { label: "Docs", href: "/overview" },
  { label: "Changelog", href: "/mcp" },
];

export function FloatingNavbar({
  brand,
  links = DEFAULT_LINKS,
  actions,
  scrolled: controlledScrolled,
  contained = false,
  className,
}: FloatingNavbarProps) {
  const [internalScrolled, setInternalScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isScrolled = controlledScrolled ?? internalScrolled;

  useEffect(() => {
    if (contained || controlledScrolled !== undefined) return;
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setInternalScrolled(window.scrollY > 12);
          ticking = false;
        });
        ticking = true;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [contained, controlledScrolled]);

  return (
    <header
      className={cn(
        contained ? "relative w-full" : "fixed top-0 left-0 right-0 z-40 w-full",
        "transform-gpu transition-[background-color,border-color,box-shadow] duration-200 ease-out border-b",
        isScrolled
          ? "border-[var(--border)] bg-[var(--bg-main)]/95 backdrop-blur-md shadow-xs"
          : "border-[var(--border-subtle)] bg-[var(--bg-main)]",
        className
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-7 text-[var(--text-primary)] transition-[padding] duration-200 ease-out",
          isScrolled ? "py-2.5" : "py-3.5"
        )}
      >
        <div className="flex items-center gap-3 shrink-0">
          {brand ?? (
            <Link href="/" className="flex items-center gap-2.5 font-mono text-sm font-bold tracking-tight">
              <span className="h-6 w-6 rounded-md bg-[#E85D2A] text-white flex items-center justify-center text-xs">
                K/
              </span>
              <span>studio/ui</span>
            </Link>
          )}
          <div className={cn("w-px ml-1 hidden sm:block bg-[var(--border)] transition-all duration-300", isScrolled ? "h-5" : "h-6")} />
        </div>

        <nav
          className={cn(
            "hidden md:flex items-center font-sans font-medium transition-all duration-300 text-[var(--text-secondary)]",
            isScrolled ? "gap-6 text-xs" : "gap-7 text-sm"
          )}
        >
          {links.map((item) => (
            <motion.div key={item.label} whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.97 }}>
              <Link
                href={item.href}
                className={cn(
                  "transition-colors hover:text-[var(--text-primary)]",
                  item.active && "text-[var(--text-primary)] font-semibold"
                )}
              >
                {item.label}
              </Link>
            </motion.div>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {actions ?? (
            <Link
              href="/components"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-main)] px-3.5 py-1.5 text-xs font-medium hover:opacity-90 transition"
            >
              <span>Explore</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="md:hidden p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3 space-y-2">
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block py-1.5 text-xs font-mono",
                item.active ? "text-[#E85D2A] font-semibold" : "text-[var(--text-secondary)]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export default FloatingNavbar;

