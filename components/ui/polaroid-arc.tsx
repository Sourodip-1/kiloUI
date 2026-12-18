"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export type ArcSlide = {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  /** The background while this slide is at the front. */
  tone: string;
};

export interface PolaroidArcProps {
  /** Seven or more works best, so the wheel can turn for ever without a photo jumping into view. */
  slides?: ArcSlide[];
  /** How long a turn takes, in seconds. */
  duration?: number;
  /** Explicit height for the carousel container. */
  height?: number | string;
  className?: string;
}

export const DEFAULT_POLAROID_SLIDES: ArcSlide[] = [
  {
    title: "Citrus",
    alt: "A person in red sunglasses and a green jacket against orange",
    caption: "Editorial, spring issue",
    src: "https://cdn.21st.dev/assets/mirror/3b/3bb078492f3e6b7b2e411adcb66efb67de1d868a71023567df7e49770caf2759.webp",
    tone: "#e08a52",
  },
  {
    title: "Green Room",
    alt: "A blurred dancer in white against a green backdrop",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/96/96534974eb49bb0e5a352f251a69da6a4b11a6c691eaa20df96e8c21b665e569.webp",
    tone: "#8fa77f",
  },
  {
    title: "Pink Hour",
    alt: "A person in a pink blazer against pink",
    caption: "Editorial, colour stories",
    src: "https://cdn.21st.dev/assets/mirror/3c/3cbe946fb0d67e3ea99ee0c861b1f9a4257f181200234bd461298577e3902b20.webp",
    tone: "#e6b6c1",
  },
  {
    title: "High Noon",
    alt: "A person in a red outfit against a clear blue sky",
    caption: "Editorial, summer issue",
    src: "https://cdn.21st.dev/assets/mirror/88/8817490ab1af62dc8becfbc2c122b30c678b995f1e1e6fc1011538899d2f64bf.webp",
    tone: "#93b4d6",
  },
  {
    title: "Peekaboo",
    alt: "A person peering through yellow-painted fingers against magenta",
    caption: "Editorial, colour stories",
    src: "https://cdn.21st.dev/assets/mirror/5e/5eea8fe53aa88dd9aba2e1cbcce10d5cb3b74462d4bc28d75f714c265cafbabf.webp",
    tone: "#bf5f8e",
  },
  {
    title: "Yellow",
    alt: "A person in a yellow and black jacket in a yellow room",
    caption: "Editorial, menswear",
    src: "https://cdn.21st.dev/assets/mirror/3e/3e9a39eb7c2d9ec200ae5c009a2556580e4447f25212ee08985792e6626ecb59.webp",
    tone: "#e3c463",
  },
  {
    title: "Blue Note",
    alt: "A person in a blue suit sitting on white sheets against teal",
    caption: "Editorial, tailoring",
    src: "https://cdn.21st.dev/assets/mirror/b2/b20736eb1c9511339d0a6dd78b1688b28479e964e741044a08c3dfa5aa7a7cb9.webp",
    tone: "#5f9597",
  },
  {
    title: "Red Line",
    alt: "A person in a red suit against a dark backdrop",
    caption: "Editorial, tailoring",
    src: "https://cdn.21st.dev/assets/mirror/a9/a9a19a4c073cd0d7098c51866a2a1e0f4caf67c042c38c4f47101b2d9e215568.webp",
    tone: "#2b2425",
  },
];

