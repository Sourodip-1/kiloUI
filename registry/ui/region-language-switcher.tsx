"use client";

import React, { useState, useEffect, useRef } from "react";
import { Globe, Check } from "lucide-react";
import { cn } from "../lib/utils";

export interface LocaleOption {
  code: string;
  label: string;
  flag: string;
  region: string;
}

export const SUPPORTED_LOCALES: LocaleOption[] = [
  { code: "en", label: "English (US)", flag: "US", region: "Americas" },
  { code: "es", label: "Español", flag: "ES", region: "Europe / Latin America" },
  { code: "ja", label: "日本語", flag: "JP", region: "Asia-Pacific" },
  { code: "de", label: "Deutsch", flag: "DE", region: "Europe" },
  { code: "fr", label: "Français", flag: "FR", region: "Europe" },
  { code: "hi", label: "हिन्दी", flag: "IN", region: "South Asia" },
];

export interface RegionLanguageSwitcherProps {
  value?: string;
  onChange?: (code: string) => void;
  locales?: LocaleOption[];
  storageKey?: string;
  placement?: "top" | "bottom";
  className?: string;
}

export function RegionLanguageSwitcher({
  value,
  onChange,
  locales = SUPPORTED_LOCALES,
  storageKey = "kilo_locale",
  placement = "bottom",
  className,
}: RegionLanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalLocale, setInternalLocale] = useState("en");
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLocale = value ?? internalLocale;

  useEffect(() => {
    if (value) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored && locales.some((l) => l.code === stored)) {
        setInternalLocale(stored);
      }
    } catch {
      // ignore storage errors
    }
  }, [locales, storageKey, value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSelectLocale = (code: string) => {
    if (!value) {
      setInternalLocale(code);
      try {
        localStorage.setItem(storageKey, code);
      } catch {
        // ignore
      }
    }
    onChange?.(code);
    setIsOpen(false);
  };

  const activeLang = locales.find((l) => l.code === currentLocale) || locales[0];

  return (
    <div ref={containerRef} className={cn("relative inline-block text-left", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
        title="Change Region & Language"
      >
        <Globe className="w-3.5 h-3.5 text-[#E85D2A]" />
        <span>{activeLang.label}</span>
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute right-0 w-60 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1.5 shadow-xl z-50 font-mono text-xs",
            placement === "top" ? "bottom-full mb-2" : "top-full mt-2"
          )}
        >
          <div className="px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)] mb-1">
            Select Region &amp; Language
          </div>
          {locales.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => handleSelectLocale(l.code)}
              className={cn(
                "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition cursor-pointer",
                currentLocale === l.code
                  ? "bg-[#E85D2A]/10 text-[#E85D2A] font-bold"
                  : "text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
              )}
            >
              <div className="min-w-0">
                <div>{l.label}</div>
                <div className="text-[10px] text-[var(--text-muted)] font-normal">{l.region}</div>
              </div>
              {currentLocale === l.code && <Check className="w-3.5 h-3.5 text-[#E85D2A] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default RegionLanguageSwitcher;

