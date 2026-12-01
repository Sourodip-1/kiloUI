"use client";

import React, { useId } from "react";
import { motion } from "motion/react";

const smoothSpring = {
  type: "spring" as const,
  stiffness: 240,
  damping: 20,
  mass: 1,
};

export function RoyalIndigoCard(props: React.SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 640 260" fill="none">
      <defs>
        <clipPath id={`clip-indigo-${uid}`}>
          <rect x="0" y="0" width="640" height="260" rx="20" ry="20" />
        </clipPath>
        <linearGradient id={`bg-indigo-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7B88E8" />
          <stop offset="50%" stopColor="#9EA8F5" />
          <stop offset="100%" stopColor="#C5CCFA" />
        </linearGradient>
        <radialGradient id={`center-indigo-${uid}`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#E8ECFF" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#E8ECFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#E8ECFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`emblem-indigo-${uid}`} cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.54" />
        </radialGradient>
        <filter id={`grain-indigo-${uid}`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
          <feComponentTransfer in="grayNoise" result="softNoise">
            <feFuncR type="linear" slope="1.6" intercept="-0.3" />
            <feFuncG type="linear" slope="1.6" intercept="-0.3" />
            <feFuncB type="linear" slope="1.6" intercept="-0.3" />
            <feFuncA type="linear" slope="0.132" intercept="0" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g clipPath={`url(#clip-indigo-${uid})`}>
        <rect x="0" y="0" width="640" height="260" fill={`url(#bg-indigo-${uid})`} />
        <rect x="0" y="0" width="640" height="260" fill={`url(#center-indigo-${uid})`} />
        <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2.2" fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <path key={deg} d="M320 130 C390 56 484 52 552 130 C484 208 390 204 320 130 Z" transform={`rotate(${deg} 320 130)`} />
          ))}
          <circle cx="320" cy="130" r="84" strokeOpacity="0.16" />
          <circle cx="320" cy="130" r="176" strokeOpacity="0.14" />
        </g>
        <rect x="0" y="0" width="640" height="260" filter={`url(#grain-indigo-${uid})`} />
        <g transform="translate(320, 130)">
          <circle cx="0" cy="0" r="46" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="6 8" />
          <rect x="-29" y="-29" width="58" height="58" rx="6" fill={`url(#emblem-indigo-${uid})`} fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="3.2" />
          <rect x="-29" y="-29" width="58" height="58" rx="6" transform="rotate(45)" fill={`url(#emblem-indigo-${uid})`} fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 -24 L5.5 -5.5 L24 0 L5.5 5.5 L0 24 L-5.5 5.5 L-24 0 L-5.5 -5.5 Z" fill={`url(#emblem-indigo-${uid})`} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="0" cy="0" r="6" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}

export function MarigoldRoseCard(props: React.SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 640 260" fill="none">
      <defs>
        <clipPath id={`clip-marigold-${uid}`}>
          <rect x="0" y="0" width="640" height="260" rx="20" ry="20" />
        </clipPath>
        <linearGradient id={`bg-marigold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EC7A91" />
          <stop offset="50%" stopColor="#F29A7E" />
          <stop offset="100%" stopColor="#F6B97A" />
        </linearGradient>
        <radialGradient id={`center-marigold-${uid}`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#FDE8D4" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#FDE8D4" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FDE8D4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`emblem-marigold-${uid}`} cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.56" />
        </radialGradient>
        <filter id={`grain-marigold-${uid}`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
          <feComponentTransfer in="grayNoise" result="softNoise">
            <feFuncR type="linear" slope="1.6" intercept="-0.3" />
            <feFuncG type="linear" slope="1.6" intercept="-0.3" />
            <feFuncB type="linear" slope="1.6" intercept="-0.3" />
            <feFuncA type="linear" slope="0.132" intercept="0" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g clipPath={`url(#clip-marigold-${uid})`}>
        <rect x="0" y="0" width="640" height="260" fill={`url(#bg-marigold-${uid})`} />
        <rect x="0" y="0" width="640" height="260" fill={`url(#center-marigold-${uid})`} />
        <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2.2" fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <path key={deg} d="M320 130 C390 56 484 52 552 130 C484 208 390 204 320 130 Z" transform={`rotate(${deg} 320 130)`} />
          ))}
          <circle cx="320" cy="130" r="84" strokeOpacity="0.16" />
          <circle cx="320" cy="130" r="176" strokeOpacity="0.14" />
        </g>
        <rect x="0" y="0" width="640" height="260" filter={`url(#grain-marigold-${uid})`} />
        <g transform="translate(320, 130)">
          <g fill={`url(#emblem-marigold-${uid})`} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <path key={deg} d="M0 -52 L6 -32 L0 -27 L-6 -32 Z" transform={`rotate(${deg})`} />
            ))}
          </g>
          <circle cx="0" cy="0" r="24" fill={`url(#emblem-marigold-${uid})`} fillOpacity="0.40" stroke="#FFFFFF" strokeWidth="4.5" />
          <circle cx="0" cy="0" r="9.5" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}

