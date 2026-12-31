"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type SilkRibbonsPreset =
  | "Sunset"
  | "Aurora"
  | "Prism"
  | "Ocean"
  | "Orchid"
  | "Mono";

export type SilkRibbonsLayout =
  | "right"
  | "left"
  | "center"
  | "diagonal"
  | "split";

export type SilkRibbonsStackOrder = "right-over-left" | "left-over-right";

export interface SilkRibbonsPresetConfig {
  colorStart: string;
  colorMid: string;
  colorEnd: string;
  backgroundColor: string;
  vibrance: number;
}

export const SILK_RIBBONS_PRESETS: Record<
  SilkRibbonsPreset,
  SilkRibbonsPresetConfig
> = {
  Sunset: {
    colorStart: "#7C2AE8",
    colorMid: "#FF2E7A",
    colorEnd: "#FFE135",
    backgroundColor: "#0C0E11",
    vibrance: 1.18,
  },
  Aurora: {
    colorStart: "#3B1D9E",
    colorMid: "#06B6D4",
    colorEnd: "#BEF264",
    backgroundColor: "#070B11",
    vibrance: 1.16,
  },
  Prism: {
    colorStart: "#6366F1",
    colorMid: "#10B981",
    colorEnd: "#FACC15",
    backgroundColor: "#0A0B0E",
    vibrance: 1.24,
  },
  Ocean: {
    colorStart: "#0B245B",
    colorMid: "#0EA5E9",
    colorEnd: "#E0F2FE",
    backgroundColor: "#050A12",
    vibrance: 1.12,
  },
  Orchid: {
    colorStart: "#4C1D95",
    colorMid: "#EC4899",
    colorEnd: "#FDE68A",
    backgroundColor: "#0C0810",
    vibrance: 1.16,
  },
  Mono: {
    colorStart: "#27272A",
    colorMid: "#71717A",
    colorEnd: "#F4F4F5",
    backgroundColor: "#09090B",
    vibrance: 0.95,
  },
};

export interface SilkRibbonsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Named cascading ribbon color preset. */
  preset?: SilkRibbonsPreset;
  /** Viewport placement and sweep style. */
  layout?: SilkRibbonsLayout;
  /** Which edge overlaps on top of its neighbor. */
  stackOrder?: SilkRibbonsStackOrder;
  /** Total number of physical silk ribbons in the stack (3 to 16). */
  ribbonCount?: number;
  /** Width of each individual silk ribbon band (0.025 to 0.16). */
  ribbonWidth?: number;
  /** Optional exposed dark gap between ribbons (0 for layered overlap). */
  ribbonGap?: number;
  /** Horizontal anchor shift (-0.6 to 0.6). */
  offsetX?: number;
  /** First edge ribbon color (hex). */
  colorStart?: string;
  /** Mid-stack transition color (hex). */
  colorMid?: string;
  /** Far edge ribbon color (hex). */
  colorEnd?: string;
  /** Matte backdrop color behind the ribbons (hex). */
  backgroundColor?: string;
  /** Color saturation multiplier (0.2 to 2.0). */
  vibrance?: number;
  /** Global hue rotation in degrees (-180 to 180). */
  hueShift?: number;
  /** S-curve horizontal wave amplitude (0 to 0.45). */
  waveAmp?: number;
  /** S-curve wave frequency along the vertical axis (0.4 to 2.5). */
  waveFreq?: number;
  /** Overall diagonal sweep slant (-1.2 to 1.2). */
  curveTilt?: number;
  /** Fanning spread difference between top and bottom (-0.5 to 0.8). */
  curveFan?: number;
  /** Overlap cast shadow intensity between adjacent ribbons (0 to 1.5). */
  shadowDepth?: number;
  /** Softness width of the overlap cast shadow (0.2 to 2.0). */
  shadowSpread?: number;
  /** Crisp specular bevel highlight along each raised edge (0 to 2.0). */
  bevelGlow?: number;
  /** Travelling satin sheen gliding across each curved ribbon (0 to 2.0). */
  silkSheen?: number;
  /** Subtle animated flow speed (0 to 2.5). */
  speed?: number;
  /** Anti-banding film grain intensity (0 to 0.3). */
  grain?: number;
  /** Enable pointer wave deflection & click ripple pulses. */
  interactive?: boolean;
  /** Freeze ambient wave motion. */
  paused?: boolean;
  /** Optional foreground content rendered over the canvas. */
  children?: React.ReactNode;
}

