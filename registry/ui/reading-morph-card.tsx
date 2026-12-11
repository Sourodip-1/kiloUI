"use client";

import * as React from "react";

/**
 * Reading Morph Card — one book card with two faces.
 *
 * At rest it is a dark, full-bleed painting: title and author top left, a
 * frosted "Resume Reading" pill top right, four stats along the bottom.
 * Hover it (or tab to it, or tap it) and the same card turns light: the
 * painting insets into a rounded frame that becomes a carousel of scenes from
 * the book, the title travels down under it and grows, the pill drops to the
 * bottom right as a raised light button, the stats reflow beside it, and the
 * synopsis and carousel controls settle in last.
 */

export interface ReadingStat {
  value: string;
  label: string;
  /** Shown only on the dark face (the light face keeps three stats beside the button). */
  restOnly?: boolean;
}

export interface ReadingScene {
  src: string;
  alt: string;
}

export interface ReadingMorphCardProps {
  title?: string;
  author?: string;
  synopsis?: string;
  stats?: ReadingStat[];
  /** The first scene is the cover painting; the rest join it in the carousel. */
  scenes?: ReadingScene[];
  resumeLabel?: string;
  onResume?: () => void;
  /** Force a face: true = light, false = dark. Leave undefined for hover/focus/tap. */
  open?: boolean;
  /** Card width; it never grows past its container. */
  width?: string;
  /** Card height. Must be a definite length. */
  height?: string;
  /** Google Fonts stylesheet, or null to bring your own. */
  fontHref?: string | null;
  className?: string;
}

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500&display=swap";
const BASE = "https://kedhar-components.pages.dev/reading-morph-card/";

const DEFAULT_SCENES: ReadingScene[] = [
  { src: BASE + "scene-1.webp", alt: "A lone traveller on a wet shore before a canyon filled with glowing ember fog" },
  { src: BASE + "scene-2.webp", alt: "A lantern-bearer crossing a stone causeway over a sea of fog at dusk" },
  { src: BASE + "scene-3.webp", alt: "A small boat on a black lake under a sunken stone arch lit by ember mist" },
  { src: BASE + "scene-4.webp", alt: "A trail of lanterns across drifts of ash toward a ruined lighthouse" },
  { src: BASE + "scene-5.webp", alt: "Shafts of ember light falling into a vast sea cave" },
];

