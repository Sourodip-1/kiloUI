"use client";

import * as React from "react";

export type TearTicketTheme = "archival" | "kraft" | "vellum" | "obsidian";

export interface TearTicketProps {
  theme?: TearTicketTheme;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  date?: string;
  venue?: string;
  seat?: string;
  serial?: string;
  onTear?: () => void;
  className?: string;
}

interface Fleck {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  opacity: number;
}

const THEMES: Record<
  TearTicketTheme,
  {
    paper: string;
    stubPaper: string;
    ink: string;
    muted: string;
    accent: string;
    border: string;
    fiber: string;
    crease: string;
    shadow: string;
    stampBg: string;
  }
> = {
  archival: {
    paper: "#F7F3EA",
    stubPaper: "#F3EFE5",
    ink: "#1B1917",
    muted: "#78716C",
    accent: "#C84B31",
    border: "rgba(27, 25, 23, 0.14)",
    fiber: "#C6BFB2",
    crease: "rgba(27, 25, 23, 0.16)",
    shadow: "0 20px 44px -18px rgba(20, 18, 15, 0.28), 0 2px 6px rgba(20, 18, 15, 0.08)",
    stampBg: "rgba(200, 75, 49, 0.08)",
  },
  kraft: {
    paper: "#D8BE98",
    stubPaper: "#D2B78F",
    ink: "#261B10",
    muted: "#6E553C",
    accent: "#9C341C",
    border: "rgba(38, 27, 16, 0.18)",
    fiber: "#A98C64",
    crease: "rgba(38, 27, 16, 0.22)",
    shadow: "0 22px 46px -18px rgba(28, 18, 8, 0.34), 0 2px 6px rgba(28, 18, 8, 0.10)",
    stampBg: "rgba(156, 52, 28, 0.10)",
  },
  vellum: {
    paper: "#FAFBFD",
    stubPaper: "#F4F6FA",
    ink: "#0F172A",
    muted: "#64748B",
    accent: "#2563EB",
    border: "rgba(15, 23, 42, 0.13)",
    fiber: "#CBD5E1",
    crease: "rgba(15, 23, 42, 0.14)",
    shadow: "0 20px 44px -18px rgba(15, 23, 42, 0.22), 0 2px 6px rgba(15, 23, 42, 0.06)",
    stampBg: "rgba(37, 99, 235, 0.08)",
  },
  obsidian: {
    paper: "#1B1B1D",
    stubPaper: "#18181A",
    ink: "#F4F3EE",
    muted: "#8C8B85",
    accent: "#E8A838",
    border: "rgba(244, 243, 238, 0.14)",
    fiber: "#484744",
    crease: "rgba(0, 0, 0, 0.48)",
    shadow: "0 24px 52px -18px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.35)",
    stampBg: "rgba(232, 168, 56, 0.12)",
  },
};

const FIBER_COUNT = 14;
const TEAR_THRESHOLD = 0.68;

// Jagged deckled paper tear profile along x ∈ [0..14], y ∈ [0..220]
const DECKLE_POINTS: Array<[number, number]> = [
  [7, 0],
  [9.5, 11],
  [4.8, 22],
  [10.2, 34],
  [5.4, 46],
  [8.9, 59],
  [4.2, 72],
  [10.6, 85],
  [5.1, 98],
  [9.4, 111],
  [4.5, 125],
  [10.1, 138],
  [5.6, 151],
  [9.2, 165],
  [4.7, 179],
  [9.8, 193],
  [5.3, 207],
  [7, 220],
];

const DECKLE_RIGHT_POLYGON = [
  "14 0",
  ...DECKLE_POINTS.map(([x, y]) => `${x} ${y}`),
  "14 220",
].join(", ");

const DECKLE_LEFT_POLYGON = [
  "0 0",
  ...DECKLE_POINTS.map(([x, y]) => `${x} ${y}`),
  "0 220",
].join(", ");

