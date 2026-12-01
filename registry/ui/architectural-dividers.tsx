"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export function JaliDivider({ className = "w-full my-6" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden pointer-events-none select-none", className)}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 44" fill="none" role="img" aria-label="Jali Section Divider" className="w-full max-w-5xl h-8 text-current opacity-75">
        <style>{`
          .jd-rail-${uid} { animation: jdRailGlow-${uid} 4s ease-in-out infinite alternate; }
          .jd-bindu-${uid} { transform-origin: 400px 22px; animation: jdBinduPulse-${uid} 3.6s ease-in-out infinite; }
          @keyframes jdRailGlow-${uid} { 0% { opacity: 0.35; } 100% { opacity: 0.7; } }
          @keyframes jdBinduPulse-${uid} { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.25); } }
        `}</style>
        <line x1="32" y1="22" x2="364" y2="22" stroke="currentColor" strokeWidth="1" className={`jd-rail-${uid}`} />
        <line x1="436" y1="22" x2="768" y2="22" stroke="currentColor" strokeWidth="1" className={`jd-rail-${uid}`} />
        <polygon points="20,22 26,17 32,22 26,27" stroke="currentColor" strokeWidth="1.15" fill="none" opacity="0.65" />
        <polygon points="768,22 774,17 780,22 774,27" stroke="currentColor" strokeWidth="1.15" fill="none" opacity="0.65" />
        <polygon points="364,22 374,14 384,22 374,30" stroke="currentColor" strokeWidth="1.25" fill="none" />
        <polygon points="384,22 400,8 416,22 400,36" stroke="currentColor" strokeWidth="1.35" fill="none" />
        <polygon points="392,22 400,14 408,22 400,30" stroke="#E85D2A" strokeWidth="1.1" fill="none" opacity="0.8" />
        <polygon points="416,22 426,14 436,22 426,30" stroke="currentColor" strokeWidth="1.25" fill="none" />
        <circle className={`jd-bindu-${uid}`} cx="400" cy="22" r="3" fill="#E85D2A" />
      </svg>
    </div>
  );
}

export function JharokhaMeridianDivider({ className = "w-full my-6" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg aria-hidden="true" className={cn("w-full h-auto text-[var(--border-hover)]", className)} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 64" width="1200" height="64" fill="none">
      <defs>
        <linearGradient id={`jm-fade-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="8%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="92%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={`jm-mask-${uid}`}>
          <rect x="0" y="0" width="1200" height="64" fill={`url(#jm-fade-${uid})`} />
        </mask>
      </defs>
      <g mask={`url(#jm-mask-${uid})`}>
        <path d="M0 38 H484 C500 38 510 26 526 26 C540 26 548 31 560 31 C574 31 588 18 600 8 C612 18 626 31 640 31 C652 31 660 26 674 26 C690 26 700 38 716 38 H1200" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="518" y1="50" x2="682" y2="50" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
        <line x1="120" y1="34" x2="120" y2="42" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="1080" y1="34" x2="1080" y2="42" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <polygon points="456,34 460,38 456,42 452,38" stroke="currentColor" strokeWidth="1" fill="none" />
        <polygon points="744,34 748,38 744,42 740,38" stroke="currentColor" strokeWidth="1" fill="none" />
        <g transform="translate(600, 36)">
          <path d="M0 -13 L2.2 -3.4 L10 -10 L3.4 -2.2 L13 0 L3.4 2.2 L10 10 L2.2 3.4 L0 13 L-2.2 3.4 L-10 10 L-3.4 2.2 L-13 0 L-3.4 -2.2 L-10 -10 L-2.2 -3.4 Z" stroke="currentColor" strokeWidth="1" fill="none" />
          <circle cx="0" cy="0" r="2.6" fill="#EA580C" />
        </g>
      </g>
    </svg>
  );
}

export function KolamKnotDivider({ className = "w-full my-6" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg aria-hidden="true" className={cn("w-full h-auto text-[var(--border-hover)]", className)} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 56" width="1200" height="56" fill="none">
      <style>{`
        .kk-loop-${uid} { stroke-dasharray: 168; stroke-dashoffset: 168; animation: kkDraw-${uid} 5.5s cubic-bezier(0.22,1,0.36,1) infinite; }
        .kk-bindu-${uid} { transform-origin: 600px 28px; animation: kkPulse-${uid} 5.5s ease-in-out infinite; }
        @keyframes kkDraw-${uid} {
          0% { stroke-dashoffset: 168; opacity: 0.35; }
          38%, 82% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -168; opacity: 0.35; }
        }
        @keyframes kkPulse-${uid} {
          0%, 100% { transform: scale(0.85); opacity: 0.7; }
          45%, 65% { transform: scale(1.18); opacity: 1; }
        }
      `}</style>
      <defs>
        <linearGradient id={`kk-fade-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="10%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="90%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={`kk-mask-${uid}`}>
          <rect x="0" y="0" width="1200" height="56" fill={`url(#kk-fade-${uid})`} />
        </mask>
      </defs>
      <g mask={`url(#kk-mask-${uid})`}>
        <path d="M0 28 H544 L550 24 H558" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M1200 28 H656 L650 32 H642" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="160" y1="24" x2="160" y2="32" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="1040" y1="24" x2="1040" y2="32" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </g>
      <path d="M570 28 C570 14 588 14 600 28 C612 42 630 42 630 28 C630 14 612 14 600 28 C588 42 570 42 570 28 Z" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.35" fill="none" />
      <path className={`kk-loop-${uid}`} d="M570 28 C570 14 588 14 600 28 C612 42 630 42 630 28 C630 14 612 14 600 28 C588 42 570 42 570 28 Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" fill="none" />
      <path d="M600 10 C610 10 610 20 600 28 C590 36 590 46 600 46 C610 46 610 36 600 28 C590 20 590 10 600 10 Z" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.7" fill="none" />
      <polygon className={`kk-bindu-${uid}`} points="600,24.2 603.8,28 600,31.8 596.2,28" fill="#EA580C" />
    </svg>
  );
}

export type ArchitecturalDividerVariant = "jali-lattice" | "jharokha-meridian" | "kolam-knot";

export function ArchitecturalDivider({
  variant = "jali-lattice",
  className,
}: {
  variant?: ArchitecturalDividerVariant;
  className?: string;
}) {
  if (variant === "jharokha-meridian") return <JharokhaMeridianDivider className={className} />;
  if (variant === "kolam-knot") return <KolamKnotDivider className={className} />;
  return <JaliDivider className={className} />;
}

export default ArchitecturalDivider;