const DEFAULT_STATS: ReadingStat[] = [
  { value: "38%", label: "Progress" },
  { value: "31 min", label: "Avg. Session" },
  { value: "164", label: "Pages Read" },
  { value: "Yesterday", label: "Last Read", restOnly: true },
];

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export function seg(x: number, a: number, b: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function springStep(x: number, v: number, target: number, omega: number, dt: number) {
  const d = x - target;
  const c = v + omega * d;
  const e = Math.exp(-omega * dt);
  return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
}
export function ringOffset(j: number, s: number, n: number) {
  const k = j + n * Math.round((s - j) / n);
  return k - s;
}
export const lead = (p: number, k: number) => 1 - Math.pow(1 - clamp01(p), k);
export function inkCut(y: number, h: number, fb: number) {
  const cut = Math.min(Math.max(fb - y, 0), h);
  return [h - cut, cut];
}

type Box = { x: number; y: number; w: number; h: number };
type Geo = {
  frame: [Box, Box];
  title: [Box, Box];
  author: [Box, Box];
  btn: [Box, Box];
  stats: [Box, Box][];
  dividers: Box[];
  synopsis: Box;
};

const R_OUT = 22;
const INSET = 7;
const R_IN = R_OUT - INSET;
const OMEGA = 6;

const css =
  ".rmc-card{position:relative;flex:none;max-width:100%;overflow:hidden;border-radius:22px;contain:layout paint;isolation:isolate;background:#fff;font-family:Geist,'Inter',ui-sans-serif,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;outline:none;box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)}" +
  ".rmc-card *,.rmc-card *::before,.rmc-card *::after{box-sizing:border-box}" +
  ".rmc-card img{max-width:none}" +
  ".rmc-card:focus-visible{box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 2px #e2763f}" +
  ".rmc-ghost{position:absolute;inset:0;visibility:hidden;pointer-events:none;display:flex;flex-direction:column}" +
  ".rmc-ghost-a{padding:22px 24px 22px;container-type:inline-size}" +
  ".rmc-ghost-a .rmc-head{display:flex;align-items:center;gap:14px}" +
  ".rmc-ghost-a .rmc-headtxt{flex:1;min-width:0}" +
  ".rmc-ghost-a .rmc-gstats{margin-top:auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}" +
  ".rmc-ghost-a .rmc-gstat{padding:0 10px 0 14px}" +
  ".rmc-ghost-a .rmc-gstat:first-child{padding-left:0}" +
  ".rmc-ghost-b{padding:7px;container-type:inline-size}" +
  ".rmc-ghost-b .rmc-gframe{flex:1 1 auto;min-height:96px}" +
  ".rmc-ghost-b .rmc-body{flex:none;padding:16px 12px 10px 12px}" +
  ".rmc-ghost-b .rmc-foot{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:16px}" +
  ".rmc-ghost-b .rmc-gstats{display:flex;gap:17px}" +
  ".rmc-ghost-b .rmc-gbtn{margin-left:auto}" +
  ".rmc-t{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:400;letter-spacing:-.02em;line-height:1.18}" +
  ".rmc-a{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:1.3;margin-top:3px}" +
  ".rmc-ghost-b .rmc-a{margin-top:4px}" +
  ".rmc-syn{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font-size:13px;line-height:1.5;margin:14px 0 0;color:#76767b;font-weight:400}" +
  ".rmc-gs{display:inline-block;vertical-align:top}" +
  ".rmc-sv{display:block;font-size:16.5px;line-height:1.2;letter-spacing:-.01em;white-space:nowrap}" +
  ".rmc-sl{display:block;font-size:12px;line-height:1.3;margin-top:3px;white-space:nowrap}" +
  ".rmc-gbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:13px;line-height:1;white-space:nowrap}" +
  ".rmc-ghost-a .rmc-gbtn{height:38px;padding:0 20px}" +
  ".rmc-ghost-b .rmc-gbtn{height:42px;padding:0 20px}" +
  ".rmc-live{position:absolute;left:0;top:0;will-change:transform}" +
  ".rmc-ink>span{display:block}" +
  ".rmc-ink>.rmc-inkd{position:absolute;left:0;top:0;width:100%}" +
  ".rmc-inkl .rmc-t,.rmc-inkl .rmc-sv{color:#f6f4f0}.rmc-inkd .rmc-t,.rmc-inkd .rmc-sv{color:#141416}" +
  ".rmc-inkl .rmc-a{color:rgba(246,244,240,.68)}.rmc-inkd .rmc-a{color:#2a2a2d}" +
  ".rmc-inkl .rmc-sl{color:rgba(246,244,240,.62)}.rmc-inkd .rmc-sl{color:#6a6a6f}" +
  ".rmc-div{background:rgba(255,255,255,.28)}" +
  ".rmc-frame{position:absolute;left:0;top:0;overflow:hidden;background:#1a1c1f;z-index:0}" +
  ".rmc-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%;display:block;user-select:none;-webkit-user-drag:none}" +
  ".rmc-scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(10,12,14,.55) 0%,rgba(10,12,14,0) 30%,rgba(10,12,14,0) 58%,rgba(8,10,12,.72) 100%)}" +
  ".rmc-ctl{position:absolute;inset:0;pointer-events:none}" +
  ".rmc-arrow{position:absolute;top:50%;width:30px;height:30px;margin-top:-15px;border-radius:999px;border:1px solid rgba(255,255,255,.34);background:rgba(20,20,24,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;transition:background-color .2s}" +
  ".rmc-arrow:hover{background:rgba(20,20,24,.5)}" +
  ".rmc-arrow svg{width:14px;height:14px;display:block}" +
  ".rmc-dots{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:2px}" +
  ".rmc-dot{width:16px;height:16px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}" +
  ".rmc-dot::before{content:'';width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.45);transition:background-color .3s}" +
  ".rmc-dot[aria-current=true]::before{background:#fff}" +
  ".rmc-btn{position:absolute;left:0;top:0;border:0;padding:0;border-radius:999px;cursor:pointer;font:inherit;font-size:13px;line-height:1;white-space:nowrap;display:grid;place-items:center;overflow:hidden;background:none;z-index:3}" +
  ".rmc-btn>.rmc-glass{position:absolute;inset:0;border-radius:inherit;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.34),inset 0 1px 0 rgba(255,255,255,.3);-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2)}" +
  ".rmc-btn>.rmc-solid{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,#f6f6f5 0%,#dedede 100%);box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(0,0,0,.06)}" +
  ".rmc-btn>.rmc-bl{position:absolute;inset:0;display:grid;place-items:center}.rmc-btn>.rmc-bl-l{color:#fbfaf8}.rmc-btn>.rmc-bl-d{color:#151517}" +
  ".rmc-btn:focus-visible,.rmc-arrow:focus-visible,.rmc-dot:focus-visible{outline:2px solid #e2763f;outline-offset:2px}" +
  ".rmc-btnshadow{position:absolute;left:0;top:0;border-radius:999px;pointer-events:none;box-shadow:0 10px 22px -8px rgba(0,0,0,.35);z-index:2}" +
  "@container (max-width:340px){.rmc-ghost-a .rmc-gstats{grid-template-columns:repeat(4,auto);justify-content:space-between}.rmc-ghost-a .rmc-gstat{padding:0 0 0 10px}}" +
  "@container (max-width:380px){.rmc-ghost-b .rmc-gbtn{flex:1 1 100%;margin-left:0}}";

type Live = {
  frame: HTMLDivElement | null;
  scrim: HTMLDivElement | null;
  ctl: HTMLDivElement | null;
  title: HTMLDivElement | null;
  author: HTMLDivElement | null;
  btn: HTMLButtonElement | null;
  btnShadow: HTMLDivElement | null;
  glass: HTMLSpanElement | null;
  solid: HTMLSpanElement | null;
  labelL: HTMLSpanElement | null;
  labelD: HTMLSpanElement | null;
  syn: HTMLParagraphElement | null;
  slides: (HTMLImageElement | null)[];
  stats: (HTMLDivElement | null)[];
  dividers: (HTMLDivElement | null)[];
};

export function ReadingMorphCard({
  title = "Cinderwake",
  author = "by Tamsin Ardell",
  synopsis = "Sent to carry the last lantern across the ash coast, a ferrywoman follows a light that burns inside the fog itself, toward a shore that remembers everyone who failed to cross, and keeps their names in the tide for whoever comes next.",
  stats = DEFAULT_STATS,
  scenes = DEFAULT_SCENES,
  resumeLabel = "Resume Reading",
  onResume,
  open,
  width = "460px",
  height = "544px",
  fontHref = FONT_HREF,
  className,
}: ReadingMorphCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const ghostA = React.useRef<HTMLDivElement>(null);
  const ghostB = React.useRef<HTMLDivElement>(null);
  const live = React.useRef<Live>({
    frame: null, scrim: null, ctl: null, title: null, author: null, btn: null, btnShadow: null,
    glass: null, solid: null, labelL: null, labelD: null, syn: null, slides: [], stats: [], dividers: [],
  });
  const geo = React.useRef<Geo | null>(null);
  const anim = React.useRef({ m: 0, mv: 0, s: 0, sv: 0, raf: 0, last: 0, reduced: false });
  const target = React.useRef({ m: 0, s: 0 });

  const [hovered, setHovered] = React.useState(false);
  const [focusOpen, setFocusOpen] = React.useState(false);
  const [tapped, setTapped] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const isOpen = open ?? (hovered || focusOpen || tapped);
  const n = Math.max(scenes.length, 1);
  const shownStats = stats.filter((s) => !s.restOnly);

  const draw = React.useCallback(() => {
    const g = geo.current;
    const L = live.current;
    const card = cardRef.current;
    if (!g || !card) return;
    const { s } = anim.current;
    const m = seg(anim.current.m, 0, 1);
    const mf = lead(m, 1.5);
    const mt = lead(m, 2.4);
    const mb = lead(m, 3);
    const at = (p: [Box, Box], k: number) => ({
      x: lerp(p[0].x, p[1].x, k), y: lerp(p[0].y, p[1].y, k),
      w: lerp(p[0].w, p[1].w, k), h: lerp(p[0].h, p[1].h, k),
    });
    const place = (el: HTMLElement, b: Box) => { el.style.transform = "translate3d(" + b.x + "px," + b.y + "px,0)"; };
    const ink = (el: HTMLElement, b: Box, fb: number) => {
      const c = inkCut(b.y, b.h, fb);
      const l = el.children[0] as HTMLElement;
      const d = el.children[1] as HTMLElement;
      if (l) l.style.clipPath = "inset(0 -40px " + c[0] + "px -40px)";
      if (d) d.style.clipPath = "inset(" + c[1] + "px -40px 0 -40px)";
    };

    const f = at(g.frame, mf);
    const fb = f.y + f.h;
    if (L.frame) {
      place(L.frame, f);
      L.frame.style.width = f.w + "px";
      L.frame.style.height = f.h + "px";
      L.frame.style.borderRadius = lerp(R_OUT + 1, R_IN, mf) + "px";
    }
    if (L.scrim) L.scrim.style.opacity = String(1 - seg(m, 0, 0.5));
    const ctl = seg(m, 0.9, 1);
    if (L.ctl) {
      L.ctl.style.opacity = String(ctl);
      L.ctl.style.pointerEvents = ctl > 0.6 ? "auto" : "none";
    }
    L.slides.forEach((img, j) => {
      if (!img) return;
      const o = ringOffset(j, s, n);
      const near = Math.abs(o) < 0.999;
      img.style.transform = "translate3d(" + (near ? o * f.w : 2 * f.w) + "px,0,0)";
      img.style.visibility = near ? "visible" : "hidden";
    });

    const t = at(g.title, mt);
    if (L.title) {
      place(L.title, t);
      L.title.style.width = t.w + 1 + "px";
      L.title.style.fontSize = lerp(25, 29, mt) + "px";
      ink(L.title, t, fb);
    }
    const a = at(g.author, mt);
    if (L.author) {
      place(L.author, a);
      L.author.style.width = a.w + 1 + "px";
      ink(L.author, a, fb);
    }
    const b = at(g.btn, mb);
    const cut = inkCut(b.y, b.h, fb);
    if (L.btn) {
      place(L.btn, b);
      L.btn.style.width = b.w + "px";
      L.btn.style.height = b.h + "px";
    }
    if (L.btnShadow) {
      place(L.btnShadow, b);
      L.btnShadow.style.width = b.w + "px";
      L.btnShadow.style.height = b.h + "px";
      L.btnShadow.style.opacity = String(cut[1] / Math.max(b.h, 1));
    }
    const top = "inset(0 0 " + cut[0] + "px 0)";
    const bottom = "inset(" + cut[1] + "px 0 0 0)";
    if (L.glass) L.glass.style.clipPath = top;
    if (L.labelL) L.labelL.style.clipPath = top;
    if (L.solid) L.solid.style.clipPath = bottom;
    if (L.labelD) L.labelD.style.clipPath = bottom;

    g.stats.forEach((p, i) => {
      const el = L.stats[i];
      if (!el) return;
      const r = at(p, m);
      place(el, r);
      el.style.opacity = String(stats[i] && stats[i].restOnly ? 1 - seg(m, 0, 0.25) : 1);
      ink(el, r, fb);
    });
    g.dividers.forEach((d, i) => {
      const el = L.dividers[i];
      if (!el) return;
      place(el, d);
      el.style.height = d.h + "px";
      el.style.opacity = String(1 - seg(m, 0, 0.2));
    });
    const syn = seg(m, 0.84, 1);
    if (L.syn) {
      L.syn.style.transform = "translate3d(" + g.synopsis.x + "px," + (g.synopsis.y + (1 - syn) * 8) + "px,0)";
      L.syn.style.width = g.synopsis.w + "px";
      L.syn.style.opacity = String(syn);
    }
  }, [n, stats]);

  const measure = React.useCallback(() => {
    const card = cardRef.current;
    const A = ghostA.current;
    const B = ghostB.current;
    if (!card || !A || !B) return;
    const cr = card.getBoundingClientRect();
    const cw = card.offsetWidth || cr.width;
    const ch = card.offsetHeight || cr.height;
    const sx = cw > 0 && cr.width > 0 ? cr.width / cw : 1;
    const sy = ch > 0 && cr.height > 0 ? cr.height / ch : 1;
    const r = (el: Element | null): Box => {
      if (!el) return { x: 0, y: 0, w: 0, h: 0 };
      const q = el.getBoundingClientRect();
      return {
        x: (q.left - cr.left) / sx,
        y: (q.top - cr.top) / sy,
        w: q.width / sx,
        h: q.height / sy,
      };
    };
    const q = (root: HTMLElement, sel: string) => root.querySelector(sel);
    const qa = (root: HTMLElement, sel: string) => Array.prototype.slice.call(root.querySelectorAll(sel)) as Element[];
    const statsA = qa(A, ".rmc-gs").map(r);
    const statsBEls = qa(B, ".rmc-gs").map(r);
    let bi = 0;
    const pairs: [Box, Box][] = statsA.map((sa, i) => {
      if (stats[i] && stats[i].restOnly) {
        const prev = statsBEls[Math.max(bi - 1, 0)] || sa;
        const prevA = statsA[Math.max(i - 1, 0)];
        return [sa, { x: prev.x + (sa.x - prevA.x), y: prev.y, w: sa.w, h: sa.h }];
      }
      const sb = statsBEls[bi++] || sa;
      return [sa, sb];
    });
    const dividers = qa(A, ".rmc-gdiv").map(r);
    geo.current = {
      frame: [{ x: -1, y: -1, w: cw + 2, h: ch + 2 }, r(q(B, ".rmc-gframe"))],
      title: [r(q(A, ".rmc-t")), r(q(B, ".rmc-t"))],
      author: [r(q(A, ".rmc-a")), r(q(B, ".rmc-a"))],
      btn: [r(q(A, ".rmc-gbtn")), r(q(B, ".rmc-gbtn"))],
      stats: pairs,
      dividers,
      synopsis: r(q(B, ".rmc-syn")),
    };
    draw();
  }, [draw, stats]);

  const kick = React.useCallback(() => {
    const st = anim.current;
    if (st.raf) return;
    st.last = 0;
    const step = (now: number) => {
      const dt = st.last ? Math.min((now - st.last) / 1000, 1 / 30) : 1 / 60;
      st.last = now;
      const tg = target.current;
      if (st.reduced) {
        st.m = tg.m; st.mv = 0; st.s = tg.s; st.sv = 0;
      } else {
        const mm = springStep(st.m, st.mv, tg.m, OMEGA, dt);
        st.m = mm[0]; st.mv = mm[1];
        const ss = springStep(st.s, st.sv, tg.s, 7.5, dt);
        st.s = ss[0]; st.sv = ss[1];
      }
      const settled =
        Math.abs(st.m - tg.m) < 5e-4 && Math.abs(st.mv) < 5e-3 && Math.abs(st.s - tg.s) < 5e-4 && Math.abs(st.sv) < 5e-3;
      if (settled) {
        st.m = tg.m; st.mv = 0; st.s = tg.s; st.sv = 0;
      }
      draw();
      st.raf = settled ? 0 : requestAnimationFrame(step);
    };
    st.raf = requestAnimationFrame(step);
  }, [draw]);

  React.useEffect(() => {
    target.current.m = isOpen ? 1 : 0;
    kick();
  }, [isOpen, kick]);

  React.useEffect(() => {
    target.current.s = index;
    kick();
  }, [index, kick]);

  React.useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => { anim.current.reduced = mq.matches; };
    onMq();
    mq.addEventListener("change", onMq);
    if (open) { anim.current.m = 1; target.current.m = 1; }
    measure();
    const ro = new ResizeObserver(() => measure());
    if (cardRef.current) ro.observe(cardRef.current);
    for (const gh of [ghostA.current, ghostB.current]) {
      if (gh) gh.querySelectorAll(".rmc-t,.rmc-a,.rmc-gbtn,.rmc-gs,.rmc-syn,.rmc-gframe").forEach((el) => ro.observe(el));
    }
    let alive = true;
    const onFonts = () => { if (alive) measure(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onFonts);
    if (document.fonts) document.fonts.addEventListener("loadingdone", onFonts);
    const st = anim.current;
    return () => {
      alive = false;
      ro.disconnect();
      if (document.fonts) document.fonts.removeEventListener("loadingdone", onFonts);
      mq.removeEventListener("change", onMq);
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure]);

  React.useEffect(() => {
    if (!tapped) return;
    const onDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) setTapped(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [tapped]);

  const go = (d: number) => setIndex((i) => i + d);
  const goTo = (j: number) =>
    setIndex((i) => {
      const cur = ((i % n) + n) % n;
      let d = j - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      return i + d;
    });
  const current = ((index % n) + n) % n;
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  const L = live.current;
  const statBlock = (s: ReadingStat) => (
    <>
      <span className="rmc-sv">{s.value}</span>
      <span className="rmc-sl">{s.label}</span>
    </>
  );

  return (
    <div
      ref={cardRef}
      className={"rmc-card" + (className ? " " + className : "")}
      style={{ width, height }}
      tabIndex={0}
      role="group"
      aria-roledescription="book card"
      aria-label={title + ", " + author}
      data-open={isOpen ? "true" : "false"}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(false); }}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") return;
        if ((e.target as Element).closest("button")) return;
        setTapped((v) => !v);
      }}
      onFocus={(e) => {
        let visible = false;
        try { visible = (e.target as Element).matches(":focus-visible"); } catch { visible = true; }
        if (visible) setFocusOpen(true);
      }}
      onBlur={(e) => {
        if (!cardRef.current || !cardRef.current.contains(e.relatedTarget as Node)) setFocusOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") { setFocusOpen(false); setTapped(false); return; }
        if (!isOpen) return;
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      }}
    >
      <style>{css}</style>
      {fontHref ? <link rel="stylesheet" href={fontHref} /> : null}

      <div ref={ghostA} className="rmc-ghost rmc-ghost-a" aria-hidden="true">
        <div className="rmc-head">
          <div className="rmc-headtxt">
            <span className="rmc-t" style={{ fontSize: 25 }}>{title}</span>
            <span className="rmc-a">{author}</span>
          </div>
          <span className="rmc-gbtn">{resumeLabel}</span>
        </div>
        <div className="rmc-gstats">
          {stats.map((s, i) => (
            <div key={i} style={{ position: "relative" }}>
              {i > 0 ? <span className="rmc-gdiv" style={{ position: "absolute", left: 0, top: 2, bottom: 2, width: 1 }} /> : null}
              <div className="rmc-gstat"><span className="rmc-gs">{statBlock(s)}</span></div>
            </div>
          ))}
        </div>
      </div>
      <div ref={ghostB} className="rmc-ghost rmc-ghost-b" aria-hidden="true">
        <div className="rmc-gframe" />
        <div className="rmc-body">
          <span className="rmc-t" style={{ fontSize: 29 }}>{title}</span>
          <span className="rmc-a">{author}</span>
          <p className="rmc-syn">{synopsis}</p>
          <div className="rmc-foot">
            <div className="rmc-gstats">
              {shownStats.map((s, i) => (
                <div key={i} className="rmc-gstat"><span className="rmc-gs">{statBlock(s)}</span></div>
              ))}
            </div>
            <span className="rmc-gbtn">{resumeLabel}</span>
          </div>
        </div>
      </div>

      <div className="rmc-frame" ref={(el) => { L.frame = el; }}>
        {scenes.map((sc, j) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={sc.src + j}
            ref={(el) => { L.slides[j] = el; }}
            className="rmc-slide"
            src={sc.src}
            alt={j === current ? sc.alt : ""}
            aria-hidden={j === current ? undefined : true}
            width={1536}
            height={1024}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const el = e.currentTarget;
              if (!el.dataset.fallbackApplied) {
                el.dataset.fallbackApplied = "1";
                el.src = "/images/sunflowers.jpg";
              } else {
                el.style.display = "none";
              }
            }}
            draggable={false}
            style={{ maxWidth: "none", width: "100%", height: "100%" }}
          />
        ))}
        <div className="rmc-scrim" ref={(el) => { L.scrim = el; }} />
        <div className="rmc-ctl" ref={(el) => { L.ctl = el; }} style={{ opacity: 0 }}>
          <button type="button" className="rmc-arrow" style={{ left: 10 }} aria-label="Previous scene" onClick={() => go(-1)} onPointerUp={stop}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
          <button type="button" className="rmc-arrow" style={{ right: 10 }} aria-label="Next scene" onClick={() => go(1)} onPointerUp={stop}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
          </button>
          <div className="rmc-dots">
            {scenes.map((_, j) => (
              <button
                key={j}
                type="button"
                className="rmc-dot"
                aria-label={"Show scene " + (j + 1) + " of " + n}
                aria-current={j === current ? "true" : "false"}
                onClick={() => goTo(j)}
                onPointerUp={stop}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="rmc-live rmc-ink" ref={(el) => { L.title = el; }} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-t" style={{ fontSize: "inherit" }}>{title}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-t" style={{ fontSize: "inherit" }}>{title}</span></span>
      </div>
      <div className="rmc-live rmc-ink" ref={(el) => { L.author = el; }} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-a" style={{ marginTop: 0 }}>{author}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-a" style={{ marginTop: 0 }}>{author}</span></span>
      </div>
      <p className="rmc-live rmc-syn" ref={(el) => { L.syn = el; }} style={{ margin: 0, opacity: 0, zIndex: 1 }}>{synopsis}</p>
      {stats.map((s, i) => (
        <div key={i} className="rmc-live rmc-ink" ref={(el) => { L.stats[i] = el; }} style={{ zIndex: 2 }}>
          <span className="rmc-inkl">{statBlock(s)}</span>
          <span className="rmc-inkd" aria-hidden="true">{statBlock(s)}</span>
        </div>
      ))}
      {stats.slice(1).map((_, i) => (
        <div key={i} className="rmc-live rmc-div" ref={(el) => { L.dividers[i] = el; }} style={{ width: 1, zIndex: 2 }} aria-hidden="true" />
      ))}
      <div className="rmc-btnshadow" ref={(el) => { L.btnShadow = el; }} aria-hidden="true" />
      <button
        type="button"
        className="rmc-btn"
        ref={(el) => { L.btn = el; }}
        onClick={() => { if (onResume) onResume(); }}
        onPointerUp={stop}
      >
        <span className="rmc-glass" ref={(el) => { L.glass = el; }} />
        <span className="rmc-solid" ref={(el) => { L.solid = el; }} />
        <span className="rmc-bl rmc-bl-l" ref={(el) => { L.labelL = el; }}>{resumeLabel}</span>
        <span className="rmc-bl rmc-bl-d" ref={(el) => { L.labelD = el; }} aria-hidden="true">{resumeLabel}</span>
      </button>
    </div>
  );
}

export default ReadingMorphCard;