export function SaffronTerracottaCard(props: React.SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 640 260" fill="none">
      <defs>
        <clipPath id={`clip-saffron-${uid}`}>
          <rect x="0" y="0" width="640" height="260" rx="20" ry="20" />
        </clipPath>
        <linearGradient id={`bg-saffron-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EC8E42" />
          <stop offset="50%" stopColor="#E06B38" />
          <stop offset="100%" stopColor="#D9723F" />
        </linearGradient>
        <radialGradient id={`center-saffron-${uid}`} cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#F8BA88" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#F8BA88" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#F8BA88" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`emblem-saffron-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.46" />
        </linearGradient>
        <filter id={`grain-saffron-${uid}`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
          <feComponentTransfer in="grayNoise" result="softNoise">
            <feFuncR type="linear" slope="1.6" intercept="-0.3" />
            <feFuncG type="linear" slope="1.6" intercept="-0.3" />
            <feFuncB type="linear" slope="1.6" intercept="-0.3" />
            <feFuncA type="linear" slope="0.132" intercept="0" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g clipPath={`url(#clip-saffron-${uid})`}>
        <rect x="0" y="0" width="640" height="260" fill={`url(#bg-saffron-${uid})`} />
        <rect x="0" y="0" width="640" height="260" fill={`url(#center-saffron-${uid})`} />
        <g stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2.2" fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <path key={deg} d="M320 130 C390 56 484 52 552 130 C484 208 390 204 320 130 Z" transform={`rotate(${deg} 320 130)`} />
          ))}
          <circle cx="320" cy="130" r="84" strokeOpacity="0.16" />
          <circle cx="320" cy="130" r="176" strokeOpacity="0.14" />
        </g>
        <rect x="0" y="0" width="640" height="260" filter={`url(#grain-saffron-${uid})`} />
        <g transform="translate(320, 130)">
          <path d="M-20 18 C-44 14 -62 -2 -64 -20 C-44 -20 -28 -6 -16 12 Z" fill={`url(#emblem-saffron-${uid})`} fillOpacity="0.72" stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M20 18 C44 14 62 -2 64 -20 C44 -20 28 -6 16 12 Z" fill={`url(#emblem-saffron-${uid})`} fillOpacity="0.72" stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-10 16 C-30 4 -40 -20 -36 -42 C-18 -34 -8 -16 -6 10 Z" fill={`url(#emblem-saffron-${uid})`} fillOpacity="0.86" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M10 16 C30 4 40 -20 36 -42 C18 -34 8 -16 6 10 Z" fill={`url(#emblem-saffron-${uid})`} fillOpacity="0.86" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M0 -52 C14 -32 18 -4 0 18 C-18 -4 -14 -32 0 -52 Z" fill={`url(#emblem-saffron-${uid})`} stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <path d="M0 26 C9 26 14 31 11 38 C8 44 4 48 0 51 C-4 48 -8 44 -11 38 C-14 31 -9 26 0 26 Z" fill={`url(#emblem-saffron-${uid})`} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

export interface ProtocolRuntimeShowcaseProps {
  variant?: "all" | "indigo" | "marigold" | "saffron";
}

export function ProtocolRuntimeCards({ variant = "all" }: ProtocolRuntimeShowcaseProps) {
  const cards = [
    {
      id: "indigo",
      kicker: "01 · DISCOVERY",
      title: "search() — In-Sandbox Filter",
      desc: "Dynamically filter endpoints inside an isolated sandbox without bloating context.",
      glow: "radial-gradient(ellipse at 50% 30%, rgba(123,136,232,0.7) 0%, rgba(158,168,245,0.35) 48%, rgba(123,136,232,0) 75%)",
      Artwork: RoyalIndigoCard,
    },
    {
      id: "marigold",
      kicker: "02 · SCHEMA",
      title: "describe() — JIT Hydration",
      desc: "Fetch exact parameter types, schemas, and auth scopes on demand for target operations.",
      glow: "radial-gradient(ellipse at 50% 30%, rgba(236,122,145,0.7) 0%, rgba(246,185,122,0.35) 48%, rgba(236,122,145,0) 75%)",
      Artwork: MarigoldRoseCard,
    },
    {
      id: "saffron",
      kicker: "03 · RUNTIME",
      title: "execute() — Isolated Code Mode",
      desc: "Run multi-step loops and transforms inside an air-gapped micro-sandbox in one turn.",
      glow: "radial-gradient(ellipse at 50% 30%, rgba(236,142,66,0.7) 0%, rgba(224,107,56,0.35) 48%, rgba(236,142,66,0) 75%)",
      Artwork: SaffronTerracottaCard,
    },
  ].filter((c) => variant === "all" || c.id === variant);

  return (
    <div className={cards.length === 1 ? "max-w-sm mx-auto w-full" : "grid grid-cols-1 md:grid-cols-3 gap-5 w-full"}>
      {cards.map((c, i) => {
        const Artwork = c.Artwork;
        return (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...smoothSpring, delay: i * 0.08 }}
            whileHover={{ y: -5 }}
            className="group relative isolate"
          >
            <div
              className="pointer-events-none absolute -inset-3 -z-10 rounded-3xl blur-2xl opacity-45 group-hover:opacity-80 transition-all duration-500"
              style={{ background: c.glow }}
              aria-hidden="true"
            />
            <article className="relative z-10 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 shadow-lg">
              <div className="relative overflow-hidden rounded-xl isolate aspect-[16/6.5]">
                <Artwork className="w-full h-full block transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="space-y-1.5 px-2 pt-3.5 pb-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">{c.kicker}</span>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{c.desc}</p>
              </div>
            </article>
          </motion.div>
        );
      })}
    </div>
  );
}

export default ProtocolRuntimeCards;

