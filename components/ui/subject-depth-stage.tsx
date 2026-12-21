"use client";

import * as React from "react";

export type SubjectDepthPreset =
  | "radial-rush"
  | "cine-convex"
  | "dream-float"
  | "analog-grain"
  | "noir-halftone"
  | "prism-split"
  | "ripple-shock"
  | "pixel-mosaic"
  | "duotone-flash";

export interface SubjectDepthStageProps {
  /** Background image URL (CORS-enabled for WebGL2). */
  backgroundSrc?: string;
  /** Transparent foreground subject cutout (PNG/WebP). */
  subjectSrc?: string;
  /** Optical lens, grain, halftone, prism, ripple, mosaic, or duotone preset. */
  preset?: SubjectDepthPreset;
  /** Strength of the convex barrel distortion on the background (0 to 1). */
  convexStrength?: number;
  /** Strength of the 16-tap radial/directional motion blur (0 to 1.5). */
  motionBlur?: number;
  /** Organic film / print grain intensity for analog, halftone & duotone styles (0 to 1). */
  grainStrength?: number;
  /** Sine-wave float & sway amplitude multiplier (0 to 2). */
  sineAmplitude?: number;
  /** Sine-wave animation speed multiplier (0.2 to 2.5). */
  sineSpeed?: number;
  /** Enable pointer-driven parallax tilt and click reactions. */
  interactive?: boolean;
  /** Clicking the stage cycles to the next variant after triggering the click shockwave. */
  clickCycle?: boolean;
  /** Show minimal drag-and-drop / click slots to replace background & foreground. */
  allowUpload?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

const DEFAULT_BACKGROUND = "https://i.ibb.co/MywcVzJq/image.png";
const DEFAULT_SUBJECT = "https://i.ibb.co/NdNtkfZ5/image.png";

const PRESET_ORDER: SubjectDepthPreset[] = [
  "radial-rush",
  "cine-convex",
  "dream-float",
  "analog-grain",
  "noir-halftone",
  "prism-split",
  "ripple-shock",
  "pixel-mosaic",
  "duotone-flash",
];

const PRESET_CONFIG: Record<
  SubjectDepthPreset,
  {
    convexMul: number;
    blurMul: number;
    dirMix: number;
    speedMul: number;
    styleId: number; // 0=optical, 1=analog-grain, 2=noir-halftone, 3=prism-split, 4=ripple-shock, 5=pixel-mosaic, 6=duotone-flash
  }
> = {
  "radial-rush": { convexMul: 1.32, blurMul: 1.45, dirMix: 0.08, speedMul: 1.35, styleId: 0 },
  "cine-convex": { convexMul: 1.0, blurMul: 1.0, dirMix: 0.25, speedMul: 1.0, styleId: 0 },
  "dream-float": { convexMul: 0.78, blurMul: 0.82, dirMix: 0.65, speedMul: 0.72, styleId: 0 },
  "analog-grain": { convexMul: 0.92, blurMul: 0.75, dirMix: 0.35, speedMul: 0.9, styleId: 1 },
  "noir-halftone": { convexMul: 0.88, blurMul: 0.55, dirMix: 0.15, speedMul: 0.85, styleId: 2 },
  "prism-split": { convexMul: 0.95, blurMul: 0.65, dirMix: 0.2, speedMul: 1.0, styleId: 3 },
  "ripple-shock": { convexMul: 0.85, blurMul: 0.65, dirMix: 0.12, speedMul: 1.0, styleId: 4 },
  "pixel-mosaic": { convexMul: 0.75, blurMul: 0.45, dirMix: 0.2, speedMul: 0.95, styleId: 5 },
  "duotone-flash": { convexMul: 0.9, blurMul: 0.6, dirMix: 0.22, speedMul: 0.9, styleId: 6 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

const VERT_SRC = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform vec2 uPointer;
uniform vec2 uClickPos;
uniform float uClickPulse;
uniform float uClickToggle;
uniform float uTime;
uniform float uConvex;
uniform float uBlur;
uniform float uGrain;
uniform float uDirMix;
uniform float uSineAmp;
uniform int uStyle;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 coverUv(vec2 uv, float canvasAspect, float imgAspect) {
  vec2 p = uv - 0.5;
  if (canvasAspect > imgAspect) {
    p.y *= imgAspect / canvasAspect;
  } else {
    p.x *= canvasAspect / imgAspect;
  }
  return p + 0.5;
}

void main() {
  float canvasAspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 baseUv = coverUv(vUv, canvasAspect, uImgAspect);

  // Smooth sine-wave breathing & opposing pointer parallax
  float sineX = sin(uTime * 0.9) * 0.018 * uSineAmp;
  float sineY = cos(uTime * 1.15) * 0.014 * uSineAmp;
  float breath = 0.5 + 0.5 * sin(uTime * 1.25);

  vec2 bgShift = (uPointer - 0.5) * 0.045 + vec2(-sineX, -sineY);

  // Click shockwave geometry (aspect-corrected distance from last click)
  vec2 cDiff = vUv - uClickPos;
  cDiff.x *= canvasAspect;
  float cDist = length(cDiff);
  vec2 cDir = cDiff / max(cDist, 0.0001);
  float waveFront = (1.0 - uClickPulse) * 0.95;
  float shockRing = exp(-abs(cDist - waveFront) * 14.0) * uClickPulse;
  float shockWave = sin((cDist - waveFront) * 38.0) * shockRing;

  // Convex barrel distortion on the background
  vec2 centered = baseUv - 0.5 + bgShift;
  float r2 = dot(centered, centered);
  float k = uConvex * (0.65 + 0.35 * breath) + shockRing * 0.38;
  vec2 convexUv = centered * (1.0 - k * r2 * 1.35) + 0.5;
  convexUv = (convexUv - 0.5) * (0.94 - k * 0.08) + 0.5;

  // Global optical shockwave nudge for click responsiveness across presets
  if (uStyle == 0) {
    convexUv += cDir * shockWave * 0.022;
  }

  // Gate-weave vertical jitter on click for analog-grain
  if (uStyle == 1) {
    convexUv.y += sin(uTime * 60.0) * uClickPulse * 0.012;
  }

  // Fluted-glass prism reed warp with click horizontal resonance
  float reedPhase = 0.0;
  if (uStyle == 3) {
    float reedFreq = 46.0;
    float hDist = abs(vUv.x - uClickPos.x);
    float resonance = exp(-hDist * 4.5) * sin(hDist * 42.0 - (1.0 - uClickPulse) * 14.0) * uClickPulse;
    float waveX = convexUv.x * reedFreq + (uPointer.x - 0.5) * 2.2 + resonance * 3.2;
    reedPhase = sin(waveX);
    convexUv.x += reedPhase * (0.011 + abs(resonance) * 0.018);
    convexUv.y += cos(waveX * 0.5) * 0.0025;
  }

  // Ripple-shock: ambient concentric liquid ripples + strong click shockwave
  float rippleHighlight = 0.0;
  if (uStyle == 4) {
    float amb = sin(cDist * 26.0 - uTime * 3.2) * exp(-cDist * 2.4) * 0.006;
    float clk = sin((cDist - waveFront) * 44.0) * exp(-abs(cDist - waveFront) * 9.0) * uClickPulse * 0.036;
    float clk2 = sin((cDist - waveFront * 0.72) * 36.0) * exp(-abs(cDist - waveFront * 0.72) * 10.0) * uClickPulse * 0.022;
    convexUv += cDir * (amb + clk + clk2);
    rippleHighlight = clamp((abs(clk) + abs(clk2)) * 9.0, 0.0, 0.45);
  }

  // Pixel-mosaic: architectural quantized grid behind the crisp cutout
  if (uStyle == 5) {
    float baseCells = mix(34.0, 14.0, clamp(shockRing * 1.4, 0.0, 1.0));
    vec2 grid = vec2(baseCells * canvasAspect, baseCells);
    convexUv = (floor(convexUv * grid) + 0.5) / grid;
  }

  // 16-tap radial + directional motion blur
  vec2 radialDir = normalize(centered + vec2(0.0001)) * sqrt(r2);
  vec2 motionDir = vec2(cos(uTime * 0.9), sin(uTime * 1.15) * 0.45) * 0.35;
  float blurBoost = 1.0 + shockRing * 0.85;
  vec2 blurVec = mix(radialDir, motionDir, uDirMix) * 0.042 * uBlur * blurBoost * (0.7 + 0.3 * breath);

  vec3 bgCol = vec3(0.0);
  float totalW = 0.0;
  const int TAPS = 16;
  float chromMul = uStyle == 3 ? 0.024 : (0.012 + shockRing * 0.022);
  vec2 chromDir = uStyle == 3 ? vec2(0.85, 0.0) : (uStyle == 5 ? cDir : radialDir);

  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) / float(TAPS - 1)) - 0.5;
    float w = 1.0 - abs(t) * 1.35;
    vec2 sUv = clamp(convexUv + blurVec * t, 0.002, 0.998);
    float cShift = (uStyle == 3 ? (0.35 + abs(reedPhase) * 0.65) : (r2 + shockRing * 0.6)) * chromMul * uBlur;
    float r = texture(uTex, clamp(sUv + chromDir * cShift, 0.002, 0.998)).r;
    float g = texture(uTex, sUv).g;
    float b = texture(uTex, clamp(sUv - chromDir * cShift, 0.002, 0.998)).b;
    bgCol += vec3(r, g, b) * w;
    totalW += w;
  }
  bgCol /= max(totalW, 0.001);

