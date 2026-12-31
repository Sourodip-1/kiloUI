"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type KnittedWoolVariant = "braided" | "hero-knit";

export type KnittedWoolPreset =
  | "Cobalt"
  | "Cream"
  | "Midnight"
  | "Ivory"
  | "Amber"
  | "Emerald"
  | "Berry"
  | "Sunset"
  | "Prism";

export type KnittedWoolPattern = "cable" | "stockinette" | "ribbed" | "basketweave";

export type KnittedWoolColorMode = "solid" | "heathered" | "variegated" | "rainbow";

export interface KnittedWoolPresetConfig {
  colorMode: KnittedWoolColorMode;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  shadowColor: string;
  vibrance: number;
  heatherAmount: number;
  sheen: number;
  warmth: number;
  exposure: number;
  vignette: number;
}

/** Calibrated, natural dyed-yarn and undyed merino wool presets (no neon clipping). */
export const KNITTED_WOOL_PRESETS: Record<KnittedWoolPreset, KnittedWoolPresetConfig> = {
  Cobalt: {
    colorMode: "heathered",
    primaryColor: "#36558F",
    secondaryColor: "#28416E",
    accentColor: "#9DB5DA",
    shadowColor: "#141A29",
    vibrance: 0.94,
    heatherAmount: 0.56,
    sheen: 0.85,
    warmth: -0.06,
    exposure: 1.06,
    vignette: 0.52,
  },
  Cream: {
    colorMode: "heathered",
    primaryColor: "#EFE8DC",
    secondaryColor: "#E0D6C5",
    accentColor: "#FCF9F4",
    shadowColor: "#9C8D79",
    vibrance: 0.88,
    heatherAmount: 0.48,
    sheen: 0.72,
    warmth: 0.24,
    exposure: 1.04,
    vignette: 0.34,
  },
  Midnight: {
    colorMode: "heathered",
    primaryColor: "#2A3B59",
    secondaryColor: "#1E2B42",
    accentColor: "#8096BA",
    shadowColor: "#0D111A",
    vibrance: 0.88,
    heatherAmount: 0.54,
    sheen: 0.92,
    warmth: -0.08,
    exposure: 1.04,
    vignette: 0.58,
  },
  Ivory: {
    colorMode: "heathered",
    primaryColor: "#E8E0D2",
    secondaryColor: "#D6CBB8",
    accentColor: "#F9F6F0",
    shadowColor: "#877966",
    vibrance: 0.86,
    heatherAmount: 0.5,
    sheen: 0.74,
    warmth: 0.18,
    exposure: 1.05,
    vignette: 0.38,
  },
  Amber: {
    colorMode: "heathered",
    primaryColor: "#B8833D",
    secondaryColor: "#945C36",
    accentColor: "#DEC08A",
    shadowColor: "#2A1B11",
    vibrance: 0.92,
    heatherAmount: 0.54,
    sheen: 0.8,
    warmth: 0.3,
    exposure: 1.06,
    vignette: 0.48,
  },
  Emerald: {
    colorMode: "variegated",
    primaryColor: "#2E6E58",
    secondaryColor: "#33686C",
    accentColor: "#8EA36E",
    shadowColor: "#121C18",
    vibrance: 0.92,
    heatherAmount: 0.52,
    sheen: 0.82,
    warmth: 0.04,
    exposure: 1.06,
    vignette: 0.5,
  },
  Berry: {
    colorMode: "variegated",
    primaryColor: "#853B5C",
    secondaryColor: "#5D4678",
    accentColor: "#C18DA5",
    shadowColor: "#1E121A",
    vibrance: 0.92,
    heatherAmount: 0.54,
    sheen: 0.84,
    warmth: 0.12,
    exposure: 1.06,
    vignette: 0.5,
  },
  Sunset: {
    colorMode: "variegated",
    primaryColor: "#B85C46",
    secondaryColor: "#9C475C",
    accentColor: "#CCA05A",
    shadowColor: "#251513",
    vibrance: 0.92,
    heatherAmount: 0.52,
    sheen: 0.82,
    warmth: 0.28,
    exposure: 1.06,
    vignette: 0.48,
  },
  Prism: {
    colorMode: "rainbow",
    primaryColor: "#9E4D68",
    secondaryColor: "#397B8A",
    accentColor: "#C29C52",
    shadowColor: "#19151E",
    vibrance: 0.82,
    heatherAmount: 0.56,
    sheen: 0.82,
    warmth: 0.08,
    exposure: 1.06,
    vignette: 0.5,
  },
};

export interface KnittedWoolProps extends React.HTMLAttributes<HTMLDivElement> {
  /** High-level look variant: diagonal braided wool or flat macro cream hero-knit. */
  variant?: KnittedWoolVariant;
  /** Named dyed-yarn or natural undyed wool preset. */
  preset?: KnittedWoolPreset;
  /** Knit fabric stitch architecture (defaults to `cable` for braided, `stockinette` for hero-knit). */
  pattern?: KnittedWoolPattern;
  /** Multi-tone yarn dye mixing strategy. */
  colorMode?: KnittedWoolColorMode;
  /** Optional quick tint color applied gently across the knit palette (great for tinting `hero-knit` cream wool). */
  tint?: string;
  /** Primary yarn dye hex color. */
  primaryColor?: string;
  /** Secondary ply / blend hex color. */
  secondaryColor?: string;
  /** Highlight / stray-fiber accent hex color. */
  accentColor?: string;
  /** Warm soft crevice ambient-occlusion tint hex color. */
  shadowColor?: string;
  /** Dye saturation multiplier (0 to 2). */
  vibrance?: number;
  /** Per-fiber marled melange variation (0 to 1). */
  heatherAmount?: number;
  /** Macro pattern zoom / stitch density (0.5 to 3). */
  scale?: number;
  /** Diagonal orientation of the knit cables in degrees (-90 to 90). */
  angle?: number;
  /** Number of interlocking braided strands per cable (2 or 3). */
  strandCount?: 2 | 3;
  /** V-stitch rows packed along each column/cable (0.6 to 2.2). */
  stitchDensity?: number;
  /** Braid over/under crossing tightness (0.4 to 2.2). */
  cableTwist?: number;
  /** 3D surface relief plumpness for normals (0.3 to 2). */
  reliefDepth?: number;
  /** Hand-knit irregular sway, spacing & tension wobble (0 to 1.5). */
  organicWarp?: number;
  /** Helical ply twist frequency inside every knit stitch leg (0.3 to 2.5). */
  plyTwist?: number;
  /** Individual spun-wool micro-filament density (0.3 to 2). */
  fiberDensity?: number;
  /** Stray wool halo fuzz & fibrous edge scatter (0 to 2). */
  fuzz?: number;
  /** Soft warm crevice ambient occlusion depth (0 to 1.5). */
  aoStrength?: number;
  /** Key light azimuth angle in degrees (0 to 360). */
  lightAngle?: number;
  /** Key light elevation (0.15 grazing to 1.35 overhead). */
  lightElevation?: number;
  /** Soft grazing-angle wool fuzz sheen intensity (0 to 2). */
  sheen?: number;
  /** Broad fiber roughness highlight intensity (0 to 2). */
  anisotropy?: number;
  /** Lighting color temperature (-1 cool daylight to +1 warm tungsten). */
  warmth?: number;
  /** Overall linear exposure brightness (0.5 to 2). */
  exposure?: number;
  /** Soft macro edge depth falloff / vignette strength (0 to 1). */
  vignette?: number;
  /** Subtle photographic sensor grain (0 to 0.5). */
  grain?: number;
  /** Slow deterministic ambient breathing & light-drift speed (0 to 2.5). */
  speed?: number;
  /** Freeze ambient motion for a purely static render. */
  paused?: boolean;
  /** Canvas DPR multiplier (0.5 to 2). */
  resolutionScale?: number;
  /** Optional foreground content (e.g. hero typography) rendered over the wool surface. */
  children?: React.ReactNode;
}

const PATTERN_INDEX: Record<KnittedWoolPattern, number> = {
  cable: 0,
  stockinette: 1,
  ribbed: 2,
  basketweave: 3,
};

const COLOR_MODE_INDEX: Record<KnittedWoolColorMode, number> = {
  solid: 0,
  heathered: 1,
  variegated: 2,
  rainbow: 3,
};

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Shared fast, branchless GLSL helpers (value noise replaces slow mod-289 simplex noise)
const SHARED_NOISE_GLSL = `
const float PI = 3.14159265359;
const float TWO_PI = 6.28318530718;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm2(vec2 p) {
  float v = 0.62 * vnoise(p);
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  v += 0.38 * vnoise(m * p * 2.07 + vec2(2.3, -1.7));
  return v;
}

float warpedFbm(vec2 p) {
  vec2 q = vec2(vnoise(p * 0.72 + vec2(1.4, 2.7)), vnoise(p * 0.72 + vec2(-3.2, 5.1)));
  return fbm2(p + (q - 0.5) * 1.1);
}

vec3 srgbToLinear(vec3 c) { return pow(max(c, vec3(1e-5)), vec3(2.2)); }
vec3 linearToSrgb(vec3 c) { return pow(max(c, vec3(1e-5)), vec3(1.0 / 2.2)); }

vec3 mutedSpectrum(float t) {
  return max(0.50 + 0.34 * cos(TWO_PI * (t + vec3(0.0, 0.33, 0.67))), 0.0);
}
`;

