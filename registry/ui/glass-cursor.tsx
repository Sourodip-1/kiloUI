"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface GlassCursorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Background image URL refracted by the glass cursor */
  imageUrl?: string;
  /** Cursor follow dampening / lag (0.00 to 0.95, default: 0.40) */
  dampening?: number;
  /** Normalized metaball radius (0.01 to 0.15, default: 0.095) */
  blobSize?: number;
  /** Number of trailing metaball nodes (4 to 80, default: 5) */
  trailLength?: number;
  /** Overall glass effect opacity (0.0 to 1.0, default: 1.00) */
  opacity?: number;
  /** Backdrop color behind the image (hex, default: "#000000") */
  backgroundColor?: string;
  /** Tail size/strength falloff (0.0 to 1.0, default: 0.3) */
  tailFade?: number;
  /** Metaball iso-surface threshold (0.10 to 0.95, default: 0.60) */
  threshold?: number;
  /** UV refraction / lens bend strength (0.0 to 1.0, default: 0.20) */
  refraction?: number;
  /** Frosted blur spread inside the glass (0.0 to 1.0, default: 0.7) */
  blurSpread?: number;
  /** Fresnel edge glow intensity (0.0 to 1.0, default: 0.15) */
  borderGlow?: number;
  /** Specular highlight gain (0.0 to 1.0, default: 0.6) */
  specularGain?: number;
  /** Organic contour warp amplitude (0 to 80, default: 16) */
  blobWarpAmount?: number;
  /** Organic contour warp spatial scale (1 to 20, default: 8) */
  blobWarpScale?: number;
  /** Optional overlay children */
  children?: React.ReactNode;
}

const DEFAULT_IMAGE_URL =
  "https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1400&q=80";
const FALLBACK_LOCAL_IMAGE = "/images/sunflowers.jpg";

const GPU_TRAIL_SAMPLES = 20;
const MAX_TRAIL = 80;

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform vec3 uBackgroundColor;
uniform float uTime;

uniform vec2 uTrail[${GPU_TRAIL_SAMPLES}];
uniform int uSampleCount;
uniform float uBlobSize;
uniform float uOpacity;
uniform float uTailFade;
uniform float uThreshold;
uniform float uRefraction;
uniform float uBlurSpread;
uniform float uBorderGlow;
uniform float uSpecularGain;
uniform float uBlobWarpAmount;
uniform float uBlobWarpScale;

vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
  vec2 s = max(res, vec2(1.0));
  vec2 i = max(img, vec2(1.0));
  float rs = s.x / s.y;
  float ri = i.x / i.y;
  vec2 newSize = rs < ri ? vec2(i.x * s.y / i.y, s.y) : vec2(s.x, i.y * s.x / i.x);
  vec2 offset = (rs < ri ? vec2((newSize.x - s.x) / 2.0, 0.0) : vec2(0.0, (newSize.y - s.y) / 2.0)) / newSize;
  return uv * s / newSize + offset;
}

float smin(float a, float b, float k) {
  float safeK = max(k, 0.0005);
  float h = max(safeK - abs(a - b), 0.0) / safeK;
  return min(a, b) - h * h * safeK * 0.25;
}

float evalBlobSdf(vec2 uv) {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  vec2 warp = vec2(
    sin(p.y * uBlobWarpScale * 2.2 + uTime * 1.4) + cos(p.x * uBlobWarpScale * 1.6 - uTime * 1.1),
    cos(p.x * uBlobWarpScale * 2.1 - uTime * 1.3) + sin(p.y * uBlobWarpScale * 1.7 + uTime * 1.2)
  ) * (uBlobWarpAmount * 0.00038);
  p += warp;

  int count = clamp(uSampleCount, 2, ${GPU_TRAIL_SAMPLES});
  float smoothK = uBlobSize * mix(0.55, 1.35, uThreshold);
  float d = 10.0;

  for (int i = 0; i < ${GPU_TRAIL_SAMPLES} - 1; i++) {
    if (i >= count - 1) break;
    float t = float(i) / max(float(count - 1), 1.0);
    float taper = mix(1.0, max(0.2, 1.0 - uTailFade * 0.78), t);
    float r = uBlobSize * taper * mix(1.2, 0.85, uThreshold);

    vec2 a = vec2(uTrail[i].x * aspect, uTrail[i].y);
    vec2 b = vec2(uTrail[i + 1].x * aspect, uTrail[i + 1].y);
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 0.00001 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    float segDist = length(pa - ba * h) - r;
    d = smin(d, segDist, smoothK);
  }

  return d;
}