const LAYOUT_INDEX: Record<SilkRibbonsLayout, number> = {
  right: 0,
  left: 1,
  center: 2,
  diagonal: 3,
  split: 4,
};

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;

uniform int uLayout;
uniform int uStackOrder; // 0 = right-over-left, 1 = left-over-right
uniform int uCount;
uniform float uWidth;
uniform float uGap;
uniform float uOffsetX;

uniform vec3 uColorStart;
uniform vec3 uColorMid;
uniform vec3 uColorEnd;
uniform vec3 uBgColor;
uniform float uVibrance;
uniform float uHueShift;

uniform float uWaveAmp;
uniform float uWaveFreq;
uniform float uCurveTilt;
uniform float uCurveFan;

uniform float uShadowDepth;
uniform float uShadowSpread;
uniform float uBevelGlow;
uniform float uSilkSheen;
uniform float uGrain;

uniform vec2 uPointer;
uniform float uPointerAmt;
uniform vec4 uRipples[4];

const float PI = 3.14159265359;
const float TWO_PI = 6.28318530718;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hueRotate(vec3 col, float angleRad) {
  const vec3 k = vec3(0.57735027);
  float c = cos(angleRad);
  float s = sin(angleRad);
  return col * c + cross(k, col) * s + k * dot(k, col) * (1.0 - c);
}

vec3 srgbToLinear(vec3 c) {
  return pow(max(c, vec3(1e-5)), vec3(2.2));
}

vec3 linearToSrgb(vec3 c) {
  return pow(max(c, vec3(1e-5)), vec3(1.0 / 2.2));
}

// Smooth 3-stop vibrant gradient along the ribbon stack (interpolated in perceptual-ish space)
vec3 samplePalette(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c;
  if (t < 0.5) {
    c = mix(uColorStart, uColorMid, smoothstep(0.0, 0.5, t));
  } else {
    c = mix(uColorMid, uColorEnd, smoothstep(0.5, 1.0, t));
  }
  c = hueRotate(c, uHueShift);
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(vec3(0.0), mix(vec3(lum), c, uVibrance));
  return srgbToLinear(c);
}

// Backbone S-curve center X(y) and analytic derivative dX/dy for uniform ribbon thickness
void evalBackbone(float y, float t, float anchorX, float flipSign, out float cx, out float slope) {
  float k1 = PI * 1.12 * uWaveFreq;
  float k2 = PI * 2.15 * uWaveFreq;
  float amp1 = uWaveAmp;
  float amp2 = uWaveAmp * 0.22;

  float w1 = sin(y * k1 + t * 0.55 + 0.35);
  float dw1 = cos(y * k1 + t * 0.55 + 0.35) * k1;

  float w2 = sin(y * k2 - t * 0.40 + 1.25);
  float dw2 = cos(y * k2 - t * 0.40 + 1.25) * k2;

  float tilt = (y - 0.5) * uCurveTilt;
  cx = anchorX + flipSign * (amp1 * w1 + amp2 * w2 + tilt);
  slope = flipSign * (amp1 * dw1 + amp2 * dw2 + uCurveTilt);
}

