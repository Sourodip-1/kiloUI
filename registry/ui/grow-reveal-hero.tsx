"use client";

import * as React from "react";
import { ArrowRight, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "../lib/utils";

export type GrowPortalShape =
  | "rounded-card"
  | "circle-iris"
  | "arch-vault"
  | "pill-capsule";

export type GrowHeroPalette =
  | "obsidian-ivory"
  | "ivory-emerald"
  | "carbon-saffron"
  | "slate-cobalt";

export type GrowTriggerMode = "interactive" | "auto-breathe" | "click-toggle";

export interface GrowRevealHeroProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  height?: number | string;
  brand?: string;
  navLinks?: { label: string; href: string }[];
  eyebrow?: string;
  outerHeadline?: string;
  innerHeadline?: string;
  tagline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  portalShape?: GrowPortalShape;
  palette?: GrowHeroPalette;
  triggerMode?: GrowTriggerMode;
  /** Resting portal scale percentage (18 to 55, default 30). */
  initialSize?: number;
  /** Critically damped spring omega (3 to 12, default 6.8). */
  springSpeed?: number;
  showNav?: boolean;
  /** Controlled expansion progress (0 = compact portal, 1 = full bleed). */
  open?: boolean;
}

const PALETTES: Record<
  GrowHeroPalette,
  { outerBg: string; outerFg: string; innerBg: string; innerFg: string; accent: string }
> = {
  "obsidian-ivory": {
    outerBg: "#f3efe6",
    outerFg: "#121214",
    innerBg: "#0c0d10",
    innerFg: "#f5f2eb",
    accent: "#5ca904",
  },
  "ivory-emerald": {
    outerBg: "#0b0e0c",
    outerFg: "#eef2ec",
    innerBg: "#e9f0e6",
    innerFg: "#0b140e",
    accent: "#1f7a3f",
  },
  "carbon-saffron": {
    outerBg: "#111010",
    outerFg: "#f4ede4",
    innerBg: "#E85D2A",
    innerFg: "#120b08",
    accent: "#ffffff",
  },
  "slate-cobalt": {
    outerBg: "#eef1f6",
    outerFg: "#0f172a",
    innerBg: "#0b1120",
    innerFg: "#f1f5f9",
    accent: "#38bdf8",
  },
};

const DEFAULT_NAV = [
  { label: "Architecture", href: "#architecture" },
  { label: "Primitives", href: "#primitives" },
  { label: "Tokens", href: "#tokens" },
  { label: "Changelog", href: "#changelog" },
];

function springStep(x: number, v: number, target: number, omega: number, dt: number): [number, number] {
  const d = x - target;
  const c = v + omega * d;
  const e = Math.exp(-omega * dt);
  return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
}

