"use client";

import * as React from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";

export type CommandDeckTheme = "obsidian" | "archival" | "kraft" | "blueprint";

export interface TactileCommandDeckProps {
  theme?: CommandDeckTheme;
  eyebrow?: string;
  headline?: string;
  helperText?: string;
  showControls?: boolean;
  showHeader?: boolean;
  height?: number | string;
  className?: string;
}

type PrimitiveIconType =
  | "motion"
  | "shader"
  | "dock"
  | "dial"
  | "bento"
  | "glass"
  | "cursor"
  | "sheet"
  | "tokens";

interface PrimitiveSpec {
  key: string;
  index: string;
  name: string;
  cli: string;
  size: string;
  row: number;
  col: number;
  icon: PrimitiveIconType;
  isAccent?: boolean;
}

interface DeckThemeConfig {
  id: CommandDeckTheme;
  isLight: boolean;
  bgHex: number;
  bgCss: string;
  chassisHex: number;
  chassisRough: number;
  chassisMetal: number;
  plateHex: number;
  screwHex: number;
  capBg: string;
  capSideHex: number;
  capLegend: string;
  capSub: string;
  accentBg: string;
  accentSideHex: number;
  accentLegend: string;
  accentSub: string;
  stemHex: number;
  ledHex: number;
  accentCss: string;
  badgeBg: string;
  badgeText: string;
  capRough: number;
  capMetal: number;
  gridOverlay: boolean;
  lights: {
    hemiSky: number;
    hemiGnd: number;
    hemiInt: number;
    keyInt: number;
    rimHex: number;
    rimInt: number;
  };
}

interface KeycapController {
  idx: number;
  prim: PrimitiveSpec;
  homePos: CANNON.Vec3;
  mesh: THREE.Mesh;
  sideMat: THREE.MeshStandardMaterial;
  topMat: THREE.MeshStandardMaterial;
  body: CANNON.Body;
  state: "docked" | "popped" | "homing";
  hoverPoint: THREE.Vector3 | null;
  hoverStrength: number;
}

const PRIMITIVES: PrimitiveSpec[] = [
  { key: "Q", index: "01", name: "Motion", cli: "npx kiloui add motion", size: "4.2 kB", row: 0, col: 0, icon: "motion" },
  { key: "W", index: "02", name: "Shader", cli: "npx kiloui add shader", size: "6.8 kB", row: 0, col: 1, icon: "shader" },
  { key: "E", index: "03", name: "Dock", cli: "npx kiloui add dock", size: "2.9 kB", row: 0, col: 2, icon: "dock" },
  { key: "A", index: "04", name: "Dial", cli: "npx kiloui add dial", size: "3.4 kB", row: 1, col: 0, icon: "dial" },
  { key: "S", index: "05", name: "Bento", cli: "npx kiloui add bento", size: "3.1 kB", row: 1, col: 1, icon: "bento", isAccent: true },
  { key: "D", index: "06", name: "Glass", cli: "npx kiloui add glass", size: "2.1 kB", row: 1, col: 2, icon: "glass" },
  { key: "Z", index: "07", name: "Cursor", cli: "npx kiloui add cursor", size: "5.0 kB", row: 2, col: 0, icon: "cursor" },
  { key: "X", index: "08", name: "Sheet", cli: "npx kiloui add sheet", size: "3.7 kB", row: 2, col: 1, icon: "sheet" },
  { key: "C", index: "09", name: "Tokens", cli: "npx kiloui add tokens", size: "1.4 kB", row: 2, col: 2, icon: "tokens" },
];

