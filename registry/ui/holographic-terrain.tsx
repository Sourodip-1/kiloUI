"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export type HolographicTerrainVariant =
  | "cyber"
  | "topographic"
  | "thermal"
  | "alpine";

export interface HolographicTerrainProps {
  /** Color & atmospheric preset. */
  variant?: HolographicTerrainVariant;
  /** Peak terrain elevation scale. */
  elevation?: number;
  /** Holographic grid line density across the terrain plane. */
  gridDensity?: number;
  /** Topographic contour line frequency. */
  contourFrequency?: number;
  /** Terrain drift animation speed multiplier. */
  speed?: number;
  /** Initial camera tilt angle in degrees (from horizontal). */
  cameraTilt?: number;
  /** Opacity of the holographic grid overlay (0–1). */
  wireframeOpacity?: number;
  /** Show minimal corner telemetry HUD. */
  showHud?: boolean;
  /** Enable pointer raycasting, radar ring, sonar pulses, and drag-orbit. */
  interactive?: boolean;
  /** Additional container classes. */
  className?: string;
}

interface VariantPalette {
  bg: string;
  deep: string;
  low: string;
  mid: string;
  high: string;
  peak: string;
  accent: string;
  hudText: string;
  hudBorder: string;
  label: string;
}

const VARIANT_PALETTES: Record<HolographicTerrainVariant, VariantPalette> = {
  cyber: {
    bg: "#040714",
    deep: "#060b1f",
    low: "#1e1b4b",
    mid: "#6d28d9",
    high: "#06b6d4",
    peak: "#a5f3fc",
    accent: "#22d3ee",
    hudText: "text-cyan-300/90",
    hudBorder: "border-cyan-400/25",
    label: "CYBER // SECTOR-01",
  },
  topographic: {
    bg: "#050d0a",
    deep: "#071410",
    low: "#1e293b",
    mid: "#059669",
    high: "#f59e0b",
    peak: "#fef08a",
    accent: "#34d399",
    hudText: "text-emerald-300/90",
    hudBorder: "border-emerald-400/25",
    label: "TOPO // SURVEY-04",
  },
  thermal: {
    bg: "#0c0412",
    deep: "#14071f",
    low: "#4c1d95",
    mid: "#dc2626",
    high: "#f97316",
    peak: "#fde047",
    accent: "#fb923c",
    hudText: "text-amber-300/90",
    hudBorder: "border-orange-400/25",
    label: "THERMAL // IR-SCAN",
  },
  alpine: {
    bg: "#050814",
    deep: "#0b1124",
    low: "#1e293b",
    mid: "#475569",
    high: "#38bdf8",
    peak: "#f0f9ff",
    accent: "#7dd3fc",
    hudText: "text-sky-200/90",
    hudBorder: "border-sky-300/25",
    label: "ALPINE // GLACIAL",
  },
};

const MAX_PULSES = 4;

// Shared deterministic 2D noise + FBM mirrored between GLSL and CPU
// so telemetry beacons and HUD elevation match the rendered terrain.
function fract(x: number): number {
  return x - Math.floor(x);
}

function hash2D(px: number, py: number): number {
  const h = Math.sin(px * 127.1 + py * 311.7) * 43758.5453123;
  return fract(h);
}

