"use client";

import React from "react";
import { cn } from "../lib/utils";

export function GrainNoiseOverlay({ opacity = 0.18 }: { opacity?: number }) {
  return (
    <div
      className="absolute inset-0 pointer-events-none mix-blend-overlay z-10"
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        backgroundRepeat: "repeat",
      }}
      aria-hidden="true"
    />
  );
}

export function SearchGlobeEmblem({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={cn(className, "drop-shadow-sm")}>
      <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
      <circle cx="32" cy="32" r="20" stroke="currentColor" strokeWidth="2.5" opacity="0.9" />
      <ellipse cx="32" cy="32" rx="9" ry="20" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
      <line x1="12" y1="32" x2="52" y2="32" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
      <polygon points="32,27 35,32 32,37 29,32" fill="#E85D2A" />
    </svg>
  );
}

export function LotusBlossomEmblem({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={cn(className, "drop-shadow-sm")}>
      <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
      <path d="M32 44C20 43 12 36 10 27C17 26 25 32 32 44Z" fill="currentColor" opacity="0.65" />
      <path d="M32 44C44 43 52 36 54 27C47 26 39 32 32 44Z" fill="currentColor" opacity="0.65" />
      <path d="M32 44C24 40 18 32 17 23C24 25 29 32 32 44Z" fill="currentColor" opacity="0.85" />
      <path d="M32 44C40 40 46 32 47 23C40 25 35 32 32 44Z" fill="currentColor" opacity="0.85" />
      <path d="M32 15C36 23 37 34 32 44C27 34 28 23 32 15Z" fill="#E85D2A" />
      <circle cx="32" cy="48" r="2.5" fill="#E85D2A" />
    </svg>
  );
}

export function ShieldIsolateEmblem({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={cn(className, "drop-shadow-sm")}>
      <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
      <path d="M32 13C44 13 49 19 49 30C49 41 39 49 32 53C25 49 15 41 15 30C15 19 20 13 32 13Z" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.6" />
      <path d="M26 31.5L30 35.5L38 27.5" stroke="#2EB67D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function JaliMarkEmblem({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className}>
      <g transform="rotate(45 32 32)">
        <path d="M 47.40 21.5 L 49.5 21.5 A 10.5 10.5 0 0 1 49.5 42.5 L 26.40 42.5" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 16.60 42.5 L 14.5 42.5 A 10.5 10.5 0 0 1 14.5 21.5 L 37.60 21.5" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <g transform="rotate(-45 32 32)">
        <path d="M 47.40 21.5 L 49.5 21.5 A 10.5 10.5 0 0 1 49.5 42.5 L 26.40 42.5" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 16.60 42.5 L 14.5 42.5 A 10.5 10.5 0 0 1 14.5 21.5 L 37.60 21.5" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <path d="M 32 26.80 L 37.20 32 L 32 37.20 L 26.80 32 Z" fill="#E85D2A" />
    </svg>
  );
}

export function YantraSearchReticle({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <polygon points="16,8 24,16 16,24 8,16" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <circle cx="16" cy="16" r="2" fill="#E85D2A" />
      <line x1="16" y1="2" x2="16" y2="5" stroke="currentColor" strokeWidth="1" />
      <line x1="16" y1="27" x2="16" y2="30" stroke="currentColor" strokeWidth="1" />
      <line x1="2" y1="16" x2="5" y2="16" stroke="currentColor" strokeWidth="1" />
      <line x1="27" y1="16" x2="30" y2="16" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function FourPointSparkle({ className = "w-6 h-6 text-[#E85D2A]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={cn(className, "shrink-0")}>
      <path d="M10 0L11.8 6.8L18.6 8.6L11.8 10.4L10 17.2L8.2 10.4L1.4 8.6L8.2 6.8L10 0Z" />
    </svg>
  );
}

export function ArtisanalEmblemsShowcase({ variant = "grid" }: { variant?: "grid" | "lotus" | "globe" | "shield" }) {
  const items = [
    { id: "lotus", label: "Lotus Blossom", node: <LotusBlossomEmblem className="w-12 h-12" /> },
    { id: "globe", label: "Search Reticle", node: <SearchGlobeEmblem className="w-12 h-12" /> },
    { id: "shield", label: "Shield Isolate", node: <ShieldIsolateEmblem className="w-12 h-12" /> },
    { id: "jali", label: "Jali Mark", node: <JaliMarkEmblem className="w-12 h-12" /> },
    { id: "yantra", label: "Yantra Crosshair", node: <YantraSearchReticle className="w-10 h-10" /> },
    { id: "sparkle", label: "Bindu Sparkle", node: <FourPointSparkle className="w-8 h-8 text-[#E85D2A]" /> },
  ];

  const displayed = variant === "grid" ? items : items.filter((item) => item.id === variant);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-lg">
      {displayed.map((it) => (
        <div
          key={it.id}
          className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[#E85D2A]/50 transition"
        >
          {it.node}
          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{it.label}</span>
        </div>
      ))}
    </div>
  );
}

export default ArtisanalEmblemsShowcase;

