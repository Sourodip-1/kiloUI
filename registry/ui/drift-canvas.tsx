"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { Eraser, RefreshCw, Sparkles, Wind } from "lucide-react";
import { cn } from "@/lib/utils";

export type DriftVariant = "snow" | "dust" | "sand";

export interface DriftCanvasHandle {
  /** Trigger the animated storm reset sweeping back to the default carved terrain. */
  storm: () => void;
  /** Sweep the surface completely smooth with no carved text. */
  clear: () => void;
}

export interface DriftCanvasProps {
  /** Surface material preset: deep crystalline snow, velvety dust, or sunlit desert sand. */
  variant?: DriftVariant;
  /** Centerpiece carved into the granular floor (defaults to "2027"). Pass "" for a blank floor. */
  text?: string;
  /** Finger brush radius in normalized sim pixels (10–36). */
  brushSize?: number;
  /** Carving pressure depth (0.35–1.0). */
  depth?: number;
  /** Surface thickness of the granular blanket (0.4–1.0). */
  coverThickness?: number;
  /** Grazing sun azimuth angle in degrees (0–360). */
  lightAngle?: number;
  /** Sunlight contrast & shadow sharpness (0.4–1.6). */
  lightIntensity?: number;
  /** Gentle ambient drifting particles over the floor. */
  ambientParticles?: boolean;
  /** Keep the carved text re-etched after a storm reset. */
  preserveTextOnReset?: boolean;
  /** Show the minimal floating Storm Reset & Clear controls. */
  showControls?: boolean;
  /** Show the Clean button inside the floating controls pill. */
  showClearButton?: boolean;
  /** Maximum device pixel ratio cap for WebGL canvas sizing (default 1.75). */
  maxDpr?: number;
  /** Called whenever a storm sweep starts (true) or finishes (false). */
  onStormChange?: (storming: boolean) => void;
  /** Optional React 19 ref exposing imperative storm() and clear() controls. */
  ref?: React.Ref<DriftCanvasHandle>;
  /** Pauses ambient animation loops (ideal for static overview cards). */
  paused?: boolean;
  /** Lightweight static thumbnail mode for discovery/overview grids. */
  previewMode?: boolean;
  /** Horizontal center ratio for carved text (0.2–0.8, default 0.5). */
  textXRatio?: number;
  /** Vertical center ratio for carved text (0.2–0.8, default 0.48). */
  textYRatio?: number;
  /** Scale multiplier for finger-carved digits (0.3–1.25, default 1). */
  digitScale?: number;
  /** Optional class override for the floating Clean / Storm controls pill. */
  controlsClassName?: string;
  /** Container class override. */
  className?: string;
  style?: React.CSSProperties;
}

const SIM_W = 512;
const SIM_H = 288;
const SIM_SIZE = SIM_W * SIM_H;

interface MaterialConfig {
  label: string;
  stormLabel: string;
  baseDepth: number;
  bermGain: number;
  slumpRate: number;
  slumpPasses: number;
  rippleStrength: number;
  rippleFreq: number;
  bgFallback: string;
  // RGB 0..1 uniforms
  snowHigh: [number, number, number];
  snowMid: [number, number, number];
  snowShadow: [number, number, number];
  floorBase: [number, number, number];
  floorAccent: [number, number, number];
  sparkleColor: [number, number, number];
  sparkleStrength: number;
  grainScale: number;
  grainStrength: number;
  scatterColor: [number, number, number];
  scatterStrength: number;
  particleColor: string;
  particleAlt: string;
  ambientCount: number;
  stormCount: number;
  particleSpeed: number;
  stormWindX: number;
  stormWindY: number;
  pillTheme: "dark" | "light";
  textScale: number;
}

export const DRIFT_MATERIALS: Record<DriftVariant, MaterialConfig> = {
  snow: {
    label: "Snow",
    stormLabel: "Snow Storm",
    baseDepth: 0.78,
    bermGain: 0.42,
    slumpRate: 0.09,
    slumpPasses: 2,
    rippleStrength: 0.055,
    rippleFreq: 3.1,
    bgFallback: "#141d29",
    snowHigh: [0.99, 0.992, 1.0],
    snowMid: [0.89, 0.92, 0.955],
    snowShadow: [0.56, 0.65, 0.76],
    floorBase: [0.09, 0.115, 0.15],
    floorAccent: [0.16, 0.195, 0.24],
    sparkleColor: [1.0, 0.995, 0.98],
    sparkleStrength: 0.85,
    grainScale: 165.0,
    grainStrength: 0.44,
    scatterColor: [0.76, 0.84, 0.93],
    scatterStrength: 0.16,
    particleColor: "rgba(248, 251, 255, 0.86)",
    particleAlt: "rgba(216, 230, 245, 0.62)",
    ambientCount: 34,
    stormCount: 360,
    particleSpeed: 0.95,
    stormWindX: 1.7,
    stormWindY: 0.45,
    pillTheme: "dark",
    textScale: 0.46,
  },
  dust: {
    label: "Dust",
    stormLabel: "Dust Storm",
    baseDepth: 0.68,
    bermGain: 0.26,
    slumpRate: 0.14,
    slumpPasses: 2,
    rippleStrength: 0.036,
    rippleFreq: 2.6,
    bgFallback: "#151412",
    snowHigh: [0.70, 0.67, 0.62],
    snowMid: [0.50, 0.475, 0.438],
    snowShadow: [0.24, 0.225, 0.205],
    floorBase: [0.065, 0.068, 0.074],
    floorAccent: [0.13, 0.132, 0.138],
    sparkleColor: [0.85, 0.81, 0.75],
    sparkleStrength: 0.12,
    grainScale: 215.0,
    grainStrength: 0.52,
    scatterColor: [0.64, 0.59, 0.52],
    scatterStrength: 0.08,
    particleColor: "rgba(202, 194, 182, 0.62)",
    particleAlt: "rgba(154, 146, 136, 0.42)",
    ambientCount: 28,
    stormCount: 290,
    particleSpeed: 0.65,
    stormWindX: 1.5,
    stormWindY: 0.2,
    pillTheme: "light",
    textScale: 0.46,
  },
  sand: {
    label: "Sand",
    stormLabel: "Sand Storm",
    baseDepth: 0.74,
    bermGain: 0.38,
    slumpRate: 0.22,
    slumpPasses: 3,
    rippleStrength: 0.082,
    rippleFreq: 8.4,
    bgFallback: "#3a2514",
    snowHigh: [0.96, 0.835, 0.63],
    snowMid: [0.825, 0.64, 0.42],
    snowShadow: [0.46, 0.30, 0.17],
    floorBase: [0.24, 0.15, 0.09],
    floorAccent: [0.39, 0.245, 0.14],
    sparkleColor: [1.0, 0.92, 0.72],
    sparkleStrength: 0.55,
    grainScale: 195.0,
    grainStrength: 0.56,
    scatterColor: [0.96, 0.73, 0.44],
    scatterStrength: 0.14,
    particleColor: "rgba(242, 208, 152, 0.76)",
    particleAlt: "rgba(198, 146, 88, 0.52)",
    ambientCount: 26,
    stormCount: 330,
    particleSpeed: 1.15,
    stormWindX: 1.98,
    stormWindY: 0.24,
    pillTheme: "light",
    textScale: 0.46,
  },
};

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return v;
}