const DECKLE_STROKE_PATH = DECKLE_POINTS.map(
  ([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`
).join(" ");

/**
 * TearTicket
 *
 * A tactile archival cotton-paper admission ticket with a progressive fibrous
 * perforation seam. Drag the stub outward or downward to unzip individual paper
 * fibers with 3D curl shading and paper-dust flecks, or release early to spring back.
 */
export function TearTicket({
  theme = "archival",
  eyebrow = "KILO/UI · STUDIO PASS",
  title = "Tactile Systems 04",
  subtitle = "Archival Paper & Motion Exhibition",
  date = "OCT 24 · 19:30",
  venue = "GALLERY HALL B",
  seat = "04 / 12A",
  serial = "KLO-0482",
  onTear,
  className = "",
}: TearTicketProps) {
  const rawId = React.useId();
  const grainId = `paper-grain-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const palette = THEMES[theme] ?? THEMES.archival;

  const [progress, setProgress] = React.useState<number>(0);
  const [torn, setTorn] = React.useState<boolean>(false);
  const [tearFromBottom, setTearFromBottom] = React.useState<boolean>(false);
  const [flecks, setFlecks] = React.useState<Fleck[]>([]);
  const [dragging, setDragging] = React.useState<boolean>(false);

  const dragRef = React.useRef<{
    id: number;
    startX: number;
    startY: number;
    moved: boolean;
    lastFiberIdx: number;
  } | null>(null);
  const progressRef = React.useRef<number>(0);
  const fleckIdRef = React.useRef<number>(1);
  const rafRef = React.useRef<number>(0);
  const reducedMotionRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    reducedMotionRef.current =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Animate paper-dust flecks gently drifting down
  React.useEffect(() => {
    if (flecks.length === 0) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      setFlecks((prev) =>
        prev
          .map((f) => ({
            ...f,
            x: f.x + f.vx * dt,
            y: f.y + f.vy * dt,
            vy: f.vy + 140 * dt,
            rot: f.rot + 120 * dt,
            opacity: f.opacity - 1.45 * dt,
          }))
          .filter((f) => f.opacity > 0.02)
      );
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [flecks.length > 0]);

  const spawnFlecks = React.useCallback((seamYNorm: number) => {
    if (reducedMotionRef.current) return;
    const batch: Fleck[] = Array.from({ length: 3 }, () => ({
      id: fleckIdRef.current++,
      x: (Math.random() - 0.5) * 6,
      y: seamYNorm * 210,
      vx: (Math.random() - 0.3) * 48,
      vy: -20 - Math.random() * 40,
      size: 1.8 + Math.random() * 1.8,
      rot: Math.random() * 360,
      opacity: 0.9,
    }));
    setFlecks((prev) => [...prev.slice(-16), ...batch]);
  }, []);

  const handleReset = () => {
    setTorn(false);
    setProgress(0);
    progressRef.current = 0;
    setFlecks([]);
  };

  const handleStubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (torn || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTearFromBottom(relY > 0.55);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      lastFiberIdx: -1,
    };
  };

  const handleStubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id || torn) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const dist = Math.hypot(dx, dy);

    if (!d.moved) {
      if (dist < 5) return;
      // Let pure vertical scrolling pass through if user swipes up/down with almost no horizontal pull
      if (e.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx) * 1.6 && dx < 12) {
        dragRef.current = null;
        return;
      }
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    // Soft paper resistance: diagonal/horizontal pull unzips the perforation seam
    const pull = Math.max(0, dx * 0.85 + Math.abs(dy) * 0.55);
    const raw = Math.min(1, pull / 128);
    // Subtle fiber-tooth micro-resistance feel
    const toothJitter =
      raw > 0.05 && raw < 0.92 ? Math.sin(raw * Math.PI * FIBER_COUNT) * 0.012 : 0;
    const next = Math.max(0, Math.min(1, raw + toothJitter));

    progressRef.current = next;
    setProgress(next);

    const fiberIdx = Math.floor(next * FIBER_COUNT);
    if (fiberIdx > d.lastFiberIdx && fiberIdx > 0) {
      d.lastFiberIdx = fiberIdx;
      const seamNorm = tearFromBottom ? 1 - next : next;
      spawnFlecks(seamNorm);
    }
  };

  const finishDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    setDragging(false);

    if (!d.moved) return;

    if (progressRef.current >= TEAR_THRESHOLD) {
      setTorn(true);
      setProgress(1);
      progressRef.current = 1;
      spawnFlecks(tearFromBottom ? 0.1 : 0.9);
      onTear?.();
    } else {
      setProgress(0);
      progressRef.current = 0;
    }
  };

  const tornFibers = Math.round(progress * FIBER_COUNT);

  // Soft 3D paper flex/curl transform on the stub while tearing or detached
  const stubTransform = torn
    ? "translate3d(44px, 18px, 0) rotateY(-12deg) rotateZ(9.5deg)"
    : `translate3d(${(progress * 26).toFixed(1)}px, ${(
        progress * (tearFromBottom ? -9 : 11)
      ).toFixed(1)}px, 0) rotateY(${(-progress * 18).toFixed(2)}deg) rotateZ(${(
        progress * (tearFromBottom ? -6.5 : 7)
      ).toFixed(2)}deg) skewY(${(progress * 2.4).toFixed(2)}deg)`;

  const stubOrigin = tearFromBottom ? "top left" : "bottom left";

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center gap-4 px-4 py-6 select-none ${className}`}
    >
      {/* Hidden SVG turbulence filter for tactile cotton paper grain */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <filter id={grainId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.5  0 0 0 0 0.48  0 0 0 0 0.44  0 0 0 0.075 0"
          />
        </filter>
      </svg>

      {/* Main Ticket + Detachable Paper Stub */}
      <div
        className="relative flex w-full max-w-[540px] items-stretch"
        style={{ perspective: "950px" }}
      >
        {/* LEFT MAIN ADMISSION BODY */}
        <div
          className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-l-xl border-y border-l px-6 py-5"
          style={{
            backgroundColor: palette.paper,
            borderColor: palette.border,
            color: palette.ink,
            boxShadow: palette.shadow,
          }}
        >
          {/* Cotton paper grain overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-90"
            style={{ filter: `url(#${grainId})` }}
          />

          {/* Top row */}
          <div className="relative z-[1] flex items-center justify-between gap-2">
            <span
              className="font-mono text-[10px] font-medium tracking-[0.14em] uppercase"
              style={{ color: palette.accent }}
            >
              {eyebrow}
            </span>
            <span
              className="font-mono text-[10px] tracking-[0.08em]"
              style={{ color: palette.muted }}
            >
              {serial}
            </span>
          </div>

          {/* Center title & subtitle */}
          <div className="relative z-[1] my-5">
            <h3
              className="text-[28px] leading-[1.06] font-normal tracking-[-0.02em] sm:text-[32px]"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              {title}
            </h3>
            <p
              className="mt-1.5 text-xs leading-relaxed"
              style={{ color: palette.muted }}
            >
              {subtitle}
            </p>
          </div>

          {/* Bottom metadata + torn stamp */}
          <div
            className="relative z-[1] flex items-end justify-between gap-4 border-t pt-3.5"
            style={{ borderColor: palette.border }}
          >
            <div className="flex gap-5 font-mono text-[10.5px]">
              <div>
                <div className="text-[9px] uppercase opacity-55">Date</div>
                <div className="mt-0.5 font-medium">{date}</div>
              </div>
              <div>
                <div className="text-[9px] uppercase opacity-55">Venue</div>
                <div className="mt-0.5 font-medium">{venue}</div>
              </div>
            </div>

            {torn && (
              <span
                className="rounded border px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.1em] uppercase"
                style={{
                  borderColor: palette.accent,
                  color: palette.accent,
                  backgroundColor: palette.stampBg,
                  transform: "rotate(-4deg)",
                }}
              >
                Torn · Admitted
              </span>
            )}
          </div>

          {/* Deckled paper seam on right edge of main ticket (revealed as stub pulls away) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 14 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 -right-[7px] z-[2] h-full w-[14px]"
          >
            <polygon points={DECKLE_LEFT_POLYGON} fill={palette.paper} />
            <path
              d={DECKLE_STROKE_PATH}
              fill="none"
              stroke={palette.fiber}
              strokeWidth={1.1}
              opacity={0.45 + progress * 0.55}
            />
          </svg>
        </div>

        {/* CENTER FIBROUS PERFORATION SEAM + FLECKS */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-[4] flex w-0 flex-col items-center justify-between py-2"
        >
          {Array.from({ length: FIBER_COUNT }).map((_, i) => {
            const fiberIndex = tearFromBottom ? FIBER_COUNT - 1 - i : i;
            const snapped = torn || fiberIndex < tornFibers;
            const stretching = !snapped && progress > 0 && fiberIndex === tornFibers;
            return (
              <span
                key={i}
                className="block rounded-full transition-all duration-100"
                style={{
                  width: stretching ? `${6 + progress * 8}px` : snapped ? "0px" : "3px",
                  height: "3px",
                  backgroundColor: palette.fiber,
                  opacity: snapped ? 0 : stretching ? 0.95 : 0.72,
                  transform: stretching
                    ? `translateX(${progress * 5}px) rotate(${(i % 2 === 0 ? 1 : -1) * 14}deg)`
                    : "none",
                }}
              />
            );
          })}

          {/* Flying paper-dust flecks */}
          {flecks.map((f) => (
            <span
              key={f.id}
              className="absolute rounded-[1px]"
              style={{
                left: `${f.x}px`,
                top: `${f.y}px`,
                width: `${f.size}px`,
                height: `${f.size * 0.7}px`,
                backgroundColor: palette.paper,
                border: `0.5px solid ${palette.fiber}`,
                opacity: f.opacity,
                transform: `rotate(${f.rot}deg)`,
              }}
            />
          ))}
        </div>

        {/* RIGHT TEARABLE PAPER STUB */}
        <div
          role="button"
          tabIndex={torn ? -1 : 0}
          aria-label={torn ? "Ticket stub torn" : "Drag paper stub to tear"}
          onPointerDown={handleStubPointerDown}
          onPointerMove={handleStubPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={(e) => {
            if (!torn && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              setTorn(true);
              setProgress(1);
              progressRef.current = 1;
              spawnFlecks(0.5);
              onTear?.();
            }
          }}
          className={`relative flex w-[132px] shrink-0 flex-col justify-between overflow-visible rounded-r-xl border-y border-r px-4 py-5 outline-none touch-pan-y sm:w-[148px] ${
            torn ? "pointer-events-none" : "cursor-grab active:cursor-grabbing"
          }`}
          style={{
            backgroundColor: palette.stubPaper,
            borderColor: palette.border,
            color: palette.ink,
            boxShadow: palette.shadow,
            transformOrigin: stubOrigin,
            transform: stubTransform,
            opacity: torn ? 0 : 1,
            transition: dragging
              ? "none"
              : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
          }}
        >
          {/* Cotton paper grain overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-r-xl opacity-90"
            style={{ filter: `url(#${grainId})` }}
          />

          {/* Dynamic paper-bend crease shadow near the seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-8"
            style={{
              background: `linear-gradient(to right, ${palette.crease}, transparent)`,
              opacity: progress * 0.9,
            }}
          />

          {/* Deckled jagged tear edge on left side of stub */}
          <svg
            aria-hidden="true"
            viewBox="0 0 14 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 -left-[7px] z-[2] h-full w-[14px]"
          >
            <polygon points={DECKLE_RIGHT_POLYGON} fill={palette.stubPaper} />
            <path
              d={DECKLE_STROKE_PATH}
              fill="none"
              stroke={palette.fiber}
              strokeWidth={1.15}
              opacity={0.4 + progress * 0.6}
            />
          </svg>

          <div className="relative z-[1] flex items-center justify-between font-mono text-[9.5px] uppercase opacity-65">
            <span>STUB</span>
            <span>{serial.slice(-4)}</span>
          </div>

          <div className="relative z-[1] my-auto">
            <div className="font-mono text-[9px] uppercase opacity-55">Seat</div>
            <div
              className="mt-0.5 text-[22px] leading-none font-normal tabular-nums"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              {seat}
            </div>
          </div>

          {/* Minimalist perforation barcode lines */}
          <div className="relative z-[1] flex flex-col gap-1.5">
            <div className="flex h-5 items-stretch gap-[2px] opacity-65">
              {[2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2].map((w, idx) => (
                <span
                  key={idx}
                  className="block h-full"
                  style={{
                    width: `${w * 1.6}px`,
                    backgroundColor: palette.ink,
                  }}
                />
              ))}
            </div>
            <span
              className="font-mono text-[9px] tracking-[0.08em] uppercase"
              style={{ color: palette.accent }}
            >
              {progress > 0.08 ? "Keep pulling →" : "Pull to tear →"}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle footer helper / reset */}
      <div className="flex h-7 items-center justify-center">
        {torn ? (
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer rounded-full border px-3 py-1 font-mono text-[10.5px] tracking-[0.06em] uppercase transition-colors"
            style={{
              borderColor: palette.border,
              color: palette.ink,
            }}
          >
            New Ticket
          </button>
        ) : (
          <span
            className="font-mono text-[10.5px] tracking-[0.04em]"
            style={{ color: palette.muted }}
          >
            Drag stub gently along the perforation to tear paper
          </span>
        )}
      </div>
    </div>
  );
}

export default TearTicket;