// Evaluate one silk ribbon stack in local coordinates (returns composited color + alpha)
vec4 renderStack(
  vec2 p,
  float aspect,
  float yCoord,
  float anchorX,
  float flipSign,
  int stackOrder,
  bool mirrorColors,
  float aaWidth
) {
  float t = uTime;
  float cx, slope;
  evalBackbone(yCoord, t, anchorX, flipSign, cx, slope);

  // Perpendicular distance from curved S-wave spine keeps ribbon width uniform around bends
  float invNorm = inversesqrt(1.0 + slope * slope);
  float dPerp = (p.x - cx) * invNorm;

  // Smooth C-infinity silk brushing deflection + subtle cursor sheen + click ripple waves
  float interactShift = 0.0;
  float pointerSheen = 0.0;
  if (uPointerAmt > 0.001) {
    vec2 diff = vec2((vUv.x - uPointer.x) * aspect, vUv.y - uPointer.y);
    float dist2 = dot(diff, diff);
    float gauss = exp(-dist2 * 6.5) * uPointerAmt;
    // Continuous Gaussian lateral bow: zero at cursor center, flexes silk smoothly without tearing
    interactShift -= diff.x * gauss * 0.28;
    // Soft satin sheen glides across ribbon curves under the pointer
    pointerSheen = gauss * 0.22;
  }
  for (int i = 0; i < 4; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = t - r.z;
    if (age < 0.0 || age > 3.2) continue;
    vec2 diff = vec2((vUv.x - r.x) * aspect, vUv.y - r.y);
    float d = length(diff);
    float rad = age * 0.55;
    float env = exp(-pow(max((d - rad) * 8.5, -20.0), 2.0)) * exp(-age * 1.2) * smoothstep(0.0, 0.06, d);
    interactShift += sin((d - rad) * 22.0) * env * r.w * 0.026;
  }
  dPerp += interactShift;

  // Subtle fanning widens or narrows the stack gracefully from top to bottom
  float fan = 1.0 + (yCoord - 0.5) * uCurveFan;
  float pitch = (uWidth + uGap) * fan;
  float halfW = (uWidth * fan) * 0.5;
  float countF = float(uCount);
  float totalSpan = (countF - 1.0) * pitch;
  float startOffset = -0.5 * totalSpan;

  // Travel band for satin silk sheen
  float sheenPhase = fract(yCoord * 0.42 - t * 0.08 + 0.25);
  float sheenPos = sin(yCoord * 3.1 - t * 0.65) * 0.5 + 0.5;

  vec3 accCol = vec3(0.0);
  float accAlpha = 0.0;

  // Iterate back-to-front so each upper ribbon cleanly shades & casts drop shadow onto the ribbon beneath
  for (int stepIdx = 0; stepIdx < 16; stepIdx++) {
    if (stepIdx >= uCount) break;
    int i = stackOrder == 0 ? (uCount - 1 - stepIdx) : stepIdx;
    float fi = float(i);
    float normT = uCount > 1 ? fi / (countF - 1.0) : 0.5;
    if (mirrorColors) normT = 1.0 - normT;

    // Gentle per-ribbon phase micro-drift so the stack breathes organically
    float microWave = sin(yCoord * 2.8 + t * 0.8 + fi * 0.55) * 0.0035 * max(uWaveAmp * 2.5, 0.2);
    float rCenter = startOffset + fi * pitch + microWave;
    float local = dPerp - rCenter;

    // Overlap coverage (ribbon shingle edge extends cleanly under/over neighbor)
    // Slightly widen back edge when gap == 0 so layered shingles never reveal dark pinhole cracks
    float backExtend = uGap < 0.002 ? halfW * 0.85 : 0.0;
    float signedDist = stackOrder == 0
      ? max(-(local + halfW), local - (halfW + backExtend))
      : max(local - halfW, -(local + halfW + backExtend));

    float coverage = 1.0 - smoothstep(-aaWidth, aaWidth, signedDist);

    // Soft cast shadow falling off the raised leading edge onto the ribbon/canvas behind it
    float shadowSide = stackOrder == 0 ? -(local + halfW) : (local - halfW);
    if (shadowSide > -aaWidth && shadowSide < 0.12 * uShadowSpread && uShadowDepth > 0.001) {
      float falloff = max(0.0, 1.0 - shadowSide / (0.12 * uShadowSpread));
      float shMask = pow(max(falloff, 1e-5), 2.1) * uShadowDepth * 0.66;
      // Only darken what is already behind (earlier ribbons)
      accCol *= (1.0 - clamp(shMask, 0.0, 0.88));
    }

    if (coverage > 0.001) {
      vec3 baseLin = samplePalette(normT);

      // Normalized position inside the visible face [-1..1]
      float uFace = clamp(local / max(halfW, 1e-4), -1.0, 1.0);
      float leadDist = stackOrder == 0 ? (local + halfW) : (halfW - local);
      float leadNorm = clamp(leadDist / max(halfW * 2.0, 1e-4), 0.0, 1.0);

      // Subtle silk dome shading across each band
      float dome = sqrt(max(1e-5, 1.0 - pow(clamp(uFace, -0.99, 0.99), 2.0) * 0.24));
      float bodyLight = 0.84 + 0.22 * dome;

      // Directional shading across the visible strip (slight bright ridge on leading side, rich depth toward seam)
      float gradShade = mix(1.05, 0.90, pow(max(leadNorm, 1e-5), 0.82));

      // Moving silk iridescent satin sheen flowing gracefully down each curve
      float sheenBand = exp(-pow((uFace - (sheenPos - 0.5) * 0.9) * 3.6, 2.0));
      float sheenWave = 0.5 + 0.5 * sin(yCoord * 4.5 + fi * 0.42 - t * 0.7 + sheenPhase * TWO_PI * 0.2);
      float sheenAmt = (sheenBand * (0.35 + 0.65 * sheenWave) * 0.14 + pointerSheen * 0.18) * uSilkSheen;

      // Razor-sharp physical stratum bevel rim right on the raised leading edge
      float bevelWidth = max(aaWidth * 2.2, halfW * 0.055);
      float bevel = exp(-pow(max(leadDist - aaWidth * 0.4, 0.0) / max(bevelWidth, 1e-4), 2.0));
      float bevelCrisp = exp(-pow(max(leadDist, 0.0) / max(aaWidth * 1.4, 1e-4), 2.0));
      float edgeGlow = (bevel * 0.16 + bevelCrisp * 0.48) * uBevelGlow;

      // Subtle darker underside tuck along trailing edge right where next ribbon approaches
      float tailAO = uGap < 0.002 ? mix(0.82, 1.0, smoothstep(1.0, 0.58, leadNorm)) : 1.0;

      // Soft sheen/bevel tint mixes white with warm shifted ribbon dye so colors glow instead of chalking out
      vec3 glowTint = mix(baseLin * 1.45, vec3(1.0, 0.985, 0.96), 0.58);
      vec3 ribbonCol = baseLin * bodyLight * gradShade * tailAO + glowTint * (sheenAmt + edgeGlow);

      // Anti-aliased straight-alpha over composite
      accCol = mix(accCol, ribbonCol, coverage);
      accAlpha = accAlpha + coverage * (1.0 - accAlpha);
    }
  }

  return vec4(accCol, accAlpha);
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y);
  float aaWidth = 1.25 / max(uRes.y, 1.0);

  vec3 bgLin = srgbToLinear(uBgColor);
  // Ultra-subtle ambient vignette on backdrop
  float rad = length(vUv - 0.5);
  bgLin *= (1.0 - smoothstep(0.25, 0.95, rad) * 0.28);

  vec3 finalLin = bgLin;

  if (uLayout == 0) {
    // right
    vec4 s = renderStack(p, aspect, vUv.y, aspect * 0.28 + uOffsetX, 1.0, uStackOrder, false, aaWidth);
    finalLin = mix(finalLin, s.rgb, s.a);
  } else if (uLayout == 1) {
    // left
    int flipOrder = uStackOrder == 0 ? 1 : 0;
    vec4 s = renderStack(p, aspect, vUv.y, -aspect * 0.28 + uOffsetX, -1.0, flipOrder, true, aaWidth);
    finalLin = mix(finalLin, s.rgb, s.a);
  } else if (uLayout == 2) {
    // center
    vec4 s = renderStack(p, aspect, vUv.y, uOffsetX, 1.0, uStackOrder, false, aaWidth);
    finalLin = mix(finalLin, s.rgb, s.a);
  } else if (uLayout == 3) {
    // diagonal corner-to-corner sweep
    float ang = -0.62;
    float ca = cos(ang);
    float sa = sin(ang);
    vec2 centered = p - vec2(uOffsetX, 0.5);
    vec2 pr = vec2(ca * centered.x - sa * centered.y, sa * centered.x + ca * centered.y + 0.5);
    vec4 s = renderStack(pr, aspect, pr.y, 0.0, 1.0, uStackOrder, false, aaWidth);
    finalLin = mix(finalLin, s.rgb, s.a);
  } else {
    // split (mirrored twin stacks framing both edges)
    int flipOrder = uStackOrder == 0 ? 1 : 0;
    vec4 sLeft = renderStack(p, aspect, vUv.y, -aspect * 0.44 - abs(uOffsetX) * 0.35, -1.0, flipOrder, true, aaWidth);
    vec4 sRight = renderStack(p, aspect, vUv.y, aspect * 0.44 + abs(uOffsetX) * 0.35, 1.0, uStackOrder, false, aaWidth);
    finalLin = mix(finalLin, sLeft.rgb, sLeft.a);
    finalLin = mix(finalLin, sRight.rgb, sRight.a);
  }

  // Soft shoulder rolloff so overlapping highlights stay lush and vibrant
  finalLin = finalLin / (1.0 + max(vec3(0.0), finalLin - 0.85) * 0.22);

  vec3 col = linearToSrgb(clamp(finalLin, 0.0, 1.0));
  float g = (hash21(gl_FragCoord.xy + fract(uTime * 0.23) * 113.7) - 0.5) * uGrain * 0.08;
  col = clamp(col + g, 0.0, 1.0);

  outColor = vec4(col, 1.0);
}`;

function hexToRgb01(
  hex: string,
  fallback: [number, number, number]
): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function SilkRibbons({
  preset = "Sunset",
  layout = "right",
  stackOrder = "right-over-left",
  ribbonCount = 9,
  ribbonWidth = 0.068,
  ribbonGap = 0,
  offsetX = 0,
  colorStart,
  colorMid,
  colorEnd,
  backgroundColor,
  vibrance,
  hueShift = 0,
  waveAmp = 0.16,
  waveFreq = 1.0,
  curveTilt = -0.34,
  curveFan = 0.08,
  shadowDepth = 0.95,
  shadowSpread = 0.72,
  bevelGlow = 0.95,
  silkSheen = 0.95,
  speed = 0.65,
  grain = 0.08,
  interactive = true,
  paused = false,
  children,
  className,
  style,
  ...props
}: SilkRibbonsProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const presetCfg = SILK_RIBBONS_PRESETS[preset] ?? SILK_RIBBONS_PRESETS.Sunset;
  const resolvedStart = colorStart ?? presetCfg.colorStart;
  const resolvedMid = colorMid ?? presetCfg.colorMid;
  const resolvedEnd = colorEnd ?? presetCfg.colorEnd;
  const resolvedBg = backgroundColor ?? presetCfg.backgroundColor;
  const resolvedVibrance = vibrance ?? presetCfg.vibrance;

  const settingsRef = React.useRef({
    layout,
    stackOrder,
    ribbonCount,
    ribbonWidth,
    ribbonGap,
    offsetX,
    colorStart: resolvedStart,
    colorMid: resolvedMid,
    colorEnd: resolvedEnd,
    backgroundColor: resolvedBg,
    vibrance: resolvedVibrance,
    hueShift,
    waveAmp,
    waveFreq,
    curveTilt,
    curveFan,
    shadowDepth,
    shadowSpread,
    bevelGlow,
    silkSheen,
    speed,
    grain,
    interactive,
    paused,
  });

  React.useEffect(() => {
    settingsRef.current = {
      layout,
      stackOrder,
      ribbonCount,
      ribbonWidth,
      ribbonGap,
      offsetX,
      colorStart: resolvedStart,
      colorMid: resolvedMid,
      colorEnd: resolvedEnd,
      backgroundColor: resolvedBg,
      vibrance: resolvedVibrance,
      hueShift,
      waveAmp,
      waveFreq,
      curveTilt,
      curveFan,
      shadowDepth,
      shadowSpread,
      bevelGlow,
      silkSheen,
      speed,
      grain,
      interactive,
      paused,
    };
  }, [
    layout,
    stackOrder,
    ribbonCount,
    ribbonWidth,
    ribbonGap,
    offsetX,
    resolvedStart,
    resolvedMid,
    resolvedEnd,
    resolvedBg,
    resolvedVibrance,
    hueShift,
    waveAmp,
    waveFreq,
    curveTilt,
    curveFan,
    shadowDepth,
    shadowSpread,
    bevelGlow,
    silkSheen,
    speed,
    grain,
    interactive,
    paused,
  ]);

  const pointerTargetRef = React.useRef({ x: 0.5, y: 0.5, active: 0 });
  const pointerSmoothRef = React.useRef({ x: 0.5, y: 0.5, active: 0 });
  const ripplesRef = React.useRef<Float32Array>(new Float32Array(16));
  const rippleIdxRef = React.useRef(0);
  const timeRef = React.useRef(0);

  const pushRipple = React.useCallback((x: number, y: number, strength: number) => {
    const idx = rippleIdxRef.current % 4;
    rippleIdxRef.current += 1;
    const arr = ripplesRef.current;
    arr[idx * 4 + 0] = x;
    arr[idx * 4 + 1] = y;
    arr[idx * 4 + 2] = timeRef.current;
    arr[idx * 4 + 3] = strength;
  }, []);

  const [webglReady, setWebglReady] = React.useState(true);

  React.useEffect(() => {
    const el = containerRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return;

    const gl = cv.getContext("webgl2", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    cv.addEventListener("webglcontextlost", onLost);
    cv.addEventListener("webglcontextrestored", onRestored);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglReady(false);
      return () => {
        cv.removeEventListener("webglcontextlost", onLost);
        cv.removeEventListener("webglcontextrestored", onRestored);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      };
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      layout: gl.getUniformLocation(prog, "uLayout"),
      stackOrder: gl.getUniformLocation(prog, "uStackOrder"),
      count: gl.getUniformLocation(prog, "uCount"),
      width: gl.getUniformLocation(prog, "uWidth"),
      gap: gl.getUniformLocation(prog, "uGap"),
      offsetX: gl.getUniformLocation(prog, "uOffsetX"),
      colorStart: gl.getUniformLocation(prog, "uColorStart"),
      colorMid: gl.getUniformLocation(prog, "uColorMid"),
      colorEnd: gl.getUniformLocation(prog, "uColorEnd"),
      bgColor: gl.getUniformLocation(prog, "uBgColor"),
      vibrance: gl.getUniformLocation(prog, "uVibrance"),
      hueShift: gl.getUniformLocation(prog, "uHueShift"),
      waveAmp: gl.getUniformLocation(prog, "uWaveAmp"),
      waveFreq: gl.getUniformLocation(prog, "uWaveFreq"),
      curveTilt: gl.getUniformLocation(prog, "uCurveTilt"),
      curveFan: gl.getUniformLocation(prog, "uCurveFan"),
      shadowDepth: gl.getUniformLocation(prog, "uShadowDepth"),
      shadowSpread: gl.getUniformLocation(prog, "uShadowSpread"),
      bevelGlow: gl.getUniformLocation(prog, "uBevelGlow"),
      silkSheen: gl.getUniformLocation(prog, "uSilkSheen"),
      grain: gl.getUniformLocation(prog, "uGrain"),
      pointer: gl.getUniformLocation(prog, "uPointer"),
      pointerAmt: gl.getUniformLocation(prog, "uPointerAmt"),
      ripples: gl.getUniformLocation(prog, "uRipples[0]"),
    };

    const reducedMotionMq = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    let w = 0;
    let h = 0;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nw = Math.max(1, Math.round(rect.width * dpr));
      const nh = Math.max(1, Math.round(rect.height * dpr));
      if (nw !== w || nh !== h) {
        w = nw;
        h = nh;
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(el);

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (visible && !contextLost) {
        const s = settingsRef.current;
        const motionScale = s.paused || reducedMotionMq?.matches ? 0 : s.speed;
        timeRef.current += dt * motionScale;

        const pt = pointerTargetRef.current;
        const ps = pointerSmoothRef.current;
        const lerp = 1 - Math.exp(-dt * 7.5);
        ps.x += (pt.x - ps.x) * lerp;
        ps.y += (pt.y - ps.y) * lerp;
        ps.active += ((s.interactive ? pt.active : 0) - ps.active) * (1 - Math.exp(-dt * 5.5));

        const [s1r, s1g, s1b] = hexToRgb01(s.colorStart, [0.49, 0.16, 0.91]);
        const [s2r, s2g, s2b] = hexToRgb01(s.colorMid, [1.0, 0.18, 0.48]);
        const [s3r, s3g, s3b] = hexToRgb01(s.colorEnd, [1.0, 0.88, 0.21]);
        const [br, bg, bb] = hexToRgb01(s.backgroundColor, [0.05, 0.05, 0.07]);

        gl.uniform2f(u.res, w, h);
        gl.uniform1f(u.time, timeRef.current);
        gl.uniform1i(u.layout, LAYOUT_INDEX[s.layout] ?? 0);
        gl.uniform1i(u.stackOrder, s.stackOrder === "left-over-right" ? 1 : 0);
        gl.uniform1i(u.count, Math.max(3, Math.min(16, Math.round(s.ribbonCount))));
        gl.uniform1f(u.width, s.ribbonWidth);
        gl.uniform1f(u.gap, s.ribbonGap);
        gl.uniform1f(u.offsetX, s.offsetX);
        gl.uniform3f(u.colorStart, s1r, s1g, s1b);
        gl.uniform3f(u.colorMid, s2r, s2g, s2b);
        gl.uniform3f(u.colorEnd, s3r, s3g, s3b);
        gl.uniform3f(u.bgColor, br, bg, bb);
        gl.uniform1f(u.vibrance, s.vibrance);
        gl.uniform1f(u.hueShift, (s.hueShift * Math.PI) / 180);
        gl.uniform1f(u.waveAmp, s.waveAmp);
        gl.uniform1f(u.waveFreq, s.waveFreq);
        gl.uniform1f(u.curveTilt, s.curveTilt);
        gl.uniform1f(u.curveFan, s.curveFan);
        gl.uniform1f(u.shadowDepth, s.shadowDepth);
        gl.uniform1f(u.shadowSpread, s.shadowSpread);
        gl.uniform1f(u.bevelGlow, s.bevelGlow);
        gl.uniform1f(u.silkSheen, s.silkSheen);
        gl.uniform1f(u.grain, s.grain);
        gl.uniform2f(u.pointer, ps.x, ps.y);
        gl.uniform1f(u.pointerAmt, ps.active);
        gl.uniform4fv(u.ripples, ripplesRef.current);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("webglcontextlost", onLost);
      cv.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerMove?.(e);
    if (!interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    pointerTargetRef.current.x = (e.clientX - rect.left) / rect.width;
    pointerTargetRef.current.y = 1 - (e.clientY - rect.top) / rect.height;
    pointerTargetRef.current.active = 1;
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerLeave?.(e);
    pointerTargetRef.current.active = 0;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerDown?.(e);
    if (!interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    pointerTargetRef.current.x = x;
    pointerTargetRef.current.y = y;
    pointerTargetRef.current.active = 1;
    pushRipple(x, y, 1.0);
  };

  return (
    <div
      ref={containerRef}
      {...props}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      style={{
        backgroundColor: resolvedBg,
        ...style,
      }}
      className={cn(
        "relative w-full h-full min-h-[280px] overflow-hidden select-none",
        interactive && "cursor-pointer",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block"
      />
      {!webglReady && (
        <div
          className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-wide text-white/60"
          role="status"
        >
          WebGL2 unavailable
        </div>
      )}
      {children ? (
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center pointer-events-none">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default SilkRibbons;
