"use client";

import * as React from "react";
import { Check, Copy, CreditCard, RotateCw } from "lucide-react";

export type SpecularCardVariant = "obsidian" | "silver";

export interface SpecularFlipCardProps {
  /** Card finish variant ("obsidian" or "silver"). */
  variant?: SpecularCardVariant;
  /** Surrounding container theme ("dark" | "light"). */
  theme?: "dark" | "light";
  /** Cardholder display name. */
  cardholder?: string;
  /** Last four digits shown on the front face. */
  lastFour?: string;
  /** Expiry label. */
  expiry?: string;
  /** Tier eyebrow label. */
  tierLabel?: string;
  /** Optional callback fired when the card flips. */
  onFlip?: (flipped: boolean) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

/**
 * SpecularFlipCard — 3D perspective tilt + dynamic cursor specular sheen + 180° flip.
 * Hovering tilts the card and moves the specular highlight across both faces;
 * clicking flips in 3D to reveal and copy credentials.
 */
export function SpecularFlipCard({
  variant = "obsidian",
  theme = "dark",
  cardholder = "A. VERMA · TEAM ADMIN",
  lastFour = "8842",
  expiry = "09/29",
  tierLabel = "STUDIO BLACK",
  onFlip,
  className = "",
}: SpecularFlipCardProps) {
  const isDark = theme === "dark";
  const isObsidian = variant === "obsidian";
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [flipped, setFlipped] = React.useState(false);
  const [copiedNum, setCopiedNum] = React.useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleToggleFlip = () => {
    setFlipped((prev) => {
      const next = !prev;
      onFlip?.(next);
      return next;
    });
  };

  const handleCopyNumber = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard?.writeText(`4921 8042 3319 ${lastFour}`);
    } catch {
      // ignore
    }
    setCopiedNum(true);
    window.setTimeout(() => setCopiedNum(false), 1600);
  };

  return (
    <div
      className={`relative w-full rounded-[24px] p-6 flex flex-col justify-between gap-4 overflow-hidden border ${
        isDark
          ? "bg-[#111216] text-zinc-100 border-white/[0.08] shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
          : "bg-white text-zinc-900 border-zinc-200/90 shadow-[0_14px_34px_rgba(15,23,42,0.06)]"
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-amber-500">
            <CreditCard className="w-3.5 h-3.5" />
            3D Specular Tilt
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Interactive Flip Pass
          </h3>
        </div>
        <span
          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-400"
              : "border-zinc-200 bg-zinc-50 text-zinc-500"
          }`}
        >
          {flipped ? "Back" : "Front"}
        </span>
      </div>

      {/* 3D Perspective Stage */}
      <div
        style={{ perspective: 1000 }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={handleToggleFlip}
        className="h-40 w-full cursor-pointer select-none"
      >
        <div
          className="relative w-full h-full"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.rx}deg) rotateY(${
              tilt.ry + (flipped ? 180 : 0)
            }deg)`,
            transition:
              tilt.rx === 0 && tilt.ry === 0
                ? "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 130ms ease-out",
          }}
        >
          {/* FRONT FACE */}
          <div
            className={`absolute inset-0 rounded-2xl p-5 flex flex-col justify-between overflow-hidden border shadow-xl ${
              isObsidian
                ? "text-white border-white/15"
                : "text-zinc-900 border-zinc-300"
            }`}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(1px)",
              background: isObsidian
                ? "linear-gradient(135deg, #1e1b2e 0%, #11131a 52%, #090a0f 100%)"
                : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 55%, #cbd5e1 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isObsidian
                  ? `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.22) 0%, rgba(255,255,255,0.08) 28%, transparent 62%)`
                  : `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 32%, transparent 65%)`,
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span
                className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                  isObsidian ? "text-amber-300" : "text-zinc-700"
                }`}
              >
                {tierLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-mono ${
                  isObsidian ? "text-zinc-400" : "text-zinc-600"
                }`}
              >
                <RotateCw className="w-3 h-3" />
                FLIP
              </span>
            </div>

            <div
              className={`relative z-10 font-mono text-base sm:text-lg tracking-[0.16em] ${
                isObsidian ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              4921 •••• •••• {lastFour}
            </div>

            <div
              className={`relative z-10 flex items-center justify-between text-[11px] ${
                isObsidian ? "text-zinc-400" : "text-zinc-600"
              }`}
            >
              <span>{cardholder}</span>
              <span
                className={`font-mono ${
                  isObsidian ? "text-zinc-200" : "text-zinc-900 font-semibold"
                }`}
              >
                {expiry}
              </span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className={`absolute inset-0 rounded-2xl p-5 flex flex-col justify-between overflow-hidden border shadow-xl ${
              isObsidian
                ? "text-white border-white/15"
                : "text-zinc-900 border-zinc-300"
            }`}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(1px)",
              background: isObsidian
                ? "linear-gradient(135deg, #101218 0%, #191c26 100%)"
                : "linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isObsidian
                  ? `radial-gradient(circle at ${100 - tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.16) 0%, transparent 60%)`
                  : `radial-gradient(circle at ${100 - tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65) 0%, transparent 60%)`,
              }}
            />

            <div
              className={`relative z-10 h-7 -mx-5 mt-1 ${
                isObsidian ? "bg-black/70" : "bg-zinc-900/85"
              }`}
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div>
                <div
                  className={`text-[10px] uppercase tracking-wider ${
                    isObsidian ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  Security Code
                </div>
                <div
                  className={`font-mono text-sm font-semibold ${
                    isObsidian ? "text-amber-300" : "text-zinc-900"
                  }`}
                >
                  CVV 842
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyNumber}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isObsidian
                    ? "bg-white/10 hover:bg-white/20 text-white"
                    : "bg-zinc-900 hover:bg-zinc-800 text-white"
                }`}
              >
                {copiedNum ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Card</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs opacity-75">
        <span>Hover for specular tilt. Click to flip credentials.</span>
        <span className="font-mono text-[10px] uppercase tracking-wider shrink-0">
          3D FLIP
        </span>
      </div>
    </div>
  );
}
