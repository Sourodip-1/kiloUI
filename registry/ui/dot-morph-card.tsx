"use client";

import * as React from "react";
import { Lock } from "lucide-react";

export type DotMorphVariant = "code" | "lotus" | "orbit" | "prism" | "pulse";
export type DotMorphSurface = "obsidian" | "paper" | "blueprint" | "ember";
export type DotMorphMotion = "sand" | "vortex" | "cascade" | "magnetic";

export interface DotMorphCardProps {
  /** Procedural symbol geometry: 'code' | 'lotus' | 'orbit' | 'prism' | 'pulse' */
  variant?: DotMorphVariant;
  /** Surface palette: 'obsidian' | 'paper' | 'blueprint' | 'ember' */
  surface?: DotMorphSurface;
  /** Morph choreography: 'sand' | 'vortex' | 'cascade' | 'magnetic' */
  motionStyle?: DotMorphMotion;
  /** Headline formed by dot particles in the top-left when morphed */
  title?: string;
  /** Optional subtitle that fades in at the bottom-left when morphed */
  subtitle?: string;
  /** Subtle uppercase category tag shown when morphed */
  tag?: string;
  /** Override primary dot color */
  dotColor?: string;
  /** Override accent dot/tag color */
  accentColor?: string;
  /** Film grain overlay opacity (0 to 0.45) */
  grainOpacity?: number;
  /** External override to force morphed state */
  forceActive?: boolean;
  /** Gently repel nearby dots around the cursor when hovering */
  interactiveRepel?: boolean;
  /** Custom className for layout sizing */
  className?: string;
  /** Callback when click-lock pin state changes */
  onToggle?: (active: boolean) => void;
}

interface SymbolPoint {
  x: number;
  y: number;
  z?: number;
  group:
    | "left"
    | "slash"
    | "right"
    | "petal"
    | "core"
    | "ringA"
    | "ringB"
    | "edge"
    | "bar";
  side?: number;
  layer?: number;
  shade?: number;
  isAccent?: boolean;
  phase?: number;
}

interface TextPoint {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  sx: number;
  sy: number;
  sr: number;
  sAlpha: number;
  arcX: number;
  arcY: number;
  tx: number;
  ty: number;
  r: number;
  tr: number;
  alpha: number;
  tAlpha: number;
  delay: number;
  duration: number;
  isAccent: boolean;
  shade: number;
  idleIdx: number;
  role: "text" | "mini" | "hidden";
  activeIdx: number;
}

const SURFACE_STYLES: Record<
  DotMorphSurface,
  {
    isDark: boolean;
    background: string;
    dot: string;
    accents: Record<DotMorphVariant, string>;
    borderIdle: string;
    borderActive: string;
    shadowIdle: string;
    shadowActive: string;
    subtitleClass: string;
    ringClass: string;
    lockClass: string;
    gridOverlay?: string;
  }
