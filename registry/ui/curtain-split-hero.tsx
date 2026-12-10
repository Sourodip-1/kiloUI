"use client";

import * as React from "react";
import { ArrowRight, GripVertical } from "lucide-react";
import { cn } from "../lib/utils";

export type CurtainHeroPalette =
  | "carbon-bone"
  | "noir-lime"
  | "indigo-sand"
  | "espresso-cream";

export interface CurtainSplitHeroProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  height?: number | string;
  brand?: string;
  navLinks?: { label: string; href: string }[];
  leftHeadline?: string;
  rightHeadline?: string;
  tagline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  palette?: CurtainHeroPalette;
  /** Diagonal slash angle in degrees (-25 to 25, default 11). */
  wipeAngle?: number;
  /** Smooth autonomous sweep while idle (default true). */
  autoplay?: boolean;
  /** Spring stiffness for handle chase & fling recovery (default 7.5). */
  springSpeed?: number;
  showNav?: boolean;
}

const PALETTES: Record<
  CurtainHeroPalette,
  { leftBg: string; leftFg: string; rightBg: string; rightFg: string; seam: string }
> = {
  "carbon-bone": {
    leftBg: "#ede8de",
    leftFg: "#131315",
    rightBg: "#111215",
    rightFg: "#f2ede4",
    seam: "#8a847a",
  },
  "noir-lime": {
    leftBg: "#e9f3df",
    leftFg: "#0e1509",
    rightBg: "#090b08",
    rightFg: "#eef5e8",
    seam: "#5ca904",
  },
  "indigo-sand": {
    leftBg: "#f2ece1",
    leftFg: "#131829",
    rightBg: "#0d1222",
    rightFg: "#f2ece1",
    seam: "#64748b",
  },
  "espresso-cream": {
    leftBg: "#f6eee3",
    leftFg: "#1c120d",
    rightBg: "#160e0a",
    rightFg: "#f6eee3",
    seam: "#E85D2A",
  },
};

const DEFAULT_NAV = [
  { label: "Studio", href: "#studio" },
  { label: "Craft", href: "#craft" },
  { label: "Index", href: "#index" },
  { label: "Contact", href: "#contact" },
];

