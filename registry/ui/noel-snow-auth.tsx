"use client";

import * as React from "react";
import * as THREE from "three";
import { ArrowLeft, Eye, EyeOff, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoelLightMode = "warm" | "festive" | "chase" | "radiant";
export type NoelTheme = "dark" | "light";

export interface NoelSnowAuthProps {
  /** Brand wordmark shown at the top of the auth panel. */
  brandName?: string;
  /** Initial visual theme (syncs when changed). */
  defaultTheme?: NoelTheme;
  /** Initial fairy-light animation mode (syncs when changed). */
  defaultLightMode?: NoelLightMode;
  /** Show the top-right light/dark toggle button. */
  showThemeToggle?: boolean;
  /** Show the floating Shake / Wind / + Bauble / Lights controls. */
  showSceneControls?: boolean;
  /** Show the Apple & Google social sign-in buttons. */
  showSocialLogin?: boolean;
  /** Enable interactive 2D snow accumulation on auth inputs & buttons. */
  enablePanelSnow?: boolean;
  /** Called on valid Sign In submission. */
  onSignIn?: (data: { email: string; password: string }) => void;
  /** Called on valid Create Account submission. */
  onSignUp?: (data: { name: string; email: string; password: string }) => void;
  /** Called when a social auth button is clicked. */
  onSocialAuth?: (provider: "Apple" | "Google") => void;
  /** Optional className applied to the root split container. */
  className?: string;
}

type AuthView = "signin" | "signup" | "forgot" | "welcome";

interface SceneAPI {
  shakeTree: () => void;
  gustWind: () => void;
  addBauble: () => void;
  cycleLights: () => void;
  setLightMode: (mode: NoelLightMode) => void;
  triggerRipple: () => void;
  triggerCelebration: () => void;
  applySceneTheme: (theme: NoelTheme) => void;
}

interface SnowAPI {
  shakeAll: () => void;
}

interface WhorlObj {
  group: THREE.Group;
  y: number;
  flex: number;
  swayX: number;
  swayZ: number;
  velX: number;
  velZ: number;
  prevVelX: number;
  prevVelZ: number;
}

interface OrnamentAnchor {
  whorlIndex: number;
  localPos: THREE.Vector3;
}

interface BaubleObj {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  whorlIndex: number;
  angX: number;
  angZ: number;
  velX: number;
  velZ: number;
  length: number;
}

interface GiftObj {
  group: THREE.Group;
  baseY: number;
  baseRot: number;
  hopY: number;
  velY: number;
  spinVel: number;
}

interface SparkleObj {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface PanelSnowState {
  bins: number;
  heights: Float32Array;
  maxH: number;
}

interface PanelSnowFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
}

interface PanelSnowPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

const LIGHT_MODES: { id: NoelLightMode; label: string }[] = [
  { id: "warm", label: "Warm Twinkle" },
  { id: "festive", label: "Festive Multi" },
  { id: "chase", label: "Spiral Chase" },
  { id: "radiant", label: "Radiant Glow" },
];

const THEME_TOKENS: Record<NoelTheme, React.CSSProperties> = {
  dark: {
    "--noel-bg-panel": "#0a0c10",
    "--noel-bg-surface": "#12151c",
    "--noel-bg-input": "#141821",
    "--noel-bg-input-focus": "#191f2b",
    "--noel-text-primary": "#f4f6fa",
    "--noel-text-secondary": "#98a2b3",
    "--noel-text-muted": "#667085",
    "--noel-border-hairline": "rgba(255, 255, 255, 0.09)",
    "--noel-border-input": "rgba(255, 255, 255, 0.13)",
    "--noel-border-focus": "rgba(240, 198, 116, 0.72)",
    "--noel-btn-bg": "#f6f3ec",
    "--noel-btn-text": "#0b0d12",
    "--noel-btn-hover": "#ffffff",
    "--noel-ghost-bg": "rgba(255, 255, 255, 0.04)",
    "--noel-ghost-hover": "rgba(255, 255, 255, 0.09)",
    "--noel-champagne": "#f0c674",
    "--noel-glass-bg": "rgba(12, 16, 24, 0.68)",
    "--noel-glass-border": "rgba(255, 255, 255, 0.14)",
    "--noel-glass-text": "#e8edf5",
    "--noel-error": "#f87171",
    "--noel-success": "#34d399",
  } as React.CSSProperties,
  light: {
    "--noel-bg-panel": "#f7f9fc",
    "--noel-bg-surface": "#ffffff",
    "--noel-bg-input": "#ffffff",
    "--noel-bg-input-focus": "#ffffff",
    "--noel-text-primary": "#0f172a",
    "--noel-text-secondary": "#475569",
    "--noel-text-muted": "#64748b",
    "--noel-border-hairline": "rgba(15, 23, 42, 0.10)",
    "--noel-border-input": "rgba(15, 23, 42, 0.16)",
    "--noel-border-focus": "rgba(180, 126, 36, 0.75)",
    "--noel-btn-bg": "#0f172a",
    "--noel-btn-text": "#f8fafc",
    "--noel-btn-hover": "#1e293b",
    "--noel-ghost-bg": "rgba(15, 23, 42, 0.04)",
    "--noel-ghost-hover": "rgba(15, 23, 42, 0.08)",
    "--noel-champagne": "#b88224",
    "--noel-glass-bg": "rgba(255, 255, 255, 0.78)",
    "--noel-glass-border": "rgba(15, 23, 42, 0.12)",
    "--noel-glass-text": "#0f172a",
    "--noel-error": "#dc2626",
    "--noel-success": "#059669",
  } as React.CSSProperties,
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function evaluatePasswordStrength(val: string): number {
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
  if (/\d/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  return score;
}

/* -------------------------------------------------------------------------
   Procedural studio PMREM environment for glossy baubles
   ------------------------------------------------------------------------- */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b101b);

  const warmStripMat = new THREE.MeshBasicMaterial({ color: 0xffd28a });
  const coolStripMat = new THREE.MeshBasicMaterial({ color: 0x8bb8e8 });
  const stripGeo1 = new THREE.PlaneGeometry(10, 4);
  const stripGeo2 = new THREE.PlaneGeometry(8, 3);
  const stripGeo3 = new THREE.PlaneGeometry(6, 6);

  const s1 = new THREE.Mesh(stripGeo1, warmStripMat);
  s1.position.set(6, 5, 6);
  s1.lookAt(0, 0, 0);
  envScene.add(s1);

  const s2 = new THREE.Mesh(stripGeo2, coolStripMat);
  s2.position.set(-7, 4, 4);
  s2.lookAt(0, 0, 0);
  envScene.add(s2);

  const s3 = new THREE.Mesh(stripGeo3, warmStripMat);
  s3.position.set(0, 8, -4);
  s3.lookAt(0, 0, 0);
  envScene.add(s3);

  const rt = pmrem.fromScene(envScene, 0.04);
  stripGeo1.dispose();
  stripGeo2.dispose();
  stripGeo3.dispose();
  warmStripMat.dispose();
  coolStripMat.dispose();
  pmrem.dispose();
  return rt.texture;
}

/* -------------------------------------------------------------------------
   Procedural bark texture for trunk & branches
   ------------------------------------------------------------------------- */
function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#26180f";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 320; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const w = 1 + Math.random() * 4;
      const h = 14 + Math.random() * 42;
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(15, 9, 5, 0.55)" : "rgba(66, 44, 30, 0.35)";
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------
   Dual-canvas Nordmann Fir needle sprig texture (zero black mipmap bleed)
   ------------------------------------------------------------------------- */
function createDualPineFrondTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");

  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext("2d");

  if (cCtx && aCtx) {
    cCtx.fillStyle = "#071a0e";
    cCtx.fillRect(0, 0, w, h);

    aCtx.fillStyle = "#000000";
    aCtx.fillRect(0, 0, w, h);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawShoot = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      needleLen: number,
      density: number,
      isSub: boolean
    ) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const angle = Math.atan2(dy, dx);
      const stemW = isSub ? 5.2 : 8.0;

      cCtx.strokeStyle = "#2d1e14";
      cCtx.lineWidth = stemW;
      cCtx.lineCap = "round";
      cCtx.beginPath();
      cCtx.moveTo(x0, y0);
      cCtx.lineTo(x1, y1);
      cCtx.stroke();

      aCtx.strokeStyle = "#ffffff";
      aCtx.lineWidth = stemW;
      aCtx.lineCap = "round";
      aCtx.beginPath();
      aCtx.moveTo(x0, y0);
      aCtx.lineTo(x1, y1);
      aCtx.stroke();

      const palette = ["#0b2615", "#113620", "#18472a", "#235a38"];

      for (let i = 0; i < density; i++) {
        const t = i / density;
        const bx = x0 + dx * t;
        const by = y0 + dy * t;
        const taper =
          Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85) * 0.65 + 0.35;
        const nLen = needleLen * taper * (0.78 + rand() * 0.42);

        for (let sIdx = 0; sIdx < 2; sIdx++) {
          const side = sIdx === 0 ? -1 : 1;
          const nAngle = angle + (0.42 + rand() * 0.52) * side;
          const nx = bx + Math.cos(nAngle) * nLen;
          const ny = by + Math.sin(nAngle) * nLen;
          const nWidth = 2.6 + rand() * 1.5;

          const baseCol = palette[Math.floor(rand() * 2)];
          const midCol = palette[1 + Math.floor(rand() * 2)];
          const tipCol = t > 0.82 && rand() > 0.86 ? "#8ea8b8" : palette[3];

          const grad = cCtx.createLinearGradient(bx, by, nx, ny);
          grad.addColorStop(0, baseCol);
          grad.addColorStop(0.68, midCol);
          grad.addColorStop(1, tipCol);

          cCtx.strokeStyle = grad;
          cCtx.lineWidth = nWidth + 1.1;
          cCtx.lineCap = "round";
          cCtx.beginPath();
          cCtx.moveTo(bx, by);
          cCtx.lineTo(nx, ny);
          cCtx.stroke();

          aCtx.strokeStyle = "#ffffff";
          aCtx.lineWidth = nWidth;
          aCtx.lineCap = "round";
          aCtx.beginPath();
          aCtx.moveTo(bx, by);
          aCtx.lineTo(nx, ny);
          aCtx.stroke();
        }
      }
    };

    drawShoot(w * 0.5, h * 0.96, w * 0.5, h * 0.06, 76, 145, false);
    drawShoot(w * 0.5, h * 0.76, w * 0.14, h * 0.42, 58, 78, true);
    drawShoot(w * 0.5, h * 0.72, w * 0.86, h * 0.38, 58, 78, true);
    drawShoot(w * 0.5, h * 0.48, w * 0.2, h * 0.2, 48, 62, true);
    drawShoot(w * 0.5, h * 0.44, w * 0.8, h * 0.17, 48, 62, true);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.anisotropy = maxAnisotropy;

  return { map, alphaMap };
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    g.addColorStop(0.0, "rgba(255, 252, 235, 1.0)");
    g.addColorStop(0.22, "rgba(255, 206, 115, 0.78)");
    g.addColorStop(0.55, "rgba(255, 156, 45, 0.22)");
    g.addColorStop(1.0, "rgba(255, 140, 20, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.45, "rgba(235, 244, 255, 0.75)");
    g.addColorStop(1.0, "rgba(220, 236, 255, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/* -------------------------------------------------------------------------
   Animated GLSL Winter Sky Dome (Northern Aurora Night / Alpine Morning)
   ------------------------------------------------------------------------- */
function createAnimatedSkyDome() {
  const uniforms = {
    uTime: { value: 0.0 },
    uDarkMix: { value: 1.0 },
  };

  const vertexShader = /* glsl */ `
    varying vec3 vWorldDir;
    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform float uTime;
    uniform float uDarkMix;
    varying vec3 vWorldDir;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 d = normalize(vWorldDir);
      float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);

      vec3 nightHorizon = vec3(0.06, 0.09, 0.16);
      vec3 nightZenith = vec3(0.015, 0.025, 0.055);
      vec3 nightCol = mix(nightHorizon, nightZenith, smoothstep(0.45, 0.92, h));

      float az = atan(d.z, d.x + 0.0001);
      float wave1 = sin(az * 3.0 + uTime * 0.22 + fbm(vec2(az * 2.0, uTime * 0.08)) * 3.0);
      float curtain = smoothstep(-0.2, 0.85, wave1) * smoothstep(0.48, 0.72, h) * smoothstep(0.94, 0.65, h);
      float shimmer = fbm(vec2(az * 4.5 - uTime * 0.12, h * 6.0));
      vec3 auroraCol = mix(vec3(0.08, 0.62, 0.48), vec3(0.28, 0.35, 0.78), shimmer);
      nightCol += auroraCol * curtain * shimmer * 0.42;

      vec3 moonDir = normalize(vec3(-0.45, 0.46, -0.76));
      float moonDot = max(dot(d, moonDir), 0.0001);
      nightCol += vec3(0.55, 0.70, 0.92) * pow(moonDot, 22.0) * 0.38;
      nightCol += vec3(0.92, 0.96, 1.0) * smoothstep(0.9985, 0.9994, moonDot) * 0.9;

      vec3 dayHorizon = vec3(0.90, 0.94, 0.98);
      vec3 dayZenith = vec3(0.62, 0.77, 0.92);
      vec3 dayCol = mix(dayHorizon, dayZenith, smoothstep(0.45, 0.92, h));
      vec2 cloudUV = d.xz / (max(d.y, 0.08) + 0.35);
      float clouds = fbm(cloudUV * 1.4 + vec2(uTime * 0.025, uTime * 0.01));
      float cloudMask = smoothstep(0.45, 0.78, clouds) * smoothstep(0.48, 0.64, h);
      dayCol = mix(dayCol, vec3(0.99, 0.995, 1.0), cloudMask * 0.58);

      vec3 finalCol = mix(dayCol, nightCol, uDarkMix);
      gl_FragColor = vec4(finalCol, 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(65, 32, 24), mat);
  return { mesh, uniforms };
}

/* -------------------------------------------------------------------------
   GLSL 4-Point Star-Glint Fairy Light Halo Shader
   ------------------------------------------------------------------------- */
function createFairyHaloMaterial() {
  const uniforms = {
    uTime: { value: 0.0 },
    uMode: { value: 0.0 },
    uRippleU: { value: -1.0 },
    uCelebration: { value: 0.0 },
    uDarkMix: { value: 1.0 },
    uPixelRatio: {
      value: Math.min(
        typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
        2
      ),
    },
  };

  const vertexShader = /* glsl */ `
    attribute float aSize;
    attribute float aPhase;
    attribute float aU;
    attribute vec3 aWarmColor;
    attribute vec3 aFestiveColor;

    uniform float uTime;
    uniform float uMode;
    uniform float uRippleU;
    uniform float uCelebration;
    uniform float uDarkMix;
    uniform float uPixelRatio;

    varying vec3 vColor;
    varying float vLum;
    varying float vDarkMix;

    void main() {
      float lum = 1.0;
      vec3 col = aWarmColor;

      if (uMode < 0.5) {
        lum = 0.78 + 0.56 * sin(uTime * 2.5 + aPhase) * sin(uTime * 1.15 + aPhase * 0.5);
      } else if (uMode < 1.5) {
        col = aFestiveColor;
        lum = 0.88 + 0.48 * sin(uTime * 2.8 + aPhase);
      } else if (uMode < 2.5) {
        float wave = fract(uTime * 0.42);
        float dist = min(abs(aU - wave), 1.0 - abs(aU - wave));
        lum = 0.55 + smoothstep(0.18, 0.0, dist) * 1.55;
      } else {
        lum = 1.42 + 0.22 * sin(uTime * 1.7 + aPhase);
      }

      if (uRippleU >= 0.0) {
        float rd = abs(aU - uRippleU);
        lum += smoothstep(0.16, 0.0, rd) * 1.35;
      }

      lum += uCelebration * (1.0 + 0.42 * sin(uTime * 8.0 + aPhase));

      vColor = col;
      vLum = clamp(lum, 0.35, 2.6);
      vDarkMix = uDarkMix;

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      float depth = max(-mvPosition.z, 0.1);
      gl_PointSize = aSize * uPixelRatio * (410.0 / depth) * (0.82 + vLum * 0.42);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = /* glsl */ `
    varying vec3 vColor;
    varying float vLum;
    varying float vDarkMix;

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float d = length(uv);
      if (d > 0.5) discard;

      float radial = max(0.0001, 1.0 - d * 2.0);
      float core = smoothstep(0.18, 0.0, d);
      float corona = pow(radial, 2.0);
      float outerGlow = pow(radial, 3.6) * 1.15;
      float starX = exp(-abs(uv.y) * 28.0) * smoothstep(0.49, 0.0, abs(uv.x));
      float starY = exp(-abs(uv.x) * 28.0) * smoothstep(0.49, 0.0, abs(uv.y));
      float star = (starX + starY) * 0.85;

      vec3 richCol = mix(vColor * vec3(1.12, 0.88, 0.58), vColor, vDarkMix);
      vec3 hotCoreCol = vec3(1.0, 0.99, 0.93);
      vec3 col = mix(richCol, hotCoreCol, clamp(core * 0.88, 0.0, 1.0));

      float intensity = (core * 1.85 + corona * 1.15 + outerGlow + star) * vLum;
      gl_FragColor = vec4(col * intensity, clamp(intensity * 0.95, 0.0, 1.0));
    }
  `;

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending,
  });
}

function disposeObjectTree(scene: THREE.Scene, envTexture: THREE.Texture) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
      if ("geometry" in obj && obj.geometry instanceof THREE.BufferGeometry) {
        geometries.add(obj.geometry);
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        materials.add(m);
        for (const value of Object.values(m)) {
          if (value instanceof THREE.Texture) textures.add(value);
        }
      });
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  envTexture.dispose();
}

