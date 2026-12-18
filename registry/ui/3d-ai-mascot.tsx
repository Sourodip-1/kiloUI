"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * ============================================================================
 * Reusable 3D AI Desktop Assistant Mascot Component
 * Supports 4 distinct procedural characters & material styles:
 *   - "kibo"  : Claymorphic soft-touch pastel pebble creature
 *   - "pico"  : Glazed ceramic minimalist songbird with beak, crest & wings
 *   - "vex"   : Anodized titanium retro-bot with glossy visor, LED eyes & antenna
 *   - "luma"  : Frosted iridescent glass wisp with state-reactive glowing core
 * ============================================================================
 */

export type MascotCharacter = "kibo" | "pico" | "vex" | "luma";
export type MascotState =
  | "idle"
  | "thinking"
  | "working"
  | "done"
  | "error"
  | "limit";

export interface DesktopMascotProps {
  character?: MascotCharacter;
  state?: MascotState;
  size?: number;
  name?: string;
  showTag?: boolean;
  statusLabels?: Partial<Record<MascotState, string | null>>;
  animate?: boolean;
  followPointer?: boolean;
  className?: string;
}

export const DESKTOP_MASCOT_CHARACTERS: readonly {
  id: MascotCharacter;
  name: string;
  style: string;
}[] = [
  { id: "kibo", name: "Kibo", style: "Claymorphic" },
  { id: "pico", name: "Pico", style: "Glazed Bird" },
  { id: "vex", name: "Vex", style: "Anodized Bot" },
  { id: "luma", name: "Luma", style: "Frosted Glass" },
];

export const DESKTOP_MASCOT_STATES: readonly {
  id: MascotState;
  label: string;
}[] = [
  { id: "idle", label: "Idle" },
  { id: "thinking", label: "Thinking" },
  { id: "working", label: "Working" },
  { id: "done", label: "Done" },
  { id: "error", label: "Error" },
  { id: "limit", label: "At limit" },
];

const DEFAULT_STATUS: Record<MascotState, string | null> = {
  idle: null,
  thinking: "Thinking…",
  working: "Working…",
  done: "All done!",
  error: "Error",
  limit: "At limit",
};

const LUMA_CORE_COLORS: Record<MascotState, THREE.Color> = {
  idle: new THREE.Color("#67e8f9"),
  thinking: new THREE.Color("#818cf8"),
  working: new THREE.Color("#fbbf24"),
  done: new THREE.Color("#34d399"),
  error: new THREE.Color("#fb7185"),
  limit: new THREE.Color("#bae6fd"),
};

const VEX_LED_COLORS: Record<MascotState, THREE.Color> = {
  idle: new THREE.Color("#38bdf8"),
  thinking: new THREE.Color("#a78bfa"),
  working: new THREE.Color("#fbbf24"),
  done: new THREE.Color("#4ade80"),
  error: new THREE.Color("#fb7185"),
  limit: new THREE.Color("#94a3b8"),
};

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------------ SDF Math

type SdfFn = (x: number, y: number, z: number) => number;

const smin = (a: number, b: number, k: number): number => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b * (1 - h) + a * h - k * h * (1 - h);
};

const smax = (a: number, b: number, k: number): number => -smin(-a, -b, k);

const ellipsoid = (
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number
): number => {
  const k0 = Math.hypot(x / rx, y / ry, z / rz);
  const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return (k0 * (k0 - 1)) / Math.max(k1, 1e-6);
};

const roundedBox = (
  x: number,
  y: number,
  z: number,
  bx: number,
  by: number,
  bz: number,
  r: number
): number => {
  const qx = Math.abs(x) - bx;
  const qy = Math.abs(y) - by;
  const qz = Math.abs(z) - bz;
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) +
    Math.min(Math.max(qx, Math.max(qy, qz)), 0) -
    r
  );
};

const SEAT = -0.64;

// 1. Kibo SDF: Claymorphic pebble with cat-owl ear tufts
function fieldKibo(x: number, y: number, z: number): number {
  const taper = 1 - clamp((y + 0.3) * 0.14, -0.06, 0.14);
  let d = ellipsoid(x / taper, y + 0.04, z / taper, 0.96, 0.84, 0.84);
  const earR = ellipsoid(
    (x - 0.52) * 0.95 + (y - 0.66) * 0.24,
    (y - 0.66) * 0.95 - (x - 0.52) * 0.24,
    z - 0.06,
    0.24,
    0.34,
    0.24
  );
  const earL = ellipsoid(
    (x + 0.52) * 0.95 - (y - 0.66) * 0.24,
    (y - 0.66) * 0.95 + (x + 0.52) * 0.24,
    z - 0.06,
    0.24,
    0.34,
    0.24
  );
  d = smin(d, earR, 0.22);
  d = smin(d, earL, 0.22);
  return smax(d, -(y - SEAT), 0.18);
}

// 2. Pico SDF: Plump minimalist songbird with crest tuft & tiny tail bump
function fieldPico(x: number, y: number, z: number): number {
  const taper = 1 - clamp((y + 0.22) * 0.22, -0.08, 0.22);
  let d = ellipsoid(x / taper, y + 0.02, z / taper, 0.92, 0.86, 0.88);
  const crest1 = ellipsoid(x, y - 0.84, z + 0.06, 0.16, 0.24, 0.22);
  const crest2 = ellipsoid(x, y - 0.78, z + 0.22, 0.12, 0.18, 0.18);
  d = smin(d, crest1, 0.16);
  d = smin(d, crest2, 0.14);
  const tail = ellipsoid(x, y + 0.28, z + 0.78, 0.26, 0.18, 0.32);
  d = smin(d, tail, 0.22);
  return smax(d, -(y - SEAT), 0.16);
}

// 3. Vex SDF: Minimalist rounded-squircle industrial desktop bot
function fieldVex(x: number, y: number, z: number): number {
  return roundedBox(x, y - 0.06, z, 0.58, 0.48, 0.44, 0.28);
}

// 4. Luma SDF: Smooth sculpted teardrop / floating spirit silhouette
function fieldLuma(x: number, y: number, z: number): number {
  const t = clamp((y + 0.55) / 1.55, 0, 1);
  const radius =
    0.88 * Math.pow(1 - t * 0.68, 0.68) + 0.06 * Math.sin(t * Math.PI);
  const d = ellipsoid(
    x / Math.max(radius, 0.18),
    y - 0.04,
    z / Math.max(radius, 0.18),
    1.0,
    0.86,
    1.0
  );
  const base = ellipsoid(x, y + 0.2, z, 0.82, 0.62, 0.82);
  return smin(d, base, 0.28);
}

function getField(character: MascotCharacter): SdfFn {
  switch (character) {
    case "pico":
      return fieldPico;
    case "vex":
      return fieldVex;
    case "luma":
      return fieldLuma;
    case "kibo":
    default:
      return fieldKibo;
  }
}

