"use client";

import * as React from "react";

export type EditorialPlate = {
  id: string;
  title: string;
  caption: string;
  issue: string;
  alt: string;
  src: string;
  /** Background studio tone when this plate is active. */
  tone: string;
};

export const DEFAULT_SHUTTER_PLATES: EditorialPlate[] = [
  {
    id: "01A",
    title: "Citrus",
    caption: "Editorial, spring issue",
    issue: "VOL. 04 — MILAN",
    alt: "A person in red sunglasses and a green jacket against orange",
    src: "https://cdn.21st.dev/assets/mirror/3b/3bb078492f3e6b7b2e411adcb66efb67de1d868a71023567df7e49770caf2759.webp",
    tone: "#e08a52",
  },
  {
    id: "02A",
    title: "Green Room",
    caption: "Motion study",
    issue: "VOL. 04 — PARIS",
    alt: "A blurred dancer in white against a green backdrop",
    src: "https://cdn.21st.dev/assets/mirror/96/96534974eb49bb0e5a352f251a69da6a4b11a6c691eaa20df96e8c21b665e569.webp",
    tone: "#8fa77f",
  },
  {
    id: "03A",
    title: "Pink Hour",
    caption: "Editorial, colour stories",
    issue: "VOL. 04 — LONDON",
    alt: "A person in a pink blazer against pink",
    src: "https://cdn.21st.dev/assets/mirror/3c/3cbe946fb0d67e3ea99ee0c861b1f9a4257f181200234bd461298577e3902b20.webp",
    tone: "#e6b6c1",
  },
  {
    id: "04A",
    title: "High Noon",
    caption: "Editorial, summer issue",
    issue: "VOL. 04 — MARSEILLE",
    alt: "A person in a red outfit against a clear blue sky",
    src: "https://cdn.21st.dev/assets/mirror/88/8817490ab1af62dc8becfbc2c122b30c678b995f1e1e6fc1011538899d2f64bf.webp",
    tone: "#93b4d6",
  },
  {
    id: "05A",
    title: "Procession",
    caption: "Motion study",
    issue: "VOL. 05 — KYOTO",
    alt: "A figure in a yellow robe walking, caught in a multiple exposure against orange",
    src: "https://cdn.21st.dev/assets/mirror/0a/0aabcb5a22e5bc67dcb561d7b544bd52d518d3040b2f6a45e348d2c77b7e92a0.webp",
    tone: "#d87a3b",
  },
  {
    id: "06A",
    title: "Blue Note",
    caption: "Editorial, tailoring",
    issue: "VOL. 05 — ANTWERP",
    alt: "A person in a blue suit sitting on white sheets against teal",
    src: "https://cdn.21st.dev/assets/mirror/b2/b20736eb1c9511339d0a6dd78b1688b28479e964e741044a08c3dfa5aa7a7cb9.webp",
    tone: "#5f9597",
  },
  {
    id: "07A",
    title: "Afterglow",
    caption: "Motion study",
    issue: "VOL. 05 — BERLIN",
    alt: "A blurred figure in violet and orange light",
    src: "https://cdn.21st.dev/assets/mirror/a6/a692ef8f461284b6a292a85bb4c5c284d3cbb7cab8134417e9aeb3f31abf4cee.webp",
    tone: "#5d3b75",
  },
  {
    id: "08A",
    title: "Red Line",
    caption: "Editorial, tailoring",
    issue: "VOL. 05 — TOKYO",
    alt: "A person in a red suit against a dark backdrop",
    src: "https://cdn.21st.dev/assets/mirror/a9/a9a19a4c073cd0d7098c51866a2a1e0f4caf67c042c38c4f47101b2d9e215568.webp",
    tone: "#2b2425",
  },
];

export const MOTION_SHUTTER_PLATES: EditorialPlate[] = [
  DEFAULT_SHUTTER_PLATES[4],
  DEFAULT_SHUTTER_PLATES[1],
  DEFAULT_SHUTTER_PLATES[6],
  DEFAULT_SHUTTER_PLATES[0],
  DEFAULT_SHUTTER_PLATES[7],
  DEFAULT_SHUTTER_PLATES[3],
  DEFAULT_SHUTTER_PLATES[2],
  DEFAULT_SHUTTER_PLATES[5],
];

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
const mod = (a: number, n: number) => ((a % n) + n) % n;

function inkFor(hex: string): string {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#151515" : "#f6f4ef";
}