// Single-stroke human-handwritten paths for digits 0–9 (normalized 0..1 box)
const DIGIT_STROKES: Record<string, Array<Array<[number, number]>>> = {
  "0": [
    [
      [0.54, 0.06],
      [0.24, 0.14],
      [0.10, 0.40],
      [0.12, 0.72],
      [0.34, 0.92],
      [0.64, 0.91],
      [0.86, 0.70],
      [0.90, 0.38],
      [0.76, 0.13],
      [0.48, 0.07],
    ],
  ],
  "1": [
    [
      [0.30, 0.24],
      [0.54, 0.08],
      [0.54, 0.90],
    ],
    [
      [0.26, 0.92],
      [0.80, 0.91],
    ],
  ],
  "2": [
    [
      [0.14, 0.28],
      [0.28, 0.09],
      [0.58, 0.06],
      [0.82, 0.19],
      [0.82, 0.40],
      [0.58, 0.60],
      [0.24, 0.80],
      [0.12, 0.92],
      [0.46, 0.90],
      [0.88, 0.91],
    ],
  ],
  "3": [
    [
      [0.18, 0.17],
      [0.52, 0.07],
      [0.80, 0.20],
      [0.76, 0.40],
      [0.46, 0.48],
      [0.78, 0.59],
      [0.86, 0.80],
      [0.62, 0.93],
      [0.24, 0.88],
      [0.14, 0.78],
    ],
  ],
  "4": [
    [
      [0.68, 0.92],
      [0.68, 0.10],
      [0.44, 0.38],
      [0.12, 0.64],
      [0.90, 0.63],
    ],
  ],
  "5": [
    [
      [0.82, 0.09],
      [0.24, 0.10],
      [0.18, 0.44],
      [0.52, 0.42],
      [0.82, 0.56],
      [0.84, 0.78],
      [0.60, 0.92],
      [0.24, 0.90],
      [0.12, 0.79],
    ],
  ],
  "6": [
    [
      [0.78, 0.12],
      [0.46, 0.09],
      [0.20, 0.32],
      [0.14, 0.68],
      [0.34, 0.92],
      [0.68, 0.90],
      [0.86, 0.70],
      [0.76, 0.49],
      [0.44, 0.46],
      [0.18, 0.64],
    ],
  ],
  "7": [
    [
      [0.14, 0.12],
      [0.52, 0.10],
      [0.88, 0.11],
      [0.72, 0.36],
      [0.52, 0.64],
      [0.36, 0.92],
    ],
  ],
  "8": [
    [
      [0.52, 0.48],
      [0.22, 0.36],
      [0.24, 0.13],
      [0.54, 0.06],
      [0.80, 0.17],
      [0.78, 0.38],
      [0.48, 0.48],
      [0.16, 0.66],
      [0.22, 0.88],
      [0.54, 0.94],
      [0.84, 0.82],
      [0.82, 0.61],
      [0.52, 0.48],
    ],
  ],
  "9": [
    [
      [0.80, 0.36],
      [0.58, 0.52],
      [0.26, 0.48],
      [0.14, 0.26],
      [0.30, 0.09],
      [0.62, 0.09],
      [0.84, 0.28],
      [0.82, 0.62],
      [0.60, 0.90],
      [0.30, 0.90],
    ],
  ],
};

function sampleCatmullRom(pts: Array<[number, number]>, segSubdivs = 5): Array<[number, number]> {
  if (pts.length < 3) return pts;
  const out: Array<[number, number]> = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < segSubdivs; s++) {
      const t = s / segSubdivs;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function slumpHeightfield(h: Float32Array, tmp: Float32Array, rate: number): void {
  tmp.set(h);
  const maxDiff = 0.085;
  for (let y = 1; y < SIM_H - 1; y++) {
    const row = y * SIM_W;
    for (let x = 1; x < SIM_W - 1; x++) {
      const i = row + x;
      const c = h[i];
      const avg = (h[i - 1] + h[i + 1] + h[i - SIM_W] + h[i + SIM_W]) * 0.25;
      if (Math.abs(c - avg) > maxDiff) {
        tmp[i] = c + (avg - c) * rate;
      }
    }
  }
  h.set(tmp);
}

// Shared mass-conserving finger carving primitive (used for both live pointer drag & default 2027)
function stampCarveSegment(
  h: Float32Array,
  p: Float32Array,
  b: Float32Array,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  strokeDepth: number,
  bermGain: number,
  seedOffset = 0,
  depositScale = 1
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 2.1));
  const tx = dist > 0.001 ? dx / dist : 1;
  const ty = dist > 0.001 ? dy / dist : 0;
  const nx = -ty;
  const ny = tx;

  const R = Math.max(6, Math.min(34, radius));
  const outerR = R * 1.92;
  const clampedDepth = Math.max(0.35, Math.min(1.08, strokeDepth));
  const targetFloor = Math.max(0.0, (1.0 - Math.min(1.0, clampedDepth)) * 0.22);

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const minX = Math.max(1, Math.floor(cx - outerR));
    const maxX = Math.min(SIM_W - 2, Math.ceil(cx + outerR));
    const minY = Math.max(1, Math.floor(cy - outerR));
    const maxY = Math.min(SIM_H - 2, Math.ceil(cy + outerR));

    for (let py = minY; py <= maxY; py++) {
      const oy = py - cy;
      const row = py * SIM_W;
      for (let px = minX; px <= maxX; px++) {
        const ox = px - cx;
        const dRaw = Math.hypot(ox, oy);
        const edgeNoise = (valueNoise2D(px * 0.18 + 1.3 + seedOffset, py * 0.18 + 4.7) - 0.5) * 0.28;
        const localR = R * (1 + edgeNoise * 0.36);
        if (dRaw > outerR) continue;
        const i = row + px;

        if (dRaw <= localR) {
          const u = dRaw / Math.max(localR, 1);
          const profile = Math.pow(1 - u * u, 1.18);
          const striation = Math.sin((ox * nx + oy * ny) * 0.95) * 0.024 * (1 - u * 0.6);
          const residual = valueNoise2D(px * 0.28 + seedOffset, py * 0.28) * 0.045;
          const target =
            targetFloor +
            (1 - profile) * 0.28 +
            Math.max(0, striation) +
            residual * (1 - profile * 0.65);
          if (h[i] > target) {
            const carved = (h[i] - target) * (0.5 + 0.4 * profile);
            h[i] = Math.max(0.0, h[i] - carved);
            p[i] = Math.min(1.0, p[i] + profile * 0.58);
            b[i] = Math.max(0.0, b[i] - profile * 0.45);
          }
        } else {
          const v = Math.min(1, (dRaw - localR) / Math.max(outerR - localR, 1));
          const ridge = Math.sin(v * Math.PI) * (1 - v * 0.32);
          const sideBias = Math.abs((ox * nx + oy * ny) / Math.max(dRaw, 0.001));
          const bowBias = Math.max(0, (ox * tx + oy * ty) / Math.max(dRaw, 0.001)) * 0.46;
          const clump = 0.48 + fbm2D(px * 0.14 + 6.1 + seedOffset, py * 0.14 + 2.3) * 1.25;
          const deposit =
            ridge *
            (0.55 * sideBias + bowBias + 0.14) *
            bermGain *
            0.125 *
            clampedDepth *
            clump *
            depositScale;
          if (deposit > 0.001) {
            h[i] = Math.min(1.0, h[i] + deposit);
            b[i] = Math.min(1.0, b[i] + deposit * 5.0);
          }
        }
      }
    }
  }
}

