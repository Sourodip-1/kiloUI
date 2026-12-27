"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp, Check, Copy } from "lucide-react";

import { cn } from "@/lib/utils";
import { EdgeBlurMarqueeHero } from "./edge-blur-marquee-hero";
import AsteroidBeltPlanet from "./asteroid-belt-planet";

export interface CameraChoreographyHeroProps {
  /** Top-left brand mark rendered next to the Kilo UI K/ logo. */
  brand?: string;
  /** Main corporate display headline for Act 1. */
  headline?: string;
  /** Supporting line under the Act 1 headline. */
  subheadline?: string;
  /** Copyable CLI snippet beside the primary CTA in Act 1. */
  cliCommand?: string;
  /** Centered lockup text shown beside the Kilo UI logo after panning right. */
  tagline?: string;
  /** Monumental white display word morphed into on black before zooming into its center letter. */
  zoomWord?: string;
  /** Primary inverted monochrome CTA label. */
  ctaLabel?: string;
  /** Callback fired when clicking the primary CTA. */
  onCtaClick?: () => void;
  /** Directional camera motion blur multiplier (0 disables blur, 1 default). */
  motionBlur?: number;
  /** Scroll inertia damping factor (4 = silky cinematic, 16 = snappy). */
  damping?: number;
  /** Scroll runway length in percent/vh (600 to 1400). */
  runwayScale?: number;
  /** Use an internal scrollable runway (true) or full-page scroll (false). */
  contained?: boolean;
  /** Container height when `contained` is true. */
  height?: number | string;
  /** Show the whisper-thin 1px top scroll hairline and minimal act counter. */
  showProgress?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const NAV_LINKS = ["Components", "Systems", "Showcase", "Docs"] as const;

const NET_WORTH_POINTS = [48, 51, 49, 55, 58, 57, 63, 68, 72, 76, 80, 84.2];
const RUNWAY_BARS = [0.42, 0.56, 0.48, 0.64, 0.72, 0.58, 0.78, 0.84, 0.68, 0.9, 0.82, 0.95];
const CASHFLOW_MONTHS = [
  { m: "May", inc: 0.48, exp: 0.28 },
  { m: "Jun", inc: 0.62, exp: 0.36 },
  { m: "Jul", inc: 0.78, exp: 0.44 },
  { m: "Aug", inc: 0.92, exp: 0.54 },
  { m: "Sep", inc: 0.72, exp: 0.42 },
  { m: "Oct", inc: 0.84, exp: 0.48 },
] as const;
const ALLOCATION_ROWS = [
  { label: "Stocks", share: "47%", value: "$32,206", shade: "#171717" },
  { label: "Crypto", share: "17%", value: "$14,613", shade: "#525252" },
  { label: "Fiat", share: "36%", value: "$37,391", shade: "#a3a3a3" },
] as const;
const GOALS = [
  { label: "House deposit", pct: 42, target: "$60,000" },
  { label: "Japan, spring", pct: 76, target: "$6,000" },
] as const;

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function seg(t: number, start: number, end: number): number {
  return clamp01((t - start) / Math.max(0.0001, end - start));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function splitZoomWord(word: string): {
  left: string;
  center: string;
  right: string;
  isVerticalStem: boolean;
} {
  const clean = (word.trim() || "BUILD").toUpperCase();
  const mid = Math.floor(clean.length / 2);
  const center = clean[mid] ?? "I";
  return {
    left: clean.slice(0, mid),
    center,
    right: clean.slice(mid + 1),
    isVerticalStem: center === "I" || center === "1",
  };
}

function buildSmoothCurve(points: readonly number[], width: number, height: number) {
  const max = Math.max(...points) + 4;
  const min = Math.min(...points) - 6;
  const range = Math.max(1, max - min);
  const pts = points.map((pt, i) => ({
    x: Number(((i / Math.max(1, points.length - 1)) * width).toFixed(1)),
    y: Number((height - ((pt - min) / range) * (height - 16) - 8).toFixed(1)),
  }));
  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = (p1.x + (p2.x - p0.x) / 6).toFixed(1);
    const cp1y = (p1.y + (p2.y - p0.y) / 6).toFixed(1);
    const cp2x = (p2.x - (p3.x - p1.x) / 6).toFixed(1);
    const cp2y = (p2.y - (p3.y - p1.y) / 6).toFixed(1);
    line += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  const last = pts[pts.length - 1];
  return { line, area, last };
}

function KiloLogoMark({
  className,
  slashColor = "#ffffff",
  kColor = "#ffffff",
}: {
  className?: string;
  slashColor?: string;
  kColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="m144.4 264.7l-5.6 12.1v106.2h-79.6v-251.1h79.6v110.6l56.8-110.6h92.9l-72 120.4 72 130.7h-92.9z"
        fill={kColor}
      />
      <path d="m385.2 127.1h85.2l-73.8 261.1h-79.6z" fill={slashColor} />
    </svg>
  );
}

function CrosshairTick({
  className,
  color = "#404040",
}: {
  className: string;
  color?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-10 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2",
        className
      )}
    >
      <span
        className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2"
        style={{ backgroundColor: color }}
      />
      <span
        className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

export function CameraChoreographyHero({
  brand = "KILO UI",
  headline = "Interfaces built for motion.",
  subheadline = "Minimal corporate primitives orchestrated on a pure scroll-driven orthogonal camera stage.",
  cliCommand = "npx @kilo-ui/cli init",
  tagline = "Creative Components",
  zoomWord = "BUILD",
  ctaLabel = "Explore Components",
  onCtaClick,
  motionBlur = 1,
  damping = 9,
  runwayScale = 1000,
  contained = true,
  height = 600,
  showProgress = true,
  className,
  style,
}: CameraChoreographyHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const uid = React.useId().replace(/:/g, "");
  const hBlurOuterId = `cam-hblur-outer-${uid}`;
  const innerBlurId = `cam-blur-inner-${uid}`;
  const streamGradId = `geist-stream-grad-${uid}`;

  const [copiedCli, setCopiedCli] = React.useState(false);

  // Lazy mount flags so zero WebGL canvases initialize at t=0 / thumbnails,
  // and at most one WebGL canvas is mounted at any given moment.
  const [mountMarquee, setMountMarquee] = React.useState(false);
  const [mountPlanet, setMountPlanet] = React.useState(false);
  const mountedRef = React.useRef({ marquee: false, planet: false });

  const copyTimerRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Zero-rerender DOM refs for 60fps camera + directional motion blur + scroll-assembled Bento
  const runwayRef = React.useRef<HTMLDivElement | null>(null);
  const progressHairlineRef = React.useRef<HTMLDivElement | null>(null);
  const actCounterRef = React.useRef<HTMLSpanElement | null>(null);

  const outerBlurNodeRef = React.useRef<SVGFEGaussianBlurElement | null>(null);
  const innerBlurNodeRef = React.useRef<SVGFEGaussianBlurElement | null>(null);

  const outerWorldRef = React.useRef<HTMLDivElement | null>(null);
  const heroCopyRef = React.useRef<HTMLDivElement | null>(null);
  const heroFooterRef = React.useRef<HTMLDivElement | null>(null);

  const brandLockupRef = React.useRef<HTMLDivElement | null>(null);
  const zoomLayerRef = React.useRef<HTMLDivElement | null>(null);
  const zoomSvgRef = React.useRef<SVGSVGElement | null>(null);
  const whiteFloodRef = React.useRef<HTMLDivElement | null>(null);

  const innerStageRef = React.useRef<HTMLDivElement | null>(null);
  const innerRigRef = React.useRef<HTMLDivElement | null>(null);

  // Act 4 white Geist Finance Bento build-on-scroll refs
  const bentoCardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const netWorthNumRef = React.useRef<HTMLSpanElement | null>(null);
  const streamLineRef = React.useRef<SVGPathElement | null>(null);
  const streamAreaRef = React.useRef<SVGPathElement | null>(null);
  const streamDotRef = React.useRef<SVGCircleElement | null>(null);
  const gaugeRingRef = React.useRef<SVGCircleElement | null>(null);
  const gaugePctRef = React.useRef<HTMLSpanElement | null>(null);
  const returnNumRef = React.useRef<HTMLDivElement | null>(null);
  const runwayBarRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const cfIncRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const cfExpRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const goalFillRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const goalPctRefs = React.useRef<(HTMLSpanElement | null)[]>([]);

  // Act 5 & Act 6 dynamic pan-reveal refs
  const marqueeRevealRef = React.useRef<HTMLDivElement | null>(null);
  const marqueeBadgeRef = React.useRef<HTMLDivElement | null>(null);
  const planetRevealRef = React.useRef<HTMLDivElement | null>(null);
  const planetBadgeRef = React.useRef<HTMLDivElement | null>(null);
  const finaleOverlayRef = React.useRef<HTMLDivElement | null>(null);

  const targetTRef = React.useRef(0);
  const smoothTRef = React.useRef(0);
  const prevOuterXRef = React.useRef(0);
  const prevInnerXRef = React.useRef(0);
  const prevInnerYRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);

  const wordParts = React.useMemo(() => splitZoomWord(zoomWord), [zoomWord]);
  const stream = React.useMemo(() => buildSmoothCurve(NET_WORTH_POINTS, 420, 112), []);

  const scrollToProgress = React.useCallback(
    (t: number, behavior: ScrollBehavior = "smooth") => {
      const clamped = clamp01(t);
      targetTRef.current = clamped;
      const el = runwayRef.current;
      if (!el) return;
      if (contained) {
        const max = Math.max(1, el.scrollHeight - el.clientHeight);
        el.scrollTo({ top: clamped * max, behavior });
      } else {
        const rect = el.getBoundingClientRect();
        const docTop = window.scrollY + rect.top;
        const max = Math.max(1, el.offsetHeight - window.innerHeight);
        window.scrollTo({ top: docTop + clamped * max, behavior });
      }
    },
    [contained]
  );

  const syncLazyMounts = React.useCallback((t: number) => {
    const wantMarquee = t >= 0.62 && t < 0.94;
    const wantPlanet = t >= 0.78;
    const m = mountedRef.current;
    if (wantMarquee !== m.marquee) {
      m.marquee = wantMarquee;
      setMountMarquee(wantMarquee);
    }
    if (wantPlanet !== m.planet) {
      m.planet = wantPlanet;
      setMountPlanet(wantPlanet);
    }
  }, []);

  const applyCamera = React.useCallback(
    (t: number, dt: number) => {
      syncLazyMounts(t);

      const safeDt = Math.max(0.008, dt);
      const blurFactor = prefersReducedMotion ? 0 : Math.max(0, Math.min(2.5, motionBlur));

      // STRICTLY LEVEL ORTHOGONAL CAMERA — ZERO TILT / ROTATION
      const panToBrandU = easeInOutCubic(seg(t, 0.14, 0.25));
      const morphU = easeInOutCubic(seg(t, 0.29, 0.40));
      const zoomU = easeInOutCubic(seg(t, 0.41, 0.56));
      const zoomScale = Math.pow(46, zoomU);
      const insideWhite = t >= 0.55;

      const outerX = -100 * panToBrandU;
      const panToMarqueeU = easeInOutCubic(seg(t, 0.72, 0.83));
      const panToPlanetU = easeInOutCubic(seg(t, 0.86, 0.96));
      const innerX = -100 * panToMarqueeU;
      const innerY = -100 * panToPlanetU;

      // Directional motion blur computed from actual frame-to-frame camera velocity
      const outerVx = Math.abs((outerX - prevOuterXRef.current) / safeDt);
      const innerVx = Math.abs((innerX - prevInnerXRef.current) / safeDt);
      const innerVy = Math.abs((innerY - prevInnerYRef.current) / safeDt);
      prevOuterXRef.current = outerX;
      prevInnerXRef.current = innerX;
      prevInnerYRef.current = innerY;

      const outerBlurX = Math.min(14 * blurFactor, outerVx * 0.042 * blurFactor);
      const innerBlurX = Math.min(14 * blurFactor, innerVx * 0.042 * blurFactor);
      const innerBlurY = Math.min(14 * blurFactor, innerVy * 0.042 * blurFactor);

      // Top hairline & minimal act counter
      const isLightScreen = t >= 0.53 && t < 0.76;
      if (progressHairlineRef.current) {
        progressHairlineRef.current.style.transform = `scaleX(${t.toFixed(4)})`;
        progressHairlineRef.current.style.backgroundColor = isLightScreen
          ? "#171717"
          : "#ffffff";
      }
      if (actCounterRef.current) {
        const actNum =
          t < 0.14
            ? "01"
            : t < 0.41
              ? "02"
              : t < 0.56
                ? "03"
                : t < 0.72
                  ? "04"
                  : t < 0.86
                    ? "05"
                    : "06";
        actCounterRef.current.textContent = `${actNum} / 06`;
        actCounterRef.current.style.color = isLightScreen
          ? "rgba(23,23,23,0.55)"
          : "rgba(255,255,255,0.55)";
      }

      // Outer black horizontal strip (Act 1 -> Act 2A)
      if (outerWorldRef.current) {
        outerWorldRef.current.style.opacity = insideWhite ? "0" : "1";
        outerWorldRef.current.style.transform = `translate3d(${outerX.toFixed(2)}%, 0, 0)`;
        outerWorldRef.current.style.pointerEvents = insideWhite ? "none" : "auto";
        if (outerBlurX > 0.18 && !insideWhite) {
          outerBlurNodeRef.current?.setAttribute(
            "stdDeviation",
            `${outerBlurX.toFixed(2)} 0`
          );
          outerWorldRef.current.style.filter = `url(#${hBlurOuterId})`;
        } else {
          outerWorldRef.current.style.filter = "";
        }
      }

      if (heroCopyRef.current) {
        const exitU = easeOutExpo(seg(t, 0.05, 0.18));
        heroCopyRef.current.style.transform = `translate3d(${(-exitU * 56).toFixed(1)}px, 0, 0)`;
        heroCopyRef.current.style.opacity = (1 - exitU * 0.92).toFixed(3);
      }
      if (heroFooterRef.current) {
        heroFooterRef.current.style.opacity = (1 - seg(t, 0.02, 0.1)).toFixed(3);
      }

      // Act 2A: Centered Kilo UI Logo + "Creative Components" morphing out
      if (brandLockupRef.current) {
        brandLockupRef.current.style.opacity = (1 - morphU).toFixed(3);
        brandLockupRef.current.style.filter = `blur(${(morphU * 12).toFixed(1)}px)`;
        brandLockupRef.current.style.transform = `scale(${(1 - morphU * 0.12).toFixed(3)})`;
      }

      // Act 2B -> Act 3: Oversized pure-white display word zooming into center stem
      if (zoomLayerRef.current) {
        zoomLayerRef.current.style.opacity =
          t >= 0.27 && !insideWhite ? morphU.toFixed(3) : "0";
      }
      if (zoomSvgRef.current) {
        const entryScale = 0.8 + morphU * 0.2;
        const entryBlur = (1 - morphU) * 12;
        zoomSvgRef.current.style.filter =
          entryBlur > 0.15 ? `blur(${entryBlur.toFixed(1)}px)` : "";
        zoomSvgRef.current.style.transform = `scale(${(entryScale * zoomScale).toFixed(3)})`;
      }

      if (whiteFloodRef.current) {
        const floodU = wordParts.isVerticalStem
          ? seg(t, 0.52, 0.555)
          : seg(t, 0.49, 0.555);
        whiteFloodRef.current.style.opacity = insideWhite ? "0" : floodU.toFixed(3);
      }

      // Inner 2x2 Camera Stage (directional H or V motion blur cleared at rest)
      if (innerStageRef.current) {
        innerStageRef.current.style.opacity = insideWhite ? "1" : "0";
        innerStageRef.current.style.pointerEvents = insideWhite ? "auto" : "none";
      }

      if (innerRigRef.current) {
        innerRigRef.current.style.transform = `translate3d(${innerX.toFixed(2)}%, ${innerY.toFixed(2)}%, 0)`;
        if (insideWhite && (innerBlurX > 0.18 || innerBlurY > 0.18)) {
          innerBlurNodeRef.current?.setAttribute(
            "stdDeviation",
            `${innerBlurX.toFixed(2)} ${innerBlurY.toFixed(2)}`
          );
          innerRigRef.current.style.filter = `url(#${innerBlurId})`;
        } else {
          innerRigRef.current.style.filter = "";
        }
      }

      // ---------------- ACT 4: SCROLL-ASSEMBLED WHITE GEIST FINANCE BENTO ----------------
      // Staggered card assembly (opacity + translateY)
      const cardStarts = [0.555, 0.575, 0.59, 0.605, 0.62];
      for (let i = 0; i < cardStarts.length; i++) {
        const cu = easeOutExpo(seg(t, cardStarts[i], cardStarts[i] + 0.065));
        const card = bentoCardRefs.current[i];
        if (card) {
          card.style.opacity = cu.toFixed(3);
          card.style.transform = `translate3d(0, ${((1 - cu) * 18).toFixed(1)}px, 0)`;
        }
      }

      // Live Net Worth rollup + smooth curve draw
      const streamU = easeInOutCubic(seg(t, 0.57, 0.67));
      if (netWorthNumRef.current) {
        const val = Math.round(streamU * 84210);
        netWorthNumRef.current.textContent = `$${val.toLocaleString("en-US")}`;
      }
      if (streamLineRef.current) {
        streamLineRef.current.style.strokeDashoffset = (1 - streamU).toFixed(3);
      }
      if (streamAreaRef.current) {
        streamAreaRef.current.style.opacity = streamU.toFixed(3);
      }
      if (streamDotRef.current) {
        const dU = easeOutExpo(seg(t, 0.64, 0.69));
        streamDotRef.current.setAttribute("r", (dU * 4).toFixed(2));
        streamDotRef.current.style.opacity = dU.toFixed(3);
      }

      // Allocation circular ring sweep (0% -> 69%)
      const gaugeU = easeInOutCubic(seg(t, 0.585, 0.68));
      if (gaugeRingRef.current) {
        gaugeRingRef.current.style.strokeDashoffset = (1 - gaugeU * 0.69).toFixed(3);
      }
      if (gaugePctRef.current) {
        gaugePctRef.current.textContent = `${Math.round(gaugeU * 69)}%`;
      }

      // Return KPI rollup + sequential spark-bars
      const retU = easeOutExpo(seg(t, 0.6, 0.68));
      if (returnNumRef.current) {
        returnNumRef.current.textContent = `+${(retU * 14.9).toFixed(1)}%`;
      }
      for (let i = 0; i < RUNWAY_BARS.length; i++) {
        const s = 0.6 + i * 0.005;
        const bU = easeOutExpo(seg(t, s, s + 0.045));
        const el = runwayBarRefs.current[i];
        if (el) {
          el.style.transform = `scaleY(${(RUNWAY_BARS[i] * bU).toFixed(3)})`;
        }
      }

      // Cash flow dual bars growing sequentially
      for (let i = 0; i < CASHFLOW_MONTHS.length; i++) {
        const s = 0.61 + i * 0.01;
        const cU = easeOutExpo(seg(t, s, s + 0.055));
        const inc = cfIncRefs.current[i];
        const exp = cfExpRefs.current[i];
        if (inc) inc.style.transform = `scaleY(${(CASHFLOW_MONTHS[i].inc * cU).toFixed(3)})`;
        if (exp) exp.style.transform = `scaleY(${(CASHFLOW_MONTHS[i].exp * cU).toFixed(3)})`;
      }

      // Goal progress rails filling left-to-right
      for (let i = 0; i < GOALS.length; i++) {
        const gU = easeInOutCubic(seg(t, 0.625 + i * 0.018, 0.695 + i * 0.01));
        const fill = goalFillRefs.current[i];
        const pct = goalPctRefs.current[i];
        if (fill) {
          fill.style.transform = `scaleX(${((GOALS[i].pct / 100) * gU).toFixed(3)})`;
        }
        if (pct) {
          pct.textContent = `${Math.round(GOALS[i].pct * gU)}%`;
        }
      }

      // ---------------- ACT 5: MARQUEE DYNAMIC PAN REVEAL ----------------
      const marqIn = easeOutExpo(seg(t, 0.72, 0.84));
      if (marqueeRevealRef.current) {
        marqueeRevealRef.current.style.transform = `scale(${(0.94 + marqIn * 0.06).toFixed(3)})`;
        marqueeRevealRef.current.style.opacity = (0.35 + marqIn * 0.65).toFixed(3);
      }
      if (marqueeBadgeRef.current) {
        const bIn = easeOutExpo(seg(t, 0.77, 0.84));
        marqueeBadgeRef.current.style.opacity = bIn.toFixed(3);
        marqueeBadgeRef.current.style.transform = `translate3d(${((1 - bIn) * -18).toFixed(1)}px, 0, 0)`;
      }

      // ---------------- ACT 6: PLANET DYNAMIC PAN REVEAL & FINALE ----------------
      const planIn = easeOutExpo(seg(t, 0.86, 0.96));
      if (planetRevealRef.current) {
        planetRevealRef.current.style.transform = `scale(${(0.94 + planIn * 0.06).toFixed(3)})`;
        planetRevealRef.current.style.opacity = (0.4 + planIn * 0.6).toFixed(3);
      }
      if (planetBadgeRef.current) {
        const pIn = easeOutExpo(seg(t, 0.9, 0.96));
        planetBadgeRef.current.style.opacity = pIn.toFixed(3);
        planetBadgeRef.current.style.transform = `translate3d(${((1 - pIn) * -18).toFixed(1)}px, 0, 0)`;
      }
      if (finaleOverlayRef.current) {
        const finIn = easeOutExpo(seg(t, 0.92, 0.99));
        finaleOverlayRef.current.style.opacity = finIn.toFixed(3);
        finaleOverlayRef.current.style.transform = `translate3d(0, ${((1 - finIn) * 20).toFixed(1)}px, 0)`;
      }
    },
    [hBlurOuterId, innerBlurId, motionBlur, prefersReducedMotion, syncLazyMounts, wordParts.isVerticalStem]
  );

  React.useEffect(() => {
    const readScroll = () => {
      const el = runwayRef.current;
      if (!el) return;
      if (contained) {
        const max = Math.max(1, el.scrollHeight - el.clientHeight);
        targetTRef.current = clamp01(el.scrollTop / max);
      } else {
        const rect = el.getBoundingClientRect();
        const max = Math.max(1, el.offsetHeight - window.innerHeight);
        targetTRef.current = clamp01(-rect.top / max);
      }
    };

    const listenerTarget: EventTarget | null = contained
      ? runwayRef.current
      : window;
    listenerTarget?.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const dampFactor = Math.max(3, Math.min(20, damping));
      const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-dampFactor * dt);
      smoothTRef.current += (targetTRef.current - smoothTRef.current) * damp;
      applyCamera(smoothTRef.current, dt);

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      listenerTarget?.removeEventListener("scroll", readScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [contained, applyCamera, damping, prefersReducedMotion]);

  const handleCopyCli = () => {
    try {
      navigator.clipboard?.writeText(cliCommand).catch(() => {});
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopiedCli(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedCli(false), 1600);
  };

  const resolvedHeight =
    contained && typeof height === "number" ? `${height}px` : height;
  const clampedRunway = Math.max(500, Math.min(1800, runwayScale));

  return (
    <div
      ref={runwayRef}
      className={cn(
        "relative w-full select-none bg-black",
        contained
          ? "overflow-y-auto overflow-x-hidden overscroll-contain rounded-lg border border-[#262626]"
          : "",
        className
      )}
      style={{
        height: contained ? resolvedHeight : `${clampedRunway}vh`,
        scrollbarWidth: "none",
        ...style,
      }}
    >
      {/* Hidden SVG Directional Motion Blur Filter Definitions */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id={hBlurOuterId}
            x="-12%"
            y="-4%"
            width="124%"
            height="108%"
          >
            <feGaussianBlur ref={outerBlurNodeRef} stdDeviation="0 0" />
          </filter>
          <filter
            id={innerBlurId}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
          >
            <feGaussianBlur ref={innerBlurNodeRef} stdDeviation="0 0" />
          </filter>
        </defs>
      </svg>

      <div
        className="relative w-full"
        style={{ height: contained ? `${clampedRunway}%` : "100%" }}
      >
        <div
          className={cn(
            "sticky top-0 w-full overflow-hidden bg-black",
            contained ? "h-full" : "h-screen"
          )}
          style={{ height: contained ? resolvedHeight : undefined }}
        >
          {/* Whisper-thin 1px Top Progress Hairline & Minimal Act Counter */}
          {showProgress && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-50 h-px overflow-hidden"
              >
                <div
                  ref={progressHairlineRef}
                  className="h-full w-full origin-left bg-white"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
              <span
                ref={actCounterRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 right-6 z-50 font-mono text-[10px] tracking-[0.14em] tabular-nums text-white/55 sm:right-8"
              >
                01 / 06
              </span>
            </>
          )}

          {/* =============================================================== */}
          {/* INNER 2x2 CAMERA STAGE (Acts 4, 5, 6)                           */}
          {/* =============================================================== */}
          <div
            ref={innerStageRef}
            className="absolute inset-0 z-30 overflow-hidden bg-white"
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <div
              ref={innerRigRef}
              className="relative h-full w-full will-change-transform"
            >
              {/* ACT 4 (Top-Left 0%, 0%): Pure White Geist Finance Bento (builds on scroll) */}
              <section className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-white p-5 text-[#171717] sm:p-7">
                <div className="flex shrink-0 items-center justify-between border-b border-[#ebebeb] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <KiloLogoMark
                      className="h-4 w-4"
                      kColor="#171717"
                      slashColor="#171717"
                    />
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#666666]">
                      04 / Portfolio Overview
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                    Scroll to build &amp; pan right →
                  </span>
                </div>

                {/* Crisp White-Theme Vercel Geist Bento Grid (fits cleanly with zero clip) */}
                <div className="my-auto grid w-full max-w-5xl grid-cols-1 gap-3 self-center py-3 sm:grid-cols-3">
                  {/* Card 0: Net Worth Stream (2 cols) */}
                  <div
                    ref={(el) => {
                      bentoCardRefs.current[0] = el;
                    }}
                    className="relative flex flex-col justify-between rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 sm:col-span-2 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                          Total Net Worth
                        </div>
                        <div className="mt-1 flex items-baseline gap-2.5">
                          <span
                            ref={netWorthNumRef}
                            className="text-3xl font-semibold tracking-[-0.04em] tabular-nums text-[#171717]"
                          >
                            $0
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-[#666666]">
                            +$7,988 this year
                          </span>
                        </div>
                      </div>
                      <span className="rounded border border-[#e5e5e5] bg-white px-2 py-0.5 font-mono text-[10px] text-[#525252]">
                        12M
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 420 112"
                      className="mt-3 h-[108px] w-full overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id={streamGradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#171717" stopOpacity="0.1" />
                          <stop offset="100%" stopColor="#171717" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0.25, 0.5, 0.75].map((r) => (
                        <line
                          key={r}
                          x1="0"
                          x2="420"
                          y1={112 * r}
                          y2={112 * r}
                          stroke="#eaeaea"
                          strokeDasharray="3 4"
                        />
                      ))}
                      <path
                        ref={streamAreaRef}
                        d={stream.area}
                        fill={`url(#${streamGradId})`}
                        style={{ opacity: 0 }}
                      />
                      <path
                        ref={streamLineRef}
                        d={stream.line}
                        pathLength={1}
                        fill="none"
                        stroke="#171717"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeDasharray="1"
                        strokeDashoffset="1"
                      />
                      <circle
                        ref={streamDotRef}
                        cx={stream.last.x}
                        cy={stream.last.y}
                        r={0}
                        fill="#171717"
                        style={{ opacity: 0 }}
                      />
                    </svg>
                  </div>

                  {/* Card 1: Allocation Ring Gauge */}
                  <div
                    ref={(el) => {
                      bentoCardRefs.current[1] = el;
                    }}
                    className="flex flex-col justify-between rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      Allocation
                    </div>
                    <div className="relative mx-auto my-2 flex h-24 w-24 items-center justify-center">
                      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#e5e5e5"
                          strokeWidth="7"
                        />
                        <circle
                          ref={gaugeRingRef}
                          cx="50"
                          cy="50"
                          r="40"
                          pathLength={1}
                          fill="none"
                          stroke="#171717"
                          strokeWidth="7"
                          strokeLinecap="butt"
                          strokeDasharray="1"
                          strokeDashoffset="1"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          ref={gaugePctRef}
                          className="text-xl font-semibold tracking-[-0.03em] tabular-nums"
                        >
                          0%
                        </span>
                        <span className="font-mono text-[9px] uppercase text-[#737373]">
                          invested
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1 border-t border-[#e5e5e5] pt-2">
                      {ALLOCATION_ROWS.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between text-[11px]"
                        >
                          <span className="flex items-center gap-1.5 text-[#525252]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: row.shade }}
                            />
                            {row.label}
                          </span>
                          <span className="font-mono text-[10.5px] tabular-nums text-[#171717]">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: Portfolio Return + Runway Bars */}
                  <div
                    ref={(el) => {
                      bentoCardRefs.current[2] = el;
                    }}
                    className="flex flex-col justify-between rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      <span>Return (12M)</span>
                      <span>4.2 mo runway</span>
                    </div>
                    <div
                      ref={returnNumRef}
                      className="my-2 text-3xl font-semibold tracking-[-0.04em] tabular-nums"
                    >
                      +0.0%
                    </div>
                    <div className="flex h-12 items-end gap-1">
                      {RUNWAY_BARS.map((_, i) => (
                        <div
                          key={i}
                          ref={(el) => {
                            runwayBarRefs.current[i] = el;
                          }}
                          className="h-full flex-1 origin-bottom rounded-[2px] bg-[#171717]"
                          style={{ transform: "scaleY(0)" }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Card 3: Cash Flow Dual Bars */}
                  <div
                    ref={(el) => {
                      bentoCardRefs.current[3] = el;
                    }}
                    className="flex flex-col justify-between rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      <span>Cash Flow</span>
                      <span>+$3.2k / mo</span>
                    </div>
                    <div className="mt-3 grid h-20 grid-cols-6 items-end gap-2">
                      {CASHFLOW_MONTHS.map((cm, i) => (
                        <div key={cm.m} className="flex h-full flex-col items-center justify-end gap-1">
                          <div className="flex h-full w-full items-end justify-center gap-[3px]">
                            <div
                              ref={(el) => {
                                cfIncRefs.current[i] = el;
                              }}
                              className="h-full w-2 origin-bottom rounded-[1px] bg-[#171717]"
                              style={{ transform: "scaleY(0)" }}
                            />
                            <div
                              ref={(el) => {
                                cfExpRefs.current[i] = el;
                              }}
                              className="h-full w-2 origin-bottom rounded-[1px] bg-[#d4d4d4]"
                              style={{ transform: "scaleY(0)" }}
                            />
                          </div>
                          <span className="font-mono text-[9px] text-[#737373]">
                            {cm.m}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 4: Savings Goals Progress Rails */}
                  <div
                    ref={(el) => {
                      bentoCardRefs.current[4] = el;
                    }}
                    className="flex flex-col justify-between rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      Goals · 2 Active
                    </div>
                    <div className="mt-3 space-y-3.5">
                      {GOALS.map((g, i) => (
                        <div key={g.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-medium text-[#171717]">{g.label}</span>
                            <span className="font-mono text-[10.5px] tabular-nums text-[#666666]">
                              <span
                                ref={(el) => {
                                  goalPctRefs.current[i] = el;
                                }}
                              >
                                0%
                              </span>{" "}
                              / {g.target}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e5e5e5]">
                            <div
                              ref={(el) => {
                                goalFillRefs.current[i] = el;
                              }}
                              className="h-full w-full origin-left bg-[#171717]"
                              style={{ transform: "scaleX(0)" }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                  <span>Monochrome Geist Bento</span>
                  <span>Next: 3-Row Tunnel Marquee</span>
                </div>
              </section>

              {/* ACT 5 (Top-Right 100%, 0%): Edge Blur Marquee Hero (3 Rows) */}
              <section className="absolute inset-y-0 left-[100%] h-full w-full overflow-hidden bg-black">
                <div
                  ref={marqueeRevealRef}
                  className="relative h-full w-full origin-center will-change-transform"
                >
                  {mountMarquee && (
                    <EdgeBlurMarqueeHero
                      rows={3}
                      headline="Three-row tunnel marquee."
                      subheadline="Curved WebGL rows drifting in opposing motion."
                      buttonText=""
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div
                  ref={marqueeBadgeRef}
                  className="pointer-events-none absolute left-6 top-5 z-20 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 backdrop-blur-sm will-change-transform sm:left-8"
                  style={{ opacity: 0 }}
                >
                  05 / Edge Blur Marquee Hero
                </div>
                <div className="pointer-events-none absolute bottom-4 left-6 z-20 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60 sm:left-8">
                  Scroll down for Asteroid Belt ↓
                </div>
              </section>

              {/* ACT 6 (Bottom-Right 100%, 100%): Asteroid Belt Planet + Finale */}
              <section className="absolute left-[100%] top-[100%] h-full w-full overflow-hidden bg-black text-white">
                <div
                  ref={planetRevealRef}
                  className="relative h-full w-full origin-center will-change-transform"
                >
                  {mountPlanet && (
                    <AsteroidBeltPlanet
                      height="100%"
                      preset="luna"
                      interactive
                      shatter={false}
                    />
                  )}
                </div>

                <div
                  ref={planetBadgeRef}
                  className="pointer-events-none absolute left-6 top-5 z-20 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 backdrop-blur-sm will-change-transform sm:left-8"
                  style={{ opacity: 0 }}
                >
                  06 / Asteroid Belt Planet
                </div>

                <div
                  ref={finaleOverlayRef}
                  className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center will-change-transform"
                >
                  <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
                    Built with {brand}.
                  </h2>
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={onCtaClick}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-white px-5 text-[13px] font-medium text-black transition-opacity hover:opacity-85"
                    >
                      {ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToProgress(0, "smooth")}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#333333] bg-black/80 px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#141414]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                      Back to Top
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* =============================================================== */}
          {/* OUTER BLACK STAGE (Acts 1, 2A, 2B, 3)                           */}
          {/* =============================================================== */}
          <div
            ref={outerWorldRef}
            className="absolute inset-0 z-20 bg-black text-white will-change-transform"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[200%]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
                backgroundSize: "96px 96px",
              }}
            />

            {/* ACT 1 (0%, 0%): Minimal Corporate Hero */}
            <section className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
              <header className="flex h-11 items-center justify-between border-b border-[#262626] pb-3">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <KiloLogoMark className="h-4 w-4" />
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                      {brand}
                    </span>
                  </div>
                  <nav className="hidden items-center gap-5 md:flex">
                    {NAV_LINKS.map((link) => (
                      <span
                        key={link}
                        className="text-[12.5px] text-[#a1a1a1]"
                      >
                        {link}
                      </span>
                    ))}
                  </nav>
                </div>

                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#a1a1a1]">
                  Scroll ↓
                </span>
              </header>

              <div
                ref={heroCopyRef}
                className="relative mx-auto my-auto flex w-full max-w-5xl flex-col items-start justify-center border border-[#262626] bg-black p-8 sm:p-14 will-change-transform"
              >
                <CrosshairTick className="left-0 top-0" />
                <CrosshairTick className="left-full top-0" />
                <CrosshairTick className="left-0 top-full" />
                <CrosshairTick className="left-full top-full" />

                <h1 className="text-[clamp(2.65rem,6.6vw,5.25rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-white">
                  {headline}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#a1a1a1] sm:text-[15.5px]">
                  {subheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToProgress(0.26, "smooth")}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-white px-5 text-[13px] font-medium text-black transition-opacity hover:opacity-85"
                  >
                    {ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyCli}
                    className="inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-md border border-[#262626] bg-[#0a0a0a] px-3.5 font-mono text-[12px] text-white transition-colors hover:border-[#404040]"
                  >
                    <span className="text-[#666666]">$</span>
                    <span>{cliCommand}</span>
                    {copiedCli ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#a1a1a1]" />
                    )}
                  </button>
                </div>
              </div>

              <div
                ref={heroFooterRef}
                className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]"
              >
                <span>Scroll to pan right →</span>
                <span className="hidden sm:inline">Shift + Scroll to pass through</span>
              </div>
            </section>

            {/* ACT 2A -> 2B -> 3 (100%, 0%): Centered Logo + Creative Components -> Morph -> Zoom White Alphabet */}
            <section className="absolute inset-y-0 left-[100%] flex w-full items-center justify-center overflow-hidden bg-black">
              <div
                ref={brandLockupRef}
                className="relative z-10 flex flex-col items-center justify-center gap-4 px-6 text-center will-change-transform sm:flex-row sm:gap-5"
              >
                <KiloLogoMark className="h-11 w-11 sm:h-14 sm:w-14" />
                <span className="text-3xl font-medium tracking-[-0.035em] text-white sm:text-5xl">
                  {tagline}
                </span>
              </div>

              <div
                ref={zoomLayerRef}
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-black"
                style={{ opacity: 0 }}
              >
                <svg
                  ref={zoomSvgRef}
                  viewBox="0 0 1200 680"
                  preserveAspectRatio="xMidYMid slice"
                  className="h-full w-full will-change-transform"
                  style={{ transformOrigin: "50% 50%" }}
                >
                  <g fill="#ffffff">
                    <text
                      x="552"
                      y="418"
                      textAnchor="end"
                      fontSize="228"
                      fontWeight="800"
                      letterSpacing="-8"
                      style={{ fontFamily: "inherit" }}
                    >
                      {wordParts.left}
                    </text>
                    {wordParts.isVerticalStem ? (
                      <rect x="574" y="254" width="52" height="164" fill="#ffffff" />
                    ) : (
                      <text
                        x="600"
                        y="418"
                        textAnchor="middle"
                        fontSize="228"
                        fontWeight="800"
                        style={{ fontFamily: "inherit" }}
                      >
                        {wordParts.center}
                      </text>
                    )}
                    <text
                      x="648"
                      y="418"
                      textAnchor="start"
                      fontSize="228"
                      fontWeight="800"
                      letterSpacing="-8"
                      style={{ fontFamily: "inherit" }}
                    >
                      {wordParts.right}
                    </text>
                  </g>
                </svg>
              </div>

              <div
                ref={whiteFloodRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 bg-white"
                style={{ opacity: 0 }}
              />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CameraChoreographyHero;
