"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export function HeroLotusStar({ className = "w-12 h-12" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <span className={cn("inline-flex items-center justify-center shrink-0 select-none", className)}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" role="img" aria-label="Indian Lotus Star" className="w-full h-full text-current">
        <style>{`
          .star-spin-${uid} {
            transform-origin: 32px 32px;
            animation: starSpin-${uid} 38s linear infinite;
          }
          @keyframes starSpin-${uid} {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
        <g className={`star-spin-${uid}`}>
          <path d="M 32 8 C 35.8 20, 35.8 24, 32 32 C 28.2 24, 28.2 20, 32 8 Z" fill="currentColor" opacity="0.9" />
          <path d="M 32 56 C 35.8 44, 35.8 40, 32 32 C 28.2 40, 28.2 44, 32 56 Z" fill="currentColor" opacity="0.9" />
          <path d="M 8 32 C 20 28.2, 24 28.2, 32 32 C 24 35.8, 20 35.8, 8 32 Z" fill="currentColor" opacity="0.9" />
          <path d="M 56 32 C 44 28.2, 40 28.2, 32 32 C 40 35.8, 44 35.8, 56 32 Z" fill="currentColor" opacity="0.9" />
          <g transform="rotate(45 32 32)" opacity="0.75">
            <path d="M 32 16 C 34.8 24, 34.8 26, 32 32 C 29.2 26, 29.2 24, 32 16 Z" fill="currentColor" />
            <path d="M 32 48 C 34.8 40, 34.8 38, 32 32 C 29.2 38, 29.2 40, 32 48 Z" fill="currentColor" />
            <path d="M 16 32 C 24 29.2, 26 29.2, 32 32 C 26 34.8, 24 34.8, 16 32 Z" fill="currentColor" />
            <path d="M 48 32 C 40 29.2, 38 29.2, 32 32 C 38 34.8, 40 34.8, 48 32 Z" fill="currentColor" />
          </g>
          <circle cx="32" cy="32" r="3.6" fill="#E85D2A" />
        </g>
      </svg>
    </span>
  );
}

const DOME_CENTERS = [
  [237.5, 323.3],
  [247.3, 289.4],
  [264.2, 258.3],
  [287.3, 231.5],
  [315.6, 210.2],
  [347.7, 195.5],
  [382.3, 188.0],
  [417.7, 188.0],
  [452.3, 195.5],
  [484.4, 210.2],
  [512.7, 231.5],
  [535.8, 258.3],
  [552.7, 289.4],
  [562.5, 323.3],
];

export function HeroLotusDome({ className = "w-full" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className={cn("pointer-events-none select-none overflow-hidden", className)}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" fill="none" role="img" aria-label="Hero Spirograph Lotus Dome" className="w-full h-auto text-current">
        <style>{`
          .dm-trace-${uid} {
            stroke-dasharray: 180 840;
            stroke-linecap: round;
            stroke-dashoffset: 1020;
            opacity: 0;
            animation: dmTrace-${uid} 6.4s linear infinite;
          }
          @keyframes dmTrace-${uid} {
            0% { stroke-dashoffset: 1020; opacity: 0.15; }
            30%, 70% { opacity: 0.60; }
            100% { stroke-dashoffset: 0; opacity: 0.15; }
          }
        `}</style>
        <defs>
          <linearGradient id={`dm-fade-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" />
            <stop offset="60%" stopColor="white" />
            <stop offset="85%" stopColor="white" stopOpacity="0.35" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={`dm-fade-mask-${uid}`}>
            <rect x="0" y="0" width="800" height="320" fill={`url(#dm-fade-grad-${uid})`} />
          </mask>
        </defs>
        <g mask={`url(#dm-fade-mask-${uid})`}>
          <g stroke="currentColor" strokeWidth="0.85" opacity="0.22">
            {DOME_CENTERS.map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="162" />
            ))}
          </g>
          <g stroke="currentColor" strokeWidth="1.1">
            {DOME_CENTERS.map(([cx, cy], idx) => (
              <circle key={idx} className={`dm-trace-${uid}`} cx={cx} cy={cy} r="162" style={{ animationDelay: `${(idx * 0.28).toFixed(2)}s` }} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}

export default HeroLotusDome;