> = {
  obsidian: {
    isDark: true,
    background:
      "radial-gradient(125% 110% at 14% 8%, #1e1e24 0%, #0e0e12 62%, #08080a 100%)",
    dot: "#f4f4f5",
    accents: {
      code: "#38bdf8",
      lotus: "#f472b6",
      orbit: "#a78bfa",
      prism: "#34d399",
      pulse: "#fb923c",
    },
    borderIdle: "rgba(255,255,255,0.09)",
    borderActive: "rgba(255,255,255,0.22)",
    shadowIdle: "0 12px 32px rgba(0,0,0,0.4)",
    shadowActive:
      "0 24px 56px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
    subtitleClass: "text-zinc-300/80",
    ringClass: "focus-visible:ring-zinc-400 focus-visible:ring-offset-zinc-950",
    lockClass: "text-zinc-300",
  },
  paper: {
    isDark: false,
    background:
      "radial-gradient(125% 110% at 14% 8%, #faf8f5 0%, #f0ece4 65%, #e7e1d6 100%)",
    dot: "#18181b",
    accents: {
      code: "#0284c7",
      lotus: "#db2777",
      orbit: "#6d28d9",
      prism: "#059669",
      pulse: "#ea580c",
    },
    borderIdle: "rgba(24,24,27,0.1)",
    borderActive: "rgba(24,24,27,0.24)",
    shadowIdle: "0 8px 24px rgba(24,24,27,0.06)",
    shadowActive:
      "0 20px 44px rgba(24,24,27,0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
    subtitleClass: "text-zinc-700/85",
    ringClass: "focus-visible:ring-zinc-700 focus-visible:ring-offset-stone-100",
    lockClass: "text-zinc-700",
  },
  blueprint: {
    isDark: true,
    background:
      "radial-gradient(125% 110% at 14% 8%, #102042 0%, #0a1630 62%, #070e1f 100%)",
    dot: "#e0f2fe",
    accents: {
      code: "#38bdf8",
      lotus: "#60a5fa",
      orbit: "#22d3ee",
      prism: "#93c5fd",
      pulse: "#38bdf8",
    },
    borderIdle: "rgba(125,211,252,0.14)",
    borderActive: "rgba(125,211,252,0.34)",
    shadowIdle: "0 12px 32px rgba(3,9,24,0.45)",
    shadowActive:
      "0 24px 56px rgba(3,9,24,0.68), inset 0 1px 0 rgba(186,230,253,0.16)",
    subtitleClass: "text-sky-100/75",
    ringClass: "focus-visible:ring-sky-400 focus-visible:ring-offset-slate-950",
    lockClass: "text-sky-200",
    gridOverlay:
      "linear-gradient(to right, rgba(125,211,252,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.06) 1px, transparent 1px)",
  },
  ember: {
    isDark: true,
    background:
      "radial-gradient(125% 110% at 14% 8%, #211512 0%, #130b09 62%, #0b0706 100%)",
    dot: "#fef3c7",
    accents: {
      code: "#fb923c",
      lotus: "#f43f5e",
      orbit: "#fbbf24",
      prism: "#f97316",
      pulse: "#fb7185",
    },
    borderIdle: "rgba(251,146,60,0.12)",
    borderActive: "rgba(251,146,60,0.3)",
    shadowIdle: "0 12px 32px rgba(10,4,2,0.45)",
    shadowActive:
      "0 24px 56px rgba(10,4,2,0.7), inset 0 1px 0 rgba(254,215,170,0.12)",
    subtitleClass: "text-amber-100/75",
    ringClass: "focus-visible:ring-amber-400 focus-visible:ring-offset-stone-950",
    lockClass: "text-amber-200",
  },
};

function easeInOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutQuart(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 4);
}

function fillStroke(
  pts: SymbolPoint[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  spacing: number,
  group: SymbolPoint["group"],
  isAccent = false,
  depthLayers = 1,
  z1 = 0,
  z2 = 0
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dy, dz) || 1;
  const nx = -dy / (Math.hypot(dx, dy) || 1);
  const ny = dx / (Math.hypot(dx, dy) || 1);

  const lengthSteps = Math.max(4, Math.round(len / spacing));
  const widthSteps = Math.max(1, Math.round(thickness / spacing));

  for (let i = 0; i <= lengthSteps; i++) {
    const t = i / lengthSteps;
    const bx = x1 + dx * t;
    const by = y1 + dy * t;
    const bz = z1 + dz * t;

    for (let j = 0; j <= widthSteps; j++) {
      const w = widthSteps === 0 ? 0 : (j / widthSteps - 0.5) * thickness;
      const isEdge = j === 0 || j === widthSteps;

      for (let k = 0; k < depthLayers; k++) {
        const zOff =
          depthLayers > 1 ? (k / (depthLayers - 1) - 0.5) * 0.055 : 0;
        pts.push({
          x: bx + nx * w,
          y: by + ny * w,
          z: bz + zOff,
          group,
          isAccent,
          shade: isEdge ? 1 : 0.88,
        });
      }
    }
  }
}

function buildCodePoints(): SymbolPoint[] {
  const pts: SymbolPoint[] = [];
  const spacing = 0.036;
  const bracketThickness = 0.115;
  const slashThickness = 0.105;

  fillStroke(pts, -0.42, -0.44, -0.84, 0.0, bracketThickness, spacing, "left");
  fillStroke(pts, -0.84, 0.0, -0.42, 0.44, bracketThickness, spacing, "left");
  fillStroke(pts, 0.19, -0.58, -0.19, 0.58, slashThickness, spacing, "slash", true, 2);
  fillStroke(pts, 0.42, -0.44, 0.84, 0.0, bracketThickness, spacing, "right");
  fillStroke(pts, 0.84, 0.0, 0.42, 0.44, bracketThickness, spacing, "right");

  return pts;
}

