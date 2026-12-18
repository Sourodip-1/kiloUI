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

export const DEFAULT_FOLIO_PLATES: EditorialPlate[] = [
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

export const MOTION_FOLIO_PLATES: EditorialPlate[] = [
  DEFAULT_FOLIO_PLATES[4],
  DEFAULT_FOLIO_PLATES[1],
  DEFAULT_FOLIO_PLATES[6],
  DEFAULT_FOLIO_PLATES[0],
  DEFAULT_FOLIO_PLATES[7],
  DEFAULT_FOLIO_PLATES[3],
  DEFAULT_FOLIO_PLATES[2],
  DEFAULT_FOLIO_PLATES[5],
];

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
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

export interface FolioSpreadProps {
  plates?: EditorialPlate[];
  duration?: number;
  className?: string;
}

/**
 * An open physical art-book resting on a tone-matched studio table.
 * Drag horizontally across the spread (or click controls / use arrow keys)
 * to turn the heavy paper sheet in 3D with live spine crease shading.
 */
export function FolioSpread({
  plates = DEFAULT_FOLIO_PLATES,
  duration = 0.95,
  className = "",
}: FolioSpreadProps) {
  const n = plates.length;
  const hostRef = React.useRef<HTMLElement>(null);
  const [pos, setPos] = React.useState(0);
  const [prev, setPrev] = React.useState<{ pos: number; dir: number } | null>(null);

  const [turn, setTurn] = React.useState<{
    dir: 1 | -1;
    fromPos: number;
    toPos: number;
    progress: number;
    dragging: boolean;
  } | null>(null);

  const busyRef = React.useRef(false);
  const posRef = React.useRef(0);
  const hoveredRef = React.useRef(false);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const commitTurn = React.useCallback(
    (dir: 1 | -1, fromDrag = false) => {
      if (busyRef.current || !n) return;
      busyRef.current = true;
      clearTimers();

      const fromPos = posRef.current;
      const toPos = fromPos + dir;

      if (fromDrag) {
        setTurn((t) =>
          t
            ? { ...t, progress: 1, dragging: false }
            : { dir, fromPos, toPos, progress: 1, dragging: false }
        );
      } else {
        setTurn({ dir, fromPos, toPos, progress: 0, dragging: true });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTurn({ dir, fromPos, toPos, progress: 1, dragging: false });
          });
        });
      }

      const midTimer = window.setTimeout(() => {
        setPrev({ pos: fromPos, dir });
        posRef.current = toPos;
        setPos(toPos);
      }, duration * 380);

      const endTimer = window.setTimeout(() => {
        setTurn(null);
        busyRef.current = false;
      }, duration * 920);

      timersRef.current.push(midTimer, endTimer);
    },
    [n, duration, clearTimers]
  );

  React.useEffect(() => {
    const el = hostRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (!el || (!hoveredRef.current && !el.contains(document.activeElement))) return;
      if (e.key === "ArrowRight") commitTurn(1);
      if (e.key === "ArrowLeft") commitTurn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commitTurn]);

  const dragRef = React.useRef<{ id: number; startX: number; moved: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || busyRef.current || (e.target as HTMLElement).closest("[data-nav]")) return;
    dragRef.current = { id: e.pointerId, startX: e.clientX, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) < 8) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const width = Math.max(260, e.currentTarget.clientWidth * 0.55);
    const dir: 1 | -1 = dx < 0 ? 1 : -1;
    const progress = Math.max(0, Math.min(1, Math.abs(dx) / width));
    const fromPos = posRef.current;
    setTurn({ dir, fromPos, toPos: fromPos + dir, progress, dragging: true });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    dragRef.current = null;
    if (!d.moved || !turn) return;

    if (turn.progress > 0.28) {
      commitTurn(turn.dir, true);
    } else {
      setTurn((t) => (t ? { ...t, progress: 0, dragging: false } : null));
      const cancelTimer = window.setTimeout(() => {
        setTurn(null);
      }, 360);
      timersRef.current.push(cancelTimer);
    }
  };

  const currentIdx = mod(pos, n);
  const current = plates[currentIdx];

  const fromPlate = turn ? plates[mod(turn.fromPos, n)] : current;
  const toPlate = turn ? plates[mod(turn.toPos, n)] : current;

  const activePlate = turn ? (turn.progress > 0.48 ? toPlate : fromPlate) : current;
  const ink = inkFor(activePlate.tone);

  const leafDeg = turn
    ? turn.dir === 1
      ? -turn.progress * 180
      : -(1 - turn.progress) * 180
    : 0;

  const frontPlate = turn ? (turn.dir === 1 ? fromPlate : toPlate) : current;
  const backPlate = turn ? (turn.dir === 1 ? toPlate : fromPlate) : current;
  const backPos = turn ? (turn.dir === 1 ? turn.toPos : turn.fromPos) : pos;

  const leftUnderPlate = turn ? (turn.dir === 1 ? fromPlate : toPlate) : current;
  const leftUnderPos = turn ? (turn.dir === 1 ? turn.fromPos : turn.toPos) : pos;
  const rightUnderPlate = turn ? (turn.dir === 1 ? toPlate : fromPlate) : current;

  const shadowPeak = turn ? Math.sin(turn.progress * Math.PI) : 0;

  return (
    <section
      ref={hostRef}
      tabIndex={0}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      aria-label="Folio Spread Lookbook"
      className={`relative flex min-h-[600px] w-full flex-col items-center justify-between overflow-hidden px-4 py-10 select-none outline-none sm:px-8 sm:py-12 ${className}`}
      style={{
        backgroundColor: modern(activePlate.tone),
        color: modern(ink),
        transition: `background-color ${duration}s ${EASE}, color ${duration}s ${EASE}`,
      }}
    >
      <div className="flex w-full max-w-[940px] items-baseline justify-between gap-4 text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
        <span>FOLIO // ARCHIVE SPREAD</span>
        <TextRoll at={pos} prev={prev} duration={duration * 0.75}>
          {(p) => plates[mod(p, n)].issue}
        </TextRoll>
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative my-6 w-full max-w-[920px] cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ perspective: "2200px" }}
      >
        <div
          className="relative mx-auto grid aspect-[1.52/1] w-full grid-cols-2 rounded-[3px] bg-[#f7f5f0] text-[#151515]"
          style={{
            boxShadow:
              "0 44px 72px -34px rgba(0,0,0,0.48), 0 14px 28px -16px rgba(0,0,0,0.28)",
          }}
        >
          <div className="relative flex flex-col justify-between overflow-hidden border-r border-black/10 p-5 sm:p-9 md:p-11">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-black/45">
              <span>PLATE {leftUnderPlate.id}</span>
              <span>{leftUnderPlate.tone.toUpperCase()}</span>
            </div>

            <div className="my-auto">
              <div
                className="mb-4 h-3 w-12 transition-colors duration-700"
                style={{ backgroundColor: modern(leftUnderPlate.tone) }}
              />
              <h2 className="text-3xl leading-[0.98] font-semibold tracking-[-0.045em] sm:text-5xl md:text-[3.5rem]">
                {leftUnderPlate.title}
              </h2>
              <p className="mt-3 max-w-[24ch] text-xs leading-relaxed text-black/60 sm:mt-4 sm:text-[14px]">
                {leftUnderPlate.caption}. Printed on uncoated 180gsm archival cotton stock.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-black/10 pt-3 font-mono text-[10px] text-black/45">
              <span>DRAG PAGE TO TURN</span>
              <span className="tabular-nums">
                {String(mod(leftUnderPos, n) + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            </div>

            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-10"
              style={{
                background:
                  "linear-gradient(to left, rgba(0,0,0,0.11), rgba(0,0,0,0.03) 45%, transparent)",
              }}
            />
          </div>

          <div className="relative overflow-hidden bg-[#eeece6] p-3 sm:p-5">
            <div className="relative h-full w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rightUnderPlate.src}
                alt={rightUnderPlate.alt}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>

            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  "linear-gradient(to right, rgba(0,0,0,0.14), rgba(0,0,0,0.03) 45%, transparent)",
              }}
            />
          </div>

          {turn && (
            <div
              className="pointer-events-none absolute inset-y-0 right-0 left-1/2 z-20 origin-left"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateY(${leafDeg}deg)`,
                transition: turn.dragging
                  ? "none"
                  : `transform ${duration * 0.85}s ${SETTLE}`,
              }}
            >
              <div
                className="absolute inset-0 overflow-hidden bg-[#f7f5f0] p-3 sm:p-5"
                style={{ backfaceVisibility: "hidden" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={frontPlate.src}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-black"
                  style={{ opacity: shadowPeak * 0.24 }}
                />
              </div>

              <div
                className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-[#f7f5f0] p-5 text-[#151515] sm:p-9 md:p-11"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-black/45">
                  <span>PLATE {backPlate.id}</span>
                  <span>{backPlate.tone.toUpperCase()}</span>
                </div>
                <div className="my-auto">
                  <div
                    className="mb-4 h-3 w-12"
                    style={{ backgroundColor: modern(backPlate.tone) }}
                  />
                  <h2 className="text-3xl leading-[0.98] font-semibold tracking-[-0.045em] sm:text-5xl md:text-[3.5rem]">
                    {backPlate.title}
                  </h2>
                  <p className="mt-3 max-w-[24ch] text-xs leading-relaxed text-black/60 sm:mt-4 sm:text-[14px]">
                    {backPlate.caption}. Printed on uncoated 180gsm archival cotton stock.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-black/10 pt-3 font-mono text-[10px] text-black/45">
                  <span>DRAG PAGE TO TURN</span>
                  <span className="tabular-nums">
                    {String(mod(backPos, n) + 1).padStart(2, "0")} /{" "}
                    {String(n).padStart(2, "0")}
                  </span>
                </div>
                <div
                  className="absolute inset-0 bg-black"
                  style={{ opacity: shadowPeak * 0.16 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-5">
        <button
          type="button"
          data-nav
          onClick={() => commitTurn(-1)}
          aria-label="Previous spread"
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

        <div className="flex min-w-[5rem] items-center justify-center gap-1.5 font-mono text-[13px] font-medium tabular-nums">
          <TextRoll at={pos} prev={prev} duration={duration * 0.7}>
            {(p) => String(mod(p, n) + 1).padStart(2, "0")}
          </TextRoll>
          <span className="opacity-55">/ {String(n).padStart(2, "0")}</span>
        </div>

        <button
          type="button"
          data-nav
          onClick={() => commitTurn(1)}
          aria-label="Next spread"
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

export default FolioSpread;
