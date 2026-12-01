"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { cn } from "../lib/utils";

export interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
  storageKey?: string;
  theme?: "dark" | "light";
  onThemeChange?: (theme: "dark" | "light") => void;
}

export function ThemeToggle({
  className = "",
  compact = false,
  storageKey = "theme-mode",
  theme: controlledTheme,
  onThemeChange,
}: ThemeToggleProps) {
  const [internalDark, setInternalDark] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  const isDark = controlledTheme ? controlledTheme === "dark" : internalDark;

  useEffect(() => {
    setMounted(true);
    if (controlledTheme) return;
    try {
      const saved = localStorage.getItem(storageKey);
      const isHtmlDark = document.documentElement.classList.contains("dark");
      if (saved === "dark" || (!saved && isHtmlDark)) {
        setInternalDark(true);
      } else if (saved === "light") {
        setInternalDark(false);
      } else {
        setInternalDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
      }
    } catch {
      // ignore storage access issues
    }
  }, [controlledTheme, storageKey]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const nextMode = nextDark ? "dark" : "light";

    if (!controlledTheme) {
      setInternalDark(nextDark);
      try {
        localStorage.setItem(storageKey, nextMode);
      } catch {
        // ignore
      }
      if (nextDark) {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
      }
    }

    onThemeChange?.(nextMode);
  };

  const sizeClasses = compact ? "w-8 h-8" : "w-9 h-9";
  const iconSizeClasses = compact ? "h-3.5 w-3.5" : "h-4 w-4";

  if (!mounted) {
    return (
      <div
        className={cn(
          sizeClasses,
          "rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] transition-all duration-300 ease-out",
          className
        )}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        sizeClasses,
        "rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[var(--text-primary)] transition-all duration-300 ease-out flex items-center justify-center cursor-pointer active:scale-95",
        className
      )}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label="Toggle Theme"
    >
      {isDark ? (
        <Sun className={cn(iconSizeClasses, "text-[#E85D2A] transition-transform duration-300")} />
      ) : (
        <Moon className={cn(iconSizeClasses, "text-[var(--text-primary)] transition-transform duration-300")} />
      )}
    </button>
  );
}

export default ThemeToggle;

