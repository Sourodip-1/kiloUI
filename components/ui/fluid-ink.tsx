"use client";

import React, { useEffect, useRef, useState } from "react";

export interface FluidInkProps {
  phrases?: string[];
  theme?: "dark" | "light";
  stretch?: number;
  aberration?: number;
  viscosity?: number;
  flowSpeed?: number;
  showPresets?: boolean;
  className?: string;
}

export const DEFAULT_INK_PHRASES = [
  "FORM FOLLOWS FLOW",
  "TACTILE MOTION",
  "QUIET CRAFT",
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
    console.warn("FluidInk shader compile error:", gl.getShaderInfoLog(shader));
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
    console.warn("FluidInk program link error:", gl.getProgramInfoLog(prog));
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

const INK_VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0);
}`;

const INK_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec4 uRipples[12];
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uStretch;
uniform float uAberration;
uniform vec3 uInk;
out vec4 outColor;

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 disp = vec2(0.0);

  vec2 diffP = (uv - uPointer) * vec2(aspect, 1.0);
  float distP = length(diffP);
  float push = exp(-distP * distP * 28.0);
  disp -= uPointerVel * push * 0.08 * uStretch;

  for (int i = 0; i < 12; i++) {
    vec4 rp = uRipples[i];
    if (rp.w <= 0.001) continue;
    vec2 d = (uv - rp.xy) * vec2(aspect, 1.0);
    float dist = length(d);
    float radius = rp.z * 0.42;
    float wave = sin((dist - radius) * 44.0) * exp(-abs(dist - radius) * 14.0) * exp(-rp.z * 2.4);
    disp += normalize(d + vec2(1e-5)) * wave * rp.w * 0.018 * uStretch;
  }

  vec2 split = disp * 0.55 * uAberration;
  float r = texture(uTex, uv + disp + split).a;
  float g = texture(uTex, uv + disp).a;
  float b = texture(uTex, uv + disp - split).a;

  vec3 col = uInk * vec3(r, g, b);
  float a = max(r, max(g, b));
  outColor = vec4(col * a, a);
}`;

