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

export const DEFAULT_CONTACT_PLATES: EditorialPlate[] = [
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

export const MOTION_CONTACT_PLATES: EditorialPlate[] = [
  DEFAULT_CONTACT_PLATES[4],
  DEFAULT_CONTACT_PLATES[1],
  DEFAULT_CONTACT_PLATES[6],
  DEFAULT_CONTACT_PLATES[0],
  DEFAULT_CONTACT_PLATES[7],
  DEFAULT_CONTACT_PLATES[3],
  DEFAULT_CONTACT_PLATES[2],
  DEFAULT_CONTACT_PLATES[5],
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

export interface ContactSheetLoupeProps {
  plates?: EditorialPlate[];
  duration?: number;
  className?: string;
}

/**
 * Inspired by a 35mm darkroom proof sheet on a warm light table.
 * Hover frames to glide a grease-pencil selection border and preview tones;
 * click any frame to open the full-stage shutter inspector with filmstrip navigation.
 */
export function ContactSheetLoupe({
  plates = DEFAULT_CONTACT_PLATES,
  duration = 0.85,
  className = "",
}: ContactSheetLoupeProps) {
  const n = plates.length;
  const [selectedIdx, setSelectedIdx] = React.useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = React.useState<number>(0);
  const [prev, setPrev] = React.useState<{ pos: number; dir: number } | null>(null);
  const [wipeKey, setWipeKey] = React.useState(0);

  const activeIdx = selectedIdx !== null ? selectedIdx : hoveredIdx;
  const activePlate = plates[mod(activeIdx, n)];

  const stageTone = selectedIdx !== null ? activePlate.tone : "#f2efe8";
  const ink = inkFor(stageTone);

  const openPlate = (idx: number) => {
    setPrev(selectedIdx !== null ? { pos: selectedIdx, dir: idx >= selectedIdx ? 1 : -1 } : null);
    setSelectedIdx(idx);
    setHoveredIdx(idx);
    setWipeKey((k) => k + 1);
  };

  const stepSelected = React.useCallback(
    (dir: 1 | -1) => {
      setSelectedIdx((cur) => {
        if (cur === null) return null;
        const next = mod(cur + dir, n);
        setPrev({ pos: cur, dir });
        setHoveredIdx(next);
        setWipeKey((k) => k + 1);
        return next;
      });
    },
    [n]
  );

  React.useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowRight") stepSelected(1);
      if (e.key === "ArrowLeft") stepSelected(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, stepSelected]);

  return (
    <section
      aria-label="Contact Sheet Proof Table"
      className={`relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden px-4 py-10 select-none sm:px-8 sm:py-12 ${className}`}
      style={{
        backgroundColor: modern(stageTone),
        color: modern(ink),
        transition: `background-color ${duration}s ${EASE}, color ${duration}s ${EASE}`,
      }}
    >
      <div className="mx-auto flex w-full max-w-[980px] items-center justify-between gap-4 border-b border-current/15 pb-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-70">
            PROOF SHEET 35MM
          </span>
          <span className="hidden font-mono text-[11px] opacity-45 sm:inline">
            // {activePlate.id} · {activePlate.title.toUpperCase()}
          </span>
        </div>

        {selectedIdx !== null ? (
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            className="cursor-pointer border border-current/30 px-3 py-1 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors hover:border-current hover:bg-current/10"
          >
            Back to Sheet [ESC]
          </button>
        ) : (
          <span className="font-mono text-[11px] opacity-55">CLICK ANY FRAME TO INSPECT</span>
        )}
      </div>

      <div className="mx-auto my-6 flex w-full max-w-[980px] flex-1 items-center justify-center">
        {selectedIdx === null ? (
          <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {plates.map((plate, idx) => {
              const isHover = hoveredIdx === idx;
              return (
                <button
                  key={plate.id}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => openPlate(idx)}
                  className="group relative flex cursor-pointer flex-col bg-[#fbfaf7] p-2 pb-2.5 text-left text-[#151515] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                  style={{
                    boxShadow: isHover
                      ? "0 22px 36px -20px rgba(0,0,0,0.32), 0 0 0 1.5px #151515"
                      : "0 8px 18px -14px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.08)",
                  }}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#e8e5dd]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px]">
                    <span className="font-semibold">{plate.id}</span>
                    <span className="truncate pl-2 opacity-60">{plate.title}</span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-[1fr_340px]">
            <div className="relative mx-auto w-full max-w-[420px] bg-[#fbfaf7] p-3.5 pb-8 text-[#151515] shadow-[0_36px_64px_-28px_rgba(0,0,0,0.48)]">
              <div
                key={wipeKey}
                className="editorial-shutter relative aspect-[4/5] w-full overflow-hidden bg-black/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePlate.src}
                  alt={activePlate.alt}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.1em] text-black/55">
                <span>FRAME {activePlate.id}</span>
                <span>{activePlate.tone.toUpperCase()}</span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6">
              <div>
                <div className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-65">
                  {activePlate.issue}
                </div>
                <h2 className="mt-2 text-4xl leading-[1.02] font-semibold tracking-[-0.045em] sm:text-5xl">
                  <TextRoll at={selectedIdx} prev={prev} duration={0.75}>
                    {(p) => plates[mod(p, n)].title}
                  </TextRoll>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed opacity-80">
                  <TextRoll at={selectedIdx} prev={prev} duration={0.75}>
                    {(p) => plates[mod(p, n)].caption}
                  </TextRoll>
                </p>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto py-1">
                {plates.map((p, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openPlate(idx)}
                      aria-label={`Inspect ${p.title}`}
                      className={`relative h-12 w-9 shrink-0 cursor-pointer overflow-hidden border transition-all duration-300 ${
                        active
                          ? "scale-105 border-current opacity-100"
                          : "border-current/20 opacity-45 hover:opacity-85"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt="" className="h-full w-full object-cover" />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => stepSelected(-1)}
                  aria-label="Previous frame"
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/25 transition-colors hover:border-current/70 hover:bg-current/10"
                >
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                    <path
                      d="M11 4 6 9l5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <span className="font-mono text-[13px] font-medium tabular-nums">
                  {String(selectedIdx + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => stepSelected(1)}
                  aria-label="Next frame"
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-current/25 transition-colors hover:border-current/70 hover:bg-current/10"
                >
                  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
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
          </div>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-[980px] items-center justify-between font-mono text-[10.5px] opacity-55">
        <span>KILO UI · DARKROOM CONTACT SHEET</span>
        <span>{plates.length} ARCHIVAL PLATES</span>
      </div>

      <style>{`
        @keyframes ed-roll-out {
          to { transform: translateY(calc(var(--roll-dir) * -110%)); opacity: 0; }
        }
        @keyframes ed-roll-in {
          from { transform: translateY(calc(var(--roll-dir) * 110%)); opacity: 0; }
        }
        @keyframes ed-shutter-reveal {
          from { clip-path: inset(0 0 100% 0); transform: scale(1.06); }
          to { clip-path: inset(0 0 0 0); transform: scale(1); }
        }
        .editorial-shutter {
          animation: ed-shutter-reveal 0.8s cubic-bezier(0.76, 0, 0.24, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .editorial-roll, .editorial-shutter { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

export default ContactSheetLoupe;
