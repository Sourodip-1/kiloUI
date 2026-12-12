"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ChromaticRidgesBlend = "add" | "screen" | "normal";

export interface ChromaticRidgesProps {
  layers?: number;
  detail?: number;
  turbulence?: number;
  zoom?: number;
  shiftX?: number;
  shiftY?: number;
  ridgeFrequency?: number;
  ridgePhase?: number;
  density?: number;
  flowSpeed?: number;
  churnSpeed?: number;
  swirl?: number;
  exposure?: number;
  gain?: number;
  colorCycle?: number;
  rotation?: number;
  grain?: number;
  opacity?: number;
  colorA?: string;
  colorB?: string;
  colorC?: string;
  background?: string;
  blend?: ChromaticRidgesBlend;
  paused?: boolean;
  height?: number | string;
  className?: string;
  children?: React.ReactNode;
}

const VS = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FS = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform int uLayers;
uniform int uDetail;
uniform float uTurbulence;
uniform float uZoom;
uniform vec2 uShift;
uniform float uRidgeFreq;
uniform float uRidgePhase;
uniform float uDensity;
uniform float uFlowSpeed;
uniform float uChurnSpeed;
uniform float uSwirl;
uniform float uExposure;
uniform float uGain;
uniform float uColorCycle;
uniform float uRotation;
uniform float uGrain;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 8; i++) {
    if (i >= uDetail) break;
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float c = cos(uRotation);
  float s = sin(uRotation);
  uv = mat2(c, -s, s, c) * uv;
  uv = uv * uZoom + (uShift - 0.5) * 2.0;

  float tFlow = uTime * uFlowSpeed;
  float tChurn = uTime * uChurnSpeed * 0.25;

  // Domain-warped ridge field
  float n1 = fbm(uv * 1.15 + vec2(tFlow, -tChurn));
  float n2 = fbm(uv * 1.85 + vec2(-tChurn * 0.7, tFlow * 1.2) + n1 * uTurbulence);
  float warp = (n1 * 0.55 + n2 * 0.45) * (0.28 * uSwirl * 0.18);

  vec3 accum = vec3(0.0);
  float layerCount = float(uLayers);

  for (int i = 0; i < 20; i++) {
    if (i >= uLayers) break;
    float fi = float(i) / max(1.0, layerCount - 1.0);
    float phase = uRidgePhase + fi * 1.45 + tFlow * 1.6;

    // Curved diagonal ribbon coordinate
    float coord = (uv.x * 0.72 + uv.y * 0.92) * uRidgeFreq * 2.2 + warp * (1.0 + fi * 0.35);
    float wave = sin(coord * (uDensity * 0.22) + phase + sin(uv.x * 1.6 - uv.y * 1.1 + tChurn) * uTurbulence);

    // Sharp caustic ridge highlight
    float ridge = pow(max(0.0, 1.0 - abs(wave) * 1.65), 6.0 + fi * 2.5);
    float halo = exp(-abs(wave) * 3.2) * 0.16;

    // Chromatic palette cycling across layers
    float cyc = fract(fi * 1.15 + uTime * uColorCycle * 0.15 + n2 * 0.35);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.5, cyc));
    col = mix(col, uColorC, smoothstep(0.45, 1.0, cyc));

    // Subtle chromatic fringe offset
    float fringe = pow(max(0.0, 1.0 - abs(wave + 0.045) * 1.7), 7.0);
    vec3 layerCol = col * (ridge * 0.85 + halo) + uColorB * fringe * 0.25;

    accum += layerCol * (1.0 / max(1.0, layerCount * 0.38));
  }

  accum *= uGain;
  // Soft filmic tone mapping controlled by exposure
  vec3 finalCol = 1.0 - exp(-accum * (uExposure * 3.4));

  // Fine monochrome film grain
  if (uGrain > 0.001) {
    float g = (hash(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * uGrain * 0.18;
    finalCol = clamp(finalCol + g, 0.0, 1.0);
  }

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16) || 0;
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

export function ChromaticRidges({
  layers = 12,
  detail = 5,
  turbulence = 0.6,
  zoom = 1.1,
  shiftX = 0.45,
  shiftY = 0.5,
  ridgeFrequency = 1.0,
  ridgePhase = 2.0,
  density = 11.0,
  flowSpeed = 0.1,
  churnSpeed = 1.0,
  swirl = 16.0,
  exposure = 0.25,
  gain = 2.0,
  colorCycle = 0.4,
  rotation = 0,
  grain = 0.25,
  opacity = 0.75,
  colorA = "#ff6a2a",
  colorB = "#22d3ee",
  colorC = "#c026d3",
  background = "#000000",
  blend = "add",
  paused = false,
  height = 460,
  className,
  children,
}: ChromaticRidgesProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const propsRef = React.useRef({
    layers,
    detail,
    turbulence,
    zoom,
    shiftX,
    shiftY,
    ridgeFrequency,
    ridgePhase,
    density,
    flowSpeed,
    churnSpeed,
    swirl,
    exposure,
    gain,
    colorCycle,
    rotation,
    grain,
    colorA,
    colorB,
    colorC,
    paused,
  });
  propsRef.current = {
    layers,
    detail,
    turbulence,
    zoom,
    shiftX,
    shiftY,
    ridgeFrequency,
    ridgePhase,
    density,
    flowSpeed,
    churnSpeed,
    swirl,
    exposure,
    gain,
    colorCycle,
    rotation,
    grain,
    colorA,
    colorB,
    colorC,
    paused,
  };

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = loc("uRes");
    const uTime = loc("uTime");
    const uLayers = loc("uLayers");
    const uDetail = loc("uDetail");
    const uTurbulence = loc("uTurbulence");
    const uZoom = loc("uZoom");
    const uShift = loc("uShift");
    const uRidgeFreq = loc("uRidgeFreq");
    const uRidgePhase = loc("uRidgePhase");
    const uDensity = loc("uDensity");
    const uFlowSpeed = loc("uFlowSpeed");
    const uChurnSpeed = loc("uChurnSpeed");
    const uSwirl = loc("uSwirl");
    const uExposure = loc("uExposure");
    const uGain = loc("uGain");
    const uColorCycle = loc("uColorCycle");
    const uRotation = loc("uRotation");
    const uGrain = loc("uGrain");
    const uColorA = loc("uColorA");
    const uColorB = loc("uColorB");
    const uColorC = loc("uColorC");

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;

      const p = propsRef.current;
      if (!p.paused) {
        elapsed += dt;
      }

      const [rA, gA, bA] = hexToRgb(p.colorA);
      const [rB, gB, bB] = hexToRgb(p.colorB);
      const [rC, gC, bC] = hexToRgb(p.colorC);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1i(uLayers, Math.max(1, Math.min(20, Math.round(p.layers))));
      gl.uniform1i(uDetail, Math.max(1, Math.min(8, Math.round(p.detail))));
      gl.uniform1f(uTurbulence, p.turbulence);
      gl.uniform1f(uZoom, p.zoom);
      gl.uniform2f(uShift, p.shiftX, p.shiftY);
      gl.uniform1f(uRidgeFreq, p.ridgeFrequency);
      gl.uniform1f(uRidgePhase, p.ridgePhase);
      gl.uniform1f(uDensity, p.density);
      gl.uniform1f(uFlowSpeed, p.flowSpeed);
      gl.uniform1f(uChurnSpeed, p.churnSpeed);
      gl.uniform1f(uSwirl, p.swirl);
      gl.uniform1f(uExposure, p.exposure);
      gl.uniform1f(uGain, p.gain);
      gl.uniform1f(uColorCycle, p.colorCycle);
      gl.uniform1f(uRotation, (p.rotation * Math.PI) / 180);
      gl.uniform1f(uGrain, p.grain);
      gl.uniform3f(uColorA, rA, gA, bA);
      gl.uniform3f(uColorB, rB, gB, bB);
      gl.uniform3f(uColorC, rC, gC, bC);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const resolvedHeight = typeof height === "number" ? `${height}px` : height;
  const mixClass =
    blend === "screen"
      ? "mix-blend-screen"
      : blend === "add"
        ? "mix-blend-plus-lighter"
        : "mix-blend-normal";

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ height: resolvedHeight, backgroundColor: background }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 h-full w-full", mixClass)}
        style={{ opacity }}
      />
      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  );
}

export default ChromaticRidges;
