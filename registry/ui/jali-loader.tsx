"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export interface JaliLoaderProps {
  className?: string;
  size?: number;
  label?: string;
  accentColor?: string;
}

export function JaliLoader({
  className = "w-8 h-8",
  size,
  label,
  accentColor = "#E85D2A",
}: JaliLoaderProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const m1Id = `jali-load-m1-${uid}`;
  const m2Id = `jali-load-m2-${uid}`;

  return (
    <span className="inline-flex flex-col items-center justify-center gap-2 select-none pointer-events-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        role="status"
        aria-label={label || "Loading"}
        width={size}
        height={size}
        className={cn(className, "shrink-0 text-[var(--text-primary)]")}
      >
        <style>{`
          .jali-trace-a-${uid} {
            stroke-dasharray: 36 75;
            stroke-linecap: round;
            animation: jali-orbit-a-${uid} 1.6s linear infinite;
          }
          .jali-trace-b-${uid} {
            stroke-dasharray: 36 75;
            stroke-linecap: round;
            animation: jali-orbit-b-${uid} 1.6s linear infinite;
          }
          .jali-bindu-${uid} {
            transform-box: fill-box;
            transform-origin: center;
            animation: jali-bindu-step-${uid} 1.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          @keyframes jali-orbit-a-${uid} {
            from { stroke-dashoffset: 0; }
            to   { stroke-dashoffset: -111; }
          }
          @keyframes jali-orbit-b-${uid} {
            from { stroke-dashoffset: 0; }
            to   { stroke-dashoffset: 111; }
          }
          @keyframes jali-bindu-step-${uid} {
            0%   { transform: rotate(0deg) scale(1); }
            25%  { transform: rotate(0deg) scale(1.16); }
            50%  { transform: rotate(90deg) scale(1); }
            75%  { transform: rotate(90deg) scale(1.16); }
            100% { transform: rotate(180deg) scale(1); }
          }
        `}</style>
        <defs>
          <mask id={m1Id} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
            <rect width="64" height="64" fill="white" />
            <circle cx="17.86" cy="32" r="4.4" fill="black" />
            <circle cx="46.14" cy="32" r="4.4" fill="black" />
          </mask>
          <mask id={m2Id} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
            <rect width="64" height="64" fill="white" />
            <circle cx="32" cy="17.86" r="4.4" fill="black" />
            <circle cx="32" cy="46.14" r="4.4" fill="black" />
          </mask>
        </defs>

        <g mask={`url(#${m1Id})`} opacity="0.28">
          <rect x="10" y="22" width="44" height="20" rx="10" transform="rotate(45 32 32)" stroke="currentColor" strokeWidth="2.6" />
        </g>
        <g mask={`url(#${m2Id})`} opacity="0.28">
          <rect x="10" y="22" width="44" height="20" rx="10" transform="rotate(-45 32 32)" stroke="currentColor" strokeWidth="2.6" />
        </g>

        <g mask={`url(#${m1Id})`}>
          <rect className={`jali-trace-a-${uid}`} x="10" y="22" width="44" height="20" rx="10" transform="rotate(45 32 32)" stroke={accentColor} strokeWidth="3" />
        </g>
        <g mask={`url(#${m2Id})`}>
          <rect className={`jali-trace-b-${uid}`} x="10" y="22" width="44" height="20" rx="10" transform="rotate(-45 32 32)" stroke={accentColor} strokeWidth="3" />
        </g>

        <path className={`jali-bindu-${uid}`} d="M 32 26.5 L 37.5 32 L 32 37.5 L 26.5 32 Z" fill={accentColor} />
      </svg>
      {label && <span className="font-mono text-xs text-[var(--text-muted)]">{label}</span>}
    </span>
  );
}

export const SpliceLoader = JaliLoader;
export default JaliLoader;