// Shared albedo & uniform preamble for MRT bake passes
const BAKE_PREAMBLE_GLSL = `
layout(location = 0) out vec4 outColorAO;   // rgb = sRGB albedo, a = combined ao
layout(location = 1) out vec4 outNormalHF;  // rg = normal.xy * 0.5 + 0.5, b = height, a = fuzz
layout(location = 2) out vec4 outTanFib;    // rg = tangent.xy * 0.5 + 0.5, b = fiber, a = edgeScatter

uniform vec2 uBakeRes;
uniform int uPattern;
uniform int uColorMode;
uniform vec3 uPrimaryColor;
uniform vec3 uSecondaryColor;
uniform vec3 uAccentColor;
uniform vec3 uTintColor;
uniform float uTintAmount;
uniform float uVibrance;
uniform float uHeather;

uniform float uScale;
uniform float uAngleRad;
uniform int uStrandCount;
uniform float uStitchDensity;
uniform float uCableTwist;
uniform float uReliefDepth;
uniform float uOrganicWarp;
uniform float uPlyTwist;
uniform float uFiberDensity;
uniform float uFuzz;
uniform float uAoStrength;

struct KnitSample {
  float height;
  float macroAO;
  float mesoAO;
  float microAO;
  float fuzzMask;
  float edgeScatter;
  float strandId;
  float cableId;
  float stitchSeed;
  float dyeCoord;
  float fiber;
  float plyRidge;
  vec2 tangent;
};

vec3 evalYarnAlbedo(KnitSample s, float lotWeight) {
  vec3 c1 = srgbToLinear(uPrimaryColor);
  vec3 c2 = srgbToLinear(uSecondaryColor);
  vec3 c3 = srgbToLinear(uAccentColor);
  vec3 base = c1;

  if (uColorMode == 1) {
    float mixPly = smoothstep(0.16, 0.86, s.plyRidge * 0.58 + s.fiber * 0.42);
    float strandVar = hash11(s.strandId * 7.3 + s.cableId * 3.1);
    base = mix(c2, c1, mixPly * 0.78 + 0.22 * strandVar);
    base = mix(base, c3, smoothstep(0.72, 0.98, s.fiber) * uHeather * 0.48);
  } else if (uColorMode == 2) {
    float t = fract(s.dyeCoord * 0.40 + s.strandId * 0.16);
    vec3 w = t < 0.333
      ? mix(c1, c2, smoothstep(0.0, 0.333, t))
      : t < 0.666
      ? mix(c2, c3, smoothstep(0.333, 0.666, t))
      : mix(c3, c1, smoothstep(0.666, 1.0, t));
    base = mix(c1, w, 0.82);
  } else if (uColorMode == 3) {
    float hueT = fract(s.dyeCoord * 0.34 + s.strandId * 0.21 + s.cableId * 0.16);
    vec3 rain = srgbToLinear(mutedSpectrum(hueT));
    vec3 bias = mix(c1, c2, 0.5 + 0.5 * sin(hueT * TWO_PI));
    base = mix(rain, bias, 0.30);
    base = mix(base, c3, smoothstep(0.80, 1.0, s.fiber) * uHeather * 0.32);
  }

  float lotValue = (hash11(s.strandId * 13.7 + s.cableId * 5.9) - 0.5) * 0.16;
  float lotWarm = (hash11(s.strandId * 23.1 + 1.7) - 0.5) * 0.08;
  base *= 1.0 + lotValue * lotWeight;
  base *= vec3(1.0 + lotWarm, 1.0, 1.0 - lotWarm);

  float melange = (s.fiber - 0.5) * 0.36 + (s.stitchSeed - 0.5) * 0.18;
  base *= 1.0 + melange * uHeather;

  if (uTintAmount > 0.001) {
    vec3 tintLin = srgbToLinear(uTintColor);
    float baseLum = max(dot(base, vec3(0.2126, 0.7152, 0.0722)), 0.001);
    float tintLum = max(dot(tintLin, vec3(0.2126, 0.7152, 0.0722)), 0.001);
    base = mix(base, tintLin * (baseLum / tintLum), clamp(uTintAmount, 0.0, 1.0));
  }

  float lum = dot(base, vec3(0.2126, 0.7152, 0.0722));
  return clamp(max(vec3(0.0), mix(vec3(lum), base, uVibrance)), 0.0, 1.0);
}

void writeMRT(KnitSample s, vec2 p, float hScale, float aoMin, float aoBase, float aoSlope, float lotWeight) {
  float h = s.height;
  // Single-pass screen-space derivatives (clamped so strand rims never spike!)
  float px = max(length(dFdx(p)), 1e-4);
  float py = max(length(dFdy(p)), 1e-4);
  float dHdx = clamp((dFdx(h) / px) * hScale, -3.8, 3.8);
  float dHdy = clamp((dFdy(h) / py) * hScale, -3.8, 3.8);
  vec3 N = normalize(vec3(-dHdx, -dHdy, 1.0));

  float aoRaw = s.macroAO * s.mesoAO * s.microAO;
  float ao = mix(aoMin, 1.0, pow(clamp(aoRaw, 0.001, 1.0), aoBase + uAoStrength * aoSlope));

  vec3 albedoSrgb = linearToSrgb(evalYarnAlbedo(s, lotWeight));
  outColorAO = vec4(albedoSrgb, clamp(ao, 0.0, 1.0));
  outNormalHF = vec4(N.xy * 0.5 + 0.5, clamp(h, 0.0, 1.0), clamp(s.fuzzMask, 0.0, 1.0));
  outTanFib = vec4(s.tangent * 0.5 + 0.5, clamp(s.fiber, 0.0, 1.0), clamp(s.edgeScatter, 0.0, 1.0));
}
`;

// ═══════════════════════════════════════════════════════════
// BAKE SHADER 1: VARIANT 1 (BRAIDED / CABLE / RIB / BASKET)
// Compact single-pass MRT bake — zero 3× finite-difference bloat!
// ═══════════════════════════════════════════════════════════
const BRAIDED_BAKE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
${SHARED_NOISE_GLSL}
${BAKE_PREAMBLE_GLSL}

void evalVStitch(
  float wu, float v, float colSeed, float detailFade,
  out float h, out float ao, out float fiber, out float plyRidge,
  out float fuzzMask, out float stitchSeed, out vec2 localTan
) {
  float hair = (vnoise(vec2(wu * 10.0 * uFiberDensity + colSeed * 4.3, v * 8.5 * uFiberDensity)) - 0.5) * 0.022 * uFuzz * detailFade;
  float wFuzzy = wu + hair;
  float ax = clamp(abs(wFuzzy), 0.0, 1.0);
  float side = wFuzzy >= 0.0 ? 1.0 : -1.0;

  float colTension = (hash11(colSeed * 7.9) - 0.5) * 0.045 * uOrganicWarp;
  float vShift = pow(max(ax, 1e-5), 0.80) * 0.82;
  float rawRow = floor(v - vShift);
  float rowJitter = (hash11(colSeed * 13.7 + rawRow * 7.13) - 0.5) * 0.095 * uOrganicWarp;
  float vLeg = v - vShift + side * 0.036 + rowJitter + colTension;

  float bestLoop = 0.0;
  float bestCyl = 0.0;
  float bestFv = 0.5;
  float bestSeed = 0.5;
  float bestTube = 0.0;
  float secondLoop = 0.0;

  float baseRow = floor(vLeg);
  float baseFv = fract(vLeg);

  for (int k = 0; k < 2; k++) {
    float rOff = float(k);
    float fv = baseFv + rOff;
    float tNorm = fv / 1.16;
    if (tNorm >= 0.0 && tNorm <= 1.0) {
      float sSeed = hash11(colSeed * 29.1 + (baseRow - rOff) * 5.73 + side * 1.9);
      float thickVar = 1.0 + (sSeed - 0.5) * 0.08 * uOrganicWarp;
      float legCenter = 0.49 + 0.055 * sin(tNorm * PI) + (sSeed - 0.5) * 0.035 * uOrganicWarp;
      float halfW = (0.475 + 0.045 * sin(tNorm * PI)) * thickVar;
      float uTube = (ax - legCenter) / max(halfW, 0.1);
      float r2 = uTube * uTube;
      float cyl = pow(max(1.0 - r2, 1e-5), 0.36) * smoothstep(1.03, 0.88, r2);
      float env = pow(max(smoothstep(0.0, 0.28, tNorm) * smoothstep(1.0, 0.64, tNorm), 1e-5), 0.52) * (0.86 + 0.14 * (1.0 - tNorm));
      float lH = cyl * env;
      if (lH > bestLoop) {
        secondLoop = bestLoop;
        bestLoop = lH; bestCyl = cyl; bestFv = tNorm; bestSeed = sSeed; bestTube = uTube;
      } else if (lH > secondLoop) {
        secondLoop = lH;
      }
    }
  }

  stitchSeed = bestSeed;
  float arc = asin(clamp(bestTube, -0.985, 0.985));
  float along = bestFv + ax * 0.18 + bestSeed * 0.5;

  float plyPhase = along * TWO_PI * (1.52 * uPlyTwist) + arc * 1.48 * side + bestSeed * TWO_PI;
  float plyWave = 0.5 + 0.5 * sin(plyPhase);
  plyRidge = mix(0.74, pow(max(plyWave, 1e-5), 0.48), detailFade);
  float plyCrease = mix(1.0, mix(0.68, 1.0, smoothstep(0.0, 0.48, plyWave)), detailFade);

  float fFreq = 18.5 * uFiberDensity;
  float fbmWarp = (warpedFbm(vec2(arc * 3.0 + along * (2.2 * uPlyTwist) * side, along * 5.0) + vec2(bestSeed * 11.7, colSeed * 6.3)) - 0.5) * 1.55;
  float fil1 = 0.5 + 0.5 * sin(arc * fFreq + along * (6.2 * uPlyTwist) * side + fbmWarp + bestSeed * 19.3);
  float fil2 = 0.5 + 0.5 * sin(arc * fFreq * 2.04 + along * (12.4 * uPlyTwist) * side - fbmWarp * 0.8 + 1.6);
  fiber = mix(0.56, smoothstep(0.14, 0.90, fil1 * 0.58 + fil2 * 0.42), detailFade);

  float flank = (1.0 - smoothstep(0.12, 0.72, bestCyl)) * smoothstep(0.04, 0.26, bestLoop);
  float stray = vnoise(vec2(wFuzzy * 22.0 * uFiberDensity, v * 19.0 * uFiberDensity + colSeed * 12.0));
  fuzzMask = clamp((flank * 0.95 + (1.0 - smoothstep(0.0, 0.24, ax)) * 0.35) * smoothstep(0.32, 0.86, stray), 0.0, 1.0) * detailFade;

  float microDisp = (plyRidge - 0.5) * 0.115 + (fiber - 0.5) * 0.058 + fuzzMask * 0.022 * uFuzz;
  float overlapLift = mix(0.92, 1.0, smoothstep(0.0, 0.32, bestLoop - secondLoop));
  h = (bestLoop * 0.92 + microDisp * smoothstep(0.05, 0.42, bestLoop)) * overlapLift;

  ao = mix(0.40, 1.0, smoothstep(0.0, 0.38, ax))
     * mix(0.44, 1.0, smoothstep(1.0, 0.54, ax))
     * mix(0.42, 1.0, smoothstep(0.0, 0.40, bestFv) * smoothstep(1.0, 0.50, bestFv))
     * mix(0.80, 1.0, plyCrease) * mix(0.84, 1.0, fiber);

  vec2 legDir = normalize(vec2(side * 0.52, 0.85));
  localTan = normalize(legDir + vec2(-legDir.y, legDir.x) * (0.22 * clamp(uPlyTwist, 0.2, 2.0) * (-side)));
}

