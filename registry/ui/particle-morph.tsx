"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ParticleMorphPreset = "Chaos" | "Calm" | "Nebula" | "Matrix" | "Prism";
export type ParticleMorphShape = "Cube" | "Sphere" | "Torus" | "Spiral" | "Diamond";
export type ParticleMorphLayout = "Matrix" | "Radial" | "Scatter";
export type ParticleMorphColorMode = "Gradient" | "Solid";

export const PARTICLE_MORPH_SHAPES: ParticleMorphShape[] = [
  "Cube",
  "Sphere",
  "Torus",
  "Spiral",
  "Diamond",
];

export const PARTICLE_MORPH_PRESETS: Record<
  ParticleMorphPreset,
  {
    layout: ParticleMorphLayout;
    colorMode: ParticleMorphColorMode;
    firstColor: string;
    secondColor: string;
    solidColor: string;
    backgroundColor: string;
    density: number;
    particleSize: number;
    sizeByLuminance: number;
    halo: number;
    opacity: number;
    transition: number;
    dispersion: number;
    chaos: number;
    idleDrift: number;
    idleSpeed: number;
    tilt: number;
    glow: number;
    aberration: number;
  }
> = {
  Chaos: {
    layout: "Matrix",
    colorMode: "Gradient",
    firstColor: "#5227FF",
    secondColor: "#FF9FFC",
    solidColor: "#ffffff",
    backgroundColor: "#0a0a0a",
    density: 3.0,
    particleSize: 6.0,
    sizeByLuminance: 0.75,
    halo: 0.4,
    opacity: 0.9,
    transition: 1800,
    dispersion: 1.4,
    chaos: 1.0,
    idleDrift: 1.0,
    idleSpeed: 1.0,
    tilt: 1.0,
    glow: 0.35,
    aberration: 0.0,
  },
  Calm: {
    layout: "Radial",
    colorMode: "Gradient",
    firstColor: "#38BDF8",
    secondColor: "#818CF8",
    solidColor: "#ffffff",
    backgroundColor: "#09090b",
    density: 3.0,
    particleSize: 5.5,
    sizeByLuminance: 0.65,
    halo: 0.5,
    opacity: 0.85,
    transition: 2200,
    dispersion: 0.65,
    chaos: 0.35,
    idleDrift: 0.6,
    idleSpeed: 0.7,
    tilt: 0.75,
    glow: 0.3,
    aberration: 0.0,
  },
  Nebula: {
    layout: "Scatter",
    colorMode: "Gradient",
    firstColor: "#A855F7",
    secondColor: "#F43F5E",
    solidColor: "#ffffff",
    backgroundColor: "#07060b",
    density: 3.5,
    particleSize: 6.5,
    sizeByLuminance: 0.85,
    halo: 0.6,
    opacity: 0.92,
    transition: 1900,
    dispersion: 1.6,
    chaos: 1.25,
    idleDrift: 1.2,
    idleSpeed: 1.1,
    tilt: 1.1,
    glow: 0.5,
    aberration: 0.2,
  },
  Matrix: {
    layout: "Matrix",
    colorMode: "Solid",
    firstColor: "#10B981",
    secondColor: "#34D399",
    solidColor: "#34D399",
    backgroundColor: "#050a07",
    density: 3.2,
    particleSize: 5.0,
    sizeByLuminance: 0.5,
    halo: 0.25,
    opacity: 0.88,
    transition: 1500,
    dispersion: 0.9,
    chaos: 0.5,
    idleDrift: 0.45,
    idleSpeed: 0.85,
    tilt: 0.9,
    glow: 0.25,
    aberration: 0.0,
  },
  Prism: {
    layout: "Radial",
    colorMode: "Gradient",
    firstColor: "#22D3EE",
    secondColor: "#F472B6",
    solidColor: "#ffffff",
    backgroundColor: "#0a0a0a",
    density: 3.5,
    particleSize: 6.0,
    sizeByLuminance: 0.8,
    halo: 0.45,
    opacity: 0.95,
    transition: 1700,
    dispersion: 1.2,
    chaos: 0.85,
    idleDrift: 0.9,
    idleSpeed: 1.0,
    tilt: 1.2,
    glow: 0.45,
    aberration: 0.45,
  },
};

