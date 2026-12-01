"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export function ToranPavilionCard({
  className = "w-full h-auto max-w-md",
  cornerRadius = 20,
}: {
  className?: string;
  cornerRadius?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `clip-toran-${uid}`;
  const vigId = `vig-toran-${uid}`;
  const g1Id = `g1-toran-${uid}`;
  const g2Id = `g2-toran-${uid}`;
  const g3Id = `g3-toran-${uid}`;
  const grainId = `grain-toran-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 450"
      fill="none"
      role="img"
      aria-label="Toran Pavilion Card"
      className={cn("shadow-xl", className)}
      style={{ borderRadius: cornerRadius }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="600" height="450" rx={cornerRadius} ry={cornerRadius} />
        </clipPath>
        <radialGradient id={vigId} cx="50%" cy="40%" r="74%" fx="50%" fy="36%">
          <stop offset="0%" stopColor="#FDF4F6" />
          <stop offset="56%" stopColor="#F5D5DB" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#E29BA8" />
        </radialGradient>
        <linearGradient id={g1Id} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#C97082" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#E29BA8" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#FDF4F6" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={g2Id} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#C97082" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#F5D5DB" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FDF4F6" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={g3Id} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#E29BA8" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FDF4F6" stopOpacity="0.06" />
        </linearGradient>
        <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
          <feComponentTransfer in="grayNoise" result="softNoise">
            <feFuncR type="linear" slope="1.7" intercept="-0.35" />
            <feFuncG type="linear" slope="1.7" intercept="-0.35" />
            <feFuncB type="linear" slope="1.7" intercept="-0.35" />
            <feFuncA type="linear" slope="0.298" intercept="0" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="softNoise" mode="soft-light" />
        </filter>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g filter={`url(#${grainId})`}>
          <rect x="0" y="0" width="600" height="450" fill="#E29BA8" />
          <rect x="0" y="0" width="600" height="450" fill={`url(#${vigId})`} />
          <path d="M-10 -10 H246 C220 34 176 58 128 50 C104 84 62 104 16 98 C6 122 -2 138 -10 150 Z" fill={`url(#${g3Id})`} />
          <path d="M610 -10 H354 C380 34 424 58 472 50 C496 84 538 104 584 98 C594 122 602 138 610 150 Z" fill={`url(#${g3Id})`} />
          <path d="M-16 462 V382 C54 352 136 356 188 378 C228 344 270 330 300 306 C330 330 372 344 412 378 C464 356 546 352 616 382 V462 Z" fill={`url(#${g1Id})`} />
          <path d="M120 462 C164 422 224 412 268 418 C284 414 294 404 300 390 C306 404 316 414 332 418 C376 412 436 422 480 462 Z" fill={`url(#${g2Id})`} />
        </g>
        <g transform="translate(300, 194)" stroke="#FFFFFF" strokeWidth="2.8" strokeLinejoin="round" fill="none">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path key={deg} d="M0,0 C-10,-16 -10,-32 0,-42 C10,-32 10,-16 0,0 Z" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="6" fill="#FFFFFF" stroke="none" />
        </g>
      </g>
    </svg>
  );
}

export default ToranPavilionCard;

