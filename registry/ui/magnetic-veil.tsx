"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export interface MagneticVeilItem {
  id: number | string;
  num: string;
  title: string;
  role: string;
  year: string;
  shaderName?: string;
}

export interface MagneticVeilProps {
  items?: MagneticVeilItem[];
  headerLeft?: string;
  headerRight?: string;
  theme?: "dark" | "light";
  stretch?: number;
  aberration?: number;
  viscosity?: number;
  flowSpeed?: number;
  onSelect?: (item: MagneticVeilItem, index: number) => void;
  className?: string;
}

export const DEFAULT_VEIL_ITEMS: MagneticVeilItem[] = [
  {
    id: 0,
    num: "01",
    title: "Obys Monograph",
    role: "Editorial Direction",
    year: "2025",
    shaderName: "Topographic Waves",
  },
  {
    id: 1,
    num: "02",
    title: "Lusion Spatial",
    role: "Real-Time WebGL",
    year: "2025",
    shaderName: "Halftone Orb",
  },
  {
    id: 2,
    num: "03",
    title: "Unseen Archive",
    role: "Interactive Identity",
    year: "2024",
    shaderName: "Caustic Silk",
  },
  {
    id: 3,
    num: "04",
    title: "Kinetic Foundry",
    role: "Variable Typography",
    year: "2025",
    shaderName: "Swiss Grid",
  },
  {
    id: 4,
    num: "05",
    title: "Active Signal",
    role: "Audio-Visual System",
    year: "2024",
    shaderName: "Iridescent Plasma",
  },
  {
    id: 5,
    num: "06",
    title: "Tactile Type",
    role: "Shader Craft",
    year: "2026",
    shaderName: "Brutalist Poster",
  },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("MagneticVeil shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("MagneticVeil program link error:", gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createGridMesh(gl: WebGL2RenderingContext, gx: number, gy: number) {
  const verts: number[] = [];
  for (let y = 0; y <= gy; y++) {
    for (let x = 0; x <= gx; x++) {
      verts.push(x / gx, y / gy);
    }
  }
  const indices: number[] = [];
  for (let y = 0; y < gy; y++) {
    for (let x = 0; x < gx; x++) {
      const a = y * (gx + 1) + x;
      indices.push(a, a + 1, a + gx + 1, a + 1, a + gx + 2, a + gx + 1);
    }
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, vbo, ibo, count: indices.length };
}

const VEIL_VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
uniform vec2 uVel;
uniform float uStretch;
out vec2 vUv;
void main() {
  vec2 uv = aPos;
  vec2 centered = uv * 2.0 - 1.0;
  float dist = dot(centered, centered);
  vec2 warp = -uVel * dist * 0.24 * uStretch;
  vec2 pos = centered * 0.82 + warp;
  vUv = uv;
  gl_Position = vec4(pos.x, -pos.y, 0.0, 1.0);
}`;

const VEIL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
uniform int uArtA;
uniform int uArtB;
uniform float uMix;
uniform vec2 uVel;
uniform float uAberration;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

vec3 artwork(int id, vec2 uv, float t) {
  vec2 p = uv * 2.0 - 1.0;
  int m = id - (id / 6) * 6;
  if (m == 0) {
    float n = fbm(uv * 3.5 + vec2(t * 0.12, -t * 0.08));
    float lines = smoothstep(0.06, 0.0, abs(fract(n * 11.0) - 0.5));
    vec3 base = mix(vec3(0.08, 0.08, 0.1), vec3(0.22, 0.2, 0.18), n);
    return mix(base, vec3(0.95, 0.92, 0.85), lines * 0.85);
  } else if (m == 1) {
    float r = length(p * vec2(1.0, 1.2));
    float sphere = smoothstep(0.75, 0.15, r);
    float light = clamp(dot(normalize(vec3(p, sqrt(max(0.0, 0.6 - r * r)))), normalize(vec3(-0.5, 0.6, 0.7))), 0.0, 1.0);
    vec2 cell = fract(uv * 28.0) - 0.5;
    float dotMask = smoothstep(0.42 * (light * sphere + 0.08), 0.35 * (light * sphere + 0.08), length(cell));
    return mix(vec3(0.06, 0.07, 0.09), vec3(0.92, 0.95, 0.98), dotMask);
  } else if (m == 2) {
    vec2 q = uv * 3.0;
    float f1 = fbm(q + vec2(t * 0.2, sin(t * 0.3) * 0.4));
    float f2 = fbm(q + f1 * 2.2 - vec2(0.0, t * 0.15));
    float silk = pow(1.0 - abs(f2 * 2.0 - 1.0), 2.5);
    return mix(vec3(0.05, 0.09, 0.13), vec3(0.78, 0.91, 0.98), silk);
  } else if (m == 3) {
    vec2 g = abs(fract(uv * vec2(6.0, 8.0) + vec2(0.0, t * 0.05)) - 0.5);
    float line = smoothstep(0.03, 0.0, min(g.x, g.y));
    float block = step(0.68, hash(floor(uv * vec2(6.0, 8.0))));
    vec3 col = mix(vec3(0.94, 0.93, 0.9), vec3(0.1, 0.1, 0.12), block * 0.88);
    return mix(col, vec3(0.88, 0.28, 0.22), line * 0.5);
  } else if (m == 4) {
    float v = sin(p.x * 3.5 + t) + sin(p.y * 4.0 - t * 0.8) + sin((p.x + p.y) * 3.0 + t * 0.6);
    vec3 col = 0.52 + 0.45 * cos(v * 0.85 + vec3(0.0, 1.8, 3.6));
    return col * 0.9;
  } else {
    float band = smoothstep(0.02, 0.0, abs(p.y + sin(p.x * 3.2 + t * 0.8) * 0.25));
    float circle = smoothstep(0.46, 0.44, length(p - vec2(0.0, -0.1)));
    vec3 bg = vec3(0.08, 0.08, 0.08);
    vec3 col = mix(bg, vec3(0.95, 0.42, 0.24), circle);
    return mix(col, vec3(0.96, 0.95, 0.92), band);
  }
}

void main() {
  vec2 split = uVel * 0.025 * uAberration;
  vec3 cA_r = artwork(uArtA, vUv + split, uTime);
  vec3 cA_g = artwork(uArtA, vUv, uTime);
  vec3 cA_b = artwork(uArtA, vUv - split, uTime);
  vec3 colA = vec3(cA_r.r, cA_g.g, cA_b.b);

  vec3 cB_r = artwork(uArtB, vUv + split, uTime);
  vec3 cB_g = artwork(uArtB, vUv, uTime);
  vec3 cB_b = artwork(uArtB, vUv - split, uTime);
  vec3 colB = vec3(cB_r.r, cB_g.g, cB_b.b);

  vec3 finalCol = mix(colA, colB, uMix);
  vec2 d = abs(vUv - 0.5) * 2.0;
  float mask = smoothstep(1.0, 0.94, max(d.x, d.y));
  outColor = vec4(finalCol, mask);
}`;

export function MagneticVeil({
  items = DEFAULT_VEIL_ITEMS,
  headerLeft = "Selected Works / Index",
  headerRight = "Discipline · Year",
  theme = "dark",
  stretch = 1.0,
  aberration = 1.0,
  viscosity = 0.65,
  flowSpeed = 0.75,
  onSelect,
  className = "",
}: MagneticVeilProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [fallback, setFallback] = useState(false);
  const cardWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const paramsRef = useRef({ stretch, aberration, viscosity, flowSpeed });
  paramsRef.current = { stretch, aberration, viscosity, flowSpeed };

  const stateRef = useRef({
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    artA: 0,
    artB: 0,
    mix: 1,
    visible: false,
  });

  useEffect(() => {
    const s = stateRef.current;
    if (activeIdx !== null) {
      if (s.artB !== activeIdx) {
        s.artA = s.artB;
        s.artB = activeIdx;
        s.mix = 0;
      }
      s.visible = true;
    } else {
      s.visible = false;
    }
  }, [activeIdx]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    const wrap = cardWrapRef.current;
    if (!canvas || !wrap) return;

    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) {
      setFallback(true);
      return;
    }
    const prog = createProgram(gl, VEIL_VERT, VEIL_FRAG);
    if (!prog) {
      setFallback(true);
      return;
    }
    const mesh = createGridMesh(gl, 24, 24);
    const u = {
      uVel: gl.getUniformLocation(prog, "uVel"),
      uStretch: gl.getUniformLocation(prog, "uStretch"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uArtA: gl.getUniformLocation(prog, "uArtA"),
      uArtB: gl.getUniformLocation(prog, "uArtB"),
      uMix: gl.getUniformLocation(prog, "uMix"),
      uAberration: gl.getUniformLocation(prog, "uAberration"),
    };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(340 * dpr);
    canvas.height = Math.round(420 * dpr);

    let raf = 0;
    let last = performance.now();
    let clock = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock += dt;

      const s = stateRef.current;
      const p = paramsRef.current;

      const stiffness = 130;
      const damping = 12 + p.viscosity * 14;
      const ax = (s.targetX - s.x) * stiffness - s.vx * damping;
      const ay = (s.targetY - s.y) * stiffness - s.vy * damping;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.mix = Math.min(1, s.mix + dt * 4.5);

      wrap.style.transform = `translate3d(${s.x - 170}px, ${s.y - 210}px, 0) scale(${s.visible ? 1 : 0.88})`;
      wrap.style.opacity = s.visible ? "1" : "0";

      if (s.visible || Math.hypot(s.vx, s.vy) > 1) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.bindVertexArray(mesh.vao);
        gl.uniform2f(
          u.uVel,
          Math.max(-1.6, Math.min(1.6, s.vx * 0.0012)),
          Math.max(-1.6, Math.min(1.6, s.vy * 0.0012))
        );
        gl.uniform1f(u.uStretch, p.stretch);
        gl.uniform1f(u.uTime, clock * Math.max(0.2, p.flowSpeed));
        gl.uniform1i(u.uArtA, s.artA);
        gl.uniform1i(u.uArtB, s.artB);
        gl.uniform1f(u.uMix, s.mix);
        gl.uniform1f(u.uAberration, p.aberration);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteVertexArray(mesh.vao);
      gl.deleteBuffer(mesh.vbo);
      gl.deleteBuffer(mesh.ibo);
      gl.deleteProgram(prog);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = (e.currentTarget.offsetWidth || 1) / (rect.width || 1);
    const scaleY = (e.currentTarget.offsetHeight || 1) / (rect.height || 1);
    const s = stateRef.current;
    s.targetX = (e.clientX - rect.left) * scaleX;
    s.targetY = (e.clientY - rect.top) * scaleY;
    if (!s.visible) {
      s.x = s.targetX;
      s.y = s.targetY;
    }
  };

  const borderCol = theme === "dark" ? "border-white/12" : "border-black/12";
  const themeClass =
    theme === "dark"
      ? "bg-[#0a0a0b] text-[#f2f1ec]"
      : "bg-[#f5f4ef] text-[#121214]";

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setActiveIdx(null)}
      className={`relative flex h-full w-full flex-col justify-center overflow-hidden px-6 sm:px-10 ${themeClass} ${className}`}
    >
      {!fallback && !reducedMotion && (
        <div
          ref={cardWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 h-[420px] w-[340px] transition-opacity duration-300"
          style={{ opacity: 0, willChange: "transform, opacity" }}
        >
          <canvas ref={canvasRef} className="h-full w-full" />
        </div>
      )}

      <div className="mx-auto w-full max-w-5xl">
        <div
          className={`mb-2 flex items-center justify-between border-b pb-3 text-[11px] uppercase tracking-[0.2em] opacity-50 ${borderCol}`}
        >
          <span>{headerLeft}</span>
          <span>{headerRight}</span>
        </div>

        <ul className="relative z-10 divide-y divide-current/10">
          {items.map((proj, idx) => {
            const isHovered = activeIdx === idx;
            const isDimmed = activeIdx !== null && !isHovered;
            return (
              <li key={proj.id}>
                <button
                  type="button"
                  onPointerEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                  onClick={() => onSelect?.(proj, idx)}
                  className={`group flex w-full items-baseline justify-between py-5 text-left transition-all duration-300 sm:py-6 ${
                    isDimmed ? "opacity-25" : "opacity-100"
                  }`}
                >
                  <div className="flex items-baseline gap-4 sm:gap-8">
                    <span className="font-mono text-xs opacity-50">
                      {proj.num}
                    </span>
                    <span className="text-2xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl">
                      {proj.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs sm:gap-8 sm:text-sm">
                    <span className="hidden opacity-60 sm:inline">
                      {proj.role}
                    </span>
                    <span className="font-mono text-xs opacity-50">
                      {proj.year}
                    </span>
                    <ArrowUpRight className="h-4 w-4 opacity-40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default MagneticVeil;