export const MOTION_POLAROID_SLIDES: ArcSlide[] = [
  {
    title: "Procession",
    alt: "A figure in a yellow robe walking, caught in a multiple exposure against orange",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/0a/0aabcb5a22e5bc67dcb561d7b544bd52d518d3040b2f6a45e348d2c77b7e92a0.webp",
    tone: "#d87a3b",
  },
  {
    title: "Turn",
    alt: "A dancer spinning in a swirling, colourful dress",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/76/760a67b082183370900b6f059af09fa02a70e18893162ab7003fafddb6a6b968.webp",
    tone: "#a89f91",
  },
  {
    title: "Heat",
    alt: "Blurred dancers moving through orange light",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/56/568de028f92375c3a70e1ec1a3755c218f95e2a7813d5bd5580195da66bebea6.webp",
    tone: "#c95b38",
  },
  {
    title: "Encore",
    alt: "Dancers on a dark stage dissolving into trails of pink and blue light",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/a4/a46338d079106c75d677588e79e0c89dd6ed83bb1cef4e891d7d0f90eba522f6.webp",
    tone: "#231e33",
  },
  {
    title: "Orchard",
    alt: "A person in a green dress holding an apple",
    caption: "Editorial, autumn issue",
    src: "https://cdn.21st.dev/assets/mirror/da/da1c0eb311d45b394f85d1629b83535cacb1386044c497a9bc24d83544b7fadb.webp",
    tone: "#6b8868",
  },
  {
    title: "Afterglow",
    alt: "A blurred figure in violet and orange light",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/a6/a692ef8f461284b6a292a85bb4c5c284d3cbb7cab8134417e9aeb3f31abf4cee.webp",
    tone: "#5d3b75",
  },
  {
    title: "Night Market",
    alt: "A crowd blurred into streaks under neon lights",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/f7/f7855a5859c4f254cec2a6a8ce3313196276bd1996b50cdb011c137abc5e6774.webp",
    tone: "#1f2430",
  },
  {
    title: "Tide",
    alt: "A blurred figure in a bright swimsuit on a beach",
    caption: "Motion study",
    src: "https://cdn.21st.dev/assets/mirror/b2/b2ac414c4abb2616d3e6aa5648bfd128dd69032ba412259a0ec170b792f7187f.webp",
    tone: "#7daac4",
  },
];

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
// After a throw the wheel is already moving, so it only slows into place.
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
// A slight, fixed tilt for each print, so the fan looks laid out by hand. The one at the front sits straight.
const TILT = [-2.4, 1.8, -1.2, 2.6, -1.8, 1.1, -2.8, 1.5];
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Dark words on a light tone, light words on a dark one. */
function inkFor(hex: string) {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#151515" : "#f6f4ef";
}

/** A hex colour in modern syntax, so the browser eases between tones through Oklab, evenly, with no muddy middle. */
function modern(hex: string) {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  return `color(srgb ${[0, 2, 4]
    .map((i) => (parseInt(full.slice(i, i + 2), 16) / 255).toFixed(4))
    .join(" ")})`;
}

/**
 * A slideshow on a wheel: instant photos fanned round a large arc whose hub sits below the screen. Each turn
 * brings the next print to the top while the background eases to its tone, and the title, set round the same
 * arc, rolls away with the old print as the new one rolls in. Arrows, swipes, the arrow keys and the prints
 * either side all turn it.
 */