function normalAtField(fn: SdfFn, x: number, y: number, z: number): THREE.Vector3 {
  const e = 0.0025;
  return new THREE.Vector3(
    fn(x + e, y, z) - fn(x - e, y, z),
    fn(x, y + e, z) - fn(x, y - e, z),
    fn(x, y, z + e) - fn(x, y, z - e)
  ).normalize();
}

function hitSurface(
  fn: SdfFn,
  origin: THREE.Vector3,
  dir: THREE.Vector3
): THREE.Vector3 {
  let t = 0;
  for (let i = 0; i < 180; i++) {
    const p = origin.clone().addScaledVector(dir, t);
    const d = fn(p.x, p.y, p.z);
    if (d < 1e-4) return p;
    t += d * 0.72;
  }
  return origin.clone();
}

function meshFromSDF(
  fn: SdfFn,
  topHex: string,
  midHex: string,
  lowHex: string
): THREE.BufferGeometry {
  const topColor = new THREE.Color(topHex);
  const midColor = new THREE.Color(midHex);
  const lowColor = new THREE.Color(lowHex);

  const centre = new THREE.Vector3(0, 0.06, 0);
  const body = new THREE.SphereGeometry(1, 96, 72);
  const pos = body.attributes.position;
  const nor = body.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const dir = new THREE.Vector3();
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    dir.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    let lo = 0.02;
    let hi = 2.2;
    for (let k = 0; k < 25; k++) {
      const m = (lo + hi) / 2;
      const p = centre.clone().addScaledVector(dir, m);
      if (fn(p.x, p.y, p.z) < 0) lo = m;
      else hi = m;
    }
    const p = centre.clone().addScaledVector(dir, (lo + hi) / 2);
    pos.setXYZ(i, p.x, p.y, p.z);
    const n = normalAtField(fn, p.x, p.y, p.z);
    nor.setXYZ(i, n.x, n.y, n.z);

    const t = clamp((p.y - SEAT) / 1.58, 0, 1);
    if (t > 0.48) c.copy(midColor).lerp(topColor, smooth(0.48, 1, t));
    else c.copy(lowColor).lerp(midColor, smooth(0, 0.48, t));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  body.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  body.deleteAttribute("uv");
  body.computeBoundingSphere();
  return body;
}

/**
 * Procedural Studio Environment (RoomEnvironment-style softbox lighting rig)
 * for crisp PMREM specular reflections on ceramic, metal, and glass.
 */
function createStudioEnvScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#252a36");

  const addPanel = (
    color: string,
    intensity: number,
    pos: [number, number, number],
    rot: [number, number, number],
    size: [number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      mat
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  addPanel("#ffffff", 2.6, [0, 6.5, 0], [Math.PI / 2, 0, 0], [11, 11]);
  addPanel("#fff7ed", 2.2, [-6, 3.2, 5.2], [0, Math.PI / 3, 0], [6.5, 6.5]);
  addPanel("#cfe8ff", 2.4, [6.2, 2.2, -4.8], [0, -Math.PI / 1.4, 0], [7.5, 5.5]);
  addPanel("#f8fafc", 1.8, [3.5, 1.5, 6.5], [0, Math.PI, 0], [4, 4]);
  addPanel("#475569", 0.9, [0, -5.5, 0], [-Math.PI / 2, 0, 0], [12, 12]);
  return envScene;
}

// ------------------------------------------------------------ Shared Geometry

interface CommonGeo {
  eye: THREE.SphereGeometry;
  happy: THREE.TubeGeometry;
  xStrokeA: THREE.TubeGeometry;
  xStrokeB: THREE.TubeGeometry;
  lensRim: THREE.TubeGeometry;
  lens: THREE.ShapeGeometry;
  temple: THREE.TubeGeometry;
  sphere: THREE.SphereGeometry;
  sparkle: THREE.OctahedronGeometry;
  drop: THREE.LatheGeometry;
  bangStem: THREE.CapsuleGeometry;
  beak: THREE.ConeGeometry;
  wing: THREE.SphereGeometry;
  visor: THREE.BoxGeometry;
  shadow: THREE.CanvasTexture;
}

interface EyeSeat {
  position: THREE.Vector3;
  normal: THREE.Vector3;
}

interface CharacterBody {
  body: THREE.BufferGeometry;
  eyes: EyeSeat[];
}

let commonGeo: CommonGeo | null = null;
const bodyGeoCache: Partial<Record<MascotCharacter, CharacterBody>> = {};

function getCommonGeo(): CommonGeo {
  if (commonGeo) return commonGeo;

  // Pill-shaped eye
  const eye = new THREE.SphereGeometry(1, 32, 24);
  const ep = eye.attributes.position;
  for (let i = 0; i < ep.count; i++) {
    let x = ep.getX(i);
    let y = ep.getY(i);
    const r = Math.hypot(x, y);
    if (r > 1e-6) {
      const f = Math.pow(
        Math.pow(Math.abs(x / r), 2.5) + Math.pow(Math.abs(y / r), 2.5),
        -1 / 2.5
      );
      x *= f;
      y *= f;
    }
    ep.setXYZ(i, x * 0.09, y * 0.155, ep.getZ(i) * 0.052);
  }
  eye.deleteAttribute("uv");
  eye.computeVertexNormals();

  // Happy arched eye (^ ^)
  const happy = new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.09, -0.032, 0.02),
      new THREE.Vector3(0, 0.12, 0.052),
      new THREE.Vector3(0.09, -0.032, 0.02)
    ),
    24,
    0.024,
    10,
    false
  );

  // Error X-eye strokes
  const xStrokeA = new THREE.TubeGeometry(
    new THREE.LineCurve3(
      new THREE.Vector3(-0.072, -0.08, 0.024),
      new THREE.Vector3(0.072, 0.08, 0.024)
    ),
    8,
    0.021,
    10,
    false
  );
  const xStrokeB = new THREE.TubeGeometry(
    new THREE.LineCurve3(
      new THREE.Vector3(-0.072, 0.08, 0.024),
      new THREE.Vector3(0.072, -0.08, 0.024)
    ),
    8,
    0.021,
    10,
    false
  );

  // Glasses
  const rimPoints: THREE.Vector3[] = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    rimPoints.push(
      new THREE.Vector3(
        0.19 * Math.sign(ca) * Math.pow(Math.abs(ca), 2 / 3.4),
        0.17 * Math.sign(sa) * Math.pow(Math.abs(sa), 2 / 3.4),
        0
      )
    );
  }
  const lensRim = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(rimPoints, true),
    108,
    0.023,
    10,
    true
  );
  const lens = new THREE.ShapeGeometry(
    new THREE.Shape(rimPoints.map((p) => new THREE.Vector2(p.x, p.y))),
    18
  );
  const temple = new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.01, -0.25),
      new THREE.Vector3(0.04, -0.04, -0.56)
    ),
    18,
    0.019,
    8,
    false
  );

  const sphere = new THREE.SphereGeometry(1, 26, 20);
  const sparkle = new THREE.OctahedronGeometry(1, 0);

  // Sweat drop
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 26; i++) {
    const y = -1 + 2.7 * (i / 26);
    const r =
      y <= 0
        ? Math.sqrt(Math.max(0, 1 - y * y))
        : Math.pow(Math.max(0, 1 - y / 1.7), 1.25);
    profile.push(new THREE.Vector2(r, y));
  }
  const drop = new THREE.LatheGeometry(profile, 26);
  drop.computeVertexNormals();

  const bangStem = new THREE.CapsuleGeometry(0.046, 0.19, 8, 14);

  // Pico's beak (rounded cone/capsule)
  const beak = new THREE.ConeGeometry(0.14, 0.28, 24);
  beak.rotateX(Math.PI / 2);

  // Pico's wing nub
  const wing = new THREE.SphereGeometry(1, 24, 18);
  wing.scale(0.14, 0.24, 0.34);

  // Vex's curved visor plate
  const visor = new THREE.BoxGeometry(1.12, 0.64, 0.12, 8, 8, 2);

  // Radial shadow texture
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.34)");
    grad.addColorStop(0.5, "rgba(15, 23, 42, 0.13)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const shadow = new THREE.CanvasTexture(shadowCanvas);

  commonGeo = {
    eye,
    happy,
    xStrokeA,
    xStrokeB,
    lensRim,
    lens,
    temple,
    sphere,
    sparkle,
    drop,
    bangStem,
    beak,
    wing,
    visor,
    shadow,
  };
  return commonGeo;
}

