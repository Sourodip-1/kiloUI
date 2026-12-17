"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

export type KineticDeckPattern =
  | "rings"
  | "rays"
  | "waves"
  | "grid"
  | "orb"
  | "bars"
  | "spiral";

export interface KineticDeckCard {
  num: string;
  title: string;
  category: string;
  year: string;
  accent: string;
  pattern: KineticDeckPattern;
}

export interface KineticDeckProps {
  cards?: KineticDeckCard[];
  initialIndex?: number;
  theme?: "dark" | "light";
  stretch?: number;
  viscosity?: number;
  onSelect?: (card: KineticDeckCard, index: number) => void;
  className?: string;
}

export const DEFAULT_DECK_CARDS: KineticDeckCard[] = [
  {
    num: "01",
    title: "Monolith",
    category: "Spatial System",
    year: "2025",
    accent: "#d4d4d8",
    pattern: "rings",
  },
  {
    num: "02",
    title: "Helios",
    category: "Kinetic Identity",
    year: "2025",
    accent: "#f5d0a9",
    pattern: "rays",
  },
  {
    num: "03",
    title: "Solstice",
    category: "Editorial Web",
    year: "2024",
    accent: "#bae6fd",
    pattern: "waves",
  },
  {
    num: "04",
    title: "Vesper",
    category: "Motion Direction",
    year: "2025",
    accent: "#c4b5fd",
    pattern: "grid",
  },
  {
    num: "05",
    title: "Aether",
    category: "Generative Type",
    year: "2026",
    accent: "#a7f3d0",
    pattern: "orb",
  },
  {
    num: "06",
    title: "Kinetix",
    category: "Interactive Film",
    year: "2025",
    accent: "#fecaca",
    pattern: "bars",
  },
  {
    num: "07",
    title: "Nocturne",
    category: "Digital Exhibition",
    year: "2026",
    accent: "#e2e8f0",
    pattern: "spiral",
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

function CardArtwork({
  pattern,
  accent,
}: {
  pattern: KineticDeckPattern;
  accent: string;
}) {
  const gradId = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 240 160" className="h-full w-full" aria-hidden="true">
      {pattern === "rings" && (
        <g fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2">
          {[18, 34, 50, 66, 82].map((r) => (
            <circle key={r} cx="120" cy="80" r={r} />
          ))}
        </g>
      )}
      {pattern === "rays" && (
        <g stroke={accent} strokeOpacity="0.6" strokeWidth="1.2">
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return (
              <line
                key={i}
                x1="120"
                y1="80"
                x2={120 + Math.cos(a) * 110}
                y2={80 + Math.sin(a) * 110}
              />
            );
          })}
        </g>
      )}
      {pattern === "waves" && (
        <g fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="1.3">
          {[32, 56, 80, 104, 128].map((y, i) => (
            <path
              key={y}
              d={`M 0 ${y} Q 60 ${y - 22 + i * 4}, 120 ${y} T 240 ${y}`}
            />
          ))}
        </g>
      )}
      {pattern === "grid" && (
        <g fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1">
          {[40, 80, 120, 160, 200].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="160" />
          ))}
          {[32, 64, 96, 128].map((y) => (
            <line key={y} x1="0" y1={y} x2="240" y2={y} />
          ))}
          <rect
            x="80"
            y="32"
            width="80"
            height="96"
            fill={accent}
            fillOpacity="0.18"
          />
        </g>
      )}
      {pattern === "orb" && (
        <g>
          <defs>
            <radialGradient id={gradId} cx="38%" cy="35%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
              <stop offset="100%" stopColor={accent} stopOpacity="0.05" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="80" r="54" fill={`url(#${gradId})`} />
        </g>
      )}
      {pattern === "bars" && (
        <g fill={accent} fillOpacity="0.55">
          {[24, 52, 80, 108, 136, 164, 192].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={30 + (i % 3) * 18}
              width="14"
              height={100 - (i % 3) * 24}
              rx="2"
            />
          ))}
        </g>
      )}
      {pattern === "spiral" && (
        <g fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="1.2">
          {[0, 15, 30, 45, 60].map((rot) => (
            <rect
              key={rot}
              x="75"
              y="35"
              width="90"
              height="90"
              transform={`rotate(${rot} 120 80)`}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export function KineticDeck({
  cards = DEFAULT_DECK_CARDS,
  initialIndex = 2,
  theme = "dark",
  stretch = 1.0,
  viscosity = 0.65,
  onSelect,
  className = "",
}: KineticDeckProps) {
  const safeInitial = Math.max(0, Math.min(cards.length - 1, initialIndex));
  const [activeIndex, setActiveIndex] = useState(safeInitial);
  const [pos, setPos] = useState(safeInitial);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const reducedMotion = usePrefersReducedMotion();

  const targetRef = useRef(safeInitial);
  const posRef = useRef(safeInitial);
  const velRef = useRef(0);
  const dragRef = useRef({ active: false, lastX: 0 });
  const paramsRef = useRef({ stretch, viscosity });
  paramsRef.current = { stretch, viscosity };

  useEffect(() => {
    if (reducedMotion) {
      setPos(activeIndex);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = paramsRef.current;
      const stiffness = 95;
      const damping = 12 + p.viscosity * 12;
      const force = (targetRef.current - posRef.current) * stiffness;
      velRef.current += (force - velRef.current * damping) * dt;
      posRef.current += velRef.current * dt;
      setPos(posRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, activeIndex]);

  const goTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(cards.length - 1, idx));
      targetRef.current = clamped;
      setActiveIndex(clamped);
    },
    [cards.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(Math.round(targetRef.current) + 1);
      if (e.key === "ArrowLeft") goTo(Math.round(targetRef.current) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo]);

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = (e.deltaY + e.deltaX) * 0.004;
    const next = Math.max(
      0,
      Math.min(cards.length - 1, targetRef.current + delta)
    );
    targetRef.current = next;
    setActiveIndex(Math.round(next));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, lastX: e.clientX };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setTilt({ x: nx, y: ny });

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      const next = Math.max(
        0,
        Math.min(cards.length - 1, targetRef.current - dx * 0.0055)
      );
      targetRef.current = next;
      setActiveIndex(Math.round(next));
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      goTo(Math.round(targetRef.current));
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const cardBg =
    theme === "dark"
      ? "bg-zinc-900/90 border-white/12 text-zinc-100"
      : "bg-white/95 border-black/12 text-zinc-900";
  const themeClass =
    theme === "dark"
      ? "bg-[#0a0a0b] text-[#f2f1ec]"
      : "bg-[#f5f4ef] text-[#121214]";

  return (
    <div
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing ${themeClass} ${className}`}
      style={{ perspective: "1200px" }}
    >
      <div
        className="relative flex h-[430px] w-full items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        {cards.map((card, i) => {
          const offset = i - pos;
          const absOff = Math.abs(offset);
          const isFocus = absOff < 0.45;
          const tx = offset * 265;
          const tz = -absOff * absOff * 85 - absOff * 45;
          const ry = -offset * 22 * Math.max(0.5, stretch * 0.85);
          const rx = isFocus ? -tilt.y * 6 : 0;
          const cursorRy = isFocus ? tilt.x * 8 : 0;
          const scale = Math.max(0.76, 1.04 - absOff * 0.12);
          const opacity = Math.max(0.12, 1 - absOff * 0.34);

          return (
            <button
              key={card.num + card.title}
              type="button"
              onClick={() => {
                goTo(i);
                onSelect?.(card, i);
              }}
              className={`absolute flex h-[380px] w-[275px] flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left shadow-2xl transition-shadow duration-300 sm:h-[400px] sm:w-[295px] ${cardBg}`}
              style={{
                transform: `translate3d(${tx}px, ${absOff * 10}px, ${tz}px) rotateY(${ry + cursorRy}deg) rotateX(${rx}deg) scale(${scale})`,
                opacity,
                zIndex: Math.round(50 - absOff * 10),
                willChange: "transform, opacity",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at ${50 + tilt.x * 35}% ${35 + tilt.y * 35}%, rgba(255,255,255,${
                    isFocus ? 0.14 : 0.03
                  }), transparent 62%)`,
                }}
              />

              <div className="relative z-10 flex items-center justify-between text-[11px] font-mono opacity-60">
                <span>
                  {card.num} / {String(cards.length).padStart(2, "0")}
                </span>
                <span>{card.year}</span>
              </div>

              <div className="relative z-10 my-3 flex-1 overflow-hidden rounded-xl border border-current/10 bg-black/20">
                <CardArtwork pattern={card.pattern} accent={card.accent} />
              </div>

              <div className="relative z-10 flex items-end justify-between">
                <div>
                  <div className="text-xl font-semibold tracking-tight">
                    {card.title}
                  </div>
                  <div className="mt-0.5 text-xs opacity-60">
                    {card.category}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex <= 0}
          aria-label="Previous card"
          className="rounded-full border border-current/20 p-2 opacity-75 transition hover:opacity-100 disabled:opacity-20"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-mono text-xs opacity-60">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(cards.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex >= cards.length - 1}
          aria-label="Next card"
          className="rounded-full border border-current/20 p-2 opacity-75 transition hover:opacity-100 disabled:opacity-20"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default KineticDeck;
