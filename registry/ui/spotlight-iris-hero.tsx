"use client";

import * as React from "react";
import { ArrowRight, Crosshair } from "lucide-react";
import { cn } from "../lib/utils";

export type SpotlightLensShape = "circle" | "squircle" | "pill";

export type SpotlightHeroPalette =
  | "monochrome-xray"
  | "obsidian-emerald"
  | "paper-blueprint"
  | "noir-amber";

export interface SpotlightIrisHeroProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  height?: number | string;
  brand?: string;
  navLinks?: { label: string; href: string }[];
  primaryHeadline?: string;
  revealHeadline?: string;
  tagline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  palette?: SpotlightHeroPalette;
  lensShape?: SpotlightLensShape;
  /** Optical lens radius in pixels (80 to 260, default 145). */
  lensRadius?: number;
  /** Autonomous figure-8 orbit when pointer is idle (default true). */
  autoplay?: boolean;
  /** Press and hold anywhere to expand lens to full screen (default true). */
  holdToExpand?: boolean;
  showReticle?: boolean;
  showNav?: boolean;
}

const PALETTES: Record<
  SpotlightHeroPalette,
  { baseBg: string; baseFg: string; lensBg: string; lensFg: string; rim: string }
> = {
  "monochrome-xray": {
    baseBg: "#0b0c0e",
    baseFg: "#f2f0ea",
    lensBg: "#f3efe6",
    lensFg: "#101114",
    rim: "rgba(255,255,255,0.45)",
  },
  "obsidian-emerald": {
    baseBg: "#080a09",
    baseFg: "#e6ece8",
    lensBg: "#5ca904",
    lensFg: "#070b04",
    rim: "rgba(92,169,4,0.65)",
  },
  "paper-blueprint": {
    baseBg: "#f4f1ea",
    baseFg: "#141619",
    lensBg: "#0d1b2a",
    lensFg: "#e0f2fe",
    rim: "rgba(56,189,248,0.55)",
  },
  "noir-amber": {
    baseBg: "#110f0d",
    baseFg: "#f2ece4",
    lensBg: "#E85D2A",
    lensFg: "#120905",
    rim: "rgba(232,93,42,0.65)",
  },
};

const DEFAULT_NAV = [
  { label: "Optics", href: "#optics" },
  { label: "Shaders", href: "#shaders" },
  { label: "Registry", href: "#registry" },
  { label: "Docs", href: "#docs" },
];