export function NoelSnowAuth({
  brandName = "NOËL",
  defaultTheme = "dark",
  defaultLightMode = "warm",
  showThemeToggle = true,
  showSceneControls = true,
  showSocialLogin = true,
  enablePanelSnow = true,
  onSignIn,
  onSignUp,
  onSocialAuth,
  className,
}: NoelSnowAuthProps) {
  const [theme, setTheme] = React.useState<NoelTheme>(defaultTheme);
  const [lightMode, setLightMode] = React.useState<NoelLightMode>(defaultLightMode);
  const [view, setView] = React.useState<AuthView>("signin");
  const [banner, setBanner] = React.useState<{ msg: string; isError: boolean } | null>(null);

  // Sign-in form state
  const [signInEmail, setSignInEmail] = React.useState("");
  const [signInPassword, setSignInPassword] = React.useState("");
  const [signInErrors, setSignInErrors] = React.useState<{ email?: string; password?: string }>({});
  const [showSignInPw, setShowSignInPw] = React.useState(false);

  // Sign-up form state
  const [signUpName, setSignUpName] = React.useState("");
  const [signUpEmail, setSignUpEmail] = React.useState("");
  const [signUpPassword, setSignUpPassword] = React.useState("");
  const [signUpErrors, setSignUpErrors] = React.useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [showSignUpPw, setShowSignUpPw] = React.useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = React.useState("");
  const [forgotError, setForgotError] = React.useState("");

  // Authenticated welcome state
  const [welcomeUser, setWelcomeUser] = React.useState<{ name: string; email: string }>({
    name: "Guest",
    email: "",
  });

  const rootRef = React.useRef<HTMLDivElement>(null);
  const mountRef = React.useRef<HTMLDivElement>(null);
  const authPanelRef = React.useRef<HTMLElement>(null);
  const snowCanvasRef = React.useRef<HTMLCanvasElement>(null);

  const sceneApiRef = React.useRef<SceneAPI | null>(null);
  const snowApiRef = React.useRef<SnowAPI | null>(null);
  const themeRef = React.useRef<NoelTheme>(theme);
  const lastRippleRef = React.useRef<number>(0);

  React.useEffect(() => {
    themeRef.current = theme;
    sceneApiRef.current?.applySceneTheme(theme);
  }, [theme]);

  React.useEffect(() => {
    setTheme(defaultTheme);
  }, [defaultTheme]);

  React.useEffect(() => {
    setLightMode(defaultLightMode);
    sceneApiRef.current?.setLightMode(defaultLightMode);
  }, [defaultLightMode]);

  // -----------------------------------------------------------------------
  // Three.js 3D Christmas Tree & Physics Scene (with visibility throttling)
  // -----------------------------------------------------------------------
  React.useEffect(() => {
    const mount = mountRef.current;
    const root = rootRef.current;
    if (!mount || !root) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth || 600, mount.clientHeight || 500);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);

    const maxAnisotropy = Math.min(
      8,
      renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4
    );

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b111d, 0.024);
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(
      38,
      (mount.clientWidth || 600) / Math.max(mount.clientHeight || 500, 1),
      0.1,
      140
    );

    const updateCameraFraming = () => {
      const w = mount.clientWidth || 600;
      const h = Math.max(mount.clientHeight || 500, 1);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (aspect < 0.85) {
        camera.position.set(0, 3.05, 10.6);
        camera.lookAt(0, 2.75, 0);
      } else if (aspect < 1.15) {
        camera.position.set(0, 3.0, 9.2);
        camera.lookAt(0, 2.72, 0);
      } else {
        camera.position.set(0, 2.95, 8.45);
        camera.lookAt(0, 2.68, 0);
      }
    };
    updateCameraFraming();

    // Restrained GPU-safe lighting so dark Nordmann Fir lets wrapped lights shine
    const ambient = new THREE.AmbientLight(0x1b2a44, 0.12);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x2c4268, 0x0a0f18, 0.2);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0x8bb6eb, 0.42);
    keyLight.position.set(5.5, 10.5, 7.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 7.5;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const interiorLights: THREE.PointLight[] = [];
    [
      { x: 1.05, y: 1.35, z: 1.15 },
      { x: -1.02, y: 1.85, z: 1.05 },
      { x: 0.72, y: 2.95, z: 0.88 },
      { x: -0.45, y: 4.05, z: 0.68 },
    ].forEach((pos) => {
      const pt = new THREE.PointLight(0xff9824, 1.05, 3.8, 2.0);
      pt.position.set(pos.x, pos.y, pos.z);
      scene.add(pt);
      interiorLights.push(pt);
    });

    // Animated winter sky dome & 3D starfield
    const sky = createAnimatedSkyDome();
    scene.add(sky.mesh);

    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 48 + Math.random() * 8;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starfieldMat = new THREE.PointsMaterial({
      color: 0xeaf2ff,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeo, starfieldMat));

    // Layered multi-peak alpine mountain ridges
    const createAlpineRidge = (
      radius: number,
      baseHeight: number,
      peakAmp: number,
      segs: number,
      seedOffset: number,
      mat: THREE.MeshStandardMaterial
    ) => {
      const geo = new THREE.BufferGeometry();
      const positions: number[] = [];
      const indices: number[] = [];

      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const ang = -Math.PI * 0.96 + u * Math.PI * 0.92;
        const x = Math.cos(ang) * radius;
        const z = Math.sin(ang) * radius - 4.0;
        const n1 = Math.sin(u * 15.0 + seedOffset) * 0.5 + 0.5;
        const n2 = Math.sin(u * 31.0 + seedOffset * 1.9) * 0.5 + 0.5;
        const n3 = Math.abs(Math.cos(u * 9.0 - seedOffset * 0.7));
        const edgeFade = Math.sin(u * Math.PI);
        const yTop =
          baseHeight +
          (n1 * 0.5 + n2 * 0.25 + n3 * 0.55) * peakAmp * Math.pow(edgeFade, 0.35);

        positions.push(x, -1.5, z);
        positions.push(x, yTop, z);
      }

      for (let i = 0; i < segs; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }

      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    };

    const farMountainMat = new THREE.MeshStandardMaterial({
      color: 0x162032,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const midMountainMat = new THREE.MeshStandardMaterial({
      color: 0x101826,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    scene.add(createAlpineRidge(36, 3.5, 11.5, 96, 1.4, farMountainMat));
    scene.add(createAlpineRidge(26, 1.5, 7.2, 84, 4.7, midMountainMat));

    // Undulating snow terrain
    const terrainGeo = new THREE.PlaneGeometry(80, 80, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const dist = Math.hypot(x, z);
      const flatCenter = THREE.MathUtils.smoothstep(dist, 2.4, 9.0);
      const undulation =
        (Math.sin(x * 0.22) * Math.cos(z * 0.22) * 0.55 +
          Math.sin(x * 0.5 + z * 0.35) * 0.2) *
        flatCenter;
      tPos.setY(i, undulation);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x161f2e,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    const warmHaloTex = createSoftGlowTexture();
    const groundPoolMat = new THREE.MeshBasicMaterial({
      map: warmHaloTex,
      color: 0xffa842,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const groundPool = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), groundPoolMat);
    groundPool.rotation.x = -Math.PI / 2;
    groundPool.position.y = 0.015;
    scene.add(groundPool);

    // Tree stand & trunk
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const standMat = new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.42,
      metalness: 0.65,
    });
    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.56, 0.26, 28),
      standMat
    );
    standBase.position.y = 0.13;
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    treeGroup.add(standBase);

    const barkMat = new THREE.MeshStandardMaterial({
      map: createBarkTexture(),
      roughness: 0.94,
      metalness: 0.0,
    });
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.155, 5.05, 14),
      barkMat
    );
    trunk.position.y = 2.68;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    treeGroup.add(trunk);

    // 15 organic whorls + instanced evergreen pine sprigs
    const frondTextures = createDualPineFrondTextures(maxAnisotropy);
    const needleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: frondTextures.map,
      alphaMap: frondTextures.alphaMap,
      alphaTest: 0.42,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0.0,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      envMapIntensity: 0.12,
    });

    const frondGeo = new THREE.PlaneGeometry(0.56, 0.72, 2, 2);
    const fgPos = frondGeo.attributes.position;
    for (let i = 0; i < fgPos.count; i++) {
      const x = fgPos.getX(i);
      const y = fgPos.getY(i);
      fgPos.setZ(i, -Math.abs(x) * 0.18 + y * y * 0.06);
    }
    frondGeo.computeVertexNormals();

    const whorls: WhorlObj[] = [];
    const ornamentAnchors: OrnamentAnchor[] = [];
    const whorlCount = 15;
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    for (let w = 0; w < whorlCount; w++) {
      const t = w / (whorlCount - 1);
      const y = 0.72 + t * 4.25;
      const maxLen = Math.pow(1 - t * 0.89, 1.06) * 1.98 + 0.18;
      const branchCount = Math.max(5, Math.round(12 - t * 6.5));

      const whorlGroup = new THREE.Group();
      whorlGroup.position.y = y;
      treeGroup.add(whorlGroup);

      const matrices: THREE.Matrix4[] = [];
      const colors: THREE.Color[] = [];

      for (let b = 0; b < branchCount; b++) {
        const baseAngle =
          (b / branchCount) * Math.PI * 2 + w * 0.87 + (Math.random() - 0.5) * 0.25;
        const len = maxLen * (0.88 + Math.random() * 0.22);
        const droop = -0.24 * (1 - t) + 0.16 * t;

        const bMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.028 * (1 - t * 0.5), len, 5),
          barkMat
        );
        bMesh.position.set(
          Math.cos(baseAngle) * len * 0.48,
          Math.sin(droop) * len * 0.42,
          Math.sin(baseAngle) * len * 0.48
        );
        bMesh.rotation.order = "YXZ";
        bMesh.rotation.y = -baseAngle + Math.PI / 2;
        bMesh.rotation.x = Math.PI / 2 - droop;
        whorlGroup.add(bMesh);

        if (w >= 1 && w <= 12) {
          const tipR = len * 0.86;
          ornamentAnchors.push({
            whorlIndex: w,
            localPos: new THREE.Vector3(
              Math.cos(baseAngle) * tipR,
              Math.sin(droop) * tipR - 0.04,
              Math.sin(baseAngle) * tipR
            ),
          });
        }

        const sprigSteps = Math.max(4, Math.round(len * 5.2));
        for (let s = 0; s < sprigSteps; s++) {
          const u = (s + 0.35) / sprigSteps;
          const rDist = len * u;
          const bx = Math.cos(baseAngle) * rDist;
          const by = Math.sin(droop) * rDist;
          const bz = Math.sin(baseAngle) * rDist;

          const clusterCount = u > 0.65 ? 3 : 2;
          for (let c = 0; c < clusterCount; c++) {
            const spread = (c - (clusterCount - 1) * 0.5) * 0.55;
            const sprigAng = baseAngle + spread + (Math.random() - 0.5) * 0.35;
            const scale =
              (0.72 + (1 - t) * 0.44) *
              (0.75 + u * 0.35) *
              (0.86 + Math.random() * 0.25);

            dummy.position.set(
              bx + (Math.random() - 0.5) * 0.14,
              by + (Math.random() - 0.5) * 0.1,
              bz + (Math.random() - 0.5) * 0.14
            );
            dummy.rotation.order = "YXZ";
            dummy.rotation.y = -sprigAng + Math.PI / 2;
            dummy.rotation.x = 0.65 + (Math.random() - 0.5) * 0.45 - droop;
            dummy.rotation.z = (Math.random() - 0.5) * 0.55;
            dummy.scale.setScalar(scale);
            dummy.updateMatrix();
            matrices.push(dummy.matrix.clone());

            const radialAO = 0.34 + u * 0.52;
            const vertAO = 0.86 + t * 0.14;
            const shadeVar = 0.92 + Math.random() * 0.12;
            const lum = Math.min(0.92, radialAO * vertAO * shadeVar);
            tmpColor.setRGB(lum * 0.92, lum, lum * 0.94);
            colors.push(tmpColor.clone());
          }
        }
      }

      const instMesh = new THREE.InstancedMesh(frondGeo, needleMat, matrices.length);
      for (let i = 0; i < matrices.length; i++) {
        instMesh.setMatrixAt(i, matrices[i]);
        instMesh.setColorAt(i, colors[i]);
      }
      instMesh.instanceMatrix.needsUpdate = true;
      if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
      instMesh.castShadow = false;
      instMesh.receiveShadow = true;
      whorlGroup.add(instMesh);

      whorls.push({
        group: whorlGroup,
        y,
        flex: 0.2 + Math.pow(t, 1.35) * 1.3,
        swayX: 0,
        swayZ: 0,
        velX: 0,
        velZ: 0,
        prevVelX: 0,
        prevVelZ: 0,
      });
    }

    // Illuminated brushed-gold 3D star topper
    const topperGroup = new THREE.Group();
    topperGroup.position.set(0, 5.26, 0);
    treeGroup.add(topperGroup);

    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffd778,
      emissive: 0xffa62b,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.88,
    });

    const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), starMat);
    starCore.scale.set(1, 1.65, 0.55);
    topperGroup.add(starCore);

    const spikeGeo = new THREE.ConeGeometry(0.055, 0.34, 4);
    const spikeDirs: [number, number, number, number, number, number][] = [
      [0, 0.22, 0, 0, 0, 0],
      [0, -0.22, 0, Math.PI, 0, 0],
      [0.19, 0, 0, 0, 0, -Math.PI / 2],
      [-0.19, 0, 0, 0, 0, Math.PI / 2],
      [0.13, 0.14, 0, 0, 0, -Math.PI / 4],
      [-0.13, 0.14, 0, 0, 0, Math.PI / 4],
      [0.13, -0.14, 0, 0, 0, -3 * Math.PI / 4],
      [-0.13, -0.14, 0, 0, 0, 3 * Math.PI / 4],
    ];
    spikeDirs.forEach((d) => {
      const sp = new THREE.Mesh(spikeGeo, starMat);
      sp.position.set(d[0], d[1], d[2]);
      sp.rotation.set(d[3], d[4], d[5]);
      topperGroup.add(sp);
    });

    const topperHaloMat = new THREE.SpriteMaterial({
      map: warmHaloTex,
      color: 0xffc864,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const topperHalo = new THREE.Sprite(topperHaloMat);
    topperHalo.scale.set(1.65, 1.65, 1);
    topperGroup.add(topperHalo);

    // Delicate dark-gold micro-beaded garland
    const garlandGroup = new THREE.Group();
    treeGroup.add(garlandGroup);

    const garlandPts: THREE.Vector3[] = [];
    const gTurns = 5.2;
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const y = 0.92 + u * 3.96;
      const r = Math.pow(1 - u * 0.87, 1.05) * 1.84 + 0.14;
      const ang = u * Math.PI * 2 * gTurns + 0.5;
      const drape = Math.abs(Math.sin(ang * 3.0)) * -0.12;
      garlandPts.push(new THREE.Vector3(Math.cos(ang) * r, y + drape, Math.sin(ang) * r));
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
    const beadCount = 210;
    const beadInstanced = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.014, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x9b7733, roughness: 0.28, metalness: 0.92 }),
      beadCount
    );
    for (let i = 0; i < beadCount; i++) {
      const pt = garlandCurve.getPoint(i / (beadCount - 1));
      dummy.position.copy(pt);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      beadInstanced.setMatrixAt(i, dummy.matrix);
    }
    beadInstanced.instanceMatrix.needsUpdate = true;
    garlandGroup.add(beadInstanced);

    // 3 wrapped spiral fairy-light chains + 306 glowing bulbs & GLSL halos
    const chainLightsGroup = new THREE.Group();
    treeGroup.add(chainLightsGroup);

    const wireMat = new THREE.MeshStandardMaterial({
      color: 0x0a120d,
      roughness: 0.92,
      metalness: 0.05,
    });

    const bulbPositions: number[] = [];
    const bulbSizes: number[] = [];
    const bulbPhases: number[] = [];
    const bulbUs: number[] = [];
    const bulbWarmCols: number[] = [];
    const bulbFestiveCols: number[] = [];

    const festivePalette = [
      new THREE.Color(0xffb830),
      new THREE.Color(0xff3b4e),
      new THREE.Color(0x28e68c),
      new THREE.Color(0x3ba6ff),
      new THREE.Color(0xc46eff),
    ];
    const warmBase = new THREE.Color(0xffb438);
    const warmDeep = new THREE.Color(0xff7f18);

    const chainConfigs = [
      { turns: 6.2, angleOffset: 0.0, bulbs: 108, rScale: 1.04 },
      { turns: 5.8, angleOffset: Math.PI * 0.67, bulbs: 102, rScale: 1.02 },
      { turns: 5.4, angleOffset: Math.PI * 1.33, bulbs: 96, rScale: 1.0 },
    ];

    const bulbMatrices: THREE.Matrix4[] = [];
    const bulbWarmCoreColors: THREE.Color[] = [];
    const bulbFestiveCoreColors: THREE.Color[] = [];

    chainConfigs.forEach((cfg, cIdx) => {
      const pts: THREE.Vector3[] = [];
      const segs = 120;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const y = 0.82 + u * 4.24;
        const r = (Math.pow(1 - u * 0.87, 1.04) * 2.02 + 0.17) * cfg.rScale;
        const ang = cfg.angleOffset + u * Math.PI * 2 * cfg.turns;
        const droop = Math.abs(Math.sin(ang * 3.5 + cIdx)) * -0.12;
        pts.push(new THREE.Vector3(Math.cos(ang) * r, y + droop, Math.sin(ang) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);

      const wireMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 110, 0.006, 5, false),
        wireMat
      );
      chainLightsGroup.add(wireMesh);

      for (let b = 0; b < cfg.bulbs; b++) {
        const u = b / (cfg.bulbs - 1);
        const pt = curve.getPoint(u);
        dummy.position.copy(pt);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bulbMatrices.push(dummy.matrix.clone());

        bulbPositions.push(pt.x, pt.y, pt.z);
        bulbSizes.push(0.28 + Math.random() * 0.12);
        bulbPhases.push(Math.random() * Math.PI * 2);
        bulbUs.push(u);

        const wc = warmBase.clone().lerp(warmDeep, Math.random() * 0.42);
        bulbWarmCols.push(wc.r, wc.g, wc.b);
        bulbWarmCoreColors.push(new THREE.Color(0xfffdf0));

        const fc = festivePalette[(b + cIdx * 2) % festivePalette.length];
        bulbFestiveCols.push(fc.r, fc.g, fc.b);
        bulbFestiveCoreColors.push(fc.clone().lerp(new THREE.Color(0xffffff), 0.52));
      }
    });

    const bulbMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.03, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
      bulbMatrices.length
    );
    for (let i = 0; i < bulbMatrices.length; i++) {
      bulbMesh.setMatrixAt(i, bulbMatrices[i]);
      bulbMesh.setColorAt(i, bulbWarmCoreColors[i]);
    }
    bulbMesh.instanceMatrix.needsUpdate = true;
    if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true;
    chainLightsGroup.add(bulbMesh);

    const updateBulbCoreColors = (isFestive: boolean) => {
      const src = isFestive ? bulbFestiveCoreColors : bulbWarmCoreColors;
      for (let i = 0; i < src.length; i++) {
        bulbMesh.setColorAt(i, src[i]);
      }
      if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true;
    };

    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute("position", new THREE.Float32BufferAttribute(bulbPositions, 3));
    haloGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(bulbSizes, 1));
    haloGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute(bulbPhases, 1));
    haloGeo.setAttribute("aU", new THREE.Float32BufferAttribute(bulbUs, 1));
    haloGeo.setAttribute("aWarmColor", new THREE.Float32BufferAttribute(bulbWarmCols, 3));
    haloGeo.setAttribute(
      "aFestiveColor",
      new THREE.Float32BufferAttribute(bulbFestiveCols, 3)
    );

    const fairyHaloMat = createFairyHaloMaterial();
    chainLightsGroup.add(new THREE.Points(haloGeo, fairyHaloMat));

    // 54 glossy clearcoat baubles with 3D spherical pendulum swing physics
    const ornamentMaterials = [
      new THREE.MeshPhysicalMaterial({
        color: 0x8c1020,
        roughness: 0.14,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xc89634,
        roughness: 0.16,
        metalness: 0.92,
        clearcoat: 0.85,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x193760,
        roughness: 0.15,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xd8d5cc,
        roughness: 0.22,
        metalness: 0.1,
        clearcoat: 0.75,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x18181c,
        roughness: 0.12,
        metalness: 0.55,
        clearcoat: 1.0,
      }),
    ];
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xd4ae5c,
      roughness: 0.25,
      metalness: 0.92,
    });
    const baubleGeo = new THREE.SphereGeometry(1, 20, 16);
    const capGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.24, 10);

    const baubles: BaubleObj[] = [];
    const interactiveMeshes: THREE.Mesh[] = [];

    const spawnBaubleAtAnchor = (anchor: OrnamentAnchor, matIdx: number) => {
      const whorlObj = whorls[anchor.whorlIndex];
      if (!whorlObj) return;

      const pivot = new THREE.Group();
      pivot.position.copy(anchor.localPos);
      whorlObj.group.add(pivot);

      const radius = 0.088 + Math.random() * 0.032;
      const stringLen = 0.06 + Math.random() * 0.04;

      const sphere = new THREE.Mesh(
        baubleGeo,
        ornamentMaterials[matIdx % ornamentMaterials.length]
      );
      sphere.scale.setScalar(radius);
      sphere.position.y = -(stringLen + radius);
      sphere.castShadow = true;
      pivot.add(sphere);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.scale.setScalar(radius);
      cap.position.y = -stringLen;
      pivot.add(cap);

      const baubleObj: BaubleObj = {
        pivot,
        mesh: sphere,
        whorlIndex: anchor.whorlIndex,
        angX: (Math.random() - 0.5) * 0.08,
        angZ: (Math.random() - 0.5) * 0.08,
        velX: 0,
        velZ: 0,
        length: stringLen + radius,
      };
      sphere.userData = { type: "bauble", ref: baubleObj };
      interactiveMeshes.push(sphere);
      baubles.push(baubleObj);
    };

    const shuffledAnchors = ornamentAnchors.slice().sort(() => Math.random() - 0.5);
    const initialBaubleCount = Math.min(54, shuffledAnchors.length);
    for (let i = 0; i < initialBaubleCount; i++) {
      spawnBaubleAtAnchor(shuffledAnchors[i], i);
    }
    let nextAnchorCursor = initialBaubleCount;

    // 10 wrapped 3D gifts with ribbons & bows
    const gifts: GiftObj[] = [];
    const giftDefs = [
      { x: -1.15, z: 1.05, w: 0.62, h: 0.44, d: 0.56, box: 0x8f1d28, rib: 0xd9b36c, rot: 0.35 },
      { x: 0.95, z: 1.18, w: 0.54, h: 0.5, d: 0.54, box: 0x1d3f35, rib: 0xe2c27a, rot: -0.42 },
      { x: 0.15, z: 1.48, w: 0.46, h: 0.34, d: 0.44, box: 0xe6dfd2, rib: 0x8c1a24, rot: 0.18 },
      { x: -0.45, z: 1.38, w: 0.38, h: 0.28, d: 0.38, box: 0x1e2c44, rib: 0xd8b467, rot: -0.25 },
      { x: 1.45, z: 0.45, w: 0.56, h: 0.38, d: 0.48, box: 0x721c27, rib: 0xf1e7d2, rot: 0.62 },
      { x: -1.52, z: 0.32, w: 0.5, h: 0.46, d: 0.5, box: 0xd9d2c5, rib: 0x224234, rot: -0.58 },
      { x: -1.18, z: -0.82, w: 0.58, h: 0.42, d: 0.52, box: 0x22382f, rib: 0xdcb464, rot: 0.44 },
      { x: 1.15, z: -0.78, w: 0.52, h: 0.48, d: 0.46, box: 0x262c38, rib: 0xcfa452, rot: -0.35 },
      { x: 0.62, z: 1.62, w: 0.34, h: 0.24, d: 0.34, box: 0x9c2432, rib: 0xf3e4c2, rot: 0.72 },
      { x: -0.82, z: 1.56, w: 0.32, h: 0.36, d: 0.32, box: 0xcab082, rib: 0x1a2634, rot: -0.15 },
    ];
    const bowGeo = new THREE.TorusGeometry(0.065, 0.018, 8, 16);

    giftDefs.forEach((gd) => {
      const gGroup = new THREE.Group();
      gGroup.position.set(gd.x, gd.h * 0.5, gd.z);
      gGroup.rotation.y = gd.rot;

      const boxMat = new THREE.MeshStandardMaterial({
        color: gd.box,
        roughness: 0.62,
        metalness: 0.05,
      });
      const ribMat = new THREE.MeshStandardMaterial({
        color: gd.rib,
        roughness: 0.32,
        metalness: 0.55,
      });

      const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(gd.w, gd.h, gd.d), boxMat);
      boxMesh.castShadow = true;
      boxMesh.receiveShadow = true;
      gGroup.add(boxMesh);

      const rib1 = new THREE.Mesh(
        new THREE.BoxGeometry(gd.w + 0.014, gd.h + 0.014, gd.d * 0.16),
        ribMat
      );
      const rib2 = new THREE.Mesh(
        new THREE.BoxGeometry(gd.w * 0.16, gd.h + 0.014, gd.d + 0.014),
        ribMat
      );
      gGroup.add(rib1, rib2);

      const bow1 = new THREE.Mesh(bowGeo, ribMat);
      bow1.position.set(-0.045, gd.h * 0.5 + 0.035, 0);
      bow1.rotation.set(0.35, 0.35, 0.4);
      const bow2 = new THREE.Mesh(bowGeo, ribMat);
      bow2.position.set(0.045, gd.h * 0.5 + 0.035, 0);
      bow2.rotation.set(0.35, -0.35, -0.4);
      gGroup.add(bow1, bow2);

      scene.add(gGroup);

      const giftObj: GiftObj = {
        group: gGroup,
        baseY: gd.h * 0.5,
        baseRot: gd.rot,
        hopY: 0,
        velY: 0,
        spinVel: 0,
      };
      boxMesh.userData = { type: "gift", ref: giftObj };
      interactiveMeshes.push(boxMesh);
      gifts.push(giftObj);
    });

    // Sparkle burst pool
    const sparklePool: SparkleObj[] = [];
    const sparkleMatTemplate = new THREE.SpriteMaterial({
      map: warmHaloTex,
      color: 0xffe296,
      transparent: true,
      opacity: 1,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const spawnSparkleBurst = (worldPos: THREE.Vector3, count: number) => {
      for (let i = 0; i < count; i++) {
        const sp = new THREE.Sprite(sparkleMatTemplate.clone());
        sp.position.copy(worldPos);
        const scale = 0.14 + Math.random() * 0.16;
        sp.scale.set(scale, scale, 1);
        scene.add(sp);
        sparklePool.push({
          sprite: sp,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 0.7 + Math.random() * 1.9,
          vz: (Math.random() - 0.5) * 2.2,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0,
        });
      }
    };

    // 3D Falling snow particles
    const snowCount = 340;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    const snowPhases = new Float32Array(snowCount);

    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 18;
      snowPositions[i * 3 + 1] = Math.random() * 11;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      snowSpeeds[i] = 0.55 + Math.random() * 0.85;
      snowPhases[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      map: createSnowflakeTexture(),
      color: 0xffffff,
      size: 0.13,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    scene.add(new THREE.Points(snowGeo, snowMat));

    // Raycaster tap interaction (no camera orbit)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const hit = hits[0];
        const data = hit.object.userData as
          | { type: "bauble"; ref: BaubleObj }
          | { type: "gift"; ref: GiftObj }
          | undefined;
        if (data?.type === "bauble") {
          const b = data.ref;
          b.velX += (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3.0);
          b.velZ += (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3.0);
          const wObj = whorls[b.whorlIndex];
          if (wObj) wObj.velZ += (Math.random() - 0.5) * 0.4;
          spawnSparkleBurst(hit.point, 10);
        } else if (data?.type === "gift") {
          const g = data.ref;
          g.velY = 3.2;
          g.spinVel = (Math.random() > 0.5 ? 1 : -1) * 5.2;
          spawnSparkleBurst(hit.point, 14);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    // Physics, lights & theme interpolation state
    let lightModeIdx = Math.max(
      0,
      LIGHT_MODES.findIndex((m) => m.id === defaultLightMode)
    );
    updateBulbCoreColors(lightModeIdx === 1);

    let windGust = 0;
    let ledRippleU = -1.0;
    let celebrationGlow = 0;
    let targetDarkMix = themeRef.current === "dark" ? 1.0 : 0.0;
    let currentDarkMix = targetDarkMix;

    const lightFogCol = new THREE.Color(0xe6eef6);
    const darkFogCol = new THREE.Color(0x0b111d);
    const lightTerrainCol = new THREE.Color(0xedf3f9);
    const darkTerrainCol = new THREE.Color(0x161f2e);
    const lightFarMtnCol = new THREE.Color(0xc5d6e6);
    const darkFarMtnCol = new THREE.Color(0x162032);
    const lightMidMtnCol = new THREE.Color(0xb2c6da);
    const darkMidMtnCol = new THREE.Color(0x101826);

    const lightAmbCol = new THREE.Color(0xd8e6f5);
    const darkAmbCol = new THREE.Color(0x1b2a44);
    const lightHemiSky = new THREE.Color(0xdcebff);
    const darkHemiSky = new THREE.Color(0x2c4268);
    const lightHemiGnd = new THREE.Color(0x8a9bb0);
    const darkHemiGnd = new THREE.Color(0x0a0f18);
    const lightKeyCol = new THREE.Color(0xf7fbff);
    const darkKeyCol = new THREE.Color(0x8bb6eb);

    const shakeTree = () => {
      whorls.forEach((wObj) => {
        wObj.velX += (Math.random() - 0.5) * 1.45 * wObj.flex;
        wObj.velZ += (Math.random() - 0.5) * 1.45 * wObj.flex;
      });
      baubles.forEach((b) => {
        b.velX += (Math.random() - 0.5) * 7.5;
        b.velZ += (Math.random() - 0.5) * 7.5;
      });
      spawnSparkleBurst(new THREE.Vector3(0, 3.0, 0.8), 16);
    };

    const gustWind = () => {
      windGust = 1.6;
      baubles.forEach((b) => {
        b.velZ += 4.5 + Math.random() * 2.5;
      });
    };

    const addBauble = () => {
      if (shuffledAnchors.length === 0) return;
      const anchor = shuffledAnchors[nextAnchorCursor % shuffledAnchors.length];
      nextAnchorCursor++;
      spawnBaubleAtAnchor(anchor, nextAnchorCursor);
      const worldPt = anchor.localPos.clone();
      worldPt.y += whorls[anchor.whorlIndex].y;
      spawnSparkleBurst(worldPt, 12);
    };

    const setLightModeIdx = (idx: number) => {
      lightModeIdx = idx;
      updateBulbCoreColors(lightModeIdx === 1);
    };

    const cycleLights = () => {
      const next = (lightModeIdx + 1) % LIGHT_MODES.length;
      setLightModeIdx(next);
      setLightMode(LIGHT_MODES[next].id);
    };

    sceneApiRef.current = {
      shakeTree,
      gustWind,
      addBauble,
      cycleLights,
      setLightMode: (mode) => {
        const idx = LIGHT_MODES.findIndex((m) => m.id === mode);
        if (idx >= 0) setLightModeIdx(idx);
      },
      triggerRipple: () => {
        ledRippleU = 0.0;
      },
      triggerCelebration: () => {
        celebrationGlow = 1.4;
        shakeTree();
        spawnSparkleBurst(new THREE.Vector3(0, 5.2, 0.2), 24);
      },
      applySceneTheme: (nextTheme) => {
        targetDarkMix = nextTheme === "dark" ? 1.0 : 0.0;
      },
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateCameraFraming)
        : null;
    resizeObserver?.observe(mount);
    window.addEventListener("resize", updateCameraFraming);

    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (!isVisible) return;
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      currentDarkMix += (targetDarkMix - currentDarkMix) * Math.min(1, dt * 4.5);
      sky.uniforms.uTime.value = elapsed;
      sky.uniforms.uDarkMix.value = currentDarkMix;

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(lightFogCol).lerp(darkFogCol, currentDarkMix);
      }
      terrainMat.color.copy(lightTerrainCol).lerp(darkTerrainCol, currentDarkMix);
      farMountainMat.color.copy(lightFarMtnCol).lerp(darkFarMtnCol, currentDarkMix);
      midMountainMat.color.copy(lightMidMtnCol).lerp(darkMidMtnCol, currentDarkMix);

      ambient.color.copy(lightAmbCol).lerp(darkAmbCol, currentDarkMix);
      ambient.intensity = THREE.MathUtils.lerp(0.28, 0.12, currentDarkMix);
      hemi.color.copy(lightHemiSky).lerp(darkHemiSky, currentDarkMix);
      hemi.groundColor.copy(lightHemiGnd).lerp(darkHemiGnd, currentDarkMix);
      hemi.intensity = THREE.MathUtils.lerp(0.38, 0.2, currentDarkMix);
      keyLight.color.copy(lightKeyCol).lerp(darkKeyCol, currentDarkMix);
      keyLight.intensity = THREE.MathUtils.lerp(0.68, 0.42, currentDarkMix);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(0.96, 0.94, currentDarkMix);
      starfieldMat.opacity = currentDarkMix * 0.85;

      windGust *= Math.pow(0.16, dt);
      const breezeX = Math.sin(elapsed * 0.9) * 0.012 + Math.sin(elapsed * 2.1) * 0.005;
      const breezeZ = Math.cos(elapsed * 0.75) * 0.012 + windGust * 0.085;

      for (let i = 0; i < whorls.length; i++) {
        const wObj = whorls[i];
        wObj.prevVelX = wObj.velX;
        wObj.prevVelZ = wObj.velZ;

        const targetX = breezeX * wObj.flex;
        const targetZ = breezeZ * wObj.flex;

        wObj.velX += ((targetX - wObj.swayX) * 22.0 - wObj.velX * 3.4) * dt;
        wObj.velZ += ((targetZ - wObj.swayZ) * 22.0 - wObj.velZ * 3.4) * dt;

        wObj.swayX = THREE.MathUtils.clamp(wObj.swayX + wObj.velX * dt, -0.35, 0.35);
        wObj.swayZ = THREE.MathUtils.clamp(wObj.swayZ + wObj.velZ * dt, -0.35, 0.35);

        wObj.group.rotation.x = wObj.swayX;
        wObj.group.rotation.z = wObj.swayZ;
      }

      const topWhorl = whorls[whorls.length - 1];
      if (topWhorl) {
        topperGroup.rotation.x = topWhorl.swayX * 0.85;
        topperGroup.rotation.z = topWhorl.swayZ * 0.85;
        chainLightsGroup.rotation.x = topWhorl.swayX * 0.35;
        chainLightsGroup.rotation.z = topWhorl.swayZ * 0.35;
        garlandGroup.rotation.x = topWhorl.swayX * 0.32;
        garlandGroup.rotation.z = topWhorl.swayZ * 0.32;
      }

      const gravity = 9.8;
      for (let i = 0; i < baubles.length; i++) {
        const b = baubles[i];
        const parent = whorls[b.whorlIndex];
        const accX = parent ? (parent.velX - parent.prevVelX) / Math.max(dt, 0.008) : 0;
        const accZ = parent ? (parent.velZ - parent.prevVelZ) / Math.max(dt, 0.008) : 0;

        const invL = gravity / Math.max(b.length * 2.5, 0.25);
        b.velX += (-invL * Math.sin(b.angX) - b.velX * 1.85 - accX * 0.45) * dt;
        b.velZ += (-invL * Math.sin(b.angZ) - b.velZ * 1.85 - accZ * 0.45) * dt;

        b.angX = THREE.MathUtils.clamp(b.angX + b.velX * dt, -1.05, 1.05);
        b.angZ = THREE.MathUtils.clamp(b.angZ + b.velZ * dt, -1.05, 1.05);

        b.pivot.rotation.x = b.angX;
        b.pivot.rotation.z = b.angZ;
      }

      for (let i = 0; i < gifts.length; i++) {
        const g = gifts[i];
        if (g.hopY > 0 || g.velY !== 0) {
          g.velY -= 12.5 * dt;
          g.hopY += g.velY * dt;
          if (g.hopY <= 0) {
            g.hopY = 0;
            g.velY = Math.abs(g.velY) > 0.9 ? -g.velY * 0.32 : 0;
          }
          g.group.position.y = g.baseY + g.hopY;
        }
        if (Math.abs(g.spinVel) > 0.01) {
          g.group.rotation.y += g.spinVel * dt;
          g.spinVel *= Math.pow(0.08, dt);
        }
      }

      if (ledRippleU >= 0) {
        ledRippleU += dt * 1.55;
        if (ledRippleU > 1.25) ledRippleU = -1.0;
      }
      celebrationGlow = Math.max(0, celebrationGlow - dt * 0.72);

      fairyHaloMat.uniforms.uTime.value = elapsed;
      fairyHaloMat.uniforms.uMode.value = lightModeIdx;
      fairyHaloMat.uniforms.uRippleU.value = ledRippleU;
      fairyHaloMat.uniforms.uCelebration.value = celebrationGlow;
      fairyHaloMat.uniforms.uDarkMix.value = currentDarkMix;

      const radiantBoost = lightModeIdx === 3 ? 1.35 : 1.0;
      interiorLights.forEach((pt, idx) => {
        const pulse = 0.88 + 0.16 * Math.sin(elapsed * 2.1 + idx * 1.7);
        pt.intensity = 1.15 * pulse * radiantBoost + celebrationGlow * 1.25;
      });

      groundPoolMat.opacity =
        THREE.MathUtils.lerp(0.22, 0.42, currentDarkMix) * radiantBoost +
        celebrationGlow * 0.18;
      topperHaloMat.opacity = Math.min(
        1.0,
        0.84 + 0.14 * Math.sin(elapsed * 2.5) + celebrationGlow * 0.25
      );

      const sAttr = snowGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let y = sAttr.getY(i) - snowSpeeds[i] * dt;
        let x =
          sAttr.getX(i) +
          (Math.sin(elapsed * 0.8 + snowPhases[i]) * 0.22 + windGust * 1.4) * dt;
        if (y < 0) {
          y = 10.5;
          x = (Math.random() - 0.5) * 18;
        }
        if (x > 9) x = -9;
        if (x < -9) x = 9;
        sAttr.setX(i, x);
        sAttr.setY(i, y);
      }
      sAttr.needsUpdate = true;

      for (let i = sparklePool.length - 1; i >= 0; i--) {
        const p = sparklePool[i];
        p.life -= dt;
        if (p.life <= 0) {
          scene.remove(p.sprite);
          p.sprite.material.dispose();
          sparklePool.splice(i, 1);
        } else {
          p.vy -= 3.2 * dt;
          p.sprite.position.x += p.vx * dt;
          p.sprite.position.y += p.vy * dt;
          p.sprite.position.z += p.vz * dt;
          p.sprite.material.opacity = Math.max(0, p.life / p.maxLife);
        }
      }

      renderer.render(scene, camera);
    };

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible && !isVisible) {
                isVisible = true;
                clock.getDelta();
                rafId = requestAnimationFrame(renderFrame);
              } else if (!visible && isVisible) {
                isVisible = false;
                cancelAnimationFrame(rafId);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(root);

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      isVisible = false;
      cancelAnimationFrame(rafId);
      sceneApiRef.current = null;
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateCameraFraming);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      disposeObjectTree(scene, envTexture);
      sparkleMatTemplate.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [defaultLightMode]);

  // -----------------------------------------------------------------------
  // Scoped 2D interactive snow accumulation inside the auth panel
  // -----------------------------------------------------------------------
  React.useEffect(() => {
    if (!enablePanelSnow) {
      snowApiRef.current = null;
      return;
    }

    const panel = authPanelRef.current;
    const canvas = snowCanvasRef.current;
    const root = rootRef.current;
    if (!panel || !canvas || !root) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targetStates = new WeakMap<Element, PanelSnowState>();
    const flakes: PanelSnowFlake[] = [];
    const puffs: PanelSnowPuff[] = [];
    const flakeCount = 58;

    const resizeCanvas = () => {
      const rect = panel.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createFlake = (randomY: boolean): PanelSnowFlake => ({
      x: Math.random() * Math.max(width, 320),
      y: randomY ? Math.random() * Math.max(height, 480) : -8 - Math.random() * 40,
      r: 1.4 + Math.random() * 2.1,
      vy: 28 + Math.random() * 34,
      vx: (Math.random() - 0.5) * 14,
      phase: Math.random() * Math.PI * 2,
    });

    const ensureTargetState = (el: Element): PanelSnowState => {
      const existing = targetStates.get(el);
      if (existing) return existing;
      const bins = 24;
      const heights = new Float32Array(bins);
      const seed = (el.getAttribute("data-snow-cap") || "cap").length + (el.id?.length || 2);
      for (let i = 0; i < bins; i++) {
        const u = i / (bins - 1);
        const edgeTaper = Math.sin(u * Math.PI);
        const organic = 0.65 + 0.35 * Math.sin(u * 9.5 + seed);
        heights[i] = edgeTaper * organic * 5.2;
      }
      const state: PanelSnowState = { bins, heights, maxH: 10.5 };
      targetStates.set(el, state);
      return state;
    };

    const spawnPuffsAt = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        puffs.push({
          x: x + (Math.random() - 0.5) * 16,
          y,
          vx: (Math.random() - 0.5) * 75,
          vy: -25 - Math.random() * 55,
          r: 1.6 + Math.random() * 2.2,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
        });
      }
    };

    const dislodgeElement = (el: Element, intensity: number) => {
      const state = ensureTargetState(el);
      const panelRect = panel.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.width <= 0) return;

      const baseX = r.left - panelRect.left;
      const baseY = r.top - panelRect.top;
      let shedCount = 0;

      for (let i = 0; i < state.bins; i++) {
        if (state.heights[i] > 1.2) {
          const drop = state.heights[i] * intensity;
          state.heights[i] = Math.max(0.4, state.heights[i] - drop);
          if (Math.random() < 0.38 && shedCount < 10) {
            shedCount++;
            spawnPuffsAt(baseX + (i / (state.bins - 1)) * r.width, baseY - 2, 1);
          }
        }
      }
    };

    const shakeAll = () => {
      panel.querySelectorAll("[data-snow-cap]").forEach((el) => {
        dislodgeElement(el, 0.72);
      });
    };

    snowApiRef.current = { shakeAll };

    // Delegated listeners keep shedding working across all React view transitions
    const findTarget = (target: EventTarget | null) =>
      target instanceof Element ? target.closest("[data-snow-cap]") : null;

    const handleFocusIn = (e: FocusEvent) => {
      const el = findTarget(e.target);
      if (el) dislodgeElement(el, 0.55);
    };
    const handleInput = (e: Event) => {
      const el = findTarget(e.target);
      if (el) dislodgeElement(el, 0.24);
    };
    const handlePointerOver = (e: PointerEvent) => {
      const el = findTarget(e.target);
      if (el) dislodgeElement(el, 0.22);
    };
    const handleClick = (e: MouseEvent) => {
      const el = findTarget(e.target);
      if (el) dislodgeElement(el, 0.55);
    };

    panel.addEventListener("focusin", handleFocusIn);
    panel.addEventListener("input", handleInput);
    panel.addEventListener("pointerover", handlePointerOver);
    panel.addEventListener("click", handleClick);

    resizeCanvas();
    for (let i = 0; i < flakeCount; i++) {
      flakes.push(createFlake(true));
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resizeCanvas) : null;
    resizeObserver?.observe(panel);
    window.addEventListener("resize", resizeCanvas);

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (!isVisible) return;
      rafId = requestAnimationFrame(loop);

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const panelRect = panel.getBoundingClientRect();
      const targets: {
        x: number;
        y: number;
        w: number;
        state: PanelSnowState;
      }[] = [];

      panel.querySelectorAll("[data-snow-cap]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (
          r.width > 10 &&
          r.height > 10 &&
          r.bottom > panelRect.top &&
          r.top < panelRect.bottom
        ) {
          targets.push({
            x: r.left - panelRect.left,
            y: r.top - panelRect.top,
            w: r.width,
            state: ensureTargetState(el),
          });
        }
      });

      const isLight = themeRef.current === "light";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(now * 0.0012 + f.phase) * 10) * dt;

        let landed = false;
        for (let t = 0; t < targets.length; t++) {
          const tgt = targets[t];
          if (
            f.x >= tgt.x + 6 &&
            f.x <= tgt.x + tgt.w - 6 &&
            f.y >= tgt.y - 4 &&
            f.y <= tgt.y + 4
          ) {
            const idx = Math.min(
              tgt.state.bins - 1,
              Math.max(0, Math.floor(((f.x - tgt.x) / tgt.w) * tgt.state.bins))
            );
            const s = tgt.state;
            s.heights[idx] = Math.min(s.maxH, s.heights[idx] + 1.15);
            if (idx > 0) s.heights[idx - 1] = Math.min(s.maxH, s.heights[idx - 1] + 0.55);
            if (idx < s.bins - 1)
              s.heights[idx + 1] = Math.min(s.maxH, s.heights[idx + 1] + 0.55);
            landed = true;
            break;
          }
        }

        if (landed || f.y > height + 10) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x < -8) f.x = width + 6;
        if (f.x > width + 8) f.x = -6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? "rgba(130, 165, 205, 0.55)"
          : "rgba(240, 246, 255, 0.72)";
        ctx.fill();
      }

      for (let t = 0; t < targets.length; t++) {
        const tgt = targets[t];
        const s = tgt.state;
        const padX = 5;
        const usableW = Math.max(10, tgt.w - padX * 2);
        const stepX = usableW / (s.bins - 1);

        for (let i = 1; i < s.bins - 1; i++) {
          s.heights[i] =
            s.heights[i] * 0.992 + (s.heights[i - 1] + s.heights[i + 1]) * 0.004;
        }

        const baseY = tgt.y + 1.5;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tgt.x + padX, baseY);
        for (let i = 0; i < s.bins; i++) {
          const px = tgt.x + padX + i * stepX;
          const edgeFade = Math.max(0, Math.sin((i / (s.bins - 1)) * Math.PI));
          const py = baseY - s.heights[i] * Math.pow(edgeFade, 0.35);
          if (i === 0) {
            ctx.lineTo(px, py);
          } else {
            const prevX = tgt.x + padX + (i - 1) * stepX;
            const midX = (prevX + px) * 0.5;
            const prevEdge = Math.max(0, Math.sin(((i - 1) / (s.bins - 1)) * Math.PI));
            ctx.quadraticCurveTo(
              prevX,
              baseY - s.heights[i - 1] * Math.pow(prevEdge, 0.35),
              midX,
              py
            );
          }
        }
        ctx.lineTo(tgt.x + tgt.w - padX, baseY);
        ctx.closePath();

        ctx.shadowColor = isLight
          ? "rgba(71, 108, 152, 0.42)"
          : "rgba(0, 0, 0, 0.52)";
        ctx.shadowBlur = isLight ? 4 : 6;
        ctx.shadowOffsetY = 1.5;

        const grad = ctx.createLinearGradient(0, baseY - 10, 0, baseY + 2);
        if (isLight) {
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.65, "#eef5fc");
          grad.addColorStop(1, "#d3e3f4");
        } else {
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.7, "#e8f1fb");
          grad.addColorStop(1, "#bfd3e8");
        }
        ctx.fillStyle = grad;
        ctx.fill();

        if (isLight) {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(130, 162, 198, 0.48)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life -= dt;
        if (p.life <= 0) {
          puffs.splice(i, 1);
          continue;
        }
        p.vy += 170 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(148, 178, 212, ${(alpha * 0.7).toFixed(2)})`
          : `rgba(245, 250, 255, ${(alpha * 0.85).toFixed(2)})`;
        ctx.fill();
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible && !isVisible) {
                isVisible = true;
                lastTime = performance.now();
                rafId = requestAnimationFrame(loop);
              } else if (!visible && isVisible) {
                isVisible = false;
                cancelAnimationFrame(rafId);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(root);

    rafId = requestAnimationFrame(loop);

    return () => {
      isVisible = false;
      cancelAnimationFrame(rafId);
      snowApiRef.current = null;
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      panel.removeEventListener("focusin", handleFocusIn);
      panel.removeEventListener("input", handleInput);
      panel.removeEventListener("pointerover", handlePointerOver);
      panel.removeEventListener("click", handleClick);
    };
  }, [enablePanelSnow]);

  const pulseTreeRipple = () => {
    const now = Date.now();
    if (now - lastRippleRef.current > 360) {
      lastRippleRef.current = now;
      sceneApiRef.current?.triggerRipple();
    }
  };

  const switchView = (next: AuthView) => {
    setBanner(null);
    setView(next);
    sceneApiRef.current?.triggerRipple();
  };

  const completeAuth = (name: string, email: string) => {
    setWelcomeUser({ name, email });
    switchView("welcome");
    sceneApiRef.current?.triggerCelebration();
    snowApiRef.current?.shakeAll();
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = signInEmail.trim();
    const nextErrors: { email?: string; password?: string } = {};
    if (!isValidEmail(email)) nextErrors.email = "Please enter a valid email address.";
    if (signInPassword.length < 6)
      nextErrors.password = "Password must be at least 6 characters.";
    setSignInErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const rawName = email.split("@")[0].replace(/[._-]+/g, " ");
    const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    onSignIn?.({ email, password: signInPassword });
    completeAuth(displayName, email);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = signUpName.trim();
    const email = signUpEmail.trim();
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    if (name.length < 2) nextErrors.name = "Please enter your full name.";
    if (!isValidEmail(email)) nextErrors.email = "Please enter a valid email address.";
    if (signUpPassword.length < 8) nextErrors.password = "Use at least 8 characters.";
    setSignUpErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSignUp?.({ name, email, password: signUpPassword });
    completeAuth(name, email);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = forgotEmail.trim();
    if (!isValidEmail(email)) {
      setForgotError("Please enter a valid email address.");
      return;
    }
    setForgotError("");
    switchView("signin");
    setBanner({ msg: `Reset instructions sent to ${email}`, isError: false });
  };

  const handleSocial = (provider: "Apple" | "Google") => {
    onSocialAuth?.(provider);
    completeAuth(`${provider} Guest`, `guest@${provider.toLowerCase()}.noel`);
  };

  const handleShake = () => {
    sceneApiRef.current?.shakeTree();
    snowApiRef.current?.shakeAll();
  };

  const strengthScore = evaluatePasswordStrength(signUpPassword);
  const strengthColors = ["#f87171", "#fbbf24", "#60a5fa", "#34d399"];
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];
  const currentLightLabel =
    LIGHT_MODES.find((m) => m.id === lightMode)?.label ?? "Warm Twinkle";

  const headingCopy: Record<AuthView, { title: string; subtitle: string }> = {
    signin: {
      title: "Welcome back",
      subtitle: "Sign in to access your winter sanctuary.",
    },
    signup: {
      title: "Create account",
      subtitle: `Join ${brandName} and light up the season.`,
    },
    forgot: {
      title: "Reset password",
      subtitle: "We will send a recovery link to your inbox.",
    },
    welcome: {
      title: "Happy Holidays",
      subtitle: `You are signed in to your ${brandName} account.`,
    },
  };

  const pillClass =
    "bg-[var(--noel-glass-bg)] border border-[var(--noel-glass-border)] text-[var(--noel-glass-text)] backdrop-blur-md transition-all hover:border-[var(--noel-border-focus)] active:scale-95 cursor-pointer";

  const inputClass =
    "w-full h-11 px-3.5 text-sm rounded-[10px] bg-[var(--noel-bg-input)] text-[var(--noel-text-primary)] border border-[var(--noel-border-input)] placeholder:text-[var(--noel-text-muted)] outline-none transition-all focus:bg-[var(--noel-bg-input-focus)] focus:border-[var(--noel-border-focus)] focus:shadow-[0_0_0_3px_rgba(240,198,116,0.14)]";

  return (
    <div
      ref={rootRef}
      data-theme={theme}
      style={THEME_TOKENS[theme]}
      className={cn(
        "relative flex flex-col lg:flex-row w-full min-h-[640px] lg:h-[720px] overflow-hidden rounded-2xl border border-[var(--noel-border-hairline)] bg-[var(--noel-bg-panel)] text-[var(--noel-text-primary)] transition-colors duration-300",
        className
      )}
    >
      {/* Top-Right Scoped Theme Toggle */}
      {showThemeToggle && (
        <button
          type="button"
          onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          aria-label="Toggle light and dark theme"
          className={cn(
            "absolute top-3.5 right-3.5 z-30 h-9 px-3 rounded-full flex items-center gap-1.5 text-[11px] font-medium shadow-sm",
            pillClass
          )}
        >
          {theme === "dark" ? (
            <>
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </>
          )}
        </button>
      )}

      {/* LEFT / TOP PANEL: 3D Christmas Tree Scene */}
      <section
        className="relative w-full lg:w-[56%] h-[340px] sm:h-[400px] lg:h-full overflow-hidden shrink-0 bg-[#090e18]"
        aria-label="Interactive 3D Christmas Tree"
      >
        <div ref={mountRef} className="absolute inset-0 w-full h-full touch-pan-y" />

        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10">
          <p className="font-mono text-[11px] tracking-wide px-2.5 py-1 rounded-full bg-[var(--noel-glass-bg)] border border-[var(--noel-glass-border)] text-[var(--noel-glass-text)] backdrop-blur-md">
            Tap ornaments &amp; gifts
          </p>
        </div>

        {showSceneControls && (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex justify-center pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-full">
              <button
                type="button"
                onClick={handleShake}
                className={cn(
                  "px-3 h-9 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap",
                  pillClass
                )}
              >
                Shake
              </button>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.gustWind()}
                className={cn(
                  "px-3 h-9 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap",
                  pillClass
                )}
              >
                Wind
              </button>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.addBauble()}
                className={cn(
                  "px-3 h-9 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap",
                  pillClass
                )}
              >
                + Bauble
              </button>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.cycleLights()}
                className={cn(
                  "px-3 h-9 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap",
                  pillClass
                )}
              >
                Lights:{" "}
                <span style={{ color: "var(--noel-champagne)" }}>
                  {currentLightLabel}
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* RIGHT / BOTTOM PANEL: Minimal Auth with Scoped 2D Snow */}
      <section
        ref={authPanelRef}
        className="relative w-full lg:w-[44%] lg:min-w-[360px] flex-1 bg-[var(--noel-bg-panel)] border-t lg:border-t-0 lg:border-l border-[var(--noel-border-hairline)] overflow-hidden transition-colors duration-300"
        aria-label="Account Authentication"
      >
        {enablePanelSnow && (
          <canvas
            ref={snowCanvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          />
        )}

        <div className="relative z-[2] h-full overflow-y-auto px-6 py-9 sm:px-9 flex flex-col items-center justify-center">
          <div className="w-full max-w-[360px]">
            {/* Minimal Brand Header */}
            <header className="mb-6">
              <div className="flex items-center gap-2.5 mb-2">
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                    fill="var(--noel-champagne)"
                  />
                </svg>
                <span className="text-[13px] font-semibold tracking-[0.26em] uppercase text-[var(--noel-text-primary)]">
                  {brandName}
                </span>
              </div>
              <h2 className="text-2xl font-medium tracking-tight leading-tight text-[var(--noel-text-primary)]">
                {headingCopy[view].title}
              </h2>
              <p className="mt-1.5 text-[13.5px] text-[var(--noel-text-secondary)]">
                {headingCopy[view].subtitle}
              </p>
            </header>

            {/* Inline Status Banner */}
            {banner && (
              <div
                role="status"
                className="mb-5 px-3.5 py-2.5 rounded-xl text-[13px] border"
                style={
                  banner.isError
                    ? {
                        borderColor: "rgba(248, 113, 113, 0.35)",
                        backgroundColor: "rgba(248, 113, 113, 0.08)",
                        color: "var(--noel-error)",
                      }
                    : {
                        borderColor: "rgba(52, 211, 153, 0.35)",
                        backgroundColor: "rgba(52, 211, 153, 0.08)",
                        color: "var(--noel-success)",
                      }
                }
              >
                {banner.msg}
              </div>
            )}

            {/* Tabs */}
            {(view === "signin" || view === "signup") && (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="flex items-center gap-6 mb-6 border-b border-[var(--noel-border-hairline)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "signin"}
                  onClick={() => switchView("signin")}
                  className={cn(
                    "relative py-2.5 px-1 text-sm font-medium transition-colors cursor-pointer",
                    view === "signin"
                      ? "text-[var(--noel-text-primary)]"
                      : "text-[var(--noel-text-muted)] hover:text-[var(--noel-text-secondary)]"
                  )}
                >
                  Sign in
                  {view === "signin" && (
                    <span className="absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-[var(--noel-champagne)]" />
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "signup"}
                  onClick={() => switchView("signup")}
                  className={cn(
                    "relative py-2.5 px-1 text-sm font-medium transition-colors cursor-pointer",
                    view === "signup"
                      ? "text-[var(--noel-text-primary)]"
                      : "text-[var(--noel-text-muted)] hover:text-[var(--noel-text-secondary)]"
                  )}
                >
                  Create account
                  {view === "signup" && (
                    <span className="absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-[var(--noel-champagne)]" />
                  )}
                </button>
              </div>
            )}

            {/* VIEW 1: SIGN IN */}
            {view === "signin" && (
              <form onSubmit={handleSignInSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="noel-signin-email"
                    className="block text-xs font-medium mb-1.5 text-[var(--noel-text-secondary)]"
                  >
                    Email address
                  </label>
                  <input
                    id="noel-signin-email"
                    type="email"
                    autoComplete="email"
                    value={signInEmail}
                    onChange={(e) => {
                      setSignInEmail(e.target.value);
                      pulseTreeRipple();
                    }}
                    placeholder="clara@northpole.studio"
                    data-snow-cap="input"
                    className={cn(
                      inputClass,
                      signInErrors.email && "border-[var(--noel-error)]"
                    )}
                    required
                  />
                  {signInErrors.email && (
                    <p className="mt-1.5 text-xs text-[var(--noel-error)]">
                      {signInErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="noel-signin-password"
                      className="block text-xs font-medium text-[var(--noel-text-secondary)]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchView("forgot")}
                      className="text-xs font-medium hover:underline cursor-pointer text-[var(--noel-champagne)]"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="noel-signin-password"
                      type={showSignInPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={signInPassword}
                      onChange={(e) => {
                        setSignInPassword(e.target.value);
                        pulseTreeRipple();
                      }}
                      placeholder="Enter your password"
                      data-snow-cap="input"
                      className={cn(
                        inputClass,
                        "pr-10",
                        signInErrors.password && "border-[var(--noel-error)]"
                      )}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPw((p) => !p)}
                      aria-label={showSignInPw ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--noel-text-muted)] hover:text-[var(--noel-text-primary)] cursor-pointer"
                    >
                      {showSignInPw ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {signInErrors.password && (
                    <p className="mt-1.5 text-xs text-[var(--noel-error)]">
                      {signInErrors.password}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    data-snow-cap="button"
                    className="w-full h-11 rounded-[10px] bg-[var(--noel-btn-bg)] text-[var(--noel-btn-text)] text-sm font-medium transition-all hover:bg-[var(--noel-btn-hover)] active:scale-[0.985] cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>

                {showSocialLogin && (
                  <>
                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[var(--noel-border-hairline)]" />
                      <span className="px-3 text-[11px] uppercase tracking-wider font-mono text-[var(--noel-text-muted)]">
                        or
                      </span>
                      <div className="flex-grow border-t border-[var(--noel-border-hairline)]" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        data-snow-cap="button"
                        onClick={() => handleSocial("Apple")}
                        className="h-11 rounded-[10px] bg-[var(--noel-ghost-bg)] border border-[var(--noel-border-input)] text-[var(--noel-text-primary)] text-[13px] font-medium flex items-center justify-center gap-2 transition-all hover:bg-[var(--noel-ghost-hover)] hover:border-[var(--noel-border-focus)] active:scale-[0.98] cursor-pointer"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                        </svg>
                        Apple
                      </button>
                      <button
                        type="button"
                        data-snow-cap="button"
                        onClick={() => handleSocial("Google")}
                        className="h-11 rounded-[10px] bg-[var(--noel-ghost-bg)] border border-[var(--noel-border-input)] text-[var(--noel-text-primary)] text-[13px] font-medium flex items-center justify-center gap-2 transition-all hover:bg-[var(--noel-ghost-hover)] hover:border-[var(--noel-border-focus)] active:scale-[0.98] cursor-pointer"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                          />
                        </svg>
                        Google
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}

            {/* VIEW 2: CREATE ACCOUNT */}
            {view === "signup" && (
              <form onSubmit={handleSignUpSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="noel-signup-name"
                    className="block text-xs font-medium mb-1.5 text-[var(--noel-text-secondary)]"
                  >
                    Full name
                  </label>
                  <input
                    id="noel-signup-name"
                    type="text"
                    autoComplete="name"
                    value={signUpName}
                    onChange={(e) => {
                      setSignUpName(e.target.value);
                      pulseTreeRipple();
                    }}
                    placeholder="Clara Lindqvist"
                    data-snow-cap="input"
                    className={cn(
                      inputClass,
                      signUpErrors.name && "border-[var(--noel-error)]"
                    )}
                    required
                  />
                  {signUpErrors.name && (
                    <p className="mt-1.5 text-xs text-[var(--noel-error)]">
                      {signUpErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="noel-signup-email"
                    className="block text-xs font-medium mb-1.5 text-[var(--noel-text-secondary)]"
                  >
                    Email address
                  </label>
                  <input
                    id="noel-signup-email"
                    type="email"
                    autoComplete="email"
                    value={signUpEmail}
                    onChange={(e) => {
                      setSignUpEmail(e.target.value);
                      pulseTreeRipple();
                    }}
                    placeholder="clara@northpole.studio"
                    data-snow-cap="input"
                    className={cn(
                      inputClass,
                      signUpErrors.email && "border-[var(--noel-error)]"
                    )}
                    required
                  />
                  {signUpErrors.email && (
                    <p className="mt-1.5 text-xs text-[var(--noel-error)]">
                      {signUpErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="noel-signup-password"
                    className="block text-xs font-medium mb-1.5 text-[var(--noel-text-secondary)]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="noel-signup-password"
                      type={showSignUpPw ? "text" : "password"}
                      autoComplete="new-password"
                      value={signUpPassword}
                      onChange={(e) => {
                        setSignUpPassword(e.target.value);
                        pulseTreeRipple();
                      }}
                      placeholder="Create a strong password"
                      data-snow-cap="input"
                      className={cn(
                        inputClass,
                        "pr-10",
                        signUpErrors.password && "border-[var(--noel-error)]"
                      )}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignUpPw((p) => !p)}
                      aria-label={showSignUpPw ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--noel-text-muted)] hover:text-[var(--noel-text-primary)] cursor-pointer"
                    >
                      {showSignUpPw ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* 4-segment password strength meter */}
                  <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="h-[3px] flex-1 rounded-full transition-colors duration-200"
                        style={{
                          backgroundColor:
                            idx < strengthScore
                              ? strengthColors[Math.max(0, strengthScore - 1)]
                              : "var(--noel-border-hairline)",
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    {signUpErrors.password ? (
                      <p className="text-xs text-[var(--noel-error)]">
                        {signUpErrors.password}
                      </p>
                    ) : (
                      <span />
                    )}
                    <span className="font-mono text-[11px] text-[var(--noel-text-muted)]">
                      {signUpPassword.length === 0
                        ? "Min. 8 characters"
                        : strengthLabels[Math.max(0, strengthScore - 1)]}
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    data-snow-cap="button"
                    className="w-full h-11 rounded-[10px] bg-[var(--noel-btn-bg)] text-[var(--noel-btn-text)] text-sm font-medium transition-all hover:bg-[var(--noel-btn-hover)] active:scale-[0.985] cursor-pointer"
                  >
                    Create account
                  </button>
                </div>
              </form>
            )}

            {/* VIEW 3: FORGOT PASSWORD */}
            {view === "forgot" && (
              <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="noel-forgot-email"
                    className="block text-xs font-medium mb-1.5 text-[var(--noel-text-secondary)]"
                  >
                    Account email
                  </label>
                  <input
                    id="noel-forgot-email"
                    type="email"
                    autoComplete="email"
                    value={forgotEmail}
                    onChange={(e) => {
                      setForgotEmail(e.target.value);
                      pulseTreeRipple();
                    }}
                    placeholder="clara@northpole.studio"
                    data-snow-cap="input"
                    className={cn(
                      inputClass,
                      forgotError && "border-[var(--noel-error)]"
                    )}
                    required
                  />
                  {forgotError && (
                    <p className="mt-1.5 text-xs text-[var(--noel-error)]">
                      {forgotError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  data-snow-cap="button"
                  className="w-full h-11 rounded-[10px] bg-[var(--noel-btn-bg)] text-[var(--noel-btn-text)] text-sm font-medium transition-all hover:bg-[var(--noel-btn-hover)] active:scale-[0.985] cursor-pointer"
                >
                  Send reset link
                </button>

                <button
                  type="button"
                  onClick={() => switchView("signin")}
                  className="w-full h-10 flex items-center justify-center gap-1.5 text-[13px] font-medium text-[var(--noel-text-secondary)] hover:text-[var(--noel-text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to sign in</span>
                </button>
              </form>
            )}

            {/* VIEW 4: AUTHENTICATED WELCOME */}
            {view === "welcome" && (
              <div className="space-y-5">
                <div className="p-5 rounded-2xl border border-[var(--noel-border-hairline)] bg-[var(--noel-bg-surface)]">
                  <p className="font-mono text-[11px] uppercase tracking-widest mb-2 text-[var(--noel-champagne)]">
                    Season 2026 &middot; Verified
                  </p>
                  <h3 className="text-lg font-medium text-[var(--noel-text-primary)] mb-1">
                    Welcome, {welcomeUser.name}
                  </h3>
                  <p className="text-[13px] text-[var(--noel-text-secondary)] mb-3.5">
                    {welcomeUser.email}
                  </p>
                  <p className="text-[13px] leading-relaxed text-[var(--noel-text-secondary)]">
                    The tree lights are illuminated for your arrival. Tap the baubles and gifts or switch lighting modes to celebrate.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-snow-cap="button"
                    onClick={() => {
                      sceneApiRef.current?.triggerCelebration();
                      snowApiRef.current?.shakeAll();
                    }}
                    className="h-11 rounded-[10px] bg-[var(--noel-ghost-bg)] border border-[var(--noel-border-input)] text-[var(--noel-text-primary)] text-[13px] font-medium transition-all hover:bg-[var(--noel-ghost-hover)] hover:border-[var(--noel-border-focus)] active:scale-[0.98] cursor-pointer"
                  >
                    Sparkle Tree
                  </button>
                  <button
                    type="button"
                    data-snow-cap="button"
                    onClick={() => {
                      setSignInEmail("");
                      setSignInPassword("");
                      setSignUpName("");
                      setSignUpEmail("");
                      setSignUpPassword("");
                      switchView("signin");
                      setBanner({ msg: "You have signed out safely.", isError: false });
                    }}
                    className="h-11 rounded-[10px] bg-[var(--noel-btn-bg)] text-[var(--noel-btn-text)] text-sm font-medium transition-all hover:bg-[var(--noel-btn-hover)] active:scale-[0.985] cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default NoelSnowAuth;
