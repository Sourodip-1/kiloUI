"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

export type ElasticCursorVariant =
  | "elastic-pill"
  | "particle-forge"
  | "paper-engrave"
  | "ink-bleed"
  | "gravity-drop"
  | "laser-etch"
  | "kinetic-wave"
  | "bracket-caliper"
  | "kinetic-squash"
  | "lineart-sketch"
  | "split-flap"
  | "cipher-decode"
  | "tape-label"
  | "echo-ripple";

export const ELASTIC_CURSOR_VARIANTS: {
  id: ElasticCursorVariant;
  label: string;
}[] = [
  { id: "elastic-pill", label: "Elastic Pill" },
  { id: "particle-forge", label: "Particle Forge" },
  { id: "paper-engrave", label: "Paper Engrave" },
  { id: "ink-bleed", label: "Ink Bleed" },
  { id: "gravity-drop", label: "Gravity Drop" },
  { id: "laser-etch", label: "Laser Etch" },
  { id: "kinetic-wave", label: "Kinetic Wave" },
  { id: "bracket-caliper", label: "Bracket Caliper" },
  { id: "kinetic-squash", label: "Kinetic Squash" },
  { id: "lineart-sketch", label: "Lineart Sketch" },
  { id: "split-flap", label: "Split-Flap" },
  { id: "cipher-decode", label: "Cipher Decode" },
  { id: "tape-label", label: "Tape Label" },
  { id: "echo-ripple", label: "Echo Ripple" },
];

export interface ElasticTypingCursorProps {
  /** Kinetic / tactile typing animation variant (9 distinct behaviors). */
  variant?: ElasticCursorVariant;
  /** Placeholder text shown when empty. */
  placeholder?: string;
  /** Color theme preset: light (white/paper surface, dark ink) or dark. */
  theme?: "light" | "dark";
  /** Card surface background color (hex/CSS). */
  backgroundColor?: string;
  /** Main settled text color. */
  textColor?: string;
  /** Placeholder text color. */
  placeholderColor?: string;
  /** Card resting border color. */
  borderColor?: string;
  /** Idle horizontal bar / cursor color. */
  cursorColor?: string;
  /** Active pill background color for `elastic-pill`. */
  highlightColor?: string;
  /** Active pill text color for `elastic-pill`. */
  highlightTextColor?: string;
  /** Particle color for `particle-forge`. */
  particleColor?: string;
  /** Primary laser beam & thermal glyph flash color for `laser-etch`. */
  laserColor?: string;
  /** Secondary hot spark core color for `laser-etch`. */
  sparkColor?: string;
  /** Accent/FX color for `paper-engrave` deboss, `ink-bleed` ring, `kinetic-wave` stroke, and `bracket-caliper` jaws. */
  effectColor?: string;
  /** Font size in px (18 to 48). */
  fontSize?: number;
  /** Card outer border radius in px (0 to 32). */
  borderRadius?: number;
  /** Active pill corner radius in px for `elastic-pill` (0 to 24). */
  pillRadius?: number;
  /** Idle horizontal cursor bar width in px (8 to 36). */
  cursorWidth?: number;
  /** Idle horizontal cursor bar thickness in px (2 to 10). */
  cursorThickness?: number;
  /** Milliseconds of inactivity before the cursor settles back to idle. */
  pauseDelay?: number;
  /** Elastic spring bounce multiplier (0.4 to 1.8). */
  elasticity?: number;
  /** Particle count per glyph for `particle-forge` (12 to 64). */
  particleCount?: number;
  /** Particle radius multiplier for `particle-forge` (0.6 to 2.2). */
  particleSize?: number;
  /** Physical recoil & deboss ring strength for `paper-engrave` (0 to 2.0). */
  punchIntensity?: number;
  /** Peak wave height in px for `kinetic-wave` (1.5 to 10). */
  waveAmplitude?: number;
  /** Initial fall height in px for `gravity-drop` (8 to 36). */
  dropHeight?: number;
  /** Outline stroke weight in px for `lineart-sketch` (0.5 to 2.5). */
  strokeWidth?: number;
  /** Automatically type a short demo ("elephant") on mount & variant switch until custom text is entered. */
  autoDemo?: boolean;
  /** Optional controlled value. */
  value?: string;
  /** Optional change handler. */
  onChange?: (value: string) => void;
  /** Additional class names. */
  className?: string;
}

interface CharRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RecentChar {
  idx: number;
  key: number;
  speed: number;
}

interface Particle {
  kind: "home" | "burst";
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
}

interface RingFx {
  kind: "deboss" | "ink" | "echo";
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  delay?: number;
}

interface LineartFx {
  x: number;
  y: number;
  w: number;
  h: number;
  edges: { dx: number; dy: number }[];
  life: number;
  maxLife: number;
}

interface SeamFx {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  life: number;
  maxLife: number;
}

