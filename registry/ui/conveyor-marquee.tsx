"use client";

import * as React from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";

export type ConveyorTheme = "kilo" | "obsidian" | "archival" | "neon";

export interface ConveyorMarqueeProps {
  theme?: ConveyorTheme;
  speed?: number;
  strikeForce?: number;
  headline?: string;
  eyebrow?: string;
  helperText?: string;
  showControls?: boolean;
  showHeader?: boolean;
  height?: number | string;
  className?: string;
}

interface ThemeConfig {
  id: ConveyorTheme;
  headline: string;
  bgHex: number;
  bgCss: string;
  isLightUI: boolean;
  headlineClass: string;
  headlineShadow: string;
  ambientGlow: boolean;
  railColor: number;
  railMetalness: number;
  railRoughness: number;
  rollerColor: number;
  rollerMetalness: number;
  rollerRoughness: number;
  beltBaseColor: number;
  mass: number;
  lights: {
    ambient: { color: number; intensity: number };
    key: { color: number; intensity: number; pos: [number, number, number] };
    rim1: { color: number; intensity: number; pos: [number, number, number] };
    rim2: { color: number; intensity: number; pos: [number, number, number] };
  };
}

type BlinkFrame = "open" | "half" | "closed";

interface BlinkController {
  nextBlinkAt: number;
  blinkStart: number;
  doubleBlinkPending: boolean;
  currentFrame: BlinkFrame;
}

interface ConveyorBox {
  mesh: THREE.Mesh;
  body: CANNON.Body;
  state: "onBelt" | "knocked";
  seqIdx: number;
  mascotMaterial: THREE.MeshStandardMaterial;
  mascotTextures: Record<BlinkFrame, THREE.CanvasTexture>;
  blink: BlinkController;
}

const BELT_HALF_LENGTH = 18;
const BELT_LENGTH = BELT_HALF_LENGTH * 2;
const BELT_DEPTH = 2.9;
const BELT_TOP_Y = -1.25;
const ROLLER_RADIUS = 0.24;
const ROLLER_SPACING = 0.6;

const BOX_SIZE = 2.3;
const BOX_HALF = BOX_SIZE / 2;
const SPACING = 4.6;
const ENTRY_X = 18.4;
const EXIT_X = 19.5;
const MAX_ON_BELT = 10;
const MAX_TOTAL_BOXES = 22;

const COLLISION_GROUP_ON_BELT = 2;
const COLLISION_GROUP_KNOCKED = 4;

const CITY_CODES = ["SF", "東京", "BLR", "NYC", "SYD", "LDN"];
const NEON_ACCENTS = ["#00f0ff", "#8b5cf6", "#38bdf8", "#a855f7"];

const THEMES: Record<ConveyorTheme, ThemeConfig> = {
  kilo: {
    id: "kilo",
    headline: "You’re on the list.",
    bgHex: 0x000000,
    bgCss: "#000000",
    isLightUI: false,
    headlineClass: "text-white",
    headlineShadow: "none",
    ambientGlow: false,
    railColor: 0xd9dde2,
    railMetalness: 0.72,
    railRoughness: 0.26,
    rollerColor: 0xe6e9ee,
    rollerMetalness: 0.65,
    rollerRoughness: 0.24,
    beltBaseColor: 0x16181c,
    mass: 2.2,
    lights: {
      ambient: { color: 0xffffff, intensity: 0.8 },
      key: { color: 0xfff5e8, intensity: 1.55, pos: [5, 11, 9] },
      rim1: { color: 0xdbeafe, intensity: 0.7, pos: [-9, 6, -4] },
      rim2: { color: 0xffe4c4, intensity: 0.45, pos: [9, 3, -5] },
    },
  },
  obsidian: {
    id: "obsidian",
    headline: "Built for velocity.",
    bgHex: 0x09090b,
    bgCss: "#09090b",
    isLightUI: false,
    headlineClass: "text-zinc-100",
    headlineShadow: "none",
    ambientGlow: false,
    railColor: 0x27272a,
    railMetalness: 0.85,
    railRoughness: 0.28,
    rollerColor: 0x3f3f46,
    rollerMetalness: 0.82,
    rollerRoughness: 0.25,
    beltBaseColor: 0x0f0f12,
    mass: 2.6,
    lights: {
      ambient: { color: 0xd4d4d8, intensity: 0.78 },
      key: { color: 0xffffff, intensity: 1.6, pos: [4, 12, 9] },
      rim1: { color: 0xe4e4e7, intensity: 1.0, pos: [-10, 6, 4] },
      rim2: { color: 0x71717a, intensity: 0.85, pos: [10, 5, -4] },
    },
  },
  archival: {
    id: "archival",
    headline: "Ship with craft.",
    bgHex: 0xf4f3ef,
    bgCss: "#f4f3ef",
    isLightUI: true,
    headlineClass: "text-stone-900",
    headlineShadow: "none",
    ambientGlow: false,
    railColor: 0xd6d3cd,
    railMetalness: 0.38,
    railRoughness: 0.36,
    rollerColor: 0xe7e5e0,
    rollerMetalness: 0.32,
    rollerRoughness: 0.4,
    beltBaseColor: 0xc2beb6,
    mass: 1.9,
    lights: {
      ambient: { color: 0xfffdf9, intensity: 1.05 },
      key: { color: 0xffffff, intensity: 1.25, pos: [5, 12, 10] },
      rim1: { color: 0xfef3c7, intensity: 0.55, pos: [-9, 7, 4] },
      rim2: { color: 0xe0e7ff, intensity: 0.45, pos: [9, 5, -4] },
    },
  },
  neon: {
    id: "neon",
    headline: "Components in motion.",
    bgHex: 0x050510,
    bgCss: "#050510",
    isLightUI: false,
    headlineClass: "text-cyan-50",
    headlineShadow:
      "0 0 28px rgba(0, 240, 255, 0.5), 0 0 60px rgba(139, 92, 246, 0.28)",
    ambientGlow: true,
    railColor: 0x131624,
    railMetalness: 0.88,
    railRoughness: 0.2,
    rollerColor: 0x1e2438,
    rollerMetalness: 0.9,
    rollerRoughness: 0.18,
    beltBaseColor: 0x080a14,
    mass: 2.3,
    lights: {
      ambient: { color: 0x3b4275, intensity: 0.82 },
      key: { color: 0xffffff, intensity: 1.15, pos: [3, 11, 8] },
      rim1: { color: 0x00f0ff, intensity: 2.5, pos: [-10, 5, 4] },
      rim2: { color: 0x8b5cf6, intensity: 2.2, pos: [10, 4, 3] },
    },
  },
};

function createCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMascotFace(
  ctx: CanvasRenderingContext2D,
  blinkState: BlinkFrame,
  opts: { frameColor: string; eyeColor: string; glowColor?: string | null }
) {
  ctx.save();
  ctx.fillStyle = opts.frameColor;

  const sqSize = 38;
  const sqGap = 18;
  for (let i = 0; i < 3; i++) {
    drawRoundedRect(ctx, 76 + i * (sqSize + sqGap), 74, sqSize, sqSize, 6);
    ctx.fill();
  }

  drawRoundedRect(ctx, 76, 146, 360, 286, 14);
  ctx.fill();

  ctx.fillStyle = opts.eyeColor;
  if (opts.glowColor) {
    ctx.shadowColor = opts.glowColor;
    ctx.shadowBlur = 18;
  }

  const eyeWidth = 56;
  const fullHeight = 152;
  const centerY = 212 + fullHeight / 2;

  let eyeHeight = fullHeight;
  let radius = 6;
  if (blinkState === "half") {
    eyeHeight = 52;
  } else if (blinkState === "closed") {
    eyeHeight = 12;
    radius = 5;
  }

  const eyeY = centerY - eyeHeight / 2;
  drawRoundedRect(ctx, 168, eyeY, eyeWidth, eyeHeight, radius);
  ctx.fill();
  drawRoundedRect(ctx, 288, eyeY, eyeWidth, eyeHeight, radius);
  ctx.fill();
  ctx.restore();
}

function drawKraftBase(ctx: CanvasRenderingContext2D, size: number) {
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#cf8848");
  grad.addColorStop(0.5, "#c98344");
  grad.addColorStop(1, "#b97134");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "rgba(70, 35, 10, 0.045)";
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillRect(x, y, 4 + Math.random() * 18, 1 + Math.random() * 2);
  }

  ctx.strokeStyle = "rgba(60, 28, 8, 0.22)";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, size - 8, size - 8);
}

function drawObsidianBase(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = "#141417";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, size - 28, size - 28);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, size - 64, size - 64);
}

function drawArchivalBase(
  ctx: CanvasRenderingContext2D,
  size: number,
  isTerracotta: boolean
) {
  ctx.fillStyle = isTerracotta ? "#d97757" : "#f7f5f0";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(28, 25, 23, 0.14)";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);
}

function drawNeonBase(
  ctx: CanvasRenderingContext2D,
  size: number,
  accentHex: string
) {
  ctx.fillStyle = "#0c1022";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 16;
  ctx.strokeRect(20, 20, size - 40, size - 40);
  ctx.shadowBlur = 0;
}