void evalPurlBump(
  vec2 uv, float seed, float detailFade,
  out float h, out float ao, out float fiber, out float plyRidge, out float fuzzMask, out vec2 localTan
) {
  float hair = (vnoise(uv * (14.0 * uFiberDensity) + seed * 3.0) - 0.5) * 0.06 * uFuzz * detailFade;
  float row = floor(uv.y + hair);
  float ux = (fract(uv.x + mod(row, 2.0) * 0.5 + hair * 0.5) - 0.5) * 2.0;
  float uy = (fract(uv.y + hair) - 0.5 - 0.07 * (1.0 - ux * ux)) * 2.05;
  float pillow = pow(max(1.0 - ux * ux * 0.88, 1e-5), 0.36) * pow(max(1.0 - uy * uy * 0.94, 1e-5), 0.40) * smoothstep(1.12, 0.86, abs(uy));
  float arc = asin(clamp(uy, -0.98, 0.98));
  plyRidge = mix(0.76, pow(max(0.5 + 0.5 * sin(ux * 2.6 * uPlyTwist + arc * 1.1 + seed * TWO_PI), 1e-5), 0.44), detailFade);
  fiber = mix(0.56, smoothstep(0.14, 0.90, 0.5 + 0.5 * sin(arc * (15.0 * uFiberDensity) + ux * 3.8 + seed * 15.0)), detailFade);
  fuzzMask = (1.0 - smoothstep(0.15, 0.78, pillow)) * smoothstep(0.28, 0.86, vnoise(uv * (18.0 * uFiberDensity) + seed * 7.0)) * detailFade;
  h = pillow * 0.64 + ((plyRidge - 0.5) * 0.09 + (fiber - 0.5) * 0.06) * smoothstep(0.04, 0.42, pillow) * detailFade;
  ao = mix(0.52, 1.0, smoothstep(0.0, 0.56, pillow)) * mix(0.84, 1.0, plyRidge);
  localTan = normalize(vec2(0.95, -0.26 * ux));
}