export function FluidInk({
  phrases = DEFAULT_INK_PHRASES,
  theme = "dark",
  stretch = 1.0,
  aberration = 1.0,
  viscosity = 0.65,
  flowSpeed = 0.75,
  showPresets = true,
  className = "",
}: FluidInkProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [fallback, setFallback] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const paramsRef = useRef({ stretch, aberration, viscosity, flowSpeed });
  paramsRef.current = { stretch, aberration, viscosity, flowSpeed };

  const safePhrases = phrases.length > 0 ? phrases : DEFAULT_INK_PHRASES;
  const phrase = safePhrases[phraseIdx % safePhrases.length];

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setFallback(true);
      return;
    }
    const prog = createProgram(gl, INK_VERT, INK_FRAG);
    if (!prog) {
      setFallback(true);
      return;
    }
    const mesh = createGridMesh(gl, 1, 1);
    const u = {
      uTex: gl.getUniformLocation(prog, "uTex"),
      uRes: gl.getUniformLocation(prog, "uRes"),
      uRipples: gl.getUniformLocation(prog, "uRipples"),
      uPointer: gl.getUniformLocation(prog, "uPointer"),
      uPointerVel: gl.getUniformLocation(prog, "uPointerVel"),
      uStretch: gl.getUniformLocation(prog, "uStretch"),
      uAberration: gl.getUniformLocation(prog, "uAberration"),
      uInk: gl.getUniformLocation(prog, "uInk"),
    };

    const tex = gl.createTexture();
    const paintText = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(container.clientWidth * dpr));
      const h = Math.max(1, Math.floor(container.clientHeight * dpr));
      canvas.width = w;
      canvas.height = h;

      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const words = phrase.split(" ");
        const fontSize = Math.min(w * 0.135, h * 0.2);
        ctx.font = `600 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;

        const lineH = fontSize * 0.96;
        const startY = h * 0.46 - (words.length - 1) * lineH * 0.5;
        words.forEach((word, idx) => {
          ctx.fillText(word, w * 0.5, startY + idx * lineH);
        });
      }

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    paintText();

    const ripples = Array.from({ length: 12 }, () => ({
      x: 0.5,
      y: 0.5,
      age: 10,
      str: 0,
    }));
    let rippleHead = 0;
    const rippleData = new Float32Array(12 * 4);
    let pointer = { x: 0.5, y: 0.5 };
    const pointerVel = { x: 0, y: 0 };
    let lastSpawn = 0;
    let raf = 0;
    let last = performance.now();

    const draw = () => {
      const p = paramsRef.current;
      const ink =
        theme === "dark" ? [0.95, 0.945, 0.925] : [0.07, 0.07, 0.08];

      for (let i = 0; i < 12; i++) {
        rippleData[i * 4] = ripples[i].x;
        rippleData[i * 4 + 1] = ripples[i].y;
        rippleData[i * 4 + 2] = ripples[i].age;
        rippleData[i * 4 + 3] = ripples[i].str;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(mesh.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u.uTex, 0);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform4fv(u.uRipples, rippleData);
      gl.uniform2f(u.uPointer, pointer.x, pointer.y);
      gl.uniform2f(u.uPointerVel, pointerVel.x, pointerVel.y);
      gl.uniform1f(u.uStretch, p.stretch);
      gl.uniform1f(u.uAberration, p.aberration);
      gl.uniform3f(u.uInk, ink[0], ink[1], ink[2]);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = paramsRef.current;

      const decay = 3.5 + (1 - p.viscosity) * 6;
      pointerVel.x *= Math.exp(-decay * dt);
      pointerVel.y *= Math.exp(-decay * dt);

      let anyActive = Math.hypot(pointerVel.x, pointerVel.y) > 0.001;
      for (let i = 0; i < 12; i++) {
        if (ripples[i].str > 0.001) {
          ripples[i].age += dt * Math.max(0.4, p.flowSpeed * 1.15);
          if (ripples[i].age > 2.6) ripples[i].str = 0;
          else anyActive = true;
        }
      }

      draw();
      if (anyActive) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(() => {
      paintText();
      wake();
    });
    ro.observe(container);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
      const dx = nx - pointer.x;
      const dy = ny - pointer.y;
      pointerVel.x = Math.max(
        -0.5,
        Math.min(0.5, pointerVel.x * 0.5 + dx * 6.0)
      );
      pointerVel.y = Math.max(
        -0.5,
        Math.min(0.5, pointerVel.y * 0.5 + dy * 6.0)
      );
      pointer = { x: nx, y: ny };

      const now = performance.now();
      if (now - lastSpawn > 55 && Math.hypot(dx, dy) > 0.004) {
        lastSpawn = now;
        ripples[rippleHead] = {
          x: nx,
          y: ny,
          age: 0,
          str: Math.min(1.6, 0.5 + Math.hypot(dx, dy) * 18),
        };
        rippleHead = (rippleHead + 1) % 12;
      }
      wake();
    };

    container.addEventListener("pointermove", onMove);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener("pointermove", onMove);
      gl.deleteTexture(tex);
      gl.deleteVertexArray(mesh.vao);
      gl.deleteBuffer(mesh.vbo);
      gl.deleteBuffer(mesh.ibo);
      gl.deleteProgram(prog);
    };
  }, [phrase, theme, reducedMotion]);

  const themeClass =
    theme === "dark"
      ? "bg-[#0a0a0b] text-[#f2f1ec]"
      : "bg-[#f5f4ef] text-[#121214]";

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none ${themeClass} ${className}`}
    >
      {!fallback && !reducedMotion ? (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        />
      ) : (
        <h1 className="px-6 text-center text-6xl font-semibold leading-none tracking-tight sm:text-8xl">
          {phrase}
        </h1>
      )}
      <h1 className="sr-only">{phrase}</h1>

      {showPresets && safePhrases.length > 1 && (
        <div className="absolute bottom-6 z-20 flex flex-wrap items-center justify-center gap-2 px-4">
          {safePhrases.map((p, idx) => (
            <button
              key={p}
              type="button"
              onClick={() => setPhraseIdx(idx)}
              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-wider transition ${
                phraseIdx === idx
                  ? "border-current bg-current/10 opacity-100"
                  : "border-current/20 opacity-55 hover:opacity-100"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default FluidInk;