function modern(hex: string): string {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  return `color(srgb ${[0, 2, 4]
    .map((i) => (parseInt(full.slice(i, i + 2), 16) / 255).toFixed(4))
    .join(" ")})`;
}

function TextRoll({
  at,
  prev,
  duration = 0.85,
  className = "",
  children,
}: {
  at: number;
  prev: { pos: number; dir: number } | null;
  duration?: number;
  className?: string;
  children: (p: number) => string;
}) {
  const dir = prev?.dir ?? 1;
  const cell = (p: number, leaving: boolean) => (
    <span
      key={`${leaving ? "out" : "in"}-${p}-${at}`}
      aria-hidden={leaving}
      className="block py-[0.12em] [clip-path:inset(0_-100vw)] [grid-area:1/1]"
    >
      <span
        className="editorial-roll block"
        style={{
          ["--roll-dir" as string]: dir,
          animation: prev
            ? `${leaving ? "ed-roll-out" : "ed-roll-in"} ${duration}s ${EASE} ${
                leaving ? 0 : duration * 0.08
              }s both`
            : undefined,
        }}
      >
        {children(p)}
      </span>
    </span>
  );

  return (
    <span className={`grid ${className}`}>
      {prev && prev.pos !== at && cell(prev.pos, true)}
      {cell(at, false)}
    </span>
  );
}

export interface ShutterBlindsProps {
  plates?: EditorialPlate[];
  slats?: number;
  duration?: number;
  className?: string;
}

/**
 * Full-bleed gallery exhibition wall sliced into vertical architectural louvre slats.
 * Sweeping across the wall gently tilts nearby slats in 3D; advancing flips every
 * slat 180 degrees in a staggered wave to unveil the next print on the reverse face.
 */
