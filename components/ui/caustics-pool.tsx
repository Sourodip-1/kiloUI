"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CausticsPoolProps {
  /** Visual color preset. */
  variant?: "abyss" | "emerald" | "solar";
  /** Animation speed multiplier. */
  speed?: number;
  /** Caustic pattern scale. */
  scale?: number;
  /** Light web brightness intensity. */
  intensity?: number;
  /** Pointer ripple amplitude. */
  rippleStrength?: number;
  /** RGB chromatic fringe amount on caustic ridges. */
  chromatic?: number;
  /** Deep pool base color (hex). */
  colorA?: string;
  /** Refracted caustic highlight color (hex). */
  colorB?: string;
  /** Optional content rendered over the pool. */
  children?: React.ReactNode;
  className?: string;
}

const PRESET_COLORS = {
  abyss: { a: "#040b18", b: "#38bdf8" },
  emerald: { a: "#03120e", b: "#34d399" },
  solar: { a: "#160804", b: "#fb923c" },
};

const VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uScale;
uniform float uIntensity;
uniform float uRippleStrength;
uniform float uChromatic;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec4 uRipples[10]; // xy = uv, z = birthTime, w = strength

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123);
}

float voronoiCaustic(vec2 uv, float t) {
  vec2 i = floor(uv);
  vec2 f = fract(uv);
  float minDist1 = 8.0;
  float minDist2 = 8.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 point = hash2(i + neighbor);
      point = 0.5 + 0.45 * sin(t + 6.2831 * point);
      vec2 diff = neighbor + point - f;
      float d = length(diff);
      if (d < minDist1) {
        minDist2 = minDist1;
        minDist1 = d;
      } else if (d < minDist2) {
        minDist2 = d;
      }
    }
  }
  float edge = minDist2 - minDist1;
  return pow(1.0 - smoothstep(0.0, 0.24, edge), 2.2);
}

vec2 rippleOffset(vec2 uv, float aspect) {
  vec2 offset = vec2(0.0);
  for (int i = 0; i < 10; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = uTime - r.z;
    if (age < 0.0 || age > 3.2) continue;
    vec2 diff = uv - r.xy;
    diff.x *= aspect;
    float dist = length(diff);
    float radius = age * 0.48;
    float ring = exp(-pow((dist - radius) * 14.0, 2.0)) * exp(-age * 1.4);
    vec2 dir = dist > 0.0001 ? normalize(diff) : vec2(0.0);
    offset += dir * sin((dist - radius) * 38.0) * ring * r.w * uRippleStrength * 0.035;
  }
  return offset;
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 disp = rippleOffset(vUv, aspect);
  vec2 uv = (vUv + disp - 0.5) * vec2(aspect, 1.0) * uScale;

  float t = uTime;
  float shift = uChromatic * 0.018;

  float cR = voronoiCaustic(uv + vec2(shift, 0.0), t) * 0.65 +
             voronoiCaustic(uv * 1.55 - vec2(t * 0.12) + vec2(shift, 0.0), -t * 0.8) * 0.55;
  float cG = voronoiCaustic(uv, t) * 0.65 +
             voronoiCaustic(uv * 1.55 - vec2(t * 0.12), -t * 0.8) * 0.55;
  float cB = voronoiCaustic(uv - vec2(shift, 0.0), t) * 0.65 +
             voronoiCaustic(uv * 1.55 - vec2(t * 0.12) - vec2(shift, 0.0), -t * 0.8) * 0.55;

  vec3 caustic = vec3(cR, cG, cB) * uIntensity;
  float radial = 1.0 - smoothstep(0.15, 0.95, length(vUv - 0.5));
  vec3 base = uColorA * (0.75 + 0.35 * radial);
  vec3 col = base + caustic * uColorB + pow(caustic, vec3(2.4)) * 0.45;

  outColor = vec4(col, 1.0);
}`;

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0.1, 0.4, 0.8];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function CausticsPool({
  variant = "abyss",
  speed = 1,
  scale = 3.2,
  intensity = 0.85,
  rippleStrength = 1,
  chromatic = 0.7,
  colorA,
  colorB,
  children,
  className,
}: CausticsPoolProps) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const preset = PRESET_COLORS[variant];
  const resolvedA = colorA || preset.a;
  const resolvedB = colorB || preset.b;

  const settingsRef = React.useRef({
    speed,
    scale,
    intensity,
    rippleStrength,
    chromatic,
    colorA: resolvedA,
    colorB: resolvedB,
  });

  React.useEffect(() => {
    settingsRef.current = {
      speed,
      scale,
      intensity,
      rippleStrength,
      chromatic,
      colorA: resolvedA,
      colorB: resolvedB,
    };
  }, [speed, scale, intensity, rippleStrength, chromatic, resolvedA, resolvedB]);

  const ripplesRef = React.useRef<Float32Array>(new Float32Array(40));
  const rippleIdxRef = React.useRef(0);
  const timeRef = React.useRef(0);
  const lastMoveRef = React.useRef(0);

  const pushRipple = React.useCallback((uvX: number, uvY: number, strength: number) => {
    const idx = rippleIdxRef.current % 10;
    rippleIdxRef.current++;
    const arr = ripplesRef.current;
    arr[idx * 4 + 0] = uvX;
    arr[idx * 4 + 1] = uvY;
    arr[idx * 4 + 2] = timeRef.current;
    arr[idx * 4 + 3] = strength;
  }, []);

  React.useEffect(() => {
    const el = boxRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return;

    const gl = cv.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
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

    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uScale = gl.getUniformLocation(prog, "uScale");
    const uIntensity = gl.getUniformLocation(prog, "uIntensity");
    const uRippleStrength = gl.getUniformLocation(prog, "uRippleStrength");
    const uChromatic = gl.getUniformLocation(prog, "uChromatic");
    const uColorA = gl.getUniformLocation(prog, "uColorA");
    const uColorB = gl.getUniformLocation(prog, "uColorB");
    const uRipples = gl.getUniformLocation(prog, "uRipples[0]");

    let w = 0;
    let h = 0;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible) {
        const s = settingsRef.current;
        timeRef.current += dt * s.speed;

        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uTime, timeRef.current);
        gl.uniform1f(uScale, s.scale);
        gl.uniform1f(uIntensity, s.intensity);
        gl.uniform1f(uRippleStrength, s.rippleStrength);
        gl.uniform1f(uChromatic, s.chromatic);
        const [ar, ag, ab] = hexToVec3(s.colorA);
        const [br, bg, bb] = hexToVec3(s.colorB);
        gl.uniform3f(uColorA, ar, ag, ab);
        gl.uniform3f(uColorB, br, bg, bb);
        gl.uniform4fv(uRipples, ripplesRef.current);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (now - lastMoveRef.current < 90) return;
    lastMoveRef.current = now;
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    pushRipple(x, y, 0.55);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    pushRipple(x, y, 1.35);
  };

  return (
    <div
      ref={boxRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      style={{ backgroundColor: resolvedA }}
      className={cn(
        "relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden border border-white/10 select-none cursor-pointer",
        className
      )}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      {children ? (
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 pointer-events-none">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default CausticsPool;