  float vig = smoothstep(0.18, 0.95, sqrt(r2));

  if (uStyle == 1) {
    // ANALOG GRAIN — muted warm 35mm cinema grade + shutter flash on click
    float lum = dot(bgCol, vec3(0.299, 0.587, 0.114));
    vec3 muted = mix(vec3(lum), bgCol, 0.44);
    muted = muted * 0.88 + vec3(0.055, 0.048, 0.038);
    float hi = smoothstep(0.62, 0.95, lum);
    muted += vec3(0.14, 0.065, 0.03) * hi;
    // Brief camera shutter exposure bump on click
    muted += vec3(0.26, 0.24, 0.21) * pow(uClickPulse, 2.2);
    float tSeed = floor(uTime * 18.0) * 13.7;
    float gFine = hash12(gl_FragCoord.xy + tSeed) - 0.5;
    float gMed = hash12(floor(gl_FragCoord.xy * 0.5) + tSeed * 1.7) - 0.5;
    float grain = (gFine * 0.68 + gMed * 0.32) * (0.14 + 0.24 * uGrain);
    bgCol = clamp(muted + vec3(grain), 0.0, 1.0);
    bgCol *= mix(0.95, 0.64, vig);
  } else if (uStyle == 2) {
    // NOIR HALFTONE — crisp 45° dot screen with expanding click inversion ripple
    float lum = dot(bgCol, vec3(0.2126, 0.7152, 0.0722));
    lum = clamp((lum - 0.46) * 1.25 + 0.5, 0.0, 1.0);
    float pitch = clamp(min(uResolution.x, uResolution.y) / (68.0 - shockRing * 22.0), 4.5, 11.0);
    float a = 0.785398;
    mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
    vec2 cell = rot * (gl_FragCoord.xy - uResolution * 0.5) / pitch;
    vec2 local = fract(cell) - 0.5;
    float dist = length(local);

    float dotR = sqrt(clamp(lum * 0.85, 0.0, 1.0)) * 0.48;
    float dotMask = 1.0 - smoothstep(dotR - 0.09, dotR + 0.09, dist);
    // Invert ink/paper inside the expanding click shockwave ring
    dotMask = mix(dotMask, 1.0 - dotMask, clamp(shockRing * 1.15, 0.0, 1.0));

    vec3 paperInk = vec3(0.91, 0.89, 0.85);
    vec3 charcoal = vec3(0.08, 0.085, 0.095);
    vec3 ht = mix(charcoal, paperInk, dotMask);

    float pg = (hash12(gl_FragCoord.xy + floor(uTime * 12.0)) - 0.5) * (0.04 + 0.1 * uGrain);
    bgCol = clamp(ht + vec3(pg), 0.0, 1.0);
    bgCol *= mix(0.94, 0.62, vig);
  } else if (uStyle == 3) {
    // PRISM SPLIT — fluted-glass reed sheen
    float sheen = pow(max(0.0, 1.0 - abs(reedPhase)), 6.0) * 0.11;
    float groove = smoothstep(0.75, 1.0, abs(reedPhase)) * 0.1;
    bgCol = bgCol * (1.0 - groove) + vec3(sheen);
    bgCol *= mix(0.96, 0.7, vig);
  } else if (uStyle == 4) {
    // RIPPLE SHOCK — specular ring highlights over convex optical blur
    bgCol = bgCol * mix(0.96, 0.7, vig) + vec3(rippleHighlight * 0.92, rippleHighlight * 0.95, rippleHighlight);
  } else if (uStyle == 5) {
    // PIXEL MOSAIC — crisp hairline grout between tiles
    vec2 grid = vec2(mix(34.0, 14.0, clamp(shockRing * 1.4, 0.0, 1.0)) * canvasAspect, mix(34.0, 14.0, clamp(shockRing * 1.4, 0.0, 1.0)));
    vec2 edge = abs(fract(convexUv * grid) - 0.5);
    float grout = smoothstep(0.45, 0.495, max(edge.x, edge.y));
    bgCol *= 1.0 - grout * 0.22;
    bgCol *= mix(0.96, 0.7, vig);
  } else if (uStyle == 6) {
    // DUOTONE FLASH — click triggers radial wipe between warm terracotta & deep cobalt duotone
    float lum = dot(bgCol, vec3(0.2126, 0.7152, 0.0722));
    lum = smoothstep(0.08, 0.92, lum);
    vec3 warm = mix(vec3(0.14, 0.07, 0.05), vec3(0.94, 0.84, 0.72), lum);
    vec3 cool = mix(vec3(0.05, 0.09, 0.16), vec3(0.86, 0.9, 0.95), lum);
    float wipeR = (1.0 - uClickPulse) * 1.5;
    float inWipe = uClickPulse > 0.005 ? smoothstep(wipeR + 0.06, wipeR - 0.06, cDist) : 1.0;
    vec3 prevTone = uClickToggle > 0.5 ? warm : cool;
    vec3 nextTone = uClickToggle > 0.5 ? cool : warm;
    bgCol = mix(prevTone, nextTone, inWipe);
    float dg = (hash12(gl_FragCoord.xy + floor(uTime * 10.0)) - 0.5) * (0.04 + 0.08 * uGrain);
    bgCol = clamp(bgCol + vec3(dg), 0.0, 1.0);
    bgCol *= mix(0.96, 0.68, vig);
  } else {
    // OPTICAL (radial-rush, cine-convex, dream-float)
    bgCol *= mix(0.96, 0.72, vig);
    bgCol += vec3(shockRing * 0.12);
  }