export interface ParticleMorphProps extends React.HTMLAttributes<HTMLDivElement> {
  preset?: ParticleMorphPreset;
  activeImage?: ParticleMorphShape;
  layout?: ParticleMorphLayout;
  colorMode?: ParticleMorphColorMode;
  firstColor?: string;
  secondColor?: string;
  solidColor?: string;
  backgroundColor?: string;
  density?: number;
  particleSize?: number;
  sizeByLuminance?: number;
  halo?: number;
  opacity?: number;
  transition?: number;
  interval?: number;
  dispersion?: number;
  chaos?: number;
  idleDrift?: number;
  idleSpeed?: number;
  tilt?: number;
  pointerStrength?: number;
  pointerRadius?: number;
  glow?: number;
  aberration?: number;
  autoplay?: boolean;
  loop?: boolean;
}

const MAX_PARTICLES = 2400;

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
in float aLum;
in float aSeed;
uniform float uPointSize;
uniform float uSizeByLum;
uniform float uAspect;
out float vLum;
out float vSeed;
void main() {
  vLum = aLum;
  vSeed = aSeed;
  gl_Position = vec4(aPos.x / max(uAspect, 0.5), aPos.y, 0.0, 1.0);
  gl_PointSize = uPointSize * mix(1.0, 0.45 + 0.95 * aLum, uSizeByLum);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
in float vLum;
in float vSeed;
out vec4 fragColor;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uSolid;
uniform float uColorMode;
uniform float uHalo;
uniform float uOpacity;
uniform float uGlow;
uniform float uAberration;

void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float dist = length(d) * 2.0;
  if (dist > 1.0) discard;

  float core = smoothstep(0.65, 0.0, dist);
  float halo = exp(-dist * dist * mix(6.5, 1.8, uHalo)) * (0.35 + uGlow * 0.85);
  float alpha = clamp(core + halo * uHalo, 0.0, 1.0) * uOpacity;

  vec3 grad = mix(uColorA, uColorB, clamp(vLum * 0.7 + vSeed * 0.3, 0.0, 1.0));
  vec3 baseCol = mix(grad, uSolid, uColorMode);
  if (uAberration > 0.01) {
    baseCol.r += smoothstep(0.2, 0.8, d.x + 0.5) * uAberration * 0.45;
    baseCol.b += smoothstep(0.2, 0.8, 0.5 - d.x) * uAberration * 0.45;
  }
  fragColor = vec4(baseCol * (1.0 + uGlow * 0.45), alpha);
}
`;

function hexToRgbNorm(hex: string): [number, number, number] {
  const c = hex.replace("#", "").trim();
  if (c.length === 3) {
    return [
      (parseInt(c[0] + c[0], 16) || 0) / 255,
      (parseInt(c[1] + c[1], 16) || 0) / 255,
      (parseInt(c[2] + c[2], 16) || 0) / 255,
    ];
  }
  if (c.length === 6) {
    return [
      (parseInt(c.slice(0, 2), 16) || 0) / 255,
      (parseInt(c.slice(2, 4), 16) || 0) / 255,
      (parseInt(c.slice(4, 6), 16) || 0) / 255,
    ];
  }
  return [0.32, 0.15, 1.0];
}

function generateShapeTargets(
  shape: ParticleMorphShape,
  layout: ParticleMorphLayout,
  count: number
): { pts: Float32Array; lums: Float32Array } {
  const pts = new Float32Array(count * 3);
  const lums = new Float32Array(count);

  const side = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) {
    const u = ((i % side) + 0.5) / side;
    const v = (Math.floor(i / side) + 0.5) / side;
    const h1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 93.9898 + 19.133) * 24634.6345;
    const r2 = h2 - Math.floor(h2);

    let x = 0;
    let y = 0;
    let z = 0;
    let lum = 0.5;

    if (shape === "Cube") {
      const face = i % 6;
      const a = (layout === "Matrix" ? u : r1) * 2 - 1;
      const b = (layout === "Matrix" ? v : r2) * 2 - 1;
      const s = 0.56;
      if (face === 0) { x = s; y = a * s; z = b * s; lum = 0.85; }
      else if (face === 1) { x = -s; y = a * s; z = b * s; lum = 0.45; }
      else if (face === 2) { x = a * s; y = s; z = b * s; lum = 0.95; }
      else if (face === 3) { x = a * s; y = -s; z = b * s; lum = 0.35; }
      else if (face === 4) { x = a * s; y = b * s; z = s; lum = 0.75; }
      else { x = a * s; y = b * s; z = -s; lum = 0.3; }
    } else if (shape === "Sphere") {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rad = layout === "Scatter" ? 0.55 + r1 * 0.2 : 0.68;
      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.cos(phi);
      z = rad * Math.sin(phi) * Math.sin(theta);
      lum = 0.4 + 0.6 * (0.5 + 0.5 * (y / rad));
    } else if (shape === "Torus") {
      const uAng = (i / count) * Math.PI * 2 * 13;
      const vAng = (i / count) * Math.PI * 2;
      const R = 0.52;
      const r = 0.24;
      x = (R + r * Math.cos(uAng)) * Math.cos(vAng);
      y = (R + r * Math.cos(uAng)) * Math.sin(vAng);
      z = r * Math.sin(uAng);
      lum = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(uAng));
    } else if (shape === "Spiral") {
      const t = i / count;
      const ang = t * Math.PI * 16;
      const rad = t * 0.72;
      x = Math.cos(ang) * rad;
      y = Math.sin(ang) * rad;
      z = (t - 0.5) * 0.7;
      lum = 0.25 + 0.75 * t;
    } else {
      // Diamond
      const t = (i % 400) / 400;
      const layer = Math.floor(i / 400) / Math.max(1, Math.ceil(count / 400));
      const ang = t * Math.PI * 2;
      const yPos = (layer - 0.5) * 1.3;
      const rad = (1 - Math.abs(yPos) / 0.68) * 0.65;
      x = Math.cos(ang) * Math.max(0.02, rad);
      z = Math.sin(ang) * Math.max(0.02, rad);
      y = yPos;
      lum = 0.4 + 0.6 * (1 - Math.abs(yPos));
    }

    if (layout === "Radial") {
      const jitter = (r1 - 0.5) * 0.06;
      x += jitter;
      y += (r2 - 0.5) * 0.06;
    } else if (layout === "Scatter") {
      x += (r1 - 0.5) * 0.14;
      y += (r2 - 0.5) * 0.14;
    }

    pts[i * 3] = x;
    pts[i * 3 + 1] = y;
    pts[i * 3 + 2] = z;
    lums[i] = lum;
  }

  return { pts, lums };
}

/**
 * ParticleMorph renders an interactive WebGL2 3D particle cloud that morphs
 * between geometric shapes with curl-like chaos, dispersion, and pointer tilt.
 */
export function ParticleMorph({
  preset = "Chaos",
  activeImage = "Cube",
  layout,
  colorMode,
  firstColor,
  secondColor,
  solidColor,
  backgroundColor,
  density,
  particleSize,
  sizeByLuminance,
  halo,
  opacity,
  transition,
  interval = 2600,
  dispersion,
  chaos,
  idleDrift,
  idleSpeed,
  tilt,
  pointerStrength = 1.0,
  pointerRadius = 120,
  glow,
  aberration,
  autoplay = true,
  loop = true,
  className,
  style,
  ...props
}: ParticleMorphProps) {
  const cfg = PARTICLE_MORPH_PRESETS[preset] ?? PARTICLE_MORPH_PRESETS.Chaos;

  const [currentShape, setCurrentShape] = React.useState<ParticleMorphShape>(activeImage);
  React.useEffect(() => {
    setCurrentShape(activeImage);
  }, [activeImage]);

  const resolvedLayout = layout ?? cfg.layout;
  const resolvedColorMode = colorMode ?? cfg.colorMode;
  const resolvedFirst = firstColor ?? cfg.firstColor;
  const resolvedSecond = secondColor ?? cfg.secondColor;
  const resolvedSolid = solidColor ?? cfg.solidColor;
  const resolvedBg = backgroundColor ?? cfg.backgroundColor;
  const resolvedDensity = density ?? cfg.density;
  const resolvedSize = particleSize ?? cfg.particleSize;
  const resolvedSizeLum = sizeByLuminance ?? cfg.sizeByLuminance;
  const resolvedHalo = halo ?? cfg.halo;
  const resolvedOpacity = opacity ?? cfg.opacity;
  const resolvedTransition = transition ?? cfg.transition;
  const resolvedDispersion = dispersion ?? cfg.dispersion;
  const resolvedChaos = chaos ?? cfg.chaos;
  const resolvedDrift = idleDrift ?? cfg.idleDrift;
  const resolvedIdleSpeed = idleSpeed ?? cfg.idleSpeed;
  const resolvedTilt = tilt ?? cfg.tilt;
  const resolvedGlow = glow ?? cfg.glow;
  const resolvedAberration = aberration ?? cfg.aberration;

  // Autoplay shape cycling
  React.useEffect(() => {
    if (!autoplay) return;
    const ms = Math.max(1000, interval);
    const id = window.setInterval(() => {
      setCurrentShape((prev) => {
        const idx = PARTICLE_MORPH_SHAPES.indexOf(prev);
        if (idx === PARTICLE_MORPH_SHAPES.length - 1 && !loop) return prev;
        return PARTICLE_MORPH_SHAPES[(idx + 1) % PARTICLE_MORPH_SHAPES.length];
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [autoplay, interval, loop]);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);
  const dprRef = React.useRef(1);
  const pointerRef = React.useRef({ x: 0, y: 0, active: false });

  const targetRef = React.useRef<{
    fromPts: Float32Array;
    toPts: Float32Array;
    fromLums: Float32Array;
    toLums: Float32Array;
    morphStart: number;
  } | null>(null);

  const latestRef = React.useRef({
    colorMode: resolvedColorMode,
    firstColor: resolvedFirst,
    secondColor: resolvedSecond,
    solidColor: resolvedSolid,
    density: resolvedDensity,
    particleSize: resolvedSize,
    sizeByLuminance: resolvedSizeLum,
    halo: resolvedHalo,
    opacity: resolvedOpacity,
    transition: resolvedTransition,
    dispersion: resolvedDispersion,
    chaos: resolvedChaos,
    idleDrift: resolvedDrift,
    idleSpeed: resolvedIdleSpeed,
    tilt: resolvedTilt,
    pointerStrength,
    pointerRadius,
    glow: resolvedGlow,
    aberration: resolvedAberration,
  });

  latestRef.current = {
    colorMode: resolvedColorMode,
    firstColor: resolvedFirst,
    secondColor: resolvedSecond,
    solidColor: resolvedSolid,
    density: resolvedDensity,
    particleSize: resolvedSize,
    sizeByLuminance: resolvedSizeLum,
    halo: resolvedHalo,
    opacity: resolvedOpacity,
    transition: resolvedTransition,
    dispersion: resolvedDispersion,
    chaos: resolvedChaos,
    idleDrift: resolvedDrift,
    idleSpeed: resolvedIdleSpeed,
    tilt: resolvedTilt,
    pointerStrength,
    pointerRadius,
    glow: resolvedGlow,
    aberration: resolvedAberration,
  };

  React.useEffect(() => {
    const next = generateShapeTargets(currentShape, resolvedLayout, MAX_PARTICLES);
    if (!targetRef.current) {
      targetRef.current = {
        fromPts: next.pts,
        toPts: next.pts,
        fromLums: next.lums,
        toLums: next.lums,
        morphStart: performance.now(),
      };
    } else {
      targetRef.current.fromPts = targetRef.current.toPts;
      targetRef.current.fromLums = targetRef.current.toLums;
      targetRef.current.toPts = next.pts;
      targetRef.current.toLums = next.lums;
      targetRef.current.morphStart = performance.now();
    }
  }, [currentShape, resolvedLayout]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      return () => {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
      };
    }
    if (gl.isContextLost()) {
      gl.getExtension("WEBGL_lose_context")?.restoreContext();
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const pos2D = new Float32Array(MAX_PARTICLES * 2);
    const lumArr = new Float32Array(MAX_PARTICLES);
    const seedArr = new Float32Array(MAX_PARTICLES);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const h = Math.sin(i * 78.233 + 12.9898) * 43758.5453;
      seedArr[i] = h - Math.floor(h);
    }

    const posBuf = gl.createBuffer();
    const lumBuf = gl.createBuffer();
    const seedBuf = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pos2D, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, lumBuf);
    gl.bufferData(gl.ARRAY_BUFFER, lumArr, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
    gl.bufferData(gl.ARRAY_BUFFER, seedArr, gl.STATIC_DRAW);

    const aPosLoc = gl.getAttribLocation(prog, "aPos");
    const aLumLoc = gl.getAttribLocation(prog, "aLum");
    const aSeedLoc = gl.getAttribLocation(prog, "aSeed");

    const u = {
      uPointSize: gl.getUniformLocation(prog, "uPointSize"),
      uSizeByLum: gl.getUniformLocation(prog, "uSizeByLum"),
      uAspect: gl.getUniformLocation(prog, "uAspect"),
      uColorA: gl.getUniformLocation(prog, "uColorA"),
      uColorB: gl.getUniformLocation(prog, "uColorB"),
      uSolid: gl.getUniformLocation(prog, "uSolid"),
      uColorMode: gl.getUniformLocation(prog, "uColorMode"),
      uHalo: gl.getUniformLocation(prog, "uHalo"),
      uOpacity: gl.getUniformLocation(prog, "uOpacity"),
      uGlow: gl.getUniformLocation(prog, "uGlow"),
      uAberration: gl.getUniformLocation(prog, "uAberration"),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisibleRef.current = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisibleRef.current || document.hidden || gl.isContextLost()) return;

      const p = latestRef.current;
      const tgt = targetRef.current;
      if (!tgt) return;

      const activeCount = Math.max(
        250,
        Math.min(MAX_PARTICLES, Math.round((p.density / 5) * MAX_PARTICLES))
      );
      const morphDur = Math.max(200, p.transition);
      const rawT = Math.min(1, (now - tgt.morphStart) / morphDur);
      const morphT = 1 - Math.pow(1 - rawT, 3);
      const midArc = Math.sin(rawT * Math.PI);

      const t = (now - startTime) * 0.001 * p.idleSpeed;
      const cw = Math.max(1, container.clientWidth);
      const ch = Math.max(1, container.clientHeight);
      const aspect = cw / ch;

      const yaw = t * 0.35 + (pointerRef.current.active ? pointerRef.current.x * 0.65 * p.tilt : 0);
      const pitch =
        Math.sin(t * 0.25) * 0.25 +
        (pointerRef.current.active ? pointerRef.current.y * 0.55 * p.tilt : 0);

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const ptrNdcX = pointerRef.current.x * aspect;
      const ptrNdcY = pointerRef.current.y;
      const ptrRadNdc = (p.pointerRadius / ch) * 2;
      const ptrRad2 = ptrRadNdc * ptrRadNdc;

      for (let i = 0; i < activeCount; i++) {
        const i3 = i * 3;
        const seed = seedArr[i];

        let x = tgt.fromPts[i3] + (tgt.toPts[i3] - tgt.fromPts[i3]) * morphT;
        let y = tgt.fromPts[i3 + 1] + (tgt.toPts[i3 + 1] - tgt.fromPts[i3 + 1]) * morphT;
        let z = tgt.fromPts[i3 + 2] + (tgt.toPts[i3 + 2] - tgt.fromPts[i3 + 2]) * morphT;

        // Mid-transition chaotic dispersion
        const disp = midArc * p.dispersion * 0.35;
        const angle = seed * Math.PI * 2 + t * 0.6;
        x += Math.cos(angle) * (disp + p.chaos * 0.04 * Math.sin(t + seed * 12));
        y += Math.sin(angle * 1.3) * (disp + p.chaos * 0.04 * Math.cos(t * 0.9 + seed * 9));
        z += Math.sin(seed * 20 + t) * disp * 0.7;

        // Gentle idle drift
        x += Math.sin(t * 0.9 + seed * 6.28) * 0.03 * p.idleDrift;
        y += Math.cos(t * 0.8 + seed * 9.42) * 0.03 * p.idleDrift;

        // 3D rotation
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        const ry = y * cosP - rz * sinP;
        const rz2 = y * sinP + rz * cosP;

        const persp = 1.9 / (2.4 - rz2 * 0.75);
        let sx = rx * persp;
        let sy = ry * persp;

        if (pointerRef.current.active && p.pointerStrength > 0.01) {
          const dx = sx - ptrNdcX;
          const dy = sy - ptrNdcY;
          const d2 = dx * dx + dy * dy;
          if (d2 < ptrRad2 && d2 > 1e-5) {
            const dist = Math.sqrt(d2);
            const push = (1 - dist / ptrRadNdc) * 0.22 * p.pointerStrength;
            sx += (dx / dist) * push;
            sy += (dy / dist) * push;
          }
        }

        pos2D[i * 2] = sx;
        pos2D[i * 2 + 1] = sy;
        lumArr[i] = tgt.fromLums[i] + (tgt.toLums[i] - tgt.fromLums[i]) * morphT;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.useProgram(prog);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos2D.subarray(0, activeCount * 2));
      if (aPosLoc >= 0) {
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, lumBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lumArr.subarray(0, activeCount));
      if (aLumLoc >= 0) {
        gl.enableVertexAttribArray(aLumLoc);
        gl.vertexAttribPointer(aLumLoc, 1, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      if (aSeedLoc >= 0) {
        gl.enableVertexAttribArray(aSeedLoc);
        gl.vertexAttribPointer(aSeedLoc, 1, gl.FLOAT, false, 0, 0);
      }

      const [r1, g1, b1] = hexToRgbNorm(p.firstColor);
      const [r2, g2, b2] = hexToRgbNorm(p.secondColor);
      const [rs, gs, bs] = hexToRgbNorm(p.solidColor);

      gl.uniform1f(u.uPointSize, Math.max(1, p.particleSize * dprRef.current));
      gl.uniform1f(u.uSizeByLum, p.sizeByLuminance);
      gl.uniform1f(u.uAspect, aspect);
      gl.uniform3f(u.uColorA, r1, g1, b1);
      gl.uniform3f(u.uColorB, r2, g2, b2);
      gl.uniform3f(u.uSolid, rs, gs, bs);
      gl.uniform1f(u.uColorMode, p.colorMode === "Solid" ? 1 : 0);
      gl.uniform1f(u.uHalo, p.halo);
      gl.uniform1f(u.uOpacity, p.opacity);
      gl.uniform1f(u.uGlow, p.glow);
      gl.uniform1f(u.uAberration, p.aberration);

      gl.drawArrays(gl.POINTS, 0, activeCount);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(lumBuf);
      gl.deleteBuffer(seedBuf);
      gl.deleteProgram(prog);
      setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 50);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative w-full h-full overflow-hidden select-none rounded-2xl",
        className
      )}
      style={{ backgroundColor: resolvedBg, ...style }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