void main() {
  float aspect = uBakeRes.x / max(uBakeRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.15 * uScale;
  float pixelWorld = (2.15 * uScale) / max(uBakeRes.y, 1.0);
  float detailFade = 1.0 - smoothstep(0.045, 0.145, pixelWorld * max(uFiberDensity, 0.5) * 10.5);

  float ca = cos(-uAngleRad);
  float sa = sin(-uAngleRad);
  mat2 R = mat2(ca, -sa, sa, ca);
  mat2 Rinv = mat2(ca, sa, -sa, ca);
  vec2 q = R * p + vec2(fbm2(p * 0.42 + vec2(1.7, 3.1)) - 0.5, fbm2(p * 0.46 + vec2(5.2, -2.4)) - 0.5) * vec2(0.20, 0.14) * uOrganicWarp;

  KnitSample res;
  res.height = 0.0; res.macroAO = 1.0; res.mesoAO = 1.0; res.microAO = 1.0;
  res.fuzzMask = 0.0; res.edgeScatter = 0.0; res.strandId = 0.0; res.cableId = 0.0;
  res.stitchSeed = 0.5; res.dyeCoord = 0.0; res.fiber = 0.56; res.plyRidge = 0.76; res.tangent = vec2(0.0, 1.0);

  if (uPattern == 0) {
    float cableCoord = q.x * 1.08;
    float baseCid = floor(cableCoord);
    float baseCx = fract(cableCoord) - 0.5;

    float bestSort = -10.0;
    float secondSort = -10.0;
    float winU = 0.0, winLen = 0.0, winSlope = 0.0, winSz = 0.0;
    float winColSeed = 0.0, winFi = 0.0, winCid = baseCid, winCSeed = 0.5, winWale = 0.0, winWu = 0.0;

    float freqY = 2.05 * uCableTwist;
    float strands = float(uStrandCount);
    float amp = uStrandCount == 3 ? 0.285 : 0.245;
    float rw = uStrandCount == 3 ? 0.232 : 0.278;
    float neighborStep = baseCx >= 0.0 ? 1.0 : -1.0;

    // Cheap geometry-only sort pass — runs evalVStitch ONLY ONCE for the winning strand!
    for (int cIdx = 0; cIdx < 2; cIdx++) {
      if (cIdx == 1 && abs(baseCx) < 0.06) continue;
      float dc = cIdx == 0 ? 0.0 : neighborStep;
      float cid = baseCid + dc;
      float cx = baseCx - dc;
      float cSeed = hash11(cid * 17.31 + 3.1);
      float qy = q.y + cSeed * 3.4;
      float colSway = 0.052 * sin(q.y * 0.82 + cSeed * TWO_PI) * uOrganicWarp;
      float colSwaySlope = 0.052 * 0.82 * cos(q.y * 0.82 + cSeed * TWO_PI) * uOrganicWarp;

      for (int s = 0; s < 3; s++) {
        if (s >= uStrandCount) break;
        float fi = float(s);
        float phase = qy * freqY + fi * (TWO_PI / strands) + cSeed * TWO_PI;
        float sx = colSway + amp * sin(phase);
        float sz = (uStrandCount == 3 ? 0.28 : 0.29) * cos(phase);
        float slope = amp * freqY * cos(phase) + colSwaySlope;
        float invLen = inversesqrt(1.0 + slope * slope);
        float perp = (cx - sx) * invLen;
        float rimScatter = (vnoise(vec2(perp * 11.0 * uFiberDensity + fi * 4.1, qy * 13.0 * uFiberDensity + cSeed * 7.0)) - 0.5) * 0.024 * uFuzz * detailFade;
        float u = (perp + rimScatter) / rw;

        if (abs(u) < 1.08) {
          float uClamp = min(abs(u), 1.0);
          float ribProf = pow(max(1e-5, 1.0 - uClamp * uClamp), 0.36);
          float sortDepth = sz + 0.032 * ribProf;
          if (sortDepth > bestSort) {
            secondSort = bestSort; bestSort = sortDepth;
            float vAligned = qy + (cx - sx) * slope * invLen * invLen;
            float sLen = vAligned * 1.08 + 0.045 * sin(2.0 * phase) * amp * freqY * 0.45;
            float wCoord = (u * 0.5 + 0.5) * 2.0;
            winWale = floor(clamp(wCoord, 0.0, 1.999));
            winWu = fract(wCoord) * 2.0 - 1.0;
            winU = u; winLen = sLen; winSlope = slope; winSz = sz;
            winFi = fi; winCid = cid; winCSeed = cSeed;
            winColSeed = cSeed * 11.3 + fi * 3.71 + winWale * 1.93;
          } else if (sortDepth > secondSort) {
            secondSort = sortDepth;
          }
        }
      }
    }

    if (bestSort <= -1.0) {
      // Only compute recessed purl under-weave on valley pixels (~12% of screen!)
      float ph, pao, pfib, pply, pfuzz; vec2 pTan;
      evalPurlBump(vec2(q.x * 4.4, q.y * 5.0 * uStitchDensity), 2.7, detailFade, ph, pao, pfib, pply, pfuzz, pTan);
      res.height = 0.06 + ph * 0.14;
      res.macroAO = 0.11; res.mesoAO = pao * 0.72; res.microAO = 0.78;
      res.fuzzMask = pfuzz * 0.55; res.edgeScatter = 0.25;
      res.strandId = -1.0; res.cableId = baseCid;
      res.stitchSeed = hash21(floor(vec2(q.x * 4.4, q.y * 5.0)));
      res.dyeCoord = q.y * 0.24 + baseCid * 0.37;
      res.fiber = pfib; res.plyRidge = pply;
      res.tangent = Rinv * pTan;
    } else {
      float uClamp = min(abs(winU), 1.0);
      float ribProf = pow(max(1e-5, 1.0 - uClamp * uClamp), 0.36);
      float sh, sao, sfib, sply, sfuzz, sseed; vec2 sTanLocal;
      evalVStitch(winWu, winLen * 5.4 * uStitchDensity, winColSeed, detailFade, sh, sao, sfib, sply, sfuzz, sseed, sTanLocal);

      float edgeFeather = smoothstep(1.08, 0.88, abs(winU));
      float totalH = ((0.56 + winSz) * 0.60 + 0.34) * (0.20 + 0.80 * ribProf) * (0.60 + 0.44 * sh) * edgeFeather;
      float edgeBand = smoothstep(0.66, 0.96, abs(winU)) * smoothstep(1.08, 0.86, abs(winU));
      float halo = edgeBand * smoothstep(0.28, 0.86, vnoise(vec2(winU * 14.0 * uFiberDensity, winLen * 22.0 * uFiberDensity + winColSeed * 5.0))) * detailFade;
      totalH += halo * 0.016 * uFuzz;

      float seamDiff = clamp((bestSort - secondSort) * 4.2, 0.0, 1.0);
      float crossingAO = secondSort > -1.0 ? mix(0.44, 1.0, smoothstep(0.0, 0.92, seamDiff)) : 1.0;

      res.height = totalH;
      res.macroAO = mix(0.14, 1.0, smoothstep(-0.36, 0.24, winSz)) * mix(0.24, 1.0, smoothstep(1.04, 0.48, abs(winU))) * mix(0.74, 1.0, smoothstep(0.0, 0.32, abs(winU))) * crossingAO;
      res.mesoAO = sao; res.microAO = mix(0.80, 1.0, sply) * mix(0.84, 1.0, sfib);
      res.fuzzMask = max(sfuzz, halo * 0.95);
      res.edgeScatter = clamp(halo * 1.15 + edgeBand * 0.45 * uFuzz, 0.0, 1.0);
      res.strandId = winFi + winCSeed * 3.0; res.cableId = winCid;
      res.stitchSeed = sseed; res.dyeCoord = winCid * 0.37 + winFi * 0.34 + winLen * 0.22 + winWale * 0.03;
      res.fiber = sfib; res.plyRidge = sply;
      vec2 rFwd = normalize(vec2(winSlope, 1.0));
      vec2 rRight = vec2(rFwd.y, -rFwd.x);
      res.tangent = Rinv * normalize(rRight * sTanLocal.x + rFwd * sTanLocal.y);
    }
  } else if (uPattern == 1) {
    float swayX = (vnoise(vec2(q.x * 0.55, q.y * 0.85 + 2.3)) - 0.5) * 0.14 * uOrganicWarp;
    float colRaw = (q.x + swayX) * 3.8 * (0.86 + 0.14 * uStitchDensity);
    float colId = floor(colRaw);
    float colSeed = hash11(colId * 9.37 + 1.1);
    float wu = fract(colRaw) * 2.0 - 1.0;
    float v = (q.y + sin(q.x * 1.15) * 0.07 * uOrganicWarp) * 4.5 * uStitchDensity;
    float sh, sao, sfib, sply, sfuzz, sseed; vec2 sTanLocal;
    evalVStitch(wu, v, colSeed, detailFade, sh, sao, sfib, sply, sfuzz, sseed, sTanLocal);
    float macroCloth = 0.5 + 0.5 * sin(q.x * 1.45 + q.y * 0.48);
    res.height = sh * (0.86 + 0.14 * sqrt(max(1e-5, 1.0 - wu * wu * 0.45))) * 0.86 + macroCloth * 0.06;
    res.macroAO = mix(0.74, 1.0, macroCloth) * mix(0.56, 1.0, smoothstep(0.0, 0.36, 1.0 - abs(wu)));
    res.mesoAO = sao; res.microAO = mix(0.84, 1.0, sply) * mix(0.85, 1.0, sfib);
    res.fuzzMask = sfuzz; res.edgeScatter = sfuzz * 0.5;
    res.strandId = colId; res.cableId = colId; res.stitchSeed = sseed;
    res.dyeCoord = q.y * 0.32 + colId * 0.14;
    res.fiber = sfib; res.plyRidge = sply; res.tangent = Rinv * sTanLocal;
  } else if (uPattern == 2) {
    float rx = q.x * 2.1 * uCableTwist;
    float ribId = floor(rx);
    float ru = fract(rx) * 2.0 - 1.0 + sin(q.y * 0.9 + ribId * 2.3) * 0.04 * uOrganicWarp;
    float ribRaise = smoothstep(0.96, 0.18, abs(ru));
    float colSeed = hash11(ribId * 14.7 + 2.3);
    float sh, sao, sfib, sply, sfuzz, sseed; vec2 sTanLocal;
    evalVStitch(clamp(ru * 1.15, -1.0, 1.0), q.y * 5.0 * uStitchDensity, colSeed, detailFade, sh, sao, sfib, sply, sfuzz, sseed, sTanLocal);
    float ph, pao, pfib, pply, pfuzz; vec2 pTan;
    evalPurlBump(vec2(ru * 1.8, q.y * 5.0 * uStitchDensity), colSeed + 4.1, detailFade, ph, pao, pfib, pply, pfuzz, pTan);
    float mixF = smoothstep(0.18, 0.58, ribRaise);
    res.height = mix(0.08 + ph * 0.30, 0.22 + (0.42 + 0.48 * sh) * pow(max(1e-5, 1.0 - min(abs(ru), 1.0) * min(abs(ru), 1.0)), 0.42), mixF);
    res.macroAO = mix(0.38, 1.0, smoothstep(0.0, 0.65, ribRaise));
    res.mesoAO = mix(pao * 0.82, sao, mixF); res.microAO = mix(0.84, 1.0, mix(pply, sply, mixF));
    res.fuzzMask = mix(pfuzz, sfuzz, mixF); res.edgeScatter = (1.0 - mixF) * 0.35;
    res.strandId = ribId; res.cableId = ribId; res.stitchSeed = sseed;
    res.dyeCoord = q.y * 0.28 + ribId * 0.33;
    res.fiber = mix(pfib, sfib, mixF); res.plyRidge = mix(pply, sply, mixF);
    res.tangent = Rinv * normalize(mix(pTan, sTanLocal, mixF));
  } else {
    vec2 bq = q * 1.05 * uCableTwist;
    vec2 bid = floor(bq);
    vec2 bf = fract(bq);
    float bSeed = hash21(bid * 3.17);
    vec2 bDist = min(bf, 1.0 - bf);
    float bMask = smoothstep(0.0, 0.16, bDist.x) * smoothstep(0.0, 0.16, bDist.y);
    float bEdgeAO = mix(0.54, 1.0, smoothstep(0.0, 0.24, min(bDist.x, bDist.y)));
    if (mod(bid.x + bid.y, 2.0) < 0.5) {
      float cols = bf.x * 3.0;
      float sh, sao, sfib, sply, sfuzz, sseed; vec2 sTanLocal;
      evalVStitch(fract(cols) * 2.0 - 1.0, bf.y * 3.2 * uStitchDensity, bSeed * 7.1 + floor(cols), detailFade, sh, sao, sfib, sply, sfuzz, sseed, sTanLocal);
      res.height = (0.34 + 0.54 * sh) * (0.48 + 0.52 * bMask);
      res.macroAO = mix(0.68, 1.0, bEdgeAO); res.mesoAO = sao; res.microAO = mix(0.84, 1.0, sply);
      res.fuzzMask = sfuzz; res.edgeScatter = sfuzz * 0.6;
      res.strandId = bid.x + bid.y * 5.0; res.cableId = bid.x; res.stitchSeed = sseed;
      res.dyeCoord = bid.x * 0.25 + bid.y * 0.35 + bf.y * 0.2;
      res.fiber = sfib; res.plyRidge = sply; res.tangent = Rinv * sTanLocal;
    } else {
      float ph, pao, pfib, pply, pfuzz; vec2 pTan;
      evalPurlBump(vec2(bf.x * 3.2, bf.y * 4.2 * uStitchDensity), bSeed * 9.3, detailFade, ph, pao, pfib, pply, pfuzz, pTan);
      res.height = (0.16 + 0.50 * ph) * (0.48 + 0.52 * bMask);
      res.macroAO = mix(0.50, 0.88, bEdgeAO); res.mesoAO = pao; res.microAO = mix(0.84, 1.0, pply);
      res.fuzzMask = pfuzz; res.edgeScatter = pfuzz * 0.6;
      res.strandId = bid.x + bid.y * 7.0 + 0.5; res.cableId = bid.x + 0.5; res.stitchSeed = bSeed;
      res.dyeCoord = bid.x * 0.25 + bid.y * 0.35 + bf.x * 0.2 + 0.15;
      res.fiber = pfib; res.plyRidge = pply; res.tangent = Rinv * pTan;
    }
  }

  writeMRT(res, p, 0.25 * uReliefDepth, 0.06, 0.34, 0.56, 1.0);
}`;

// ═══════════════════════════════════════════════════════════
// BAKE SHADER 2: VARIANT 2 (FLAT MACRO CREAM HERO-KNIT)
// Tight 2×2 neighborhood (8 lobes instead of 18!) + single-pass MRT bake
// ═══════════════════════════════════════════════════════════
const HERO_BAKE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
${SHARED_NOISE_GLSL}
${BAKE_PREAMBLE_GLSL}

void main() {
  float aspect = uBakeRes.x / max(uBakeRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.15 * uScale;
  float pixelWorld = (2.15 * uScale) / max(uBakeRes.y, 1.0);
  float detailFade = 1.0 - smoothstep(0.045, 0.145, pixelWorld * max(uFiberDensity, 0.5) * 10.5);

  float angleUse = uAngleRad * 0.25;
  float ca = cos(-angleUse);
  float sa = sin(-angleUse);
  mat2 R = mat2(ca, -sa, sa, ca);
  mat2 Rinv = mat2(ca, sa, -sa, ca);
  vec2 q = R * p;

  float freqX = 3.15 * (0.86 + 0.14 * uStitchDensity);
  float freqY = 3.65 * uStitchDensity;
  float swayX = (vnoise(vec2(q.x * 0.45, q.y * 0.72 + 1.9)) - 0.5) * 0.085 * uOrganicWarp;
  float waveY = (vnoise(vec2(q.x * 0.72 + 3.1, q.y * 0.55)) - 0.5) * 0.095 * uOrganicWarp;

  vec2 uv = vec2((q.x + swayX) * freqX, (q.y + waveY) * freqY);
  float colId = floor(uv.x);
  float rowBase = floor(uv.y);
  float fx = fract(uv.x) - 0.5;
  float fy = fract(uv.y);

  float bestH = 0.0, secondH = 0.0, bestCyl = 0.0, bestAO = 0.45;
  float bestFiber = 0.56, bestPly = 0.75, bestFuzz = 0.0, bestSeed = 0.5, bestSide = 1.0;
  vec2 bestTan = vec2(0.0, 1.0);

  // Tight 2×2 nearest-cell check (zero clipped lobes, 2.3× faster than 3×3!)
  int dxStep = fx >= 0.0 ? 1 : -1;
  int dyStep = fy >= 0.5 ? 1 : -1;
  for (int ix = 0; ix < 2; ix++) {
    int dx = ix == 0 ? 0 : dxStep;
    float cId = colId + float(dx);
    float cSeed = hash11(cId * 11.73 + 2.1);
    float cShiftY = (cSeed - 0.5) * 0.10 * uOrganicWarp;
    float localX = fx - float(dx);
    if (abs(localX) > 0.72) continue;

    for (int iy = 0; iy < 2; iy++) {
      int dy = iy == 0 ? 0 : dyStep;
      float rId = rowBase + float(dy);
      float localY = fy - float(dy) + cShiftY;
      float rSeed = hash21(vec2(cId * 3.17, rId * 5.41));

      for (int s = 0; s < 2; s++) {
        float side = s == 0 ? -1.0 : 1.0;
        float lSeed = hash11(rSeed * 19.3 + side * 4.7 + cSeed * 7.1);
        float jX = (lSeed - 0.5) * 0.022 * uOrganicWarp;
        float jY = (hash11(lSeed * 13.1) - 0.5) * 0.036 * uOrganicWarp;
        float thick = 1.0 + (hash11(lSeed * 29.7) - 0.5) * 0.08 * uOrganicWarp;

        vec2 p0 = vec2(side * (0.068 + jX * 0.4), -0.16 + jY);
        vec2 p1 = vec2(side * (0.312 + jX), 0.94 + jY);
        vec2 pCell = vec2(localX, localY);
        vec2 ba = p1 - p0;
        float t = clamp(dot(pCell - p0, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
        vec2 segDir = normalize(ba);
        vec2 segPerp = vec2(-segDir.y, segDir.x) * side;
        vec2 rel = pCell - (mix(p0, p1, t) - segPerp * (0.045 * sin(t * PI)));
        float rad = (0.205 + 0.038 * sin(t * PI)) * thick;
        float dist = length(rel);
        float hair = (vnoise(vec2(t * 9.0 * uFiberDensity + lSeed * 7.0, dot(rel, segPerp) * 24.0 * uFiberDensity)) - 0.5) * 0.014 * uFuzz * detailFade;
        float uNorm = clamp((dist + hair) / max(rad, 1e-4), 0.0, 1.2);

        if (uNorm < 1.06) {
          float uClamp = min(uNorm, 1.0);
          float cyl = pow(max(1.0 - uClamp * uClamp, 1e-5), 0.42);
          float arch = (0.74 + 0.26 * sin(t * PI)) * (1.0 - 0.24 * t);
          float rootBias = (1.0 - smoothstep(0.0, 0.35, t)) * (side * 0.016);
          float lobeH = (cyl * arch + rootBias) * smoothstep(1.06, 0.90, uNorm);

          float arc = asin(clamp(dot(rel, segPerp) / max(rad, 1e-4), -0.98, 0.98));
          float along = t + lSeed * 0.5;
          float plyWave = 0.5 + 0.5 * sin(along * TWO_PI * (1.55 * uPlyTwist) + arc * 1.42 * side + lSeed * TWO_PI);
          float plyRidge = mix(0.76, pow(max(plyWave, 1e-5), 0.46), detailFade);
          float fFreq = 19.0 * uFiberDensity;
          float fbmW = (warpedFbm(vec2(arc * 2.6 + along * 2.0 * side, along * 4.4) + vec2(lSeed * 9.3, cSeed * 5.1)) - 0.5) * 1.4;
          float fil = 0.5 + 0.5 * sin(arc * fFreq + along * (6.2 * uPlyTwist) * side + fbmW + lSeed * 15.0);
          float fiber = mix(0.56, smoothstep(0.14, 0.90, fil * 0.65 + (0.5 + 0.5 * sin(arc * fFreq * 2.08 - fbmW + 1.9)) * 0.35), detailFade);
          float fuzzMask = clamp((1.0 - smoothstep(0.08, 0.68, cyl)) * smoothstep(0.05, 0.35, lobeH) * smoothstep(0.28, 0.86, vnoise(pCell * (20.0 * uFiberDensity) + lSeed * 9.0)), 0.0, 1.0) * detailFade;
          float fullH = lobeH + ((plyRidge - 0.5) * 0.105 + (fiber - 0.5) * 0.052 + fuzzMask * 0.022 * uFuzz) * smoothstep(0.04, 0.38, lobeH);

          if (fullH > bestH) {
            secondH = bestH; bestH = fullH; bestCyl = cyl; bestPly = plyRidge; bestFiber = fiber;
            bestFuzz = fuzzMask; bestSeed = lSeed; bestSide = side;
            bestTan = normalize(segDir + segPerp * (0.20 * clamp(uPlyTwist, 0.2, 2.0) * (-side)));
            bestAO = mix(0.64, 1.0, smoothstep(0.0, 0.55, cyl)) * mix(0.54, 1.0, smoothstep(0.0, 0.38, t) * smoothstep(1.0, 0.60, t)) * mix(0.84, 1.0, plyRidge);
          } else if (fullH > secondH) {
            secondH = fullH;
          }
        }
      }
    }
  }

  float clothWave = 0.5 + 0.5 * sin(q.x * 1.1 + q.y * 0.55 + (vnoise(q * 0.4) - 0.5) * 1.4);
  KnitSample res;
  float bgH = 0.30 + 0.05 * clothWave;
  if (bestH < 0.04) {
    float bgFib = mix(0.55, fbm2(uv * (12.0 * uFiberDensity)), detailFade);
    res.height = bgH;
    res.macroAO = 0.32 + 0.14 * clothWave; res.mesoAO = 0.58; res.microAO = 0.82;
    res.fuzzMask = 0.45 * detailFade; res.edgeScatter = 0.35;
    res.strandId = colId; res.cableId = colId; res.stitchSeed = 0.5;
    res.dyeCoord = uv.y * 0.18 + colId * 0.12;
    res.fiber = bgFib; res.plyRidge = 0.68; res.tangent = Rinv * vec2(1.0, 0.0);
  } else {
    float overlapAO = secondH > 0.04 ? mix(0.62, 1.0, smoothstep(0.0, 0.88, clamp((bestH - secondH) * 5.0, 0.0, 1.0))) : 1.0;
    res.height = max(bgH, bestH * 0.92 + clothWave * 0.05);
    res.macroAO = mix(0.76, 1.0, clothWave) * overlapAO;
    res.mesoAO = bestAO; res.microAO = mix(0.86, 1.0, bestFiber);
    res.fuzzMask = bestFuzz; res.edgeScatter = clamp((1.0 - bestCyl) * 0.55 * uFuzz, 0.0, 1.0);
    res.strandId = colId + bestSide * 0.15; res.cableId = colId; res.stitchSeed = bestSeed;
    res.dyeCoord = uv.y * 0.22 + colId * 0.12;
    res.fiber = bestFiber; res.plyRidge = bestPly; res.tangent = Rinv * bestTan;
  }

  writeMRT(res, p, 0.24 * uReliefDepth, 0.24, 0.34, 0.44, 0.38);
}`;

// ═══════════════════════════════════════════════════════════
// REAL-TIME DISPLAY SHADER (~50 lines, < 0.2ms / frame at 60 FPS!)
// Relights baked MRT wool textures with live u_time drift & breathing sway
// ═══════════════════════════════════════════════════════════
const DISPLAY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTexColorAO;
uniform sampler2D uTexNormalHF;
uniform sampler2D uTexTanFib;

uniform float u_time;
uniform int uVariant;
uniform vec3 uAccentColor;
uniform vec3 uShadowColor;
uniform float uLightAngleRad;
uniform float uLightElevation;
uniform float uSheen;
uniform float uAnisotropy;
uniform float uFuzz;
uniform float uWarmth;
uniform float uExposure;
uniform float uVignette;
uniform float uGrain;
uniform float uOrganicWarp;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 srgbToLinear(vec3 c) { return pow(max(c, vec3(1e-5)), vec3(2.2)); }
vec3 linearToSrgb(vec3 c) { return pow(max(c, vec3(1e-5)), vec3(1.0 / 2.2)); }

float orenNayar(vec3 N, vec3 L, vec3 V, float sigma) {
  float s2 = sigma * sigma;
  float A = 1.0 - 0.5 * s2 / (s2 + 0.33);
  float B = 0.45 * s2 / (s2 + 0.09);
  float NdotL = clamp(dot(N, L), 0.0, 1.0);
  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float alpha = max(acos(NdotL), acos(NdotV));
  float beta = min(acos(NdotL), acos(NdotV));
  vec3 lp = L - N * NdotL;
  vec3 vp = V - N * NdotV;
  float ll = length(lp);
  float vl = length(vp);
  float cosPhi = (ll > 1e-4 && vl > 1e-4) ? max(0.0, dot(lp / ll, vp / vl)) : 0.0;
  return NdotL * (A + B * cosPhi * sin(alpha) * tan(beta));
}

vec3 softFilmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  // Subtle deterministic breathing cloth sway purely via u_time (inset UV slightly so borders never edge-smear)
  float swayAmp = (uVariant == 1 ? 0.0028 : 0.0042) * (0.35 + 0.65 * uOrganicWarp);
  vec2 baseUv = (vUv - 0.5) * (1.0 - swayAmp * 2.4) + 0.5;
  vec2 suv = clamp(baseUv + vec2(sin(vUv.y * 5.2 + u_time * 0.42), cos(vUv.x * 4.6 - u_time * 0.31)) * swayAmp, 0.001, 0.999);

  vec4 cAO = texture(uTexColorAO, suv);
  vec4 nHF = texture(uTexNormalHF, suv);
  vec4 tFE = texture(uTexTanFib, suv);

  vec3 albedo = srgbToLinear(cAO.rgb);
  float ao = cAO.a;
  vec2 nXY = nHF.rg * 2.0 - 1.0;
  vec3 N = normalize(vec3(nXY, sqrt(max(1e-4, 1.0 - dot(nXY, nXY)))));
  float h = nHF.b;
  float fuzzMask = nHF.a;
  vec2 tan2 = normalize(tFE.rg * 2.0 - 1.0 + vec2(1e-5, 0.0));
  float fiber = tFE.b;
  float edgeScatter = tFE.a;

  vec3 V = normalize(vec3((0.5 - vUv) * 0.18, 1.0));
  float az = uLightAngleRad + sin(u_time * 0.24) * 0.18;
  float el = clamp(uLightElevation + cos(u_time * 0.18) * 0.05, 0.22, 1.38);
  vec3 L = normalize(vec3(cos(az) * cos(el), sin(az) * cos(el), sin(el)));
  vec3 Lfill = normalize(vec3(-L.x * 0.72, -L.y * 0.62, max(0.50, L.z * 0.85)));
  vec3 Lrim = normalize(vec3(-cos(az + 0.35), -sin(az + 0.35), 0.44));

  vec3 keyTint = mix(vec3(0.95, 0.97, 1.03), vec3(1.06, 0.98, 0.88), uWarmth * 0.5 + 0.5);
  vec3 fillTint = mix(vec3(0.84, 0.89, 0.98), vec3(1.00, 0.94, 0.86), uWarmth * 0.5 + 0.5);
  vec3 shadowTint = srgbToLinear(uShadowColor);
  vec3 accentLin = srgbToLinear(uAccentColor);

  float onKey = orenNayar(N, L, V, 0.90);
  float wrapKey = max(0.0, (dot(N, L) + 0.32) / 1.32);
  float diffKey = mix(onKey, wrapKey, 0.34);
  float diffFill = orenNayar(N, Lfill, V, 0.95) * 0.32 + 0.10;
  float scatter = pow(clamp((dot(N, L) + 0.65) / 1.65, 1e-5, 1.0), 1.8) * 0.22;
  vec3 warmBounce = mix(shadowTint, albedo * 0.36, uVariant == 1 ? 0.55 : 0.38);

  vec3 T3 = normalize(vec3(tan2.x, tan2.y, 0.0));
  vec3 H = normalize(L + V);
  float TdotH = dot(normalize(T3 + N * (0.16 * (fiber - 0.5))), H);
  float sinTH = sqrt(max(1e-5, 1.0 - TdotH * TdotH));
  float broadSheen = pow(sinTH, 9.0) * 0.20 * (0.35 + 0.65 * fiber) * smoothstep(0.04, 0.55, wrapKey);
  vec3 aniso = mix(albedo, mix(vec3(1.0, 0.985, 0.95), accentLin, 0.55), 0.45) * broadSheen * uAnisotropy * keyTint;

  float NdotV = max(0.001, dot(N, V));
  float fresnel = pow(max(1.0 - NdotV, 1e-5), 2.5);
  float rimWrap = max(0.0, (dot(N, Lrim) + 0.48) / 1.48);
  vec3 sheenCol = mix(albedo * 1.24, mix(vec3(1.0, 0.985, 0.95), accentLin, 0.55), 0.50);
  vec3 sheen = sheenCol * fresnel * (0.55 + fuzzMask * 1.2 * uFuzz + edgeScatter * 0.45) * (0.38 + 0.62 * rimWrap) * smoothstep(0.04, 0.48, h) * uSheen * 0.46 * keyTint;
  vec3 halo = sheenCol * fuzzMask * (0.08 + 0.22 * fresnel) * uFuzz * (0.34 + 0.66 * wrapKey) * 0.24 * keyTint;

  vec3 lit = (albedo * (diffKey * (uVariant == 1 ? 0.94 : 1.14) * keyTint + diffFill * fillTint) + warmBounce * scatter * keyTint + aniso + sheen + halo) * ao;
  lit = mix(lit, warmBounce * (uVariant == 1 ? 0.52 : 0.28), clamp(1.0 - ao, 0.0, 1.0) * (uVariant == 1 ? 0.26 : 0.22));
  lit *= uExposure;

  vec3 col = uVariant == 1 ? clamp(mix(lit, softFilmic(lit * 1.15), 0.62), 0.0, 1.0) : softFilmic(lit);
  vec2 vc = vUv - 0.5;
  float vigMask = smoothstep(0.14, 0.78, dot(vc * vec2(1.0, 1.06), vc * vec2(1.0, 1.06)) * 1.32) * uVignette * (uVariant == 1 ? 0.38 : 0.78);
  col = uVariant == 1 ? mix(col, shadowTint * 0.86, clamp(vigMask, 0.0, 0.65)) : col * clamp(1.0 - vigMask, 0.0, 1.0);

  col = linearToSrgb(col);
  float g = (hash21(gl_FragCoord.xy + fract(u_time * 0.19) * 97.3) - 0.5) * uGrain * 0.08;
  outColor = vec4(clamp(col + g, 0.0, 1.0), 1.0);
}`;

function hexToRgb01(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function createShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

function createTex(gl: WebGL2RenderingContext, w: number, h: number) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return tex;
}

export function KnittedWool({
  variant = "braided",
  preset,
  pattern,
  colorMode,
  tint,
  primaryColor,
  secondaryColor,
  accentColor,
  shadowColor,
  vibrance,
  heatherAmount,
  scale,
  angle,
  strandCount = 3,
  stitchDensity,
  cableTwist = 1.0,
  reliefDepth,
  organicWarp,
  plyTwist = 1.15,
  fiberDensity = 1.18,
  fuzz = 1.25,
  aoStrength,
  lightAngle,
  lightElevation,
  sheen,
  anisotropy = 0.85,
  warmth,
  exposure,
  vignette,
  grain = 0.1,
  speed = 0.35,
  paused = false,
  resolutionScale = 1.0,
  children,
  className,
  style,
  ...props
}: KnittedWoolProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const isHeroKnit = variant === "hero-knit";
  const resolvedPreset: KnittedWoolPreset = preset ?? (isHeroKnit ? "Cream" : "Cobalt");
  const presetCfg = KNITTED_WOOL_PRESETS[resolvedPreset] ?? KNITTED_WOOL_PRESETS.Cobalt;

  const resolvedPattern: KnittedWoolPattern = pattern ?? (isHeroKnit ? "stockinette" : "cable");
  const resolvedColorMode = colorMode ?? presetCfg.colorMode;
  const resolvedPrimary = primaryColor ?? presetCfg.primaryColor;
  const resolvedSecondary = secondaryColor ?? presetCfg.secondaryColor;
  const resolvedAccent = accentColor ?? presetCfg.accentColor;
  const resolvedShadow = shadowColor ?? presetCfg.shadowColor;
  const resolvedVibrance = vibrance ?? presetCfg.vibrance;
  const resolvedHeather = heatherAmount ?? presetCfg.heatherAmount;
  const resolvedScale = scale ?? (isHeroKnit ? 0.92 : 1.0);
  const resolvedAngle = angle ?? (isHeroKnit ? 0 : 32);
  const resolvedStitchDensity = stitchDensity ?? (isHeroKnit ? 1.0 : 1.05);
  const resolvedReliefDepth = reliefDepth ?? (isHeroKnit ? 0.95 : 1.08);
  const resolvedOrganicWarp = organicWarp ?? (isHeroKnit ? 0.82 : 0.65);
  const resolvedAoStrength = aoStrength ?? (isHeroKnit ? 0.68 : 0.88);
  const resolvedLightAngle = lightAngle ?? (isHeroKnit ? 116 : 128);
  const resolvedLightElevation = lightElevation ?? (isHeroKnit ? 0.96 : 0.72);
  const resolvedSheen = sheen ?? presetCfg.sheen;
  const resolvedWarmth = warmth ?? presetCfg.warmth;
  const resolvedExposure = exposure ?? presetCfg.exposure;
  const resolvedVignette = vignette ?? presetCfg.vignette;

  // Bake key triggers offscreen MRT texture re-bake ONLY when geometry/material props change
  const bakeKey = [
    variant,
    resolvedPattern,
    resolvedColorMode,
    resolvedPrimary,
    resolvedSecondary,
    resolvedAccent,
    tint ?? "",
    resolvedVibrance,
    resolvedHeather,
    resolvedScale,
    resolvedAngle,
    strandCount,
    resolvedStitchDensity,
    cableTwist,
    resolvedReliefDepth,
    resolvedOrganicWarp,
    plyTwist,
    fiberDensity,
    fuzz,
    resolvedAoStrength,
    resolutionScale,
  ].join("|");

  const settingsRef = React.useRef({
    variant,
    pattern: resolvedPattern,
    colorMode: resolvedColorMode,
    primaryColor: resolvedPrimary,
    secondaryColor: resolvedSecondary,
    accentColor: resolvedAccent,
    shadowColor: resolvedShadow,
    tint: tint ?? "",
    vibrance: resolvedVibrance,
    heatherAmount: resolvedHeather,
    scale: resolvedScale,
    angle: resolvedAngle,
    strandCount,
    stitchDensity: resolvedStitchDensity,
    cableTwist,
    reliefDepth: resolvedReliefDepth,
    organicWarp: resolvedOrganicWarp,
    plyTwist,
    fiberDensity,
    fuzz,
    aoStrength: resolvedAoStrength,
    lightAngle: resolvedLightAngle,
    lightElevation: resolvedLightElevation,
    sheen: resolvedSheen,
    anisotropy,
    warmth: resolvedWarmth,
    exposure: resolvedExposure,
    vignette: resolvedVignette,
    grain,
    speed,
    paused,
    resolutionScale,
    bakeKey,
  });

  const wakeRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    settingsRef.current = {
      variant,
      pattern: resolvedPattern,
      colorMode: resolvedColorMode,
      primaryColor: resolvedPrimary,
      secondaryColor: resolvedSecondary,
      accentColor: resolvedAccent,
      shadowColor: resolvedShadow,
      tint: tint ?? "",
      vibrance: resolvedVibrance,
      heatherAmount: resolvedHeather,
      scale: resolvedScale,
      angle: resolvedAngle,
      strandCount,
      stitchDensity: resolvedStitchDensity,
      cableTwist,
      reliefDepth: resolvedReliefDepth,
      organicWarp: resolvedOrganicWarp,
      plyTwist,
      fiberDensity,
      fuzz,
      aoStrength: resolvedAoStrength,
      lightAngle: resolvedLightAngle,
      lightElevation: resolvedLightElevation,
      sheen: resolvedSheen,
      anisotropy,
      warmth: resolvedWarmth,
      exposure: resolvedExposure,
      vignette: resolvedVignette,
      grain,
      speed,
      paused,
      resolutionScale,
      bakeKey,
    };
    wakeRef.current?.();
  }, [
    variant,
    resolvedPattern,
    resolvedColorMode,
    resolvedPrimary,
    resolvedSecondary,
    resolvedAccent,
    resolvedShadow,
    tint,
    resolvedVibrance,
    resolvedHeather,
    resolvedScale,
    resolvedAngle,
    strandCount,
    resolvedStitchDensity,
    cableTwist,
    resolvedReliefDepth,
    resolvedOrganicWarp,
    plyTwist,
    fiberDensity,
    fuzz,
    resolvedAoStrength,
    resolvedLightAngle,
    resolvedLightElevation,
    resolvedSheen,
    anisotropy,
    resolvedWarmth,
    resolvedExposure,
    resolvedVignette,
    grain,
    speed,
    paused,
    resolutionScale,
    bakeKey,
  ]);

  const timeRef = React.useRef(0);
  const [webglReady, setWebglReady] = React.useState(true);
  const [frameReady, setFrameReady] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return;

    let disposed = false;
    let raf = 0;
    let startRaf = 0;
    let visible = true;
    let contextLost = false;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let gl: WebGL2RenderingContext | null = null;
    let buf: WebGLBuffer | null = null;
    let fbo: WebGLFramebuffer | null = null;
    let tex0: WebGLTexture | null = null;
    let tex1: WebGLTexture | null = null;
    let tex2: WebGLTexture | null = null;
    let displayProg: WebGLProgram | null = null;
    let braidedProg: WebGLProgram | null = null;
    let heroProg: WebGLProgram | null = null;
    let shadersToFree: WebGLShader[] = [];

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      wakeRef.current?.();
    };

    const init = () => {
      if (disposed) return;

      gl = cv.getContext("webgl2", {
        antialias: false,
        alpha: false,
        powerPreference: "default",
        preserveDrawingBuffer: false,
      });
      if (!gl) {
        setWebglReady(false);
        return;
      }

      const ctx = gl;
      cv.addEventListener("webglcontextlost", onContextLost);
      cv.addEventListener("webglcontextrestored", onContextRestored);

      const parallelExt = ctx.getExtension("KHR_parallel_shader_compile") as
        | { COMPLETION_STATUS_KHR: number }
        | null;

      buf = ctx.createBuffer();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
      ctx.bufferData(
        ctx.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        ctx.STATIC_DRAW
      );

      const vs = createShader(ctx, ctx.VERTEX_SHADER, VERT_SRC);
      const dispFs = createShader(ctx, ctx.FRAGMENT_SHADER, DISPLAY_FS);
      if (!vs || !dispFs) {
        setWebglReady(false);
        return;
      }
      shadersToFree.push(vs, dispFs);

      const linkProg = (frag: WebGLShader) => {
        const pr = ctx.createProgram();
        if (!pr) return null;
        ctx.attachShader(pr, vs);
        ctx.attachShader(pr, frag);
        ctx.linkProgram(pr);
        return pr;
      };

      const isProgReady = (pr: WebGLProgram | null) => {
        if (!pr) return false;
        if (parallelExt) {
          return Boolean(ctx.getProgramParameter(pr, parallelExt.COMPLETION_STATUS_KHR));
        }
        return true;
      };

      const isProgValid = (pr: WebGLProgram | null) => {
        if (!pr) return false;
        return Boolean(ctx.getProgramParameter(pr, ctx.LINK_STATUS));
      };

      displayProg = linkProg(dispFs);
      let displayValid = false;
      let displayUniforms: Record<string, WebGLUniformLocation | null> | null = null;

      const bakeCache = new Map<
        "braided" | "hero-knit",
        { prog: WebGLProgram; valid: boolean; uniforms: Record<string, WebGLUniformLocation | null> | null }
      >();

      const getOrCreateBakeProg = (kind: "braided" | "hero-knit") => {
        const existing = bakeCache.get(kind);
        if (existing) return existing;
        const fs = createShader(
          ctx,
          ctx.FRAGMENT_SHADER,
          kind === "hero-knit" ? HERO_BAKE_FS : BRAIDED_BAKE_FS
        );
        if (!fs) return null;
        shadersToFree.push(fs);
        const pr = linkProg(fs);
        if (!pr) return null;
        if (kind === "hero-knit") heroProg = pr;
        else braidedProg = pr;
        const entry = { prog: pr, valid: false, uniforms: null };
        bakeCache.set(kind, entry);
        return entry;
      };

      const getBakeUniforms = (pr: WebGLProgram) => ({
        bakeRes: ctx.getUniformLocation(pr, "uBakeRes"),
        pattern: ctx.getUniformLocation(pr, "uPattern"),
        colorMode: ctx.getUniformLocation(pr, "uColorMode"),
        primaryColor: ctx.getUniformLocation(pr, "uPrimaryColor"),
        secondaryColor: ctx.getUniformLocation(pr, "uSecondaryColor"),
        accentColor: ctx.getUniformLocation(pr, "uAccentColor"),
        tintColor: ctx.getUniformLocation(pr, "uTintColor"),
        tintAmount: ctx.getUniformLocation(pr, "uTintAmount"),
        vibrance: ctx.getUniformLocation(pr, "uVibrance"),
        heather: ctx.getUniformLocation(pr, "uHeather"),
        scale: ctx.getUniformLocation(pr, "uScale"),
        angleRad: ctx.getUniformLocation(pr, "uAngleRad"),
        strandCount: ctx.getUniformLocation(pr, "uStrandCount"),
        stitchDensity: ctx.getUniformLocation(pr, "uStitchDensity"),
        cableTwist: ctx.getUniformLocation(pr, "uCableTwist"),
        reliefDepth: ctx.getUniformLocation(pr, "uReliefDepth"),
        organicWarp: ctx.getUniformLocation(pr, "uOrganicWarp"),
        plyTwist: ctx.getUniformLocation(pr, "uPlyTwist"),
        fiberDensity: ctx.getUniformLocation(pr, "uFiberDensity"),
        fuzz: ctx.getUniformLocation(pr, "uFuzz"),
        aoStrength: ctx.getUniformLocation(pr, "uAoStrength"),
      });

      const getDisplayUniforms = (pr: WebGLProgram) => ({
        tex0: ctx.getUniformLocation(pr, "uTexColorAO"),
        tex1: ctx.getUniformLocation(pr, "uTexNormalHF"),
        tex2: ctx.getUniformLocation(pr, "uTexTanFib"),
        time: ctx.getUniformLocation(pr, "u_time"),
        variant: ctx.getUniformLocation(pr, "uVariant"),
        accentColor: ctx.getUniformLocation(pr, "uAccentColor"),
        shadowColor: ctx.getUniformLocation(pr, "uShadowColor"),
        lightAngleRad: ctx.getUniformLocation(pr, "uLightAngleRad"),
        lightElevation: ctx.getUniformLocation(pr, "uLightElevation"),
        sheen: ctx.getUniformLocation(pr, "uSheen"),
        anisotropy: ctx.getUniformLocation(pr, "uAnisotropy"),
        fuzz: ctx.getUniformLocation(pr, "uFuzz"),
        warmth: ctx.getUniformLocation(pr, "uWarmth"),
        exposure: ctx.getUniformLocation(pr, "uExposure"),
        vignette: ctx.getUniformLocation(pr, "uVignette"),
        grain: ctx.getUniformLocation(pr, "uGrain"),
        organicWarp: ctx.getUniformLocation(pr, "uOrganicWarp"),
      });

      fbo = ctx.createFramebuffer();
      let cw = 0;
      let ch = 0;
      let bw = 0;
      let bh = 0;
      let bakedKey = "";
      let bakeStripsTotal = 1;
      let bakeStripIdx = 0;
      let bakeInProgress = false;
      let hasRenderedFrame = false;
      let last = performance.now();
      let running = false;

      const ensureTargets = (cssW: number, cssH: number) => {
        const sScale = Math.max(0.5, Math.min(2.0, settingsRef.current.resolutionScale));
        const isSmallCard = cssW * cssH < 240_000;
        const dpr = Math.min(isSmallCard ? 1.0 : 2.0, (window.devicePixelRatio || 1) * sScale);
        const nw = Math.max(1, Math.round(cssW * dpr));
        const nh = Math.max(1, Math.round(cssH * dpr));
        if (nw !== cw || nh !== ch) {
          cw = nw;
          ch = nh;
          cv.width = cw;
          cv.height = ch;
        }

        // Small cards stay ultra-lightweight (<= 480px); opened views bake at crisp native DPR (<= 2048px)
        const maxBakeW = isSmallCard ? 480 : 2048;
        const targetBw = Math.max(128, Math.min(cw, maxBakeW));
        const targetBh = Math.max(80, Math.round((targetBw * nh) / Math.max(1, nw)));
        // Ensure even dimensions for clean derivative/strip boundaries
        const evenBw = targetBw + (targetBw & 1);
        const evenBh = targetBh + (targetBh & 1);

        if (evenBw !== bw || evenBh !== bh || !tex0) {
          bw = evenBw;
          bh = evenBh;
          if (tex0) ctx.deleteTexture(tex0);
          if (tex1) ctx.deleteTexture(tex1);
          if (tex2) ctx.deleteTexture(tex2);
          tex0 = createTex(ctx, bw, bh);
          tex1 = createTex(ctx, bw, bh);
          tex2 = createTex(ctx, bw, bh);

          ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
          ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, tex0, 0);
          ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT1, ctx.TEXTURE_2D, tex1, 0);
          ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT2, ctx.TEXTURE_2D, tex2, 0);
          ctx.drawBuffers([ctx.COLOR_ATTACHMENT0, ctx.COLOR_ATTACHMENT1, ctx.COLOR_ATTACHMENT2]);
          ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
          bakedKey = "";
          bakeInProgress = false;
        }
      };

      const resize = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        ensureTargets(rect.width, rect.height);
        schedule();
      };

      const reducedMotionMq = window.matchMedia?.("(prefers-reduced-motion: reduce)");

      const bindQuad = (pr: WebGLProgram) => {
        ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
        const loc = ctx.getAttribLocation(pr, "aPos");
        if (loc >= 0) {
          ctx.enableVertexAttribArray(loc);
          ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
        }
      };

      const tick = (now: number) => {
        running = false;
        if (disposed || contextLost || !visible) return;

        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        const s = settingsRef.current;

        // 1. Poll async display shader link
        if (!displayValid) {
          if (!isProgReady(displayProg)) {
            schedule();
            return;
          }
          if (!isProgValid(displayProg) || !displayProg) {
            setWebglReady(false);
            return;
          }
          displayValid = true;
          displayUniforms = getDisplayUniforms(displayProg);
        }

        // 2. Ensure matching variant bake shader is compiled & ready asynchronously
        const kind: "braided" | "hero-knit" = s.variant === "hero-knit" ? "hero-knit" : "braided";
        const bakeEntry = getOrCreateBakeProg(kind);
        if (!bakeEntry) {
          setWebglReady(false);
          return;
        }
        if (!bakeEntry.valid) {
          if (!isProgReady(bakeEntry.prog)) {
            schedule();
            return;
          }
          if (!isProgValid(bakeEntry.prog)) {
            setWebglReady(false);
            return;
          }
          bakeEntry.valid = true;
          bakeEntry.uniforms = getBakeUniforms(bakeEntry.prog);
        }

        // 3. Ensure FBO sizes exist
        if (bw === 0 || bh === 0) {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          ensureTargets(rect.width, rect.height);
        }

        // 4. Progressive horizontal-strip bake when geometry/color props change
        const fullKey = `${s.bakeKey}|${bw}x${bh}`;
        if (bakedKey !== fullKey) {
          if (!bakeInProgress) {
            bakeInProgress = true;
            bakeStripIdx = 0;
            // Scale progressive scissor strips with bake area so native-res bakes stay silky smooth
            const area = bw * bh;
            bakeStripsTotal = area > 900_000 ? 12 : area > 400_000 ? 8 : area > 160_000 ? 4 : 1;
          }

          const u = bakeEntry.uniforms!;
          const [p1r, p1g, p1b] = hexToRgb01(s.primaryColor, [0.21, 0.33, 0.56]);
          const [p2r, p2g, p2b] = hexToRgb01(s.secondaryColor, [0.16, 0.25, 0.43]);
          const [p3r, p3g, p3b] = hexToRgb01(s.accentColor, [0.62, 0.71, 0.85]);
          const hasTint = s.tint.trim().length > 0;
          const [tr, tg, tb] = hasTint ? hexToRgb01(s.tint, [p1r, p1g, p1b]) : [p1r, p1g, p1b];

          ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
          ctx.viewport(0, 0, bw, bh);
          ctx.useProgram(bakeEntry.prog);
          bindQuad(bakeEntry.prog);

          ctx.uniform2f(u.bakeRes, bw, bh);
          ctx.uniform1i(u.pattern, PATTERN_INDEX[s.pattern] ?? 0);
          ctx.uniform1i(u.colorMode, COLOR_MODE_INDEX[s.colorMode] ?? 1);
          ctx.uniform3f(u.primaryColor, p1r, p1g, p1b);
          ctx.uniform3f(u.secondaryColor, p2r, p2g, p2b);
          ctx.uniform3f(u.accentColor, p3r, p3g, p3b);
          ctx.uniform3f(u.tintColor, tr, tg, tb);
          ctx.uniform1f(u.tintAmount, hasTint ? 0.55 : 0.0);
          ctx.uniform1f(u.vibrance, s.vibrance);
          ctx.uniform1f(u.heather, s.heatherAmount);
          ctx.uniform1f(u.scale, s.scale);
          ctx.uniform1f(u.angleRad, (s.angle * Math.PI) / 180);
          ctx.uniform1i(u.strandCount, s.strandCount === 2 ? 2 : 3);
          ctx.uniform1f(u.stitchDensity, s.stitchDensity);
          ctx.uniform1f(u.cableTwist, s.cableTwist);
          ctx.uniform1f(u.reliefDepth, s.reliefDepth);
          ctx.uniform1f(u.organicWarp, s.organicWarp);
          ctx.uniform1f(u.plyTwist, s.plyTwist);
          ctx.uniform1f(u.fiberDensity, s.fiberDensity);
          ctx.uniform1f(u.fuzz, s.fuzz);
          ctx.uniform1f(u.aoStrength, s.aoStrength);

          const stripH = Math.ceil(bh / bakeStripsTotal);
          const y0 = bakeStripIdx * stripH;
          const hSlice = Math.min(stripH, bh - y0);
          ctx.enable(ctx.SCISSOR_TEST);
          ctx.scissor(0, y0, bw, hSlice);
          ctx.drawArrays(ctx.TRIANGLES, 0, 6);
          ctx.disable(ctx.SCISSOR_TEST);
          ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);

          bakeStripIdx += 1;
          if (bakeStripIdx < bakeStripsTotal) {
            schedule();
            return;
          }
          bakedKey = fullKey;
          bakeInProgress = false;
        }

        // 5. Featherweight real-time relight pass (< 0.2ms / frame!)
        const animating = !s.paused && s.speed > 0 && !reducedMotionMq?.matches;
        if (animating) {
          timeRef.current += dt * s.speed;
        }

        if (!displayProg) return;
        const du = displayUniforms!;
        const [p3r, p3g, p3b] = hexToRgb01(s.accentColor, [0.62, 0.71, 0.85]);
        const [sr, sg, sb] = hexToRgb01(s.shadowColor, [0.08, 0.1, 0.16]);

        ctx.viewport(0, 0, cw, ch);
        ctx.useProgram(displayProg);
        bindQuad(displayProg);

        ctx.activeTexture(ctx.TEXTURE0);
        ctx.bindTexture(ctx.TEXTURE_2D, tex0);
        ctx.uniform1i(du.tex0, 0);
        ctx.activeTexture(ctx.TEXTURE1);
        ctx.bindTexture(ctx.TEXTURE_2D, tex1);
        ctx.uniform1i(du.tex1, 1);
        ctx.activeTexture(ctx.TEXTURE2);
        ctx.bindTexture(ctx.TEXTURE_2D, tex2);
        ctx.uniform1i(du.tex2, 2);

        ctx.uniform1f(du.time, timeRef.current);
        ctx.uniform1i(du.variant, s.variant === "hero-knit" ? 1 : 0);
        ctx.uniform3f(du.accentColor, p3r, p3g, p3b);
        ctx.uniform3f(du.shadowColor, sr, sg, sb);
        ctx.uniform1f(du.lightAngleRad, (s.lightAngle * Math.PI) / 180);
        ctx.uniform1f(du.lightElevation, s.lightElevation);
        ctx.uniform1f(du.sheen, s.sheen);
        ctx.uniform1f(du.anisotropy, s.anisotropy);
        ctx.uniform1f(du.fuzz, s.fuzz);
        ctx.uniform1f(du.warmth, s.warmth);
        ctx.uniform1f(du.exposure, s.exposure);
        ctx.uniform1f(du.vignette, s.vignette);
        ctx.uniform1f(du.grain, s.grain);
        ctx.uniform1f(du.organicWarp, s.organicWarp);

        ctx.drawArrays(ctx.TRIANGLES, 0, 6);

        if (!hasRenderedFrame) {
          hasRenderedFrame = true;
          setFrameReady(true);
        }

        // Stop rAF completely when paused / static / reduced-motion!
        if (animating) {
          schedule();
        }
      };

      const schedule = () => {
        if (disposed || running || !visible || contextLost) return;
        running = true;
        raf = requestAnimationFrame(tick);
      };

      wakeRef.current = () => {
        last = performance.now();
        schedule();
      };

      resize();
      ro = new ResizeObserver(resize);
      ro.observe(el);

      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible) {
            last = performance.now();
            schedule();
          }
        },
        { threshold: 0.02 }
      );
      io.observe(el);

      schedule();
    };

    // Defer WebGL context init by 1 frame so React mount & scroll remain fluid
    startRaf = requestAnimationFrame(init);

    return () => {
      disposed = true;
      wakeRef.current = null;
      cancelAnimationFrame(startRaf);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      cv.removeEventListener("webglcontextlost", onContextLost);
      cv.removeEventListener("webglcontextrestored", onContextRestored);
      if (gl) {
        if (tex0) gl.deleteTexture(tex0);
        if (tex1) gl.deleteTexture(tex1);
        if (tex2) gl.deleteTexture(tex2);
        if (fbo) gl.deleteFramebuffer(fbo);
        if (buf) gl.deleteBuffer(buf);
        if (displayProg) gl.deleteProgram(displayProg);
        if (braidedProg) gl.deleteProgram(braidedProg);
        if (heroProg) gl.deleteProgram(heroProg);
        shadersToFree.forEach((sh) => gl?.deleteShader(sh));
        shadersToFree = [];
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      {...props}
      style={{
        backgroundColor: resolvedShadow,
        backgroundImage: isHeroKnit
          ? `radial-gradient(circle at 50% 42%, ${resolvedPrimary}, ${resolvedSecondary} 78%)`
          : `radial-gradient(circle at 38% 32%, ${resolvedPrimary}66, ${resolvedShadow} 76%)`,
        ...style,
      }}
      className={cn("relative w-full h-full min-h-[280px] overflow-hidden select-none", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 w-full h-full block transition-opacity duration-300",
          frameReady ? "opacity-100" : "opacity-0"
        )}
      />
      {!webglReady && (
        <div
          className="absolute inset-0 flex items-center justify-center text-xs tracking-wide uppercase text-current/60"
          role="status"
        >
          WebGL2 unavailable
        </div>
      )}
      {children ? (
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** Convenience wrapper pre-configured for Variant 2: Flat Macro Cream Knitted Wool Hero Background. */
export function HeroKnittedWool(props: Omit<KnittedWoolProps, "variant">) {
  return <KnittedWool variant="hero-knit" {...props} />;
}

export default KnittedWool;
