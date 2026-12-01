"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X, RotateCcw } from "lucide-react";
import { cn } from "../lib/utils";

export interface CookieConsentProps {
  title?: string;
  privacyHref?: string;
  cookiesHref?: string;
  storageKey?: string;
  delayMs?: number;
  contained?: boolean;
  onAcceptAll?: () => void;
  onEssentialOnly?: () => void;
  className?: string;
}

export function CookieConsent({
  title = "Privacy & Cookie Preferences",
  privacyHref = "/privacy",
  cookiesHref = "/cookies",
  storageKey = "kilo_cookie_consent",
  delayMs = 900,
  contained = false,
  onAcceptAll,
  onEssentialOnly,
  className,
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(contained);
  const [choice, setChoice] = useState<"all" | "essential" | null>(null);

  useEffect(() => {
    if (contained) return;
    try {
      const consent = localStorage.getItem(storageKey);
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), delayMs);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, [contained, delayMs, storageKey]);

  const handleAcceptAll = () => {
    setChoice("all");
    if (!contained) {
      try {
        localStorage.setItem(storageKey, "all");
      } catch {
        // ignore
      }
    }
    setIsVisible(false);
    onAcceptAll?.();
  };

  const handleEssentialOnly = () => {
    setChoice("essential");
    if (!contained) {
      try {
        localStorage.setItem(storageKey, "essential");
      } catch {
        // ignore
      }
    }
    setIsVisible(false);
    onEssentialOnly?.();
  };

  if (!isVisible && !contained) return null;

  if (!isVisible && contained) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-dashed border-[var(--border)] text-center">
        <span className="font-mono text-xs text-[var(--text-muted)]">
          Preference saved: <strong className="text-[#E85D2A]">{choice === "all" ? "Accept All" : "Essential Only"}</strong>
        </span>
        <button
          type="button"
          onClick={() => setIsVisible(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-mono text-[var(--text-primary)] hover:border-[#E85D2A] transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset Banner
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        contained
          ? "relative w-full max-w-md mx-auto"
          : "fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-4 duration-300",
        className
      )}
    >
      <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/95 backdrop-blur-md shadow-2xl text-[var(--text-primary)] space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cookie className="w-4 h-4 text-[#E85D2A] shrink-0" />
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              {title}
            </h4>
          </div>
          <button
            type="button"
            onClick={handleEssentialOnly}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition p-1 cursor-pointer"
            aria-label="Dismiss cookie banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="font-sans text-xs text-[var(--text-secondary)] leading-relaxed">
          We use essential cookies to remember your session, local workspace configuration, and preferences. Review our{" "}
          <Link href={cookiesHref} className="text-[#E85D2A] underline hover:no-underline font-medium">
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link href={privacyHref} className="text-[#E85D2A] underline hover:no-underline font-medium">
            Privacy Policy
          </Link>
          .
        </p>

        <div className="flex items-center justify-end gap-2 pt-1 font-mono text-xs">
          <button
            type="button"
            onClick={handleEssentialOnly}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={handleAcceptAll}
            className="px-4 py-1.5 rounded-lg border border-[#E85D2A] bg-[#E85D2A] text-white hover:bg-[#D24F1F] transition cursor-pointer font-medium shadow-2xs"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}

export default CookieConsent;

