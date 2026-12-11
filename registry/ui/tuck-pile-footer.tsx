"use client";

import * as React from "react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
} from "react";

/**
 * TuckPileFooter
 *
 * A dark closing footer with one physical idea: a loose pile of snapshots, a handwritten
 * note and a chalk sketch, tucked behind the link panel like prints pushed into a pocket.
 * Point at one and it slides up out of the pile, straightens and leans toward the pointer;
 * let go and it drops back in. Lifting the note uncovers a hidden sticker that mails you.
 */

export interface TuckLink {
  label: string;
  href: string;
  /** Shows the link as the current page (dimmed, underlined). */
  current?: boolean;
  /** A small count badge after the label. */
  badge?: string;
}

export interface TuckColumn {
  title: string;
  links: TuckLink[];
}

export interface TuckPhoto {
  src: string;
  alt: string;
  /** CSS object-position for the crop inside the print */
  position?: string;
}

export interface TuckPileFooterProps {
  /** Two short lines, top left. */
  headline?: [string, string];
  /** The quiet paragraph, top right. */
  intro?: string;
  /** Four photos, in pile order: desk, street, people, table. */
  photos?: TuckPhoto[];
  /** Optional custom renderer for each photo card (e.g. live UI component previews). */
  renderPhoto?: (photo: TuckPhoto, index: number) => React.ReactNode;
  /** The note card's handwritten lines. */
  note?: string[];
  columns?: TuckColumn[];
  /** Three tagline lines, bottom left; the last one is muted. */
  tagline?: [string, string, string];
  /** Oversized signature wordmark rendered below the footer columns. */
  wordmark?: string;
  /** Footer height, a definite length (used as min-height). */
  height?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PHOTOS: TuckPhoto[] = [
  {
    src: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=700&auto=format&fit=crop&q=80",
    alt: "Minimalist architectural facade in soft light",
  },
  {
    src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&auto=format&fit=crop&q=80",
    alt: "Sunlit interior studio corner",
    position: "40% 78%",
  },
  {
    src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&auto=format&fit=crop&q=80",
    alt: "Curved geometric architectural ribbons",
  },
  {
    src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700&auto=format&fit=crop&q=80",
    alt: "Clean modern pavilion courtyard",
  },
];

const DEFAULT_COLUMNS: TuckColumn[] = [
  {
    title: "Primitives",
    links: [
      { label: "Arc List", href: "/components/arc-list", badge: "New" },
      { label: "Not Found Screen", href: "/components/not-found-screen", badge: "New" },
      { label: "Circular Gallery", href: "/components/circular-gallery", badge: "New" },
      { label: "Orbital Horizon", href: "/components/orbital-horizon", badge: "New" },
      { label: "Spotlight Iris", href: "/components/spotlight-iris-hero" },
      { label: "Reading Morph", href: "/components/reading-morph-card" },
    ],
  },
  {
    title: "Registry",
    links: [
      { label: "All Components", href: "/components", current: true },
      { label: "Overview", href: "/overview" },
      { label: "Kilo/Icons", href: "/icons" },
      { label: "Mobile Primitives", href: "/mobile-primitives" },
      { label: "MCP Connect", href: "/mcp" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", href: "https://github.com/Sourodip-1/kiloUI" },
      { label: "NPM Package", href: "https://www.npmjs.com/package/@kilo-ui/cli" },
      { label: "API Registry", href: "/api/registry" },
      { label: "Releases", href: "https://github.com/Sourodip-1/kiloUI/releases" },
      { label: "MIT License", href: "https://github.com/Sourodip-1/kiloUI/blob/main/LICENSE" },
    ],
  },
];

export type CardKind = "photo" | "note" | "sketch";

export interface PileCard {
  id: string;
  kind: CardKind;
  photo?: number;
  cx: number;
  ncx: number;
  rest: number;
  nrest: number;
  lift: number;
  nlift: number;
  rr: number;
  lr: number;
  dx: number;
  z: number;
}

export const ASPECT = 1.6;

export const PILE: PileCard[] = [
  { id: "desk", kind: "photo", photo: 0, cx: 0.137, ncx: 0.17, rest: 0.75, nrest: 0.62, lift: 1.56, nlift: 1.45, rr: 3, lr: -3, dx: 0, z: 1 },
  { id: "cafe", kind: "photo", photo: 1, cx: 0.268, ncx: 0.31, rest: 0.42, nrest: 0.38, lift: 1.5, nlift: 1.4, rr: -14, lr: -5, dx: 0, z: 2 },
  { id: "note", kind: "note", cx: 0.44, ncx: 0.46, rest: 0.82, nrest: 0.98, lift: 1.52, nlift: 1.55, rr: 3, lr: 4, dx: 0, z: 3 },
  { id: "sketch", kind: "sketch", cx: 0.565, ncx: 0.6, rest: 0.54, nrest: 0.46, lift: 1.72, nlift: 1.5, rr: -3, lr: 5, dx: 0.02, z: 5 },
  { id: "hug", kind: "photo", photo: 2, cx: 0.703, ncx: 0.73, rest: 1.02, nrest: 0.86, lift: 2.0, nlift: 1.62, rr: -4, lr: 5, dx: 0.17, z: 4 },
  { id: "toast", kind: "photo", photo: 3, cx: 0.872, ncx: 0.8, rest: 0.72, nrest: 0.6, lift: 1.55, nlift: 1.45, rr: 9, lr: 13, dx: -0.05, z: 6 },
];

export function leanFor(offset: number, cw: number) {
  const o = Math.max(-1, Math.min(1, offset));
  return { tilt: o * 2.4, shift: o * cw * 0.035 };
}

export function nextPin(pinned: number | null, clicked: number): number | null {
  return pinned === clicked ? null : clicked;
}

const CSS =
  ".tpf-root{position:relative;box-sizing:border-box;width:100%;display:flex;flex-direction:column;overflow:hidden;container-type:inline-size;" +
  "font-family:'Inter Tight','Inter','Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;--cw:clamp(118px,17.9cqw,250px)}" +
  ".tpf-root *,.tpf-root *::before,.tpf-root *::after{box-sizing:border-box}" +
  ".tpf-top{position:relative;flex:1 0 auto;display:flex;flex-direction:column;min-height:calc(var(--cw) * 2.13)}" +
  ".tpf-copy{position:relative;z-index:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,38%);gap:32px;padding:40px 32px 0}" +
  ".tpf-h{margin:0;font-weight:600;font-size:clamp(26px,3.05cqw,44px);line-height:1.14;letter-spacing:-0.02em;color:#f2f1ee}" +
  ".tpf-h span{display:block}" +
  ".tpf-p{margin:0;max-width:460px;font-size:clamp(14px,1.44cqw,17px);line-height:1.5;color:#8d8d8a;font-weight:400}" +
  ".tpf-stage{position:relative;flex:1 0 auto;min-height:calc(var(--cw) * 1.18);clip-path:inset(-200vh -200vw 0 -200vw);z-index:1}" +
  ".tpf-card{--cx:var(--wcx);--rest:var(--wrest);--lift:var(--wlift);position:absolute;left:calc(var(--cx) * 100% - var(--cw) / 2);" +
  "bottom:calc((var(--rest) - 1.6) * var(--cw));width:var(--cw);height:calc(var(--cw) * 1.6);margin:0;padding:0;border:0;background:none;" +
  "cursor:pointer;z-index:var(--z);transform:translate(0,0) rotate(calc(var(--rr) * 1deg));" +
  "transition:transform .62s cubic-bezier(.22,.8,.24,1),opacity .5s ease;-webkit-tap-highlight-color:transparent;outline:none}" +
  ".tpf-root:not(.is-in) .tpf-card{transform:translate(0,calc((var(--rest) + .12) * var(--cw))) rotate(calc(var(--rr) * 1deg))}" +
  ".tpf-root.is-intro .tpf-card{transition-duration:.78s;transition-delay:calc(var(--i) * 95ms + 120ms)}" +
  ".tpf-card.is-up{z-index:30;transform:translate(calc(var(--dx) * var(--cw) + var(--shift,0px)),calc((var(--rest) - var(--lift)) * var(--cw))) rotate(calc(var(--lr) * 1deg + var(--tilt,0deg)))}" +
  ".tpf-card.is-settling{z-index:20}" +
  ".tpf-face{position:absolute;inset:0;display:block;padding:calc(var(--cw) * .03);background:#f3f1ec;border-radius:4px;" +
  "box-shadow:0 1px 0 rgba(255,255,255,.04),0 10px 26px -8px rgba(0,0,0,.65);transition:box-shadow .6s ease}" +
  ".tpf-card.is-up .tpf-face{box-shadow:0 2px 0 rgba(255,255,255,.04),0 26px 48px -12px rgba(0,0,0,.8)}" +
  ".tpf-card:focus-visible .tpf-face{outline:2px solid #f2f1ee;outline-offset:4px}" +
  ".tpf-img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;background:#2a2a28;user-select:none;-webkit-user-drag:none}" +
  ".tpf-slot{display:block;width:100%;height:100%;overflow:hidden;border-radius:2px;background:#0d0e11;position:relative}" +
  ".tpf-note .tpf-face{background:#1c1c1b;padding:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05),0 10px 26px -8px rgba(0,0,0,.7)}" +
  ".tpf-holes{position:absolute;left:8%;right:8%;top:calc(var(--cw) * .05);display:flex;justify-content:space-between}" +
  ".tpf-holes i{display:block;width:calc(var(--cw) * .032);height:calc(var(--cw) * .032);border-radius:50%;background:#0d0d0d;box-shadow:inset 0 1px 1px rgba(0,0,0,.8)}" +
  ".tpf-hand{position:absolute;left:8%;right:5%;top:calc(var(--cw) * .2);margin:0;transform:rotate(3deg);transform-origin:0 0;" +
  "font-family:'Gochi Hand','Comic Sans MS',cursive;font-size:calc(var(--cw) * .056);line-height:1.75;color:#ecebe6;text-align:left}" +
  ".tpf-hand span{display:block;white-space:nowrap}" +
  ".tpf-sketch .tpf-face svg{display:block;width:100%;height:100%;max-width:none;background:#1d211f}" +
  ".tpf-bottom{position:relative;z-index:2;display:grid;grid-template-columns:calc(51% - 32px) repeat(3,minmax(0,1fr));column-gap:16px;" +
  "padding:64px 32px 40px;background:#141414;border-top:1px solid rgba(255,255,255,.06)}" +
  ".tpf-brand{grid-column:1;grid-row:1;display:flex;flex-direction:column;justify-content:space-between;gap:48px;min-height:100%}" +
  ".tpf-mark{display:inline-flex;width:24px;height:24px;color:#f2f1ee;outline:none;border-radius:4px}" +
  ".tpf-mark:focus-visible{outline:2px solid #f2f1ee;outline-offset:4px}" +
  ".tpf-mark svg{display:block;width:100%;height:100%;max-width:none}" +
  ".tpf-tag{margin:0;font-weight:600;font-size:clamp(18px,1.86cqw,24px);line-height:1.22;letter-spacing:-0.015em;color:#f2f1ee}" +
  ".tpf-tag span{display:block}.tpf-tag span:last-child{color:#7f7f7c}" +
  ".tpf-col{min-width:0}" +
  ".tpf-ct{margin:0 0 14px;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#77776f}" +
  ".tpf-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}" +
  ".tpf-a{position:relative;display:inline-flex;align-items:center;gap:7px;padding:2px 0;font-size:14.5px;line-height:18px;color:#e9e8e4;text-decoration:none;" +
  "outline:none;border-radius:2px;transition:color .3s ease}" +
  ".tpf-a>b{font-weight:inherit;position:relative}" +
  ".tpf-a>b::after{content:'';position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:100% 50%;" +
  "transition:transform .45s cubic-bezier(.22,.8,.24,1)}" +
  ".tpf-a:hover>b::after,.tpf-a:focus-visible>b::after{transform:scaleX(1);transform-origin:0 50%}" +
  ".tpf-a:focus-visible{outline:2px solid #f2f1ee;outline-offset:3px}" +
  ".tpf-a[aria-current]{color:#7f7f7c}.tpf-a[aria-current]>b::after{transform:scaleX(1);opacity:.6}" +
  ".tpf-badge{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 5px;border-radius:8px;background:#2a2a28;color:#bdbcb6;font-size:10px;line-height:1;font-weight:600}" +
  ".tpf-wordmark{position:relative;z-index:2;width:100%;overflow:hidden;display:flex;justify-content:center;align-items:flex-end;background:#141414;padding:8px 16px 0;margin-bottom:-0.08em;user-select:none}" +
  ".tpf-wm-text{font-family:'Inter Tight','Inter',system-ui,sans-serif;font-weight:700;font-size:clamp(72px,18.5cqw,230px);line-height:0.84;letter-spacing:-0.045em;white-space:nowrap;" +
  "background:linear-gradient(180deg,rgba(242,241,238,0.42) 0%,rgba(242,241,238,0.16) 62%,rgba(242,241,238,0.03) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}" +
  ".tpf-wm-slash{color:var(--accent-green,#5ca904);opacity:0.85}" +
  ".tpf-copy,.tpf-bottom{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1)}" +
  ".tpf-root:not(.is-in) .tpf-copy,.tpf-root:not(.is-in) .tpf-bottom .tpf-col,.tpf-root:not(.is-in) .tpf-brand{opacity:0;transform:translateY(14px)}" +
  ".tpf-bottom .tpf-col,.tpf-brand{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1);transition-delay:calc(var(--i) * 80ms + 250ms)}" +
  "@container (max-width: 900px){.tpf-copy{grid-template-columns:minmax(0,1fr) minmax(0,46%);padding:32px 24px 0}.tpf-bottom{padding:48px 24px 32px}" +
  ".tpf-ul{gap:3px}.tpf-ct{margin-bottom:10px}}" +
  "@container (max-width: 759px){.tpf-root{--cw:clamp(100px,29cqw,180px)}" +
  ".tpf-card{--cx:var(--ncx);--rest:var(--nrest);--lift:var(--nlift)}" +
  ".tpf-top{min-height:0}.tpf-copy{grid-template-columns:1fr;gap:14px;padding:52px 20px 0}.tpf-note{z-index:7}.tpf-p{max-width:none}" +
  ".tpf-stage{min-height:calc(var(--cw) * 1.5)}.tpf-hand{font-size:max(9.5px,calc(var(--cw) * .07));line-height:1.55;left:7%;right:3%;top:calc(var(--cw) * .16)}" +
  ".tpf-bottom{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;row-gap:32px;padding:40px 20px 32px}" +
  ".tpf-brand{grid-column:1 / -1;grid-row:auto;min-height:0;gap:24px;order:9}}" +
  "@media (prefers-reduced-motion: reduce){.tpf-card,.tpf-copy,.tpf-bottom .tpf-col,.tpf-brand,.tpf-a>b::after,.tpf-face{transition:none!important}}";

function Sketch() {
  return (
    <svg viewBox="0 0 200 320" aria-hidden="true">
      <g fill="none" stroke="#e9e7df" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".88">
        <path d="M22 26 L176 24 L178 128 L24 130 Z" />
        <path d="M22 40 L177 38" />
        <circle cx="31" cy="32" r="2" />
        <circle cx="39" cy="32" r="2" />
        <path d="M38 62 L118 60 M38 74 L96 73" strokeWidth="3.4" />
        <path d="M38 96 L72 95 L72 110 L38 111 Z" />
        <path d="M128 58 L164 57 L165 116 L130 117 Z M130 117 L164 58" />
        <path d="M100 140 C98 162 102 178 98 196 M90 186 L98 198 L107 187" />
      </g>
      <g fill="none" stroke="#e9e7df" strokeWidth="1.8" strokeLinecap="round" opacity=".55">
        <path d="M46 64 C60 60 70 66 84 62" />
      </g>
      <ellipse cx="62" cy="236" rx="44" ry="24" fill="none" stroke="#e9e7df" strokeWidth="2" transform="rotate(-6 62 236)" opacity=".9" />
      <ellipse cx="148" cy="226" rx="34" ry="20" fill="none" stroke="#e45d6a" strokeWidth="2" transform="rotate(4 148 226)" opacity=".85" />
      <path d="M122 212 L176 244 M176 210 L122 242" stroke="#e45d6a" strokeWidth="2.4" strokeLinecap="round" opacity=".85" />
      <g fontFamily="'Gochi Hand','Comic Sans MS',cursive" fill="#ecebe6">
        <text x="40" y="242" fontSize="17" transform="rotate(-6 62 236)">hero v3</text>
        <text x="128" y="231" fontSize="15" opacity=".7">v2</text>
        <text x="110" y="162" fontSize="13" opacity=".8">scroll</text>
        <text x="30" y="292" fontSize="19" transform="rotate(-3 30 292)">ship it &#8594;</text>
      </g>
    </svg>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true">
      <path d="m144.4 264.7l-5.6 12.1v106.2h-79.6v-251.1h79.6v110.6l56.8-110.6h92.9l-72 120.4 72 130.7h-92.9z" fill="currentColor" />
      <path d="m385.2 127.1h85.2l-73.8 261.1h-79.6z" fill="var(--accent-green, #5ca904)" />
    </svg>
  );
}

export function TuckPileFooter({
  headline = ["Built in the open.", "Shipped to your stack."],
  intro = "Copy-pasteable React primitives, WebGL2 shaders, and kinetic motion systems engineered for Next.js & Tailwind CSS. Pick up any card in the pile or inspect the full registry.",
  photos = DEFAULT_PHOTOS,
  renderPhoto,
  note = ["kilo/ui", "v1.40.0 • Open Source", "152+ UI Primitives", "MIT Licensed"],
  columns = DEFAULT_COLUMNS,
  tagline = ["Sketch it. Build it.", "Ship it with CLI.", "Then the next one."],
  wordmark = "KILO/UI",
  height = "640px",
  className,
  style,
}: TuckPileFooterProps) {
  const root = useRef(null as HTMLElement | null);
  const stage = useRef(null as HTMLDivElement | null);
  const cards = useRef([] as (HTMLDivElement | null)[]);
  const [inView, setInView] = useState(false);
  const [arriving, setArriving] = useState(true);
  const [hover, setHover] = useState(null as number | null);
  const [focus, setFocus] = useState(null as number | null);
  const [pinned, setPinned] = useState(null as number | null);
  const [settling, setSettling] = useState([] as number[]);
  const timers = useRef(new Map() as Map<number, number>);
  const prevUp = useRef(new Set() as Set<number>);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setInView(true);
      setArriving(false);
      return;
    }
    let t = 0;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
          t = window.setTimeout(() => setArriving(false), 1500);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  const isUp = (i: number) => inView && (hover === i || focus === i || pinned === i);

  const upKey = PILE.map((_, i) => (isUp(i) ? 1 : 0)).join("");
  useEffect(() => {
    const now = new Set() as Set<number>;
    PILE.forEach((_, i) => {
      if (upKey[i] === "1") now.add(i);
    });
    prevUp.current.forEach((i) => {
      if (now.has(i)) return;
      setSettling((s) => (s.includes(i) ? s : [...s, i]));
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const old = timers.current.get(i);
      if (old) window.clearTimeout(old);
      timers.current.set(
        i,
        window.setTimeout(() => {
          setSettling((s) => s.filter((x) => x !== i));
          timers.current.delete(i);
        }, 60)
      );
    });
    now.forEach((i) => {
      const old = timers.current.get(i);
      if (old) window.clearTimeout(old);
      timers.current.delete(i);
      const el = cards.current[i];
      if (el) {
        el.style.setProperty("--tilt", "0deg");
        el.style.setProperty("--shift", "0px");
      }
    });
    if (now.size) setSettling((s) => s.filter((x) => !now.has(x)));
    prevUp.current = now;
  }, [upKey]);

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => window.clearTimeout(t));
  }, []);

  const onMove = (e: RPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const i = hover ?? pinned;
    if (i == null) return;
    const el = cards.current[i];
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cw = el.offsetWidth;
    const { tilt, shift } = leanFor((e.clientX - (r.left + r.width / 2)) / cw, cw);
    el.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    el.style.setProperty("--shift", shift.toFixed(1) + "px");
  };

  const enter = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType === "mouse") setHover(i);
  };
  const leave = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType === "mouse") setHover((h) => (h === i ? null : h));
  };

  const rootCls = ["tpf-root", inView ? "is-in" : "", inView && arriving ? "is-intro" : "", className || ""]
    .filter(Boolean)
    .join(" ");

  return (
    <footer
      ref={root}
      className={rootCls}
      style={{ minHeight: height, background: "#141414", color: "#f2f1ee", ...style }}
      aria-label="Site footer"
    >
      <style>{CSS}</style>

      <div className="tpf-top">
        <div className="tpf-copy">
          <h2 className="tpf-h">
            <span>{headline[0]}</span>
            <span>{headline[1]}</span>
          </h2>
          <p className="tpf-p">{intro}</p>
        </div>

        <div className="tpf-stage" ref={stage} onPointerMove={onMove}>
          {PILE.map((c, i) => {
            const vars = {
              "--wcx": c.cx,
              "--ncx": c.ncx,
              "--wrest": c.rest,
              "--nrest": c.nrest,
              "--wlift": c.lift,
              "--nlift": c.nlift,
              "--rr": c.rr,
              "--lr": c.lr,
              "--dx": c.dx,
              "--z": c.z,
              "--i": i,
            } as CSSProperties;
            const up = isUp(i);
            const cls = [
              "tpf-card",
              "tpf-" + c.kind,
              up ? "is-up" : "",
              !up && settling.includes(i) ? "is-settling" : "",
            ]
              .filter(Boolean)
              .join(" ");
            const photoIdx = c.photo ?? 0;
            const ph = c.kind === "photo" ? photos[photoIdx] : null;
            const customSlot = c.kind === "photo" && ph && renderPhoto ? renderPhoto(ph, photoIdx) : null;
            const label =
              c.kind === "note"
                ? "Note: " + note.join(", ")
                : c.kind === "sketch"
                ? "Chalk sketch of a hero layout"
                : ph
                ? ph.alt
                : "Component preview";
            return (
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className={cls}
                style={vars}
                aria-pressed={pinned === i}
                aria-label={label}
                onPointerEnter={enter(i)}
                onPointerLeave={leave(i)}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus((f) => (f === i ? null : f))}
                onClick={() => setPinned((p) => nextPin(p, i))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPinned((p) => nextPin(p, i));
                  }
                }}
                onTransitionEnd={(e) => {
                  if (
                    e.target === e.currentTarget &&
                    e.propertyName === "transform" &&
                    !e.currentTarget.classList.contains("is-up")
                  ) {
                    setSettling((s) => (s.includes(i) ? s.filter((x) => x !== i) : s));
                  }
                }}
              >
                <span className="tpf-face">
                  {c.kind === "photo" && customSlot ? (
                    <span className="tpf-slot">{customSlot}</span>
                  ) : c.kind === "photo" && ph ? (
                    <img
                      className="tpf-img"
                      src={ph.src}
                      alt=""
                      width={420}
                      height={672}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{ maxWidth: "none", objectPosition: ph.position || "50% 50%" }}
                    />
                  ) : null}
                  {c.kind === "note" ? (
                    <>
                      <span className="tpf-holes" aria-hidden="true">
                        {Array.from({ length: 9 }, (_, k) => (
                          <i key={k} />
                        ))}
                      </span>
                      <span className="tpf-hand" aria-hidden="true">
                        {note.map((l, k) => (
                          <span key={k}>{l}</span>
                        ))}
                      </span>
                    </>
                  ) : null}
                  {c.kind === "sketch" ? <Sketch /> : null}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="tpf-bottom">
        <div className="tpf-brand" style={{ "--i": 0 } as CSSProperties}>
          <a className="tpf-mark" href="#" aria-label="kilo/ui, back to top">
            <Mark />
          </a>
          <p className="tpf-tag">
            <span>{tagline[0]}</span>
            <span>{tagline[1]}</span>
            <span>{tagline[2]}</span>
          </p>
        </div>
        {columns.map((col, ci) => (
          <nav className="tpf-col" key={col.title} aria-label={col.title} style={{ "--i": ci + 1 } as CSSProperties}>
            <p className="tpf-ct">{col.title}</p>
            <ul className="tpf-ul">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a className="tpf-a" href={l.href} aria-current={l.current ? "page" : undefined}>
                    <b>{l.label}</b>
                    {l.badge ? <span className="tpf-badge">{l.badge}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {wordmark && (
        <div className="tpf-wordmark" aria-hidden="true">
          <span className="tpf-wm-text">
            {wordmark.includes("/") ? (
              <>
                {wordmark.split("/")[0]}
                <span className="tpf-wm-slash">/</span>
                {wordmark.split("/").slice(1).join("/")}
              </>
            ) : (
              wordmark
            )}
          </span>
        </div>
      )}
    </footer>
  );
}

export default TuckPileFooter;