export function ConveyorMarquee({
  theme = "kilo",
  speed = 2.0,
  strikeForce = 1.2,
  headline,
  eyebrow = "KILO UI",
  helperText = "Sweep or click boxes to knock them off",
  showControls = true,
  showHeader = true,
  height = 560,
  className = "",
}: ConveyorMarqueeProps) {
  const [activeTheme, setActiveTheme] = React.useState<ConveyorTheme>(theme);
  const [activeSpeed, setActiveSpeed] = React.useState<number>(speed);
  const [activeForce, setActiveForce] = React.useState<number>(strikeForce);
  const [knockedCount, setKnockedCount] = React.useState<number>(0);

  const canvasMountRef = React.useRef<HTMLDivElement | null>(null);
  const speedRef = React.useRef<number>(activeSpeed);
  const forceRef = React.useRef<number>(activeForce);
  const themeRef = React.useRef<ConveyorTheme>(activeTheme);
  const resetHandlerRef = React.useRef<(() => void) | null>(null);
  const applyThemeRef = React.useRef<((t: ConveyorTheme) => void) | null>(null);

  React.useEffect(() => {
    setActiveTheme(theme);
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
  }, [theme]);

  React.useEffect(() => {
    setActiveSpeed(speed);
    speedRef.current = speed;
  }, [speed]);

  React.useEffect(() => {
    setActiveForce(strikeForce);
    forceRef.current = strikeForce;
  }, [strikeForce]);

  React.useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const textureCache = new Map<string, THREE.CanvasTexture>();
    const cacheTex = (
      key: string,
      drawFn: (ctx: CanvasRenderingContext2D) => void
    ): THREE.CanvasTexture => {
      const existing = textureCache.get(key);
      if (existing) return existing;
      const canvas = createCanvas(512);
      const ctx = canvas.getContext("2d");
      if (ctx) drawFn(ctx);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      textureCache.set(key, tex);
      return tex;
    };

    const getKiloMascotTextures = (): Record<BlinkFrame, THREE.CanvasTexture> => ({
      open: cacheTex("kilo-mascot-open", (ctx) => {
        drawKraftBase(ctx, 512);
        drawMascotFace(ctx, "open", { frameColor: "#3b2111", eyeColor: "#c98344" });
      }),
      half: cacheTex("kilo-mascot-half", (ctx) => {
        drawKraftBase(ctx, 512);
        drawMascotFace(ctx, "half", { frameColor: "#3b2111", eyeColor: "#c98344" });
      }),
      closed: cacheTex("kilo-mascot-closed", (ctx) => {
        drawKraftBase(ctx, 512);
        drawMascotFace(ctx, "closed", { frameColor: "#3b2111", eyeColor: "#c98344" });
      }),
    });

    const getKiloLabelTexture = (cityCode: string) =>
      cacheTex(`kilo-label-${cityCode}`, (ctx) => {
        drawKraftBase(ctx, 512);
        const holoGrad = ctx.createLinearGradient(44, 48, 204, 114);
        holoGrad.addColorStop(0, "#ff6bcb");
        holoGrad.addColorStop(0.25, "#6ee7ff");
        holoGrad.addColorStop(0.5, "#a7ff83");
        holoGrad.addColorStop(0.75, "#ffe066");
        holoGrad.addColorStop(1, "#c084fc");

        ctx.save();
        drawRoundedRect(ctx, 44, 48, 162, 66, 33);
        ctx.fillStyle = holoGrad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,255,255,0.78)";
        ctx.stroke();

        ctx.strokeStyle = "#18181b";
        ctx.lineWidth = 3.5;
        ctx.strokeRect(66, 66, 28, 28);
        ctx.beginPath();
        ctx.arc(125, 80, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(172, 80, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(158, 80);
        ctx.lineTo(186, 80);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        drawRoundedRect(ctx, 306, 44, 162, 212, 8);
        ctx.fillStyle = "#f8f9fa";
        ctx.fill();

        ctx.fillStyle = "#111111";
        let bx = 324;
        const bars = [4, 2, 6, 2, 3, 5, 2, 4, 2, 7, 2, 3, 4, 2, 5, 3, 2, 4, 6];
        for (const w of bars) {
          if (bx + w < 452) ctx.fillRect(bx, 62, w, 26);
          bx += w + 3;
        }

        ctx.fillStyle = "#6b7280";
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillText("KILO-2026", 324, 108);

        ctx.fillStyle = "#111111";
        ctx.font = '700 44px "Inter", sans-serif';
        ctx.fillText(cityCode, 324, 162);

        ctx.fillStyle = "#e5e7eb";
        ctx.fillRect(322, 184, 130, 2);

        ctx.fillStyle = "#111111";
        bx = 324;
        for (let i = 0; i < 22; i++) {
          const w = i % 3 === 0 ? 4 : 2;
          if (bx + w < 452) ctx.fillRect(bx, 200, w, 34);
          bx += w + 3;
        }
        ctx.restore();

        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
        ctx.lineWidth = 4;

        const arrowY = 365;
        [392, 424].forEach((ax) => {
          ctx.beginPath();
          ctx.moveTo(ax, arrowY);
          ctx.lineTo(ax, arrowY - 34);
          ctx.moveTo(ax - 9, arrowY - 22);
          ctx.lineTo(ax, arrowY - 34);
          ctx.lineTo(ax + 9, arrowY - 22);
          ctx.stroke();
        });
        ctx.fillRect(380, arrowY + 6, 56, 4);

        ctx.beginPath();
        ctx.arc(342, 348, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        ctx.font = '700 36px "Inter", sans-serif';
        ctx.fillText("Kilo UI", 274, 456);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, 404, 424, 54, 40, 6);
        ctx.stroke();
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText("v2", 416, 451);
      });

    const getKiloTopTexture = () =>
      cacheTex("kilo-top", (ctx) => {
        drawKraftBase(ctx, 512);
        ctx.fillStyle = "rgba(235, 198, 152, 0.52)";
        ctx.fillRect(0, 220, 512, 72);
        ctx.strokeStyle = "rgba(85, 45, 15, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 256);
        ctx.lineTo(512, 256);
        ctx.stroke();
      });

    const getObsidianMascotTextures = (): Record<BlinkFrame, THREE.CanvasTexture> => ({
      open: cacheTex("obsidian-mascot-open", (ctx) => {
        drawObsidianBase(ctx, 512);
        drawMascotFace(ctx, "open", { frameColor: "#25262c", eyeColor: "#ffffff" });
      }),
      half: cacheTex("obsidian-mascot-half", (ctx) => {
        drawObsidianBase(ctx, 512);
        drawMascotFace(ctx, "half", { frameColor: "#25262c", eyeColor: "#ffffff" });
      }),
      closed: cacheTex("obsidian-mascot-closed", (ctx) => {
        drawObsidianBase(ctx, 512);
        drawMascotFace(ctx, "closed", { frameColor: "#25262c", eyeColor: "#ffffff" });
      }),
    });

    const getObsidianLabelTexture = (cityCode: string) =>
      cacheTex(`obsidian-label-${cityCode}`, (ctx) => {
        drawObsidianBase(ctx, 512);
        ctx.fillStyle = "#a1a1aa";
        ctx.font = '600 18px "JetBrains Mono", monospace';
        ctx.fillText("SWISS // GRID", 48, 78);

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 56px "Inter", sans-serif';
        ctx.fillText(cityCode, 48, 152);

        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(48, 372);
        ctx.lineTo(464, 372);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 34px "Inter", sans-serif';
        ctx.fillText("Kilo UI", 48, 438);
        ctx.fillStyle = "#a1a1aa";
        ctx.font = '600 20px "JetBrains Mono", monospace';
        ctx.fillText("[v2]", 404, 438);
      });

    const getArchivalMascotTextures = (
      isTerracotta: boolean
    ): Record<BlinkFrame, THREE.CanvasTexture> => ({
      open: cacheTex(`archival-mascot-${isTerracotta}-open`, (ctx) => {
        drawArchivalBase(ctx, 512, isTerracotta);
        drawMascotFace(ctx, "open", {
          frameColor: "#1c1917",
          eyeColor: isTerracotta ? "#f7f5f0" : "#d95338",
        });
      }),
      half: cacheTex(`archival-mascot-${isTerracotta}-half`, (ctx) => {
        drawArchivalBase(ctx, 512, isTerracotta);
        drawMascotFace(ctx, "half", {
          frameColor: "#1c1917",
          eyeColor: isTerracotta ? "#f7f5f0" : "#d95338",
        });
      }),
      closed: cacheTex(`archival-mascot-${isTerracotta}-closed`, (ctx) => {
        drawArchivalBase(ctx, 512, isTerracotta);
        drawMascotFace(ctx, "closed", {
          frameColor: "#1c1917",
          eyeColor: isTerracotta ? "#f7f5f0" : "#d95338",
        });
      }),
    });

    const getArchivalLabelTexture = (cityCode: string, isTerracotta: boolean) =>
      cacheTex(`archival-label-${cityCode}-${isTerracotta}`, (ctx) => {
        drawArchivalBase(ctx, 512, isTerracotta);
        ctx.fillStyle = isTerracotta ? "#1c1917" : "#d95338";
        drawRoundedRect(ctx, 48, 48, 128, 42, 21);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText("ARCHIVE", 72, 75);

        ctx.fillStyle = "#1c1917";
        ctx.font = '700 58px "Inter", sans-serif';
        ctx.fillText(cityCode, 48, 178);

        ctx.fillStyle = "#1c1917";
        ctx.font = '700 36px "Inter", sans-serif';
        ctx.fillText("Kilo UI", 48, 444);

        ctx.fillStyle = isTerracotta ? "#f7f5f0" : "#d95338";
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText("[v2]", 398, 444);
      });

    const getNeonMascotTextures = (
      accentHex: string
    ): Record<BlinkFrame, THREE.CanvasTexture> => ({
      open: cacheTex(`neon-mascot-${accentHex}-open`, (ctx) => {
        drawNeonBase(ctx, 512, accentHex);
        drawMascotFace(ctx, "open", {
          frameColor: "#161c38",
          eyeColor: accentHex,
          glowColor: accentHex,
        });
      }),
      half: cacheTex(`neon-mascot-${accentHex}-half`, (ctx) => {
        drawNeonBase(ctx, 512, accentHex);
        drawMascotFace(ctx, "half", {
          frameColor: "#161c38",
          eyeColor: accentHex,
          glowColor: accentHex,
        });
      }),
      closed: cacheTex(`neon-mascot-${accentHex}-closed`, (ctx) => {
        drawNeonBase(ctx, 512, accentHex);
        drawMascotFace(ctx, "closed", {
          frameColor: "#161c38",
          eyeColor: accentHex,
          glowColor: accentHex,
        });
      }),
    });

    const getNeonLabelTexture = (cityCode: string, accentHex: string) =>
      cacheTex(`neon-label-${cityCode}-${accentHex}`, (ctx) => {
        drawNeonBase(ctx, 512, accentHex);
        ctx.fillStyle = accentHex;
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.fillText("NODE // LIVE", 52, 84);

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 58px "JetBrains Mono", monospace';
        ctx.fillText(cityCode, 52, 162);

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 36px "Inter", sans-serif';
        ctx.fillText("Kilo UI", 52, 444);

        ctx.fillStyle = accentHex;
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText("[v2]", 398, 444);
      });

    // Scene & Renderer
    const initCfg = THEMES[themeRef.current];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initCfg.bgHex);

    const width = Math.max(mount.clientWidth, 1);
    const heightPx = Math.max(mount.clientHeight, 1);

    const camera = new THREE.PerspectiveCamera(35, width / heightPx, 0.1, 140);
    camera.position.set(0, 2.1, width < 640 ? 22.5 : 17.5);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = width >= 500;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      initCfg.lights.ambient.color,
      initCfg.lights.ambient.intensity
    );
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(
      initCfg.lights.key.color,
      initCfg.lights.key.intensity
    );
    keyLight.position.set(...initCfg.lights.key.pos);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 512;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight1 = new THREE.PointLight(
      initCfg.lights.rim1.color,
      initCfg.lights.rim1.intensity,
      35
    );
    rimLight1.position.set(...initCfg.lights.rim1.pos);
    scene.add(rimLight1);

    const rimLight2 = new THREE.PointLight(
      initCfg.lights.rim2.color,
      initCfg.lights.rim2.intensity,
      35
    );
    rimLight2.position.set(...initCfg.lights.rim2.pos);
    scene.add(rimLight2);

    // Physics World
    const world = new CANNON.World();
    world.gravity.set(0, -26, 0);
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const knockedPhysMaterial = new CANNON.Material("knocked");
    world.addContactMaterial(
      new CANNON.ContactMaterial(knockedPhysMaterial, knockedPhysMaterial, {
        friction: 0.3,
        restitution: 0.25,
      })
    );

    // Conveyor Belt Model
    const conveyorGroup = new THREE.Group();
    scene.add(conveyorGroup);

    const railMaterial = new THREE.MeshStandardMaterial({
      color: initCfg.railColor,
      metalness: initCfg.railMetalness,
      roughness: initCfg.railRoughness,
    });
    const rollerMaterial = new THREE.MeshStandardMaterial({
      color: initCfg.rollerColor,
      metalness: initCfg.rollerMetalness,
      roughness: initCfg.rollerRoughness,
    });
    const beltBaseMaterial = new THREE.MeshStandardMaterial({
      color: initCfg.beltBaseColor,
      metalness: 0.4,
      roughness: 0.7,
    });
    const neonStripMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      visible: themeRef.current === "neon",
    });

    const bedGeo = new THREE.BoxGeometry(BELT_LENGTH, 0.4, BELT_DEPTH - 0.12);
    const bedMesh = new THREE.Mesh(bedGeo, beltBaseMaterial);
    bedMesh.position.set(0, BELT_TOP_Y - 0.44, 0);
    bedMesh.receiveShadow = true;
    conveyorGroup.add(bedMesh);

    const railGeo = new THREE.BoxGeometry(BELT_LENGTH, 0.58, 0.16);
    const frontRail = new THREE.Mesh(railGeo, railMaterial);
    frontRail.position.set(0, BELT_TOP_Y - 0.36, BELT_DEPTH / 2 + 0.06);
    frontRail.receiveShadow = true;
    conveyorGroup.add(frontRail);

    const backRail = new THREE.Mesh(railGeo, railMaterial);
    backRail.position.set(0, BELT_TOP_Y - 0.36, -(BELT_DEPTH / 2 + 0.06));
    conveyorGroup.add(backRail);

    const grooveMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      metalness: 0.8,
      roughness: 0.3,
    });
    const grooveGeo = new THREE.BoxGeometry(BELT_LENGTH, 0.065, 0.03);
    const frontGroove = new THREE.Mesh(grooveGeo, grooveMat);
    frontGroove.position.set(0, BELT_TOP_Y - 0.36, BELT_DEPTH / 2 + 0.145);
    conveyorGroup.add(frontGroove);

    const claspGeo = new THREE.BoxGeometry(0.9, 0.14, 0.06);
    const claspMesh = new THREE.Mesh(claspGeo, grooveMat);
    claspMesh.position.set(0, BELT_TOP_Y - 0.36, BELT_DEPTH / 2 + 0.16);
    conveyorGroup.add(claspMesh);

    const neonStripGeo = new THREE.BoxGeometry(BELT_LENGTH, 0.06, 0.04);
    const neonStrip = new THREE.Mesh(neonStripGeo, neonStripMaterial);
    neonStrip.position.set(0, BELT_TOP_Y - 0.12, BELT_DEPTH / 2 + 0.15);
    conveyorGroup.add(neonStrip);

    const boltGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.04, 10);
    boltGeo.rotateX(Math.PI / 2);
    const boltMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      metalness: 0.85,
      roughness: 0.25,
    });
    for (let x = -BELT_HALF_LENGTH + 1; x <= BELT_HALF_LENGTH - 1; x += 2.4) {
      const bTop = new THREE.Mesh(boltGeo, boltMat);
      bTop.position.set(x, BELT_TOP_Y - 0.22, BELT_DEPTH / 2 + 0.14);
      conveyorGroup.add(bTop);

      const bBot = new THREE.Mesh(boltGeo, boltMat);
      bBot.position.set(x, BELT_TOP_Y - 0.5, BELT_DEPTH / 2 + 0.14);
      conveyorGroup.add(bBot);
    }

    const rollers: THREE.Group[] = [];
    const rollerGeo = new THREE.CylinderGeometry(
      ROLLER_RADIUS,
      ROLLER_RADIUS,
      BELT_DEPTH - 0.04,
      18
    );
    rollerGeo.rotateX(Math.PI / 2);
    const ridgeGeo = new THREE.BoxGeometry(0.036, 0.036, BELT_DEPTH - 0.08);
    const ridgeMat = new THREE.MeshStandardMaterial({
      color: 0x8a929e,
      metalness: 0.7,
      roughness: 0.3,
    });

    for (
      let x = -BELT_HALF_LENGTH + 0.4;
      x <= BELT_HALF_LENGTH - 0.4;
      x += ROLLER_SPACING
    ) {
      const rGroup = new THREE.Group();
      const rMesh = new THREE.Mesh(rollerGeo, rollerMaterial);
      rMesh.receiveShadow = true;
      rGroup.add(rMesh);

      const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
      ridge.position.y = ROLLER_RADIUS - 0.01;
      rGroup.add(ridge);

      rGroup.position.set(x, BELT_TOP_Y - ROLLER_RADIUS, 0);
      conveyorGroup.add(rGroup);
      rollers.push(rGroup);
    }

    // Boxes
    const boxes: ConveyorBox[] = [];
    let boxSequenceIndex = 0;
    const sharedBoxGeo = new THREE.BoxGeometry(BOX_SIZE, BOX_SIZE, BOX_SIZE);

    const buildBoxAppearance = (tKey: ConveyorTheme, seqIdx: number) => {
      const city = CITY_CODES[seqIdx % CITY_CODES.length];
      const showLabelFront = seqIdx % 2 === 1;

      let mascotTextures: Record<BlinkFrame, THREE.CanvasTexture>;
      let labelTex: THREE.CanvasTexture;
      let topTex: THREE.CanvasTexture;
      let matProps: THREE.MeshStandardMaterialParameters = {
        roughness: 0.78,
        metalness: 0.04,
      };

      if (tKey === "kilo") {
        mascotTextures = getKiloMascotTextures();
        labelTex = getKiloLabelTexture(city);
        topTex = getKiloTopTexture();
      } else if (tKey === "obsidian") {
        mascotTextures = getObsidianMascotTextures();
        labelTex = getObsidianLabelTexture(city);
        topTex = labelTex;
        matProps = { roughness: 0.42, metalness: 0.35 };
      } else if (tKey === "archival") {
        const isTerracotta = seqIdx % 2 === 0;
        mascotTextures = getArchivalMascotTextures(isTerracotta);
        labelTex = getArchivalLabelTexture(city, isTerracotta);
        topTex = labelTex;
        matProps = { roughness: 0.85, metalness: 0.02 };
      } else {
        const accent = NEON_ACCENTS[seqIdx % NEON_ACCENTS.length];
        mascotTextures = getNeonMascotTextures(accent);
        labelTex = getNeonLabelTexture(city, accent);
        topTex = labelTex;
        matProps = {
          roughness: 0.22,
          metalness: 0.72,
          emissive: new THREE.Color(accent),
          emissiveIntensity: 0.14,
        };
      }

      const mascotMat = new THREE.MeshStandardMaterial({
        map: mascotTextures.open,
        ...matProps,
      });
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        ...matProps,
      });
      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        ...matProps,
      });

      const frontMat = showLabelFront ? labelMat : mascotMat;
      const sideMat = showLabelFront ? mascotMat : labelMat;

      return {
        materials: [sideMat, sideMat, topMat, topMat, frontMat, frontMat],
        mascotMaterial: mascotMat,
        mascotTextures,
      };
    };

    const createBlinkController = (now: number): BlinkController => ({
      nextBlinkAt: now + 2200 + Math.random() * 3800,
      blinkStart: -1,
      doubleBlinkPending: false,
      currentFrame: "open",
    });

    const spawnOnBeltBox = (xPos: number) => {
      if (boxes.length >= MAX_TOTAL_BOXES) return null;
      const seqIdx = boxSequenceIndex++;
      const appearance = buildBoxAppearance(themeRef.current, seqIdx);
      const mesh = new THREE.Mesh(sharedBoxGeo, appearance.materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const yPos = BELT_TOP_Y + BOX_HALF;
      mesh.position.set(xPos, yPos, 0);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass: 0,
        type: CANNON.Body.KINEMATIC,
        material: knockedPhysMaterial,
        shape: new CANNON.Box(new CANNON.Vec3(BOX_HALF, BOX_HALF, BOX_HALF)),
        collisionFilterGroup: COLLISION_GROUP_ON_BELT,
        collisionFilterMask: 0,
      });
      body.position.set(xPos, yPos, 0);
      world.addBody(body);

      const boxObj: ConveyorBox = {
        mesh,
        body,
        state: "onBelt",
        seqIdx,
        mascotMaterial: appearance.mascotMaterial,
        mascotTextures: appearance.mascotTextures,
        blink: createBlinkController(performance.now()),
      };
      mesh.userData.boxObj = boxObj;
      boxes.push(boxObj);
      return boxObj;
    };

    const disposeBoxAt = (index: number) => {
      const b = boxes[index];
      if (!b) return;
      scene.remove(b.mesh);
      const uniqueMats = new Set(
        Array.isArray(b.mesh.material) ? b.mesh.material : [b.mesh.material]
      );
      uniqueMats.forEach((m) => m.dispose());
      world.removeBody(b.body);
      boxes.splice(index, 1);
    };

    const clearAndPopulateBelt = () => {
      for (let i = boxes.length - 1; i >= 0; i--) {
        disposeBoxAt(i);
      }
      for (let x = -16.1; x <= 16.11; x += SPACING) {
        spawnOnBeltBox(x);
      }
    };

    clearAndPopulateBelt();

    const applyThemeToScene = (tKey: ConveyorTheme) => {
      const cfg = THEMES[tKey];
      if (!cfg) return;
      scene.background = new THREE.Color(cfg.bgHex);

      ambientLight.color.setHex(cfg.lights.ambient.color);
      ambientLight.intensity = cfg.lights.ambient.intensity;
      keyLight.color.setHex(cfg.lights.key.color);
      keyLight.intensity = cfg.lights.key.intensity;
      keyLight.position.set(...cfg.lights.key.pos);
      rimLight1.color.setHex(cfg.lights.rim1.color);
      rimLight1.intensity = cfg.lights.rim1.intensity;
      rimLight1.position.set(...cfg.lights.rim1.pos);
      rimLight2.color.setHex(cfg.lights.rim2.color);
      rimLight2.intensity = cfg.lights.rim2.intensity;
      rimLight2.position.set(...cfg.lights.rim2.pos);

      railMaterial.color.setHex(cfg.railColor);
      railMaterial.metalness = cfg.railMetalness;
      railMaterial.roughness = cfg.railRoughness;

      rollerMaterial.color.setHex(cfg.rollerColor);
      rollerMaterial.metalness = cfg.rollerMetalness;
      rollerMaterial.roughness = cfg.rollerRoughness;

      beltBaseMaterial.color.setHex(cfg.beltBaseColor);
      neonStripMaterial.visible = tKey === "neon";

      clearAndPopulateBelt();
    };

    applyThemeRef.current = applyThemeToScene;
    resetHandlerRef.current = () => {
      setKnockedCount(0);
      clearAndPopulateBelt();
    };

    // Pointer strike physics
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let prevPointer = { x: 0, y: 0, active: false };

    const handlePointerStrike = (
      clientX: number,
      clientY: number,
      isClick = false
    ) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      let dx = 0;
      let dy = 0;
      if (prevPointer.active) {
        dx = clientX - prevPointer.x;
        dy = clientY - prevPointer.y;
      }
      prevPointer = { x: clientX, y: clientY, active: true };

      const cursorSpeed = Math.hypot(dx, dy);
      if (!isClick && cursorSpeed < 2.0) return;

      raycaster.setFromCamera(pointerNDC, camera);
      const onBeltMeshes = boxes
        .filter((b) => b.state === "onBelt")
        .map((b) => b.mesh);
      if (onBeltMeshes.length === 0) return;

      const hits = raycaster.intersectObjects(onBeltMeshes, false);
      if (hits.length === 0) return;

      const hit = hits[0];
      const boxObj = hit.object.userData.boxObj as ConveyorBox | undefined;
      if (!boxObj || boxObj.state !== "onBelt") return;

      boxObj.state = "knocked";
      const body = boxObj.body;
      const cfg = THEMES[themeRef.current];
      const sForce = forceRef.current;

      body.type = CANNON.Body.DYNAMIC;
      body.mass = cfg.mass;
      body.updateMassProperties();
      body.collisionFilterGroup = COLLISION_GROUP_KNOCKED;
      body.collisionFilterMask = COLLISION_GROUP_KNOCKED;
      body.linearDamping = 0.04;
      body.angularDamping = 0.06;

      body.velocity.set(speedRef.current, 0, 0);

      const clampedSpeed = isClick ? 24 : Math.min(48, Math.max(10, cursorSpeed));
      const dirX = isClick
        ? (Math.random() - 0.5) * 1.2
        : dx / (cursorSpeed || 1);
      const dirY = isClick ? 0.55 : -dy / (cursorSpeed || 1);

      const hitOffsetZ = hit.point.z - body.position.z;
      const zSign =
        Math.abs(hitOffsetZ) > 0.05
          ? hitOffsetZ > 0
            ? -1
            : 1
          : Math.random() > 0.5
          ? 1
          : -1;
      const zImpulseMag =
        Math.max(4.5 * sForce, clampedSpeed * 0.24 * sForce) *
        (cfg.mass / 2.2);
      const xyForce = clampedSpeed * 0.28 * sForce * (cfg.mass / 2.2);
      const impulse = new CANNON.Vec3(
        dirX * xyForce,
        Math.max(3.2 * sForce, (dirY * 0.7 + 0.45) * xyForce),
        zSign * zImpulseMag
      );

      const worldHit = new CANNON.Vec3(hit.point.x, hit.point.y, hit.point.z);
      const localPoint = new CANNON.Vec3();
      body.pointToLocalFrame(worldHit, localPoint);
      body.applyImpulse(impulse, localPoint);

      body.angularVelocity.set(
        zSign * (2.5 + Math.random() * 2.5) * sForce,
        (Math.random() - 0.5) * 4.0 * sForce,
        -dirX * (2.0 + Math.random() * 2.0) * sForce
      );

      setKnockedCount((c) => c + 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      handlePointerStrike(e.clientX, e.clientY, false);
    };
    const onPointerDown = (e: PointerEvent) => {
      prevPointer = { x: e.clientX, y: e.clientY, active: true };
      handlePointerStrike(e.clientX, e.clientY, true);
    };
    const onPointerUp = () => {
      prevPointer.active = false;
    };
    const onPointerLeave = () => {
      prevPointer.active = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const updateBoxBlink = (b: ConveyorBox, now: number) => {
      const blink = b.blink;
      let targetFrame: BlinkFrame = "open";

      if (blink.blinkStart < 0) {
        if (now >= blink.nextBlinkAt) {
          blink.blinkStart = now;
          blink.doubleBlinkPending = Math.random() < 0.22;
        }
      } else {
        const elapsed = now - blink.blinkStart;
        if (elapsed < 35) targetFrame = "half";
        else if (elapsed < 105) targetFrame = "closed";
        else if (elapsed < 145) targetFrame = "half";
        else {
          targetFrame = "open";
          blink.blinkStart = -1;
          if (blink.doubleBlinkPending) {
            blink.doubleBlinkPending = false;
            blink.nextBlinkAt = now + 150;
          } else {
            blink.nextBlinkAt = now + 3000 + Math.random() * 3000;
          }
        }
      }

      if (blink.currentFrame !== targetFrame) {
        blink.currentFrame = targetFrame;
        b.mascotMaterial.map = b.mascotTextures[targetFrame];
        b.mascotMaterial.needsUpdate = true;
      }
    };

    const handleResize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 22.5 : 17.5;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(mount);

    let rafId = 0;
    let lastTime = performance.now();
    let isInView = true;
    let isTabVisible = typeof document === "undefined" ? true : !document.hidden;

    const startLoop = () => {
      if (!rafId && isInView && isTabVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const animate = () => {
      rafId = 0;
      if (!isInView || !isTabVisible) return;
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const curSpeed = speedRef.current;
      world.step(1 / 60, dt, 3);

      const angularDelta = -(curSpeed / ROLLER_RADIUS) * dt;
      for (let i = 0; i < rollers.length; i++) {
        rollers[i].rotation.z += angularDelta;
      }

      let onBeltCount = 0;
      let minOnBeltX = Infinity;
      let maxOnBeltX = -Infinity;

      for (let i = boxes.length - 1; i >= 0; i--) {
        const b = boxes[i];
        updateBoxBlink(b, now);

        if (b.state === "onBelt") {
          b.body.position.x += curSpeed * dt;
          b.body.position.y = BELT_TOP_Y + BOX_HALF;
          b.body.position.z = 0;
          b.body.quaternion.set(0, 0, 0, 1);

          b.mesh.position.set(
            b.body.position.x,
            b.body.position.y,
            b.body.position.z
          );
          b.mesh.quaternion.set(
            b.body.quaternion.x,
            b.body.quaternion.y,
            b.body.quaternion.z,
            b.body.quaternion.w
          );

          if (Math.abs(b.body.position.x) > EXIT_X) {
            disposeBoxAt(i);
          } else {
            onBeltCount++;
            if (b.body.position.x < minOnBeltX) minOnBeltX = b.body.position.x;
            if (b.body.position.x > maxOnBeltX) maxOnBeltX = b.body.position.x;
          }
        } else {
          b.mesh.position.set(
            b.body.position.x,
            b.body.position.y,
            b.body.position.z
          );
          b.mesh.quaternion.set(
            b.body.quaternion.x,
            b.body.quaternion.y,
            b.body.quaternion.z,
            b.body.quaternion.w
          );

          if (b.body.position.y < -14) {
            disposeBoxAt(i);
          }
        }
      }

      if (onBeltCount < MAX_ON_BELT && boxes.length < MAX_TOTAL_BOXES) {
        if (curSpeed >= 0) {
          const entryX = -ENTRY_X;
          if (onBeltCount === 0 || minOnBeltX - entryX >= SPACING) {
            spawnOnBeltBox(entryX);
          }
        } else {
          const entryX = ENTRY_X;
          if (onBeltCount === 0 || entryX - maxOnBeltX >= SPACING) {
            spawnOnBeltBox(entryX);
          }
        }
      }

      renderer.render(scene, camera);
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              isInView = Boolean(entry?.isIntersecting);
              if (isInView) startLoop();
              else stopLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(mount);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ro.disconnect();
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      for (let i = boxes.length - 1; i >= 0; i--) {
        disposeBoxAt(i);
      }
      sharedBoxGeo.dispose();
      bedGeo.dispose();
      railGeo.dispose();
      grooveGeo.dispose();
      claspGeo.dispose();
      neonStripGeo.dispose();
      boltGeo.dispose();
      rollerGeo.dispose();
      ridgeGeo.dispose();
      railMaterial.dispose();
      rollerMaterial.dispose();
      beltBaseMaterial.dispose();
      neonStripMaterial.dispose();
      grooveMat.dispose();
      boltMat.dispose();
      ridgeMat.dispose();
      textureCache.forEach((t) => t.dispose());
      textureCache.clear();

      renderer.dispose();
      if (domEl.parentNode === mount) {
        mount.removeChild(domEl);
      }
      applyThemeRef.current = null;
      resetHandlerRef.current = null;
    };
  }, []);

  const currentCfg = THEMES[activeTheme];
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  const handleSelectTheme = (t: ConveyorTheme) => {
    setActiveTheme(t);
    themeRef.current = t;
    applyThemeRef.current?.(t);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl select-none font-sans ${className}`}
      style={{ height: resolvedHeight, backgroundColor: currentCfg.bgCss }}
    >
      {/* Ambient Glow Layer (Neon Grid) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: currentCfg.ambientGlow ? 1 : 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(0, 240, 255, 0.14) 0%, transparent 52%), radial-gradient(circle at 20% 70%, rgba(139, 92, 246, 0.12) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(56, 189, 248, 0.10) 0%, transparent 45%)",
        }}
      />

      {/* 3D WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y"
      />

      {/* Centered Top Headline & Minimal Eyebrow */}
      {showHeader && (
        <header className="pointer-events-none absolute top-0 right-0 left-0 z-10 flex flex-col items-center justify-center px-4 pt-7 text-center sm:pt-10">
          <span
            className={`mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] transition-colors duration-300 ${
              currentCfg.isLightUI ? "text-stone-500" : "text-white/45"
            }`}
          >
            {eyebrow}
          </span>
          <h2
            className={`text-2xl font-medium leading-tight tracking-tight transition-colors duration-300 sm:text-4xl md:text-5xl ${currentCfg.headlineClass}`}
            style={{ textShadow: currentCfg.headlineShadow }}
          >
            {headline ?? currentCfg.headline}
          </h2>
          <p
            className={`mt-2.5 text-xs font-normal tracking-wide transition-colors duration-300 sm:text-sm ${
              currentCfg.isLightUI ? "text-stone-500" : "text-white/45"
            }`}
          >
            {helperText}
          </p>
        </header>
      )}

      {/* Floating Glassmorphic Bottom Controls Dock */}
      {showControls && (
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex justify-center px-3 sm:bottom-5">
          <div
            className={`pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl shadow-2xl transition-colors duration-300 sm:gap-3 sm:rounded-full sm:px-4 ${
              currentCfg.isLightUI
                ? "border-stone-900/10 bg-white/80 text-stone-900"
                : "border-white/15 bg-neutral-950/75 text-white"
            }`}
          >
            {/* 4 Style Pills */}
            <div
              className={`flex items-center gap-1 rounded-full border p-1 ${
                currentCfg.isLightUI
                  ? "border-stone-900/10 bg-stone-900/5"
                  : "border-white/10 bg-white/5"
              }`}
            >
              {(
                [
                  { id: "kilo", label: "Kilo UI" },
                  { id: "obsidian", label: "Obsidian Mono" },
                  { id: "archival", label: "Archival Paper" },
                  { id: "neon", label: "Neon Grid" },
                ] as const
              ).map((t) => {
                const active = activeTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTheme(t.id)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all cursor-pointer sm:px-3 ${
                      active
                        ? currentCfg.isLightUI
                          ? "bg-stone-900 text-white shadow-sm"
                          : "bg-white text-black shadow-sm"
                        : currentCfg.isLightUI
                        ? "text-stone-600 hover:text-stone-950"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div
              className={`hidden h-5 w-px md:block ${
                currentCfg.isLightUI ? "bg-stone-900/15" : "bg-white/15"
              }`}
            />

            {/* Speed & Strike Force Sliders */}
            <div className="flex items-center gap-3 px-1 sm:gap-4">
              <label className="flex items-center gap-2 text-[11px] font-medium opacity-80">
                <span className="whitespace-nowrap">Speed</span>
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={0.1}
                  value={activeSpeed}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setActiveSpeed(val);
                    speedRef.current = val;
                  }}
                  className="h-1 w-16 cursor-pointer accent-current sm:w-20"
                />
              </label>

              <label className="flex items-center gap-2 text-[11px] font-medium opacity-80">
                <span className="whitespace-nowrap">Strike Force</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={activeForce}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setActiveForce(val);
                    forceRef.current = val;
                  }}
                  className="h-1 w-16 cursor-pointer accent-current sm:w-20"
                />
              </label>
            </div>

            <div
              className={`hidden h-5 w-px sm:block ${
                currentCfg.isLightUI ? "bg-stone-900/15" : "bg-white/15"
              }`}
            />

            {/* Reset & Counter */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => resetHandlerRef.current?.()}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                  currentCfg.isLightUI
                    ? "border-stone-900/15 bg-stone-900/10 hover:bg-stone-900/15"
                    : "border-white/15 bg-white/10 hover:bg-white/20"
                }`}
              >
                Reset
              </button>

              <div
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  currentCfg.isLightUI
                    ? "border-stone-900/10 bg-stone-900/5"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <span className="font-sans font-normal opacity-60">Knocked:</span>
                <span>{knockedCount}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConveyorMarquee;
