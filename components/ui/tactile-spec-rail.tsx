"use client";

import * as React from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";

export type SpecRailTheme = "obsidian" | "archival" | "kraft" | "blueprint";

export interface TactileSpecRailProps {
  theme?: SpecRailTheme;
  strikeForce?: number;
  eyebrow?: string;
  headline?: string;
  helperText?: string;
  showControls?: boolean;
  showHeader?: boolean;
  height?: number | string;
  className?: string;
}

type GlyphType = "spring" | "pendulum" | "grid" | "waves" | "concentric";

interface ModuleSpec {
  index: string;
  name: string;
  shortLines: [string, string];
  size: string;
  api: string;
  hash: string;
  glyph: GlyphType;
}

interface SpecThemeConfig {
  id: SpecRailTheme;
  isLight: boolean;
  bgHex: number;
  bgCss: string;
  tagBg: string;
  tagSideHex: number;
  tagText: string;
  tagSubText: string;
  tagLine: string;
  tagAccent: string;
  tagTextureType: "anodized" | "cotton" | "kraft" | "blueprint";
  tagRoughness: number;
  tagMetalness: number;
  railColor: number;
  railMetalness: number;
  railRoughness: number;
  grommetColor: number;
  lights: {
    hemiSky: number;
    hemiGround: number;
    hemiInt: number;
    keyColor: number;
    keyInt: number;
    rimColor: number;
    rimInt: number;
  };
}

interface TagController {
  index: number;
  mod: ModuleSpec;
  xPos: number;
  group: THREE.Group;
  slabMesh: THREE.Mesh;
  sideMat: THREE.MeshStandardMaterial;
  frontMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
  anchorBody: CANNON.Body;
  body: CANNON.Body;
  constraint: CANNON.PointToPointConstraint;
  lastImpulseAt: number;
  hoverStrength: number;
  flipped: boolean;
}

const MODULES: ModuleSpec[] = [
  {
    index: "01",
    name: "Motion",
    shortLines: ["Spring primitives &", "gesture physics"],
    size: "2.4 kB",
    api: "RK4 Spring Solver",
    hash: "KLO-MTN-01A9",
    glyph: "spring",
  },
  {
    index: "02",
    name: "Physics",
    shortLines: ["Rigid-body &", "pendulum layouts"],
    size: "4.1 kB",
    api: "Constraint & Impulse",
    hash: "KLO-PHY-02F4",
    glyph: "pendulum",
  },
  {
    index: "03",
    name: "Primitives",
    shortLines: ["Unstyled accessible", "core nodes"],
    size: "1.8 kB",
    api: "Composable Slot API",
    hash: "KLO-PRM-03C2",
    glyph: "grid",
  },
  {
    index: "04",
    name: "Shaders",
    shortLines: ["WebGL2 grain &", "fluid surfaces"],
    size: "3.2 kB",
    api: "GLSL Material Graph",
    hash: "KLO-SHD-04E8",
    glyph: "waves",
  },
  {
    index: "05",
    name: "Tokens",
    shortLines: ["Multi-theme design", "variables"],
    size: "0.9 kB",
    api: "Typed Design Graph",
    hash: "KLO-TKN-05B1",
    glyph: "concentric",
  },
];