export function CurtainSplitHero({
  height = 640,
  brand = "MERIDIAN / 01",
  navLinks = DEFAULT_NAV,
  leftHeadline = "PRECISION\nENGINEERED.",
  rightHeadline = "RAW SOURCE\nOWNERSHIP?",
  tagline = "Drag or fling the angled razor seam across the stage to invert typography, navigation, and surface polarity in real time.",
  ctaLabel = "Explore Primitives",
  ctaHref = "#explore",
  palette = "carbon-bone",
  wipeAngle = 11,
  autoplay = true,
  springSpeed = 7.5,
  showNav = true,
  className,
  ...props
}: CurtainSplitHeroProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rightFaceRef = React.useRef<HTMLDivElement>(null);
  const seamLineRef = React.useRef<SVGLineElement>(null);
  const handleRef = React.useRef<HTMLButtonElement>(null);

  const theme = PALETTES[palette] || PALETTES["carbon-bone"];

  const stRef = React.useRef({
    x: 0.5, // normalized 0..1 center X
    v: 0,
    target: 0.5,
    w: 1200,
    h: 640,
    dragging: false,
    dragId: -1,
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

    const rad = (wipeAngle * Math.PI) / 180;

    const renderFrame = (xNorm: number, vel: number) => {
      const w = stRef.current.w;
      const h = stRef.current.h;
      const cx = xNorm * w;
      const dx = Math.tan(rad) * (h / 2);
      const topX = cx + dx;
      const botX = cx - dx;

      const rf = rightFaceRef.current;
      if (rf) {
        rf.style.clipPath = `polygon(${topX.toFixed(1)}px 0px, ${w}px 0px, ${w}px ${h}px, ${botX.toFixed(1)}px ${h}px)`;
      }
      const line = seamLineRef.current;
      if (line) {
        line.setAttribute("x1", topX.toFixed(1));
        line.setAttribute("y1", "0");
        line.setAttribute("x2", botX.toFixed(1));
        line.setAttribute("y2", h.toFixed(1));
      }
      const hdl = handleRef.current;
      if (hdl) {
        const tilt = -wipeAngle + Math.max(-10, Math.min(10, vel * -8));
        hdl.style.transform = `translate3d(${cx.toFixed(1)}px, ${(h * 0.68).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg)`;
      }
    };

    renderFrame(stRef.current.x, 0);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(1 / 30, Math.max(0.001, (now - last) / 1000));
      last = now;
      const st = stRef.current;

      if (!st.dragging && autoplay && now - st.lastUser > 2400) {
        const t = (now - st.t0) / 1000;
        st.target = 0.5 + 0.36 * Math.sin(t * 1.15);
      }

      const d = st.x - st.target;
      const c = st.v + springSpeed * d;
      const e = Math.exp(-springSpeed * dt);
      st.x = Math.max(0.04, Math.min(0.96, st.target + (d + c * dt) * e));
      st.v = (c - springSpeed * (d + c * dt)) * e;

      renderFrame(st.x, st.v);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [autoplay, springSpeed, wipeAngle]);

  const setFromClientX = (clientX: number) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const norm = Math.max(0.04, Math.min(0.96, (clientX - rect.left) / Math.max(1, rect.width)));
    stRef.current.target = norm;
    stRef.current.lastUser = performance.now();
  };

  const renderFace = (isRight: boolean) => {
    const bg = isRight ? theme.rightBg : theme.leftBg;
    const fg = isRight ? theme.rightFg : theme.leftFg;
    const copy = isRight ? rightHeadline : leftHeadline;

    return (
      <div
        ref={isRight ? rightFaceRef : undefined}
        aria-hidden={isRight ? undefined : true}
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
          isRight ? "z-20" : "z-0"
        )}
      >
        {showNav ? (
          <header style={{ color: fg }} className="flex items-center justify-between gap-4">
            <span style={{ color: fg }} className="font-mono text-xs sm:text-sm font-bold tracking-[0.24em] uppercase">
              {brand}
            </span>
            <nav style={{ color: fg }} className="hidden md:flex items-center gap-7 text-xs font-medium opacity-75">
              {navLinks.map((lnk) => (
                <a key={lnk.label} href={lnk.href} style={{ color: fg }} className="hover:opacity-100 transition-opacity">
                  {lnk.label}
                </a>
              ))}
            </nav>
            <span style={{ color: fg }} className="font-mono text-[11px] opacity-65">
              {isRight ? "FACE // DARK" : "FACE // LIGHT"}
            </span>
          </header>
        ) : (
          <div />
        )}

        <div style={{ color: fg }} className="my-auto flex flex-col items-center text-center pointer-events-none">
          <h1
            style={{ color: fg }}
            className="whitespace-pre-line font-sans text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.035em] leading-[0.92] uppercase max-w-4xl"
          >
            {copy}
          </h1>
        </div>

        <div style={{ color: fg }} className="flex flex-col items-center gap-4 text-center">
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
      onPointerMove={(e) => {
        if (stRef.current.dragging) {
          setFromClientX(e.clientX);
        }
      }}
      style={{ height, width: "100%" }}
      className={cn("relative w-full overflow-hidden select-none isolation-isolate", className)}
      {...props}
    >
      {renderFace(false)}
      {renderFace(true)}

      {/* Razor Wipe Seam SVG */}
      <svg className="pointer-events-none absolute inset-0 z-30 h-full w-full" aria-hidden="true">
        <line
          ref={seamLineRef}
          stroke={theme.seam}
          strokeWidth={1.75}
          strokeOpacity={0.85}
        />
      </svg>

      {/* Draggable Tactile Meridian Handle */}
      <button
        ref={handleRef}
        type="button"
        aria-label="Drag curtain wipe divider"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          stRef.current.dragging = true;
          stRef.current.dragId = e.pointerId;
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (stRef.current.dragging && stRef.current.dragId === e.pointerId) {
            setFromClientX(e.clientX);
          }
        }}
        onPointerUp={(e) => {
          if (stRef.current.dragId === e.pointerId) {
            stRef.current.dragging = false;
            stRef.current.lastUser = performance.now();
          }
        }}
        onPointerCancel={() => {
          stRef.current.dragging = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            stRef.current.lastUser = performance.now();
            stRef.current.target = Math.max(
              0.06,
              Math.min(0.94, stRef.current.target + (e.key === "ArrowLeft" ? -0.1 : 0.1))
            );
          }
        }}
        style={{
          left: 0,
          top: 0,
          backgroundColor: theme.leftBg,
          color: theme.leftFg,
          borderColor: theme.seam,
        }}
        className="absolute z-40 flex h-11 w-11 items-center justify-center rounded-full border shadow-xl cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2"
      >
        <GripVertical className="h-4 w-4 opacity-80" />
      </button>
    </div>
  );
}

export default CurtainSplitHero;