function getCharacterBody(character: MascotCharacter): CharacterBody {
  const cached = bodyGeoCache[character];
  if (cached) return cached;

  const fn = getField(character);
  let body: THREE.BufferGeometry;
  let eyes: EyeSeat[];

  if (character === "kibo") {
    body = meshFromSDF(fn, "#d8f8ec", "#c4b5fd", "#7c6ee6");
    eyes = [1, -1].map((side) => {
      const p = hitSurface(
        fn,
        new THREE.Vector3(0.31 * side, 0.14, 1.8),
        new THREE.Vector3(-0.08 * side, -0.02, -1).normalize()
      );
      return { position: p, normal: normalAtField(fn, p.x, p.y, p.z) };
    });
  } else if (character === "pico") {
    body = meshFromSDF(fn, "#fffbf2", "#7dd3fc", "#0284c7");
    eyes = [1, -1].map((side) => {
      const p = hitSurface(
        fn,
        new THREE.Vector3(0.36 * side, 0.22, 1.8),
        new THREE.Vector3(-0.12 * side, -0.02, -1).normalize()
      );
      return { position: p, normal: normalAtField(fn, p.x, p.y, p.z) };
    });
  } else if (character === "vex") {
    body = meshFromSDF(fn, "#e2e8f0", "#94a3b8", "#475569");
    eyes = [1, -1].map((side) => ({
      position: new THREE.Vector3(0.28 * side, 0.08, 0.78),
      normal: new THREE.Vector3(0, 0, 1),
    }));
  } else {
    body = meshFromSDF(fn, "#f0fdfa", "#e0e7ff", "#c7d2fe");
    eyes = [1, -1].map((side) => {
      const p = hitSurface(
        fn,
        new THREE.Vector3(0.26 * side, 0.06, 1.8),
        new THREE.Vector3(-0.06 * side, -0.02, -1).normalize()
      );
      return { position: p, normal: normalAtField(fn, p.x, p.y, p.z) };
    });
  }

  const result: CharacterBody = { body, eyes };
  bodyGeoCache[character] = result;
  return result;
}

// ------------------------------------------------------------ Pose & Motion

interface MascotPose {
  x: number;
  y: number;
  tilt: number;
  sx: number;
  sy: number;
  yaw: number;
  pitch: number;
  lookX: number;
  lookY: number;
  size: number;
  squint: number;
  happy: number;
  xEye: number;
  blink: number;
  glasses: number;
  think: number;
  orb: number;
  swarm: number;
  errorFx: number;
  sweat: number;
  gloom: number;
  blushErr: number;
  wingFlap: number;
}

const createRestPose = (): MascotPose => ({
  x: 0,
  y: 0,
  tilt: 0,
  sx: 1,
  sy: 1,
  yaw: 0,
  pitch: 0,
  lookX: 0,
  lookY: 0,
  size: 1,
  squint: 0,
  happy: 0,
  xEye: 0,
  blink: 0,
  glasses: 0,
  think: 0,
  orb: 0,
  swarm: 0,
  errorFx: 0,
  sweat: 0,
  gloom: 0,
  blushErr: 0,
  wingFlap: 0,
});

function applyStatePose(pose: MascotPose, state: MascotState): void {
  switch (state) {
    case "thinking":
      Object.assign(pose, { lookX: 0.022, lookY: 0.026, squint: 1, think: 1 });
      break;
    case "working":
      Object.assign(pose, { glasses: 1, orb: 1, size: 0.92, wingFlap: 0.5 });
      break;
    case "done":
      Object.assign(pose, { happy: 1, swarm: 1, wingFlap: 1 });
      break;
    case "error":
      Object.assign(pose, { xEye: 1, errorFx: 1, blushErr: 1 });
      break;
    case "limit":
      Object.assign(pose, { size: 1.28, sweat: 1, gloom: 1, lookY: 0.008 });
      break;
    default:
      break;
  }
}

const EXACT_KEYS: (keyof MascotPose)[] = ["x", "y", "tilt", "sx", "sy", "blink"];

const orbPath = (t: number, out: THREE.Vector3): THREE.Vector3 => {
  const a = t * 1.45;
  return out.set(
    1.18 * Math.sin(a) + 0.03 * Math.sin(t * 9),
    0.85 + 0.14 * Math.sin(t * 2.4),
    0.22 + 0.72 * Math.cos(a)
  );
};

const sparklePath = (
  t: number,
  i: number,
  out: THREE.Vector3
): THREE.Vector3 => {
  const a = t * (1.7 + i * 0.16) + (i * Math.PI * 2) / 5;
  const r = 1.1 + 0.12 * Math.sin(i * 1.9);
  return out.set(
    r * Math.sin(a),
    0.92 + 0.22 * Math.sin(i * 2.3) + 0.09 * Math.sin(t * 4.2 + i),
    0.1 + 0.62 * Math.cos(a)
  );
};

const BUBBLE_AT: readonly [number, number, number][] = [
  [0.82, 0.94, 0.28],
  [0.98, 1.14, 0.22],
  [1.06, 1.38, 0.1],
];

// ------------------------------------------------------------- Three.js Mount

interface MountOptions {
  character: MascotCharacter;
  state: MascotState;
  animate: boolean;
  followPointer: boolean;
}

interface MascotHandle {
  update: (next: Partial<MountOptions>) => void;
  resize: () => void;
  destroy: () => void;
}