const THEMES: Record<CommandDeckTheme, DeckThemeConfig> = {
  obsidian: {
    id: "obsidian",
    isLight: false,
    bgHex: 0x070709,
    bgCss: "#070709",
    chassisHex: 0x141418,
    chassisRough: 0.42,
    chassisMetal: 0.55,
    plateHex: 0x0a0a0d,
    screwHex: 0x3b3b44,
    capBg: "#1f1f25",
    capSideHex: 0x1a1a20,
    capLegend: "#f4f4f6",
    capSub: "#8e8e98",
    accentBg: "#ff5e1a",
    accentSideHex: 0xd9480f,
    accentLegend: "#ffffff",
    accentSub: "rgba(255,255,255,0.78)",
    stemHex: 0xff5e1a,
    ledHex: 0xff5e1a,
    accentCss: "#ff5e1a",
    badgeBg: "#141418",
    badgeText: "rgba(255,255,255,0.42)",
    capRough: 0.48,
    capMetal: 0.12,
    gridOverlay: false,
    lights: { hemiSky: 0xdbe4ff, hemiGnd: 0x111116, hemiInt: 0.65, keyInt: 1.75, rimHex: 0x8ea8ff, rimInt: 0.9 },
  },
  archival: {
    id: "archival",
    isLight: true,
    bgHex: 0xeceae4,
    bgCss: "#eceae4",
    chassisHex: 0xd8d5cc,
    chassisRough: 0.36,
    chassisMetal: 0.42,
    plateHex: 0x262629,
    screwHex: 0x78756e,
    capBg: "#f7f6f2",
    capSideHex: 0xe4e2da,
    capLegend: "#1a1a1d",
    capSub: "#6b6a65",
    accentBg: "#e84e1b",
    accentSideHex: 0xc43c10,
    accentLegend: "#ffffff",
    accentSub: "rgba(255,255,255,0.82)",
    stemHex: 0xe84e1b,
    ledHex: 0xe84e1b,
    accentCss: "#e84e1b",
    badgeBg: "#d8d5cc",
    badgeText: "rgba(26,26,29,0.52)",
    capRough: 0.58,
    capMetal: 0.04,
    gridOverlay: false,
    lights: { hemiSky: 0xffffff, hemiGnd: 0xd2cfc6, hemiInt: 0.98, keyInt: 1.35, rimHex: 0xc7d2fe, rimInt: 0.45 },
  },
  kraft: {
    id: "kraft",
    isLight: false,
    bgHex: 0x0c0a08,
    bgCss: "#0c0a08",
    chassisHex: 0x1d1712,
    chassisRough: 0.52,
    chassisMetal: 0.45,
    plateHex: 0x0f0b08,
    screwHex: 0x6b533e,
    capBg: "#c88a55",
    capSideHex: 0xa66d3c,
    capLegend: "#23170d",
    capSub: "#4a311d",
    accentBg: "#f5e6d3",
    accentSideHex: 0xdcc7ad,
    accentLegend: "#23170d",
    accentSub: "#5c4028",
    stemHex: 0xf5e6d3,
    ledHex: 0xf5e6d3,
    accentCss: "#f5e6d3",
    badgeBg: "#1d1712",
    badgeText: "rgba(245,230,211,0.45)",
    capRough: 0.72,
    capMetal: 0.06,
    gridOverlay: false,
    lights: { hemiSky: 0xfff0db, hemiGnd: 0x1a120b, hemiInt: 0.7, keyInt: 1.65, rimHex: 0xffcfa0, rimInt: 0.75 },
  },
  blueprint: {
    id: "blueprint",
    isLight: false,
    bgHex: 0x060d1a,
    bgCss: "#060d1a",
    chassisHex: 0x0d1b33,
    chassisRough: 0.38,
    chassisMetal: 0.58,
    plateHex: 0x071021,
    screwHex: 0x38bdf8,
    capBg: "#122647",
    capSideHex: 0x0e1f3b,
    capLegend: "#38bdf8",
    capSub: "#7dd3fc",
    accentBg: "#e0f2fe",
    accentSideHex: 0x7dd3fc,
    accentLegend: "#060d1a",
    accentSub: "#0c4a6e",
    stemHex: 0x38bdf8,
    ledHex: 0x38bdf8,
    accentCss: "#38bdf8",
    badgeBg: "#0d1b33",
    badgeText: "rgba(56,189,248,0.65)",
    capRough: 0.42,
    capMetal: 0.25,
    gridOverlay: true,
    lights: { hemiSky: 0x93c5fd, hemiGnd: 0x040914, hemiInt: 0.75, keyInt: 1.65, rimHex: 0x38bdf8, rimInt: 1.25 },
  },
};