function generateTextMask(text: string): Float32Array {
  const mask = new Float32Array(SIM_SIZE);
  const trimmed = text.trim();
  if (!trimmed || typeof document === "undefined") return mask;

  const canvas = document.createElement("canvas");
  canvas.width = SIM_W;
  canvas.height = SIM_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return mask;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, SIM_W, SIM_H);

  // Choose bold readable size scaled cleanly to simulation grid
  const len = Math.max(1, trimmed.length);
  const maxPx = len <= 4 ? 132 : len <= 6 ? 98 : 74;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${maxPx}px "Inter", "Geist", system-ui, -apple-system, sans-serif`;

  // Ensure text fits comfortably inside width
  const measured = ctx.measureText(trimmed).width;
  const targetMaxW = SIM_W * 0.78;
  const fontSize = measured > targetMaxW ? Math.floor((maxPx * targetMaxW) / measured) : maxPx;
  ctx.font = `800 ${fontSize}px "Inter", "Geist", system-ui, -apple-system, sans-serif`;

  // Soft beveled stamp via layered blurs so trench edges slope organically
  ctx.save();
  ctx.filter = "blur(3.6px)";
  ctx.fillText(trimmed, SIM_W * 0.5, SIM_H * 0.5);
  ctx.restore();
  ctx.save();
  ctx.filter = "blur(1.4px)";
  ctx.fillText(trimmed, SIM_W * 0.5, SIM_H * 0.5);
  ctx.restore();

  const img = ctx.getImageData(0, 0, SIM_W, SIM_H).data;
  for (let i = 0; i < SIM_SIZE; i++) {
    mask[i] = img[i * 4] / 255;
  }
  return mask;
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uField;
uniform vec2 uResolution;
uniform vec2 uTexel;
uniform vec3 uSunDir;
uniform float uLightIntensity;
uniform float uTime;
uniform int uVariant; // 0 snow, 1 dust, 2 sand

uniform vec3 uHighColor;
uniform vec3 uMidColor;
uniform vec3 uShadowColor;
uniform vec3 uFloorBase;
uniform vec3 uFloorAccent;
uniform vec3 uSparkleColor;
uniform float uSparkleStrength;
uniform float uGrainScale;
uniform float uGrainStrength;
uniform vec3 uScatterColor;
uniform float uScatterStrength;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.04 + 17.3;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  // Flip Y so canvas top-left matches pointer coordinates cleanly
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec4 f = texture(uField, uv);
  float h = f.r;
  float packedMask = f.g;
  float berm = f.b;
  float staticSeed = f.a;

  // High-frequency granular micro-relief + clumpy powder clusters
  vec2 gUv = uv * aspect * uGrainScale;
  float clod = fbm(uv * aspect * 38.0 + 3.1) - 0.5;
  float micro1 = vnoise(gUv);
  float micro2 = vnoise(gUv * 2.6 + 11.4);
  float micro = (micro1 * 0.55 + micro2 * 0.45) - 0.5;
  float coarse = fbm(uv * aspect * 11.0 + 7.2) - 0.5;
  float macroDrift = fbm(uv * aspect * 2.6 + 1.9) - 0.5;

  // Asymmetric wind-blown sand ripples on undisturbed desert/beach areas
  float ripple = 0.0;
  float rippleSlope = 0.0;
  if (uVariant == 2) {
    float rCoord = uv.x * 22.0 + uv.y * 46.0 + coarse * 4.2 + macroDrift * 2.6;
    float s = sin(rCoord);
    float asym = s + 0.34 * sin(2.0 * rCoord - 0.65);
    float maskR = smoothstep(0.28, 0.62, h);
    ripple = (asym * 0.5 + 0.5) * 0.036 * maskR;
    rippleSlope = (cos(rCoord) + 0.68 * cos(2.0 * rCoord - 0.65)) * 0.24 * maskR;
  }

  // Smooth central-difference surface normal from heightfield
  vec2 dx = vec2(uTexel.x * 1.65, 0.0);
  vec2 dy = vec2(0.0, uTexel.y * 1.65);
  float hL = texture(uField, uv - dx).r;
  float hR = texture(uField, uv + dx).r;
  float hU = texture(uField, uv - dy).r;
  float hD = texture(uField, uv + dy).r;

  float heightScale = uVariant == 0 ? 9.6 : (uVariant == 1 ? 8.0 : 9.4);
  vec2 grad = vec2(hL - hR, hU - hD) * heightScale;

  // Clumpy granular normal perturbation (breaks up smooth tube edges on berms!)
  float grainAmp = (0.16 + berm * 0.52 + packedMask * 0.22) * uGrainStrength;
  float clodX = fbm(uv * aspect * 46.0 + vec2(0.22, 0.0)) - fbm(uv * aspect * 46.0 - vec2(0.22, 0.0));
  float clodY = fbm(uv * aspect * 46.0 + vec2(0.0, 0.22)) - fbm(uv * aspect * 46.0 - vec2(0.0, 0.22));
  float gX = vnoise(gUv + vec2(0.6, 0.0)) - micro1;
  float gY = vnoise(gUv + vec2(0.0, 0.6)) - micro1;
  vec2 microGrad = vec2(gX, gY) * grainAmp * 6.0 + vec2(clodX, clodY) * (0.45 + berm * 1.85);

  // Subtle broad wind-drift curvature across the whole floor
  microGrad += vec2(
    (fbm(uv * aspect * 3.0 + vec2(0.08, 0.0)) - fbm(uv * aspect * 3.0 - vec2(0.08, 0.0))),
    (fbm(uv * aspect * 3.0 + vec2(0.0, 0.08)) - fbm(uv * aspect * 3.0 - vec2(0.0, 0.08)))
  ) * 1.45;

  if (uVariant == 2) {
    microGrad += vec2(rippleSlope * 0.44, rippleSlope * 0.90);
  }

  vec3 N = normalize(vec3(grad.x + microGrad.x, grad.y + microGrad.y, 1.0));
  vec3 L = normalize(vec3(uSunDir.x, uSunDir.y, uSunDir.z));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  // Soft 6-tap directional heightfield self-shadowing inside trenches & behind berms
  float shadow = 1.0;
  vec2 stepUv = normalize(L.xy + 1e-4) * vec2(uTexel.x * 4.2, uTexel.y * 4.2);
  float rayH = h + ripple;
  for (int i = 1; i <= 6; i++) {
    float fi = float(i);
    float sH = texture(uField, uv + stepUv * fi).r;
    float expected = rayH + fi * (L.z * 0.068);
    float occ = (sH - expected) * (4.4 - fi * 0.38);
    shadow = min(shadow, 1.0 - clamp(occ, 0.0, 0.72));
  }
  shadow = mix(0.32, 1.0, shadow);

  // Local concavity ambient occlusion (soft natural darkening in carved floors)
  float avgNeighbor = (hL + hR + hU + hD) * 0.25;
  float cavity = clamp((avgNeighbor - h) * 7.8, 0.0, 1.0);
  float ao = 1.0 - cavity * 0.42;

  // Powdery organic floor-reveal boundary broken up by clump + grain noise
  float edgeNoise = clod * 0.16 + micro * 0.10;
  float coverEdge = uVariant == 1 ? 0.23 : 0.19;
  float cover = smoothstep(0.03, coverEdge + 0.16 + edgeNoise, h);

  // --- Bare floor underneath (revealed inside 2027 & finger trenches) ---
  float floorTex = fbm(uv * aspect * 24.0);
  float floorFine = vnoise(uv * aspect * 110.0);
  vec3 floorCol = mix(uFloorBase, uFloorAccent, floorTex * 0.70 + floorFine * 0.30);
  if (uVariant == 0) {
    // Subtle dark frosted stone with fine residual snow dust clinging in crevices
    float frostDust = smoothstep(0.38, 0.85, fbm(uv * aspect * 52.0)) * (0.28 + (1.0 - cover) * 0.12);
    floorCol = mix(floorCol, vec3(0.56, 0.62, 0.70), frostDust * 0.20);
    float wetSpec = pow(max(dot(N, H), 1e-4), 42.0) * 0.20;
    floorCol += vec3(0.76, 0.82, 0.90) * wetSpec * shadow;
  } else if (uVariant == 1) {
    float brushed = sin((uv.x * 180.0 + floorTex * 4.5)) * 0.012;
    float darkSpec = pow(max(dot(N, H), 1e-4), 28.0) * 0.09;
    floorCol += brushed + vec3(0.76, 0.73, 0.68) * darkSpec * shadow;
  } else {
    float slab = smoothstep(0.42, 0.64, fbm(uv * aspect * 34.0));
    floorCol = mix(floorCol, uFloorAccent * 1.18, slab * 0.36);
    float sandSpec = pow(max(dot(N, H), 1e-4), 24.0) * 0.10;
    floorCol += vec3(0.95, 0.78, 0.56) * sandSpec * shadow;
  }

  // --- Granular cover shading (snow / dust / sand) ---
  // Wrap diffuse for velvety matte powder feel (no plastic sheen!)
  float wrap = uVariant == 0 ? 0.56 : (uVariant == 1 ? 0.38 : 0.42);
  float diff = clamp((dot(N, L) + wrap) / (1.0 + wrap), 0.0, 1.0);

  // Restrained physical subsurface bounce (prevents glowing cyan outlines)
  float scatter = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.8) * (0.15 + berm * 0.45) * uScatterStrength;
  float bermLift = clamp(berm * 0.18 + (h - 0.72) * 0.46 + macroDrift * 0.18, -0.08, 0.20);

  float lum = diff * shadow * ao;
  vec3 coverCol = mix(uShadowColor, uMidColor, smoothstep(0.10, 0.60, lum));
  coverCol = mix(coverCol, uHighColor, smoothstep(0.56, 1.02, lum + bermLift * 0.55));

  // Cool daylight sky-fill ONLY inside cast shadows (natural outdoor snow!)
  float skyFill = (1.0 - shadow * 0.85) * (0.35 + cavity * 0.5);
  coverCol = mix(coverCol, uScatterColor, skyFill * (uVariant == 0 ? 0.12 : 0.06));
  coverCol += uScatterColor * scatter * shadow;

  // Granular clod + micro albedo variation (rich matte texture everywhere)
  coverCol *= 1.0 + micro * (0.10 + berm * 0.09) * uGrainStrength + clod * (0.06 + berm * 0.07) + coarse * 0.04;
  // Slightly darker compacted trench wall/pressed bottom rim
  coverCol = mix(coverCol, coverCol * 0.80, packedMask * 0.22 * (1.0 - berm * 0.65));

  // Pinpoint crystalline diamond glints (snow ice / desert quartz)
  if (uSparkleStrength > 0.01) {
    vec2 cell = floor(uv * aspect * (uVariant == 0 ? 430.0 : 480.0));
    float sRand = hash21(cell + floor(staticSeed * 19.0));
    float sGate = smoothstep(0.992, 0.9996, sRand);
    float tw = 0.52 + 0.48 * sin(uTime * 1.7 + sRand * 107.0 + N.x * 11.0 + N.y * 8.0);
    float glint = sGate * tw * (0.35 + shadow * 0.65) * (0.65 + berm * 0.85) * smoothstep(0.22, 0.65, h);
    coverCol += uSparkleColor * glint * uSparkleStrength * (uVariant == 0 ? 1.05 : 0.72);
  }

  vec3 col = mix(floorCol, coverCol, cover);

  // Subtle sunlight contrast & gentle corner vignette
  col *= (0.87 + 0.19 * uLightIntensity);
  vec2 vigUv = uv * 2.0 - 1.0;
  float vig = 1.0 - dot(vigUv * vec2(0.74, 0.84), vigUv * vec2(0.74, 0.84)) * 0.20;
  col *= clamp(vig, 0.74, 1.03);

  // Gentle highlight rolloff so sunlit snow retains soft powdery curvature
  col = col / (1.0 + col * 0.12);
  col = mix(col, pow(max(col, vec3(0.0)), vec3(0.97)), 0.35);

  // Anti-banding dither
  col += (hash21(gl_FragCoord.xy) - 0.5) * (1.3 / 255.0);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  alt: boolean;
  driftPhase: number;
  isBurst: boolean;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function DriftCanvas({
  variant = "snow",
  text = "2027",
  brushSize = 18,
  depth = 0.88,
  coverThickness = 0.78,
  lightAngle = 318,
  lightIntensity = 1.05,
  ambientParticles = true,
  preserveTextOnReset = true,
  showControls = true,
  showClearButton = true,
  maxDpr = 1.75,
  onStormChange,
  ref,
  paused = false,
  previewMode = false,
  textXRatio = 0.5,
  textYRatio = 0.48,
  digitScale = 1,
  controlsClassName,
  className,
  style,
}: DriftCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const glCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const onStormChangeRef = React.useRef(onStormChange);
  React.useEffect(() => {
    onStormChangeRef.current = onStormChange;
  }, [onStormChange]);

  const [isStorming, setIsStorming] = React.useState(false);
  const [dirtyKey, setDirtyKey] = React.useState<string | null>(null);
  const [webglReady, setWebglReady] = React.useState(true);
  const resetKey = `${variant}:${text}:${coverThickness}:${textXRatio}:${textYRatio}:${digitScale}`;
  const hasUserMarks = dirtyKey === resetKey;

  // Persistent CPU simulation buffers
  const heightRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const packedRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const bermRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const seedRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const baseHeightRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const basePackedRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const baseBermRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const tempHeightRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const uploadBufRef = React.useRef<Uint8Array>(new Uint8Array(SIM_SIZE * 4));
  const textMaskRef = React.useRef<Float32Array>(new Float32Array(SIM_SIZE));
  const dirtyRef = React.useRef<boolean>(true);
  const isDrawingRef = React.useRef<boolean>(false);
  const lastPtRef = React.useRef<{ x: number; y: number } | null>(null);
  const stormRef = React.useRef<{
    active: boolean;
    mode: "reset" | "clear";
    progress: number;
    prevProgress: number;
  }>({ active: false, mode: "reset", progress: 0, prevProgress: 0 });
  const particlesRef = React.useRef<Particle[]>([]);
  const settleFramesRef = React.useRef<number>(0);

  const cfg = DRIFT_MATERIALS[variant];

  // Build natural drifted base terrain + physically finger-carved 2027 (with displaced side berms)
  const buildBaseTerrain = React.useCallback(
    (
      v: DriftVariant,
      thickness: number,
      etchText: string,
      includeText: boolean,
      yCenter = textYRatio,
      scaleMult = digitScale,
      xCenter = textXRatio
    ) => {
      const m = DRIFT_MATERIALS[v];
      const base = baseHeightRef.current;
      const basePacked = basePackedRef.current;
      const baseBerm = baseBermRef.current;
      const seed = seedRef.current;
      const trimmed = etchText.trim();
      const useFingerGlyphs = includeText && trimmed.length > 0 && /^[0-9 ]+$/.test(trimmed);
      const mask =
        includeText && trimmed.length > 0 && !useFingerGlyphs
          ? generateTextMask(etchText)
          : new Float32Array(SIM_SIZE);
      textMaskRef.current = mask;

      basePacked.fill(0);
      baseBerm.fill(0);

      const phaseOffset = v === "snow" ? 1.2 : v === "dust" ? 4.7 : 8.3;
      const baseLevel = Math.max(0.45, Math.min(0.88, thickness * 0.96));

      for (let y = 0; y < SIM_H; y++) {
        const ny = y / SIM_H;
        for (let x = 0; x < SIM_W; x++) {
          const nx = x / SIM_W;
          const idx = y * SIM_W + x;

          // Macro natural floor drift undulations
          const drift =
            (fbm2D(nx * m.rippleFreq + phaseOffset, ny * (m.rippleFreq * 0.65) + 2.1) - 0.5) *
            m.rippleStrength *
            2.4;
          const broadMound =
            Math.sin(nx * Math.PI * 1.4 + phaseOffset) *
            Math.cos(ny * Math.PI * 1.2) *
            0.038;

          let h = Math.max(0.32, Math.min(0.88, baseLevel + drift + broadMound));

          // Non-digit fallback: domain-warped font mask etched down to floor
          if (includeText && !useFingerGlyphs && trimmed.length > 0) {
            const wx = Math.round(x + (fbm2D(x * 0.045 + phaseOffset, y * 0.045 + 1.3) - 0.5) * 4.2);
            const wy = Math.round(y + (fbm2D(x * 0.045 + 5.7, y * 0.045 + phaseOffset) - 0.5) * 4.2);
            const sx = Math.max(0, Math.min(SIM_W - 1, wx));
            const sy = Math.max(0, Math.min(SIM_H - 1, wy));
            const rawTm = mask[sy * SIM_W + sx];
            if (rawTm > 0.01) {
              const crumble = (fbm2D(x * 0.16 + 2.4, y * 0.16 + 8.1) - 0.5) * 0.24;
              const tm = Math.max(0, Math.min(1, rawTm + crumble * (1 - rawTm * 0.55)));
              const residual = valueNoise2D(x * 0.14 + phaseOffset, y * 0.14) * 0.07;
              h = Math.max(0.0, Math.min(h, h * (1.0 - Math.pow(tm, 0.78) * 0.96) + residual * tm));
              basePacked[idx] = Math.min(1, tm * 0.85);
            }
          }
          base[idx] = h;
          seed[idx] = hash2(x * 0.73 + phaseOffset, y * 0.73);
        }
      }

      if (useFingerGlyphs) {
        // Literally trace digits (e.g. "2027") with the exact finger-carving physics engine!
        const chars = trimmed.split("");
        const count = chars.length;
        const digitAspect = 0.6;
        const clampedScale = Math.max(0.3, Math.min(1.25, scaleMult));
        const maxBlockW = SIM_W * 0.76 * clampedScale;
        const maxDigitH = SIM_H * 0.48 * clampedScale;
        const gapRatio = 0.28;
        const units = count + Math.max(0, count - 1) * gapRatio;
        const digitW = Math.min(maxDigitH * digitAspect, maxBlockW / units);
        const digitH = Math.min(maxDigitH, digitW / digitAspect);
        const gap = digitW * gapRatio;
        const totalW = count * digitW + Math.max(0, count - 1) * gap;
        const clampedX = Math.max(0.2, Math.min(0.8, xCenter));
        const startX = Math.max(6, Math.min(SIM_W - totalW - 6, SIM_W * clampedX - totalW * 0.5));
        const clampedY = Math.max(0.2, Math.min(0.8, yCenter));
        const startY = SIM_H * clampedY - digitH * 0.5;
        const fingerR = Math.max(6.8, Math.min(13.2, digitW * 0.165));

        chars.forEach((ch, ci) => {
          const strokes = DIGIT_STROKES[ch];
          if (!strokes) return;
          // Distinct organic per-digit tilt, baseline jitter, and wobble so repeated digits (2, 2) look handwritten
          const tilt = (hash2(ci * 3.7 + 1.1, phaseOffset) - 0.5) * 0.06;
          const yShift = (hash2(ci * 5.3 + 2.4, phaseOffset) - 0.5) * 5.5;
          const hScale = 0.96 + hash2(ci * 2.1 + 9.2, phaseOffset) * 0.08;
          const boxX = startX + ci * (digitW + gap);
          const boxY = startY + yShift + digitH * (1 - hScale) * 0.5;
          const boxH = digitH * hScale;

          strokes.forEach((rawPts, si) => {
            const pts = sampleCatmullRom(rawPts, 5);
            const mapped: Array<[number, number]> = pts.map(([u, w], pi) => {
              const wobbleX = (valueNoise2D(pi * 0.42 + ci * 4.1 + si * 7.3, phaseOffset) - 0.5) * 2.8;
              const wobbleY = (valueNoise2D(pi * 0.42 + ci * 2.9 + si * 3.7, phaseOffset + 5.2) - 0.5) * 2.6;
              const cxLocal = u - 0.5;
              const cyLocal = w - 0.5;
              const rotX = cxLocal - cyLocal * tilt;
              const rotY = cyLocal + cxLocal * tilt;
              return [
                boxX + (rotX + 0.5) * digitW + wobbleX,
                boxY + (rotY + 0.5) * boxH + wobbleY,
              ];
            });

            for (let k = 0; k < mapped.length - 1; k++) {
              const t = k / Math.max(1, mapped.length - 2);
              // Natural finger pressure: gentle press-in, deeper sweep, firm fingertip stop at end
              const endDimple = t > 0.88 ? (t - 0.88) / 0.12 : 0;
              const strokeDepth = 0.90 + Math.sin(t * Math.PI) * 0.08 + endDimple * 0.14;
              const r = fingerR * (0.94 + Math.sin(t * Math.PI) * 0.08 + endDimple * 0.08);
              stampCarveSegment(
                base,
                basePacked,
                baseBerm,
                mapped[k][0],
                mapped[k][1],
                mapped[k + 1][0],
                mapped[k + 1][1],
                r,
                strokeDepth,
                m.bermGain,
                ci * 11.3 + si * 5.7,
                0.76
              );
            }
          });
        });

        // Apply subtle natural gravity slumping so pushed-up berms settle physically
        const passes = Math.max(1, m.slumpPasses);
        for (let pIdx = 0; pIdx < passes; pIdx++) {
          slumpHeightfield(base, tempHeightRef.current, m.slumpRate);
        }
      } else if (includeText && trimmed.length > 0) {
        // Heavier displaced clumpy banks around non-digit custom words too
        for (let y = 6; y < SIM_H - 6; y++) {
          for (let x = 6; x < SIM_W - 6; x++) {
            const idx = y * SIM_W + x;
            const tm = mask[idx];
            if (tm > 0.20) continue;
            const inner =
              (mask[idx - 3] + mask[idx + 3] + mask[idx - SIM_W * 3] + mask[idx + SIM_W * 3] +
                mask[idx - SIM_W * 3 - 3] + mask[idx - SIM_W * 3 + 3] + mask[idx + SIM_W * 3 - 3] + mask[idx + SIM_W * 3 + 3]) *
              0.125;
            const outer =
              (mask[idx - 6] + mask[idx + 6] + mask[idx - SIM_W * 6] + mask[idx + SIM_W * 6] +
                mask[idx - SIM_W * 4 - 4] + mask[idx - SIM_W * 4 + 4] + mask[idx + SIM_W * 4 - 4] + mask[idx + SIM_W * 4 + 4]) *
              0.125;
            const bank = inner * 0.68 + outer * 0.44;
            if (bank > 0.05) {
              const clump = 0.52 + fbm2D(x * 0.13 + phaseOffset, y * 0.13 + 3.7) * 1.3;
              const add = bank * m.bermGain * 0.52 * clump;
              base[idx] = Math.min(0.99, base[idx] + add);
              baseBerm[idx] = Math.min(1, add * 5.2);
            }
          }
        }
        slumpHeightfield(base, tempHeightRef.current, m.slumpRate);
      }
    },
    [digitScale, textXRatio, textYRatio]
  );

  const applyTerrainImmediate = React.useCallback(
    (includeText: boolean) => {
      buildBaseTerrain(variant, coverThickness, text, includeText, textYRatio, digitScale, textXRatio);
      heightRef.current.set(baseHeightRef.current);
      packedRef.current.set(basePackedRef.current);
      bermRef.current.set(baseBermRef.current);
      dirtyRef.current = true;
    },
    [buildBaseTerrain, coverThickness, digitScale, text, textXRatio, textYRatio, variant]
  );

  // One gravity slumping pass for realistic granular angle-of-repose settling (especially sand/dust)
  const runSlumpPass = React.useCallback((rate: number) => {
    slumpHeightfield(heightRef.current, tempHeightRef.current, rate);
    dirtyRef.current = true;
  }, []);

  // Stamp a displaced finger-trench segment with mass-conserving lateral berms + forward bow mound
  const carveStroke = React.useCallback(
    (x0: number, y0: number, x1: number, y1: number) => {
      const m = DRIFT_MATERIALS[variant];
      stampCarveSegment(
        heightRef.current,
        packedRef.current,
        bermRef.current,
        x0,
        y0,
        x1,
        y1,
        brushSize,
        depth,
        m.bermGain,
        0,
        1
      );

      if (m.slumpPasses > 0) {
        settleFramesRef.current = Math.max(settleFramesRef.current, m.slumpPasses + 2);
      }
      dirtyRef.current = true;
    },
    [brushSize, depth, variant]
  );

  // Trigger dramatic wind-swept storm reset (or smooth blank clear)
  const triggerStorm = React.useCallback(
    (mode: "reset" | "clear") => {
      const includeText = mode === "reset" ? preserveTextOnReset : false;
      buildBaseTerrain(variant, coverThickness, text, includeText);

      if (prefersReducedMotion || previewMode) {
        applyTerrainImmediate(includeText);
        setDirtyKey(null);
        return;
      }

      stormRef.current = { active: true, mode, progress: 0, prevProgress: 0 };
      setIsStorming(true);
      onStormChangeRef.current?.(true);
      setDirtyKey(null);

      // Seed swirling storm burst particles
      const m = DRIFT_MATERIALS[variant];
      const next: Particle[] = particlesRef.current.slice(0, 60);
      for (let i = 0; i < m.stormCount; i++) {
        next.push({
          x: -0.25 + Math.random() * 1.15,
          y: Math.random(),
          vx: m.stormWindX * (0.55 + Math.random() * 0.85),
          vy: m.stormWindY * (0.4 + Math.random() * 0.9) + (Math.random() - 0.5) * 0.18,
          size: variant === "snow" ? 1.6 + Math.random() * 3.8 : 1.0 + Math.random() * 2.4,
          alpha: 0.45 + Math.random() * 0.5,
          life: 0,
          maxLife: 1.4 + Math.random() * 1.2,
          alt: Math.random() > 0.5,
          driftPhase: Math.random() * Math.PI * 2,
          isBurst: true,
        });
      }
      particlesRef.current = next;
    },
    [applyTerrainImmediate, buildBaseTerrain, coverThickness, prefersReducedMotion, preserveTextOnReset, previewMode, text, variant]
  );

  React.useImperativeHandle(
    ref,
    () => ({
      storm: () => triggerStorm("reset"),
      clear: () => triggerStorm("clear"),
    }),
    [triggerStorm]
  );

  // Emit kicked-up material particles at pointer drag position
  const spawnDragBurst = React.useCallback(
    (nx: number, ny: number, vx: number, vy: number) => {
      if (prefersReducedMotion || previewMode || paused) return;
      const list = particlesRef.current;
      const count = variant === "snow" ? 5 : variant === "dust" ? 6 : 4;
      for (let i = 0; i < count; i++) {
        if (list.length > 460) break;
        list.push({
          x: nx + (Math.random() - 0.5) * 0.02,
          y: ny + (Math.random() - 0.5) * 0.02,
          vx: vx * 0.35 + (Math.random() - 0.5) * 0.24,
          vy: vy * 0.35 + (Math.random() - 0.5) * 0.18 - 0.04,
          size: variant === "snow" ? 1.4 + Math.random() * 2.6 : 0.9 + Math.random() * 1.8,
          alpha: variant === "dust" ? 0.55 : 0.8,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.42,
          alt: Math.random() > 0.5,
          driftPhase: Math.random() * Math.PI * 2,
          isBurst: true,
        });
      }
    },
    [paused, prefersReducedMotion, previewMode, variant]
  );

  // Initialize terrain cleanly on mount or variant/text/thickness change
  React.useEffect(() => {
    stormRef.current.active = false;
    applyTerrainImmediate(true);
    // Reset ambient particles to match new material
    const m = DRIFT_MATERIALS[variant];
    const seedParticles: Particle[] = [];
    if (ambientParticles && !previewMode && !paused && !prefersReducedMotion) {
      for (let i = 0; i < m.ambientCount; i++) {
        seedParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: 0.04 * m.particleSpeed + Math.random() * 0.05,
          vy: (variant === "snow" ? 0.095 : variant === "dust" ? 0.025 : 0.045) + Math.random() * 0.06,
          size: variant === "snow" ? 0.75 + Math.random() * 1.35 : 0.65 + Math.random() * 1.1,
          alpha: variant === "snow" ? 0.18 + Math.random() * 0.28 : 0.2 + Math.random() * 0.26,
          life: 0,
          maxLife: 999,
          alt: Math.random() > 0.55,
          driftPhase: Math.random() * Math.PI * 2,
          isBurst: false,
        });
      }
    }
    particlesRef.current = seedParticles;
  }, [ambientParticles, applyTerrainImmediate, paused, prefersReducedMotion, previewMode, variant]);

  // Keep latest render params in a ref so the WebGL loop never recreates its context
  const paramsRef = React.useRef({
    variant,
    lightAngle,
    lightIntensity,
    ambientParticles,
    maxDpr,
    paused,
    previewMode,
    prefersReducedMotion,
  });
  React.useEffect(() => {
    paramsRef.current = {
      variant,
      lightAngle,
      lightIntensity,
      ambientParticles,
      maxDpr,
      paused,
      previewMode,
      prefersReducedMotion,
    };
  }, [ambientParticles, lightAngle, lightIntensity, maxDpr, paused, prefersReducedMotion, previewMode, variant]);

  // Main WebGL2 renderer + storm sweep + 2D particle overlay
  React.useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const container = containerRef.current;
    if (!glCanvas || !fxCanvas || !container) return;

    const gl = glCanvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglReady(false);
      gl.deleteProgram(prog);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIM_W, SIM_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    const locs = {
      uField: gl.getUniformLocation(prog, "uField"),
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uTexel: gl.getUniformLocation(prog, "uTexel"),
      uSunDir: gl.getUniformLocation(prog, "uSunDir"),
      uLightIntensity: gl.getUniformLocation(prog, "uLightIntensity"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uVariant: gl.getUniformLocation(prog, "uVariant"),
      uHighColor: gl.getUniformLocation(prog, "uHighColor"),
      uMidColor: gl.getUniformLocation(prog, "uMidColor"),
      uShadowColor: gl.getUniformLocation(prog, "uShadowColor"),
      uFloorBase: gl.getUniformLocation(prog, "uFloorBase"),
      uFloorAccent: gl.getUniformLocation(prog, "uFloorAccent"),
      uSparkleColor: gl.getUniformLocation(prog, "uSparkleColor"),
      uSparkleStrength: gl.getUniformLocation(prog, "uSparkleStrength"),
      uGrainScale: gl.getUniformLocation(prog, "uGrainScale"),
      uGrainStrength: gl.getUniformLocation(prog, "uGrainStrength"),
      uScatterColor: gl.getUniformLocation(prog, "uScatterColor"),
      uScatterStrength: gl.getUniformLocation(prog, "uScatterStrength"),
    };

    gl.useProgram(prog);
    gl.uniform1i(locs.uField, 0);
    gl.uniform2f(locs.uTexel, 1 / SIM_W, 1 / SIM_H);

    const fxCtx = fxCanvas.getContext("2d");

    let cssW = 1;
    let cssH = 1;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width));
      cssH = Math.max(1, Math.round(rect.height));
      const p = paramsRef.current;
      const dpr = p.previewMode ? 1 : Math.min(window.devicePixelRatio || 1, p.maxDpr);
      const glW = Math.max(1, Math.round(cssW * dpr));
      const glH = Math.max(1, Math.round(cssH * dpr));
      if (glCanvas.width !== glW || glCanvas.height !== glH) {
        glCanvas.width = glW;
        glCanvas.height = glH;
      }
      if (fxCanvas.width !== cssW || fxCanvas.height !== cssH) {
        fxCanvas.width = cssW;
        fxCanvas.height = cssH;
      }
      dirtyRef.current = true;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const uploadField = () => {
      const buf = uploadBufRef.current;
      const h = heightRef.current;
      const p = packedRef.current;
      const b = bermRef.current;
      const s = seedRef.current;
      for (let i = 0; i < SIM_SIZE; i++) {
        const j = i * 4;
        buf[j] = Math.max(0, Math.min(255, Math.round(h[i] * 255)));
        buf[j + 1] = Math.max(0, Math.min(255, Math.round(p[i] * 255)));
        buf[j + 2] = Math.max(0, Math.min(255, Math.round(b[i] * 255)));
        buf[j + 3] = Math.max(0, Math.min(255, Math.round(s[i] * 255)));
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SIM_W, SIM_H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      dirtyRef.current = false;
    };

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let rafId = 0;
    let lastNow = performance.now();
    let lastGlDraw = 0;
    let elapsed = 0;
    let staticRendered = false;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const pr = paramsRef.current;
      const m = DRIFT_MATERIALS[pr.variant];

      // Handle storm sweep refilling terrain diagonally left-to-right!
      const storm = stormRef.current;
      if (storm.active) {
        storm.prevProgress = storm.progress;
        storm.progress = Math.min(1, storm.progress + dt * 0.56);
        const front = storm.progress * 1.64;
        const soft = 0.36;
        const h = heightRef.current;
        const pArr = packedRef.current;
        const bArr = bermRef.current;
        const base = baseHeightRef.current;
        const baseP = basePackedRef.current;
        const baseB = baseBermRef.current;

        for (let y = 0; y < SIM_H; y++) {
          const ny = y / SIM_H;
          const row = y * SIM_W;
          for (let x = 0; x < SIM_W; x++) {
            const nx = x / SIM_W;
            const turb = (fbm2D(nx * 5.2 + storm.progress * 2.2, ny * 6.8 + 1.9) - 0.5) * 0.30;
            const diag = nx + ny * 0.34 + turb;
            if (diag < front + soft) {
              const i = row + x;
              const blend = Math.max(0, Math.min(1, (front + soft - diag) / soft));
              const rate = 1 - Math.exp(-(4.2 + blend * 11.2) * dt);
              h[i] += (base[i] - h[i]) * rate;
              pArr[i] += (baseP[i] - pArr[i]) * rate;
              bArr[i] += (baseB[i] - bArr[i]) * rate;
            }
          }
        }
        dirtyRef.current = true;

        if (storm.progress >= 1) {
          storm.active = false;
          // Lock cleanly onto the pristine finger-carved target terrain (with berms!)
          h.set(base);
          pArr.set(baseP);
          bArr.set(baseB);
          setIsStorming(false);
          onStormChangeRef.current?.(false);
        }
      } else if (settleFramesRef.current > 0) {
        runSlumpPass(m.slumpRate);
        settleFramesRef.current -= 1;
      }

      const isStaticMode = pr.previewMode || pr.paused;
      if (isStaticMode && staticRendered && !dirtyRef.current) {
        return;
      }

      if (!pr.prefersReducedMotion && !isStaticMode) {
        elapsed += dt;
      }

      const shouldDrawGl =
        isStaticMode ||
        dirtyRef.current ||
        storm.active ||
        settleFramesRef.current > 0 ||
        now - lastGlDraw >= 1000 / 24;

      if (dirtyRef.current) {
        uploadField();
      }

      if (shouldDrawGl) {
        // Draw WebGL2 surface
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.useProgram(prog);
        const rad = (pr.lightAngle * Math.PI) / 180;
        gl.uniform2f(locs.uResolution, glCanvas.width, glCanvas.height);
        gl.uniform3f(locs.uSunDir, Math.cos(rad) * 0.86, Math.sin(rad) * 0.86, 0.44);
        gl.uniform1f(locs.uLightIntensity, pr.lightIntensity);
        gl.uniform1f(locs.uTime, elapsed);
        gl.uniform1i(locs.uVariant, pr.variant === "snow" ? 0 : pr.variant === "dust" ? 1 : 2);
        gl.uniform3f(locs.uHighColor, m.snowHigh[0], m.snowHigh[1], m.snowHigh[2]);
        gl.uniform3f(locs.uMidColor, m.snowMid[0], m.snowMid[1], m.snowMid[2]);
        gl.uniform3f(locs.uShadowColor, m.snowShadow[0], m.snowShadow[1], m.snowShadow[2]);
        gl.uniform3f(locs.uFloorBase, m.floorBase[0], m.floorBase[1], m.floorBase[2]);
        gl.uniform3f(locs.uFloorAccent, m.floorAccent[0], m.floorAccent[1], m.floorAccent[2]);
        gl.uniform3f(locs.uSparkleColor, m.sparkleColor[0], m.sparkleColor[1], m.sparkleColor[2]);
        gl.uniform1f(locs.uSparkleStrength, m.sparkleStrength);
        gl.uniform1f(locs.uGrainScale, m.grainScale);
        gl.uniform1f(locs.uGrainStrength, m.grainStrength);
        gl.uniform3f(locs.uScatterColor, m.scatterColor[0], m.scatterColor[1], m.scatterColor[2]);
        gl.uniform1f(locs.uScatterStrength, m.scatterStrength);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        lastGlDraw = now;
      }

      // Draw 2D ambient / drag-burst / storm overlay particles
      if (fxCtx) {
        fxCtx.clearRect(0, 0, cssW, cssH);
        if (!isStaticMode && !pr.prefersReducedMotion) {
          // Billowing diagonal storm veil during reset
          if (storm.active) {
            const p = storm.progress;
            const veilX = (p * 1.64 - 0.18) * cssW;
            const grad = fxCtx.createLinearGradient(veilX - 280, -40, veilX + 240, 120);
            const tint =
              pr.variant === "snow"
                ? "242, 247, 255"
                : pr.variant === "dust"
                  ? "172, 162, 148"
                  : "228, 188, 128";
            grad.addColorStop(0, `rgba(${tint}, 0)`);
            grad.addColorStop(0.42, `rgba(${tint}, 0.58)`);
            grad.addColorStop(0.68, `rgba(${tint}, 0.36)`);
            grad.addColorStop(1, `rgba(${tint}, 0)`);
            fxCtx.fillStyle = grad;
            fxCtx.fillRect(0, 0, cssW, cssH);
          }

          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i--) {
            const pt = list[i];
            pt.life += dt;
            if (pt.isBurst && pt.life >= pt.maxLife) {
              list.splice(i, 1);
              continue;
            }
            const sway = Math.sin(elapsed * 2.2 + pt.driftPhase) * 0.04;
            pt.x += (pt.vx + sway) * dt;
            pt.y += pt.vy * dt;

            if (!pt.isBurst) {
              if (!pr.ambientParticles) continue;
              if (pt.x > 1.04) pt.x = -0.04;
              if (pt.y > 1.04) pt.y = -0.04;
              if (pt.x < -0.05) pt.x = 1.03;
            }

            const fade = pt.isBurst
              ? Math.max(0, 1 - pt.life / pt.maxLife)
              : 1;
            const alpha = pt.alpha * fade;
            if (alpha <= 0.01) continue;

            const px = pt.x * cssW;
            const py = pt.y * cssH;
            fxCtx.globalAlpha = alpha;
            fxCtx.fillStyle = pt.alt ? m.particleAlt : m.particleColor;

            if (storm.active && pt.isBurst) {
              fxCtx.strokeStyle = pt.alt ? m.particleAlt : m.particleColor;
              fxCtx.lineWidth = Math.max(1, pt.size * 0.65);
              fxCtx.beginPath();
              fxCtx.moveTo(px, py);
              fxCtx.lineTo(px - pt.vx * 18, py - pt.vy * 14);
              fxCtx.stroke();
            } else {
              fxCtx.beginPath();
              fxCtx.arc(px, py, pt.size, 0, Math.PI * 2);
              fxCtx.fill();
            }
          }
          fxCtx.globalAlpha = 1;
        }
      }

      if (isStaticMode) staticRendered = true;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gl.deleteTexture(tex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [preserveTextOnReset, runSlumpPass]);

  const toSimCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x: nx * SIM_W, y: ny * SIM_H, nx, ny };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (previewMode || paused || stormRef.current.active) return;
    if ((e.target as HTMLElement)?.closest("button")) return;
    const pt = toSimCoords(e);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPtRef.current = { x: pt.x, y: pt.y };
    carveStroke(pt.x, pt.y, pt.x, pt.y);
    spawnDragBurst(pt.nx, pt.ny, 0, 0);
    setDirtyKey(resetKey);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || previewMode || paused || stormRef.current.active) return;
    const pt = toSimCoords(e);
    if (!pt) return;
    const prev = lastPtRef.current ?? { x: pt.x, y: pt.y };
    carveStroke(prev.x, prev.y, pt.x, pt.y);
    spawnDragBurst(pt.nx, pt.ny, (pt.x - prev.x) * 0.04, (pt.y - prev.y) * 0.04);
    lastPtRef.current = { x: pt.x, y: pt.y };
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const isDarkPill = cfg.pillTheme === "dark";

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      role="application"
      aria-label={`Interactive ${cfg.label.toLowerCase()} surface carving canvas displaying ${text || "blank floor"}`}
      className={cn(
        "relative h-full w-full overflow-hidden select-none touch-none",
        !previewMode && !paused && "cursor-crosshair",
        className
      )}
      style={{ backgroundColor: cfg.bgFallback, ...style }}
    >
      {/* WebGL2 Physically Shaded Heightfield Surface */}
      <canvas
        ref={glCanvasRef}
        className="block h-full w-full"
        aria-hidden="true"
      />

      {/* Lightweight 2D Storm & Drag Particle Layer */}
      <canvas
        ref={fxCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Fallback if WebGL2 unavailable */}
      {!webglReady && (
        <div className="absolute inset-0 grid place-items-center bg-slate-900 text-slate-100">
          <div className="text-6xl font-extrabold tracking-tight">{text}</div>
        </div>
      )}

      {/* Minimal Floating Storm Reset & Clear Controls */}
      {showControls && !previewMode && (
        <div
          className={cn(
            "absolute bottom-4 right-4 z-20 flex items-center gap-1.5 rounded-full border p-1 backdrop-blur-md transition-opacity",
            isDarkPill
              ? "border-slate-900/15 bg-white/62 text-slate-900 shadow-[0_8px_24px_rgba(10,20,38,0.16)]"
              : "border-white/20 bg-black/48 text-white shadow-[0_8px_24px_rgba(0,0,0,0.34)]",
            controlsClassName
          )}
        >
          {showClearButton && (
            <button
              type="button"
              disabled={isStorming}
              onClick={() => triggerStorm("clear")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50",
                isDarkPill
                  ? "hover:bg-slate-900/10"
                  : "hover:bg-white/15"
              )}
              title="Sweep surface completely smooth"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clean</span>
            </button>
          )}

          <button
            type="button"
            disabled={isStorming}
            onClick={() => triggerStorm("reset")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60",
              isDarkPill
                ? "bg-slate-900 text-white hover:bg-slate-800"
                : "bg-white text-slate-950 hover:bg-white/90"
            )}
          >
            {isStorming ? (
              <Wind className="h-3.5 w-3.5 animate-pulse" />
            ) : hasUserMarks ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{isStorming ? "Sweeping..." : cfg.stormLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default DriftCanvas;
