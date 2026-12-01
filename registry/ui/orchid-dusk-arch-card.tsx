"use client";

import React, { useId } from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export interface OrchidDuskArchCardProps {
  className?: string;
  showMandala?: boolean;
  children?: React.ReactNode;
}

export function OrchidDuskArchCard({
  className = "w-full aspect-[4/3.75] max-h-[420px] rounded-[24px] sm:rounded-[32px]",
  showMandala = true,
  children,
}: OrchidDuskArchCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const vigId = `vig-orchid-${uid}`;
  const backId = `arch-back-orchid-${uid}`;
  const frontId = `arch-front-orchid-${uid}`;
  const baseId = `arch-base-orchid-${uid}`;
  const m1Id = `arch-jali-m1-${uid}`;
  const m2Id = `arch-jali-m2-${uid}`;
  const grainId = `grain-orchid-${uid}`;

  return (
    <div
      className={cn(
        "group relative overflow-hidden isolate shadow-[0_20px_64px_-12px_rgba(192,148,232,0.45)] dark:shadow-[0_20px_64px_-12px_rgba(192,148,232,0.3)] hover:shadow-[0_28px_80px_-12px_rgba(192,148,232,0.65)] transition-shadow duration-500 cursor-pointer",
        className
      )}
    >
      <svg viewBox="0 0 400 370" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
        <style>{`
          .arch-trace-a-${uid} {
            stroke-dasharray: 36 75;
            stroke-linecap: round;
            animation: arch-orbit-a-${uid} 5.4s linear infinite;
          }
          .arch-trace-b-${uid} {
            stroke-dasharray: 36 75;
            stroke-linecap: round;
            animation: arch-orbit-b-${uid} 5.4s linear infinite;
          }
          .arch-bindu-${uid} {
            transform-box: fill-box;
            transform-origin: center;
            animation: arch-bindu-step-${uid} 5.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          @keyframes arch-orbit-a-${uid} {
            from { stroke-dashoffset: 0; }
            to   { stroke-dashoffset: -111; }
          }
          @keyframes arch-orbit-b-${uid} {
            from { stroke-dashoffset: 0; }
            to   { stroke-dashoffset: 111; }
          }
          @keyframes arch-bindu-step-${uid} {
            0%   { transform: rotate(0deg) scale(1); }
            25%  { transform: rotate(0deg) scale(1.2); }
            50%  { transform: rotate(90deg) scale(1); }
            75%  { transform: rotate(90deg) scale(1.2); }
            100% { transform: rotate(180deg) scale(1); }
          }
        `}</style>
        <defs>
          <radialGradient id={vigId} cx="50%" cy="36%" r="76%" fx="50%" fy="34%">
            <stop offset="0%" stopColor="#FBF4FE" />
            <stop offset="52%" stopColor="#DFC5F5" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#BE94E8" />
          </radialGradient>

          <linearGradient id={backId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#9B62D4" stopOpacity="0.94" />
            <stop offset="50%" stopColor="#BD92E8" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#EADBF9" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id={frontId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#8E52CD" stopOpacity="0.96" />
            <stop offset="62%" stopColor="#DCBFFA" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FAF5FE" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id={baseId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#8E52CD" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#DCBFFA" stopOpacity="0.1" />
          </linearGradient>

          <mask id={m1Id} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
            <rect width="64" height="64" fill="white" />
            <circle cx="17.86" cy="32" r="4.6" fill="black" />
            <circle cx="46.14" cy="32" r="4.6" fill="black" />
          </mask>
          <mask id={m2Id} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
            <rect width="64" height="64" fill="white" />
            <circle cx="32" cy="17.86" r="4.6" fill="black" />
            <circle cx="32" cy="46.14" r="4.6" fill="black" />
          </mask>
        </defs>

        <rect width="400" height="370" fill="#BE94E8" />

        <motion.rect
          width="400"
          height="370"
          fill={`url(#${vigId})`}
          animate={{ opacity: [0.9, 1, 0.9], scale: [1, 1.03, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "200px 125px" }}
        />

        <g className="transition-transform duration-700 ease-out group-hover:-translate-y-3">
          <g>
            <motion.path
              d="M 200 42 L 202 46 L 206 48 L 202 50 L 200 54 L 198 50 L 194 48 L 198 46 Z"
              fill="#FFFFFF"
              animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.25, 0.85] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "200px 48px" }}
            />
            <motion.path
              d="M 108 82 L 109.8 85.5 L 113.5 87 L 109.8 88.5 L 108 92 L 106.2 88.5 L 102.5 87 L 106.2 85.5 Z"
              fill="#FFFFFF"
              animate={{ opacity: [0.25, 0.85, 0.25], scale: [0.8, 1.15, 0.8] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              style={{ transformOrigin: "108px 87px" }}
            />
            <motion.path
              d="M 292 80 L 293.8 83.5 L 297.5 85 L 293.8 86.5 L 292 90 L 290.2 86.5 L 286.5 85 L 290.2 83.5 Z"
              fill="#FFFFFF"
              animate={{ opacity: [0.25, 0.85, 0.25], scale: [0.8, 1.15, 0.8] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
              style={{ transformOrigin: "292px 85px" }}
            />
          </g>

          <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
            <path
              d="M-12 385 V315 C14 270 58 262 88 294 C92 245 122 224 162 226 C180 227 194 206 200 185 C206 206 220 227 238 226 C278 224 308 245 312 294 C342 262 386 270 412 315 V385 Z"
              fill={`url(#${backId})`}
            />
          </motion.g>

          <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}>
            <path
              d="M58 385 C68 365 90 358 106 374 C110 326 138 308 168 310 C184 311 195 298 200 275 C205 298 216 311 232 310 C262 308 290 326 294 374 C310 358 332 365 342 385 Z"
              fill={`url(#${frontId})`}
            />
            <path d="M-4 385 C12 356 42 354 58 385 Z" fill={`url(#${baseId})`} />
            <path d="M342 385 C358 354 388 356 404 385 Z" fill={`url(#${baseId})`} />
          </motion.g>

          {showMandala && (
            <g transform="translate(200, 122) scale(1.25) translate(-32, -32)">
              <g mask={`url(#${m1Id})`} opacity="0.2">
                <rect x="10" y="22" width="44" height="20" rx="10" transform="rotate(45 32 32)" stroke="#111111" strokeWidth="2.8" />
              </g>
              <g mask={`url(#${m2Id})`} opacity="0.2">
                <rect x="10" y="22" width="44" height="20" rx="10" transform="rotate(-45 32 32)" stroke="#111111" strokeWidth="2.8" />
              </g>
              <g mask={`url(#${m1Id})`}>
                <rect className={`arch-trace-a-${uid}`} x="10" y="22" width="44" height="20" rx="10" transform="rotate(45 32 32)" stroke="#111111" strokeWidth="3.4" />
              </g>
              <g mask={`url(#${m2Id})`}>
                <rect className={`arch-trace-b-${uid}`} x="10" y="22" width="44" height="20" rx="10" transform="rotate(-45 32 32)" stroke="#111111" strokeWidth="3.4" />
              </g>
              <path className={`arch-bindu-${uid}`} d="M 32 26.5 L 37.5 32 L 32 37.5 L 26.5 32 Z" fill="#E85D2A" />
            </g>
          )}
        </g>
      </svg>

      {children && <div className="absolute inset-0 z-10 flex items-center justify-center p-6">{children}</div>}

      <svg className="pointer-events-none absolute inset-0 h-full w-full mix-blend-overlay z-20" style={{ opacity: 0.45 }} viewBox="0 0 320 200" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="n" />
            <feColorMatrix type="saturate" values="0" in="n" result="g" />
            <feComponentTransfer in="g">
              <feFuncR type="linear" slope="1.55" intercept="-0.275" />
              <feFuncG type="linear" slope="1.55" intercept="-0.275" />
              <feFuncB type="linear" slope="1.55" intercept="-0.275" />
              <feFuncA type="linear" slope="0.85" intercept="0" />
            </feComponentTransfer>
          </filter>
        </defs>
        <rect width="320" height="200" filter={`url(#${grainId})`} />
      </svg>
    </div>
  );
}

export default OrchidDuskArchCard;