export function SpotlightIrisHero({
  height = 640,
  brand = "OPTIC // LABS",
  navLinks = DEFAULT_NAV,
  primaryHeadline = "SURFACE\nIS SILENCE.",
  revealHeadline = "INSPECT THE\nARCHITECTURE.",
  tagline = "Move your cursor to steer the magnetic X-ray loupe across both layers—or press and hold anywhere to flood the entire hero.",
  ctaLabel = "Inspect Layer",
  ctaHref = "#inspect",
  palette = "monochrome-xray",
  lensShape = "circle",
  lensRadius = 145,
  autoplay = true,
  holdToExpand = true,
  showReticle = true,
  showNav = true,
  className,
  ...props
}: SpotlightIrisHeroProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const revealRef = React.useRef<HTMLDivElement>(null);
  const rimRef = React.useRef<HTMLDivElement>(null);
  const coordRef = React.useRef<HTMLSpanElement>(null);

  const theme = PALETTES[palette] || PALETTES["monochrome-xray"];

  const stRef = React.useRef({
    x: 0.5,
    y: 0.44,
    vx: 0,
    vy: 0,
    tx: 0.5,
    ty: 0.44,
    rScale: 1,
    rv: 0,
    holding: false,
    w: 1200,
    h: 640,
    lastUser: -1e9,
    t0: 0,
  });

  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      stRef.current.w = el.offsetWidth || 1200;
      stRef.current.h = el.offsetHeight || 640;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    let last = performance.now();
    stRef.current.t0 = last;
    let visible = true;

    const io = new IntersectionObserver((es) => {
      visible = es[0] ? es[0].isIntersecting : true;
    });
    io.observe(el);

    const step1D = (x: number, v: number, target: number, omega: number, dt: number): [number, number] => {
      const d = x - target;
      const c = v + omega * d;
      const e = Math.exp(-omega * dt);
      return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
    };

    const draw = () => {
      const st = stRef.current;
      const w = st.w;
      const h = st.h;
      const px = st.x * w;
      const py = st.y * h;
      const r = lensRadius * st.rScale;

      const rev = revealRef.current;
      const rim = rimRef.current;
      if (!rev) return;

      if (lensShape === "circle") {
        rev.style.clipPath = `circle(${r.toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px)`;
        if (rim) {
          rim.style.width = `${(r * 2).toFixed(1)}px`;
          rim.style.height = `${(r * 2).toFixed(1)}px`;
          rim.style.borderRadius = "9999px";
          rim.style.transform = `translate3d(${(px - r).toFixed(1)}px, ${(py - r).toFixed(1)}px, 0)`;
        }
      } else {
        const rx = lensShape === "pill" ? r * 1.45 : r;
        const ry = lensShape === "pill" ? r * 0.78 : r;
        const top = Math.max(0, py - ry);
        const left = Math.max(0, px - rx);
        const right = Math.max(0, w - (px + rx));
        const bottom = Math.max(0, h - (py + ry));
        const br = lensShape === "pill" ? ry : r * 0.34;
        rev.style.clipPath = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round ${br.toFixed(1)}px)`;
        if (rim) {
          rim.style.width = `${(rx * 2).toFixed(1)}px`;
          rim.style.height = `${(ry * 2).toFixed(1)}px`;
          rim.style.borderRadius = `${br.toFixed(1)}px`;
          rim.style.transform = `translate3d(${(px - rx).toFixed(1)}px, ${(py - ry).toFixed(1)}px, 0)`;
        }
      }

      if (coordRef.current) {
        coordRef.current.textContent = `X:${Math.round(px)} Y:${Math.round(py)}`;
      }
    };

    draw();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
      last = now;
      const st = stRef.current;

      if (autoplay && now - st.lastUser > 2000 && !st.holding) {
        const t = (now - st.t0) / 1000;
        st.tx = 0.5 + 0.27 * Math.sin(t * 1.1);
        st.ty = 0.44 + 0.16 * Math.sin(t * 2.2);
      }

      [st.x, st.vx] = step1D(st.x, st.vx, st.tx, 10, dt);
      [st.y, st.vy] = step1D(st.y, st.vy, st.ty, 10, dt);

      const maxScale = Math.hypot(st.w, st.h) / Math.max(40, lensRadius);
      const targetScale = st.holding && holdToExpand ? maxScale : 1;
      [st.rScale, st.rv] = step1D(st.rScale, st.rv, targetScale, 7.5, dt);

      draw();
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [autoplay, holdToExpand, lensRadius, lensShape]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    stRef.current.tx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / Math.max(1, rect.width)));
    stRef.current.ty = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / Math.max(1, rect.height)));
    stRef.current.lastUser = performance.now();
  };

  const renderFace = (isReveal: boolean) => {
    const bg = isReveal ? theme.lensBg : theme.baseBg;
    const fg = isReveal ? theme.lensFg : theme.baseFg;
    const headline = isReveal ? revealHeadline : primaryHeadline;

    return (
      <div
        ref={isReveal ? revealRef : undefined}
        aria-hidden={isReveal ? true : undefined}
        style={
          {
            backgroundColor: bg,
            color: fg,
            "--text-primary": fg,
            "--text-secondary": fg,
          } as React.CSSProperties
        }
        className={cn(
          "absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-hidden",
          isReveal ? "z-20" : "z-0"
        )}
      >
        {isReveal && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        )}

        {showNav ? (
          <header style={{ color: fg }} className="relative z-10 flex items-center justify-between gap-4">
            <span style={{ color: fg }} className="font-mono text-xs sm:text-sm font-bold tracking-[0.22em] uppercase">
              {brand}
            </span>
            <nav style={{ color: fg }} className="hidden md:flex items-center gap-7 text-xs font-medium opacity-75">
              {navLinks.map((lnk) => (
                <a key={lnk.label} href={lnk.href} style={{ color: fg }} className="hover:opacity-100 transition-opacity">
                  {lnk.label}
                </a>
              ))}
            </nav>
            <span style={{ color: fg }} className="inline-flex items-center gap-1.5 font-mono text-[10px] opacity-70">
              <Crosshair className="h-3 w-3" />
              <span>{isReveal ? "X-RAY LAYER" : "HOLD TO FLOOD"}</span>
            </span>
          </header>
        ) : (
          <div />
        )}

        <div style={{ color: fg }} className="relative z-10 my-auto flex flex-col items-center text-center pointer-events-none">
          <h1
            style={{ color: fg }}
            className="whitespace-pre-line font-sans text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.035em] leading-[0.93] uppercase max-w-4xl"
          >
            {headline}
          </h1>
        </div>

        <div style={{ color: fg }} className="relative z-10 flex flex-col items-center gap-4 text-center">
          <p style={{ color: fg }} className="max-w-md text-xs sm:text-sm leading-relaxed opacity-80">
            {tagline}
          </p>
          <a
            href={ctaHref}
            style={{ backgroundColor: fg, color: bg }}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("a")) return;
        onPointerMove(e);
        stRef.current.holding = true;
      }}
      onPointerUp={() => {
        stRef.current.holding = false;
      }}
      onPointerLeave={() => {
        stRef.current.holding = false;
      }}
      style={{ height, width: "100%" }}
      className={cn(
        "relative w-full overflow-hidden select-none cursor-crosshair isolation-isolate",
        className
      )}
      {...props}
    >
      {renderFace(false)}
      {renderFace(true)}

      {/* Optical Reticle Rim */}
      {showReticle && (
        <div
          ref={rimRef}
          aria-hidden="true"
          style={{
            left: 0,
            top: 0,
            borderColor: theme.rim,
          }}
          className="pointer-events-none absolute z-30 border-[1.5px] shadow-[0_0_40px_rgba(0,0,0,0.22)]"
        >
          <span
            ref={coordRef}
            style={{ color: theme.lensFg, backgroundColor: theme.lensBg }}
            className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider opacity-90 shadow-xs whitespace-nowrap"
          >
            X:600 Y:280
          </span>
        </div>
      )}
    </div>
  );
}

export default SpotlightIrisHero;
