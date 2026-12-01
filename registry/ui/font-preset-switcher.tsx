"use client";

import React, { useState, useEffect, useRef } from "react";
import { Type, Check, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";

export type FontPresetId = "sharp" | "technical" | "utilitarian" | "editorial" | "swiss" | "mono";

export interface FontPreset {
  id: FontPresetId;
  shortLabel: string;
  name: string;
  stack: string;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: "sharp",
    shortLabel: "Sharp",
    name: "01 · Sharp & Modern",
    stack: "Plus Jakarta · Inter · JetBrains Mono",
  },
  {
    id: "technical",
    shortLabel: "Tech",
    name: "02 · High-Craft Technical",
    stack: "Space Grotesk · IBM Plex Sans/Mono",
  },
  {
    id: "utilitarian",
    shortLabel: "CLI",
    name: "03 · Ultra-Utilitarian",
    stack: "Geist Sans · Space Mono",
  },
  {
    id: "editorial",
    shortLabel: "Serif",
    name: "04 · Editorial Serif",
    stack: "Instrument Serif · Plus Jakarta",
  },
  {
    id: "swiss",
    shortLabel: "Swiss",
    name: "05 · Swiss Grotesque",
    stack: "Syne · DM Sans · Fira Code",
  },
  {
    id: "mono",
    shortLabel: "Mono",
    name: "06 · Terminal Mono",
    stack: "JetBrains Mono · Inter",
  },
];

export interface FontPresetSwitcherProps {
  value?: FontPresetId;
  onChange?: (id: FontPresetId) => void;
  presets?: FontPreset[];
  storageKey?: string;
  className?: string;
  compact?: boolean;
}

export function FontPresetSwitcher({
  value,
  onChange,
  presets = FONT_PRESETS,
  storageKey = "kilo-font-preset",
  className,
  compact = false,
}: FontPresetSwitcherProps) {
  const [internalPreset, setInternalPreset] = useState<FontPresetId>("sharp");
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activePreset = value ?? internalPreset;

  useEffect(() => {
    setMounted(true);
    if (!value) {
      try {
        const saved = localStorage.getItem(storageKey) as FontPresetId | null;
        if (saved && presets.some((p) => p.id === saved)) {
          setInternalPreset(saved);
          document.documentElement.setAttribute("data-font", saved);
        }
      } catch {
        // ignore storage access issues
      }
    }

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [presets, storageKey, value]);

  const selectPreset = (id: FontPresetId) => {
    if (!value) {
      setInternalPreset(id);
      document.documentElement.setAttribute("data-font", id);
      try {
        localStorage.setItem(storageKey, id);
      } catch {
        // ignore
      }
    }
    onChange?.(id);
    setIsOpen(false);
  };

  const current = presets.find((p) => p.id === activePreset) || presets[0];

  if (!mounted) {
    return (
      <div className={cn("h-8 w-20 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]", className)} />
    );
  }

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[#E85D2A]/50 text-[11px] font-mono text-[var(--text-primary)] transition cursor-pointer"
        title="Font Preset Switcher"
      >
        <Type className="w-3 h-3 text-[#E85D2A] shrink-0" />
        {!compact && <span className="font-semibold">{current.shortLabel}</span>}
        <ChevronDown className={cn("w-3 h-3 text-[var(--text-muted)] transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1.5 shadow-xl z-50">
          <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)] mb-1">
            Typography Preset
          </div>
          {presets.map((p) => {
            const active = p.id === activePreset;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={cn(
                  "w-full flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition cursor-pointer",
                  active
                    ? "bg-[#E85D2A]/10 text-[#E85D2A]"
                    : "text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                )}
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold truncate">{p.name}</div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] truncate mt-0.5">{p.stack}</div>
                </div>
                {active && <Check className="w-3.5 h-3.5 text-[#E85D2A] shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const DevFontSwitcher = FontPresetSwitcher;
export default FontPresetSwitcher;

