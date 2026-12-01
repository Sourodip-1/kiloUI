"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export type DuoToneVariant = "violet-cyan" | "terracotta-amber" | "emerald-teal" | "indigo-sky";

export interface NoisyDuoToneBgProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: DuoToneVariant;
  className?: string;
  children?: React.ReactNode;
}

const PALETTES: Record<
  DuoToneVariant,
  { lightA: string; lightB: string; lightBg: string; darkA: string; darkB: string; darkBg: string }
> = {
  "violet-cyan": {
    lightA: "#7C3AED",
    lightB: "#0284C7",
    lightBg: "#E9E5FF",
    darkA: "#8B5CF6",
    darkB: "#38BDF8",
    darkBg: "#0F0C24",
  },
  "terracotta-amber": {
    lightA: "#EA580C",
    lightB: "#E11D48",
    lightBg: "#FFEDE5",
    darkA: "#FB923C",
    darkB: "#F43F5E",
    darkBg: "#210B05",
  },
  "emerald-teal": {
    lightA: "#059669",
    lightB: "#0284C7",
    lightBg: "#E6FAF0",
    darkA: "#10B981",
    darkB: "#06B6D4",
    darkBg: "#051E17",
  },
  "indigo-sky": {
    lightA: "#6366F1",
    lightB: "#0EA5E9",
    lightBg: "#E8F1FF",
    darkA: "#4F46E5",
    darkB: "#38BDF8",
    darkBg: "#0A1128",
  },
};

export function NoisyDuoToneBg({
  variant = "violet-cyan",
  className,
  children,
  ...props
}: NoisyDuoToneBgProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `kilo-grain-filter-${uid}`;
  const gradA = `kilo-grad-a-${uid}`;
  const gradB = `kilo-grad-b-${uid}`;
  const palette = PALETTES[variant] || PALETTES["violet-cyan"];

  return (
    <div className={cn("relative overflow-hidden w-full h-full", className)} {...props}>
      <svg
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 600 400"
      >
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.5 0"
              result="coloredNoise"
            />
            <feComposite in="SourceGraphic" in2="coloredNoise" operator="in" />
          </filter>

          <radialGradient id={`${gradA}-light`} cx="25%" cy="30%" r="70%">
            <stop offset="0%" stopColor={palette.lightA} stopOpacity="0.45" />
            <stop offset="60%" stopColor={palette.lightA} stopOpacity="0.1" />
            <stop offset="100%" stopColor={palette.lightA} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${gradB}-light`} cx="78%" cy="70%" r="65%">
            <stop offset="0%" stopColor={palette.lightB} stopOpacity="0.4" />
            <stop offset="60%" stopColor={palette.lightB} stopOpacity="0.1" />
            <stop offset="100%" stopColor={palette.lightB} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${gradA}-dark`} cx="25%" cy="30%" r="75%">
            <stop offset="0%" stopColor={palette.darkA} stopOpacity="0.65" />
            <stop offset="55%" stopColor={palette.darkA} stopOpacity="0.2" />
            <stop offset="100%" stopColor={palette.darkA} stopOpacity="0" />
          </radialGradient>

          <radialGradient id={`${gradB}-dark`} cx="80%" cy="75%" r="70%">
            <stop offset="0%" stopColor={palette.darkB} stopOpacity="0.55" />
            <stop offset="55%" stopColor={palette.darkB} stopOpacity="0.15" />
            <stop offset="100%" stopColor={palette.darkB} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g className="dark:hidden">
          <rect width="100%" height="100%" fill={palette.lightBg} />
          <rect width="100%" height="100%" fill={`url(#${gradA}-light)`} />
          <rect width="100%" height="100%" fill={`url(#${gradB}-light)`} />
          <rect
            width="100%"
            height="100%"
            fill="black"
            filter={`url(#${filterId})`}
            opacity="0.32"
            style={{ mixBlendMode: "overlay" }}
          />
        </g>

        <g className="hidden dark:block">
          <rect width="100%" height="100%" fill={palette.darkBg} />
          <rect width="100%" height="100%" fill={`url(#${gradA}-dark)`} />
          <rect width="100%" height="100%" fill={`url(#${gradB}-dark)`} />
          <rect
            width="100%"
            height="100%"
            fill="white"
            filter={`url(#${filterId})`}
            opacity="0.28"
            style={{ mixBlendMode: "overlay" }}
          />
        </g>
      </svg>

      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}

export default NoisyDuoToneBg;

