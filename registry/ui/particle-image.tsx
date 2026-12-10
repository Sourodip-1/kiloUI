"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ParticleImageProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Source image URL sampled for particles */
  imageUrl?: string;
  /** Target particle count (1000 to 500000, default: 500000) */
  particleCount?: number;
  /** Particle point size in px (0.5 to 8.0, default: 2.0) */
  particleSize?: number;
  /** Particle alpha opacity (0.0 to 1.0, default: 0.65) */
  particleOpacity?: number;
  /** Simulation speed multiplier (0.1 to 4.0, default: 1.0) */
  speed?: number;
  /** Spatial frequency of swirl noise (0.0001 to 0.01, default: 0.0005) */
  noiseScale?: number;
  /** Swirl force strength (0.0 to 0.5, default: 0.05) */
  noiseStrength?: number;
  /** Velocity dampening factor (0.50 to 0.99, default: 0.950) */
  dampening?: number;
  /** Particle lifespan in frames before reforming (40 to 600, default: 200) */
  lifespan?: number;
  /** Opacity of the underlying base image (0.0 to 1.0, default: 1.00) */
  imageOpacity?: number;
  /** Cursor repulsion/swirl strength (0.0 to 1.0, default: 0.10) */
  cursorStrength?: number;
  /** Cursor interaction radius in px (20 to 300, default: 100) */
  cursorRadius?: number;
  /** Background color behind the image/particles (hex, default: "#ffffff") */
  backgroundColor?: string;
  /** Whether to render the underlying base image (default: true) */
  showImage?: boolean;
  /** Whether cursor movement interacts with particles (default: true) */
  cursorInteraction?: boolean;
  /** Pause particle simulation (default: false) */
  paused?: boolean;
}

const DEFAULT_IMAGE_URL =
  "https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=900&q=80";
const FALLBACK_LOCAL_IMAGE = "/images/sunflowers.jpg";

const MAX_GPU_PARTICLES = 36000;

const PARTICLE_VERT = `#version 300 es
precision highp float;
in vec2 aPos;
in vec4 aColor;
uniform float uPointSize;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, (1.0 - aPos.y) * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = uPointSize;
}
`;