export function GrowRevealHero({
  height = 640,
  brand = "KILO / ATELIER",
  navLinks = DEFAULT_NAV,
  eyebrow = "EDITION 04 — SPATIAL PORTAL",
  outerHeadline = "STEP INSIDE\nTHE FRAME",
  innerHeadline = "BUILT BEYOND\nTHE CANVAS.",
  tagline = "A central architectural portal expands seamlessly to full-bleed scale, inverting navigation, typography, and surface depth from one continuous spring.",
  ctaLabel = "Enter Studio",
  ctaHref = "#enter",
  portalShape = "rounded-card",
  palette = "obsidian-ivory",
  triggerMode = "interactive",
  initialSize = 32,
  springSpeed = 6.8,
  showNav = true,
  open: controlledOpen,
  className,
  ...props
}: GrowRevealHeroProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const rimRef = React.useRef<HTMLDivElement>(null);

  const [toggled, setToggled] = React.useState(false);
  const [hoveredPortal, setHoveredPortal] = React.useState(false);
  const [scrubProgress, setScrubProgress] = React.useState<number | null>(null);
  const [isExpandedUI, setIsExpandedUI] = React.useState(false);

  const theme = PALETTES[palette] || PALETTES["obsidian-ivory"];

  const animRef = React.useRef({
    p: controlledOpen ? 1 : 0,
    v: 0,
    target: controlledOpen ? 1 : 0,
    w: 1200,
    h: 640,
    lastUser: -1e9,
  });

  // Auto-breathe cycle when triggerMode === "auto-breathe"
  React.useEffect(() => {
    if (controlledOpen !== undefined) {
      animRef.current.target = controlledOpen ? 1 : 0;
      return;
    }
    if (triggerMode === "click-toggle") {
      animRef.current.target = toggled ? 1 : 0;
      return;
    }
    if (triggerMode === "interactive") {
      if (scrubProgress !== null) {
        animRef.current.target = scrubProgress;
      } else {
        animRef.current.target = toggled || hoveredPortal ? 1 : 0;
      }
      return;
    }
    // auto-breathe
    let phase = false;
    const timer = setInterval(() => {
      if (performance.now() - animRef.current.lastUser < 2800) return;
      phase = !phase;
      animRef.current.target = phase ? 1 : 0;
    }, 2900);
    return () => clearInterval(timer);
  }, [controlledOpen, triggerMode, toggled, hoveredPortal, scrubProgress]);

  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const updateSize = () => {
      animRef.current.w = el.offsetWidth || 1200;
      animRef.current.h = el.offsetHeight || 640;
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true;
    });
    io.observe(el);

    const applyClip = (pRaw: number) => {
      const p = Math.max(0, Math.min(1, pRaw));
      const inner = innerRef.current;
      const rim = rimRef.current;
      if (!inner) return;

      const w = animRef.current.w;
      const h = animRef.current.h;
      const baseFrac = Math.max(0.16, Math.min(0.6, initialSize / 100));

      if (portalShape === "circle-iris") {
        const minR = Math.min(w, h) * (baseFrac * 0.52);
        const maxR = Math.hypot(w, h) * 0.56;
        const r = minR + (maxR - minR) * p;
        inner.style.clipPath = `circle(${r.toFixed(1)}px at 50% 52%)`;
        if (rim) {
          const d = r * 2;
          rim.style.width = `${d.toFixed(1)}px`;
          rim.style.height = `${d.toFixed(1)}px`;
          rim.style.borderRadius = "9999px";
          rim.style.opacity = String(Math.max(0, 1 - p * 1.15));
        }
      } else {
        const startW = w * Math.min(0.72, baseFrac * 1.35);
        const startH = h * Math.min(0.68, baseFrac * 1.15);
        const curW = startW + (w - startW) * p;
        const curH = startH + (h - startH) * p;
        const insetX = Math.max(0, (w - curW) / 2);
        const insetY = Math.max(0, (h - curH) / 2);

        let rTop = 28 * (1 - p);
        let rBot = 28 * (1 - p);
        if (portalShape === "arch-vault") {
          rTop = Math.min(curW / 2, 220) * (1 - p);
          rBot = 20 * (1 - p);
        } else if (portalShape === "pill-capsule") {
          const pillR = Math.min(curW, curH) * 0.5 * (1 - p);
          rTop = pillR;
          rBot = pillR;
        }

        const roundStr = `${rTop.toFixed(1)}px ${rTop.toFixed(1)}px ${rBot.toFixed(1)}px ${rBot.toFixed(1)}px`;
        inner.style.clipPath = `inset(${insetY.toFixed(1)}px ${insetX.toFixed(1)}px ${insetY.toFixed(1)}px ${insetX.toFixed(1)}px round ${roundStr})`;

        if (rim) {
          rim.style.width = `${curW.toFixed(1)}px`;
          rim.style.height = `${curH.toFixed(1)}px`;
          rim.style.borderRadius = roundStr;
          rim.style.opacity = String(Math.max(0, 1 - p * 1.15));
        }
      }
    };

    applyClip(animRef.current.p);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
      last = now;

      const st = animRef.current;
      const [np, nv] = springStep(st.p, st.v, st.target, springSpeed, dt);
      st.p = np;
      st.v = nv;
      applyClip(st.p);

      const expandedNow = st.p > 0.55;
      setIsExpandedUI((prev) => (prev !== expandedNow ? expandedNow : prev));
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [initialSize, portalShape, springSpeed]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (triggerMode !== "interactive" || controlledOpen !== undefined) return;
    const cur = animRef.current.target;
    const next = Math.max(0, Math.min(1, cur + e.deltaY * 0.0018));
    // Only consume wheel while actively morphing between 0 and 1
    if ((e.deltaY > 0 && cur < 0.99) || (e.deltaY < 0 && cur > 0.01)) {
      e.stopPropagation();
      animRef.current.lastUser = performance.now();
      setScrubProgress(next);
    }
  };

  const toggleExpand = () => {
    animRef.current.lastUser = performance.now();
    setScrubProgress(null);
    setToggled((prev) => {
      const next = !prev;
      animRef.current.target = next ? 1 : 0;
      return next;
    });
  };

  const renderHeroFace = (isInner: boolean) => {
    const bg = isInner ? theme.innerBg : theme.outerBg;
    const fg = isInner ? theme.innerFg : theme.outerFg;
    const headline = isInner ? innerHeadline : outerHeadline;

    return (
      <div
        ref={isInner ? innerRef : undefined}
        aria-hidden={isInner ? !isExpandedUI : isExpandedUI}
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
          isInner ? "z-20" : "z-0"
        )}
      >
        {/* Subtle architectural grid & radial wash on revealed inner world */}
        {isInner && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 45%, ${theme.accent}33 0%, transparent 62%), linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
              backgroundSize: "100% 100%, 56px 56px, 56px 56px",
            }}
          />
        )}

        {/* Top Bar */}
        {showNav ? (
          <header style={{ color: fg }} className="relative z-10 flex items-center justify-between gap-4">
            <span style={{ color: fg }} className="font-mono text-xs sm:text-sm font-bold tracking-[0.22em] uppercase">
              {brand}
            </span>
            <nav style={{ color: fg }} className="hidden md:flex items-center gap-7 text-xs font-medium opacity-75">
              {navLinks.map((lnk) => (
                <a
                  key={lnk.label}
                  href={lnk.href}
                  style={{ color: fg }}
                  className="hover:opacity-100 transition-opacity"
                >
                  {lnk.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={toggleExpand}
              style={{
                color: fg,
                borderColor: `color-mix(in srgb, ${fg} 24%, transparent)`,
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-mono font-semibold border transition-opacity hover:opacity-80 cursor-pointer"
            >
              {isExpandedUI ? (
                <>
                  <Minimize2 className="h-3 w-3" />
                  <span>Collapse</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3 w-3" />
                  <span>Expand</span>
                </>
              )}
            </button>
          </header>
        ) : (
          <div />
        )}

        {/* Center Typography */}
        <div style={{ color: fg }} className="relative z-10 my-auto flex flex-col items-center text-center pointer-events-none">
          <span
            style={{
              color: fg,
              borderColor: `color-mix(in srgb, ${fg} 20%, transparent)`,
            }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase opacity-80"
          >
            {eyebrow}
          </span>
          <h1
            style={{ color: fg }}
            className="whitespace-pre-line font-sans text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.035em] leading-[0.94] uppercase max-w-4xl"
          >
            {headline}
          </h1>
        </div>

        {/* Footer Tagline & CTA */}
        <div style={{ color: fg }} className="relative z-10 flex flex-col items-center gap-4 text-center">
          <p style={{ color: fg }} className="max-w-md text-xs sm:text-sm leading-relaxed opacity-80">
            {tagline}
          </p>
          <div className="flex items-center gap-3">
            <a
              href={ctaHref}
              onClick={(e) => {
                if (ctaHref.startsWith("#")) {
                  e.preventDefault();
                  toggleExpand();
                }
              }}
              style={{ backgroundColor: fg, color: bg }}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold tracking-tight transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      onWheel={handleWheel}
      onMouseLeave={() => {
        if (triggerMode === "interactive") {
          setHoveredPortal(false);
        }
      }}
      style={{ height, width: "100%" }}
      className={cn(
        "relative w-full overflow-hidden select-none isolation-isolate",
        className
      )}
      {...props}
    >
      {renderHeroFace(false)}
      {renderHeroFace(true)}

      {/* Interactive Portal Hit Target & Subtle Rim Indicator */}
      <div
        ref={rimRef}
        role="button"
        tabIndex={0}
        aria-label="Expand hero portal"
        aria-expanded={isExpandedUI}
        onClick={toggleExpand}
        onMouseEnter={() => {
          if (triggerMode === "interactive") {
            animRef.current.lastUser = performance.now();
            setScrubProgress(null);
            setHoveredPortal(true);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleExpand();
          } else if (e.key === "Escape") {
            setToggled(false);
            setHoveredPortal(false);
            setScrubProgress(0);
          }
        }}
        style={{
          top: portalShape === "circle-iris" ? "52%" : "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          borderColor: `color-mix(in srgb, ${theme.outerFg} 24%, transparent)`,
        }}
        className={cn(
          "absolute z-30 border shadow-[0_24px_60px_rgba(0,0,0,0.28)] cursor-pointer focus:outline-none focus-visible:ring-2",
          isExpandedUI && "pointer-events-none"
        )}
      />
    </div>
  );
}

export default GrowRevealHero;
