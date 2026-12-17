"use client";

import React, { useEffect, useRef, useState } from "react";

export interface LiquidRibbonTrack {
  text: string;
  dir: 1 | -1;
  speed: number;
}

export interface LiquidRibbonProps {
  tracks?: LiquidRibbonTrack[];
  theme?: "dark" | "light";
  stretch?: number;
  aberration?: number;
  viscosity?: number;
  flowSpeed?: number;
  className?: string;
}

export const DEFAULT_RIBBON_TRACKS: LiquidRibbonTrack[] = [
  { text: "FORM FOLLOWS FLOW — KINETIC TYPE — ", dir: 1, speed: 1.0 },
  { text: "OBYS · LUSION · UNSEEN · STUDIO — ", dir: -1, speed: 0.85 },
  { text: "QUIET CRAFT — ELASTIC MOTION — ", dir: 1, speed: 1.15 },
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
    console.warn("LiquidRibbon shader compile error:", gl.getShaderInfoLog(shader));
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
    console.warn("LiquidRibbon program link error:", gl.getProgramInfoLog(prog));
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

const RIBBON_VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
uniform vec4 uRect;
uniform float uVel;
uniform float uStretch;
uniform float uTime;
out vec2 vUv;
void main() {
  vec2 uv = aPos;
  float yCentered = (uv.y - 0.5) * 2.0;
  float edgeLag = (1.0 - yCentered * yCentered) * 0.55 + 0.45;
  float wave = sin(uv.x * 9.0 - uTime * 3.5) * clamp(abs(uVel) * 0.045, 0.0, 0.06) * uStretch;

  float x = uRect.x + uv.x * uRect.z;
  float y = uRect.y + uv.y * uRect.w;

  float bendX = uVel * 0.032 * uStretch * (yCentered * yCentered - 0.35);
  float bendY = wave * edgeLag + uVel * 0.014 * uStretch * sin(uv.x * 3.14159);

  vec2 clip = vec2((x + bendX) * 2.0 - 1.0, 1.0 - (y + bendY) * 2.0);
  vUv = uv;
  gl_Position = vec4(clip, 0.0, 1.0);
}`;

const RIBBON_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uScroll;
uniform float uVel;
uniform float uAberration;
uniform float uAlpha;
uniform vec3 uInk;
out vec4 outColor;

void main() {
  vec2 uv = vec2(fract(vUv.x + uScroll), vUv.y);
  float split = clamp(uVel * 0.0045 * uAberration, -0.025, 0.025);

  float r = texture(uTex, vec2(fract(uv.x + split), uv.y)).a;
  float g = texture(uTex, uv).a;
  float b = texture(uTex, vec2(fract(uv.x - split), uv.y)).a;

  float trail = texture(uTex, vec2(fract(uv.x - split * 2.2), uv.y)).a * 0.28 * clamp(abs(uVel) * 0.35, 0.0, 1.0);
  vec3 col = uInk * vec3(r + trail, g + trail * 0.8, b + trail * 0.6);
  float a = max(max(r, max(g, b)), trail) * uAlpha;
  outColor = vec4(col * a, a);
}`;

export function LiquidRibbon({
  tracks = DEFAULT_RIBBON_TRACKS,
  theme = "dark",
  stretch = 1.0,
  aberration = 1.0,
  viscosity = 0.65,
  flowSpeed = 0.75,
  className = "",
}: LiquidRibbonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredTrack, setHoveredTrack] = useState(-1);
  const [fallback, setFallback] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const paramsRef = useRef({ stretch, aberration, viscosity, flowSpeed });
  paramsRef.current = { stretch, aberration, viscosity, flowSpeed };
  const hoverRef = useRef(-1);
  hoverRef.current = hoveredTrack;
  const tracksKey = tracks.map((t) => `${t.text}|${t.dir}|${t.speed}`).join(";");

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

    const prog = createProgram(gl, RIBBON_VERT, RIBBON_FRAG);
    if (!prog) {
      setFallback(true);
      return;
    }
    const mesh = createGridMesh(gl, 48, 8);
    const u = {
      uRect: gl.getUniformLocation(prog, "uRect"),
      uVel: gl.getUniformLocation(prog, "uVel"),
      uStretch: gl.getUniformLocation(prog, "uStretch"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uTex: gl.getUniformLocation(prog, "uTex"),
      uScroll: gl.getUniformLocation(prog, "uScroll"),
      uAberration: gl.getUniformLocation(prog, "uAberration"),
      uAlpha: gl.getUniformLocation(prog, "uAlpha"),
      uInk: gl.getUniformLocation(prog, "uInk"),
    };

    const textures = tracks.map((track) => {
      const c = document.createElement("canvas");
      c.width = 2048;
      c.height = 256;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = "#ffffff";
        ctx.textBaseline = "middle";
        ctx.font =
          '600 132px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
        const measured = ctx.measureText(track.text).width;
        const scaleX = c.width / Math.max(measured, 1);
        ctx.save();
        ctx.scale(scaleX, 1);
        ctx.fillText(track.text, 0, c.height * 0.54);
        ctx.restore();
      }

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(container.clientWidth * dpr));
      const h = Math.max(1, Math.floor(container.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const scrolls = tracks.map((_, i) => (i * 0.35) % 1);
    const trackAlphas = tracks.map(() => 1);
    const trackSpeedMult = tracks.map(() => 1);
    let impulseVel = 0;
    let smoothVel = 0;
    let dragging = false;
    let lastX = 0;
    let raf = 0;
    let lastTime = performance.now();
    let clock = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      impulseVel += (e.deltaY + e.deltaX) * 0.012;
      impulseVel = Math.max(-14, Math.min(14, impulseVel));
      wake();
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      container.setPointerCapture?.(e.pointerId);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      impulseVel -= dx * 0.065;
      impulseVel = Math.max(-16, Math.min(16, impulseVel));
      wake();
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("pointerdown", onDown);
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerup", onUp);
    container.addEventListener("pointercancel", onUp);

    const draw = () => {
      const p = paramsRef.current;
      const ink =
        theme === "dark" ? [0.95, 0.945, 0.925] : [0.07, 0.07, 0.08];

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(mesh.vao);
      gl.uniform3f(u.uInk, ink[0], ink[1], ink[2]);
      gl.uniform1f(u.uStretch, p.stretch);
      gl.uniform1f(u.uAberration, p.aberration);
      gl.uniform1f(u.uTime, clock);

      const count = Math.max(1, tracks.length);
      const bandH = Math.min(0.24, 0.68 / count);
      const gap = 0.05;
      const startY = 0.5 - (bandH * count + gap * (count - 1)) * 0.5;

      tracks.forEach((track, i) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform1i(u.uTex, 0);
        gl.uniform4f(u.uRect, 0.0, startY + i * (bandH + gap), 1.0, bandH);
        gl.uniform1f(u.uScroll, scrolls[i]);
        gl.uniform1f(u.uVel, smoothVel * track.dir);
        gl.uniform1f(u.uAlpha, trackAlphas[i]);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      });
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      clock += dt;

      const p = paramsRef.current;
      const damping = 2.2 + (1.0 - p.viscosity) * 5.5;
      impulseVel *= Math.exp(-damping * dt);
      smoothVel += (impulseVel - smoothVel) * (1 - Math.exp(-10 * dt));

      const hovered = hoverRef.current;
      tracks.forEach((track, i) => {
        const targetAlpha = hovered === -1 || hovered === i ? 1.0 : 0.22;
        const targetMult = hovered === i ? 0.18 : 1.0;
        trackAlphas[i] +=
          (targetAlpha - trackAlphas[i]) * (1 - Math.exp(-8 * dt));
        trackSpeedMult[i] +=
          (targetMult - trackSpeedMult[i]) * (1 - Math.exp(-6 * dt));

        const baseFlow = p.flowSpeed * 0.08 * track.speed * trackSpeedMult[i];
        scrolls[i] =
          (scrolls[i] +
            (baseFlow + smoothVel * 0.035) * track.dir * dt +
            10) %
          1;
      });

      draw();

      const isActive =
        p.flowSpeed > 0.005 ||
        Math.abs(smoothVel) > 0.005 ||
        Math.abs(impulseVel) > 0.005 ||
        dragging ||
        hovered !== -1;
      if (isActive) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerup", onUp);
      container.removeEventListener("pointercancel", onUp);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteVertexArray(mesh.vao);
      gl.deleteBuffer(mesh.vbo);
      gl.deleteBuffer(mesh.ibo);
      gl.deleteProgram(prog);
    };
  }, [tracksKey, theme, reducedMotion]);

  const themeClass =
    theme === "dark"
      ? "bg-[#0a0a0b] text-[#f2f1ec]"
      : "bg-[#f5f4ef] text-[#121214]";

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full flex-col justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing ${themeClass} ${className}`}
      aria-label="Kinetic WebGL2 Typography Marquee"
    >
      {!fallback && !reducedMotion ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : (
        <div className="flex flex-col gap-6 px-6">
          {tracks.map((t, i) => (
            <div
              key={i}
              className="whitespace-nowrap text-5xl font-semibold tracking-tight sm:text-7xl opacity-90"
            >
              {t.text}
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 flex h-[74%] w-full flex-col justify-between">
        {tracks.map((track, i) => (
          <div
            key={i}
            onPointerEnter={() => setHoveredTrack(i)}
            onPointerLeave={() => setHoveredTrack(-1)}
            className="flex flex-1 items-center px-6"
          >
            <span className="sr-only">{track.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LiquidRibbon;