const PARTICLE_FRAG = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 fragColor;
uniform float uParticleOpacity;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float alpha = smoothstep(0.25, 0.05, r2) * vColor.a * uParticleOpacity;
  fragColor = vec4(vColor.rgb, alpha);
}
`;

function createProceduralPortraitCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.fillStyle = "#080809";
  ctx.fillRect(0, 0, 512, 320);

  const grad = ctx.createRadialGradient(250, 130, 12, 255, 160, 180);
  grad.addColorStop(0, "#f5f5f5");
  grad.addColorStop(0.35, "#9c9c9e");
  grad.addColorStop(0.7, "#272729");
  grad.addColorStop(1, "#080809");
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.ellipse(256, 122, 54, 70, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(140, 320);
  ctx.quadraticCurveTo(210, 185, 256, 188);
  ctx.quadraticCurveTo(320, 192, 420, 320);
  ctx.closePath();
  ctx.fill();

  return c;
}

function copySourceToCanvas(
  source: HTMLCanvasElement | HTMLImageElement | ImageBitmap
): HTMLCanvasElement | null {
  const sw = source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const sh = source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  if (!sw || !sh) return null;

  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));

  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, w, h);
  return c;
}

export function ParticleImage({
  imageUrl = DEFAULT_IMAGE_URL,
  particleCount = 500000,
  particleSize = 2.0,
  particleOpacity = 0.65,
  speed = 1.0,
  noiseScale = 0.0005,
  noiseStrength = 0.05,
  dampening = 0.95,
  lifespan = 200,
  imageOpacity = 1.0,
  cursorStrength = 0.1,
  cursorRadius = 100,
  backgroundColor = "#ffffff",
  showImage = true,
  cursorInteraction = true,
  paused = false,
  className,
  style,
  ...props
}: ParticleImageProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);
  const dprRef = React.useRef(1);
  const loadedSourceCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const lastSampleAspectRef = React.useRef<number>(0);
  const [displayImageUrl, setDisplayImageUrl] = React.useState<string>(imageUrl || DEFAULT_IMAGE_URL);
  const [imgLoadFailed, setImgLoadFailed] = React.useState(false);

  const samplerRef = React.useRef<
    ((source: HTMLCanvasElement | HTMLImageElement | ImageBitmap) => void) | null
  >(null);

  const latestRef = React.useRef({
    particleCount,
    particleSize,
    particleOpacity,
    speed,
    noiseScale,
    noiseStrength,
    dampening,
    lifespan,
    cursorStrength,
    cursorRadius,
    cursorInteraction,
    paused,
  });

  latestRef.current = {
    particleCount,
    particleSize,
    particleOpacity,
    speed,
    noiseScale,
    noiseStrength,
    dampening,
    lifespan,
    cursorStrength,
    cursorRadius,
    cursorInteraction,
    paused,
  };

  const pointerRef = React.useRef({ x: 0.5, y: 0.5, active: false });

  React.useEffect(() => {
    setDisplayImageUrl(imageUrl || DEFAULT_IMAGE_URL);
    setImgLoadFailed(false);
  }, [imageUrl]);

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

    const vs = compile(gl.VERTEX_SHADER, PARTICLE_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, PARTICLE_FRAG);
    if (!vs || !fs) return;
    const ptProg = gl.createProgram();
    if (!ptProg) return;
    gl.attachShader(ptProg, vs);
    gl.attachShader(ptProg, fs);
    gl.linkProgram(ptProg);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(ptProg, gl.LINK_STATUS)) {
      gl.deleteProgram(ptProg);
      return;
    }

    const simCount = MAX_GPU_PARTICLES;
    const homePos = new Float32Array(simCount * 2);
    const pos = new Float32Array(simCount * 2);
    const vel = new Float32Array(simCount * 2);
    const age = new Float32Array(simCount);
    const colors = new Float32Array(simCount * 4);

    const ptPosBuf = gl.createBuffer();
    const ptColBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ptPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);

    let disposed = false;

    const sampleParticlesFromSource = (
      source: HTMLCanvasElement | HTMLImageElement | ImageBitmap
    ) => {
      if (disposed) return;

      const sourceCanvas =
        source instanceof HTMLCanvasElement && source === loadedSourceCanvasRef.current
          ? source
          : copySourceToCanvas(source);
      if (!sourceCanvas) return;

      const cw = Math.max(1, container.clientWidth);
      const ch = Math.max(1, container.clientHeight);
      const containerRatio = cw / ch;
      const safeRatio = Math.min(4, Math.max(0.25, containerRatio));

      const sampleH = Math.max(60, Math.round(Math.sqrt(simCount / safeRatio)));
      const sampleW = Math.max(60, Math.round(sampleH * safeRatio));

      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d");
      if (!octx) return;

      // Match CSS object-cover crop so particles align 1:1 with the underlying <img>
      const sw = sourceCanvas.width;
      const sh = sourceCanvas.height;
      const srcRatio = sw / sh;
      let sx = 0;
      let sy = 0;
      let sWidth = sw;
      let sHeight = sh;
      if (srcRatio > containerRatio) {
        sWidth = sh * containerRatio;
        sx = (sw - sWidth) * 0.5;
      } else {
        sHeight = sw / containerRatio;
        sy = (sh - sHeight) * 0.5;
      }

      octx.drawImage(sourceCanvas, sx, sy, sWidth, sHeight, 0, 0, sampleW, sampleH);
      const imgData = octx.getImageData(0, 0, sampleW, sampleH).data;

      // Only commit loadedSourceCanvasRef after getImageData succeeds (CORS-safe)
      loadedSourceCanvasRef.current = sourceCanvas;
      lastSampleAspectRef.current = containerRatio;

      const candidates: number[] = [];
      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const idx = (y * sampleW + x) * 4;
          const alpha = imgData[idx + 3];
          if (alpha > 16) {
            candidates.push(y * sampleW + x);
          }
        }
      }

      const candCount = candidates.length;
      // Fisher-Yates shuffle on a lightweight index array so partial particleCounts cover the entire image
      const order = new Uint32Array(candCount);
      for (let i = 0; i < candCount; i++) order[i] = candidates[i];
      for (let i = candCount - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }

      for (let i = 0; i < simCount; i++) {
        let pxNorm = Math.random();
        let pyNorm = Math.random();
        let r = 0.85;
        let g = 0.85;
        let b = 0.88;
        let a = 0.7;

        if (candCount > 0) {
          const cellIdx = order[i % candCount];
          const px = cellIdx % sampleW;
          const py = Math.floor(cellIdx / sampleW);
          pxNorm = (px + Math.random()) / sampleW;
          pyNorm = (py + Math.random()) / sampleH;

          const pIdx = cellIdx * 4;
          r = imgData[pIdx] / 255;
          g = imgData[pIdx + 1] / 255;
          b = imgData[pIdx + 2] / 255;
          const lum = r * 0.299 + g * 0.587 + b * 0.114;
          a = (imgData[pIdx + 3] / 255) * (0.45 + Math.max(lum, 1 - lum) * 0.55);
        }

        homePos[i * 2] = pxNorm;
        homePos[i * 2 + 1] = pyNorm;
        pos[i * 2] = pxNorm;
        pos[i * 2 + 1] = pyNorm;
        vel[i * 2] = (Math.random() - 0.5) * 0.0004;
        vel[i * 2 + 1] = (Math.random() - 0.5) * 0.0004;
        age[i] = Math.random() * 200;

        colors[i * 4] = r;
        colors[i * 4 + 1] = g;
        colors[i * 4 + 2] = b;
        colors[i * 4 + 3] = Math.min(1, Math.max(0.25, a));
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, ptColBuf);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, ptPosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    };

    samplerRef.current = sampleParticlesFromSource;
    const fallbackCanvas = createProceduralPortraitCanvas();
    sampleParticlesFromSource(fallbackCanvas);

    const ptUniforms = {
      uPointSize: gl.getUniformLocation(ptProg, "uPointSize"),
      uParticleOpacity: gl.getUniformLocation(ptProg, "uParticleOpacity"),
    };
    const ptPosLoc = gl.getAttribLocation(ptProg, "aPos");
    const ptColLoc = gl.getAttribLocation(ptProg, "aColor");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const currentAspect = w / h;
      if (
        loadedSourceCanvasRef.current &&
        Math.abs(currentAspect - lastSampleAspectRef.current) > 0.05
      ) {
        sampleParticlesFromSource(loadedSourceCanvasRef.current);
      }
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
    let prevNow = startTime;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dtMs = Math.min(40, Math.max(4, now - prevNow));
      prevNow = now;
      if (!isVisibleRef.current || document.hidden || gl.isContextLost()) return;

      const p = latestRef.current;
      const dtScale = dtMs / 16.667;
      const t = (now - startTime) * 0.001 * p.speed;
      const activeCount = Math.max(
        500,
        Math.min(simCount, Math.round((p.particleCount / 500000) * simCount))
      );

      if (!p.paused) {
        const cw = Math.max(1, container.clientWidth);
        const ch = Math.max(1, container.clientHeight);
        const aspectY = ch / cw;
        const freq = Math.max(0.0001, p.noiseScale) * Math.max(cw, ch) * 6.5;
        const nStrength = p.noiseStrength * 0.0045 * p.speed * dtScale;
        const damp = Math.pow(Math.min(0.99, Math.max(0.5, p.dampening)), dtScale);
        const maxAge = Math.max(30, p.lifespan);
        const cRadPx = Math.max(1, p.cursorRadius);
        const cRad2Px = cRadPx * cRadPx;

        for (let i = 0; i < activeCount; i++) {
          const ix = i * 2;
          const iy = ix + 1;
          let x = pos[ix];
          let y = pos[iy];
          const hx = homePos[ix];
          const hy = homePos[iy];

          age[i] += p.speed * dtScale;
          if (age[i] > maxAge) {
            age[i] -= maxAge;
          }
          const lifeFrac = age[i] / maxAge;
          // Gently drift during first 60% of lifespan, then smoothly reform back home
          const swirlMask = lifeFrac < 0.6 ? 1 : Math.max(0.15, 1 - (lifeFrac - 0.6) / 0.4);
          const springPull = (lifeFrac < 0.6 ? 0.016 : 0.055) * p.speed * dtScale;

          const pxCoord = x * freq;
          const pyCoord = y * aspectY * freq;
          const swirlX =
            Math.cos(pyCoord + t * 0.7) * Math.sin(pxCoord * 0.85 - t * 0.45) +
            0.45 * Math.cos(pyCoord * 2.1 - t * 0.9);
          const swirlY =
            -Math.sin(pxCoord + t * 0.65) * Math.cos(pyCoord * 0.85 + t * 0.5) +
            0.45 * Math.sin(pxCoord * 2.1 + t * 0.85);

          let vx = vel[ix] * damp + swirlX * nStrength * swirlMask;
          let vy = vel[iy] * damp + (swirlY * nStrength * swirlMask) / Math.max(0.25, aspectY);

          vx += (hx - x) * springPull;
          vy += (hy - y) * springPull;

          if (p.cursorInteraction && pointerRef.current.active) {
            const dxPx = (x - pointerRef.current.x) * cw;
            const dyPx = (y - pointerRef.current.y) * ch;
            const d2Px = dxPx * dxPx + dyPx * dyPx;
            if (d2Px < cRad2Px && d2Px > 1e-4) {
              const distPx = Math.sqrt(d2Px);
              const falloff = 1 - distPx / cRadPx;
              const radial = falloff * p.cursorStrength * 14 * dtScale;
              const swirl = falloff * p.cursorStrength * 8 * dtScale;
              const nx = dxPx / distPx;
              const ny = dyPx / distPx;
              vx += (nx * radial - ny * swirl) / cw;
              vy += (ny * radial + nx * swirl) / ch;
            }
          }

          x += vx;
          y += vy;
          pos[ix] = x;
          pos[iy] = y;
          vel[ix] = vx;
          vel[iy] = vy;
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(ptProg);

      gl.bindBuffer(gl.ARRAY_BUFFER, ptPosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos.subarray(0, activeCount * 2));
      if (ptPosLoc >= 0) {
        gl.enableVertexAttribArray(ptPosLoc);
        gl.vertexAttribPointer(ptPosLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, ptColBuf);
      if (ptColLoc >= 0) {
        gl.enableVertexAttribArray(ptColLoc);
        gl.vertexAttribPointer(ptColLoc, 4, gl.FLOAT, false, 0, 0);
      }

      gl.uniform1f(ptUniforms.uPointSize, Math.max(1, p.particleSize * dprRef.current));
      gl.uniform1f(ptUniforms.uParticleOpacity, p.particleOpacity);
      gl.drawArrays(gl.POINTS, 0, activeCount);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      samplerRef.current = null;
      loadedSourceCanvasRef.current = null;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      gl.deleteBuffer(ptPosBuf);
      gl.deleteBuffer(ptColBuf);
      gl.deleteProgram(ptProg);
      // Defer loseContext so React StrictMode synchronous remounts do not kill the shared canvas context
      setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 50);
    };
  }, []);

  // Update particle sampling in-place when imageUrl changes (without tearing down WebGL)
  React.useEffect(() => {
    const targetUrl = imageUrl || DEFAULT_IMAGE_URL;
    let cancelled = false;

    const loadIntoSampler = async (src: string, allowFallback: boolean) => {
      if (cancelled || !samplerRef.current) return;

      try {
        const res = await fetch(src, { mode: "cors", referrerPolicy: "no-referrer" });
        if (!res.ok) throw new Error("fetch failed");
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        if (!cancelled) {
          samplerRef.current?.(bitmap);
        }
        bitmap.close?.();
      } catch {
        if (cancelled) return;
        const img = new Image();
        if (/^https?:\/\//i.test(src)) {
          img.crossOrigin = "anonymous";
          img.referrerPolicy = "no-referrer";
        }
        img.onload = () => {
          if (cancelled) return;
          try {
            samplerRef.current?.(img);
          } catch {
            if (allowFallback && src !== FALLBACK_LOCAL_IMAGE) {
              void loadIntoSampler(FALLBACK_LOCAL_IMAGE, false);
            }
          }
        };
        img.onerror = () => {
          if (cancelled) return;
          if (allowFallback && src !== FALLBACK_LOCAL_IMAGE) {
            void loadIntoSampler(FALLBACK_LOCAL_IMAGE, false);
          }
        };
        img.src = src;
      }
    };

    const timer = setTimeout(() => {
      void loadIntoSampler(targetUrl, true);
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [imageUrl]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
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
      style={{ backgroundColor, ...style }}
      {...props}
    >
      {showImage && displayImageUrl && !imgLoadFailed && (
        <img
          src={displayImageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => {
            if (displayImageUrl !== FALLBACK_LOCAL_IMAGE) {
              setDisplayImageUrl(FALLBACK_LOCAL_IMAGE);
            } else {
              setImgLoadFailed(true);
            }
          }}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
          style={{ opacity: imageOpacity }}
        />
      )}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