interface BeamFx {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface WaveState {
  active: boolean;
  startX: number;
  endX: number;
  baselineY: number;
  amp: number;
  targetAmp: number;
  phase: number;
  caretX: number;
  caretY: number;
  lineHeight: number;
}

const DEMO_WORD = "elephant";
const PRUNE_MS = 380;

const PER_CHAR_VARIANTS = new Set<ElasticCursorVariant>([
  "particle-forge",
  "paper-engrave",
  "ink-bleed",
  "gravity-drop",
  "laser-etch",
  "kinetic-wave",
  "kinetic-squash",
  "lineart-sketch",
  "split-flap",
  "cipher-decode",
  "echo-ripple",
]);

const CIPHER_FRAMES = ["⠋", "⠸", "⠦"] as const;

function CipherGlyph({
  char,
  color,
  accentColor,
}: {
  char: string;
  color: string;
  accentColor: string;
}) {
  const [frame, setFrame] = React.useState(0);
  React.useEffect(() => {
    const t1 = setTimeout(() => setFrame(1), 50);
    const t2 = setTimeout(() => setFrame(2), 100);
    const t3 = setTimeout(() => setFrame(3), 150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  if (frame < 3) {
    return (
      <span
        className="inline-block font-mono"
        style={{ color: accentColor, opacity: 0.72 }}
      >
        {CIPHER_FRAMES[frame]}
      </span>
    );
  }
  return (
    <motion.span
      className="inline-block"
      initial={{ opacity: 0.55 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.12 }}
      style={{ color }}
    >
      {char}
    </motion.span>
  );
}

/** Convert #rgb, #rrggbb, #rrggbbaa, or rgb()/rgba() string to rgba() with custom alpha. */
function hexToRgba(color: string, alpha: number): string {
  const safeAlpha = Math.max(0, Math.min(1, alpha));
  const c = color.trim();
  if (c.startsWith("#")) {
    let hex = c.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((ch) => ch + ch)
        .join("");
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r},${g},${b},${safeAlpha.toFixed(3)})`;
      }
    }
  }
  const rgbMatch = c.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgbMatch) {
    return `rgba(${Math.round(Number(rgbMatch[1]))},${Math.round(Number(rgbMatch[2]))},${Math.round(Number(rgbMatch[3]))},${safeAlpha.toFixed(3)})`;
  }
  return `rgba(249,115,22,${safeAlpha.toFixed(3)})`;
}

/** Reusable offscreen canvas for glyph stroke sampling (client-side only). */
let sharedSampleCanvas: HTMLCanvasElement | null = null;

function sampleGlyphPoints(
  char: string,
  font: string,
  width: number,
  height: number,
  targetCount = 34
): { dx: number; dy: number }[] {
  const safeW = Math.max(8, Math.ceil(width));
  const safeH = Math.max(12, Math.ceil(height));

  if (typeof document === "undefined" || !char.trim()) {
    return [];
  }

  try {
    if (!sharedSampleCanvas) {
      sharedSampleCanvas = document.createElement("canvas");
    }
    const pad = 4;
    const cw = safeW + pad * 2;
    const ch = safeH + pad * 2;
    sharedSampleCanvas.width = cw;
    sharedSampleCanvas.height = ch;

    const ctx = sharedSampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return fallbackGrid(safeW, safeH, targetCount);

    ctx.clearRect(0, 0, cw, ch);
    ctx.font = font;
    ctx.fillStyle = "#000";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(char, cw / 2, ch / 2 + 1);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    const opaque: { dx: number; dy: number }[] = [];
    for (let y = 0; y < ch; y += 2) {
      for (let x = 0; x < cw; x += 2) {
        const a = img[(y * cw + x) * 4 + 3];
        if (a > 90) {
          opaque.push({ dx: x - pad, dy: y - pad });
        }
      }
    }

    if (opaque.length < 6) {
      return fallbackGrid(safeW, safeH, Math.min(20, targetCount));
    }

    const step = opaque.length / targetCount;
    const out: { dx: number; dy: number }[] = [];
    for (let i = 0; i < targetCount; i++) {
      const idx = Math.min(opaque.length - 1, Math.floor(i * step));
      out.push(opaque[idx]);
    }
    return out;
  } catch {
    return fallbackGrid(safeW, safeH, targetCount);
  }
}

function fallbackGrid(w: number, h: number, count: number): { dx: number; dy: number }[] {
  const pts: { dx: number; dy: number }[] = [];
  const cols = Math.max(2, Math.round(Math.sqrt(count * (w / Math.max(1, h)))));
  const rows = Math.max(2, Math.ceil(count / cols));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pts.length >= count) break;
      pts.push({
        dx: ((c + 0.5) / cols) * w,
        dy: ((r + 0.5) / rows) * h,
      });
    }
  }
  return pts;
}

/** Extract contour edge pixels from a glyph for pen-plotter lineart tracing. */
function sampleGlyphEdges(
  char: string,
  font: string,
  width: number,
  height: number,
  maxPts = 52
): { dx: number; dy: number }[] {
  const safeW = Math.max(8, Math.ceil(width));
  const safeH = Math.max(12, Math.ceil(height));
  if (typeof document === "undefined" || !char.trim()) return [];

  try {
    if (!sharedSampleCanvas) {
      sharedSampleCanvas = document.createElement("canvas");
    }
    const pad = 4;
    const cw = safeW + pad * 2;
    const ch = safeH + pad * 2;
    sharedSampleCanvas.width = cw;
    sharedSampleCanvas.height = ch;

    const ctx = sharedSampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];

    ctx.clearRect(0, 0, cw, ch);
    ctx.font = font;
    ctx.fillStyle = "#000";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(char, cw / 2, ch / 2 + 1);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    const alphaAt = (x: number, y: number) =>
      x < 0 || y < 0 || x >= cw || y >= ch ? 0 : img[(y * cw + x) * 4 + 3];

    const edges: { dx: number; dy: number }[] = [];
    for (let y = 0; y < ch; y += 2) {
      for (let x = 0; x < cw; x += 2) {
        if (alphaAt(x, y) > 90) {
          const isEdge =
            alphaAt(x - 2, y) <= 90 ||
            alphaAt(x + 2, y) <= 90 ||
            alphaAt(x, y - 2) <= 90 ||
            alphaAt(x, y + 2) <= 90;
          if (isEdge) {
            edges.push({ dx: x - pad, dy: y - pad });
          }
        }
      }
    }

    if (edges.length < 4) return [];

    // Order contour points via greedy nearest-neighbor for smooth pen-plotter drawing
    const ordered: { dx: number; dy: number }[] = [edges[0]];
    const used = new Uint8Array(edges.length);
    used[0] = 1;
    let cur = edges[0];
    while (ordered.length < edges.length) {
      let bestIdx = -1;
      let bestD = Infinity;
      for (let i = 0; i < edges.length; i++) {
        if (used[i]) continue;
        const dx = edges[i].dx - cur.dx;
        const dy = edges[i].dy - cur.dy;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      used[bestIdx] = 1;
      cur = edges[bestIdx];
      ordered.push(cur);
    }

    if (ordered.length <= maxPts) return ordered;
    const step = ordered.length / maxPts;
    const sampled: { dx: number; dy: number }[] = [];
    for (let i = 0; i < maxPts; i++) {
      sampled.push(ordered[Math.min(ordered.length - 1, Math.floor(i * step))]);
    }
    return sampled;
  } catch {
    return [];
  }
}

export function ElasticTypingCursor({
  variant = "elastic-pill",
  placeholder = "Type fast — try 'elephant'...",
  theme = "light",
  backgroundColor,
  textColor: textColorProp,
  placeholderColor,
  borderColor,
  cursorColor,
  highlightColor,
  highlightTextColor,
  particleColor,
  laserColor,
  sparkColor,
  effectColor,
  fontSize = 28,
  borderRadius = 16,
  pillRadius = 8,
  cursorWidth = 18,
  cursorThickness = 4,
  pauseDelay = 420,
  elasticity = 1.0,
  particleCount = 34,
  particleSize = 1.0,
  punchIntensity = 1.0,
  waveAmplitude = 4.6,
  dropHeight = 20,
  strokeWidth = 1.1,
  autoDemo = true,
  value: controlledValue,
  onChange,
  className = "",
}: ElasticTypingCursorProps) {
  const [internalValue, setInternalValue] = React.useState("");
  const isControlled = controlledValue !== undefined;
  const text = isControlled ? controlledValue : internalValue;

  const [isFocused, setIsFocused] = React.useState(false);
  const [isTyping, setIsTyping] = React.useState(false);
  const [burstStartIdx, setBurstStartIdx] = React.useState(0);
  const [caretIdx, setCaretIdx] = React.useState(0);
  const [keyPulse, setKeyPulse] = React.useState(0);
  const [recentChars, setRecentChars] = React.useState<RecentChar[]>([]);
  const [staticRects, setStaticRects] = React.useState<
    { left: number; top: number; width: number; height: number }[]
  >([]);
  const [stageSize, setStageSize] = React.useState<{ w: number; h: number }>({
    w: 600,
    h: 112,
  });

  const stageRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const pauseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const punchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const dipTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const squashKickTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoTimersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const pruneTimersRef = React.useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const lastKeyTimeRef = React.useRef<number>(0);
  const charSeqRef = React.useRef<number>(0);
  const userInteractedRef = React.useRef<boolean>(false);
  const textRef = React.useRef<string>(text);
  const prevTextRef = React.useRef<string>(text);
  const charRectsRef = React.useRef<Map<number, CharRect>>(new Map());
  const variantRef = React.useRef<ElasticCursorVariant>(variant);

  const isLight = theme === "light";
  const isPaper = variant === "paper-engrave";
  const resolvedBg =
    backgroundColor ||
    (isPaper ? (isLight ? "#faf9f5" : "#111113") : isLight ? "#ffffff" : "#09090b");
  const resolvedText =
    textColorProp || (isLight ? (isPaper ? "#1c1917" : "#09090b") : "#fafafa");
  const resolvedPlaceholder = placeholderColor || hexToRgba(resolvedText, 0.38);
  const resolvedBorder =
    borderColor ||
    (isPaper
      ? isLight
        ? "rgba(28,25,23,0.14)"
        : "rgba(255,255,255,0.13)"
      : isLight
        ? "rgba(0,0,0,0.12)"
        : "rgba(255,255,255,0.14)");
  const resolvedCursor = cursorColor || resolvedText;
  const resolvedHighlightBg = highlightColor || (isLight ? "#000000" : "#ffffff");
  const resolvedHighlightText = highlightTextColor || (isLight ? "#ffffff" : "#09090b");
  const resolvedParticle = particleColor || resolvedCursor;
  const resolvedLaser = laserColor || "#f97316";
  const resolvedSpark = sparkColor || "#fde047";
  const resolvedEffect =
    effectColor || (isPaper ? (isLight ? "#786c5c" : "#a1a1aa") : resolvedCursor);
  const focusBorder = resolvedCursor;

  const paperTextShadow = isPaper
    ? isLight
      ? "0 1px 0 rgba(255,255,255,0.92), 0 -0.75px 0.5px rgba(0,0,0,0.34)"
      : "0 1px 0 rgba(255,255,255,0.12), 0 -1px 1px rgba(0,0,0,0.85)"
    : undefined;

  // Refs read inside the RAF canvas loop & FX spawners
  const isLightRef = React.useRef<boolean>(isLight);
  const cursorThicknessRef = React.useRef<number>(cursorThickness);
  const cursorWidthRef = React.useRef<number>(cursorWidth);
  const particleColorRef = React.useRef<string>(resolvedParticle);
  const laserColorRef = React.useRef<string>(resolvedLaser);
  const sparkColorRef = React.useRef<string>(resolvedSpark);
  const effectColorRef = React.useRef<string>(resolvedEffect);
  const particleCountRef = React.useRef<number>(particleCount);
  const particleSizeRef = React.useRef<number>(particleSize);
  const punchIntensityRef = React.useRef<number>(punchIntensity);
  const strokeWidthRef = React.useRef<number>(strokeWidth);

  // Canvas FX queues + on-demand RAF handle
  const particlesRef = React.useRef<Particle[]>([]);
  const ringsRef = React.useRef<RingFx[]>([]);
  const beamsRef = React.useRef<BeamFx[]>([]);
  const lineartsRef = React.useRef<LineartFx[]>([]);
  const seamsRef = React.useRef<SeamFx[]>([]);
  const guideRef = React.useRef<{ active: boolean; y: number; h: number }>({
    active: false,
    y: 0,
    h: 36,
  });
  const wasTypingRef = React.useRef<boolean>(false);
  const lastCaretRef = React.useRef<{ x: number; y: number; h: number }>({
    x: 0,
    y: 0,
    h: 36,
  });
  const waveRef = React.useRef<WaveState>({
    active: false,
    startX: 0,
    endX: 0,
    baselineY: 36,
    amp: 0,
    targetAmp: 0,
    phase: 0,
    caretX: 0,
    caretY: 0,
    lineHeight: 36,
  });
  const rafIdRef = React.useRef<number | null>(null);
  const lastFrameTimeRef = React.useRef<number>(0);
  const stageSizeRef = React.useRef<{ w: number; h: number }>({ w: 600, h: 112 });
  const pendingSpawnRef = React.useRef<
    Array<{ type: "insert" | "delete"; idx: number; char: string; speed: number }>
  >([]);

  // Keep refs updated
  React.useEffect(() => {
    textRef.current = text;
  }, [text]);
  React.useEffect(() => {
    variantRef.current = variant;
  }, [variant]);
  React.useEffect(() => {
    isLightRef.current = isLight;
    particleColorRef.current = resolvedParticle;
    laserColorRef.current = resolvedLaser;
    sparkColorRef.current = resolvedSpark;
    effectColorRef.current = resolvedEffect;
  }, [isLight, resolvedParticle, resolvedLaser, resolvedSpark, resolvedEffect]);
  React.useEffect(() => {
    cursorThicknessRef.current = cursorThickness;
    cursorWidthRef.current = cursorWidth;
    particleCountRef.current = particleCount;
    particleSizeRef.current = particleSize;
    punchIntensityRef.current = punchIntensity;
    strokeWidthRef.current = strokeWidth;
  }, [cursorThickness, cursorWidth, particleCount, particleSize, punchIntensity, strokeWidth]);

  const springConfig = React.useMemo(
    () => ({
      stiffness: Math.round(420 * elasticity),
      damping: Math.max(18, Math.round(30 / Math.sqrt(elasticity))),
      mass: 0.65,
    }),
    [elasticity]
  );

  // Stage dimension motion values for elastic-pill clip-path
  const stageW = useMotionValue(600);
  const stageH = useMotionValue(112);

  // Primary cursor / highlight springs
  const pillLeft = useSpring(0, springConfig);
  const pillTop = useSpring(30, springConfig);
  const pillWidth = useSpring(cursorWidth, springConfig);
  const pillHeight = useSpring(cursorThickness, springConfig);
  const pillRadiusMv = useSpring(cursorThickness / 2, springConfig);

  const pillClipPath = useTransform(
    [pillLeft, pillTop, pillWidth, pillHeight, pillRadiusMv, stageW, stageH],
    (vals) => {
      const [l, t, w, h, r, sw, sh] = vals as number[];
      const left = Math.max(0, l);
      const top = Math.max(0, t);
      const right = Math.max(0, sw - (l + w));
      const bottom = Math.max(0, sh - (t + h));
      return `inset(${top}px ${right}px ${bottom}px ${left}px round ${Math.max(0, r)}px)`;
    }
  );

  // Secondary physical kick springs
  const punchY = useSpring(0, { stiffness: 900, damping: 28 });
  const cursorDipY = useSpring(0, { stiffness: 620, damping: 22 });

  // Measure single character rect using measureRef (normalized for CSS transform scale)
  const measureCharRect = React.useCallback((idx: number, currentText: string): CharRect | null => {
    const container = measureRef.current;
    const textNode = container?.firstChild;
    if (!container || !textNode || textNode.nodeType !== Node.TEXT_NODE) return null;
    if (idx < 0 || idx >= currentText.length) return null;

    const containerRect = container.getBoundingClientRect();
    const scaleX =
      container.offsetWidth > 0 && containerRect.width > 0
        ? containerRect.width / container.offsetWidth
        : 1;
    const scaleY =
      container.offsetHeight > 0 && containerRect.height > 0
        ? containerRect.height / container.offsetHeight
        : 1;

    const range = document.createRange();
    range.setStart(textNode, idx);
    range.setEnd(textNode, idx + 1);
    const rects = range.getClientRects();
    const r = rects[rects.length - 1] ?? range.getBoundingClientRect();
    if (!r || (r.width === 0 && r.height === 0)) return null;

    return {
      x: (r.left - containerRect.left) / scaleX,
      y: (r.top - containerRect.top) / scaleY,
      w: Math.max(4, r.width / scaleX),
      h: Math.max(16, r.height / scaleY),
    };
  }, []);

  // Measure multiline burst rects + caret position (normalized for CSS transform scale)
  const measureMultiline = React.useCallback(
    (currentText: string, startIdx: number, endIdx: number) => {
      const container = measureRef.current;
      if (!container) {
        return {
          lines: [] as { left: number; top: number; width: number; height: number }[],
          caretX: 0,
          caretY: 0,
          lineHeight: 38,
        };
      }

      const containerRect = container.getBoundingClientRect();
      const scaleX =
        container.offsetWidth > 0 && containerRect.width > 0
          ? containerRect.width / container.offsetWidth
          : 1;
      const scaleY =
        container.offsetHeight > 0 && containerRect.height > 0
          ? containerRect.height / container.offsetHeight
          : 1;
      const textNode = container.firstChild;
      const computedLineHeight =
        parseFloat(getComputedStyle(container).lineHeight) || Math.round(fontSize * 1.4);

      if (!textNode || textNode.nodeType !== Node.TEXT_NODE || currentText.length === 0) {
        return {
          lines: [],
          caretX: 0,
          caretY: 0,
          lineHeight: computedLineHeight,
        };
      }

      const safeStart = Math.max(0, Math.min(startIdx, currentText.length));
      const safeEnd = Math.max(safeStart, Math.min(endIdx, currentText.length));

      let caretX = 0;
      let caretY = 0;
      let lineHeight = computedLineHeight;

      if (safeEnd === 0) {
        const startRect = measureCharRect(0, currentText);
        if (startRect) {
          caretX = startRect.x;
          caretY = startRect.y;
          lineHeight = startRect.h;
        }
      } else {
        const prevChar = currentText[safeEnd - 1];
        if (prevChar === "\n") {
          const prevRect = measureCharRect(safeEnd - 1, currentText);
          const nextRect =
            safeEnd < currentText.length ? measureCharRect(safeEnd, currentText) : null;
          caretX = nextRect ? nextRect.x : 0;
          caretY = nextRect
            ? nextRect.y
            : (prevRect ? prevRect.y : 0) + computedLineHeight;
          lineHeight = nextRect ? nextRect.h : computedLineHeight;
        } else {
          const caretRange = document.createRange();
          caretRange.setStart(textNode, safeEnd);
          caretRange.setEnd(textNode, safeEnd);
          const caretRects = caretRange.getClientRects();
          const lastCaretRect = caretRects[caretRects.length - 1];
          if (lastCaretRect) {
            caretX = (lastCaretRect.right - containerRect.left) / scaleX;
            caretY = (lastCaretRect.top - containerRect.top) / scaleY;
            lineHeight = lastCaretRect.height / scaleY || computedLineHeight;
          } else {
            const fallback = measureCharRect(safeEnd - 1, currentText);
            if (fallback) {
              caretX = fallback.x + fallback.w;
              caretY = fallback.y;
              lineHeight = fallback.h;
            }
          }
        }
      }

      if (safeEnd <= safeStart) {
        return { lines: [], caretX, caretY, lineHeight };
      }

      const burstRange = document.createRange();
      burstRange.setStart(textNode, safeStart);
      burstRange.setEnd(textNode, safeEnd);
      const rawRects = Array.from(burstRange.getClientRects());

      const lines = rawRects
        .filter((r) => r.width > 0.5)
        .map((r) => ({
          left: (r.left - containerRect.left) / scaleX,
          top: (r.top - containerRect.top) / scaleY,
          width: r.width / scaleX,
          height: r.height / scaleY,
        }));

      return { lines, caretX, caretY, lineHeight };
    },
    [measureCharRect, fontSize]
  );

  // Stop canvas RAF cleanly
  const stopRaf = React.useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  // On-demand canvas animation loop
  const runCanvasFrame = React.useCallback(function tick(now: number) {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafIdRef.current = null;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafIdRef.current = null;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameTimeRef.current) / 1000));
    lastFrameTimeRef.current = now;

    const { w, h } = stageSizeRef.current;
    ctx.clearRect(0, 0, w, h);

    // 1. Beams (laser-etch)
    const nextBeams: BeamFx[] = [];
    const lColor = laserColorRef.current;
    const sColor = sparkColorRef.current;
    for (const b of beamsRef.current) {
      b.life += dt;
      if (b.life < b.maxLife) {
        const t = 1 - b.life / b.maxLife;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(b.x, 0);
        ctx.lineTo(b.x, b.y);
        const grad = ctx.createLinearGradient(b.x, 0, b.x, b.y);
        grad.addColorStop(0, hexToRgba(lColor, 0.05 * t));
        grad.addColorStop(0.75, hexToRgba(lColor, 0.58 * t));
        grad.addColorStop(1, hexToRgba(sColor, 0.95 * t));
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.75, 2.2 * t);
        ctx.stroke();

        // Impact ember glow
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5 * t + 1, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(sColor, 0.78 * t);
        ctx.fill();
        ctx.restore();
        nextBeams.push(b);
      }
    }
    beamsRef.current = nextBeams;

    // 2. Rings (paper-engrave deboss, ink-bleed absorption & echo-ripple hairlines)
    const nextRings: RingFx[] = [];
    const light = isLightRef.current;
    const fxColor = effectColorRef.current;
    const pStrength = punchIntensityRef.current;
    for (const rg of ringsRef.current) {
      rg.life += dt;
      if (rg.delay && rg.life < rg.delay) {
        nextRings.push(rg);
        continue;
      }
      const activeLife = rg.life - (rg.delay ?? 0);
      if (activeLife < rg.maxLife) {
        const p = activeLife / rg.maxLife;
        const ease = 1 - Math.pow(1 - p, 3);
        const rad = rg.r + (rg.maxR - rg.r) * ease;
        const alpha = (1 - p) * (1 - p);

        ctx.save();
        if (rg.kind === "deboss") {
          const debossAlpha = Math.min(0.65, (light ? 0.28 : 0.55) * alpha * Math.max(0.2, pStrength));
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(fxColor, debossAlpha);
          ctx.lineWidth = 2.4 * (1 - p) + 0.6;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(rg.x, rg.y + 1, Math.max(1, rad - 1.5), 0, Math.PI * 2);
          ctx.strokeStyle = light
            ? `rgba(255,255,255,${(0.55 * alpha).toFixed(3)})`
            : `rgba(255,255,255,${(0.14 * alpha).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (rg.kind === "echo") {
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(fxColor, 0.42 * alpha);
          ctx.lineWidth = 0.9;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(fxColor, 0.18 * alpha);
          ctx.fill();
        }
        ctx.restore();
        nextRings.push(rg);
      }
    }
    ringsRef.current = nextRings;

    // 2b. Lineart sketch drafting guides, boxes & pen-plotter contour strokes
    const guide = guideRef.current;
    if (variantRef.current === "lineart-sketch" && guide.active) {
      ctx.save();
      ctx.strokeStyle = hexToRgba(fxColor, 0.16);
      ctx.lineWidth = 0.75;
      ctx.setLineDash([3, 4]);
      const capY = guide.y + 4;
      const baseY = guide.y + guide.h - 4;
      ctx.beginPath();
      ctx.moveTo(0, capY);
      ctx.lineTo(w, capY);
      ctx.moveTo(0, baseY);
      ctx.lineTo(w, baseY);
      ctx.stroke();
      ctx.restore();
    }

    const nextLinearts: LineartFx[] = [];
    const lw = Math.max(0.5, Math.min(2.5, strokeWidthRef.current));
    for (const la of lineartsRef.current) {
      la.life += dt;
      if (la.life < la.maxLife) {
        const drawP = Math.min(1, la.life / 0.22);
        const fade = la.life < 0.22 ? 1 : Math.max(0, 1 - (la.life - 0.22) / (la.maxLife - 0.22));
        ctx.save();

        // Drafting bounding box + 5px overshooting corner crosshairs
        const bx = la.x - 1;
        const by = la.y + 1;
        const bw = la.w + 2;
        const bh = la.h - 2;
        ctx.strokeStyle = hexToRgba(fxColor, 0.28 * fade);
        ctx.lineWidth = 0.75;
        ctx.strokeRect(bx, by, bw, bh);

        const ch = 4.5;
        ctx.strokeStyle = hexToRgba(fxColor, 0.52 * fade);
        ctx.beginPath();
        // top-left
        ctx.moveTo(bx - ch, by);
        ctx.lineTo(bx + ch, by);
        ctx.moveTo(bx, by - ch);
        ctx.lineTo(bx, by + ch);
        // top-right
        ctx.moveTo(bx + bw - ch, by);
        ctx.lineTo(bx + bw + ch, by);
        ctx.moveTo(bx + bw, by - ch);
        ctx.lineTo(bx + bw, by + ch);
        // bottom-left
        ctx.moveTo(bx - ch, by + bh);
        ctx.lineTo(bx + ch, by + bh);
        ctx.moveTo(bx, by + bh - ch);
        ctx.lineTo(bx, by + bh + ch);
        // bottom-right
        ctx.moveTo(bx + bw - ch, by + bh);
        ctx.lineTo(bx + bw + ch, by + bh);
        ctx.moveTo(bx + bw, by + bh - ch);
        ctx.lineTo(bx + bw, by + bh + ch);
        ctx.stroke();

        // Progressive pen-plotter contour stroke
        if (la.edges.length > 1) {
          const limit = Math.max(2, Math.floor(la.edges.length * drawP));
          ctx.strokeStyle = hexToRgba(fxColor, 0.85 * fade);
          ctx.lineWidth = Math.max(0.7, lw * 0.9);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          let prev = la.edges[0];
          ctx.moveTo(la.x + prev.dx, la.y + prev.dy);
          for (let i = 1; i < limit; i++) {
            const pt = la.edges[i];
            const dist = Math.hypot(pt.dx - prev.dx, pt.dy - prev.dy);
            if (dist <= 6.5) {
              ctx.lineTo(la.x + pt.dx, la.y + pt.dy);
            } else {
              ctx.moveTo(la.x + pt.dx, la.y + pt.dy);
            }
            prev = pt;
          }
          ctx.stroke();

          // Pen-tip dot while drawing
          if (drawP < 1) {
            ctx.fillStyle = fxColor;
            ctx.beginPath();
            ctx.arc(la.x + prev.dx, la.y + prev.dy, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        nextLinearts.push(la);
      }
    }
    lineartsRef.current = nextLinearts;

    // 2c. Seam / guillotine cut flash lines (split-flap hinge & tape-label snip)
    const nextSeams: SeamFx[] = [];
    for (const sm of seamsRef.current) {
      sm.life += dt;
      if (sm.life < sm.maxLife) {
        const t = 1 - sm.life / sm.maxLife;
        ctx.save();
        ctx.strokeStyle = hexToRgba(fxColor, 0.72 * t);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sm.x0, sm.y0);
        ctx.lineTo(sm.x1, sm.y1);
        ctx.stroke();
        ctx.restore();
        nextSeams.push(sm);
      }
    }
    seamsRef.current = nextSeams;

    // 3. Particles (particle-forge homing/shatter, paper-engrave specks, laser-etch sparks)
    const nextParticles: Particle[] = [];
    for (const pt of particlesRef.current) {
      pt.life += dt;
      if (pt.life < pt.maxLife) {
        if (pt.kind === "home") {
          const dx = pt.tx - pt.x;
          const dy = pt.ty - pt.y;
          const k = 220;
          const damp = Math.pow(0.06, dt);
          pt.vx = (pt.vx + dx * k * dt) * damp;
          pt.vy = (pt.vy + dy * k * dt) * damp;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          const p = pt.life / pt.maxLife;
          const fade = p < 0.7 ? 1 : (1 - p) / 0.3;
          ctx.globalAlpha = Math.max(0, pt.alpha * fade);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          pt.vy += pt.gravity * dt;
          pt.vx *= Math.pow(0.28, dt);
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          const p = pt.life / pt.maxLife;
          ctx.globalAlpha = Math.max(0, pt.alpha * (1 - p));
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size * (1 - p * 0.45)), 0, Math.PI * 2);
          ctx.fill();
        }
        nextParticles.push(pt);
      }
    }
    ctx.globalAlpha = 1;
    particlesRef.current = nextParticles;

    // 4. Sinusoidal wave underline (kinetic-wave)
    let waveStillAnimating = false;
    const wave = waveRef.current;
    if (variantRef.current === "kinetic-wave") {
      const lerp = 1 - Math.exp(-12 * dt);
      wave.amp += (wave.targetAmp - wave.amp) * lerp;
      wave.phase += dt * (wave.active ? 14 : 6);

      const cw = cursorWidthRef.current;
      const x0 = wave.active ? wave.startX : wave.caretX + 2;
      const x1 = wave.active ? wave.endX : wave.caretX + 2 + cw;
      const span = Math.max(12, x1 - x0);
      const thickness = cursorThicknessRef.current;

      ctx.save();
      ctx.beginPath();
      const step = 2.5;
      for (let x = x0; x <= x0 + span; x += step) {
        const u = (x - x0) / span;
        const env = wave.amp > 0.08 ? Math.sin(Math.min(1, u) * Math.PI) : 0;
        const y =
          wave.baselineY +
          Math.sin(x * 0.24 - wave.phase) * wave.amp * (0.35 + 0.65 * env);
        if (x === x0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = effectColorRef.current;
      ctx.lineWidth = Math.max(2, thickness * 0.72);
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      if (wave.amp > 0.08 || wave.targetAmp > 0.08 || wave.active) {
        waveStillAnimating = true;
      }
    }

    const keepRunning =
      beamsRef.current.length > 0 ||
      ringsRef.current.length > 0 ||
      particlesRef.current.length > 0 ||
      lineartsRef.current.length > 0 ||
      seamsRef.current.length > 0 ||
      (variantRef.current === "lineart-sketch" && guideRef.current.active) ||
      waveStillAnimating;

    if (keepRunning) {
      rafIdRef.current = requestAnimationFrame(tick);
    } else {
      rafIdRef.current = null;
    }
  }, []);

  const ensureRaf = React.useCallback(() => {
    if (rafIdRef.current === null && typeof window !== "undefined") {
      lastFrameTimeRef.current = performance.now();
      rafIdRef.current = requestAnimationFrame(runCanvasFrame);
    }
  }, [runCanvasFrame]);

  // Spawn canvas effects for a newly typed or deleted character
  const spawnFxForEvent = React.useCallback(
    (
      eventType: "insert" | "delete",
      rect: CharRect,
      char: string,
      speed: number
    ) => {
      const activeVariant = variantRef.current;
      const pColor = particleColorRef.current;
      const lColor = laserColorRef.current;
      const sColor = sparkColorRef.current;
      const fxColor = effectColorRef.current;
      const pCount = Math.max(12, Math.min(64, Math.round(particleCountRef.current)));
      const pSize = Math.max(0.6, Math.min(2.2, particleSizeRef.current));
      const pStrength = Math.max(0, Math.min(2.0, punchIntensityRef.current));
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;

      if (activeVariant === "particle-forge") {
        if (eventType === "insert" && char.trim()) {
          const computedFont = measureRef.current
            ? getComputedStyle(measureRef.current).font
            : `500 ${fontSize}px sans-serif`;
          const pts = sampleGlyphPoints(char, computedFont, rect.w, rect.h, pCount);
          const originX = rect.x - 10;
          const originY = rect.y + rect.h - 4;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            const angle = Math.random() * Math.PI * 2;
            const spread = 12 + Math.random() * 20;
            const fromCursor = i % 3 === 0;
            const sx = fromCursor
              ? originX + Math.random() * 14
              : rect.x + p.dx + Math.cos(angle) * spread;
            const sy = fromCursor
              ? originY + (Math.random() - 0.5) * 10
              : rect.y + p.dy + Math.sin(angle) * spread;
            particlesRef.current.push({
              kind: "home",
              x: sx,
              y: sy,
              vx: (Math.random() - 0.5) * 40,
              vy: (Math.random() - 0.5) * 40,
              tx: rect.x + p.dx,
              ty: rect.y + p.dy,
              size: (1.05 + Math.random() * 0.9) * pSize,
              alpha: 0.95,
              life: 0,
              maxLife: 0.24 + Math.random() * 0.08,
              color: pColor,
              gravity: 0,
            });
          }
          ensureRaf();
        } else if (eventType === "delete" && char.trim()) {
          const burstCount = Math.max(10, Math.round(pCount * 0.7));
          for (let i = 0; i < burstCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 45 + Math.random() * 120;
            particlesRef.current.push({
              kind: "burst",
              x: cx + (Math.random() - 0.5) * rect.w * 0.65,
              y: cy + (Math.random() - 0.5) * rect.h * 0.55,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 35,
              tx: 0,
              ty: 0,
              size: (1.1 + Math.random() * 1.1) * pSize,
              alpha: 0.9,
              life: 0,
              maxLife: 0.34 + Math.random() * 0.16,
              color: pColor,
              gravity: 320,
            });
          }
          ensureRaf();
        }
      } else if (
        activeVariant === "paper-engrave" &&
        eventType === "insert" &&
        char.trim() &&
        pStrength > 0.01
      ) {
        ringsRef.current.push({
          kind: "deboss",
          x: cx,
          y: cy,
          r: 4,
          maxR: 12 + 12 * pStrength,
          life: 0,
          maxLife: 0.26,
        });
        const speckCount = Math.round(6 * Math.max(0.5, pStrength));
        for (let i = 0; i < speckCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = (25 + Math.random() * 55) * (0.6 + 0.4 * pStrength);
          particlesRef.current.push({
            kind: "burst",
            x: cx + (Math.random() - 0.5) * rect.w * 0.5,
            y: rect.y + rect.h * 0.72,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd - 15,
            tx: 0,
            ty: 0,
            size: 0.9 + Math.random() * 0.8,
            alpha: Math.min(0.85, 0.45 * pStrength),
            life: 0,
            maxLife: 0.26 + Math.random() * 0.12,
            color: fxColor,
            gravity: 120,
          });
        }
        ensureRaf();
      } else if (activeVariant === "ink-bleed" && eventType === "insert" && char.trim()) {
        ringsRef.current.push({
          kind: "ink",
          x: cx,
          y: cy,
          r: 3,
          maxR: 14,
          life: 0,
          maxLife: 0.3,
        });
        ensureRaf();
      } else if (activeVariant === "laser-etch" && eventType === "insert" && char.trim()) {
        beamsRef.current.push({
          x: cx,
          y: cy,
          life: 0,
          maxLife: 0.095,
        });
        for (let i = 0; i < 12; i++) {
          const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
          const spd = 65 + Math.random() * 145 * (0.7 + speed * 0.4);
          particlesRef.current.push({
            kind: "burst",
            x: cx,
            y: cy,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            tx: 0,
            ty: 0,
            size: 1.0 + Math.random() * 1.1,
            alpha: 1,
            life: 0,
            maxLife: 0.22 + Math.random() * 0.14,
            color: i % 2 === 0 ? lColor : sColor,
            gravity: 420,
          });
        }
        ensureRaf();
      } else if (activeVariant === "lineart-sketch" && eventType === "insert" && char.trim()) {
        const computedFont = measureRef.current
          ? getComputedStyle(measureRef.current).font
          : `500 ${fontSize}px sans-serif`;
        const edges = sampleGlyphEdges(char, computedFont, rect.w, rect.h, 54);
        lineartsRef.current.push({
          x: rect.x,
          y: rect.y,
          w: rect.w,
          h: rect.h,
          edges,
          life: 0,
          maxLife: 0.42,
        });
        ensureRaf();
      } else if (activeVariant === "split-flap" && eventType === "insert" && char.trim()) {
        const midY = rect.y + rect.h * 0.52;
        seamsRef.current.push({
          x0: rect.x - 2,
          y0: midY,
          x1: rect.x + rect.w + 2,
          y1: midY,
          life: 0,
          maxLife: 0.18,
        });
        ensureRaf();
      } else if (activeVariant === "echo-ripple" && eventType === "insert" && char.trim()) {
        ringsRef.current.push(
          {
            kind: "echo",
            x: cx,
            y: cy,
            r: 4,
            maxR: 26,
            life: 0,
            maxLife: 0.36,
          },
          {
            kind: "echo",
            x: cx,
            y: cy,
            r: 3,
            maxR: 18,
            life: 0,
            maxLife: 0.32,
            delay: 0.06,
          }
        );
        ensureRaf();
      }
    },
    [ensureRaf, fontSize]
  );

  // Sync canvas pixel buffer + clip-path stage dimensions via ResizeObserver
  React.useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, stage.clientWidth);
      const h = Math.max(1, stage.clientHeight);
      stageSizeRef.current = { w, h };
      stageW.set(w);
      stageH.set(h);
      setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (variantRef.current === "kinetic-wave") {
        ensureRaf();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [ensureRaf, stageW, stageH]);

  // Clear pending FX & timers on variant switch; redraw wave when colors/amplitude change
  React.useEffect(() => {
    particlesRef.current = [];
    ringsRef.current = [];
    beamsRef.current = [];
    lineartsRef.current = [];
    seamsRef.current = [];
    guideRef.current.active = false;
    wasTypingRef.current = false;
    setRecentChars([]);
    for (const t of pruneTimersRef.current.values()) clearTimeout(t);
    pruneTimersRef.current.clear();

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, stageSizeRef.current.w, stageSizeRef.current.h);
    }

    if (variant === "kinetic-wave") {
      ensureRaf();
    }
  }, [variant, ensureRaf]);

  // Redraw idle kinetic-wave immediately when stroke color, thickness, width, or amplitude updates
  React.useEffect(() => {
    if (variant === "kinetic-wave") {
      ensureRaf();
    }
  }, [variant, resolvedEffect, resolvedCursor, cursorWidth, cursorThickness, waveAmplitude, ensureRaf]);

  // Schedule auto-demo on mount and smoothly replay when switching variants (if user hasn't typed custom text)
  React.useEffect(() => {
    for (const t of demoTimersRef.current) clearTimeout(t);
    demoTimersRef.current = [];
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }

    if (!autoDemo || isControlled) return;
    if (
      userInteractedRef.current &&
      textRef.current !== "" &&
      textRef.current !== DEMO_WORD
    ) {
      return;
    }

    let cancelled = false;
    setInternalValue("");
    setCaretIdx(0);
    setBurstStartIdx(0);
    setIsTyping(false);
    prevTextRef.current = "";

    const schedule = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      demoTimersRef.current.push(id);
    };

    const registerRecentChar = (idx: number, char: string, speed: number) => {
      if (!char.trim() || !PER_CHAR_VARIANTS.has(variantRef.current)) return;
      const key = ++charSeqRef.current;
      setRecentChars((prev) => [...prev.slice(-16), { idx, key, speed }]);
      const pt = setTimeout(() => {
        pruneTimersRef.current.delete(key);
        setRecentChars((prev) => prev.filter((c) => c.key !== key));
      }, PRUNE_MS);
      pruneTimersRef.current.set(key, pt);
    };

    schedule(() => {
      setIsTyping(true);
      setBurstStartIdx(0);

      let i = 1;
      const step = () => {
        if (i <= DEMO_WORD.length) {
          const nextVal = DEMO_WORD.slice(0, i);
          const insertedChar = DEMO_WORD[i - 1];
          pendingSpawnRef.current.push({
            type: "insert",
            idx: i - 1,
            char: insertedChar,
            speed: 0.72,
          });
          registerRecentChar(i - 1, insertedChar, 0.72);
          setInternalValue(nextVal);
          setCaretIdx(nextVal.length);
          setKeyPulse((k) => k + 1);

          if (variantRef.current === "paper-engrave") {
            punchY.set(2.2 * punchIntensityRef.current);
            if (punchTimerRef.current) clearTimeout(punchTimerRef.current);
            punchTimerRef.current = setTimeout(() => punchY.set(0), 45);
          } else if (variantRef.current === "gravity-drop") {
            cursorDipY.set(3.5);
            if (dipTimerRef.current) clearTimeout(dipTimerRef.current);
            dipTimerRef.current = setTimeout(() => cursorDipY.set(0), 65);
          }

          i += 1;
          schedule(step, 95);
        } else {
          schedule(() => {
            setIsTyping(false);
            setBurstStartIdx(DEMO_WORD.length);
          }, pauseDelay);
        }
      };
      step();
    }, 320);

    return () => {
      cancelled = true;
      for (const t of demoTimersRef.current) clearTimeout(t);
      demoTimersRef.current = [];
    };
  }, [variant, autoDemo, isControlled, pauseDelay, punchY, cursorDipY]);

  // Measure rects, cache char rects, flush pending canvas FX, and update cursor springs
  React.useLayoutEffect(() => {
    // 1. Flush any queued delete FX using PREVIOUS cached rects before refreshing
    const pending = pendingSpawnRef.current;
    pendingSpawnRef.current = [];

    for (const ev of pending) {
      if (ev.type === "delete") {
        const prevRect = charRectsRef.current.get(ev.idx);
        if (prevRect) {
          spawnFxForEvent("delete", prevRect, ev.char, ev.speed);
        }
      }
    }

    // 2. Refresh char rect cache (for accurate backspace shatter)
    if (text.length === 0) {
      charRectsRef.current.clear();
    } else {
      const nextMap = new Map<number, CharRect>();
      for (let i = 0; i < text.length; i++) {
        const r = measureCharRect(i, text);
        if (r) nextMap.set(i, r);
      }
      charRectsRef.current = nextMap;
    }

    // 3. Flush insert FX using fresh rects
    for (const ev of pending) {
      if (ev.type === "insert") {
        const r = charRectsRef.current.get(ev.idx);
        if (r) {
          spawnFxForEvent("insert", r, ev.char, ev.speed);
        }
      }
    }

    // 4. Compute burst & caret positions
    const { lines, caretX, caretY, lineHeight } = measureMultiline(
      text,
      burstStartIdx,
      caretIdx
    );

    const padX = 5;
    const idleWidth = cursorWidth;

    // Update kinetic-wave state
    const wave = waveRef.current;
    wave.caretX = caretX;
    wave.caretY = caretY;
    wave.lineHeight = lineHeight;

    if (variant === "kinetic-wave") {
      if (isTyping && lines.length > 0) {
        const activeLine = lines[lines.length - 1];
        wave.active = true;
        wave.startX = Math.max(0, activeLine.left - 2);
        wave.endX = activeLine.left + activeLine.width + 2;
        wave.baselineY = activeLine.top + activeLine.height - cursorThickness * 0.5;
        wave.targetAmp = waveAmplitude;
        ensureRaf();
      } else {
        wave.active = false;
        wave.baselineY = caretY + lineHeight - cursorThickness * 0.5;
        wave.targetAmp = 0;
        ensureRaf();
      }
    } else {
      wave.active = false;
      wave.targetAmp = 0;
    }

    // Track guillotine cut-flash for tape-label on typing -> idle transition
    if (variant === "tape-label" && wasTypingRef.current && !isTyping) {
      const lc = lastCaretRef.current;
      seamsRef.current.push({
        x0: lc.x + 5,
        y0: Math.max(0, lc.y - 4),
        x1: lc.x + 5,
        y1: lc.y + lc.h + 4,
        life: 0,
        maxLife: 0.16,
      });
      ensureRaf();
    }
    wasTypingRef.current = isTyping;
    lastCaretRef.current = { x: caretX, y: caretY, h: lineHeight };

    // Update lineart-sketch ruler guide state
    if (variant === "lineart-sketch" && isTyping) {
      guideRef.current = { active: true, y: caretY, h: lineHeight };
      ensureRaf();
    } else {
      guideRef.current.active = false;
    }

    if (isTyping && lines.length > 0) {
      const activeLine = lines[lines.length - 1];
      if (variant === "elastic-pill" || variant === "tape-label") {
        setStaticRects(lines.slice(0, -1));
        pillLeft.set(Math.max(0, activeLine.left - padX));
        pillTop.set(activeLine.top - 2);
        pillWidth.set(activeLine.width + padX * 2);
        pillHeight.set(activeLine.height + 4);
        pillRadiusMv.set(variant === "tape-label" ? 2 : pillRadius);
      } else if (variant === "bracket-caliper") {
        setStaticRects([]);
        pillLeft.set(Math.max(0, activeLine.left - 7));
        pillTop.set(activeLine.top - 2);
        pillWidth.set(activeLine.width + 14);
        pillHeight.set(activeLine.height + 4);
        pillRadiusMv.set(2);
      } else if (variant === "kinetic-squash") {
        setStaticRects([]);
        pillLeft.set(caretX + 2);
        pillTop.set(caretY + lineHeight - cursorThickness);
        pillWidth.set(idleWidth + 16);
        pillHeight.set(Math.max(2, cursorThickness - 1));
        pillRadiusMv.set(cursorThickness / 2);
        if (squashKickTimerRef.current) clearTimeout(squashKickTimerRef.current);
        squashKickTimerRef.current = setTimeout(() => {
          pillWidth.set(cursorWidthRef.current);
          pillHeight.set(cursorThicknessRef.current);
        }, 90);
      } else {
        setStaticRects([]);
        pillLeft.set(caretX + 2);
        pillTop.set(caretY + lineHeight - cursorThickness);
        pillWidth.set(variant === "paper-engrave" ? Math.max(idleWidth, 20) : idleWidth);
        pillHeight.set(
          variant === "laser-etch" ? Math.max(2, cursorThickness - 1) : cursorThickness
        );
        pillRadiusMv.set(variant === "paper-engrave" ? 1.5 : cursorThickness / 2);
      }
    } else {
      setStaticRects([]);
      pillLeft.set(caretX + 2);
      pillTop.set(caretY + lineHeight - cursorThickness);
      pillWidth.set(variant === "paper-engrave" ? Math.max(idleWidth, 20) : idleWidth);
      pillHeight.set(
        variant === "laser-etch" ? Math.max(2, cursorThickness - 1) : cursorThickness
      );
      pillRadiusMv.set(variant === "paper-engrave" ? 1.5 : cursorThickness / 2);
    }

    prevTextRef.current = text;
  }, [
    text,
    burstStartIdx,
    caretIdx,
    isTyping,
    variant,
    fontSize,
    cursorWidth,
    cursorThickness,
    pillRadius,
    waveAmplitude,
    measureCharRect,
    measureMultiline,
    spawnFxForEvent,
    ensureRaf,
    pillLeft,
    pillTop,
    pillWidth,
    pillHeight,
    pillRadiusMv,
  ]);

  // Global cleanup on unmount
  React.useEffect(() => {
    const pruneMap = pruneTimersRef.current;
    return () => {
      stopRaf();
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      if (punchTimerRef.current) clearTimeout(punchTimerRef.current);
      if (dipTimerRef.current) clearTimeout(dipTimerRef.current);
      if (squashKickTimerRef.current) clearTimeout(squashKickTimerRef.current);
      for (const t of demoTimersRef.current) clearTimeout(t);
      for (const t of pruneMap.values()) clearTimeout(t);
      pruneMap.clear();
    };
  }, [stopRaf]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    userInteractedRef.current = true;
    for (const t of demoTimersRef.current) clearTimeout(t);
    demoTimersRef.current = [];

    const prevVal = prevTextRef.current;
    const nextVal = e.target.value;
    const nextCaret = e.target.selectionStart ?? nextVal.length;

    const now = performance.now();
    const dt = now - lastKeyTimeRef.current;
    lastKeyTimeRef.current = now;
    const speed =
      dt > 0 && dt < 1000 ? Math.min(1, Math.max(0.25, 160 / Math.max(40, dt))) : 0.65;

    setKeyPulse((k) => k + 1);

    if (nextVal.length > prevVal.length) {
      const addedLen = nextVal.length - prevVal.length;
      const insertStart = Math.max(0, nextCaret - addedLen);
      const lastAddedIdx = nextCaret - 1;
      const addedChar = nextVal[lastAddedIdx] ?? "";

      const count = Math.min(4, addedLen);
      for (let i = Math.max(insertStart, nextCaret - count); i < nextCaret; i++) {
        const ch = nextVal[i] ?? "";
        pendingSpawnRef.current.push({ type: "insert", idx: i, char: ch, speed });
        if (ch.trim() && PER_CHAR_VARIANTS.has(variant)) {
          const key = ++charSeqRef.current;
          setRecentChars((prev) => [...prev.slice(-16), { idx: i, key, speed }]);
          const pt = setTimeout(() => {
            pruneTimersRef.current.delete(key);
            setRecentChars((prev) => prev.filter((c) => c.key !== key));
          }, PRUNE_MS);
          pruneTimersRef.current.set(key, pt);
        }
      }

      if (addedChar.trim()) {
        if (variant === "paper-engrave") {
          punchY.set(2.2 * punchIntensityRef.current);
          if (punchTimerRef.current) clearTimeout(punchTimerRef.current);
          punchTimerRef.current = setTimeout(() => punchY.set(0), 45);
        } else if (variant === "gravity-drop") {
          cursorDipY.set(3.5);
          if (dipTimerRef.current) clearTimeout(dipTimerRef.current);
          dipTimerRef.current = setTimeout(() => cursorDipY.set(0), 65);
        }
      }
    } else if (nextVal.length < prevVal.length) {
      const deletedCount = prevVal.length - nextVal.length;
      const count = Math.min(4, deletedCount);
      for (let i = 0; i < count; i++) {
        const delIdx = nextCaret + i;
        const delChar = prevVal[delIdx] ?? "";
        if (delChar.trim()) {
          pendingSpawnRef.current.push({ type: "delete", idx: delIdx, char: delChar, speed });
        }
      }
      setRecentChars((prev) => prev.filter((c) => c.idx < nextVal.length));
    }

    if (!isTyping) {
      setBurstStartIdx(Math.max(0, nextCaret - 1));
    }

    setIsTyping(true);
    if (!isControlled) {
      setInternalValue(nextVal);
    }
    onChange?.(nextVal);
    setCaretIdx(nextCaret);

    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      setBurstStartIdx(nextCaret);
    }, pauseDelay);
  };

  const syncCaret = () => {
    if (!textareaRef.current) return;
    const pos = textareaRef.current.selectionStart ?? text.length;
    setCaretIdx(pos);
    if (!isTyping) {
      setBurstStartIdx(pos);
    }
  };

  // Render visual text keeping settled text as plain string slices (perfect kerning & wrapping)
  const renderVisualText = () => {
    if (!PER_CHAR_VARIANTS.has(variant) || recentChars.length === 0 || text.length === 0) {
      return text;
    }

    const activeMap = new Map<number, RecentChar>();
    for (const rc of recentChars) {
      if (rc.idx >= 0 && rc.idx < text.length && text[rc.idx].trim()) {
        activeMap.set(rc.idx, rc);
      }
    }
    if (activeMap.size === 0) return text;

    const sortedIndices = Array.from(activeMap.keys()).sort((a, b) => a - b);
    const nodes: React.ReactNode[] = [];
    let cursor = 0;

    for (const idx of sortedIndices) {
      if (idx > cursor) {
        nodes.push(text.slice(cursor, idx));
      }
      const ch = text[idx];
      const entry = activeMap.get(idx)!;
      nodes.push(renderAnimatedGlyph(ch, entry));
      cursor = idx + 1;
    }
    if (cursor < text.length) {
      nodes.push(text.slice(cursor));
    }
    return nodes;
  };

  const renderAnimatedGlyph = (char: string, entry: RecentChar) => {
    switch (variant) {
      case "particle-forge":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{ opacity: 0, filter: "blur(1.5px)" }}
            animate={{
              opacity: [0, 0.2, 1],
              filter: ["blur(1.5px)", "blur(0.8px)", "blur(0px)"],
            }}
            transition={{ duration: 0.26, times: [0, 0.56, 1], ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "paper-engrave":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{
              scale: 1 + 0.18 * Math.max(0.25, punchIntensity),
              y: -3 * Math.max(0.25, punchIntensity),
              opacity: 0.45,
            }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {char}
          </motion.span>
        );
      case "ink-bleed":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{ filter: "blur(2.8px)", scale: 1.09, opacity: 0.5 }}
            animate={{ filter: "blur(0px)", scale: 1, opacity: 1 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "gravity-drop":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            style={{ transformOrigin: "bottom center" }}
            initial={{ y: -dropHeight, scaleY: 1.12, scaleX: 0.9, opacity: 0 }}
            animate={{
              y: 0,
              scaleY: [1.12, 0.82, 1.05, 1],
              scaleX: [0.9, 1.14, 0.97, 1],
              opacity: 1,
            }}
            transition={{ duration: 0.28, times: [0, 0.55, 0.8, 1], ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "laser-etch":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{
              color: resolvedLaser,
              textShadow: `0 0 12px ${hexToRgba(resolvedLaser, 0.85)}`,
              opacity: 0.9,
            }}
            animate={{
              color: resolvedText,
              textShadow: `0 0 0px ${hexToRgba(resolvedLaser, 0)}`,
              opacity: 1,
            }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "kinetic-wave":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{ y: -Math.max(2, waveAmplitude * 0.76) }}
            animate={{ y: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "kinetic-squash": {
        const sx = 1 + entry.speed * 0.35;
        const sy = Math.max(0.65, 1 - entry.speed * 0.22);
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            style={{ transformOrigin: "bottom center" }}
            initial={{ scaleX: sx, scaleY: sy }}
            animate={{ scaleX: 1, scaleY: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 18 }}
          >
            {char}
          </motion.span>
        );
      }
      case "lineart-sketch": {
        const sw = Math.max(0.5, Math.min(2.5, strokeWidth));
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            style={{
              WebkitTextStroke: `${sw}px ${resolvedEffect}`,
              paintOrder: "stroke fill",
            }}
            initial={{ color: hexToRgba(resolvedText, 0), opacity: 0.92 }}
            animate={{
              color: [hexToRgba(resolvedText, 0), hexToRgba(resolvedText, 0.15), resolvedText],
              opacity: 1,
            }}
            transition={{ duration: 0.34, times: [0, 0.55, 1], ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      }
      case "split-flap":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            style={{
              transformPerspective: 420,
              transformOrigin: "center 52%",
            }}
            initial={{ rotateX: -82, opacity: 0.25 }}
            animate={{ rotateX: [-82, 10, 0], opacity: 1 }}
            transition={{ duration: 0.24, times: [0, 0.7, 1], ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      case "cipher-decode":
        return (
          <CipherGlyph
            key={entry.key}
            char={char}
            color={resolvedText}
            accentColor={resolvedEffect}
          />
        );
      case "echo-ripple":
        return (
          <motion.span
            key={entry.key}
            className="inline-block"
            initial={{ scale: 0.92, opacity: 0.35 }}
            animate={{ scale: [0.92, 1.03, 1], opacity: 1 }}
            transition={{ duration: 0.24, times: [0, 0.65, 1], ease: "easeOut" }}
          >
            {char}
          </motion.span>
        );
      default:
        return char;
    }
  };

  const showIdleBlink = !isTyping && !isFocused && text.length === 0;
  const measureText =
    text.length > 0 ? (text.endsWith("\n") ? `${text}\u200b` : text) : "\u200b";
  const sharedTextClass =
    "font-medium tracking-tight leading-[1.4] whitespace-pre-wrap break-words";

  return (
    <motion.div
      className={`w-full max-w-2xl mx-auto select-none ${className}`}
      style={{ y: variant === "paper-engrave" ? punchY : 0 }}
      onClick={() => textareaRef.current?.focus()}
    >
      <div
        className="relative border p-6 sm:p-8 transition-colors duration-200 cursor-text"
        style={{
          backgroundColor: resolvedBg,
          borderColor: isFocused ? focusBorder : resolvedBorder,
          borderRadius,
          boxShadow: isPaper
            ? isLight
              ? "inset 0 1px 0 rgba(255,255,255,0.9), 0 4px 20px -8px rgba(0,0,0,0.06)"
              : "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 20px -8px rgba(0,0,0,0.45)"
            : isFocused
              ? `0 0 0 3px ${hexToRgba(resolvedCursor, 0.08)}, 0 12px 32px -12px rgba(0,0,0,0.14)`
              : "0 4px 20px -8px rgba(0,0,0,0.06)",
        }}
      >
        {/* Multiline typing stage */}
        <div ref={stageRef} className="relative min-h-[112px]">
          {/* Hidden single-text-node mirror driving height & exact Range measurements */}
          <div
            ref={measureRef}
            aria-hidden="true"
            className={`invisible pointer-events-none min-h-[112px] ${sharedTextClass}`}
            style={{ fontSize }}
          >
            {measureText}
          </div>

          {/* Visual text mirror */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-0 pointer-events-none ${sharedTextClass}`}
            style={{
              fontSize,
              color: resolvedText,
              textShadow: paperTextShadow,
            }}
          >
            {renderVisualText()}
          </div>

          {/* Placeholder */}
          {text.length === 0 && (
            <div
              className={`absolute inset-0 z-0 pointer-events-none ${sharedTextClass}`}
              style={{ fontSize, color: resolvedPlaceholder }}
            >
              {placeholder}
            </div>
          )}

          {/* Clipped exact-color highlight overlays for previous wrapped lines in elastic-pill & tape-label */}
          {(variant === "elastic-pill" || variant === "tape-label") &&
            staticRects.map((r, i) => {
              const top = Math.max(0, r.top - 2);
              const right = Math.max(0, stageSize.w - (r.left + r.width + 5));
              const bottom = Math.max(0, stageSize.h - (r.top + r.height + 2));
              const left = Math.max(0, r.left - 5);
              const rRad = variant === "tape-label" ? 2 : pillRadius;
              return (
                <div
                  key={i}
                  aria-hidden="true"
                  className={`absolute inset-0 z-10 pointer-events-none ${sharedTextClass}`}
                  style={{
                    fontSize,
                    backgroundColor: resolvedHighlightBg,
                    color: resolvedHighlightText,
                    clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${rRad}px)`,
                  }}
                >
                  {text}
                </div>
              );
            })}

          {/* High-DPI Canvas FX Layer (particles, deboss rings, ink bleed, laser beam, lineart, seams, echo, wave) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 z-10 pointer-events-none"
          />

          {/* Variant-specific DOM cursor / highlight */}
          {(variant === "elastic-pill" || variant === "tape-label") && (
            <motion.div
              aria-hidden="true"
              className={`absolute inset-0 z-10 pointer-events-none ${sharedTextClass}`}
              style={{
                fontSize,
                backgroundColor: isTyping ? resolvedHighlightBg : resolvedCursor,
                color: resolvedHighlightText,
                clipPath: pillClipPath,
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              {text}
            </motion.div>
          )}

          {variant === "bracket-caliper" && (
            <motion.div
              aria-hidden="true"
              className="absolute pointer-events-none z-10 flex items-center justify-between"
              style={{
                left: pillLeft,
                top: pillTop,
                width: pillWidth,
                height: pillHeight,
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              {isTyping ? (
                <>
                  <span
                    className="relative h-full w-[2px]"
                    style={{ backgroundColor: resolvedEffect }}
                  >
                    <span
                      className="absolute top-0 left-0 h-[2px] w-[5px]"
                      style={{ backgroundColor: resolvedEffect }}
                    />
                    <span
                      className="absolute bottom-0 left-0 h-[2px] w-[5px]"
                      style={{ backgroundColor: resolvedEffect }}
                    />
                  </span>
                  <span
                    className="flex-1 h-[1px] self-end opacity-30"
                    style={{ backgroundColor: resolvedEffect }}
                  />
                  <span
                    className="relative h-full w-[2px]"
                    style={{ backgroundColor: resolvedEffect }}
                  >
                    <span
                      className="absolute top-0 right-0 h-[2px] w-[5px]"
                      style={{ backgroundColor: resolvedEffect }}
                    />
                    <span
                      className="absolute bottom-0 right-0 h-[2px] w-[5px]"
                      style={{ backgroundColor: resolvedEffect }}
                    />
                  </span>
                </>
              ) : (
                <span
                  className="w-full rounded-full"
                  style={{ height: cursorThickness, backgroundColor: resolvedCursor }}
                />
              )}
            </motion.div>
          )}

          {variant === "paper-engrave" && (
            <motion.div
              key={`die-${keyPulse}`}
              aria-hidden="true"
              className="absolute pointer-events-none z-10"
              style={{
                left: pillLeft,
                top: pillTop,
                width: pillWidth,
                height: pillHeight,
                borderRadius: 1.5,
                backgroundColor: resolvedCursor,
              }}
              initial={
                keyPulse > 0
                  ? { y: -7 * Math.max(0.25, punchIntensity), scaleX: 1.08 }
                  : false
              }
              animate={{
                y: 0,
                scaleX: 1,
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                y: { type: "spring", stiffness: 780, damping: 24 },
                scaleX: { type: "spring", stiffness: 780, damping: 24 },
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            />
          )}

          {variant === "laser-etch" && (
            <motion.div
              aria-hidden="true"
              className="absolute pointer-events-none z-10 flex items-center justify-center"
              style={{
                left: pillLeft,
                top: pillTop,
                width: pillWidth,
                height: pillHeight,
                borderRadius: 999,
                backgroundColor: resolvedCursor,
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              <span
                className="w-[4px] h-[4px] rounded-full"
                style={{
                  backgroundColor: resolvedLaser,
                  boxShadow: `0 0 6px ${hexToRgba(resolvedLaser, 0.9)}`,
                }}
              />
            </motion.div>
          )}

          {variant === "lineart-sketch" && (
            <motion.div
              aria-hidden="true"
              className="absolute pointer-events-none z-10"
              style={{
                left: pillLeft,
                top: pillTop,
                width: pillWidth,
                height: Math.max(1.5, cursorThickness * 0.6),
                backgroundColor: resolvedCursor,
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              <span
                className="absolute left-0 bottom-0 w-[1px] h-[10px]"
                style={{ backgroundColor: resolvedEffect }}
              />
            </motion.div>
          )}

          {variant === "split-flap" && (
            <motion.div
              key={`flap-${keyPulse}`}
              aria-hidden="true"
              className="absolute pointer-events-none z-10 flex flex-col justify-between gap-[1px]"
              style={{
                left: pillLeft,
                top: pillTop,
                width: pillWidth,
                height: Math.max(5, cursorThickness + 2),
              }}
              initial={keyPulse > 0 ? { scaleY: 0.45 } : false}
              animate={{
                scaleY: 1,
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                scaleY: { duration: 0.14, ease: "easeOut" },
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              <span
                className="w-full flex-1 rounded-[1px]"
                style={{ backgroundColor: resolvedCursor }}
              />
              <span
                className="w-full flex-1 rounded-[1px]"
                style={{ backgroundColor: resolvedCursor }}
              />
            </motion.div>
          )}

          {variant === "cipher-decode" && (
            <motion.div
              aria-hidden="true"
              className="absolute pointer-events-none z-10 flex items-center gap-[3px]"
              style={{
                left: pillLeft,
                top: pillTop,
                height: Math.max(4, cursorThickness),
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            >
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="rounded-full"
                  style={{
                    width: Math.max(3, cursorThickness * 0.9),
                    height: Math.max(3, cursorThickness * 0.9),
                    backgroundColor: dot === 1 && isTyping ? resolvedEffect : resolvedCursor,
                  }}
                />
              ))}
            </motion.div>
          )}

          {(variant === "particle-forge" ||
            variant === "ink-bleed" ||
            variant === "gravity-drop" ||
            variant === "kinetic-squash" ||
            variant === "echo-ripple") && (
            <motion.div
              aria-hidden="true"
              className="absolute pointer-events-none z-10"
              style={{
                left: pillLeft,
                top: pillTop,
                y: variant === "gravity-drop" ? cursorDipY : 0,
                width: pillWidth,
                height: variant === "ink-bleed" ? Math.max(2.5, cursorThickness - 0.5) : pillHeight,
                borderRadius: variant === "ink-bleed" ? "1px 999px 999px 1px" : pillRadiusMv,
                backgroundColor: resolvedCursor,
              }}
              animate={{
                opacity: showIdleBlink ? [0.35, 1, 0.35] : 1,
              }}
              transition={{
                opacity: {
                  duration: 1.4,
                  repeat: showIdleBlink ? Infinity : 0,
                  ease: "easeInOut",
                },
              }}
            />
          )}

          {/* Transparent native textarea overlaid with identical typography */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyUp={syncCaret}
            onClick={syncCaret}
            aria-label="Elastic typing cursor input"
            rows={3}
            className={`absolute inset-0 w-full h-full resize-none bg-transparent text-transparent caret-transparent outline-none z-20 overflow-hidden ${sharedTextClass}`}
            style={{ fontSize }}
            spellCheck={false}
            autoComplete="off"
          />
        </div>
      </div>
    </motion.div>
  );
}

export default ElasticTypingCursor;