function valueNoise2D(px: number, py: number): number {
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function sampleTerrainHeight(
  wx: number,
  wz: number,
  time: number,
  elevation: number
): number {
  let x = wx * 0.38 + time * 0.14;
  let z = wz * 0.38 - time * 0.09;

  let sum = 0;
  let amp = 0.52;
  let freq = 1.0;

  for (let i = 0; i < 5; i++) {
    const n = valueNoise2D(x * freq, z * freq);
    // Ridged + smooth FBM blend for crisp mountain spines and valleys
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
    const blended = n * 0.45 + ridge * ridge * 0.55;
    sum += blended * amp;
    // Slight domain rotation per octave
    const nx = x * 0.8 - z * 0.6;
    const nz = x * 0.6 + z * 0.8;
    x = nx + 1.7;
    z = nz - 1.3;
    freq *= 2.03;
    amp *= 0.48;
  }

  // Gentle radial basin taper near edges
  const r = Math.sqrt(wx * wx + wz * wz) / 5.0;
  const mask = Math.max(0, 1.0 - Math.pow(Math.min(r, 1.0), 2.4));
  return (sum - 0.32) * elevation * (0.35 + 0.65 * mask);
}

const TERRAIN_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uElevation;
uniform vec3 uCursor; // xy = world XZ, z = active (0..1)
uniform vec4 uPulses[${MAX_PULSES}]; // xy = world XZ, z = birthTime, w = strength

varying vec2 vWorldXZ;
varying float vHeight;
varying float vNormHeight;
varying float vPulseWave;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float terrainFbm(vec2 worldXZ, float t) {
  vec2 p = worldXZ * 0.38 + vec2(t * 0.14, -t * 0.09);
  float sum = 0.0;
  float amp = 0.52;
  float freq = 1.0;

  for (int i = 0; i < 5; i++) {
    float n = valueNoise(p * freq);
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    float blended = n * 0.45 + ridge * ridge * 0.55;
    sum += blended * amp;
    p = mat2(0.8, -0.6, 0.6, 0.8) * p + vec2(1.7, -1.3);
    freq *= 2.03;
    amp *= 0.48;
  }

  float r = length(worldXZ) / 5.0;
  float mask = max(0.0, 1.0 - pow(min(r, 1.0), 2.4));
  return (sum - 0.32) * uElevation * (0.35 + 0.65 * mask);
}

void main() {
  // PlaneGeometry rotated -PI/2 around X: local xy -> world (x, -y)
  vec2 worldXZ = vec2(position.x, -position.y);
  float h = terrainFbm(worldXZ, uTime);

  // Localized cursor elevation lift
  if (uCursor.z > 0.001) {
    float dCursor = length(worldXZ - uCursor.xy);
    float lift = exp(-dCursor * dCursor * 1.15) * 0.38 * uCursor.z * max(0.4, uElevation);
    h += lift;
  }

  // Expanding radial sonar pulse displacement
  float pulseAccum = 0.0;
  for (int i = 0; i < ${MAX_PULSES}; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.w > 0.001) {
      float age = uTime - pulse.z;
      if (age >= 0.0 && age < 4.0) {
        float radius = age * 2.6;
        float dist = length(worldXZ - pulse.xy);
        float ring = exp(-pow((dist - radius) * 3.2, 2.0));
        float fade = (1.0 - age / 4.0) * pulse.w;
        h += ring * fade * 0.22;
        pulseAccum += ring * fade;
      }
    }
  }

  vec3 displaced = vec3(position.x, position.y, position.z + h);
  vWorldXZ = worldXZ;
  vHeight = h;
  vNormHeight = clamp((h / max(uElevation, 0.05)) * 0.85 + 0.35, 0.0, 1.0);
  vPulseWave = clamp(pulseAccum, 0.0, 1.5);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uGridDensity;
uniform float uContourFrequency;
uniform float uWireframeOpacity;
uniform vec2 uResolution;
uniform vec3 uCursor; // xy = world XZ, z = active (0..1)
uniform vec3 uBgColor;
uniform vec3 uColorDeep;
uniform vec3 uColorLow;
uniform vec3 uColorMid;
uniform vec3 uColorHigh;
uniform vec3 uColorPeak;
uniform vec3 uAccentColor;

varying vec2 vWorldXZ;
varying float vHeight;
varying float vNormHeight;
varying float vPulseWave;

vec3 sampleHeightRamp(float t) {
  float x = clamp(t, 0.0, 1.0);
  vec3 c = mix(uColorDeep, uColorLow, smoothstep(0.0, 0.28, x));
  c = mix(c, uColorMid, smoothstep(0.24, 0.56, x));
  c = mix(c, uColorHigh, smoothstep(0.52, 0.82, x));
  c = mix(c, uColorPeak, smoothstep(0.78, 1.0, x));
  return c;
}

void main() {
  // Base height-mapped terrain color
  vec3 baseColor = sampleHeightRamp(vNormHeight);

  // Subtle slope shading via screen-space derivatives
  vec3 dpdx = dFdx(vec3(vWorldXZ.x, vHeight, vWorldXZ.y));
  vec3 dpdy = dFdy(vec3(vWorldXZ.x, vHeight, vWorldXZ.y));
  vec3 nrm = normalize(cross(dpdy, dpdx));
  float fresnel = pow(1.0 - clamp(abs(nrm.y), 0.0, 1.0), 1.6);
  baseColor += uAccentColor * fresnel * 0.16;

  // Anti-aliased topographic contour lines using fwidth()
  float contourPhase = vHeight * uContourFrequency;
  float contourFrac = abs(fract(contourPhase - 0.5) - 0.5);
  float contourWidth = max(fwidth(contourPhase), 0.0001);
  float contourLine = 1.0 - smoothstep(0.0, contourWidth * 1.45, contourFrac);

  // Emphasize every 5th major index contour
  float majorPhase = contourPhase * 0.2;
  float majorFrac = abs(fract(majorPhase - 0.5) - 0.5);
  float majorWidth = max(fwidth(majorPhase), 0.0001);
  float majorLine = 1.0 - smoothstep(0.0, majorWidth * 1.6, majorFrac);

  // Anti-aliased holographic grid lines using fwidth()
  vec2 gridUv = (vWorldXZ + 5.0) * (uGridDensity * 0.1);
  vec2 gridFrac = abs(fract(gridUv - 0.5) - 0.5);
  vec2 gridFw = max(fwidth(gridUv), vec2(0.0001));
  vec2 gridAA = 1.0 - smoothstep(vec2(0.0), gridFw * 1.35, gridFrac);
  float gridLine = max(gridAA.x, gridAA.y);

  // Compose holographic layers
  vec3 color = baseColor * 0.62;
  color = mix(color, mix(baseColor, uAccentColor, 0.55), gridLine * uWireframeOpacity * 0.72);
  color += uAccentColor * contourLine * (0.42 + 0.35 * vNormHeight);
  color += uColorPeak * majorLine * 0.48;

  // Interactive cursor 3D radar ring
  if (uCursor.z > 0.001) {
    float d = length(vWorldXZ - uCursor.xy);
    float ring1 = 1.0 - smoothstep(0.0, 0.045, abs(d - 0.45));
    float ring2 = 1.0 - smoothstep(0.0, 0.025, abs(d - 0.85));
    float coreGlow = exp(-d * d * 4.5);
    float crossX = (1.0 - smoothstep(0.0, 0.018, abs(vWorldXZ.x - uCursor.x))) * step(d, 0.95) * step(0.18, d);
    float crossZ = (1.0 - smoothstep(0.0, 0.018, abs(vWorldXZ.y - uCursor.y))) * step(d, 0.95) * step(0.18, d);
    float radar = (ring1 * 0.95 + ring2 * 0.45 + coreGlow * 0.35 + (crossX + crossZ) * 0.3) * uCursor.z;
    color += uColorPeak * radar * 0.9;
  }

  // Sonar pulse wave highlight
  if (vPulseWave > 0.001) {
    color += mix(uAccentColor, uColorPeak, 0.6) * vPulseWave * 0.95;
  }

  // Radial edge fade / atmospheric fog into background
  float radialDist = length(vWorldXZ) / 5.0;
  float fog = smoothstep(0.58, 1.0, radialDist);
  color = mix(color, uBgColor, fog);

  gl_FragColor = vec4(color, 1.0);
}
`;

const BEACON_VERTEX_SHADER = /* glsl */ `
attribute float aPhase;
attribute float aScale;

uniform float uTime;
uniform float uPixelRatio;

varying float vPulse;

void main() {
  vPulse = 0.65 + 0.35 * sin(uTime * 2.4 + aPhase);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (26.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const BEACON_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCoreColor;

varying float vPulse;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float halo = exp(-d * 7.5) * 0.85;
  float core = smoothstep(0.16, 0.02, d);
  vec3 col = mix(uColor, uCoreColor, core);
  float alpha = clamp((halo + core) * vPulse, 0.0, 1.0);

  gl_FragColor = vec4(col, alpha);
}
`;

// Precomputed beacon XZ coordinates spread across the terrain interior
const BEACON_COORDS: ReadonlyArray<[number, number]> = [
  [-2.6, -2.2],
  [-1.1, -2.8],
  [1.4, -2.4],
  [2.7, -1.5],
  [-2.9, 0.2],
  [-0.8, -0.5],
  [0.9, -0.7],
  [2.4, 0.6],
  [-2.2, 2.0],
  [-0.4, 1.7],
  [1.5, 2.3],
  [2.8, 2.6],
  [0.0, 0.2],
  [-1.6, 0.9],
];

export function HolographicTerrain({
  variant = "cyber",
  elevation = 1.25,
  gridDensity = 64,
  contourFrequency = 12,
  speed = 0.7,
  cameraTilt = 38,
  wireframeOpacity = 0.65,
  showHud = true,
  interactive = true,
  className,
}: HolographicTerrainProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const hudCoordRef = React.useRef<HTMLSpanElement | null>(null);
  const hudElevRef = React.useRef<HTMLSpanElement | null>(null);
  const hudPulseRef = React.useRef<HTMLSpanElement | null>(null);

  const palette = VARIANT_PALETTES[variant];

  // Keep latest reactive props accessible inside RAF without recreating WebGL context
  const propsRef = React.useRef({
    elevation,
    speed,
    interactive,
    cameraTilt,
  });
  propsRef.current = { elevation, speed, interactive, cameraTilt };

  // Store scene handles so prop updates can mutate uniforms cleanly
  const sceneRefs = React.useRef<{
    terrainUniforms: {
      uTime: { value: number };
      uElevation: { value: number };
      uGridDensity: { value: number };
      uContourFrequency: { value: number };
      uWireframeOpacity: { value: number };
      uResolution: { value: THREE.Vector2 };
      uCursor: { value: THREE.Vector3 };
      uPulses: { value: THREE.Vector4[] };
      uBgColor: { value: THREE.Color };
      uColorDeep: { value: THREE.Color };
      uColorLow: { value: THREE.Color };
      uColorMid: { value: THREE.Color };
      uColorHigh: { value: THREE.Color };
      uColorPeak: { value: THREE.Color };
      uAccentColor: { value: THREE.Color };
    };
    beaconUniforms: {
      uTime: { value: number };
      uPixelRatio: { value: number };
      uColor: { value: THREE.Color };
      uCoreColor: { value: THREE.Color };
    };
    terrainMesh: THREE.Mesh;
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    updateTiltTarget: (deg: number) => void;
    segs: number;
  } | null>(null);

  // Main WebGL lifecycle effect
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const container = containerRef.current;
    if (!container) return;

    const initialPalette = VARIANT_PALETTES[variant];
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPalette.bg);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);

    // Camera orbit state
    const clampPitch = (deg: number) =>
      THREE.MathUtils.degToRad(THREE.MathUtils.clamp(deg, 14, 80));
    let targetYaw = THREE.MathUtils.degToRad(-28);
    let currentYaw = targetYaw;
    let targetPitch = clampPitch(propsRef.current.cameraTilt);
    let currentPitch = targetPitch;
    const cameraDistance = 10.6;

    const updateCameraPosition = () => {
      const cosP = Math.cos(currentPitch);
      camera.position.set(
        Math.sin(currentYaw) * cosP * cameraDistance,
        Math.sin(currentPitch) * cameraDistance,
        Math.cos(currentYaw) * cosP * cameraDistance
      );
      camera.lookAt(0, 0.2, 0);
    };
    updateCameraPosition();

    // Terrain geometry + shader material
    const initialSegs = Math.min(200, Math.max(64, Math.round(gridDensity * 2)));
    const terrainGeo = new THREE.PlaneGeometry(10, 10, initialSegs, initialSegs);

    const pulses = Array.from(
      { length: MAX_PULSES },
      () => new THREE.Vector4(0, 0, -100, 0)
    );

    const terrainUniforms = {
      uTime: { value: 0 },
      uElevation: { value: elevation },
      uGridDensity: { value: gridDensity },
      uContourFrequency: { value: contourFrequency },
      uWireframeOpacity: { value: wireframeOpacity },
      uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uCursor: { value: new THREE.Vector3(0, 0, 0) },
      uPulses: { value: pulses },
      uBgColor: { value: new THREE.Color(initialPalette.bg) },
      uColorDeep: { value: new THREE.Color(initialPalette.deep) },
      uColorLow: { value: new THREE.Color(initialPalette.low) },
      uColorMid: { value: new THREE.Color(initialPalette.mid) },
      uColorHigh: { value: new THREE.Color(initialPalette.high) },
      uColorPeak: { value: new THREE.Color(initialPalette.peak) },
      uAccentColor: { value: new THREE.Color(initialPalette.accent) },
    };

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      vertexShader: TERRAIN_VERTEX_SHADER,
      fragmentShader: TERRAIN_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
    });

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.rotation.x = -Math.PI / 2;
    scene.add(terrainMesh);

    // Floating 3D telemetry peak beacons
    const beaconCount = BEACON_COORDS.length;
    const beaconPositions = new Float32Array(beaconCount * 3);
    const beaconPhases = new Float32Array(beaconCount);
    const beaconScales = new Float32Array(beaconCount);

    for (let i = 0; i < beaconCount; i++) {
      const [bx, bz] = BEACON_COORDS[i];
      beaconPositions[i * 3] = bx;
      beaconPositions[i * 3 + 1] = 0.5;
      beaconPositions[i * 3 + 2] = bz;
      beaconPhases[i] = i * 0.85;
      beaconScales[i] = 0.85 + (i % 3) * 0.25;
    }

    const beaconGeo = new THREE.BufferGeometry();
    const beaconPosAttr = new THREE.BufferAttribute(beaconPositions, 3);
    beaconPosAttr.setUsage(THREE.DynamicDrawUsage);
    beaconGeo.setAttribute("position", beaconPosAttr);
    beaconGeo.setAttribute("aPhase", new THREE.BufferAttribute(beaconPhases, 1));
    beaconGeo.setAttribute("aScale", new THREE.BufferAttribute(beaconScales, 1));

    const beaconUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uColor: { value: new THREE.Color(initialPalette.accent) },
      uCoreColor: { value: new THREE.Color(initialPalette.peak) },
    };

    const beaconMat = new THREE.ShaderMaterial({
      uniforms: beaconUniforms,
      vertexShader: BEACON_VERTEX_SHADER,
      fragmentShader: BEACON_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const beaconPoints = new THREE.Points(beaconGeo, beaconMat);
    scene.add(beaconPoints);

    sceneRefs.current = {
      terrainUniforms,
      beaconUniforms,
      terrainMesh,
      scene,
      renderer,
      updateTiltTarget: (deg: number) => {
        targetPitch = clampPitch(deg);
      },
      segs: initialSegs,
    };

    // Raycasting & pointer interaction state
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    const pointerNdc = new THREE.Vector2();

    let isPointerInside = false;
    let cursorStrength = 0;
    let targetCursorX = 0;
    let targetCursorZ = 0;
    let pulseIndex = 0;

    let isDragging = false;
    let dragMoved = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let simTime = 0;

    const updatePointerHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectPlane(groundPlane, hitPoint);
      if (
        hit &&
        Math.abs(hitPoint.x) <= 5.0 &&
        Math.abs(hitPoint.z) <= 5.0
      ) {
        targetCursorX = hitPoint.x;
        targetCursorZ = hitPoint.z;
        return true;
      }
      return false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      isDragging = true;
      dragMoved = false;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) {
          dragMoved = true;
        }
        targetYaw -= dx * 0.0065;
        targetPitch = THREE.MathUtils.clamp(
          targetPitch + dy * 0.0055,
          THREE.MathUtils.degToRad(14),
          THREE.MathUtils.degToRad(80)
        );
      }
      isPointerInside = updatePointerHit(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      if (isDragging && !dragMoved) {
        if (updatePointerHit(e.clientX, e.clientY)) {
          pulses[pulseIndex].set(targetCursorX, targetCursorZ, simTime, 1.0);
          pulseIndex = (pulseIndex + 1) % MAX_PULSES;
          if (hudPulseRef.current) {
            hudPulseRef.current.textContent = "SONAR // TX";
          }
        }
      }
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    // Visibility, Intersection, and Reduced-Motion state
    let isVisible = true;
    let isTabActive = !document.hidden;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;
    let rafId = 0;
    let lastFrameTime = performance.now();

    const updateBeacons = (t: number, elev: number) => {
      const pos = beaconPosAttr.array as Float32Array;
      for (let i = 0; i < beaconCount; i++) {
        const [bx, bz] = BEACON_COORDS[i];
        const h = sampleTerrainHeight(bx, bz, t, elev);
        const bob = Math.sin(t * 1.8 + beaconPhases[i]) * 0.06;
        pos[i * 3 + 1] = h + 0.34 + bob;
      }
      beaconPosAttr.needsUpdate = true;
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isVisible || !isTabActive) return;

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (!prefersReducedMotion) {
        simTime += dt * propsRef.current.speed;
      }

      terrainUniforms.uTime.value = simTime;
      beaconUniforms.uTime.value = simTime;

      // Smooth inertial camera orbit damping
      const damp = 1.0 - Math.exp(-dt * 8.5);
      currentYaw += (targetYaw - currentYaw) * damp;
      currentPitch += (targetPitch - currentPitch) * damp;
      updateCameraPosition();

      // Smooth cursor radar ring interpolation
      const targetActive =
        propsRef.current.interactive && isPointerInside ? 1.0 : 0.0;
      cursorStrength += (targetActive - cursorStrength) * Math.min(1, dt * 12);
      terrainUniforms.uCursor.value.x +=
        (targetCursorX - terrainUniforms.uCursor.value.x) *
        Math.min(1, dt * 16);
      terrainUniforms.uCursor.value.y +=
        (targetCursorZ - terrainUniforms.uCursor.value.y) *
        Math.min(1, dt * 16);
      terrainUniforms.uCursor.value.z = cursorStrength;

      updateBeacons(simTime, propsRef.current.elevation);

      // Update minimal corner HUD without React re-renders
      if (hudCoordRef.current && hudElevRef.current) {
        if (propsRef.current.interactive && isPointerInside) {
          const cx = terrainUniforms.uCursor.value.x;
          const cz = terrainUniforms.uCursor.value.y;
          const elevVal = sampleTerrainHeight(
            cx,
            cz,
            simTime,
            propsRef.current.elevation
          );
          hudCoordRef.current.textContent = `X ${cx >= 0 ? "+" : ""}${cx.toFixed(2)}  Z ${cz >= 0 ? "+" : ""}${cz.toFixed(2)}`;
          hudElevRef.current.textContent = `ALT ${(elevVal * 100).toFixed(1)}m`;
        } else {
          const centerElev = sampleTerrainHeight(
            0,
            0,
            simTime,
            propsRef.current.elevation
          );
          hudCoordRef.current.textContent = "X +0.00  Z +0.00";
          hudElevRef.current.textContent = `ALT ${(centerElev * 100).toFixed(1)}m`;
        }
      }

      if (hudPulseRef.current) {
        const latestAge = simTime - pulses[(pulseIndex + MAX_PULSES - 1) % MAX_PULSES].z;
        if (latestAge > 1.2 || latestAge < 0) {
          hudPulseRef.current.textContent = propsRef.current.interactive
            ? "RADAR // LOCK"
            : "RADAR // PASSIVE";
        }
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (rafId !== 0 || !isVisible || !isTabActive) return;
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Render initial frame immediately (important for reduced-motion mode too)
    updateBeacons(simTime, propsRef.current.elevation);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      startLoop();
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 1);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 1);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(nextDpr);
      renderer.setSize(nextW, nextH, false);
      terrainUniforms.uResolution.value.set(nextW * nextDpr, nextH * nextDpr);
      beaconUniforms.uPixelRatio.value = nextDpr;

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && isTabActive && !prefersReducedMotion) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && !prefersReducedMotion) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        renderer.render(scene, camera);
      } else if (isVisible && isTabActive) {
        startLoop();
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);

      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      terrainMesh.geometry.dispose();
      terrainMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
      if (domEl.parentNode) {
        domEl.parentNode.removeChild(domEl);
      }
      sceneRefs.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reactive uniform & geometry updates without context recreation
  React.useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const p = VARIANT_PALETTES[variant];
    refs.scene.background = new THREE.Color(p.bg);
    refs.terrainUniforms.uBgColor.value.set(p.bg);
    refs.terrainUniforms.uColorDeep.value.set(p.deep);
    refs.terrainUniforms.uColorLow.value.set(p.low);
    refs.terrainUniforms.uColorMid.value.set(p.mid);
    refs.terrainUniforms.uColorHigh.value.set(p.high);
    refs.terrainUniforms.uColorPeak.value.set(p.peak);
    refs.terrainUniforms.uAccentColor.value.set(p.accent);
    refs.beaconUniforms.uColor.value.set(p.accent);
    refs.beaconUniforms.uCoreColor.value.set(p.peak);

    refs.terrainUniforms.uElevation.value = elevation;
    refs.terrainUniforms.uGridDensity.value = gridDensity;
    refs.terrainUniforms.uContourFrequency.value = contourFrequency;
    refs.terrainUniforms.uWireframeOpacity.value = wireframeOpacity;
    refs.updateTiltTarget(cameraTilt);

    const nextSegs = Math.min(200, Math.max(64, Math.round(gridDensity * 2)));
    if (nextSegs !== refs.segs) {
      refs.terrainMesh.geometry.dispose();
      refs.terrainMesh.geometry = new THREE.PlaneGeometry(
        10,
        10,
        nextSegs,
        nextSegs
      );
      refs.segs = nextSegs;
    }
  }, [
    variant,
    elevation,
    gridDensity,
    contourFrequency,
    wireframeOpacity,
    cameraTilt,
  ]);

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: palette.bg }}
      className={cn(
        "relative w-full h-full min-h-[320px] overflow-hidden select-none",
        interactive ? "cursor-crosshair" : "cursor-default",
        className
      )}
    >
      {showHud && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 flex flex-col justify-between p-3.5 font-mono text-[11px] tracking-wider uppercase",
            palette.hudText
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div
              className={cn(
                "rounded border bg-black/35 px-2.5 py-1 backdrop-blur-sm",
                palette.hudBorder
              )}
            >
              {palette.label}
            </div>
            <span
              ref={hudPulseRef}
              className={cn(
                "rounded border bg-black/35 px-2.5 py-1 backdrop-blur-sm",
                palette.hudBorder
              )}
            >
              {interactive ? "RADAR // LOCK" : "RADAR // PASSIVE"}
            </span>
          </div>

          <div className="flex items-end justify-between gap-2">
            <span
              ref={hudCoordRef}
              className={cn(
                "rounded border bg-black/35 px-2.5 py-1 tabular-nums backdrop-blur-sm",
                palette.hudBorder
              )}
            >
              X +0.00  Z +0.00
            </span>
            <span
              ref={hudElevRef}
              className={cn(
                "rounded border bg-black/35 px-2.5 py-1 tabular-nums backdrop-blur-sm",
                palette.hudBorder
              )}
            >
              ALT 0.0m
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default HolographicTerrain;