const THEMES: Record<SpecRailTheme, SpecThemeConfig> = {
  obsidian: {
    id: "obsidian",
    isLight: false,
    bgHex: 0x08080a,
    bgCss: "#08080a",
    tagBg: "#1b1d22",
    tagSideHex: 0x22252c,
    tagText: "#ffffff",
    tagSubText: "#b8bcc7",
    tagLine: "rgba(255, 255, 255, 0.22)",
    tagAccent: "#ff4d2e",
    tagTextureType: "anodized",
    tagRoughness: 0.36,
    tagMetalness: 0.32,
    railColor: 0x9aa0aa,
    railMetalness: 0.88,
    railRoughness: 0.24,
    grommetColor: 0xb4bac4,
    lights: {
      hemiSky: 0xdbe4ff,
      hemiGround: 0x111116,
      hemiInt: 0.8,
      keyColor: 0xffffff,
      keyInt: 2.2,
      rimColor: 0x8ea8ff,
      rimInt: 1.2,
    },
  },
  archival: {
    id: "archival",
    isLight: true,
    bgHex: 0xf3f1ec,
    bgCss: "#f3f1ec",
    tagBg: "#faf9f6",
    tagSideHex: 0xe6e3dc,
    tagText: "#141414",
    tagSubText: "#575550",
    tagLine: "rgba(20, 20, 20, 0.14)",
    tagAccent: "#2563eb",
    tagTextureType: "cotton",
    tagRoughness: 0.86,
    tagMetalness: 0.04,
    railColor: 0x262629,
    railMetalness: 0.78,
    railRoughness: 0.3,
    grommetColor: 0x35353a,
    lights: {
      hemiSky: 0xffffff,
      hemiGround: 0xdcd8cf,
      hemiInt: 1.05,
      keyColor: 0xfffdf8,
      keyInt: 1.35,
      rimColor: 0xbad0ff,
      rimInt: 0.55,
    },
  },
  kraft: {
    id: "kraft",
    isLight: false,
    bgHex: 0x0d0c0b,
    bgCss: "#0d0c0b",
    tagBg: "#c68649",
    tagSideHex: 0xa46a34,
    tagText: "#23150b",
    tagSubText: "#492d18",
    tagLine: "rgba(35, 21, 11, 0.22)",
    tagAccent: "#23150b",
    tagTextureType: "kraft",
    tagRoughness: 0.84,
    tagMetalness: 0.05,
    railColor: 0xd6d9de,
    railMetalness: 0.92,
    railRoughness: 0.18,
    grommetColor: 0xe0e3e8,
    lights: {
      hemiSky: 0xfff2e0,
      hemiGround: 0x1a1410,
      hemiInt: 0.75,
      keyColor: 0xfff3e0,
      keyInt: 1.65,
      rimColor: 0xffd7a8,
      rimInt: 0.85,
    },
  },
  blueprint: {
    id: "blueprint",
    isLight: false,
    bgHex: 0x071326,
    bgCss: "#071326",
    tagBg: "#0f2952",
    tagSideHex: 0x143569,
    tagText: "#e6f1ff",
    tagSubText: "#8fb4e8",
    tagLine: "rgba(230, 241, 255, 0.22)",
    tagAccent: "#60a5fa",
    tagTextureType: "blueprint",
    tagRoughness: 0.38,
    tagMetalness: 0.52,
    railColor: 0xcbd5e1,
    railMetalness: 0.88,
    railRoughness: 0.22,
    grommetColor: 0xdbeafe,
    lights: {
      hemiSky: 0x93c5fd,
      hemiGround: 0x050c1a,
      hemiInt: 0.78,
      keyColor: 0xf0f7ff,
      keyInt: 1.75,
      rimColor: 0x38bdf8,
      rimInt: 1.3,
    },
  },
};

function drawSurfaceGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: SpecThemeConfig
) {
  ctx.fillStyle = theme.tagBg;
  ctx.fillRect(0, 0, w, h);

  if (theme.tagTextureType === "anodized") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.022)";
    for (let y = 0; y < h; y += 3) {
      if (Math.random() > 0.45) {
        ctx.fillRect(0, y, w, 1);
      }
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let i = 0; i < 1200; i++) {
      ctx.fillRect(
        Math.random() * w,
        Math.random() * h,
        14 + Math.random() * 40,
        1
      );
    }
  } else if (theme.tagTextureType === "cotton") {
    ctx.fillStyle = "rgba(20, 20, 20, 0.028)";
    for (let i = 0; i < 2400; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  } else if (theme.tagTextureType === "kraft") {
    ctx.fillStyle = "rgba(55, 28, 10, 0.065)";
    for (let i = 0; i < 1800; i++) {
      ctx.fillRect(
        Math.random() * w,
        Math.random() * h,
        6 + Math.random() * 26,
        2
      );
    }
    ctx.fillStyle = "rgba(255, 232, 200, 0.05)";
    for (let i = 0; i < 900; i++) {
      ctx.fillRect(
        Math.random() * w,
        Math.random() * h,
        4 + Math.random() * 14,
        2
      );
    }
  } else if (theme.tagTextureType === "blueprint") {
    ctx.strokeStyle = "rgba(230, 241, 255, 0.06)";
    ctx.lineWidth = 1.5;
    const step = 64;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = theme.tagLine;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
}

function drawGrommetHoleGraphic(
  ctx: CanvasRenderingContext2D,
  w: number,
  theme: SpecThemeConfig
) {
  const cx = w / 2;
  const cy = 116;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.strokeStyle = theme.tagLine;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = theme.isLight ? "#232326" : "#060608";
  ctx.fill();
  ctx.restore();
}

function drawModuleGlyph(
  ctx: CanvasRenderingContext2D,
  glyphType: GlyphType,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (glyphType === "spring") {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const x = cx - 54 + t * 108;
      const amp = 32 * Math.exp(-t * 2.2);
      const y = cy - Math.sin(t * Math.PI * 5) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (glyphType === "pendulum") {
    ctx.beginPath();
    ctx.arc(cx, cy - 38, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 38);
    ctx.lineTo(cx + 32, cy + 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 32, cy + 24, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy - 38, 70, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();
  } else if (glyphType === "grid") {
    const gap = 30;
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const x = cx + c * gap;
        const y = cy + r * gap;
        if (r === 0 && c === 0) {
          ctx.fillRect(x - 8, y - 8, 16, 16);
        } else {
          ctx.strokeRect(x - 7, y - 7, 14, 14);
        }
      }
    }
  } else if (glyphType === "waves") {
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const x = cx - 48 + t * 96;
        const y =
          cy + row * 22 + Math.sin(t * Math.PI * 2 + row * 0.8) * 9;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (glyphType === "concentric") {
    [14, 28, 42].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
  ctx.restore();
}

export function TactileSpecRail({
  theme = "obsidian",
  strikeForce = 1.2,
  eyebrow = "KILO UI / COMPONENT SPEC RAIL",
  headline = "Tactile interfaces, built to move.",
  helperText = "Sweep across tags to swing · Click any tag to flip",
  showControls = true,
  showHeader = true,
  height = 600,
  className = "",
}: TactileSpecRailProps) {
  const [activeTheme, setActiveTheme] = React.useState<SpecRailTheme>(theme);
  const [activeForce, setActiveForce] = React.useState<number>(strikeForce);
  const [allFlipped, setAllFlipped] = React.useState<boolean>(false);

  const canvasMountRef = React.useRef<HTMLDivElement | null>(null);
  const themeRef = React.useRef<SpecRailTheme>(activeTheme);
  const forceRef = React.useRef<number>(activeForce);
  const applyThemeRef = React.useRef<((t: SpecRailTheme) => void) | null>(null);
  const impulseWaveRef = React.useRef<(() => void) | null>(null);
  const flipAllRef = React.useRef<((flip: boolean) => void) | null>(null);

  React.useEffect(() => {
    setActiveTheme(theme);
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
  }, [theme]);

  React.useEffect(() => {
    setActiveForce(strikeForce);
    forceRef.current = strikeForce;
  }, [strikeForce]);

  React.useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const textureCache = new Map<string, THREE.CanvasTexture>();
    const texScale = mount.clientWidth > 0 && mount.clientWidth < 420 ? 0.5 : 1;
    let maxAniso = 8;

    const getTagFrontTexture = (tKey: SpecRailTheme, mod: ModuleSpec) => {
      const cacheKey = `front-${tKey}-${mod.index}-${texScale}`;
      const existing = textureCache.get(cacheKey);
      if (existing) return existing;

      const cfg = THEMES[tKey];
      const w = 1024;
      const h = 1460;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * texScale);
      canvas.height = Math.round(h * texScale);
      const ctx = canvas.getContext("2d")!;
      if (texScale !== 1) ctx.scale(texScale, texScale);

      drawSurfaceGrain(ctx, w, h, cfg);
      drawGrommetHoleGraphic(ctx, w, cfg);

      const padX = 88;
      ctx.fillStyle = cfg.tagAccent;
      ctx.font = '600 44px "JetBrains Mono", monospace';
      ctx.fillText(mod.index, padX, 248);

      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText("SPEC // 2.4", w - padX, 244);
      ctx.textAlign = "left";

      ctx.fillStyle = cfg.tagLine;
      ctx.fillRect(padX, 286, w - padX * 2, 3);

      ctx.fillStyle = cfg.tagText;
      ctx.font = '600 108px "Inter", sans-serif';
      ctx.fillText(mod.name, padX, 456);

      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '400 42px "Inter", sans-serif';
      ctx.fillText(mod.shortLines[0], padX, 548);
      ctx.fillText(mod.shortLines[1], padX, 606);

      ctx.strokeStyle = cfg.tagLine;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(padX, 710, w - padX * 2, 340);

      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText("FIG." + mod.index, padX + 26, 752);

      drawModuleGlyph(ctx, mod.glyph, w / 2, 892, cfg.tagAccent);

      ctx.fillStyle = cfg.tagLine;
      ctx.fillRect(padX, 1188, w - padX * 2, 3);

      ctx.strokeStyle = cfg.tagLine;
      ctx.lineWidth = 3;
      ctx.strokeRect(padX, 1236, 224, 78);

      ctx.fillStyle = cfg.tagText;
      ctx.font = '600 36px "JetBrains Mono", monospace';
      ctx.fillText(mod.size, padX + 34, 1288);

      ctx.textAlign = "right";
      ctx.fillStyle = cfg.tagText;
      ctx.font = '700 32px "Inter", sans-serif';
      ctx.fillText("KILO UI", w - padX, 1278);
      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText("kiloui.dev", w - padX, 1312);
      ctx.textAlign = "left";

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      textureCache.set(cacheKey, tex);
      return tex;
    };

    const getTagBackTexture = (tKey: SpecRailTheme, mod: ModuleSpec) => {
      const cacheKey = `back-${tKey}-${mod.index}-${texScale}`;
      const existing = textureCache.get(cacheKey);
      if (existing) return existing;

      const cfg = THEMES[tKey];
      const w = 1024;
      const h = 1460;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * texScale);
      canvas.height = Math.round(h * texScale);
      const ctx = canvas.getContext("2d")!;
      if (texScale !== 1) ctx.scale(texScale, texScale);

      drawSurfaceGrain(ctx, w, h, cfg);
      drawGrommetHoleGraphic(ctx, w, cfg);

      const padX = 92;
      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '600 26px "JetBrains Mono", monospace';
      ctx.fillText("TECHNICAL SPEC SHEET", padX, 248);

      ctx.fillStyle = cfg.tagLine;
      ctx.fillRect(padX, 282, w - padX * 2, 3);

      const rows: Array<[string, string]> = [
        ["MODULE", `${mod.index} / ${mod.name.toUpperCase()}`],
        ["VERSION", "v2.4.0-stable"],
        ["HASH", mod.hash],
        ["SIZE", mod.size + " (gzip)"],
        ["ENGINE", mod.api],
      ];

      let y = 370;
      rows.forEach(([k, v]) => {
        ctx.fillStyle = cfg.tagSubText;
        ctx.font = '500 24px "JetBrains Mono", monospace';
        ctx.fillText(k, padX, y);

        ctx.fillStyle = cfg.tagText;
        ctx.font = '600 28px "JetBrains Mono", monospace';
        ctx.textAlign = "right";
        ctx.fillText(v, w - padX, y);
        ctx.textAlign = "left";

        ctx.fillStyle = cfg.tagLine;
        ctx.fillRect(padX, y + 32, w - padX * 2, 2);
        y += 96;
      });

      const barY = 970;
      const barH = 148;
      let bx = padX;
      const pattern = [
        6, 3, 12, 4, 8, 3, 16, 4, 6, 8, 3, 10, 6, 4, 14, 3, 8, 6, 12, 4, 6, 3,
        14, 6, 8, 4, 10, 3, 8, 6,
      ];
      ctx.fillStyle = cfg.tagText;
      for (let i = 0; i < pattern.length; i++) {
        const bw = pattern[i] * 2.1;
        if (bx + bw < w - padX) {
          ctx.fillRect(bx, barY, bw, barH);
        }
        bx += bw + 9;
      }

      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.fillText(mod.hash + " // KILO-SPEC-RAIL", padX, barY + barH + 44);

      ctx.fillStyle = cfg.tagText;
      ctx.font = '700 32px "Inter", sans-serif';
      ctx.fillText("KILO UI", padX, 1316);
      ctx.textAlign = "right";
      ctx.fillStyle = cfg.tagSubText;
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.fillText("kiloui.dev", w - padX, 1316);
      ctx.textAlign = "left";

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      textureCache.set(cacheKey, tex);
      return tex;
    };

    const initCfg = THEMES[themeRef.current];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initCfg.bgHex);

    const wInit = Math.max(mount.clientWidth, 1);
    const hInit = Math.max(mount.clientHeight, 1);
    const initialZ = wInit < 640 ? 20.5 : wInit < 1024 ? 15.0 : 12.8;

    const camera = new THREE.PerspectiveCamera(34, wInit / hInit, 0.1, 120);
    camera.position.set(0, 0.25, initialZ);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(wInit, hInit);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
    renderer.shadowMap.enabled = wInit >= 500;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(
      initCfg.lights.hemiSky,
      initCfg.lights.hemiGround,
      initCfg.lights.hemiInt
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      initCfg.lights.keyColor,
      initCfg.lights.keyInt
    );
    keyLight.position.set(5, 9, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 512;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      initCfg.lights.rimColor,
      initCfg.lights.rimInt
    );
    rimLight.position.set(-8, 4, -7);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.55);
    fillLight.position.set(0, 1.5, 11);
    scene.add(fillLight);

    const world = new CANNON.World();
    world.gravity.set(0, -24, 0);
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const tagPhysMat = new CANNON.Material("tag");
    world.addContactMaterial(
      new CANNON.ContactMaterial(tagPhysMat, tagPhysMat, {
        friction: 0.25,
        restitution: 0.45,
      })
    );

    const TAG_W = 2.35;
    const TAG_H = 3.35;
    const TAG_D = 0.16;
    const TAG_SPACING = 2.68;
    const RAIL_Y = 2.15;
    const GROMMET_OFFSET_Y = TAG_H / 2 + 0.24;

    const railGroup = new THREE.Group();
    scene.add(railGroup);

    const railMat = new THREE.MeshStandardMaterial({
      color: initCfg.railColor,
      metalness: initCfg.railMetalness,
      roughness: initCfg.railRoughness,
    });
    const grommetMat = new THREE.MeshStandardMaterial({
      color: initCfg.grommetColor,
      metalness: 0.9,
      roughness: 0.2,
    });

    const railLength = 15.6;
    const railGeo = new THREE.CylinderGeometry(0.085, 0.085, railLength, 24);
    railGeo.rotateZ(Math.PI / 2);
    const railMesh = new THREE.Mesh(railGeo, railMat);
    railMesh.position.set(0, RAIL_Y, 0);
    railMesh.castShadow = true;
    railMesh.receiveShadow = true;
    railGroup.add(railMesh);

    const bracketGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.34, 20);
    bracketGeo.rotateZ(Math.PI / 2);
    const stemGeo = new THREE.BoxGeometry(0.14, 0.55, 0.14);
    [-railLength / 2 + 0.18, railLength / 2 - 0.18].forEach((bx) => {
      const cap = new THREE.Mesh(bracketGeo, railMat);
      cap.position.set(bx, RAIL_Y, 0);
      railGroup.add(cap);

      const stem = new THREE.Mesh(stemGeo, railMat);
      stem.position.set(bx, RAIL_Y + 0.3, -0.05);
      railGroup.add(stem);
    });

    const collarGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.16, 20);
    collarGeo.rotateZ(Math.PI / 2);

    const tagBoxGeo = new THREE.BoxGeometry(TAG_W, TAG_H, TAG_D);
    const grommetTorusGeo = new THREE.TorusGeometry(0.19, 0.036, 14, 28);
    grommetTorusGeo.rotateY(Math.PI / 2);

    const tags: TagController[] = [];

    MODULES.forEach((mod, i) => {
      const xPos = (i - 2) * TAG_SPACING;

      const collar = new THREE.Mesh(collarGeo, grommetMat);
      collar.position.set(xPos, RAIL_Y, 0);
      railGroup.add(collar);

      const sideMat = new THREE.MeshStandardMaterial({
        color: initCfg.tagSideHex,
        roughness: initCfg.tagRoughness,
        metalness: initCfg.tagMetalness,
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: getTagFrontTexture(themeRef.current, mod),
        roughness: initCfg.tagRoughness,
        metalness: initCfg.tagMetalness,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: getTagBackTexture(themeRef.current, mod),
        roughness: initCfg.tagRoughness,
        metalness: initCfg.tagMetalness,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
      });

      const group = new THREE.Group();
      const slabMesh = new THREE.Mesh(tagBoxGeo, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        frontMat,
        backMat,
      ]);
      slabMesh.castShadow = true;
      slabMesh.receiveShadow = true;
      group.add(slabMesh);

      const ringMesh = new THREE.Mesh(grommetTorusGeo, grommetMat);
      ringMesh.position.set(0, TAG_H / 2 + 0.12, 0);
      group.add(ringMesh);

      const startY = RAIL_Y - GROMMET_OFFSET_Y;
      group.position.set(xPos, startY, 0);
      scene.add(group);

      const anchorBody = new CANNON.Body({
        mass: 0,
        position: new CANNON.Vec3(xPos, RAIL_Y, 0),
      });
      world.addBody(anchorBody);

      const body = new CANNON.Body({
        mass: 2.4,
        material: tagPhysMat,
        shape: new CANNON.Box(
          new CANNON.Vec3(TAG_W / 2, TAG_H / 2, TAG_D / 2)
        ),
        position: new CANNON.Vec3(xPos, startY, 0),
        linearDamping: 0.22,
        angularDamping: 0.28,
      });
      world.addBody(body);

      const constraint = new CANNON.PointToPointConstraint(
        body,
        new CANNON.Vec3(0, GROMMET_OFFSET_Y, 0),
        anchorBody,
        new CANNON.Vec3(0, 0, 0)
      );
      world.addConstraint(constraint);

      const tagObj: TagController = {
        index: i,
        mod,
        xPos,
        group,
        slabMesh,
        sideMat,
        frontMat,
        backMat,
        anchorBody,
        body,
        constraint,
        lastImpulseAt: 0,
        hoverStrength: 0,
        flipped: false,
      };
      slabMesh.userData.tagObj = tagObj;
      tags.push(tagObj);
    });

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let hoveredTag: TagController | null = null;

    const pointerState = {
      x: 0,
      y: 0,
      smoothVx: 0,
      smoothVy: 0,
      active: false,
      downX: 0,
      downY: 0,
      downTime: 0,
      downTag: null as TagController | null,
    };

    const getHitTag = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(
        tags.map((t) => t.slabMesh),
        false
      );
      return hits.length > 0 ? hits[0] : null;
    };

    const flipTag = (tagObj: TagController, nextFlipped?: boolean) => {
      tagObj.flipped =
        nextFlipped !== undefined ? nextFlipped : !tagObj.flipped;
      const dir = tagObj.flipped ? 1 : -1;
      tagObj.body.angularVelocity.y += dir * 7.5;
      tagObj.body.applyImpulse(
        new CANNON.Vec3(0, 0, -1.2 * forceRef.current),
        new CANNON.Vec3(0, -0.5, 0)
      );
    };

    const domEl = renderer.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (pointerState.active) {
        const dx = e.clientX - pointerState.x;
        const dy = e.clientY - pointerState.y;
        pointerState.smoothVx = pointerState.smoothVx * 0.55 + dx * 0.45;
        pointerState.smoothVy = pointerState.smoothVy * 0.55 + dy * 0.45;
      }
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;

      const hit = getHitTag(e.clientX, e.clientY);
      if (hit) {
        const tagObj = hit.object.userData.tagObj as TagController;
        hoveredTag = tagObj;
        mount.style.cursor = "pointer";

        const speed = Math.hypot(pointerState.smoothVx, pointerState.smoothVy);
        const now = performance.now();
        if (speed > 2.2 && now - tagObj.lastImpulseAt > 45) {
          tagObj.lastImpulseAt = now;
          const clampedVx = Math.max(-36, Math.min(36, pointerState.smoothVx));
          const lateralImpulse = clampedVx * 0.24 * forceRef.current;
          const depthImpulse =
            -Math.min(6.5, speed * 0.14) * forceRef.current;
          const impulse = new CANNON.Vec3(lateralImpulse, 0, depthImpulse);
          const worldHit = new CANNON.Vec3(
            hit.point.x,
            hit.point.y,
            hit.point.z
          );
          const localPoint = new CANNON.Vec3();
          tagObj.body.pointToLocalFrame(worldHit, localPoint);
          tagObj.body.applyImpulse(impulse, localPoint);
        }
      } else {
        hoveredTag = null;
        mount.style.cursor = "default";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerState.downX = e.clientX;
      pointerState.downY = e.clientY;
      pointerState.downTime = performance.now();
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;

      const hit = getHitTag(e.clientX, e.clientY);
      pointerState.downTag = hit
        ? (hit.object.userData.tagObj as TagController)
        : null;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerState.downX,
        e.clientY - pointerState.downY
      );
      const elapsed = performance.now() - pointerState.downTime;
      if (dist < 10 && elapsed < 360 && pointerState.downTag) {
        flipTag(pointerState.downTag);
      }
      pointerState.downTag = null;
    };

    const onPointerLeave = () => {
      pointerState.active = false;
      hoveredTag = null;
      mount.style.cursor = "default";
    };

    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const applyThemeToScene = (tKey: SpecRailTheme) => {
      const cfg = THEMES[tKey];
      if (!cfg) return;
      scene.background = new THREE.Color(cfg.bgHex);

      hemiLight.color.setHex(cfg.lights.hemiSky);
      hemiLight.groundColor.setHex(cfg.lights.hemiGround);
      hemiLight.intensity = cfg.lights.hemiInt;
      keyLight.color.setHex(cfg.lights.keyColor);
      keyLight.intensity = cfg.lights.keyInt;
      rimLight.color.setHex(cfg.lights.rimColor);
      rimLight.intensity = cfg.lights.rimInt;

      railMat.color.setHex(cfg.railColor);
      railMat.metalness = cfg.railMetalness;
      railMat.roughness = cfg.railRoughness;
      grommetMat.color.setHex(cfg.grommetColor);

      tags.forEach((t) => {
        t.sideMat.color.setHex(cfg.tagSideHex);
        t.sideMat.roughness = cfg.tagRoughness;
        t.sideMat.metalness = cfg.tagMetalness;

        t.frontMat.map = getTagFrontTexture(tKey, t.mod);
        t.frontMat.roughness = cfg.tagRoughness;
        t.frontMat.metalness = cfg.tagMetalness;
        t.frontMat.needsUpdate = true;

        t.backMat.map = getTagBackTexture(tKey, t.mod);
        t.backMat.roughness = cfg.tagRoughness;
        t.backMat.metalness = cfg.tagMetalness;
        t.backMat.needsUpdate = true;
      });
    };

    const timers: Array<ReturnType<typeof setTimeout>> = [];
    applyThemeRef.current = applyThemeToScene;
    impulseWaveRef.current = () => {
      tags.forEach((t, idx) => {
        const timer = setTimeout(() => {
          const force = (5.4 + idx * 0.25) * forceRef.current;
          t.body.applyImpulse(
            new CANNON.Vec3(force, 0, -2.2 * forceRef.current),
            new CANNON.Vec3(0, -0.7, 0)
          );
        }, idx * 85);
        timers.push(timer);
      });
    };
    flipAllRef.current = (flip: boolean) => {
      tags.forEach((t, idx) => {
        const timer = setTimeout(() => {
          flipTag(t, flip);
        }, idx * 65);
        timers.push(timer);
      });
    };

    const handleResize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      if (w < 640) camera.position.z = 20.5;
      else if (w < 1024) camera.position.z = 15.0;
      else camera.position.z = 12.8;
      camera.position.y = 0.25;
      camera.lookAt(0, -0.05, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(mount);

    const tmpEuler = new THREE.Euler(0, 0, 0, "YXZ");
    const tmpQuat = new THREE.Quaternion();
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
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      for (let i = 0; i < tags.length; i++) {
        const t = tags[i];
        tmpQuat.set(
          t.body.quaternion.x,
          t.body.quaternion.y,
          t.body.quaternion.z,
          t.body.quaternion.w
        );
        tmpEuler.setFromQuaternion(tmpQuat, "YXZ");
        const targetYaw = t.flipped ? Math.PI : 0;
        const deltaYaw = Math.atan2(
          Math.sin(tmpEuler.y - targetYaw),
          Math.cos(tmpEuler.y - targetYaw)
        );
        t.body.torque.y += -12.0 * deltaYaw - 2.6 * t.body.angularVelocity.y;
      }

      world.step(1 / 60, dt, 3);

      const isLight = THEMES[themeRef.current].isLight;
      for (let i = 0; i < tags.length; i++) {
        const t = tags[i];
        t.group.position.set(
          t.body.position.x,
          t.body.position.y,
          t.body.position.z
        );
        t.group.quaternion.set(
          t.body.quaternion.x,
          t.body.quaternion.y,
          t.body.quaternion.z,
          t.body.quaternion.w
        );

        const targetHover = hoveredTag === t ? 1 : 0;
        t.hoverStrength = THREE.MathUtils.lerp(
          t.hoverStrength,
          targetHover,
          0.18
        );
        const sheenHex = isLight ? 0x2563eb : 0xffffff;
        t.frontMat.emissive.setHex(sheenHex);
        t.backMat.emissive.setHex(sheenHex);
        t.frontMat.emissiveIntensity = !t.flipped
          ? t.hoverStrength * 0.065
          : 0;
        t.backMat.emissiveIntensity = t.flipped
          ? t.hoverStrength * 0.065
          : 0;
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
      timers.forEach((tm) => clearTimeout(tm));
      ro.disconnect();
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      tags.forEach((t) => {
        t.sideMat.dispose();
        t.frontMat.dispose();
        t.backMat.dispose();
      });
      tagBoxGeo.dispose();
      grommetTorusGeo.dispose();
      railGeo.dispose();
      bracketGeo.dispose();
      stemGeo.dispose();
      collarGeo.dispose();
      railMat.dispose();
      grommetMat.dispose();
      textureCache.forEach((tx) => tx.dispose());
      textureCache.clear();

      renderer.dispose();
      if (domEl.parentNode === mount) {
        mount.removeChild(domEl);
      }
      applyThemeRef.current = null;
      impulseWaveRef.current = null;
      flipAllRef.current = null;
    };
  }, []);

  const currentCfg = THEMES[activeTheme];
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  const handleSelectTheme = (t: SpecRailTheme) => {
    setActiveTheme(t);
    themeRef.current = t;
    applyThemeRef.current?.(t);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl select-none font-sans ${className}`}
      style={{ height: resolvedHeight, backgroundColor: currentCfg.bgCss }}
    >
      {/* 3D WebGL Canvas */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full touch-pan-y"
      />

      {/* Minimalist Top-Center Architectural Header */}
      {showHeader && (
        <header
          className={`pointer-events-none absolute top-0 right-0 left-0 z-10 flex flex-col items-center justify-center px-4 pt-6 text-center transition-colors duration-300 sm:pt-8 ${
            currentCfg.isLight ? "text-[#141414]" : "text-white"
          }`}
        >
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] opacity-50 sm:text-[11px]">
            {eyebrow}
          </span>
          <h2 className="mt-1.5 text-xl font-medium leading-tight tracking-tight sm:text-3xl md:text-4xl">
            {headline}
          </h2>
          <p className="mt-1.5 text-[11px] font-normal tracking-wide opacity-45 sm:text-xs">
            {helperText}
          </p>
        </header>
      )}

      {/* Minimalist Floating Bottom Dock */}
      {showControls && (
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex justify-center px-3 sm:bottom-5">
          <div
            className={`pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl shadow-2xl transition-colors duration-300 sm:gap-3 sm:rounded-full sm:px-4 ${
              currentCfg.isLight
                ? "border-black/10 bg-white/82 text-[#141414]"
                : "border-white/12 bg-[#111215]/80 text-white"
            }`}
          >
            {/* 4 Theme Switcher Buttons */}
            <div className="flex items-center gap-1 rounded-full border border-current/10 p-0.5">
              {(
                [
                  { id: "obsidian", label: "Obsidian" },
                  { id: "archival", label: "Archival" },
                  { id: "kraft", label: "Kraft" },
                  { id: "blueprint", label: "Blueprint" },
                ] as const
              ).map((t) => {
                const active = activeTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTheme(t.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer sm:px-3 sm:text-xs ${
                      active
                        ? currentCfg.isLight
                          ? "bg-[#141414] text-white"
                          : "bg-white text-black"
                        : "opacity-65 hover:opacity-100"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden h-4 w-px bg-current opacity-15 sm:block" />

            <button
              type="button"
              onClick={() => impulseWaveRef.current?.()}
              className="rounded-full border border-current/15 px-3 py-1 text-[11px] font-medium transition-all hover:bg-current/10 active:scale-95 cursor-pointer sm:text-xs"
              title="Trigger a domino wave across all 5 tags"
            >
              Impulse
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !allFlipped;
                setAllFlipped(next);
                flipAllRef.current?.(next);
              }}
              className="rounded-full border border-current/15 px-3 py-1 text-[11px] font-medium transition-all hover:bg-current/10 active:scale-95 cursor-pointer sm:text-xs"
              title="Flip all 5 spec tags"
            >
              {allFlipped ? "Front" : "Flip All"}
            </button>

            <label className="flex items-center gap-2 px-1 text-[11px] font-medium opacity-75">
              <span>Force</span>
              <input
                type="range"
                min={0.4}
                max={2.4}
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
        </div>
      )}
    </div>
  );
}

export default TactileSpecRail;