function mountMascot(
  canvas: HTMLCanvasElement,
  initial: MountOptions
): MascotHandle | null {
  const initialWidth = canvas.getBoundingClientRect().width;
  const isCompact = initialWidth > 0 && initialWidth < 460;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isCompact,
      powerPreference: "low-power",
    });
  } catch {
    return null;
  }

  const S = getCommonGeo();
  const charData = getCharacterBody(initial.character);
  const options: MountOptions = { ...initial };
  const isVex = options.character === "vex";
  const isPico = options.character === "pico";
  const isLuma = options.character === "luma";

  renderer.setPixelRatio(isCompact ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isCompact ? 1.16 : 1.08;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = isCompact ? null : new THREE.PMREMGenerator(renderer);
  const envScene = pmrem ? createStudioEnvScene() : null;
  const environment = pmrem && envScene ? pmrem.fromScene(envScene, 0.04).texture : null;
  if (environment) {
    scene.environment = environment;
    scene.environmentIntensity = isVex ? 1.1 : 0.9;
  }

  const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 50);
  camera.position.set(0, 0.45, 6.55);
  camera.lookAt(0, 0.2, 0);

  const keyLight = new THREE.DirectionalLight(0xffffff, isCompact ? 1.75 : 1.45);
  keyLight.position.set(-2.4, 3.4, 4.2);
  const rimLight = new THREE.DirectionalLight(0xd8f0ff, isCompact ? 1.85 : 1.6);
  rimLight.position.set(2.6, 1.8, -3.2);
  const fillLight = new THREE.HemisphereLight(0xffffff, 0x3b4978, isCompact ? 0.78 : 0.42);
  scene.add(keyLight, rimLight, fillLight);

  // Character-specific body material
  let skin: THREE.MeshPhysicalMaterial;
  if (options.character === "kibo") {
    skin = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.72,
      clearcoat: 0.12,
      clearcoatRoughness: 0.6,
      sheen: 0.92,
      sheenColor: new THREE.Color("#f3e8ff"),
      sheenRoughness: 0.78,
    });
  } else if (isPico) {
    skin = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
    });
  } else if (isVex) {
    skin = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      metalness: 0.74,
      roughness: 0.34,
      clearcoat: 0.25,
      clearcoatRoughness: 0.28,
    });
  } else {
    skin = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f0f9ff"),
      roughness: 0.2,
      metalness: 0.02,
      transmission: 0.84,
      ior: 1.45,
      thickness: 0.85,
      iridescence: 0.9,
      iridescenceIOR: 1.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.92,
    });
  }

  // Eye material (LED emissive for Vex, glossy ink for others)
  const eyeMat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial = isVex
    ? new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        emissive: "#38bdf8",
        emissiveIntensity: 1.6,
        roughness: 0.2,
      })
    : new THREE.MeshPhysicalMaterial({
        color: isLuma ? "#1e293b" : "#0b0f17",
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      });

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: isVex ? "#38bdf8" : "#141821",
    emissive: isVex ? "#0284c7" : "#000000",
    emissiveIntensity: isVex ? 0.5 : 0,
    roughness: 0.2,
    clearcoat: 1,
    transparent: true,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#e0f2fe",
    roughness: 0.04,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.22,
    clearcoat: 1,
    sheen: 0.5,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: "#7dd3fc",
    roughness: 0.06,
    clearcoat: 1,
    transparent: true,
    opacity: 0.92,
  });
  const orbCoreMat = new THREE.MeshStandardMaterial({
    color: "#fde047",
    emissive: "#f59e0b",
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const orbHaloMat = new THREE.MeshBasicMaterial({
    color: "#fef08a",
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const errMat = new THREE.MeshStandardMaterial({
    color: "#fb7185",
    emissive: "#f43f5e",
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const shadeMat = new THREE.MeshBasicMaterial({
    map: S.shadow,
    transparent: true,
    depthWrite: false,
  });

  const disposableMats: THREE.Material[] = [
    skin,
    eyeMat,
    frameMat,
    glassMat,
    pearlMat,
    waterMat,
    orbCoreMat,
    orbHaloMat,
    errMat,
    shadeMat,
  ];
  const disposableGeos: THREE.BufferGeometry[] = [];

  // Scene hierarchy
  const root = new THREE.Group();
  scene.add(root);

  const shadowPlane = new THREE.PlaneGeometry(2.55, 2.55);
  disposableGeos.push(shadowPlane);
  const shadowMesh = new THREE.Mesh(shadowPlane, shadeMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = SEAT - 0.01;
  root.add(shadowMesh);

  const pivot = new THREE.Group();
  root.add(pivot);

  const mascot = new THREE.Group();
  mascot.position.y = -SEAT;
  pivot.add(mascot);
  mascot.add(new THREE.Mesh(charData.body, skin));

  // ---------------- Character-Specific Parts ----------------

  // Pico: Beak + Left & Right fluttering wings
  let picoWingL: THREE.Group | null = null;
  let picoWingR: THREE.Group | null = null;
  if (isPico) {
    const beakMat = new THREE.MeshPhysicalMaterial({
      color: "#fb923c",
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: "#38bdf8",
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    disposableMats.push(beakMat, wingMat);

    const beakMesh = new THREE.Mesh(S.beak, beakMat);
    beakMesh.position.set(0, 0.08, 0.9);
    mascot.add(beakMesh);

    picoWingL = new THREE.Group();
    picoWingL.position.set(-0.84, -0.02, 0.02);
    const wMeshL = new THREE.Mesh(S.wing, wingMat);
    wMeshL.position.set(-0.08, -0.05, 0);
    wMeshL.rotation.z = 0.25;
    picoWingL.add(wMeshL);

    picoWingR = new THREE.Group();
    picoWingR.position.set(0.84, -0.02, 0.02);
    const wMeshR = new THREE.Mesh(S.wing, wingMat);
    wMeshR.position.set(0.08, -0.05, 0);
    wMeshR.rotation.z = -0.25;
    picoWingR.add(wMeshR);

    mascot.add(picoWingL, picoWingR);
  }

  // Vex: Dark glossy visor + springy antenna with status LED orb
  let vexAntenna: THREE.Group | null = null;
  let vexLedMat: THREE.MeshStandardMaterial | null = null;
  if (isVex) {
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: "#090d16",
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const stemMat = new THREE.MeshStandardMaterial({
      color: "#64748b",
      metalness: 0.85,
      roughness: 0.25,
    });
    vexLedMat = new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#38bdf8",
      emissiveIntensity: 1.5,
      roughness: 0.15,
    });
    disposableMats.push(visorMat, stemMat, vexLedMat);

    const visorMesh = new THREE.Mesh(S.visor, visorMat);
    visorMesh.position.set(0, 0.08, 0.7);
    mascot.add(visorMesh);

    vexAntenna = new THREE.Group();
    vexAntenna.position.set(0, 0.82, 0);
    const stemGeo = new THREE.CylinderGeometry(0.024, 0.032, 0.3, 12);
    disposableGeos.push(stemGeo);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.position.y = 0.14;
    const tipMesh = new THREE.Mesh(S.sphere, vexLedMat);
    tipMesh.scale.setScalar(0.085);
    tipMesh.position.y = 0.31;
    vexAntenna.add(stemMesh, tipMesh);
    mascot.add(vexAntenna);
  }

  // Luma: Glowing inner core orb that shifts hue by state
  let lumaCore: THREE.Mesh | null = null;
  let lumaCoreMat: THREE.MeshStandardMaterial | null = null;
  if (isLuma) {
    lumaCoreMat = new THREE.MeshStandardMaterial({
      color: "#67e8f9",
      emissive: "#67e8f9",
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    disposableMats.push(lumaCoreMat);
    lumaCore = new THREE.Mesh(S.sphere, lumaCoreMat);
    lumaCore.scale.setScalar(0.32);
    lumaCore.position.set(0, -0.04, 0);
    mascot.add(lumaCore);
  }

  // ---------------- Eyes ----------------

  const eyes = charData.eyes.map((seat, i) => {
    const anchor = new THREE.Group();
    anchor.position
      .copy(seat.position)
      .addScaledVector(seat.normal, isVex ? 0.01 : -0.012);
    anchor.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      seat.normal
    );
    if (!isVex) anchor.rotateZ(i === 0 ? -0.04 : 0.04);

    const ball = new THREE.Mesh(S.eye, eyeMat);
    if (isVex) ball.scale.set(1.1, 0.95, 0.4);
    const happy = new THREE.Mesh(S.happy, eyeMat);
    const xGroup = new THREE.Group();
    xGroup.add(
      new THREE.Mesh(S.xStrokeA, eyeMat),
      new THREE.Mesh(S.xStrokeB, eyeMat)
    );
    xGroup.visible = false;

    anchor.add(ball, happy, xGroup);
    mascot.add(anchor);
    return { ball, happy, xGroup };
  });

  // ---------------- Glasses / Focus Visor Ring ----------------

  const glasses = new THREE.Group();
  mascot.add(glasses);
  const lenses = charData.eyes.map((seat, i) => {
    const lensGroup = new THREE.Group();
    lensGroup.position.copy(seat.position).addScaledVector(seat.normal, 0.11);
    lensGroup.position.y += 0.01;
    const facing = new THREE.Vector3(
      seat.normal.x * 0.4,
      seat.normal.y * 0.2,
      1
    ).normalize();
    lensGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), facing);
    lensGroup.add(
      new THREE.Mesh(S.lensRim, frameMat),
      new THREE.Mesh(S.lens, glassMat)
    );
    if (!isVex) {
      const temple = new THREE.Mesh(S.temple, frameMat);
      temple.position.set(i === 0 ? 0.19 : -0.19, 0.02, 0);
      temple.scale.x = i === 0 ? 1 : -1;
      lensGroup.add(temple);
    }
    glasses.add(lensGroup);
    return lensGroup;
  });

  const innerPoint = (lensObj: THREE.Group, side: number): THREE.Vector3 =>
    new THREE.Vector3(side * 0.19, 0.01, 0)
      .applyQuaternion(lensObj.quaternion)
      .add(lensObj.position);
  const bridgeA = innerPoint(lenses[1], 1);
  const bridgeB = innerPoint(lenses[0], -1);
  const bridgeGeo = new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(
      bridgeA,
      new THREE.Vector3(
        0,
        Math.max(bridgeA.y, bridgeB.y) + 0.055,
        Math.max(bridgeA.z, bridgeB.z) + 0.035
      ),
      bridgeB
    ),
    22,
    0.021,
    8,
    false
  );
  disposableGeos.push(bridgeGeo);
  glasses.add(new THREE.Mesh(bridgeGeo, frameMat));

  // ---------------- Shared State Props ----------------

  const bubbles = [0, 1, 2].map(() => new THREE.Group());
  const dotInkMat = new THREE.MeshPhysicalMaterial({
    color: "#0f172a",
    roughness: 0.2,
  });
  disposableMats.push(dotInkMat);
  const addSphere = (
    group: THREE.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    mat: THREE.Material
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(S.sphere, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(r);
    group.add(mesh);
    return mesh;
  };
  addSphere(bubbles[0], 0, 0, 0, 0.052, pearlMat);
  addSphere(bubbles[1], 0, 0, 0, 0.082, pearlMat);
  addSphere(bubbles[2], 0, 0, 0, 0.175, pearlMat);
  addSphere(bubbles[2], -0.15, -0.05, -0.01, 0.12, pearlMat);
  addSphere(bubbles[2], 0.15, -0.04, -0.01, 0.12, pearlMat);
  addSphere(bubbles[2], 0.03, 0.1, -0.03, 0.12, pearlMat);
  const thinkDots = [-0.075, 0, 0.075].map((x) =>
    addSphere(bubbles[2], x, -0.01, 0.175, 0.027, dotInkMat)
  );
  bubbles.forEach((g, i) => g.position.set(...BUBBLE_AT[i]));
  root.add(...bubbles);

  // Golden Data-Orb (Working)
  const dataOrb = new THREE.Group();
  const orbCore = new THREE.Mesh(S.sphere, orbCoreMat);
  orbCore.scale.setScalar(0.074);
  const orbHalo = new THREE.Mesh(S.sphere, orbHaloMat);
  orbHalo.scale.setScalar(0.142);
  dataOrb.add(orbCore, orbHalo);
  dataOrb.visible = false;
  root.add(dataOrb);

  // Celebratory Sparkles (Done)
  const sparkleColors = ["#fde047", "#67e8f9", "#a7f3d0", "#f9a8d4", "#c4b5fd"];
  const sparkles = sparkleColors.map((col) => {
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    });
    disposableMats.push(mat);
    const mesh = new THREE.Mesh(S.sparkle, mat);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  // Error Warning `!`
  const errorGroup = new THREE.Group();
  const bangStemMesh = new THREE.Mesh(S.bangStem, errMat);
  bangStemMesh.position.y = 0.16;
  const bangDotMesh = new THREE.Mesh(S.sphere, errMat);
  bangDotMesh.scale.setScalar(0.05);
  bangDotMesh.position.y = -0.04;
  errorGroup.add(bangStemMesh, bangDotMesh);
  const errSparks = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(S.sparkle, errMat);
    m.scale.setScalar(0.036);
    errorGroup.add(m);
    return m;
  });
  errorGroup.visible = false;
  root.add(errorGroup);

  // Sweat drop (Limit)
  const sweatMesh = new THREE.Mesh(S.drop, waterMat);
  sweatMesh.visible = false;
  mascot.add(sweatMesh);

  // ---------------- Animation Loop ----------------

  const motionQuery =
    typeof matchMedia === "undefined"
      ? null
      : matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now() / 1000;
  let last = start;
  let raf = 0;
  let visible = true;
  let stateSince = 0;
  let lastState: MascotState = options.state;
  let pose = createRestPose();
  applyStatePose(pose, options.state);
  let fromPose: MascotPose | null = null;
  let blendAt = 0;
  let blinkAt = 1.2 + Math.random() * 2;
  let gaze = { x: 0, y: 0, at: 0 };
  const aim = { eyeX: 0, eyeY: 0, headX: 0, headY: 0 };
  let pointer: { x: number; y: number } | null = null;
  const orbPos = orbPath(0, new THREE.Vector3());
  const spPos = new THREE.Vector3();
  let lastDraw = 0;

  const whiteCol = new THREE.Color("#ffffff");
  const greyCol = new THREE.Color("#c0c7d0");
  const errTintCol = new THREE.Color("#ffd4d8");
  const lumaGlassBase = new THREE.Color("#f0f9ff");
  const currentCoreCol = LUMA_CORE_COLORS[options.state].clone();
  const currentLedCol = VEX_LED_COLORS[options.state].clone();

  const computeTarget = (t: number): MascotPose => {
    const state = options.state;
    const since = t - stateSince;
    const p = createRestPose();
    applyStatePose(p, state);
    const breath = Math.sin(t * 1.65);
    const calm = state === "idle" || (state === "done" && since > 1.2);

    if (calm) {
      if (options.followPointer && pointer) {
        p.lookX = aim.eyeX * 0.028;
        p.lookY = aim.eyeY * 0.022;
      } else {
        if (t > gaze.at) {
          gaze = {
            x: (Math.random() - 0.5) * 0.036,
            y: (Math.random() - 0.5) * 0.022,
            at: t + 1.6 + Math.random() * 2.5,
          };
        }
        p.lookX = gaze.x;
        p.lookY = gaze.y;
      }
      p.y = isLuma
        ? 0.14 + 0.06 * Math.sin(t * 1.8)
        : 0.026 * Math.max(0, Math.sin(t * 1.15));
      p.sy = 1 + 0.02 * breath;
      p.sx = 1 - 0.011 * breath;
      p.tilt = 0.022 * Math.sin(t * 0.72);
      p.yaw = 0.065 * Math.sin(t * 0.45);
      if (state === "done") {
        const settle = since >= 3.2;
        p.happy = settle ? 0 : 1;
        p.swarm = settle ? 0 : 1;
        p.wingFlap = settle ? 0 : 1;
      }
    } else if (state === "thinking") {
      p.y = isLuma ? 0.16 + 0.04 * Math.sin(t * 1.4) : 0;
      p.lookX += 0.005 * Math.sin(t * 0.9);
      p.tilt = 0.07 + 0.015 * Math.sin(t * 0.85);
      p.yaw = 0.19;
      p.pitch = -0.09;
      p.sy = 1 + 0.015 * breath;
    } else if (state === "working") {
      p.y = isLuma ? 0.15 + 0.05 * Math.sin(t * 2.2) : 0;
      const dx = clamp(orbPos.x / 1.18, -1, 1);
      p.lookX = dx * 0.032 * (orbPos.z < 0 ? 0.5 : 1);
      p.lookY = 0.02;
      p.yaw = dx * 0.34;
      p.pitch = -0.08;
      p.tilt = -dx * 0.045;
      p.sy = 1 + 0.016 * breath;
    } else if (state === "done") {
      const u = since / 1.2;
      const baseHover = isLuma ? 0.14 : 0;
      if (u < 0.15) {
        const s = Math.sin((u / 0.15) * Math.PI);
        p.y = baseHover;
        p.sy = 1 - 0.14 * s;
        p.sx = 1 + 0.11 * s;
      } else if (u < 0.72) {
        const v = (u - 0.15) / 0.57;
        p.y = baseHover + 0.5 * 4 * v * (1 - v);
        p.sy = 1 + 0.09 * Math.sin(v * Math.PI);
        p.sx = 1 - 0.06 * Math.sin(v * Math.PI);
      } else if (u < 0.9) {
        const s = Math.sin(((u - 0.72) / 0.18) * Math.PI);
        p.y = baseHover;
        p.sy = 1 - 0.12 * s;
        p.sx = 1 + 0.1 * s;
      } else {
        p.y = baseHover;
      }
      p.tilt = -0.075 * Math.sin(u * Math.PI * 2);
    } else if (state === "error") {
      p.y = isLuma ? 0.12 : 0;
      const u = since % 1.6;
      const shake = u < 0.55 ? 1 - u / 0.55 : 0;
      p.x = 0.052 * Math.sin(u * 46) * shake;
      p.tilt = 0.05 * Math.sin(u * 46) * shake;
      p.sx = 1.03;
      p.sy = 0.95;
      p.pitch = 0.06;
    } else if (state === "limit") {
      p.y = isLuma ? 0.08 + 0.02 * Math.sin(t * 2) : 0;
      const u = since % 2.2;
      const shiver = u < 0.65 ? 1 - u / 0.65 : 0;
      p.x = 0.026 * Math.sin(u * 36) * shiver;
      p.sx = 1.01;
      p.sy = 0.96;
      p.pitch = 0.05;
    }

    p.x += aim.headX * 0.05;
    p.yaw += aim.headX * 0.42;
    p.pitch -= aim.headY * 0.22;

    if (t > blinkAt + 0.15) {
      blinkAt = t + (state === "limit" ? 5.5 : 3.2) + Math.random() * 3.2;
    }
    const b = (t - blinkAt) / 0.15;
    if (b >= 0 && b <= 1 && p.happy < 0.5 && p.xEye < 0.5) {
      p.blink = b < 0.4 ? b / 0.4 : 1 - (b - 0.4) / 0.6;
    }
    return p;
  };

  const step = (t: number, dt: number) => {
    if (options.state !== lastState) {
      fromPose = { ...pose };
      blendAt = t;
      stateSince = t;
      lastState = options.state;
    }
    const pt = options.followPointer ? pointer : null;
    const ke = 1 - Math.exp(-dt * 12);
    const kh = 1 - Math.exp(-dt * 5);
    aim.eyeX += ((pt?.x ?? 0) - aim.eyeX) * ke;
    aim.eyeY += ((pt?.y ?? 0) - aim.eyeY) * ke;
    aim.headX += ((pt?.x ?? 0) - aim.headX) * kh;
    aim.headY += ((pt?.y ?? 0) - aim.headY) * kh;

    orbPath(t, orbPos);
    const goal = computeTarget(t);
    const s = fromPose ? Math.min(1, (t - blendAt) / 0.38) : 1;
    const blend = s * s * s * (s * (s * 6 - 15) + 10);
    if (s >= 1) fromPose = null;
    const ease = 1 - Math.exp(-dt * 10);

    for (const key of Object.keys(goal) as (keyof MascotPose)[]) {
      if (fromPose && s < 1 && EXACT_KEYS.includes(key) && key !== "blink") {
        pose[key] = fromPose[key] + (goal[key] - fromPose[key]) * blend;
      } else {
        pose[key] = EXACT_KEYS.includes(key)
          ? goal[key]
          : pose[key] + (goal[key] - pose[key]) * ease;
      }
    }

    if (lumaCoreMat) {
      currentCoreCol.lerp(LUMA_CORE_COLORS[options.state], ease);
      lumaCoreMat.color.copy(currentCoreCol);
      lumaCoreMat.emissive.copy(currentCoreCol);
    }
    if (isVex && vexLedMat) {
      currentLedCol.lerp(VEX_LED_COLORS[options.state], ease);
      eyeMat.color.copy(currentLedCol);
      if ("emissive" in eyeMat) {
        eyeMat.emissive.copy(currentLedCol);
      }
      vexLedMat.color.copy(currentLedCol);
      vexLedMat.emissive.copy(currentLedCol);
    }
  };

  const applyToScene = (t: number) => {
    const p = pose;
    pivot.position.set(p.x, SEAT + p.y, 0);
    pivot.rotation.set(p.pitch, p.yaw, p.tilt);
    pivot.scale.set(p.sx, p.sy, p.sx);

    const lift = clamp(p.y / 0.55, 0, 1);
    shadowMesh.position.x = p.x;
    shadowMesh.scale.setScalar(1 - lift * 0.42);
    shadeMat.opacity = 1 - lift * 0.6;

    if (isLuma) {
      skin.color.copy(lumaGlassBase).lerp(greyCol, p.gloom * 0.45);
      if (lumaCore) {
        const pulse = 0.31 + 0.03 * Math.sin(t * 3.2);
        lumaCore.scale.setScalar(pulse);
      }
    } else {
      skin.color.copy(whiteCol).lerp(greyCol, p.gloom * 0.8);
      if (p.blushErr > 0.01 && !isVex) {
        skin.color.lerp(errTintCol, p.blushErr * 0.7);
      }
      if (options.character === "kibo") {
        skin.sheen = 0.92 * (1 - p.gloom * 0.6);
      }
    }

    if (isPico && picoWingL && picoWingR) {
      const flapSpeed = p.swarm > 0.2 ? 22 : 13;
      const flapAmp = 0.08 + p.wingFlap * 0.52;
      const angle = Math.sin(t * flapSpeed) * flapAmp;
      picoWingL.rotation.z = angle;
      picoWingR.rotation.z = -angle;
    }

    if (isVex && vexAntenna) {
      vexAntenna.rotation.z =
        -p.tilt * 1.4 + Math.sin(t * 5) * (0.04 + p.errorFx * 0.18);
      vexAntenna.rotation.x = p.pitch * 0.8;
    }

    for (const eye of eyes) {
      const squash = (1 - 0.9 * p.blink) * (1 - 0.56 * p.squint);
      const widen = 1 + 0.08 * p.blink + 0.1 * p.squint;
      const open = Math.max(0, 1 - p.happy - p.xEye);

      eye.ball.visible = open > 0.02;
      eye.ball.scale.set(
        p.size * widen * (isVex ? 1.1 : 1),
        Math.max(0.001, p.size * squash * open),
        isVex ? 0.4 : 1
      );
      eye.ball.position.set(p.lookX, p.lookY - 0.028 * p.squint, 0);

      eye.happy.visible = p.happy > 0.02;
      eye.happy.scale.setScalar(Math.max(0.001, p.happy));
      eye.happy.position.set(p.lookX * 0.5, 0, 0);

      eye.xGroup.visible = p.xEye > 0.02;
      eye.xGroup.scale.setScalar(Math.max(0.001, p.xEye));
      eye.xGroup.position.set(p.lookX * 0.3, 0, 0);
    }

    glasses.visible = p.glasses > 0.01;
    glasses.position.y = (1 - p.glasses) * 0.36;
    frameMat.opacity = clamp(p.glasses * 1.5, 0, 1);
    glassMat.opacity = 0.16 * p.glasses;

    const life = (t / 2.6) % 1;
    bubbles.forEach((g, i) => {
      const show =
        smooth(0.04 + i * 0.12, 0.14 + i * 0.12, life) *
        (1 - smooth(0.9, 0.98, life)) *
        p.think;
      g.visible = show > 0.01;
      g.scale.setScalar(
        Math.max(0.001, (0.5 + 0.5 * show) * Math.min(1, show * 3))
      );
      g.position.x = BUBBLE_AT[i][0] + p.x * 0.6;
      g.position.y = BUBBLE_AT[i][1] + 0.022 * Math.sin(t * 2 + i);
    });
    thinkDots.forEach((d, j) => {
      d.position.y = -0.01 + 0.03 * Math.max(Math.sin(t * 7 - j * 0.9), 0);
    });

    dataOrb.visible = p.orb > 0.02;
    if (dataOrb.visible) {
      dataOrb.position.copy(orbPos);
      dataOrb.position.x += p.x;
      const pulse = 1 + 0.12 * Math.sin(t * 6);
      dataOrb.scale.setScalar(p.orb * pulse);
    }

    sparkles.forEach((sp, i) => {
      const pop = clamp(p.swarm * 1.4 - i * 0.08, 0, 1);
      sp.visible = pop > 0.02;
      if (!sp.visible) return;
      sparklePath(t, i, spPos);
      const away = 1 - p.swarm;
      spPos.x *= 1 + away * 1.3;
      spPos.z *= 1 + away * 1.3;
      spPos.y += away * 0.6;
      sp.position.copy(spPos);
      sp.position.x += p.x;
      sp.scale.setScalar(
        0.068 * pop * (0.85 + 0.25 * Math.sin(t * 8 + i))
      );
      sp.rotation.set(t * 2.2 + i, t * 3.1 + i, 0);
    });

    errorGroup.visible = p.errorFx > 0.02;
    if (errorGroup.visible) {
      const topY = isVex ? 1.24 : 1.08;
      errorGroup.position.set(p.x, topY + 0.05 * Math.sin(t * 6), 0.15);
      errorGroup.scale.setScalar(p.errorFx);
      errSparks.forEach((sp, i) => {
        const a = t * 3.5 + (i * Math.PI * 2) / 3;
        sp.position.set(
          Math.cos(a) * 0.22,
          0.1 + Math.sin(a * 1.5) * 0.12,
          Math.sin(a) * 0.14
        );
        sp.rotation.z = t * 4 + i;
      });
    }

    const slide = (t * 0.45) % 1;
    sweatMesh.visible = p.sweat > 0.02;
    sweatMesh.position.set(isVex ? 0.72 : 0.74, 0.72 - slide * 0.16, 0.36);
    sweatMesh.scale.setScalar(
      0.082 *
        p.sweat *
        smooth(0, 0.12, slide) *
        (1 - smooth(0.8, 1, slide)) +
        0.0001
    );
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w && h) renderer.setSize(w, h, false);
  };
  resize();

  const isMoving = () => options.animate && !motionQuery?.matches;

  const tick = (now: number) => {
    raf = 0;
    if (!visible) return;
    const t = now / 1000 - start;
    if (!isMoving()) {
      pose = createRestPose();
      applyStatePose(pose, options.state);
      orbPath(0.6, orbPos);
      applyToScene(1.1);
      renderer.render(scene, camera);
      return;
    }

    const since = t - stateSince;
    const calm =
      !pointer &&
      !fromPose &&
      (options.state === "idle" ||
        (options.state === "done" && since > 4) ||
        options.state === "thinking");

    if (now - lastDraw < (calm ? 1000 / 30 : 1000 / 60) - 1) {
      raf = requestAnimationFrame(tick);
      return;
    }
    lastDraw = now;
    const dt = Math.min(0.1, Math.max(0, now / 1000 - last));
    last = now / 1000;
    step(t, dt);
    applyToScene(t);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver((entries) => {
          visible = !!entries[entries.length - 1]?.isIntersecting;
          if (visible) {
            last = performance.now() / 1000;
            schedule();
          }
        });
  observer?.observe(canvas);

  const onPointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = (event.clientX - (box.left + box.width / 2)) / box.width;
    const y = (box.top + box.height / 2 - event.clientY) / box.height;
    pointer = { x: clamp(x * 1.6, -1, 1), y: clamp(y * 1.6, -1, 1) };
  };
  const onLeave = () => {
    pointer = null;
  };
  const onMotion = () => schedule();

  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  motionQuery?.addEventListener("change", onMotion);
  schedule();

  return {
    update(next: Partial<MountOptions>) {
      Object.assign(options, next);
      last = performance.now() / 1000;
      schedule();
    },
    resize() {
      resize();
      schedule();
    },
    destroy() {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      motionQuery?.removeEventListener("change", onMotion);
      disposableMats.forEach((m) => m.dispose());
      disposableGeos.forEach((g) => g.dispose());
      environment?.dispose();
      pmrem?.dispose();
      renderer.dispose();
    },
  };
}

// ------------------------------------------------------- Liquid Glass Pill CSS

const PILL_CSS = `
@keyframes mascot-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: -100% 50%; }
}
.mascot-shimmer {
  background-image: linear-gradient(to right, #71717a 20%, #d4d4d8 50%, #71717a 80%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: mascot-shimmer 2.4s ease-in-out infinite;
}
.dark .mascot-shimmer {
  background-image: linear-gradient(to right, #8e8e98 20%, #f4f4f5 50%, #8e8e98 80%);
}
.mascot-pill {
  position: relative;
  isolation: isolate;
  color: #18181b;
  background: linear-gradient(180deg, rgba(255,255,255,0.65), rgba(255,255,255,0.28));
  -webkit-backdrop-filter: blur(8px) saturate(210%) brightness(1.08);
  backdrop-filter: blur(8px) saturate(210%) brightness(1.08);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.95),
    inset 0 -10px 16px -10px rgba(255,255,255,0.75),
    inset 0 6px 12px -8px rgba(0,0,0,0.08),
    0 0 0 0.5px rgba(0,0,0,0.06),
    0 10px 26px rgba(15,23,42,0.12),
    0 2px 5px rgba(15,23,42,0.06);
}
.mascot-pill::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  background: linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.25) 35%, rgba(255,255,255,0.06) 60%, rgba(255,255,255,0.85) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}
.dark .mascot-pill {
  color: #fafafa;
  background: linear-gradient(180deg, rgba(46,48,58,0.8), rgba(22,23,30,0.74));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.16),
    0 0 0 0.5px rgba(255,255,255,0.09),
    0 10px 26px rgba(0,0,0,0.48),
    0 2px 5px rgba(0,0,0,0.3);
}
.dark .mascot-pill::before {
  background: linear-gradient(155deg, rgba(255,255,255,0.34), rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.16));
}
.mascot-status { color: #64748b; }
.dark .mascot-status { color: #a1a1aa; }
.mascot-status.mascot-shimmer { color: transparent; }
.mascot-status-error { color: #e11d48; }
.dark .mascot-status-error { color: #fb7185; }
@media (prefers-reduced-motion: reduce) {
  .mascot-shimmer { animation: none; background: none; color: #71717a; }
}
`;

export function DesktopMascot({
  character = "kibo",
  state = "idle",
  size = 240,
  name,
  showTag = true,
  statusLabels,
  animate = true,
  followPointer = false,
  className = "",
}: DesktopMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<MascotHandle | null>(null);
  const [failed, setFailed] = useState(false);

  const resolvedName =
    name ??
    DESKTOP_MASCOT_CHARACTERS.find((c) => c.id === character)?.name ??
    "Kibo";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setFailed(false);
    const handle = mountMascot(canvas, {
      character,
      state,
      animate,
      followPointer,
    });
    if (!handle) {
      setFailed(true);
      return;
    }
    handleRef.current = handle;
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => handle.resize());
    ro?.observe(canvas);
    return () => {
      ro?.disconnect();
      handle.destroy();
      handleRef.current = null;
    };
  }, [character]);

  useEffect(() => {
    handleRef.current?.update({ state, animate, followPointer });
  }, [state, animate, followPointer]);

  const labels: Record<MascotState, string | null> = {
    ...DEFAULT_STATUS,
    ...statusLabels,
  };
  const status = labels[state] ?? null;
  const shownStatus = useRef<string | null>(status);
  if (status) shownStatus.current = status;

  const shimmer = state === "thinking" || state === "working";
  const isError = state === "error";
  const font = clamp(size * 0.092, 11, 28);

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${className}`}
      style={{ width: size, maxWidth: "100%" }}
    >
      <style>{PILL_CSS}</style>
      {failed ? (
        <svg
          viewBox="0 0 200 200"
          role="img"
          aria-label={resolvedName}
          className="w-full h-auto"
        >
          <circle cx="100" cy="108" r="64" fill="#94a3b8" />
          <ellipse cx="76" cy="96" rx="8" ry="14" fill="#0f172a" />
          <ellipse cx="124" cy="96" rx="8" ry="14" fill="#0f172a" />
        </svg>
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${resolvedName}${status ? `, ${status}` : ""}`}
          style={{ width: "100%", aspectRatio: "1 / 1", display: "block" }}
        />
      )}

      {showTag && (
        <div
          aria-hidden="true"
          className="mascot-pill relative z-10 flex flex-col items-center"
          style={{
            marginTop: -size * 0.14,
            borderRadius: font * 0.68,
            padding: `${font * 0.38}px ${font * 0.88}px`,
            minWidth: font * 4.3,
          }}
        >
          <span
            className="block font-semibold tracking-tight"
            style={{ fontSize: font, lineHeight: 1.2 }}
          >
            {resolvedName}
          </span>
          <div
            className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
            style={{
              gridTemplateRows: status ? "1fr" : "0fr",
              opacity: status ? 1 : 0,
            }}
          >
            <div className="overflow-hidden">
              <span
                className={`mascot-status block whitespace-nowrap text-center font-medium ${
                  shimmer ? "mascot-shimmer" : ""
                } ${isError ? "mascot-status-error" : ""}`}
                style={{
                  fontSize: font * 0.8,
                  lineHeight: 1.3,
                  paddingTop: font * 0.1,
                }}
              >
                {shownStatus.current}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { DesktopMascot as AiMascot3D };
export default DesktopMascot;