export function ShutterBlinds({
  plates = DEFAULT_SHUTTER_PLATES,
  slats = 7,
  duration = 0.95,
  className = "",
}: ShutterBlindsProps) {
  const n = plates.length;
  const hostRef = React.useRef<HTMLElement>(null);
  const hoveredRef = React.useRef(false);

  const [pos, setPos] = React.useState(0);
  const [prev, setPrev] = React.useState<{ pos: number; dir: number } | null>(null);
  const [flipCount, setFlipCount] = React.useState(0);
  const [flipDir, setFlipDir] = React.useState<1 | -1>(1);

  const [faceA, setFaceA] = React.useState(0);
  const [faceB, setFaceB] = React.useState(1);

  const [hoverSlat, setHoverSlat] = React.useState<number | null>(null);
  const busyRef = React.useRef(false);
  const posRef = React.useRef(0);
  const flipRef = React.useRef(0);

  React.useEffect(() => {
    plates.forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, [plates]);

  const step = React.useCallback(
    (dir: 1 | -1) => {
      if (busyRef.current || !n) return;
      busyRef.current = true;

      const nextPos = posRef.current + dir;
      const nextIdx = mod(nextPos, n);
      const nextFlip = flipRef.current + 1;

      if (nextFlip % 2 === 1) {
        setFaceB(nextIdx);
      } else {
        setFaceA(nextIdx);
      }

      setFlipDir(dir);
      setPrev({ pos: posRef.current, dir });
      posRef.current = nextPos;
      flipRef.current = nextFlip;
      setPos(nextPos);
      setFlipCount(nextFlip);

      window.setTimeout(() => {
        busyRef.current = false;
      }, duration * 780);
    },
    [n, duration]
  );

  React.useEffect(() => {
    const el = hostRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (!el || (!hoveredRef.current && !el.contains(document.activeElement))) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const dragStartRef = React.useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("[data-nav]")) return;
    dragStartRef.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(dx) > 44) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const activePlate = plates[mod(pos, n)];
  const ink = inkFor(activePlate.tone);
  const plateA = plates[mod(faceA, n)];
  const plateB = plates[mod(faceB, n)];

  return (
    <section
      ref={hostRef}
      tabIndex={0}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        setHoverSlat(null);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      aria-label="Shutter Blinds Exhibition"
      className={`relative flex min-h-[600px] w-full flex-col items-center justify-between overflow-hidden px-4 py-10 select-none outline-none sm:px-8 sm:py-12 ${className}`}
      style={{
        backgroundColor: modern(activePlate.tone),
        color: modern(ink),
        transition: `background-color ${duration * 1.1}s ${EASE}, color ${duration}s ${EASE}`,
      }}
    >
      <div className="flex w-full max-w-[960px] flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] tracking-[0.16em] uppercase opacity-65">
            SHUTTER LOUVRE // {activePlate.id}
          </div>
          <h2 className="mt-1 text-4xl leading-none font-semibold tracking-[-0.045em] sm:text-6xl">
            <TextRoll at={pos} prev={prev} duration={duration * 0.85}>
              {(p) => plates[mod(p, n)].title}
            </TextRoll>
          </h2>
        </div>

        <div className="text-right text-[13px] font-medium opacity-80">
          <TextRoll at={pos} prev={prev} duration={duration * 0.8}>
            {(p) => plates[mod(p, n)].caption}
          </TextRoll>
        </div>
      </div>

      <div
        className="relative my-6 grid h-[400px] w-full max-w-[780px] cursor-grab gap-[6px] sm:h-[460px] active:cursor-grabbing"
        style={{
          gridTemplateColumns: `repeat(${slats}, minmax(0, 1fr))`,
          perspective: "1600px",
        }}
      >
        {Array.from({ length: slats }).map((_, idx) => {
          const order = flipDir === 1 ? idx : slats - 1 - idx;
          const delayMs = order * 48;

          let hoverTilt = 0;
          if (hoverSlat !== null) {
            const dist = idx - hoverSlat;
            if (Math.abs(dist) <= 2) {
              hoverTilt = dist === 0 ? 11 : dist * -5.5;
            }
          }

          const baseRotY = flipCount * 180;
          const imgWidth = `calc(${slats * 100}% + ${(slats - 1) * 6}px)`;
          const imgLeft = `calc(${-idx * 100}% - ${idx * 6}px)`;

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoverSlat(idx)}
              className="relative h-full w-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                className="relative h-full w-full"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${baseRotY + hoverTilt}deg)`,
                  transition: `transform ${duration}s ${EASE} ${delayMs}ms`,
                }}
              >
                <div
                  className="absolute inset-0 overflow-hidden bg-[#1a1a1a]"
                  style={{
                    backfaceVisibility: "hidden",
                    boxShadow: "0 20px 36px -22px rgba(0,0,0,0.45)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={plateA.src}
                    alt={idx === 0 ? plateA.alt : ""}
                    draggable={false}
                    className="pointer-events-none absolute top-0 h-full max-w-none object-cover object-[50%_22%]"
                    style={{ width: imgWidth, left: imgLeft }}
                  />
                </div>

                <div
                  className="absolute inset-0 overflow-hidden bg-[#1a1a1a]"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    boxShadow: "0 20px 36px -22px rgba(0,0,0,0.45)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={plateB.src}
                    alt={idx === 0 ? plateB.alt : ""}
                    draggable={false}
                    className="pointer-events-none absolute top-0 h-full max-w-none object-cover object-[50%_22%]"
                    style={{ width: imgWidth, left: imgLeft }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex w-full max-w-[960px] items-center justify-between gap-4">
        <span className="hidden font-mono text-[11px] opacity-65 sm:inline">
          SWEEP SLATS TO TILT · DRAG OR CLICK TO FLIP
        </span>

        <div className="mx-auto flex items-center gap-5 sm:mx-0">
          <button
            type="button"
            data-nav
            onClick={() => step(-1)}
            aria-label="Previous plate"
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/25 transition-[background-color,border-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 active:scale-[0.94]"
          >
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M11 4 6 9l5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex min-w-[4.5rem] items-center justify-center gap-1.5 font-mono text-[13px] font-medium tabular-nums">
            <TextRoll at={pos} prev={prev} duration={duration * 0.7}>
              {(p) => String(mod(p, n) + 1).padStart(2, "0")}
            </TextRoll>
            <span className="opacity-55">/ {String(n).padStart(2, "0")}</span>
          </div>

          <button
            type="button"
            data-nav
            onClick={() => step(1)}
            aria-label="Next plate"
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/25 transition-[background-color,border-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 active:scale-[0.94]"
          >
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="m7 4 5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes ed-roll-out {
          to { transform: translateY(calc(var(--roll-dir) * -110%)); opacity: 0; }
        }
        @keyframes ed-roll-in {
          from { transform: translateY(calc(var(--roll-dir) * 110%)); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .editorial-roll { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

export default ShutterBlinds;