function drawPrimitiveIcon(
  ctx: CanvasRenderingContext2D,
  iconType: PrimitiveIconType,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (iconType === "motion") {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = cx - 72 + t * 144;
      const y = cy - Math.sin(t * Math.PI * 4.5) * 44 * Math.exp(-t * 1.8);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (iconType === "shader") {
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const x = cx - 64 + t * 128;
        const y = cy + r * 30 + Math.sin(t * Math.PI * 2 + r * 0.9) * 12;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (iconType === "dock") {
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(cx - 76, cy - 26, 152, 52, 26);
    } else {
      ctx.rect(cx - 76, cy - 26, 152, 52);
    }
    ctx.stroke();
    [-38, 0, 38].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(cx + dx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (iconType === "dial") {
    ctx.beginPath();
    ctx.arc(cx, cy, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 34, cy - 34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === "bento") {
    ctx.strokeRect(cx - 64, cy - 58, 56, 116);
    ctx.strokeRect(cx + 8, cy - 58, 56, 50);
    ctx.strokeRect(cx + 8, cy + 8, 56, 50);
  } else if (iconType === "glass") {
    ctx.strokeRect(cx - 58, cy - 48, 76, 76);
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 10);
    ctx.lineTo(cx + 58, cy - 10);
    ctx.lineTo(cx + 58, cy + 56);
    ctx.lineTo(cx - 18, cy + 56);
    ctx.closePath();
    ctx.stroke();
  } else if (iconType === "cursor") {
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy - 54);
    ctx.lineTo(cx + 50, cy + 4);
    ctx.lineTo(cx + 2, cy + 12);
    ctx.lineTo(cx - 18, cy + 56);
    ctx.closePath();
    ctx.stroke();
  } else if (iconType === "sheet") {
    ctx.strokeRect(cx - 64, cy - 54, 128, 108);
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - 54);
    ctx.lineTo(cx + 10, cy + 54);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy - 16);
    ctx.lineTo(cx + 46, cy - 16);
    ctx.moveTo(cx + 28, cy + 12);
    ctx.lineTo(cx + 46, cy + 12);
    ctx.stroke();
  } else if (iconType === "tokens") {
    [18, 40, 62].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
  ctx.restore();
}

function createSculptedKeycapGeometry(w: number, h: number, d: number) {
  const geo = new THREE.BoxGeometry(w, h, d, 1, 1, 1);
  const pos = geo.attributes.position;
  const taper = 0.86;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0) {
      pos.setX(i, pos.getX(i) * taper);
      pos.setZ(i, pos.getZ(i) * taper);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function TactileCommandDeck({
  theme = "obsidian",
  eyebrow = "KILO UI / PRIMITIVES",
  headline = "Tactile Command Deck.",
  helperText = "Press keys Q–C, click to trigger, or pop caps.",
  showControls = true,
  showHeader = true,
  height = 580,
  className = "",
}: TactileCommandDeckProps) {
  const [activeTheme, setActiveTheme] = React.useState<CommandDeckTheme>(theme);
  const [isAnyPopped, setIsAnyPopped] = React.useState<boolean>(false);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasMountRef = React.useRef<HTMLDivElement | null>(null);
  const themeRef = React.useRef<CommandDeckTheme>(activeTheme);
  const isHoveredRef = React.useRef<boolean>(false);
  const applyThemeRef = React.useRef<((t: CommandDeckTheme) => void) | null>(null);
  const rippleRef = React.useRef<(() => void) | null>(null);
  const popToggleRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    setActiveTheme(theme);
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
  }, [theme]);

  React.useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const textureCache = new Map<string, THREE.CanvasTexture>();
    let maxAniso = 8;

    const getKeycapTopTexture = (tKey: CommandDeckTheme, prim: PrimitiveSpec) => {
      const cacheKey = `cap-${tKey}-${prim.key}`;
      const existing = textureCache.get(cacheKey);
      if (existing) return existing;

      const cfg = THEMES[tKey];
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;

      const isAccent = Boolean(prim.isAccent);
      const bg = isAccent ? cfg.accentBg : cfg.capBg;
      const fg = isAccent ? cfg.accentLegend : cfg.capLegend;
      const sub = isAccent ? cfg.accentSub : cfg.capSub;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = isAccent ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.02)";
      for (let i = 0; i < 900; i++) {
        ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
      }

      if (cfg.gridOverlay) {
        ctx.strokeStyle = isAccent ? "rgba(6,13,26,0.12)" : "rgba(56,189,248,0.12)";
        ctx.lineWidth = 2;
        for (let g = 64; g < size; g += 64) {
          ctx.beginPath();
          ctx.moveTo(g, 0);
          ctx.lineTo(g, size);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, g);
          ctx.lineTo(size, g);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = isAccent ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, size - 48, size - 48);

      ctx.fillStyle = fg;
      ctx.font = '700 58px "JetBrains Mono", monospace';
      ctx.fillText(prim.key, 54, 102);

      drawPrimitiveIcon(ctx, prim.icon, size / 2, size / 2 - 4, fg);

      ctx.fillStyle = fg;
      ctx.font = '500 44px "Inter", sans-serif';
      ctx.fillText(prim.name, 54, size - 54);

      ctx.fillStyle = sub;
      ctx.font = '600 34px "JetBrains Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText(prim.index, size - 54, size - 56);
      ctx.textAlign = "left";

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      textureCache.set(cacheKey, tex);
      return tex;
    };

    const getChassisBadgeTexture = (tKey: CommandDeckTheme) => {
      const cacheKey = `badge-${tKey}`;
      const existing = textureCache.get(cacheKey);
      if (existing) return existing;

      const cfg = THEMES[tKey];
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 96;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = cfg.badgeBg;
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = cfg.badgeText;
      ctx.font = '600 34px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("KILO // 09", 256, 50);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      textureCache.set(cacheKey, tex);
      return tex;
    };

    const initCfg = THEMES[themeRef.current];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initCfg.bgHex);

    const wInit = Math.max(mount.clientWidth, 1);
    const hInit = Math.max(mount.clientHeight, 1);

    const camera = new THREE.PerspectiveCamera(32, wInit / hInit, 0.1, 100);
    const baseCamPos = new THREE.Vector3(
      0,
      wInit < 640 ? 9.6 : wInit < 1024 ? 8.1 : 7.2,
      wInit < 640 ? 10.8 : wInit < 1024 ? 8.8 : 7.8
    );
    const camLookTarget = new THREE.Vector3(0, -0.35, 0.2);
    camera.position.copy(baseCamPos);
    camera.lookAt(camLookTarget);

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
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(
      initCfg.lights.hemiSky,
      initCfg.lights.hemiGnd,
      initCfg.lights.hemiInt
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, initCfg.lights.keyInt);
    keyLight.position.set(5.5, 11, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      initCfg.lights.rimHex,
      initCfg.lights.rimInt
    );
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const FLOOR_Y = -1.6;
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.38 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = FLOOR_Y;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const world = new CANNON.World();
    world.gravity.set(0, -24, 0);
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const capPhysMat = new CANNON.Material("cap");
    const chassisPhysMat = new CANNON.Material("chassis");
    world.addContactMaterial(
      new CANNON.ContactMaterial(capPhysMat, capPhysMat, {
        friction: 0.32,
        restitution: 0.35,
      })
    );
    world.addContactMaterial(
      new CANNON.ContactMaterial(capPhysMat, chassisPhysMat, {
        friction: 0.42,
        restitution: 0.28,
      })
    );

    const floorBody = new CANNON.Body({
      mass: 0,
      material: chassisPhysMat,
      shape: new CANNON.Plane(),
    });
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    floorBody.position.set(0, FLOOR_Y, 0);
    world.addBody(floorBody);

    const DECK_W = 5.4;
    const DECK_D = 5.65;
    const DECK_BOTTOM_Y = FLOOR_Y;
    const PLATE_Y = DECK_BOTTOM_Y + 0.72;
    const KEY_SPACING = 1.48;
    const CAP_W = 1.28;
    const CAP_H = 0.62;
    const CAP_D = 1.28;
    const HOME_Y = PLATE_Y + 0.46;
    const MIN_DOCKED_Y = PLATE_Y + CAP_H / 2 + 0.04;

    const chassisGroup = new THREE.Group();
    scene.add(chassisGroup);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: initCfg.chassisHex,
      roughness: initCfg.chassisRough,
      metalness: initCfg.chassisMetal,
    });
    const plateMat = new THREE.MeshStandardMaterial({
      color: initCfg.plateHex,
      roughness: 0.7,
      metalness: 0.25,
    });
    const screwMat = new THREE.MeshStandardMaterial({
      color: initCfg.screwHex,
      roughness: 0.32,
      metalness: 0.85,
    });
    const stemMat = new THREE.MeshStandardMaterial({
      color: initCfg.stemHex,
      roughness: 0.35,
      metalness: 0.15,
    });
    const switchHousingMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      roughness: 0.6,
      metalness: 0.2,
    });
    const ledMat = new THREE.MeshStandardMaterial({
      color: initCfg.ledHex,
      emissive: new THREE.Color(initCfg.ledHex),
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.1,
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: getChassisBadgeTexture(themeRef.current),
      roughness: 0.45,
      metalness: 0.4,
    });

    const disposables: Array<{ dispose: () => void }> = [];

    const baseGeo = new THREE.BoxGeometry(DECK_W, PLATE_Y - DECK_BOTTOM_Y, DECK_D);
    disposables.push(baseGeo);
    const baseBlock = new THREE.Mesh(baseGeo, chassisMat);
    baseBlock.position.set(0, DECK_BOTTOM_Y + (PLATE_Y - DECK_BOTTOM_Y) / 2, 0);
    baseBlock.castShadow = true;
    baseBlock.receiveShadow = true;
    chassisGroup.add(baseBlock);

    const innerW = KEY_SPACING * 3 + 0.12;
    const innerD = KEY_SPACING * 3 + 0.12;
    const plateGeo = new THREE.BoxGeometry(innerW, 0.04, innerD);
    disposables.push(plateGeo);
    const plateMesh = new THREE.Mesh(plateGeo, plateMat);
    plateMesh.position.set(0, PLATE_Y + 0.01, -0.05);
    plateMesh.receiveShadow = true;
    chassisGroup.add(plateMesh);

    const wallH = 0.44;
    const wallY = PLATE_Y + wallH / 2;
    const sideWallW = (DECK_W - innerW) / 2;
    const frontWallD = (DECK_D - innerD) / 2 + 0.05;
    const backWallD = (DECK_D - innerD) / 2 - 0.05;

    const wallSpecs = [
      { w: DECK_W, h: wallH, d: backWallD, x: 0, y: wallY, z: -(innerD / 2 + backWallD / 2) - 0.05 },
      { w: DECK_W, h: wallH, d: frontWallD, x: 0, y: wallY, z: innerD / 2 + frontWallD / 2 - 0.05 },
      { w: sideWallW, h: wallH, d: innerD, x: -(innerW / 2 + sideWallW / 2), y: wallY, z: -0.05 },
      { w: sideWallW, h: wallH, d: innerD, x: innerW / 2 + sideWallW / 2, y: wallY, z: -0.05 },
    ];

    wallSpecs.forEach((ws) => {
      const wg = new THREE.BoxGeometry(ws.w, ws.h, ws.d);
      disposables.push(wg);
      const m = new THREE.Mesh(wg, chassisMat);
      m.position.set(ws.x, ws.y, ws.z);
      m.castShadow = true;
      m.receiveShadow = true;
      chassisGroup.add(m);
    });

    const chassisBody = new CANNON.Body({ mass: 0, material: chassisPhysMat });
    chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(DECK_W / 2, (PLATE_Y - DECK_BOTTOM_Y) / 2, DECK_D / 2)),
      new CANNON.Vec3(0, DECK_BOTTOM_Y + (PLATE_Y - DECK_BOTTOM_Y) / 2, 0)
    );
    wallSpecs.forEach((ws) => {
      chassisBody.addShape(
        new CANNON.Box(new CANNON.Vec3(ws.w / 2, ws.h / 2, ws.d / 2)),
        new CANNON.Vec3(ws.x, ws.y, ws.z)
      );
    });
    world.addBody(chassisBody);

    const screwGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.03, 6);
    disposables.push(screwGeo);
    const bezelTopY = PLATE_Y + wallH;
    [
      [-DECK_W / 2 + 0.22, -DECK_D / 2 + 0.22],
      [DECK_W / 2 - 0.22, -DECK_D / 2 + 0.22],
      [-DECK_W / 2 + 0.22, DECK_D / 2 - 0.22],
      [DECK_W / 2 - 0.22, DECK_D / 2 - 0.22],
    ].forEach(([sx, sz]) => {
      const screw = new THREE.Mesh(screwGeo, screwMat);
      screw.position.set(sx, bezelTopY + 0.008, sz);
      chassisGroup.add(screw);
    });

    const badgeGeo = new THREE.PlaneGeometry(1.3, 0.24);
    disposables.push(badgeGeo);
    const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
    badgeMesh.rotation.x = -Math.PI / 2;
    badgeMesh.position.set(0, bezelTopY + 0.004, DECK_D / 2 - 0.26);
    chassisGroup.add(badgeMesh);

    const ledGeo = new THREE.BoxGeometry(0.58, 0.035, 0.075);
    disposables.push(ledGeo);
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(DECK_W / 2 - 0.92, bezelTopY + 0.008, -DECK_D / 2 + 0.22);
    chassisGroup.add(ledMesh);

    const sculptedCapGeo = createSculptedKeycapGeometry(CAP_W, CAP_H, CAP_D);
    const stemHousingGeo = new THREE.BoxGeometry(0.56, 0.14, 0.56);
    const stemBarXGeo = new THREE.BoxGeometry(0.28, 0.22, 0.075);
    const stemBarZGeo = new THREE.BoxGeometry(0.075, 0.22, 0.28);
    disposables.push(sculptedCapGeo, stemHousingGeo, stemBarXGeo, stemBarZGeo);

    const keycaps: KeycapController[] = [];
    const keycapByKey = new Map<string, KeycapController>();

    PRIMITIVES.forEach((prim, idx) => {
      const homeX = (prim.col - 1) * KEY_SPACING;
      const homeZ = (prim.row - 1) * KEY_SPACING - 0.05;

      const stemGroup = new THREE.Group();
      const housing = new THREE.Mesh(stemHousingGeo, switchHousingMat);
      housing.position.y = 0.07;
      stemGroup.add(housing);

      const crossX = new THREE.Mesh(stemBarXGeo, stemMat);
      crossX.position.y = 0.2;
      stemGroup.add(crossX);

      const crossZ = new THREE.Mesh(stemBarZGeo, stemMat);
      crossZ.position.y = 0.2;
      stemGroup.add(crossZ);

      stemGroup.position.set(homeX, PLATE_Y + 0.02, homeZ);
      chassisGroup.add(stemGroup);

      const sideHex = prim.isAccent ? initCfg.accentSideHex : initCfg.capSideHex;
      const sideMat = new THREE.MeshStandardMaterial({
        color: sideHex,
        roughness: initCfg.capRough,
        metalness: initCfg.capMetal,
      });
      const topMat = new THREE.MeshStandardMaterial({
        map: getKeycapTopTexture(themeRef.current, prim),
        roughness: initCfg.capRough,
        metalness: initCfg.capMetal,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
      });

      const mesh = new THREE.Mesh(sculptedCapGeo, [
        sideMat,
        sideMat,
        topMat,
        sideMat,
        sideMat,
        sideMat,
      ]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(homeX, HOME_Y, homeZ);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass: 1.2,
        material: capPhysMat,
        shape: new CANNON.Box(new CANNON.Vec3(CAP_W / 2, CAP_H / 2, CAP_D / 2)),
        position: new CANNON.Vec3(homeX, HOME_Y, homeZ),
        linearDamping: 0.14,
        angularDamping: 0.18,
      });
      body.collisionFilterGroup = 2;
      body.collisionFilterMask = 2;
      world.addBody(body);

      const capObj: KeycapController = {
        idx,
        prim,
        homePos: new CANNON.Vec3(homeX, HOME_Y, homeZ),
        mesh,
        sideMat,
        topMat,
        body,
        state: "docked",
        hoverPoint: null,
        hoverStrength: 0,
      };
      mesh.userData.capObj = capObj;
      keycaps.push(capObj);
      keycapByKey.set(prim.key.toLowerCase(), capObj);
    });

    let ledFlash = 0.45;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    const syncPopState = () => {
      setIsAnyPopped(keycaps.some((k) => k.state === "popped"));
    };

    const strikeKeycap = (capObj: KeycapController | undefined, withRipple = true) => {
      if (!capObj) return;
      ledFlash = 3.2;

      if (capObj.state === "docked") {
        capObj.body.applyImpulse(new CANNON.Vec3(0, -10.5, 0), new CANNON.Vec3(0, 0, 0));
        if (withRipple) {
          keycaps.forEach((other) => {
            if (other === capObj || other.state !== "docked") return;
            const dRow = Math.abs(other.prim.row - capObj.prim.row);
            const dCol = Math.abs(other.prim.col - capObj.prim.col);
            if (dRow <= 1 && dCol <= 1) {
              const dist = Math.hypot(dRow, dCol);
              const rippleForce = -2.4 / dist;
              const tm = setTimeout(() => {
                if (other.state === "docked") {
                  other.body.applyImpulse(new CANNON.Vec3(0, rippleForce, 0), new CANNON.Vec3(0, 0, 0));
                }
              }, 35);
              timers.push(tm);
            }
          });
        }
      } else if (capObj.state === "popped") {
        capObj.body.applyImpulse(
          new CANNON.Vec3((Math.random() - 0.5) * 6, 4.5, (Math.random() - 0.5) * 6),
          new CANNON.Vec3(0, -0.1, 0)
        );
      }
    };

    const popSingleKeycap = (capObj: KeycapController, vx = 0, vy = 7.5, vz = 0) => {
      if (capObj.state === "popped") return;
      capObj.state = "popped";
      capObj.body.collisionFilterGroup = 1;
      capObj.body.collisionFilterMask = 1;
      capObj.body.linearDamping = 0.06;
      capObj.body.angularDamping = 0.08;
      capObj.body.applyImpulse(new CANNON.Vec3(vx, vy, vz), new CANNON.Vec3(0, -0.15, 0));
      capObj.body.angularVelocity.set(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 11
      );
      ledFlash = 2.6;
      syncPopState();
    };

    const popAllKeycaps = () => {
      keycaps.forEach((cap) => {
        const vx = (cap.prim.col - 1) * 2.2 + (Math.random() - 0.5) * 3.8;
        const vz = (cap.prim.row - 1) * 2.2 + (Math.random() - 0.5) * 3.8;
        const vy = 7.5 + Math.random() * 4.5;
        popSingleKeycap(cap, vx, vy, vz);
      });
    };

    const snapAllBack = () => {
      keycaps.forEach((cap) => {
        if (cap.state === "popped") {
          cap.state = "homing";
          cap.body.collisionFilterGroup = 2;
          cap.body.collisionFilterMask = 2;
          cap.body.linearDamping = 0.24;
          cap.body.angularDamping = 0.26;
        }
      });
      ledFlash = 2.2;
      syncPopState();
    };

    rippleRef.current = () => {
      if (keycaps.some((k) => k.state === "popped")) snapAllBack();
      keycaps.forEach((cap) => {
        const diag = cap.prim.row + cap.prim.col;
        const tm = setTimeout(() => {
          if (cap.state === "docked") {
            cap.body.applyImpulse(new CANNON.Vec3(0, -9.5, 0), new CANNON.Vec3(0, 0, 0));
            ledFlash = 2.4;
          }
        }, diag * 70);
        timers.push(tm);
      });
    };

    popToggleRef.current = () => {
      if (keycaps.some((k) => k.state === "popped")) snapAllBack();
      else popAllKeycaps();
    };

    applyThemeRef.current = (tKey: CommandDeckTheme) => {
      const cfg = THEMES[tKey];
      if (!cfg) return;
      scene.background = new THREE.Color(cfg.bgHex);

      hemiLight.color.setHex(cfg.lights.hemiSky);
      hemiLight.groundColor.setHex(cfg.lights.hemiGnd);
      hemiLight.intensity = cfg.lights.hemiInt;
      keyLight.intensity = cfg.lights.keyInt;
      rimLight.color.setHex(cfg.lights.rimHex);
      rimLight.intensity = cfg.lights.rimInt;

      chassisMat.color.setHex(cfg.chassisHex);
      chassisMat.roughness = cfg.chassisRough;
      chassisMat.metalness = cfg.chassisMetal;
      plateMat.color.setHex(cfg.plateHex);
      screwMat.color.setHex(cfg.screwHex);
      stemMat.color.setHex(cfg.stemHex);
      ledMat.color.setHex(cfg.ledHex);
      ledMat.emissive.setHex(cfg.ledHex);
      badgeMat.map = getChassisBadgeTexture(tKey);
      badgeMat.needsUpdate = true;

      keycaps.forEach((cap) => {
        const isAcc = Boolean(cap.prim.isAccent);
        cap.sideMat.color.setHex(isAcc ? cfg.accentSideHex : cfg.capSideHex);
        cap.sideMat.roughness = cfg.capRough;
        cap.sideMat.metalness = cfg.capMetal;

        cap.topMat.map = getKeycapTopTexture(tKey, cap.prim);
        cap.topMat.roughness = cfg.capRough;
        cap.topMat.metalness = cfg.capMetal;
        cap.topMat.needsUpdate = true;
      });
    };

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    let hoveredCap: KeycapController | null = null;
    const pointerState = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      down: false,
      downCap: null as KeycapController | null,
      downX: 0,
      downY: 0,
      downTime: 0,
      active: false,
    };

    const raycastCaps = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(
        keycaps.map((k) => k.mesh),
        false
      );
      return hits.length > 0 ? hits[0] : null;
    };

    const domEl = renderer.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (pointerState.active) {
        const dx = e.clientX - pointerState.x;
        const dy = e.clientY - pointerState.y;
        pointerState.vx = pointerState.vx * 0.5 + dx * 0.5;
        pointerState.vy = pointerState.vy * 0.5 + dy * 0.5;
      }
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;

      const hit = raycastCaps(e.clientX, e.clientY);
      if (hoveredCap && (!hit || hit.object.userData.capObj !== hoveredCap)) {
        hoveredCap.hoverPoint = null;
      }

      if (hit) {
        const cap = hit.object.userData.capObj as KeycapController;
        hoveredCap = cap;
        mount.style.cursor = "pointer";

        if (cap.state === "docked") {
          cap.hoverPoint = hit.point.clone();
          if (pointerState.down && pointerState.downCap === cap) {
            const flickSpeed = Math.hypot(pointerState.vx, pointerState.vy);
            if (flickSpeed > 18) {
              popSingleKeycap(
                cap,
                Math.max(-8, Math.min(8, pointerState.vx * 0.22)),
                Math.max(6.5, Math.min(11, -pointerState.vy * 0.25 + 6.5)),
                Math.max(-8, Math.min(8, pointerState.vy * 0.16))
              );
              pointerState.downCap = null;
            }
          }
        } else if (cap.state === "popped") {
          const speed = Math.hypot(pointerState.vx, pointerState.vy);
          if (speed > 2.5) {
            const imp = new CANNON.Vec3(
              Math.max(-7, Math.min(7, pointerState.vx * 0.22)),
              Math.min(4.0, speed * 0.08),
              Math.max(-7, Math.min(7, pointerState.vy * 0.22))
            );
            cap.body.applyImpulse(imp, new CANNON.Vec3(0, 0, 0));
          }
        }
      } else {
        hoveredCap = null;
        mount.style.cursor = "default";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerState.down = true;
      pointerState.downX = e.clientX;
      pointerState.downY = e.clientY;
      pointerState.downTime = performance.now();
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;
      const hit = raycastCaps(e.clientX, e.clientY);
      pointerState.downCap = hit ? (hit.object.userData.capObj as KeycapController) : null;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerState.downX, e.clientY - pointerState.downY);
      const elapsed = performance.now() - pointerState.downTime;
      if (pointerState.downCap && dist < 14 && elapsed < 360) {
        strikeKeycap(pointerState.downCap, true);
      }
      pointerState.down = false;
      pointerState.downCap = null;
    };

    const onPointerLeave = () => {
      pointerState.down = false;
      pointerState.active = false;
      if (hoveredCap) hoveredCap.hoverPoint = null;
      hoveredCap = null;
      mount.style.cursor = "default";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }
      const isFocusedInside = rootRef.current && rootRef.current.contains(activeEl);
      if (!isHoveredRef.current && !isFocusedInside) return;

      if (e.code === "Space") {
        e.preventDefault();
        popToggleRef.current?.();
        return;
      }
      const cap = keycapByKey.get(e.key.toLowerCase());
      if (cap) {
        strikeKeycap(cap, true);
      }
    };

    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKeyDown);

    const handleResize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      if (w < 640) baseCamPos.set(0, 9.6, 10.8);
      else if (w < 1024) baseCamPos.set(0, 8.1, 8.8);
      else baseCamPos.set(0, 7.2, 7.8);
      camera.position.z = baseCamPos.z;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(mount);

    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler(0, 0, 0, "YXZ");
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
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      for (let i = 0; i < keycaps.length; i++) {
        const cap = keycaps[i];
        const b = cap.body;

        if (cap.state === "docked") {
          const isHov = hoveredCap === cap && cap.hoverPoint;
          const targetY = cap.homePos.y - (isHov ? 0.08 : 0);

          const dx = cap.homePos.x - b.position.x;
          const dy = targetY - b.position.y;
          const dz = cap.homePos.z - b.position.z;

          b.force.x += dx * 210 - b.velocity.x * 18;
          b.force.y += dy * 175 - b.velocity.y * 15 + b.mass * 24;
          b.force.z += dz * 210 - b.velocity.z * 18;

          let targetTiltX = 0;
          let targetTiltZ = 0;
          if (isHov && cap.hoverPoint) {
            const relX = cap.hoverPoint.x - cap.homePos.x;
            const relZ = cap.hoverPoint.z - cap.homePos.z;
            targetTiltX = relZ * 0.14;
            targetTiltZ = -relX * 0.14;
          }

          tmpQuat.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
          tmpEuler.setFromQuaternion(tmpQuat, "YXZ");

          b.torque.x += (targetTiltX - tmpEuler.x) * 34 - b.angularVelocity.x * 5.2;
          b.torque.y += (0 - tmpEuler.y) * 34 - b.angularVelocity.y * 5.2;
          b.torque.z += (targetTiltZ - tmpEuler.z) * 34 - b.angularVelocity.z * 5.2;
        } else if (cap.state === "homing") {
          const dx = cap.homePos.x - b.position.x;
          const dy = cap.homePos.y - b.position.y;
          const dz = cap.homePos.z - b.position.z;

          b.force.x += dx * 72 - b.velocity.x * 11;
          b.force.y += dy * 72 - b.velocity.y * 11 + b.mass * 24;
          b.force.z += dz * 72 - b.velocity.z * 11;

          tmpQuat.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
          tmpEuler.setFromQuaternion(tmpQuat, "YXZ");

          b.torque.x += -tmpEuler.x * 26 - b.angularVelocity.x * 4.5;
          b.torque.y += -tmpEuler.y * 26 - b.angularVelocity.y * 4.5;
          b.torque.z += -tmpEuler.z * 26 - b.angularVelocity.z * 4.5;

          const dist = Math.hypot(dx, dy, dz);
          if (dist < 0.08 && b.velocity.length() < 0.6) {
            cap.state = "docked";
            b.linearDamping = 0.14;
            b.angularDamping = 0.18;
          }
        }
      }

      world.step(1 / 60, dt, 3);

      const isLight = THEMES[themeRef.current].isLight;
      for (let i = 0; i < keycaps.length; i++) {
        const cap = keycaps[i];
        const b = cap.body;

        if (cap.state === "docked" && b.position.y < MIN_DOCKED_Y) {
          b.position.y = MIN_DOCKED_Y;
          if (b.velocity.y < 0) b.velocity.y = -b.velocity.y * 0.12;
        }

        cap.mesh.position.set(b.position.x, b.position.y, b.position.z);
        cap.mesh.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);

        const targetHover = hoveredCap === cap ? 1 : 0;
        cap.hoverStrength = THREE.MathUtils.lerp(cap.hoverStrength, targetHover, 0.18);
        cap.topMat.emissive.setHex(isLight ? 0xe84e1b : 0xffffff);
        cap.topMat.emissiveIntensity = cap.hoverStrength * 0.05;
      }

      ledFlash = THREE.MathUtils.lerp(ledFlash, 0.45, 1 - Math.exp(-6.5 * dt));
      ledMat.emissiveIntensity = ledFlash;

      const targetCamX = baseCamPos.x + pointerNDC.x * 0.65;
      const targetCamY = baseCamPos.y + pointerNDC.y * 0.35;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 1 - Math.exp(-4.5 * dt));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 1 - Math.exp(-4.5 * dt));
      camera.lookAt(camLookTarget);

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
      window.removeEventListener("keydown", onKeyDown);

      keycaps.forEach((k) => {
        k.sideMat.dispose();
        k.topMat.dispose();
      });
      disposables.forEach((d) => d.dispose());
      floorGeo.dispose();
      floorMat.dispose();
      chassisMat.dispose();
      plateMat.dispose();
      screwMat.dispose();
      stemMat.dispose();
      switchHousingMat.dispose();
      ledMat.dispose();
      badgeMat.dispose();
      textureCache.forEach((tx) => tx.dispose());
      textureCache.clear();

      renderer.dispose();
      if (domEl.parentNode === mount) {
        mount.removeChild(domEl);
      }
      applyThemeRef.current = null;
      rippleRef.current = null;
      popToggleRef.current = null;
    };
  }, []);

  const currentCfg = THEMES[activeTheme];
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  const handleSelectTheme = (t: CommandDeckTheme) => {
    setActiveTheme(t);
    themeRef.current = t;
    applyThemeRef.current?.(t);
  };

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className={`relative w-full overflow-hidden rounded-xl select-none font-sans outline-none ${className}`}
      style={{ height: resolvedHeight, backgroundColor: currentCfg.bgCss }}
    >
      {/* 3D WebGL Canvas */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full touch-pan-y" />

      {/* Minimalist Top-Center Header */}
      {showHeader && (
        <header
          className={`pointer-events-none absolute top-0 right-0 left-0 z-10 flex flex-col items-center justify-center px-4 pt-6 text-center transition-colors duration-300 sm:pt-8 ${
            currentCfg.isLight ? "text-[#1a1a1d]" : "text-white"
          }`}
        >
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] opacity-50 sm:text-[11px]">
            {eyebrow}
          </span>
          <h2 className="mt-1.5 text-2xl font-medium leading-tight tracking-tight sm:text-4xl">
            {headline}
          </h2>
          <p className="mt-1.5 text-[11px] font-normal tracking-wide opacity-45 sm:text-xs">
            {helperText}
          </p>
        </header>
      )}

      {/* Floating Bottom Controls Dock */}
      {showControls && (
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex justify-center px-3 sm:bottom-5">
          <div
            className={`pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl shadow-2xl transition-colors duration-300 sm:gap-3 sm:rounded-full sm:px-4 ${
              currentCfg.isLight
                ? "border-black/10 bg-white/80 text-[#1a1a1d]"
                : "border-white/12 bg-[#121216]/82 text-white"
            }`}
          >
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
                            ? "bg-[#1a1a1d] text-white"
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => rippleRef.current?.()}
                  className="rounded-full border border-current/15 px-3 py-1 text-[11px] font-medium transition-all hover:bg-current/10 active:scale-95 cursor-pointer sm:text-xs"
                  title="Trigger a diagonal physical wave across all 9 switches"
                >
                  Ripple
                </button>

                <button
                  type="button"
                  onClick={() => popToggleRef.current?.()}
                  className="rounded-full border border-current/20 px-3 py-1 text-[11px] font-medium transition-all hover:bg-current/15 active:scale-95 cursor-pointer sm:text-xs"
                  title="Pop all keycaps off or snap them back [Space]"
                >
                  {isAnyPopped ? "Snap Back" : "Pop Caps"}
                </button>
              </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default TactileCommandDeck;