function buildLotusPoints(): SymbolPoint[] {
  const pts: SymbolPoint[] = [];
  const pivotY = 0.46;

  // Store placed petal definitions for clearance testing so outer petals
  // never bleed dots into inner petals' silhouettes.
  const placedPetals: Array<{
    cosA: number;
    sinA: number;
    length: number;
    maxHalfWidth: number;
    baseOffset: number;
  }> = [];

  const isInsideInnerPetal = (wx: number, wy: number) => {
    for (const inner of placedPetals) {
      // Transform world (wx, wy relative to pivotY) into inner petal's local frame
      const lx = wx * inner.cosA + wy * inner.sinA;
      const ly = -wx * inner.sinA + wy * inner.cosA;
      const distAlong = -ly - inner.baseOffset;
      if (distAlong < -0.02 || distAlong > inner.length + 0.03) continue;
      const t = Math.max(0, Math.min(1, distAlong / inner.length));
      const hw = Math.sin(Math.pow(t, 0.8) * Math.PI) * inner.maxHalfWidth;
      if (Math.abs(lx) < hw + 0.032) return true;
    }
    return false;
  };

  const addSculptedPetal = (
    angleOffset: number,
    length: number,
    maxHalfWidth: number,
    baseOffset: number,
    side: number,
    layer: number,
    shadeBase: number,
    isAccent = false
  ) => {
    const cosA = Math.cos(angleOffset);
    const sinA = Math.sin(angleOffset);
    const rowSpacing = 0.036;
    const rows = Math.max(12, Math.round(length / rowSpacing));

    for (let r = 1; r <= rows; r++) {
      const t = r / rows;
      const py = -(baseOffset + t * length);
      const halfW = Math.sin(Math.pow(t, 0.8) * Math.PI) * maxHalfWidth;

      const samples: Array<{ px: number; shadeMul: number; accent: boolean }> = [];

      if (halfW < 0.024) {
        samples.push({ px: 0, shadeMul: 1.1, accent: isAccent });
      } else {
        // Crisp outer rim
        samples.push({ px: -halfW, shadeMul: 1.12, accent: isAccent });
        samples.push({ px: halfW, shadeMul: 1.12, accent: isAccent });

        // Subtle inner rim for clean double-contour definition
        if (halfW > 0.075) {
          samples.push({ px: -(halfW - 0.034), shadeMul: 0.78, accent: false });
          samples.push({ px: halfW - 0.034, shadeMul: 0.78, accent: false });
        }

        // Delicate central vein & light inner stipple
        if (r % 2 === 0 && t > 0.14 && t < 0.86) {
          samples.push({
            px: 0,
            shadeMul: isAccent ? 0.96 : 0.65,
            accent: isAccent && t > 0.3,
          });
        }
        if (halfW > 0.13 && r % 3 === 1 && t > 0.25 && t < 0.75) {
          samples.push({ px: -halfW * 0.45, shadeMul: 0.56, accent: false });
          samples.push({ px: halfW * 0.45, shadeMul: 0.56, accent: false });
        }
      }

      for (const s of samples) {
        const rx = s.px * cosA - py * sinA;
        const ry = s.px * sinA + py * cosA;
        if (layer > 0 && isInsideInnerPetal(rx, ry)) continue;
        const tipGlow = 0.86 + 0.14 * t;
        pts.push({
          x: rx,
          y: ry + pivotY,
          group: "petal",
          side,
          layer,
          isAccent: s.accent,
          shade: Math.min(1, shadeBase * tipGlow * s.shadeMul),
        });
      }
    }

    placedPetals.push({ cosA, sinA, length, maxHalfWidth, baseOffset });
  };

  // Build from center outward so outer petals respect inner petal clearance
  // Layer 0: Center crown petal
  addSculptedPetal(0, 0.96, 0.24, 0.04, 0, 0, 1.0, true);
  // Layer 1: Inner cradling petals
  addSculptedPetal(-0.46, 0.86, 0.21, 0.04, -1, 1, 0.94);
  addSculptedPetal(0.46, 0.86, 0.21, 0.04, 1, 1, 0.94);
  // Layer 2: Outer blooming petals
  addSculptedPetal(-0.92, 0.76, 0.19, 0.04, -1, 2, 0.84);
  addSculptedPetal(0.92, 0.76, 0.19, 0.04, 1, 2, 0.84);
  // Layer 3: Low sepals
  addSculptedPetal(-1.3, 0.58, 0.14, 0.05, -1, 3, 0.72);
  addSculptedPetal(1.3, 0.58, 0.14, 0.05, 1, 3, 0.72);

  // Crisp 2-arc water-ripple cradle beneath the bloom
  for (let row = 0; row < 2; row++) {
    const count = row === 0 ? 24 : 16;
    const span = row === 0 ? 0.7 : 0.46;
    for (let i = -count / 2; i <= count / 2; i++) {
      const t = i / (count / 2);
      pts.push({
        x: t * span,
        y: pivotY + 0.065 + row * 0.048 + t * t * 0.045,
        group: "core",
        side: 0,
        layer: 0,
        isAccent: row === 0 && Math.abs(t) < 0.22,
        shade: row === 0 ? 0.84 : 0.54,
      });
    }
  }

  return pts;
}