export function PolaroidArc({
  slides = DEFAULT_POLAROID_SLIDES,
  duration = 1.1,
  height = "620px",
  className = "",
}: PolaroidArcProps) {
  const rawId = useId();
  const arcPathId = `polaroid-arc-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const host = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const titles = useRef<SVGGElement>(null);
  const isHoveredRef = useRef(false);
  const n = slides.length;
  // pos counts turns without wrapping, so the wheel always takes the short way round.
  const [pos, setPos] = useState(0);
  const [prev, setPrev] = useState<{ pos: number; dir: number } | null>(null);
  const [geo, setGeo] = useState({ w: 0, h: 0, cx: 0, cy: 0, R: 0, cw: 0, step: 0, fs: 0, rt: 0, still: false });
  const busy = useRef(false);
  const posRef = useRef(0);
  const swiped = useRef(false);
  const reduced = useRef(false);
  // True while the wheel settles from a throw, so it eases out instead of starting from rest.
  const [thrown, setThrown] = useState(false);
  const geoRef = useRef(geo);
  useEffect(() => {
    geoRef.current = geo;
  }, [geo]);

  useEffect(() => {
    slides.forEach((sl) => {
      const img = new Image();
      img.src = sl.src;
    });
  }, [slides]);

  // The wheel: big enough that five prints sit on screen, its hub well below the bottom edge.
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = host.current!;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const phone = w < 640;
      const cw = phone ? w * 0.6 : Math.min(w * (w < 1024 ? 0.36 : 0.2), h * 0.32);
      // The print: 5% border, a 4:5 photo and a strip for the caption.
      const ch = cw * 1.345;
      const R = phone ? w * 1.35 : Math.max(w * 0.8, h * 1.2);
      const front = h * (phone ? 0.55 : 0.6);
      const step = ((cw * (phone ? 1.12 : 1.16)) / R) * (180 / Math.PI);
      const fs = phone ? w * 0.16 : Math.min(h * 0.17, w * 0.11);
      setGeo({ w, h, cx: w / 2, cy: front + R, R, cw, step, fs, rt: R + ch / 2 + h * 0.035, still: reduced.current });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = useCallback(
    (to: number, force = false) => {
      if ((busy.current && !force) || !n || to === posRef.current) return;
      busy.current = true;
      setTimeout(() => (busy.current = false), duration * 600);
      setPrev({ pos: posRef.current, dir: to > posRef.current ? 1 : -1 });
      posRef.current = to;
      setPos(to);
    },
    [n, duration],
  );

  // The title rolls round the arc with the wheel, in two beats: the old one leaves along the curve and is gone
  // before the new one rolls in behind it, so the two never sit on top of each other.
  useLayoutEffect(() => {
    const box = titles.current;
    if (!box || !prev || reduced.current) return;
    const turn = geo.step * 1.2;
    const ms = duration * 1000;
    [...box.children].forEach((node) => {
      const outgoing = node.getAttribute("data-pos") === String(prev.pos);
      node.getAnimations().forEach((a) => a.cancel());
      if (outgoing) {
        node.animate(
          [
            { transform: "rotate(0deg)", opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.15 },
            { opacity: 0, offset: 0.7 },
            { transform: `rotate(${-prev.dir * turn}deg)`, opacity: 0, offset: 1 },
          ],
          { duration: ms * 0.5, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "forwards" },
        );
      } else {
        node.animate(
          [
            { transform: `rotate(${prev.dir * turn}deg)`, opacity: 0 },
            { opacity: 1, offset: 0.5 },
            { transform: "rotate(0deg)", opacity: 1 },
          ],
          { duration: ms * 0.6, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both", delay: ms * 0.5 },
        );
      }
    });
  }, [pos, prev, duration, geo.step]);

  // Keys, and dragging: the wheel follows the finger, carries a throw and settles on the nearest print.
  useEffect(() => {
    const el = host.current!;
    const onKey = (e: KeyboardEvent) => {
      if (!isHoveredRef.current && !el.contains(document.activeElement)) return;
      setThrown(false);
      if (e.key === "ArrowRight") go(posRef.current + 1);
      if (e.key === "ArrowLeft") go(posRef.current - 1);
    };
    let d: { id: number; x: number; y: number; moved: boolean; t: number; lastX: number; v: number; deg: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest("[data-arrow]")) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, t: performance.now(), lastX: e.clientX, v: 0, deg: 0 };
      swiped.current = false;
    };
    const move = (e: PointerEvent) => {
      const w = wheel.current;
      if (!d || e.pointerId !== d.id || !w) return;
      const dx = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 6) return;
        // A mostly vertical swipe on touch scrolls the page.
        if (e.pointerType !== "mouse" && Math.abs(e.clientY - d.y) > Math.abs(dx)) {
          d = null;
          return;
        }
        d.moved = true;
        swiped.current = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "";
      }
      const { R, step } = geoRef.current;
      // Degrees of wheel per pixel, so the print at the top moves exactly with the finger.
      const per = 180 / (Math.PI * R);
      const now = performance.now();
      const dt = Math.max(0.008, (now - d.t) / 1000);
      d.v = d.v * 0.6 + (((e.clientX - d.lastX) * per) / dt) * 0.4;
      d.lastX = e.clientX;
      d.t = now;
      // A little resistance past two prints, where the hidden ones swap ends.
      const raw = dx * per;
      const lim = step * 2;
      d.deg = Math.abs(raw) > lim ? Math.sign(raw) * (lim + (Math.abs(raw) - lim) * 0.35) : raw;
      w.style.transition = "none";
      w.style.transform = `rotate(${-posRef.current * step + d.deg}deg)`;
    };
    const up = (e: PointerEvent) => {
      const w = wheel.current;
      if (!d || e.pointerId !== d.id || !w) return;
      const moved = d.moved;
      const held = performance.now() - d.t > 90;
      const proj = d.deg + (held ? 0 : Math.max(-240, Math.min(240, d.v))) * 0.28;
      d = null;
      delete el.dataset.dragging;
      if (!moved) return;
      const { step } = geoRef.current;
      // The throw picks how many prints to turn, at most two at once.
      const steps = Math.max(-2, Math.min(2, Math.round(-proj / step)));
      const to = posRef.current + steps;
      const ms = reduced.current ? "0s" : `${duration * 0.85}s`;
      w.style.transition = `transform ${ms} ${SETTLE}`;
      w.style.transform = `rotate(${-to * step}deg)`;
      setThrown(true);
      if (steps) go(to, true);
    };
    window.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [go, duration]);

  const index = mod(pos, n);
  const slide = slides[index] ?? slides[0];
  const ink = inkFor(slide.tone);
  const ms = geo.still ? "0s" : `${duration}s`;
  const { cx, cy, rt } = geo;
  // The title's arc: 80 degrees either side of the top, centred on the wheel's hub.
  const arc = (deg: number) => ({ x: cx + rt * Math.sin((deg * Math.PI) / 180), y: cy - rt * Math.cos((deg * Math.PI) / 180) });
  const [l, r] = [arc(-80), arc(80)];
  const titleSize = (t: string) => Math.min(geo.fs, (geo.w * 0.88) / (Math.max(6, t.length) * 0.52));
  const shown = prev && prev.pos !== pos ? [prev.pos, pos] : [pos];
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <section
      ref={host}
      tabIndex={0}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      aria-roledescription="carousel"
      aria-label="Photographs"
      className={`relative w-full min-h-[32rem] cursor-grab touch-pan-y overflow-hidden select-none outline-none data-[dragging]:cursor-grabbing ${className}`}
      style={{
        height: resolvedHeight,
        backgroundColor: modern(slide.tone),
        color: modern(ink),
        transition: `background-color ${ms} ${EASE}, color ${ms} ${EASE}`,
      }}
    >
      {geo.R > 0 && (
        <>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible" width={geo.w} height={geo.h}>
            <defs>
              <path id={arcPathId} d={`M ${l.x} ${l.y} A ${rt} ${rt} 0 0 1 ${r.x} ${r.y}`} fill="none" />
            </defs>
            <g ref={titles} className="polaroid-title">
              {shown.map((p) => {
                const t = slides[mod(p, n)].title;
                return (
                  <g key={p} data-pos={p} style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" }}>
                    <text fill="currentColor" fontSize={titleSize(t)} fontWeight={600} letterSpacing="-0.045em" textAnchor="middle">
                      <textPath href={`#${arcPathId}`} startOffset="50%">
                        {t}
                      </textPath>
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* The wheel: its hub below the screen, turned so the current print is at the top. */}
          <div
            ref={wheel}
            className="absolute"
            style={{ left: cx, top: cy, transform: `rotate(${-pos * geo.step}deg)`, transition: `transform ${thrown ? `${geo.still ? 0 : duration * 0.85}s` : ms} ${thrown ? SETTLE : EASE}` }}
          >
            {slides.map((s, i) => {
              // Each print takes the place on the wheel nearest the front; ones far round are hidden, so the
              // hand-over from one end of the list to the other happens out of sight.
              const slot = i + n * Math.round((pos - i) / n);
              const rel = slot - pos;
              const near = Math.abs(rel) <= 2;
              return (
                <div
                  key={i}
                  className="absolute top-0 left-0 origin-top-left"
                  style={{ width: geo.cw, transform: `rotate(${slot * geo.step}deg) translateY(${-geo.R}px) translate(-50%, -50%)` }}
                >
                  <button
                    type="button"
                    tabIndex={rel === 0 || !near ? -1 : 0}
                    aria-hidden={rel !== 0 && !near}
                    aria-label={rel === 0 ? undefined : `Go to ${s.title}`}
                    aria-current={rel === 0 ? "true" : undefined}
                    onClick={() => {
                      if (rel === 0 || swiped.current) return;
                      setThrown(false);
                      go(slot);
                    }}
                    className="block w-full cursor-pointer bg-[#fbfaf7] p-[5%] pb-0 text-left text-[#151515] transition-[scale,rotate,opacity,box-shadow] ease-[cubic-bezier(0.76,0,0.24,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current aria-[current]:cursor-grab"
                    style={{
                      transitionDuration: ms,
                      // The front print is lifted: larger, square on and with a deeper shadow than the fan behind it.
                      boxShadow:
                        rel === 0
                          ? "0 34px 60px -26px rgba(0,0,0,0.45), 0 10px 22px -12px rgba(0,0,0,0.22)"
                          : "0 14px 30px -18px rgba(0,0,0,0.32), 0 2px 6px -3px rgba(0,0,0,0.12)",
                      scale: rel === 0 ? "1" : "0.8",
                      rotate: `${rel === 0 ? 0 : TILT[i % TILT.length]}deg`,
                      opacity: near ? (rel === 0 ? 1 : Math.abs(rel) === 1 ? 0.95 : 0.85) : 0,
                      pointerEvents: near ? undefined : "none",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- a print on the wheel */}
                    <img src={s.src} alt={rel === 0 ? s.alt : ""} draggable={false} className="aspect-[4/5] w-full object-cover" />
                    <span className="block" style={{ height: geo.cw * 0.17 }} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* The caption, then the way round with the count between the arrows: centred under the front print, clear
          of the fan. */}
      <Swap at={pos} prev={prev} duration={duration} className="absolute inset-x-0 bottom-[calc(5%+68px)] z-[5] px-6 text-center text-[15px] leading-[22px] font-medium">
        {(p) => slides[mod(p, n)].caption ?? ""}
      </Swap>
      <div className="absolute inset-x-0 bottom-[5%] z-[5] flex items-center justify-center gap-5">
        <button
          type="button"
          data-arrow
          onClick={() => {
            setThrown(false);
            go(pos - 1);
          }}
          aria-label="Previous photo"
          className="grid size-12 cursor-pointer place-items-center rounded-full border border-current/25 transition-[background-color,border-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M11 4 6 9l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <p className="flex min-w-[4.5rem] items-center justify-center gap-[0.3em] text-[14px] leading-[22px] font-medium tabular-nums">
          <Swap at={pos} prev={prev} duration={duration}>
            {(p) => String(mod(p, n) + 1).padStart(2, "0")}
          </Swap>
          <span>/ {String(n).padStart(2, "0")}</span>
        </p>
        <button
          type="button"
          data-arrow
          onClick={() => {
            setThrown(false);
            go(pos + 1);
          }}
          aria-label="Next photo"
          className="grid size-12 cursor-pointer place-items-center rounded-full border border-current/25 transition-[background-color,border-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-current/60 hover:bg-current/10 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="m7 4 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <h2 className="sr-only" aria-live="polite">
        {slide.title}, {index + 1} of {n}
      </h2>
      <style>{`
        .polaroid-title { animation: polaroid-in 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.2s backwards; }
        @keyframes polaroid-in { from { opacity: 0; } }
        @keyframes polaroid-leave { to { transform: translateY(calc(var(--dir) * -110%)); } }
        @keyframes polaroid-arrive { from { transform: translateY(calc(var(--dir) * 110%)); } }
        @media (prefers-reduced-motion: reduce) { .polaroid-title, .polaroid-swap { animation: none !important; } }
      `}</style>
    </section>
  );
}

/** Old and new text in one cell, clipped top and bottom only: they roll together, the old out as the new comes in. */
function Swap({
  at,
  prev,
  duration,
  className = "",
  children,
}: {
  at: number;
  prev: { pos: number; dir: number } | null;
  duration: number;
  className?: string;
  children: (p: number) => string;
}) {
  const dir = prev?.dir ?? 1;
  const cell = (p: number, leaving: boolean) => (
    <span key={`${leaving ? "out" : "in"}-${p}-${at}`} aria-hidden={leaving} className="[grid-area:1/1] block py-[0.15em] [clip-path:inset(0_-100vw)]">
      <span
        className="polaroid-swap block"
        style={{
          ["--dir" as string]: dir,
          animation: prev ? `${leaving ? "polaroid-leave" : "polaroid-arrive"} ${duration * 0.8}s cubic-bezier(0.76, 0, 0.24, 1) ${leaving ? 0 : duration * 0.06}s both` : undefined,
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

export default PolaroidArc;
