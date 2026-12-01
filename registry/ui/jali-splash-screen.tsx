"use client";

import React, { useState, useEffect, useId } from "react";
import { RotateCcw, X } from "lucide-react";
import { cn } from "../lib/utils";

export interface JaliSplashScreenProps {
  brandName?: string;
  subLabel?: string;
  displayDuration?: number;
  fadeDuration?: number;
  onComplete?: () => void;
  contained?: boolean;
  className?: string;
}

export function JaliSplashSvg({
  brandName = "kilo/ui",
  subLabel = "DESIGN SYSTEM",
  className = "w-full h-auto max-w-[380px]",
}: {
  brandName?: string;
  subLabel?: string;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `splash-word-clip-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 280 80"
      fill="none"
      role="img"
      aria-label={`${brandName} ${subLabel}`}
      className={cn(className, "text-[var(--text-primary)]")}
    >
      <style>{`
        .sp-bindu-${uid} {
          transform-box: fill-box;
          transform-origin: center;
          animation: sp-bindu-in-${uid} 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0s both;
        }
        .sp-loop-1-${uid} {
          stroke-dasharray: 111;
          stroke-dashoffset: 111;
          stroke-linecap: round;
          animation: sp-draw-${uid} 0.64s cubic-bezier(0.22, 1, 0.36, 1) 0.22s both;
        }
        .sp-loop-2-${uid} {
          stroke-dasharray: 111;
          stroke-dashoffset: 111;
          stroke-linecap: round;
          animation: sp-draw-${uid} 0.64s cubic-bezier(0.22, 1, 0.36, 1) 0.31s both;
        }
        .sp-divider-${uid} {
          transform-origin: 82px 16px;
          animation: sp-divider-in-${uid} 0.40s cubic-bezier(0.22, 1, 0.36, 1) 0.75s both;
        }
        .sp-wordmark-${uid} {
          animation: sp-word-up-${uid} 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.85s both;
        }
        .sp-sublabel-${uid} {
          animation: sp-sub-in-${uid} 0.50s cubic-bezier(0.22, 1, 0.36, 1) 1.05s both;
        }
        @keyframes sp-bindu-in-${uid} {
          0%   { opacity: 0; transform: scale(0) rotate(45deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes sp-draw-${uid} {
          0%   { stroke-dashoffset: 111; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes sp-divider-in-${uid} {
          0%   { transform: scaleY(0); opacity: 0; }
          100% { transform: scaleY(1); opacity: 0.25; }
        }
        @keyframes sp-word-up-${uid} {
          0%   { transform: translateY(24px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes sp-sub-in-${uid} {
          0%   { transform: translateY(6px); opacity: 0; }
          100% { transform: translateY(0); opacity: 0.65; }
        }
      `}</style>
      <defs>
        <clipPath id={clipId}>
          <rect x="94" y="6" width="180" height="48" />
        </clipPath>
      </defs>

      <g transform="translate(8, 8)">
        <g transform="rotate(45 32 32)">
          <path
            d="M 47.40 21.5 L 49.5 21.5 A 10.5 10.5 0 0 1 49.5 42.5 L 26.40 42.5"
            stroke="currentColor"
            strokeWidth="4.2"
            className={`sp-loop-1-${uid}`}
          />
          <path
            d="M 16.60 42.5 L 14.5 42.5 A 10.5 10.5 0 0 1 14.5 21.5 L 37.60 21.5"
            stroke="currentColor"
            strokeWidth="4.2"
            className={`sp-loop-1-${uid}`}
          />
        </g>
        <g transform="rotate(-45 32 32)">
          <path
            d="M 47.40 21.5 L 49.5 21.5 A 10.5 10.5 0 0 1 49.5 42.5 L 26.40 42.5"
            stroke="currentColor"
            strokeWidth="4.2"
            className={`sp-loop-2-${uid}`}
          />
          <path
            d="M 16.60 42.5 L 14.5 42.5 A 10.5 10.5 0 0 1 14.5 21.5 L 37.60 21.5"
            stroke="currentColor"
            strokeWidth="4.2"
            className={`sp-loop-2-${uid}`}
          />
        </g>
        <path d="M 32 26.80 L 37.20 32 L 32 37.20 L 26.80 32 Z" fill="#E85D2A" className={`sp-bindu-${uid}`} />
      </g>

      <line x1="82" y1="16" x2="82" y2="64" stroke="currentColor" strokeWidth="1" className={`sp-divider-${uid}`} />

      <g clipPath={`url(#${clipId})`}>
        <text
          x="98"
          y="42"
          fill="currentColor"
          fontFamily="var(--font-sans), Inter, sans-serif"
          fontSize="28"
          fontWeight="600"
          letterSpacing="-0.03em"
          className={`sp-wordmark-${uid}`}
        >
          {brandName}
        </text>
      </g>

      <text
        x="99"
        y="58"
        fill="currentColor"
        fontFamily="var(--font-mono), monospace"
        fontSize="8.5"
        letterSpacing="0.18em"
        className={`sp-sublabel-${uid}`}
      >
        {subLabel}
      </text>
    </svg>
  );
}

export function JaliSplashScreen({
  brandName = "kilo/ui",
  subLabel = "DESIGN SYSTEM",
  displayDuration = 1850,
  fadeDuration = 550,
  onComplete,
  contained = false,
  className,
}: JaliSplashScreenProps) {
  const [isFading, setIsFading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (contained) return;
    const fadeTimer = setTimeout(() => setIsFading(true), displayDuration);
    const unmountTimer = setTimeout(() => {
      setIsDone(true);
      onComplete?.();
    }, displayDuration + fadeDuration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, [contained, displayDuration, fadeDuration, onComplete, replayKey]);

  const handleSkip = () => {
    if (contained) {
      setReplayKey((k) => k + 1);
      return;
    }
    setIsFading(true);
    setTimeout(() => {
      setIsDone(true);
      onComplete?.();
    }, 200);
  };

  if (isDone && !contained) return null;

  return (
    <div
      onClick={handleSkip}
      className={cn(
        contained
          ? "relative w-full min-h-[260px] rounded-2xl border border-[var(--border)] bg-[var(--bg-main)]"
          : "fixed inset-0 z-50 bg-[var(--bg-main)]",
        "flex items-center justify-center text-[var(--text-primary)] select-none cursor-pointer transition-opacity",
        isFading && !contained ? "opacity-0 pointer-events-none" : "opacity-100",
        className
      )}
      style={{ transitionDuration: `${fadeDuration}ms` }}
      aria-label="Splash Screen"
      role="dialog"
    >
      <div key={replayKey} className="relative z-10 flex flex-col items-center justify-center px-6 py-8">
        <JaliSplashSvg brandName={brandName} subLabel={subLabel} className="w-[260px] sm:w-[320px] h-auto" />
        <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[#E85D2A] transition">
          {contained ? (
            <>
              <RotateCcw className="w-3 h-3" />
              Click to replay intro
            </>
          ) : (
            "Click anywhere to skip"
          )}
        </span>
      </div>
    </div>
  );
}

export function JaliSplashModal({
  isOpen,
  onClose,
  brandName = "kilo/ui",
  subLabel = "DESIGN SYSTEM",
}: {
  isOpen: boolean;
  onClose: () => void;
  brandName?: string;
  subLabel?: string;
}) {
  const [key, setKey] = useState(0);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6" onClick={onClose}>
      <div
        key={key}
        className="relative flex flex-col items-center justify-center p-10 max-w-md w-full rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text-primary)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <JaliSplashSvg brandName={brandName} subLabel={subLabel} className="w-full h-auto max-w-[300px]" />
        <div className="mt-8 flex items-center justify-between w-full border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={() => setKey((p) => p + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-[#E85D2A] border border-[#E85D2A]/40 hover:bg-[#E85D2A]/10 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export const SpliceSplashScreen = JaliSplashScreen;
export default JaliSplashScreen;