function buildOrbitPoints(): SymbolPoint[] {
  const pts: SymbolPoint[] = [];

  // Dense Fibonacci sphere nucleus
  const coreCount = 260;
  const coreR = 0.27;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < coreCount; i++) {
    const y = 1 - (i / (coreCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push({
      x: Math.cos(theta) * r * coreR,
      y: y * coreR,
      z: Math.sin(theta) * r * coreR,
      group: "core",
      isAccent: i % 5 === 0,
      shade: 0.72 + 0.28 * ((Math.sin(theta) + 1) * 0.5),
    });
  }

  // Primary inclined elliptical ring
  const ringACount = 210;
  for (let i = 0; i < ringACount; i++) {
    const a = (i / ringACount) * Math.PI * 2;
    const radial = 0.78 + ((i % 3) - 1) * 0.032;
    pts.push({
      x: Math.cos(a) * radial,
      y: Math.sin(a) * radial * 0.3,
      z: Math.sin(a) * radial * 0.75,
      group: "ringA",
      phase: a,
      isAccent: i % 18 === 0,
      shade: 0.88,
    });
  }

  // Counter-tilted secondary orbital ring
  const ringBCount = 150;
  for (let i = 0; i < ringBCount; i++) {
    const a = (i / ringBCount) * Math.PI * 2;
    const radial = 0.62 + ((i % 2) - 0.5) * 0.028;
    pts.push({
      x: Math.cos(a) * radial,
      y: Math.sin(a) * radial * 0.28,
      z: Math.sin(a) * radial * 0.65,
      group: "ringB",
      phase: a,
      isAccent: i % 25 === 0,
      shade: 0.78,
    });
  }

  return pts;
}

function buildPrismPoints(): SymbolPoint[] {
  const pts: SymbolPoint[] = [];
  const spacing = 0.04;
  const top: [number, number, number] = [0, -0.82, 0];
  const bottom: [number, number, number] = [0, 0.82, 0];
  const mid: Array<[number, number, number]> = [
    [0, 0.02, 0.66],
    [0.66, 0.02, 0],
    [0, 0.02, -0.66],
    [-0.66, 0.02, 0],
  ];

  // Outer octahedron edges
  for (let i = 0; i < 4; i++) {
    const curr = mid[i];
    const next = mid[(i + 1) % 4];
    fillStroke(pts, top[0], top[1], curr[0], curr[1], 0.03, spacing, "edge", false, 1, top[2], curr[2]);
    fillStroke(pts, bottom[0], bottom[1], curr[0], curr[1], 0.03, spacing, "edge", false, 1, bottom[2], curr[2]);
    fillStroke(pts, curr[0], curr[1], next[0], next[1], 0.03, spacing, "edge", false, 1, curr[2], next[2]);
  }

  // Glowing inner core axis & lattice
  fillStroke(pts, 0, -0.52, 0, 0.52, 0.04, 0.035, "core", true, 2, 0, 0);
  fillStroke(pts, -0.34, 0.02, 0.34, 0.02, 0.035, 0.035, "core", true, 1, 0, 0);

  return pts;
}

function buildPulsePoints(): SymbolPoint[] {
  const pts: SymbolPoint[] = [];
  const cols = 19;
  const colSpan = 1.64;

  for (let c = 0; c < cols; c++) {
    const norm = (c / (cols - 1)) * 2 - 1;
    const x = norm * (colSpan * 0.5);
    const envelope = Math.exp(-norm * norm * 1.45);
    const maxRows = Math.max(4, Math.round(6 + envelope * 15));

    for (let r = -maxRows; r <= maxRows; r++) {
      const y = r * 0.042;
      const absFrac = Math.abs(r) / maxRows;
      pts.push({
        x,
        y,
        group: "bar",
        layer: c,
        phase: norm,
        isAccent: absFrac > 0.72 && Math.abs(norm) < 0.58,
        shade: 0.62 + 0.38 * (1 - absFrac * 0.4),
      });
    }
  }

  return pts;
}

function buildSymbolPoints(variant: DotMorphVariant): SymbolPoint[] {
  switch (variant) {
    case "lotus":
      return buildLotusPoints();
    case "orbit":
      return buildOrbitPoints();
    case "prism":
      return buildPrismPoints();
    case "pulse":
      return buildPulsePoints();
    case "code":
    default:
      return buildCodePoints();
  }
}

function getAnimatedSymbolPos(
  pt: SymbolPoint,
  variant: DotMorphVariant,
  t: number,
  cx: number,
  cy: number,
  scale: number
): { x: number; y: number; depthAlpha: number; depthScale: number } {
  let lx = pt.x;
  let ly = pt.y;
  let depthAlpha = pt.shade ?? 1;
  let depthScale = 1;

  if (variant === "code") {
    const cycle = (t % 4.2) / 4.2;
    let spread = 0;
    let spinAngle = 0;

    if (cycle > 0.14 && cycle < 0.86) {
      const p = (cycle - 0.14) / 0.72;
      spread = easeInOutCubic(Math.sin(p * Math.PI));
      spinAngle = easeInOutCubic(p) * Math.PI * 2;
    }

    const floatY = Math.sin(t * 1.5) * 0.018;
    ly += floatY;

    if (pt.group === "left") {
      lx -= spread * 0.22;
    } else if (pt.group === "right") {
      lx += spread * 0.22;
    } else if (pt.group === "slash") {
      const cosA = Math.cos(spinAngle);
      const sinA = Math.sin(spinAngle);
      const lz = pt.z ?? 0;
      const rx = pt.x * cosA + lz * sinA;
      const rz = -pt.x * sinA + lz * cosA;
      const fov = 2.8;
      const persp = fov / (fov - rz);

      lx = rx * persp;
      ly = (pt.y + floatY) * persp;
      depthScale = 0.88 + 0.24 * ((rz + 0.35) / 0.7);
      depthAlpha = (pt.shade ?? 1) * (0.58 + 0.42 * ((rz + 0.35) / 0.7));
    }
  } else if (variant === "lotus") {
    const bloom = easeInOutCubic(Math.sin(t * 1.15) * 0.5 + 0.5);
    const pivotY = 0.46;
    const dx = lx;
    const dy = ly - pivotY;

    if (pt.group === "petal" && pt.layer && pt.side) {
      const rot = pt.side * pt.layer * (bloom * 0.085 - 0.025);
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      lx = dx * cosR - dy * sinR;
      ly = dx * sinR + dy * cosR + pivotY;
    } else if (pt.group === "petal") {
      ly -= bloom * 0.05;
    } else if (pt.group === "core") {
      lx *= 0.92 + bloom * 0.14;
    }
  } else if (variant === "orbit") {
    const spin = t * 0.85;
    const cosS = Math.cos(spin);
    const sinS = Math.sin(spin);
    const lz = pt.z ?? 0;

    let rx = lx * cosS + lz * sinS;
    let rz = -lx * sinS + lz * cosS;
    let ry = ly;

    if (pt.group === "ringA") {
      const tilt = -0.48;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const nx = rx * cosT - ry * sinT;
      const ny = rx * sinT + ry * cosT;
      rx = nx;
      ry = ny;
    } else if (pt.group === "ringB") {
      const tilt = 0.66;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const nx = rx * cosT - ry * sinT;
      const ny = rx * sinT + ry * cosT;
      rx = nx;
      ry = ny;
    }

    const fov = 3.2;
    const persp = fov / (fov - rz);
    lx = rx * persp;
    ly = ry * persp;
    depthScale = 0.82 + 0.32 * ((rz + 0.85) / 1.7);
    depthAlpha = (pt.shade ?? 1) * (0.45 + 0.55 * ((rz + 0.85) / 1.7));
  } else if (variant === "prism") {
    const yaw = t * 0.65;
    const pitch = Math.sin(t * 0.9) * 0.24;
    const lz = pt.z ?? 0;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const x1 = lx * cosY + lz * sinY;
    const z1 = -lx * sinY + lz * cosY;

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const y2 = ly * cosP - z1 * sinP;
    const z2 = ly * sinP + z1 * cosP;

    const fov = 3.0;
    const persp = fov / (fov - z2);
    lx = x1 * persp;
    ly = y2 * persp;
    depthScale = 0.82 + 0.32 * ((z2 + 0.7) / 1.4);
    depthAlpha = (pt.shade ?? 1) * (0.48 + 0.52 * ((z2 + 0.7) / 1.4));
  } else if (variant === "pulse") {
    const colPhase = (pt.phase ?? 0) * 3.4;
    const wave = 0.58 + 0.42 * Math.sin(t * 2.5 - colPhase);
    const harmonic = 0.88 + 0.12 * Math.cos(t * 4.1 + colPhase * 1.6);
    ly = pt.y * wave * harmonic;
    depthScale = 0.9 + 0.18 * wave;
    depthAlpha = (pt.shade ?? 1) * (0.68 + 0.32 * wave);
  }

  return {
    x: cx + lx * scale,
    y: cy + ly * scale,
    depthAlpha: Math.max(0.2, Math.min(1, depthAlpha)),
    depthScale: Math.max(0.68, Math.min(1.28, depthScale)),
  };
}

function sampleTitlePoints(
  title: string,
  cardWidth: number,
  cardHeight: number,
  maxPoints = 1450
): TextPoint[] {
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.floor(cardWidth));
  off.height = Math.max(1, Math.floor(cardHeight));
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  const padX = Math.max(26, cardWidth * 0.075);
  let cursorY = Math.max(28, cardHeight * 0.11);
  const titleMaxWidth = cardWidth - padX * 2;

  const words = title.trim().split(/\s+/).filter(Boolean);
  const titleSize = Math.min(36, Math.max(24, cardWidth * 0.092));
  ctx.font = `800 ${titleSize}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "top";

  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > titleMaxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  lines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, padX, cursorY);
    cursorY += titleSize * 1.16;
  });

  const img = ctx.getImageData(0, 0, off.width, off.height).data;
  const raw: TextPoint[] = [];
  const step = 2;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const a = img[(y * off.width + x) * 4 + 3];
      if (a > 95) {
        raw.push({ x, y });
      }
    }
  }

  if (raw.length <= maxPoints) return raw;

  const sampled: TextPoint[] = [];
  const stride = raw.length / maxPoints;
  for (let i = 0; i < maxPoints; i++) {
    sampled.push(raw[Math.floor(i * stride)]);
  }
  return sampled;
}

export function DotMorphCard({
  variant = "code",
  surface = "obsidian",
  motionStyle = "sand",
  title = "CLEAN CODE",
  subtitle = "Modular interfaces crafted with tactile physics.",
  tag,
  dotColor,
  accentColor,
  grainOpacity = 0.22,
  forceActive = false,
  interactiveRepel = true,
  className = "",
  onToggle,
}: DotMorphCardProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const grainFilterId = React.useId().replace(/:/g, "");

  const [isHovered, setIsHovered] = React.useState(false);
  const [isLocked, setIsLocked] = React.useState(false);

  const isActive = isHovered || isLocked || forceActive;
  const isActiveRef = React.useRef(isActive);
  const prevActiveRef = React.useRef(isActive);
  const motionStyleRef = React.useRef(motionStyle);
  const pointerRef = React.useRef<{ x: number; y: number; inside: boolean }>({
    x: 0,
    y: 0,
    inside: false,
  });

  const palette = SURFACE_STYLES[surface];
  const resolvedDotColor = dotColor ?? palette.dot;
  const resolvedAccentColor = accentColor ?? palette.accents[variant];

  React.useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  React.useEffect(() => {
    motionStyleRef.current = motionStyle;
  }, [motionStyle]);

  const handleClick = () => {
    setIsLocked((prev) => {
      const next = !prev;
      onToggle?.(next);
      return next;
    });
  };

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const symbolPts = buildSymbolPoints(variant);
    let textPts: TextPoint[] = [];
    let particles: Particle[] = [];
    let cw = container.clientWidth || 380;
    let ch = container.clientHeight || 290;

    const setupScene = () => {
      cw = container.clientWidth || 380;
      ch = container.clientHeight || 290;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      textPts = sampleTitlePoints(title, cw, ch, 1450);

      const miniIndices: number[] = [];
      const miniStride = Math.max(1, Math.floor(symbolPts.length / 300));
      for (let i = 0; i < symbolPts.length; i += miniStride) {
        miniIndices.push(i);
      }

      const total = Math.max(symbolPts.length, textPts.length + miniIndices.length);
      const cx = cw / 2;
      const cy = ch / 2;
      const mainScale = Math.min(cw, ch) * 0.37;

      particles = Array.from({ length: total }, (_, i) => {
        const idleIdx = i % symbolPts.length;
        const initPos = getAnimatedSymbolPos(
          symbolPts[idleIdx],
          variant,
          0,
          cx,
          cy,
          mainScale
        );

        let role: Particle["role"] = "hidden";
        let activeIdx = 0;

        if (i < textPts.length) {
          role = "text";
          activeIdx = i;
        } else if (i - textPts.length < miniIndices.length) {
          role = "mini";
          activeIdx = miniIndices[i - textPts.length];
        }

        const initAlpha = i < symbolPts.length ? initPos.depthAlpha : 0;

        return {
          x: initPos.x,
          y: initPos.y,
          sx: initPos.x,
          sy: initPos.y,
          sr: 1.45,
          sAlpha: initAlpha,
          arcX: 0,
          arcY: 0,
          tx: initPos.x,
          ty: initPos.y,
          r: 1.45,
          tr: 1.45,
          alpha: initAlpha,
          tAlpha: initAlpha,
          delay: 0,
          duration: 1.0,
          isAccent: Boolean(symbolPts[idleIdx].isAccent),
          shade: symbolPts[idleIdx].shade ?? 1,
          idleIdx,
          role,
          activeIdx,
        };
      });
    };

    setupScene();

    const resizeObserver = new ResizeObserver(() => setupScene());
    resizeObserver.observe(container);

    let rafId = 0;
    let isVisible = true;
    let isTabVisible = typeof document === "undefined" ? true : !document.hidden;
    let animTime = 0;
    let lastTimestamp = performance.now();
    let transitionStart = -10;

    const renderFrame = (dt: number) => {
      animTime += dt;
      const t = animTime;
      const active = isActiveRef.current;
      const style = motionStyleRef.current;
      const cx = cw / 2;
      const cy = ch / 2;

      if (active !== prevActiveRef.current) {
        prevActiveRef.current = active;
        transitionStart = t;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.sx = p.x;
          p.sy = p.y;
          p.sr = p.r;
          p.sAlpha = p.alpha;

          if (reducedMotion) {
            p.delay = 0;
            p.duration = 0.01;
            p.arcX = 0;
            p.arcY = 0;
            continue;
          }

          if (style === "vortex") {
            const dx = p.x - cx;
            const dy = p.y - cy;
            const dist = Math.hypot(dx, dy) / Math.max(1, Math.min(cw, ch) * 0.5);
            const angle = Math.atan2(dy, dx);
            p.delay = Math.min(0.45, dist * 0.28) + Math.random() * 0.1;
            p.duration = 0.9 + Math.random() * 0.28;
            const swirlMag = 24 + Math.random() * 26;
            p.arcX = -Math.sin(angle) * swirlMag;
            p.arcY = Math.cos(angle) * swirlMag;
          } else if (style === "cascade") {
            const nx = Math.max(0, Math.min(1, p.x / Math.max(1, cw)));
            p.delay = (active ? nx : 1 - nx) * 0.38 + Math.random() * 0.1;
            p.duration = 0.78 + Math.random() * 0.24;
            p.arcX = (active ? 1 : -1) * (6 + Math.random() * 14);
            p.arcY = (Math.random() - 0.5) * 14;
          } else if (style === "magnetic") {
            p.delay = Math.random() * 0.12;
            p.duration = 0.58 + Math.random() * 0.22;
            p.arcX = (cx - p.x) * 0.14;
            p.arcY = (cy - p.y) * 0.14;
          } else {
            // 'sand' default
            const ny = Math.max(0, Math.min(1, p.y / Math.max(1, ch)));
            const wave = active ? ny * 0.42 : (1 - ny) * 0.36;
            p.delay = wave + Math.random() * 0.16;
            p.duration = 0.95 + Math.random() * 0.35;
            const driftAngle = Math.random() * Math.PI * 2;
            const driftMag = 8 + Math.random() * 20;
            p.arcX = Math.cos(driftAngle) * driftMag;
            p.arcY = Math.sin(driftAngle) * driftMag;
          }
        }
      }

      ctx.clearRect(0, 0, cw, ch);

      const mainScale = Math.min(cw, ch) * 0.37;
      const miniScale = Math.min(cw, ch) * 0.14;
      const miniCx = cw - Math.max(46, miniScale * 1.45);
      const miniCy = ch - Math.max(42, miniScale * 1.38);
      const symTime = reducedMotion ? 0 : t;
      const ptr = pointerRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!active) {
          const pos = getAnimatedSymbolPos(
            symbolPts[p.idleIdx],
            variant,
            symTime,
            cx,
            cy,
            mainScale
          );
          p.tx = pos.x;
          p.ty = pos.y;
          p.tr = 1.48 * pos.depthScale;
          p.tAlpha = i < symbolPts.length ? pos.depthAlpha : 0;
        } else {
          if (p.role === "text") {
            const tp = textPts[p.activeIdx];
            p.tx = tp.x;
            p.ty = tp.y;
            p.tr = 1.15;
            p.tAlpha = 0.98;
          } else if (p.role === "mini") {
            const mPos = getAnimatedSymbolPos(
              symbolPts[p.activeIdx],
              variant,
              symTime,
              miniCx,
              miniCy,
              miniScale
            );
            p.tx = mPos.x;
            p.ty = mPos.y;
            p.tr = 0.98 * mPos.depthScale;
            p.tAlpha = mPos.depthAlpha * 0.94;
          } else {
            p.tAlpha = 0;
          }
        }

        const elapsed = t - transitionStart - p.delay;
        if (elapsed <= 0) {
          p.x = p.sx;
          p.y = p.sy;
          p.r = p.sr;
          p.alpha = p.sAlpha;
        } else if (elapsed < p.duration) {
          const rawU = elapsed / p.duration;
          const u =
            style === "magnetic" ? easeOutQuart(rawU) : easeInOutCubic(rawU);
          const inv = 1 - u;
          const midX = (p.sx + p.tx) * 0.5 + p.arcX;
          const midY = (p.sy + p.ty) * 0.5 + p.arcY;

          p.x = inv * inv * p.sx + 2 * inv * u * midX + u * u * p.tx;
          p.y = inv * inv * p.sy + 2 * inv * u * midY + u * u * p.ty;
          p.r = p.sr + (p.tr - p.sr) * u;
          p.alpha = p.sAlpha + (p.tAlpha - p.sAlpha) * u;
        } else {
          p.x = p.tx;
          p.y = p.ty;
          p.r = p.tr;
          p.alpha = p.tAlpha;
        }

        if (p.alpha < 0.02) continue;

        let drawX = p.x;
        let drawY = p.y;
        if (interactiveRepel && !reducedMotion && ptr.inside) {
          const dx = drawX - ptr.x;
          const dy = drawY - ptr.y;
          const distSq = dx * dx + dy * dy;
          const radius = 52;
          if (distSq > 0.5 && distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / radius) * 7.5;
            drawX += (dx / dist) * push;
            drawY += (dy / dist) * push;
          }
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);

        const useAccent =
          (!active && p.isAccent) ||
          (active && p.role === "mini" && symbolPts[p.activeIdx]?.isAccent);

        ctx.fillStyle = useAccent ? resolvedAccentColor : resolvedDotColor;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) * 0.001));
      lastTimestamp = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    renderFrame(0);
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
    };
  }, [variant, title, resolvedDotColor, resolvedAccentColor, interactiveRepel]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    const rect = el?.getBoundingClientRect();
    if (!el || !rect) return;
    const scaleX = (el.offsetWidth || 1) / (rect.width || 1);
    const scaleY = (el.offsetHeight || 1) / (rect.height || 1);
    pointerRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      inside: true,
    };
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={isLocked}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        pointerRef.current.inside = false;
      }}
      onPointerMove={handlePointerMove}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className={`relative h-[290px] w-full cursor-pointer overflow-hidden rounded-[22px] select-none transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:h-[310px] ${palette.ringClass} ${className}`}
      style={{
        background: palette.background,
        border: `1px solid ${isActive ? palette.borderActive : palette.borderIdle}`,
        boxShadow: isActive ? palette.shadowActive : palette.shadowIdle,
        transform: isActive ? "translateY(-3px)" : "translateY(0)",
      }}
    >
      {/* Optional Blueprint Drafting Grid */}
      {palette.gridOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: palette.gridOverlay,
            backgroundSize: "24px 24px",
          }}
        />
      )}

      {/* Subtle ambient glow behind the symbol */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isActive ? 0.28 : 0.45,
          background: `radial-gradient(circle at ${
            isActive ? "84% 82%" : "50% 50%"
          }, ${resolvedAccentColor}28 0%, transparent 60%)`,
        }}
      />

      {/* Grainy fractal-noise texture overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        style={{
          opacity: grainOpacity,
          mixBlendMode: palette.isDark ? "overlay" : "multiply",
        }}
      >
        <filter id={`grain-${grainFilterId}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${grainFilterId})`} />
      </svg>

      {/* Dot-particle canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-10 block h-full w-full"
      />

      {/* Editorial tag & subtitle in the bottom-left */}
      {(tag || subtitle) && (
        <div
          className={`pointer-events-none absolute right-28 bottom-6 left-6 z-30 flex flex-col gap-1.5 transition-all duration-700 ease-out sm:bottom-7 sm:left-7 ${
            isActive
              ? "translate-y-0 opacity-100 delay-300"
              : "translate-y-2 opacity-0 delay-0"
          }`}
        >
          {tag && (
            <span
              className="text-[11px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: resolvedAccentColor }}
            >
              {tag}
            </span>
          )}
          {subtitle && (
            <p
              className={`text-xs leading-relaxed font-normal sm:text-[13px] ${palette.subtitleClass}`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Subtle pin indicator */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-5 right-5 z-30 transition-all duration-300 ${
          isLocked ? "scale-100 opacity-70" : "scale-90 opacity-0"
        } ${palette.lockClass}`}
      >
        <Lock className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

export default DotMorphCard;