  fragColor = vec4(bgCol, 1.0);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * Dual-layer parallax depth stage with 9 click-reactive WebGL2 background styles
 * (radial-rush, cine-convex, dream-float, analog-grain, noir-halftone, prism-split,
 * ripple-shock, pixel-mosaic, duotone-flash), sine-wave floating cutout, and
 * live drag-and-drop image slots.
 */
export function SubjectDepthStage({
  backgroundSrc = DEFAULT_BACKGROUND,
  subjectSrc = DEFAULT_SUBJECT,
  preset = "radial-rush",
  convexStrength = 0.48,
  motionBlur = 1.1,
  grainStrength = 0.45,
  sineAmplitude = 0.3,
  sineSpeed = 0.2,
  interactive = true,
  clickCycle = false,
  allowUpload = true,
  className = "",
}: SubjectDepthStageProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const cutoutRef = React.useRef<HTMLImageElement>(null);
  const bgInputRef = React.useRef<HTMLInputElement>(null);
  const fgInputRef = React.useRef<HTMLInputElement>(null);

  const [fallback, setFallback] = React.useState(false);
  const [activePreset, setActivePreset] = React.useState<SubjectDepthPreset>(preset);
  const [customBg, setCustomBg] = React.useState<string | null>(null);
  const [customFg, setCustomFg] = React.useState<string | null>(null);
  const [dragTarget, setDragTarget] = React.useState<"bg" | "fg" | null>(null);

  React.useEffect(() => {
    setActivePreset(preset);
  }, [preset]);

  const activeBg = customBg ?? backgroundSrc;
  const activeFg = customFg ?? subjectSrc;

  const customBgRef = React.useRef<string | null>(null);
  const customFgRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    customBgRef.current = customBg;
  }, [customBg]);
  React.useEffect(() => {
    customFgRef.current = customFg;
  }, [customFg]);
  React.useEffect(() => {
    return () => {
      if (customBgRef.current) URL.revokeObjectURL(customBgRef.current);
      if (customFgRef.current) URL.revokeObjectURL(customFgRef.current);
    };
  }, []);

  const applyFile = React.useCallback((slot: "bg" | "fg", file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    if (slot === "bg") {
      setCustomBg((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } else {
      setCustomFg((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    }
  }, []);

  const resetCustom = React.useCallback(() => {
    setCustomBg((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setCustomFg((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const pointerRef = React.useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const clickRef = React.useRef({ x: 0.5, y: 0.5, pulse: 0, toggle: 0 });
  const kickRef = React.useRef({ scale: 0, vel: 0 });
  const visibleRef = React.useRef(true);
  const propsRef = React.useRef({
    preset: activePreset,
    convexStrength,
    motionBlur,
    grainStrength,
    sineAmplitude,
    sineSpeed,
  });

  React.useEffect(() => {
    propsRef.current = {
      preset: activePreset,
      convexStrength,
      motionBlur,
      grainStrength,
      sineAmplitude,
      sineSpeed,
    };
  }, [activePreset, convexStrength, motionBlur, grainStrength, sineAmplitude, sineSpeed]);

  React.useEffect(() => {
    const el = rootRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([16, 16, 20, 255])
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let imgAspect = 0.753;
    let disposed = false;

    const img = new Image();
    if (!activeBg.startsWith("blob:") && !activeBg.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (disposed) return;
      imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      setFallback(false);
    };
    img.onerror = () => {
      if (!disposed) setFallback(true);
    };
    img.src = activeBg;

    const uniforms = {
      uTex: gl.getUniformLocation(program, "uTex"),
      uRes: gl.getUniformLocation(program, "uResolution"),
      uImgAspect: gl.getUniformLocation(program, "uImgAspect"),
      uPtr: gl.getUniformLocation(program, "uPointer"),
      uClickPos: gl.getUniformLocation(program, "uClickPos"),
      uClickPulse: gl.getUniformLocation(program, "uClickPulse"),
      uClickToggle: gl.getUniformLocation(program, "uClickToggle"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uConvex: gl.getUniformLocation(program, "uConvex"),
      uBlur: gl.getUniformLocation(program, "uBlur"),
      uGrain: gl.getUniformLocation(program, "uGrain"),
      uDirMix: gl.getUniformLocation(program, "uDirMix"),
      uSineAmp: gl.getUniformLocation(program, "uSineAmp"),
      uStyle: gl.getUniformLocation(program, "uStyle"),
    };
    gl.uniform1i(uniforms.uTex, 0);

    const resize = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const onVisibility = () => {
      visibleRef.current = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visibleRef.current =
            !document.hidden && entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.01 }
      );
      io.observe(el);
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let elapsed = 0;
    let last = performance.now();

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!visibleRef.current) {
        last = now;
        return;
      }

      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const p = propsRef.current;
      const cfg = PRESET_CONFIG[p.preset] ?? PRESET_CONFIG["radial-rush"];
      if (!reduced) elapsed += dt * p.sineSpeed * cfg.speedMul;

      const ptr = pointerRef.current;
      const ease = 1 - Math.exp(-7 * dt);
      ptr.x += (ptr.tx - ptr.x) * ease;
      ptr.y += (ptr.ty - ptr.y) * ease;

      const clk = clickRef.current;
      clk.pulse = Math.max(0, clk.pulse - dt * 1.25);

      // Spring-damped foreground micro-pop on click
      const kick = kickRef.current;
      kick.vel += -kick.scale * 165 * dt;
      kick.vel *= Math.exp(-11 * dt);
      kick.scale += kick.vel * dt;

      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uImgAspect, imgAspect);
      gl.uniform2f(uniforms.uPtr, ptr.x, ptr.y);
      gl.uniform2f(uniforms.uClickPos, clk.x, clk.y);
      gl.uniform1f(uniforms.uClickPulse, clk.pulse);
      gl.uniform1f(uniforms.uClickToggle, clk.toggle);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform1f(uniforms.uConvex, p.convexStrength * cfg.convexMul);
      gl.uniform1f(uniforms.uBlur, p.motionBlur * cfg.blurMul);
      gl.uniform1f(uniforms.uGrain, p.grainStrength);
      gl.uniform1f(uniforms.uDirMix, cfg.dirMix);
      gl.uniform1f(uniforms.uSineAmp, p.sineAmplitude);
      gl.uniform1i(uniforms.uStyle, cfg.styleId);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (cutoutRef.current) {
        const sx = Math.sin(elapsed * 0.9) * 8 * p.sineAmplitude;
        const sy = Math.cos(elapsed * 1.15) * 6 * p.sineAmplitude;
        const px = (ptr.x - 0.5) * 14;
        const py = (ptr.y - 0.5) * 10;
        const tilt = Math.sin(elapsed * 0.9) * 1.3 * p.sineAmplitude;
        const breath =
          1.03 +
          Math.sin(elapsed * 1.25) * 0.012 * p.sineAmplitude +
          kick.scale;
        cutoutRef.current.style.transform = `translate3d(${(sx + px).toFixed(2)}px, ${(sy + py).toFixed(2)}px, 0) scale(${breath.toFixed(4)}) rotate(${tilt.toFixed(2)}deg)`;
      }
    };

    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (tex) gl.deleteTexture(tex);
      gl.deleteProgram(program);
    };
  }, [activeBg]);

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interactive) return;
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      pointerRef.current.tx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      pointerRef.current.ty = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    },
    [interactive]
  );

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interactive) return;
      if ((e.target as HTMLElement).closest("[data-upload-bar]")) return;
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      clickRef.current.x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      clickRef.current.y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      clickRef.current.pulse = 1;
      clickRef.current.toggle = clickRef.current.toggle > 0.5 ? 0 : 1;
      kickRef.current.vel += 0.55;

      if (clickCycle) {
        setActivePreset((prev) => {
          const idx = PRESET_ORDER.indexOf(prev);
          return PRESET_ORDER[(idx + 1) % PRESET_ORDER.length];
        });
      }
    },
    [interactive, clickCycle]
  );

  const handlePointerLeave = React.useCallback(() => {
    pointerRef.current.tx = 0.5;
    pointerRef.current.ty = 0.5;
  }, []);

  const hasCustom = Boolean(customBg || customFg);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full min-h-[280px] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0c] select-none ${
        interactive ? "cursor-pointer" : ""
      } ${className}`}
    >
      {fallback ? (
        <img
          src={activeBg}
          alt="Background layer"
          className="h-full w-full object-cover"
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Interactive dual-layer depth stage background"
        />
      )}

      {activeFg && (
        <img
          ref={cutoutRef}
          src={activeFg}
          alt="Foreground subject"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.42))",
          }}
        />
      )}

      {allowUpload && (
        <div
          data-upload-bar
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-1/2 z-10 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-white/[0.12] bg-[#0d0e11]/78 p-1 backdrop-blur-md"
        >
          <input
            ref={bgInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              applyFile("bg", e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <input
            ref={fgInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              applyFile("fg", e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragTarget("bg");
            }}
            onDragLeave={() => setDragTarget(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragTarget(null);
              applyFile("bg", e.dataTransfer.files?.[0]);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide transition-colors ${
              dragTarget === "bg"
                ? "border-white/50 bg-white/20 text-white"
                : "border-transparent text-neutral-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {customBg ? "BG · Custom" : "Drop BG"}
          </button>

          <span className="h-3 w-px bg-white/15" />

          <button
            type="button"
            onClick={() => fgInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragTarget("fg");
            }}
            onDragLeave={() => setDragTarget(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragTarget(null);
              applyFile("fg", e.dataTransfer.files?.[0]);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide transition-colors ${
              dragTarget === "fg"
                ? "border-white/50 bg-white/20 text-white"
                : "border-transparent text-neutral-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {customFg ? "FG · Custom" : "Drop FG"}
          </button>

          {hasCustom && (
            <>
              <span className="h-3 w-px bg-white/15" />
              <button
                type="button"
                onClick={resetCustom}
                className="cursor-pointer whitespace-nowrap rounded-full px-2 py-1 font-mono text-[10px] text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                Reset
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default SubjectDepthStage;