vec3 sampleFastBlur(vec2 uv, float spread) {
  if (spread <= 0.005) {
    return texture(uTexture, clamp(uv, 0.0, 1.0)).rgb;
  }
  vec2 texel = (1.0 / max(uResolution, vec2(1.0))) * (spread * 14.0);
  vec3 col = texture(uTexture, clamp(uv, 0.0, 1.0)).rgb * 0.36;
  col += texture(uTexture, clamp(uv + vec2(texel.x, 0.0), 0.0, 1.0)).rgb * 0.16;
  col += texture(uTexture, clamp(uv - vec2(texel.x, 0.0), 0.0, 1.0)).rgb * 0.16;
  col += texture(uTexture, clamp(uv + vec2(0.0, texel.y), 0.0, 1.0)).rgb * 0.16;
  col += texture(uTexture, clamp(uv - vec2(0.0, texel.y), 0.0, 1.0)).rgb * 0.16;
  return col;
}

void main() {
  vec2 imgUv = coverUv(vec2(vUv.x, 1.0 - vUv.y), uResolution, uImageSize);
  vec3 baseCol = texture(uTexture, clamp(imgUv, 0.0, 1.0)).rgb;

  float sdf = evalBlobSdf(vUv);
  float aa = 0.004;

  if (sdf > aa * 2.5 || uOpacity <= 0.001) {
    fragColor = vec4(baseCol, 1.0);
    return;
  }

  float mask = 1.0 - smoothstep(-aa, aa, sdf);

  float eps = 0.003;
  float gx = evalBlobSdf(vUv + vec2(eps, 0.0)) - sdf;
  float gy = evalBlobSdf(vUv + vec2(0.0, eps)) - sdf;
  vec2 gVec = vec2(gx, gy);
  float gLen = length(gVec);
  vec2 sdfGrad = gLen > 0.00001 ? gVec / gLen : vec2(0.0, 1.0);

  float depth = clamp(-sdf / max(uBlobSize, 0.005), 0.0, 1.0);
  float domeSlope = smoothstep(1.0, 0.0, depth);
  vec3 normal = normalize(vec3(sdfGrad * domeSlope * 1.4, 1.0));

  vec2 refractedUv = imgUv + vec2(-normal.x, normal.y) * (uRefraction * 0.20);

  vec3 glassCol = sampleFastBlur(refractedUv, uBlurSpread);
  if (uRefraction > 0.01) {
    glassCol.r = texture(uTexture, clamp(refractedUv - normal.xy * 0.004 * uRefraction, 0.0, 1.0)).r * 0.5 + glassCol.r * 0.5;
    glassCol.b = texture(uTexture, clamp(refractedUv + normal.xy * 0.004 * uRefraction, 0.0, 1.0)).b * 0.5 + glassCol.b * 0.5;
  }

  float fresnel = pow(1.0 - clamp(normal.z, 0.0, 1.0), 1.6);
  float rim = smoothstep(-0.014, 0.0, sdf) * (1.0 - smoothstep(0.0, aa, sdf));
  vec3 lightDir = normalize(vec3(-0.45, 0.65, 0.85));
  float spec = pow(max(dot(normal, lightDir), 0.0), 18.0) * uSpecularGain;

  glassCol += vec3(0.90, 0.95, 1.0) * (fresnel * uBorderGlow * 1.45 + rim * uBorderGlow * 1.1);
  glassCol += vec3(1.0) * spec;

  vec3 finalCol = mix(baseCol, glassCol, mask * clamp(uOpacity, 0.0, 1.0));
  fragColor = vec4(finalCol, 1.0);
}
`;

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r || 0, g || 0, b || 0];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return [r || 0, g || 0, b || 0];
  }
  return [0, 0, 0];
}

function createProceduralFallbackCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const sky = ctx.createLinearGradient(0, 0, 640, 360);
  sky.addColorStop(0, "#59b5f7");
  sky.addColorStop(0.55, "#8dd2fb");
  sky.addColorStop(1, "#cbe9fd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 360);

  ctx.strokeStyle = "#3f2c27";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(90, 360);
  ctx.quadraticCurveTo(220, 210, 440, 120);
  ctx.stroke();

  const petals = [
    [180, 190, 18], [215, 165, 22], [250, 195, 16], [295, 140, 24],
    [340, 175, 19], [390, 125, 21], [435, 145, 17], [315, 105, 15],
  ];
  for (const [x, y, r] of petals) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, "#fff2f6");
    g.addColorStop(0.65, "#f7a8c4");
    g.addColorStop(1, "rgba(247, 168, 196, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

export function GlassCursor({
  imageUrl = DEFAULT_IMAGE_URL,
  dampening = 0.4,
  blobSize = 0.095,
  trailLength = 5,
  opacity = 1.0,
  backgroundColor = "#000000",
  tailFade = 0.3,
  threshold = 0.6,
  refraction = 0.2,
  blurSpread = 0.7,
  borderGlow = 0.15,
  specularGain = 0.6,
  blobWarpAmount = 16,
  blobWarpScale = 8,
  children,
  className,
  style,
  ...props
}: GlassCursorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);
  const loadTextureRef = React.useRef<((src: string, allowFallback: boolean) => void) | null>(null);
  const [displayImageUrl, setDisplayImageUrl] = React.useState<string>(imageUrl || DEFAULT_IMAGE_URL);
  const [webglReady, setWebglReady] = React.useState(false);
  const [imgLoadFailed, setImgLoadFailed] = React.useState(false);

  React.useEffect(() => {
    setDisplayImageUrl(imageUrl || DEFAULT_IMAGE_URL);
    setImgLoadFailed(false);
  }, [imageUrl]);

  const latestPropsRef = React.useRef({
    dampening,
    blobSize,
    trailLength,
    opacity,
    backgroundColor,
    tailFade,
    threshold,
    refraction,
    blurSpread,
    borderGlow,
    specularGain,
    blobWarpAmount,
    blobWarpScale,
  });

  latestPropsRef.current = {
    dampening,
    blobSize,
    trailLength,
    opacity,
    backgroundColor,
    tailFade,
    threshold,
    refraction,
    blurSpread,
    borderGlow,
    specularGain,
    blobWarpAmount,
    blobWarpScale,
  };

  const pointerRef = React.useRef({
    x: 0.52,
    y: 0.54,
    active: false,
  });

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const handleContextRestored = () => {
      setWebglReady(true);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setWebglReady(false);
      return () => {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      };
    }

    if (gl.isContextLost()) {
      gl.getExtension("WEBGL_lose_context")?.restoreContext();
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vert = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const fallbackCanvas = createProceduralFallbackCanvas();
    let imgWidth = fallbackCanvas.width;
    let imgHeight = fallbackCanvas.height;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fallbackCanvas);

    let disposed = false;
    const uploadBitmap = (source: ImageBitmap | HTMLImageElement, w: number, h: number) => {
      if (disposed || gl.isContextLost() || !gl.isTexture(texture)) return;
      imgWidth = w || 1400;
      imgHeight = h || 900;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };

    const loadTextureImage = async (src: string, allowFallback: boolean) => {
      if (disposed) return;
      try {
        const res = await fetch(src, { mode: "cors", referrerPolicy: "no-referrer" });
        if (!res.ok) throw new Error("fetch failed");
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        uploadBitmap(bitmap, bitmap.width, bitmap.height);
        bitmap.close?.();
      } catch {
        if (disposed) return;
        // Fallback to standard Image element or local image
        const img = new Image();
        if (/^https?:\/\//i.test(src)) {
          img.crossOrigin = "anonymous";
          img.referrerPolicy = "no-referrer";
        }
        img.onload = () => {
          try {
            uploadBitmap(img, img.naturalWidth, img.naturalHeight);
          } catch {
            if (allowFallback && src !== FALLBACK_LOCAL_IMAGE) {
              void loadTextureImage(FALLBACK_LOCAL_IMAGE, false);
            }
          }
        };
        img.onerror = () => {
          if (!disposed && allowFallback && src !== FALLBACK_LOCAL_IMAGE) {
            void loadTextureImage(FALLBACK_LOCAL_IMAGE, false);
          }
        };
        img.src = src;
      }
    };

    loadTextureRef.current = (src: string, allowFallback: boolean) => {
      void loadTextureImage(src, allowFallback);
    };
    setWebglReady(true);
    void loadTextureImage(imageUrl || DEFAULT_IMAGE_URL, true);

    const uniforms = {
      uTexture: gl.getUniformLocation(program, "uTexture"),
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uImageSize: gl.getUniformLocation(program, "uImageSize"),
      uBackgroundColor: gl.getUniformLocation(program, "uBackgroundColor"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uTrail: gl.getUniformLocation(program, "uTrail"),
      uSampleCount: gl.getUniformLocation(program, "uSampleCount"),
      uBlobSize: gl.getUniformLocation(program, "uBlobSize"),
      uOpacity: gl.getUniformLocation(program, "uOpacity"),
      uTailFade: gl.getUniformLocation(program, "uTailFade"),
      uThreshold: gl.getUniformLocation(program, "uThreshold"),
      uRefraction: gl.getUniformLocation(program, "uRefraction"),
      uBlurSpread: gl.getUniformLocation(program, "uBlurSpread"),
      uBorderGlow: gl.getUniformLocation(program, "uBorderGlow"),
      uSpecularGain: gl.getUniformLocation(program, "uSpecularGain"),
      uBlobWarpAmount: gl.getUniformLocation(program, "uBlobWarpAmount"),
      uBlobWarpScale: gl.getUniformLocation(program, "uBlobWarpScale"),
    };

    const trail = new Float32Array(MAX_TRAIL * 2);
    const gpuTrail = new Float32Array(GPU_TRAIL_SAMPLES * 2);
    for (let i = 0; i < MAX_TRAIL; i++) {
      trail[i * 2] = 0.52 - i * 0.002;
      trail[i * 2 + 1] = 0.54;
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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

      const elapsed = (now - startTime) * 0.001;
      const p = latestPropsRef.current;

      const targetX = pointerRef.current.active
        ? pointerRef.current.x
        : 0.5 + Math.sin(elapsed * 0.9) * 0.16;
      const targetY = pointerRef.current.active
        ? pointerRef.current.y
        : 0.52 + Math.cos(elapsed * 1.25) * 0.09;

      const headFollow = Math.max(0.04, 1.0 - Math.min(0.95, p.dampening));
      trail[0] += (targetX - trail[0]) * headFollow;
      trail[1] += (targetY - trail[1]) * headFollow;

      const activeTrailLen = Math.max(2, Math.min(MAX_TRAIL, Math.round(p.trailLength)));
      const nodeFollow = 0.28;
      for (let i = 1; i < activeTrailLen; i++) {
        const px = trail[(i - 1) * 2];
        const py = trail[(i - 1) * 2 + 1];
        trail[i * 2] += (px - trail[i * 2]) * nodeFollow;
        trail[i * 2 + 1] += (py - trail[i * 2 + 1]) * nodeFollow;
      }

      const sampleCount = Math.min(GPU_TRAIL_SAMPLES, activeTrailLen);
      for (let i = 0; i < sampleCount; i++) {
        const srcIdx = Math.round((i / (sampleCount - 1)) * (activeTrailLen - 1));
        gpuTrail[i * 2] = trail[srcIdx * 2];
        gpuTrail[i * 2 + 1] = trail[srcIdx * 2 + 1];
      }

      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uniforms.uTexture, 0);
      gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.uImageSize, imgWidth, imgHeight);

      const [br, bg, bb] = hexToRgbNormalized(p.backgroundColor);
      gl.uniform3f(uniforms.uBackgroundColor, br, bg, bb);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2fv(uniforms.uTrail, gpuTrail);
      gl.uniform1i(uniforms.uSampleCount, sampleCount);
      gl.uniform1f(uniforms.uBlobSize, p.blobSize);
      gl.uniform1f(uniforms.uOpacity, p.opacity);
      gl.uniform1f(uniforms.uTailFade, p.tailFade);
      gl.uniform1f(uniforms.uThreshold, p.threshold);
      gl.uniform1f(uniforms.uRefraction, p.refraction);
      gl.uniform1f(uniforms.uBlurSpread, p.blurSpread);
      gl.uniform1f(uniforms.uBorderGlow, p.borderGlow);
      gl.uniform1f(uniforms.uSpecularGain, p.specularGain);
      gl.uniform1f(uniforms.uBlobWarpAmount, p.blobWarpAmount);
      gl.uniform1f(uniforms.uBlobWarpScale, p.blobWarpScale);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      loadTextureRef.current = null;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      // Defer loseContext so React StrictMode synchronous remounts do not kill the shared canvas context
      setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 50);
    };
  }, []);

  React.useEffect(() => {
    loadTextureRef.current?.(imageUrl || DEFAULT_IMAGE_URL, true);
  }, [imageUrl]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: 1.0 - (e.clientY - rect.top) / rect.height,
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
      {displayImageUrl && !imgLoadFailed && !webglReady && (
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
        />
      )}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
      {children && (
        <div className="relative z-10 h-full w-full pointer-events-none">
          {children}
        </div>
      )}
    </div>
  );
}
