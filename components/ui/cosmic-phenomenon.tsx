"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * ============================================================================
 * 3D Cosmic Phenomena Print Studio
 *
 * Reusable `CosmicPhenomenon` Three.js component.
 * Renders real 3D procedural WebGL scenes into an offscreen render target,
 * then applies a monochrome/duotone print post-processing shader:
 *   - "dither"   : Interleaved gradient noise + hash dither
 *   - "halftone" : 45-degree rotated halftone dot screen
 *   - "none"     : Smooth duotone render with subtle film grain
 * ============================================================================
 */

export type CosmicPhenomenonType = "blackhole" | "supernova" | "gasgiant";
export type CosmicStippleMode = "dither" | "halftone" | "none";
export type CosmicPaletteId =
  | "chalk"
  | "solar"
  | "europa"
  | "phosphor"
  | "crimson";

export interface CosmicPhenomenonProps {
  phenomenon?: CosmicPhenomenonType;
  stipple?: CosmicStippleMode;
  stippleSize?: number;
  levels?: number;
  exposure?: number;
  speed?: number;
  ink?: string;
  background?: string;
  className?: string;
}

export const COSMIC_PHENOMENA: readonly {
  id: CosmicPhenomenonType;
  label: string;
  title: string;
  subtitle: string;
  coords: string;
  defaultPalette: CosmicPaletteId;
}[] = [
  {
    id: "blackhole",
    label: "Black Hole",
    title: "Gargantua-IX",
    subtitle: "Supermassive Kerr Singularity · Relativistic Accretion",
    coords: "RA 17h 45m 40s · DEC −29° 00′ 28″",
    defaultPalette: "solar",
  },
  {
    id: "supernova",
    label: "Supernova",
    title: "SN 1054 Remnant",
    subtitle: "Core-Collapse Shockwave · Filamentary Ejecta Shell",
    coords: "RA 05h 34m 32s · DEC +22° 00′ 52″",
    defaultPalette: "crimson",
  },
  {
    id: "gasgiant",
    label: "Gas Giant",
    title: "Kronos Prime",
    subtitle: "Zonal Banded Jovian · Cassini Ring Division",
    coords: "RA 21h 12m 08s · DEC −16° 41′ 15″",
    defaultPalette: "chalk",
  },
];

export const PRINT_PALETTES: readonly {
  id: CosmicPaletteId;
  label: string;
  ink: string;
  background: string;
}[] = [
  { id: "chalk", label: "Chalk", ink: "#f2f0ea", background: "#050506" },
  { id: "solar", label: "Solar", ink: "#f5d79c", background: "#090604" },
  { id: "europa", label: "Europa", ink: "#bfe9ff", background: "#030912" },
  { id: "phosphor", label: "Phosphor", ink: "#86efac", background: "#030a06" },
  { id: "crimson", label: "Crimson", ink: "#fca5a5", background: "#0c0305" },
];

export const STIPPLE_MODES: readonly {
  id: CosmicStippleMode;
  label: string;
}[] = [
  { id: "dither", label: "Dither" },
  { id: "halftone", label: "Halftone" },
  { id: "none", label: "Smooth" },
];

// ------------------------------------------------------------------ Utilities

function hexToRgb(hex: string): [number, number, number] {
  let h = String(hex).trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(h)) return [1, 1, 1];
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function approach(
  current: number,
  target: number,
  dt: number,
  rate: number
): number {
  const k = 1 - Math.exp(-Math.max(dt, 0) * rate);
  return current + (target - current) * k;
}

function rng(seed: number): () => number {
  let a = Math.floor(seed * 9973 + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --------------------------------------------------------------- GLSL Common

const GLSL_NOISE = /* glsl */ `
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(
    mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x),
    mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x),
    u.y
  );
  float b = mix(
    mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x),
    mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x),
    u.y
  );
  return mix(a, b, u.z);
}
float fbm3(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise3(p);
    p = p * 2.04 + 13.7;
    a *= 0.5;
  }
  return s;
}
`;

// ----------------------------------------------------------- Starfield Shader

const STAR_VERT = /* glsl */ `
attribute vec2 aStar;
uniform float uDpr;
uniform float uTime;
varying float vLum;
void main() {
  float twinkle = 0.78 + 0.22 * sin(uTime * (1.2 + aStar.x * 1.4) + position.x * 0.7);
  vLum = aStar.y * twinkle;
  gl_PointSize = aStar.x * uDpr;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const STAR_FRAG = /* glsl */ `
varying float vLum;
void main() {
  float a = smoothstep(0.5, 0.08, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vec3(vLum * a), 1.0);
}
`;

// --------------------------------------------------------- Post-Process Shader

const POST_VERT = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const POST_FRAG = /* glsl */ `
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uCell;
uniform float uMode;
uniform float uLevels;
uniform float uExposure;
uniform float uGrain;
uniform vec3 uInk;
uniform vec3 uBg;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float tone(vec2 uv) {
  float x = texture2D(uScene, uv).r;
  float l = 1.0 - exp(-x * uExposure * 2.4);
  return pow(clamp(l, 0.0, 1.0), 1.15);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  float v;
  if (uMode < 0.5) {
    // Dither: Interleaved gradient noise + hash dither
    vec2 cell = floor(fc / uCell);
    float L = tone((cell + 0.5) * uCell / uRes);
    L += uGrain * 0.012 * step(0.985, hash12(cell + 3.1));
    float thr = mix(ign(cell), hash12(cell), 0.45);
    float n = max(uLevels - 1.0, 1.0);
    v = clamp(floor(L * n + thr) / n, 0.0, 1.0);
  } else if (uMode < 1.5) {
    // Halftone: 45-degree rotated dot screen
    float p = uCell * 2.5;
    mat2 R = mat2(0.7071, 0.7071, -0.7071, 0.7071);
    mat2 Rinv = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 g = R * fc / p;
    vec2 id = floor(g) + 0.5;
    vec2 ctr = Rinv * (id * p);
    float L = tone(ctr / uRes);
    float rad = sqrt(L) * 0.72;
    float dist = length(g - id);
    float aa = 0.7 / p;
    v = smoothstep(rad + aa, rad - aa, dist);
  } else {
    // Smooth duotone with subtle film grain
    float L = tone(fc / uRes);
    v = clamp(L + uGrain * 0.032 * (hash12(fc) - 0.5), 0.0, 1.0);
  }
  gl_FragColor = vec4(mix(uBg, uInk, v), 1.0);
}
`;

// --------------------------------------------------- Phenomenon Builders

type KeepFn = <T extends { dispose: () => void }>(x: T) => T;

interface BuiltPhenomenon {
  distance: number;
  update: (ctx: {
    time: number;
    tiltOffset: number;
    pxScale: number;
    camera: THREE.PerspectiveCamera;
  }) => void;
}

function addStarfield(
  scene: THREE.Scene,
  keep: KeepFn,
  seed: number
): THREE.ShaderMaterial {
  const rand = rng(seed);
  const count = 900;
  const pos = new Float32Array(count * 3);
  const st = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const z = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const q = Math.sqrt(1 - z * z);
    pos.set([q * Math.cos(a) * 140, z * 140, q * Math.sin(a) * 140], i * 3);
    const b = Math.pow(rand(), 3);
    st.set([1.0 + b * 1.8, 0.14 + 0.8 * b], i * 2);
  }
  const geo = keep(new THREE.BufferGeometry());
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aStar", new THREE.BufferAttribute(st, 2));
  const mat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uDpr: { value: 1 }, uTime: { value: 0 } },
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return mat;
}

/**
 * 1. BLACK HOLE
 * Pitch-black event horizon, razor-sharp photon ring, tilted multi-layered
 * swirling relativistic accretion disk with Doppler brightening, lensed halo
 * arch, and orbiting infall dust particles.
 */
function buildBlackHole(scene: THREE.Scene, keep: KeepFn): BuiltPhenomenon {
  const group = new THREE.Group();
  scene.add(group);

  const uTime = { value: 0 };
  const uPx = { value: 400 };

  const horizonGeo = keep(new THREE.SphereGeometry(1.0, 96, 64));
  const horizonMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float ndv = max(dot(normalize(vNormal), normalize(vView)), 0.0);
          float photonRing = pow(1.0 - ndv, 9.0) * 2.2 + pow(1.0 - ndv, 22.0) * 3.5;
          gl_FragColor = vec4(vec3(photonRing), 1.0);
        }
      `,
    })
  );
  group.add(new THREE.Mesh(horizonGeo, horizonMat));

  const diskGroup = new THREE.Group();
  group.add(diskGroup);

  const diskGeo = keep(new THREE.RingGeometry(1.12, 3.6, 192, 24));
  diskGeo.rotateX(-Math.PI / 2);

  const makeDiskMat = (layerOffset: number, intensity: number) =>
    keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime,
          uLayer: { value: layerOffset },
          uIntensity: { value: intensity },
        },
        vertexShader: /* glsl */ `
          varying vec3 vLocal;
          varying vec3 vWorld;
          void main() {
            vLocal = position;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader:
          GLSL_NOISE +
          /* glsl */ `
          uniform float uTime;
          uniform float uLayer;
          uniform float uIntensity;
          varying vec3 vLocal;
          varying vec3 vWorld;
          void main() {
            float r = length(vLocal.xz);
            float t = clamp((r - 1.12) / (3.6 - 1.12), 0.0, 1.0);
            float ang = atan(vLocal.z, vLocal.x);
            float swirl = ang - uTime * (1.25 / pow(max(r, 1.0), 1.35)) + 3.8 / max(r, 0.8);
            vec3 q = vec3(cos(swirl) * r * 1.4, sin(swirl) * r * 1.4, uLayer + uTime * 0.12);
            float n = fbm3(q * 1.3) * 0.65 + fbm3(q * 3.2 + 4.1) * 0.35;
            float radial = smoothstep(0.0, 0.08, t) * pow(1.0 - t, 1.55);
            float doppler = 0.62 + 0.58 * clamp(-vLocal.x / max(r, 0.01) * 0.7 + 0.25, -0.5, 1.0);
            float rings = 0.72 + 0.28 * sin(r * 16.0 - uTime * 2.0 + n * 4.0);
            float lum = radial * (0.28 + 1.35 * n) * doppler * rings * uIntensity;
            gl_FragColor = vec4(vec3(lum), 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );

  const diskMain = new THREE.Mesh(diskGeo, makeDiskMat(0.0, 1.15));
  const diskUpper = new THREE.Mesh(diskGeo, makeDiskMat(2.7, 0.45));
  diskUpper.position.y = 0.06;
  const diskLower = new THREE.Mesh(diskGeo, makeDiskMat(5.4, 0.45));
  diskLower.position.y = -0.06;
  diskGroup.add(diskMain, diskUpper, diskLower);

  const lensGeo = keep(new THREE.RingGeometry(1.03, 2.05, 128, 12));
  const lensMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: /* glsl */ `
        varying vec2 vPos;
        void main() {
          vPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader:
        GLSL_NOISE +
        /* glsl */ `
        uniform float uTime;
        varying vec2 vPos;
        void main() {
          float r = length(vPos);
          float t = clamp((r - 1.03) / (2.05 - 1.03), 0.0, 1.0);
          float ang = atan(vPos.y, vPos.x);
          float arch = pow(abs(sin(ang)), 1.35);
          float n = fbm3(vec3(cos(ang * 2.0 - uTime * 0.7) * r * 2.0, sin(ang * 2.0) * r * 2.0, uTime * 0.2));
          float radial = smoothstep(0.0, 0.09, t) * pow(1.0 - t, 2.2);
          float doppler = 0.72 + 0.45 * clamp(-vPos.x / max(r, 0.1), -0.6, 1.0);
          float lum = radial * arch * (0.45 + 0.9 * n) * doppler * 1.1;
          gl_FragColor = vec4(vec3(lum), 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const lensMesh = new THREE.Mesh(lensGeo, lensMat);
  group.add(lensMesh);

  const rand = rng(42);
  const dustCount = 4500;
  const orbit = new Float32Array(dustCount * 4);
  const tone = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    const r = 1.2 + Math.pow(rand(), 1.4) * 2.6;
    const ph = rand() * Math.PI * 2;
    const y = (rand() - 0.5) * 0.16 * (r / 2.2);
    const sz = 0.008 + rand() * 0.016;
    orbit.set([r, ph, y, sz], i * 4);
    tone[i] = 0.35 + rand() * 0.65;
  }
  const dustGeo = keep(new THREE.BufferGeometry());
  dustGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3)
  );
  dustGeo.setAttribute("aOrbit", new THREE.BufferAttribute(orbit, 4));
  dustGeo.setAttribute("aTone", new THREE.BufferAttribute(tone, 1));
  const dustMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime, uPx },
      vertexShader: /* glsl */ `
        attribute vec4 aOrbit;
        attribute float aTone;
        uniform float uTime;
        uniform float uPx;
        varying float vLum;
        void main() {
          float r = aOrbit.x;
          float ang = aOrbit.y + uTime * 1.15 * pow(r, -1.5);
          vec3 p = vec3(cos(ang) * r, aOrbit.z, -sin(ang) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float px = aOrbit.w * uPx / max(-mv.z, 0.5);
          vLum = aTone * min(px * px, 1.0) * 0.9;
          gl_PointSize = max(px, 1.2);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLum;
        void main() {
          float a = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(vec3(vLum * a), 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const dustPts = new THREE.Points(dustGeo, dustMat);
  dustPts.frustumCulled = false;
  diskGroup.add(dustPts);

  return {
    distance: 9.2,
    update: ({ time, tiltOffset, pxScale, camera }) => {
      uTime.value = time;
      uPx.value = pxScale;
      const tilt = ((17 + tiltOffset) * Math.PI) / 180;
      diskGroup.rotation.set(tilt, 0, -0.22, "ZXY");
      lensMesh.quaternion.copy(camera.quaternion);
    },
  };
}

/**
 * 2. SUPERNOVA
 * Pulsing central remnant core, expanding layered shockwave shells with
 * animated filamentary 3D noise, outward-streaming ejecta particles, and
 * faint bipolar shock rings.
 */
function buildSupernova(scene: THREE.Scene, keep: KeepFn): BuiltPhenomenon {
  const group = new THREE.Group();
  scene.add(group);
  const uTime = { value: 0 };
  const uPx = { value: 400 };

  const coreGeo = keep(new THREE.SphereGeometry(0.42, 48, 32));
  const coreMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float pulse = 0.88 + 0.18 * sin(uTime * 5.0);
          float ndv = max(dot(normalize(vNormal), normalize(vView)), 0.0);
          float lum = (1.6 * pow(ndv, 0.5) + 0.7) * pulse;
          gl_FragColor = vec4(vec3(lum), 1.0);
        }
      `,
    })
  );
  group.add(new THREE.Mesh(coreGeo, coreMat));

  const shellGeo = keep(new THREE.IcosahedronGeometry(1.0, 5));
  const makeShellMat = (
    radiusScale: number,
    speed: number,
    seedOff: number,
    intensity: number
  ) =>
    keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime,
          uSeed: { value: seedOff },
          uInt: { value: intensity },
        },
        vertexShader:
          GLSL_NOISE +
          /* glsl */ `
          uniform float uTime;
          uniform float uSeed;
          varying vec3 vPos;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec3 dir = normalize(position);
            float disp = fbm3(dir * 2.4 + uTime * ${speed.toFixed(2)} + uSeed);
            vec3 p = position * (${radiusScale.toFixed(2)} + 0.32 * disp);
            vPos = dir * 2.8 + uSeed;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader:
          GLSL_NOISE +
          /* glsl */ `
          uniform float uTime;
          uniform float uInt;
          varying vec3 vPos;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float n1 = fbm3(vPos * 1.4 - vec3(0.0, uTime * 0.25, 0.0));
            float n2 = fbm3(vPos * 3.1 + vec3(uTime * 0.18));
            float fil = pow(1.0 - abs(n1 * 2.0 - 1.0), 2.4) * 0.75 + pow(1.0 - abs(n2 * 2.0 - 1.0), 3.0) * 0.55;
            float ndv = abs(dot(normalize(vNormal), normalize(vView)));
            float rim = pow(1.0 - ndv, 1.65) + 0.18;
            float lum = fil * rim * uInt;
            gl_FragColor = vec4(vec3(lum), 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );

  group.add(new THREE.Mesh(shellGeo, makeShellMat(1.45, 0.22, 1.1, 0.95)));
  group.add(new THREE.Mesh(shellGeo, makeShellMat(2.05, 0.15, 7.3, 0.72)));

  const ringGeo = keep(new THREE.RingGeometry(1.5, 2.15, 128, 4));
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: /* glsl */ `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader:
        GLSL_NOISE +
        /* glsl */ `
        uniform float uTime;
        varying vec3 vLocal;
        void main() {
          float r = length(vLocal.xz);
          float band = exp(-pow((r - 1.82) / 0.14, 2.0));
          float n = 0.5 + 0.5 * fbm3(vLocal * 2.5 + uTime * 0.15);
          gl_FragColor = vec4(vec3(band * n * 0.45), 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const ringTop = new THREE.Mesh(ringGeo, ringMat);
  ringTop.position.y = 1.25;
  const ringBot = new THREE.Mesh(ringGeo, ringMat);
  ringBot.position.y = -1.25;
  group.add(ringTop, ringBot);

  const rand = rng(1054);
  const count = 4200;
  const dirs = new Float32Array(count * 3);
  const meta = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const z = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const q = Math.sqrt(1 - z * z);
    dirs.set([q * Math.cos(a), z, q * Math.sin(a)], i * 3);
    meta.set([rand(), 0.28 + rand() * 0.55, 0.01 + rand() * 0.022], i * 3);
  }
  const ejGeo = keep(new THREE.BufferGeometry());
  ejGeo.setAttribute("position", new THREE.BufferAttribute(dirs, 3));
  ejGeo.setAttribute("aMeta", new THREE.BufferAttribute(meta, 3));
  const ejMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime, uPx },
      vertexShader: /* glsl */ `
        attribute vec3 aMeta;
        uniform float uTime;
        uniform float uPx;
        varying float vLum;
        void main() {
          float life = fract(aMeta.x + uTime * aMeta.y * 0.18);
          float r = 0.45 + pow(life, 0.78) * 3.1;
          vec3 p = position * r;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float px = aMeta.z * uPx / max(-mv.z, 0.5);
          float fade = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.55, 1.0, life));
          vLum = fade * 1.15 * min(px * px, 1.0);
          gl_PointSize = max(px, 1.2);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLum;
        void main() {
          float a = smoothstep(0.5, 0.12, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(vec3(vLum * a), 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const ejPts = new THREE.Points(ejGeo, ejMat);
  ejPts.frustumCulled = false;
  group.add(ejPts);

  return {
    distance: 9.0,
    update: ({ time, tiltOffset, pxScale }) => {
      uTime.value = time;
      uPx.value = pxScale;
      group.rotation.y = time * 0.12;
      group.rotation.x = ((14 + tiltOffset) * Math.PI) / 180;
      group.rotation.z = 0.25;
    },
  };
}

/**
 * 3. GAS GIANT
 * Large spinning planet with procedural banded zonal winds, turbulent storm
 * vortices, atmospheric Fresnel rim glow, tilted concentric icy rings with
 * Cassini-style gaps and planet-shadow casting, plus 2 orbiting moons.
 */
function buildGasGiant(scene: THREE.Scene, keep: KeepFn): BuiltPhenomenon {
  const group = new THREE.Group();
  scene.add(group);

  const uTime = { value: 0 };
  const uLight = { value: new THREE.Vector3(-0.75, 0.45, 0.48).normalize() };

  const planetGeo = keep(new THREE.SphereGeometry(1.15, 128, 96));
  const planetMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uTime, uLight },
      vertexShader: /* glsl */ `
        varying vec3 vObj;
        varying vec3 vWorld;
        varying vec3 vNormal;
        void main() {
          vObj = position;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader:
        GLSL_NOISE +
        /* glsl */ `
        uniform float uTime;
        uniform vec3 uLight;
        varying vec3 vObj;
        varying vec3 vWorld;
        varying vec3 vNormal;
        void main() {
          vec3 d = normalize(vObj);
          float lat = asin(clamp(d.y, -1.0, 1.0));
          float lon = atan(d.z, d.x);
          float turb = fbm3(vec3(d.x * 3.5, d.y * 10.0, d.z * 3.5) + vec3(uTime * 0.08, 0.0, 0.0));
          float bands = sin(lat * 15.0 + turb * 2.4) * 0.5 + 0.5;
          float fine = sin(lat * 34.0 - turb * 3.2) * 0.5 + 0.5;
          float dLat = (lat + 0.34) * 3.2;
          float dLon = mod(lon + 1.2 + 3.14159, 6.28318) - 3.14159;
          float storm = exp(-(dLat * dLat + (dLon * 1.8) * (dLon * 1.8)) * 4.2);
          float albedo = mix(0.42, 0.96, bands * 0.72 + fine * 0.28);
          albedo = mix(albedo, 0.98, storm * 0.75);

          vec3 N = normalize(vNormal);
          vec3 V = normalize(cameraPosition - vWorld);
          float ndl = max(dot(N, uLight), 0.0);
          float rim = pow(1.0 - max(dot(N, V), 0.0), 3.4) * smoothstep(-0.15, 0.4, dot(N, uLight));
          float lum = albedo * (1.28 * pow(ndl, 0.85) + 0.025) + rim * 0.65;
          gl_FragColor = vec4(vec3(lum), 1.0);
        }
      `,
    })
  );
  const planet = new THREE.Mesh(planetGeo, planetMat);
  group.add(planet);

  const ringGeo = keep(new THREE.RingGeometry(1.42, 2.88, 192, 8));
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uLight },
      vertexShader: /* glsl */ `
        varying vec3 vLocal;
        varying vec3 vWorld;
        void main() {
          vLocal = position;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uLight;
        varying vec3 vLocal;
        varying vec3 vWorld;
        void main() {
          float r = length(vLocal.xz);
          float t = clamp((r - 1.42) / (2.88 - 1.42), 0.0, 1.0);
          float edge = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.9, 1.0, t));
          float cassini = 1.0 - 0.92 * exp(-pow((t - 0.56) / 0.036, 2.0));
          float encke = 1.0 - 0.7 * exp(-pow((t - 0.84) / 0.014, 2.0));
          float ringlets = 0.58 + 0.26 * sin(r * 38.0) + 0.16 * sin(r * 92.0);
          float b = dot(vWorld, uLight);
          float shadow = 1.0;
          if (b < 0.0) {
            float d = sqrt(max(dot(vWorld, vWorld) - b * b, 0.0));
            shadow = smoothstep(1.1, 1.2, d);
          }
          float lum = edge * cassini * encke * ringlets * (0.04 + 0.92 * shadow);
          if (lum < 0.01) discard;
          gl_FragColor = vec4(vec3(lum), 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const rings = new THREE.Mesh(ringGeo, ringMat);
  group.add(rings);

  const moonMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uLight },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uLight;
        varying vec3 vNormal;
        void main() {
          float ndl = max(dot(normalize(vNormal), uLight), 0.0);
          gl_FragColor = vec4(vec3(1.15 * ndl + 0.04), 1.0);
        }
      `,
    })
  );
  const moon1 = new THREE.Mesh(
    keep(new THREE.SphereGeometry(0.16, 32, 24)),
    moonMat
  );
  const moon2 = new THREE.Mesh(
    keep(new THREE.SphereGeometry(0.1, 32, 24)),
    moonMat
  );
  group.add(moon1, moon2);

  return {
    distance: 8.6,
    update: ({ time, tiltOffset }) => {
      uTime.value = time;
      planet.rotation.y = time * 0.24;
      group.rotation.set(((22 + tiltOffset) * Math.PI) / 180, 0, -0.34, "ZXY");
      const a1 = time * 0.42 + 0.8;
      moon1.position.set(
        Math.cos(a1) * 3.15,
        0.14 * Math.sin(a1),
        -Math.sin(a1) * 3.15
      );
      const a2 = time * 0.26 + 3.6;
      moon2.position.set(
        Math.cos(a2) * 3.55,
        -0.22 * Math.sin(a2),
        -Math.sin(a2) * 3.55
      );
    },
  };
}

// -------------------------------------------------- Reusable 3D Component

export function CosmicPhenomenon({
  phenomenon = "blackhole",
  stipple = "dither",
  stippleSize = 2,
  levels = 4,
  exposure = 1.05,
  speed = 1.0,
  ink = "#f2f0ea",
  background = "#050506",
  className = "",
}: CosmicPhenomenonProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  const paramsRef = useRef({
    stipple,
    stippleSize,
    levels,
    exposure,
    speed,
    ink,
    background,
  });
  paramsRef.current = {
    stipple,
    stippleSize,
    levels,
    exposure,
    speed,
    ink,
    background,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(1);
    renderer.autoClear = true;

    const disposables: { dispose: () => void }[] = [];
    const keep: KeepFn = (x) => {
      disposables.push(x);
      return x;
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
    const starMat = addStarfield(scene, keep, 77);

    let built: BuiltPhenomenon;
    switch (phenomenon) {
      case "supernova":
        built = buildSupernova(scene, keep);
        break;
      case "gasgiant":
        built = buildGasGiant(scene, keep);
        break;
      case "blackhole":
      default:
        built = buildBlackHole(scene, keep);
        break;
    }

    const sceneTarget = keep(
      new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      })
    );
    const quadGeo = keep(new THREE.BufferGeometry());
    quadGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        3
      )
    );
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uScene: { value: sceneTarget.texture },
          uRes: { value: new THREE.Vector2(1, 1) },
          uCell: { value: 2 },
          uMode: { value: 0 },
          uLevels: { value: 4 },
          uExposure: { value: 1 },
          uGrain: { value: 1 },
          uInk: { value: new THREE.Vector3(1, 1, 1) },
          uBg: { value: new THREE.Vector3(0, 0, 0) },
        },
        vertexShader: POST_VERT,
        fragmentShader: POST_FRAG,
        depthTest: false,
        depthWrite: false,
      })
    );
    const postScene = new THREE.Scene();
    const postTri = new THREE.Mesh(quadGeo, postMat);
    postTri.frustumCulled = false;
    postScene.add(postTri);

    const motionQuery =
      typeof matchMedia === "undefined"
        ? null
        : matchMedia("(prefers-reduced-motion: reduce)");

    let width = 1;
    let height = 1;
    let dpr = 1;
    const resize = () => {
      const boxWidth = canvas.getBoundingClientRect().width;
      const isCompact = boxWidth > 0 && boxWidth < 460;
      dpr = isCompact ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      renderer.setSize(width, height, false);
      const targetScale = isCompact ? 0.7 : Math.min(dpr, 1.5) / dpr;
      const sw = Math.max(1, Math.round(width * targetScale));
      const sh = Math.max(1, Math.round(height * targetScale));
      sceneTarget.setSize(sw, sh);
    };
    resize();

    let time = 12;
    let clock = 0;
    let par: [number, number] = [0, 0];
    let targetPar: [number, number] | null = null;
    let lastPointerAt = -Infinity;
    let fling = 0;
    let tiltOffset = 0;
    let drag: { id: number; x: number; y: number } | null = null;

    const modeIndex: Record<CosmicStippleMode, number> = {
      dither: 0,
      halftone: 1,
      none: 2,
    };

    const renderFrame = () => {
      const p = paramsRef.current;
      const aspect = width / height;
      const dist =
        built.distance * (aspect < 1 ? 1 / Math.max(aspect, 0.55) : 1);
      const yaw = par[0] * 0.22;
      const pitch = par[1] * 0.14;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, 0, 0);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      starMat.uniforms.uDpr.value = dpr;
      starMat.uniforms.uTime.value = time;
      const pxScale = sceneTarget.height / (2 * Math.tan((34 * Math.PI) / 360));
      built.update({ time, tiltOffset, pxScale, camera });

      renderer.setRenderTarget(sceneTarget);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);

      const u = postMat.uniforms;
      u.uRes.value.set(width, height);
      u.uCell.value = Math.max(1, Math.round(p.stippleSize * dpr));
      u.uMode.value = modeIndex[p.stipple] ?? 0;
      u.uLevels.value = p.levels;
      u.uExposure.value = p.exposure;
      const [ir, ig, ib] = hexToRgb(p.ink);
      const [br, bg, bb] = hexToRgb(p.background);
      u.uInk.value.set(ir, ig, ib);
      u.uBg.value.set(br, bg, bb);
      renderer.render(postScene, orthoCam);
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (motionQuery?.matches) renderFrame();
    });
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        fling = Math.max(-18, Math.min(18, fling + dx * 0.14));
        tiltOffset = Math.max(-28, Math.min(28, tiltOffset + dy * 0.14));
        drag.x = e.clientX;
        drag.y = e.clientY;
      }
      const box = root.getBoundingClientRect();
      const nx = Math.max(
        -1,
        Math.min(1, ((e.clientX - box.left) / Math.max(box.width, 1)) * 2 - 1)
      );
      const ny = Math.max(
        -1,
        Math.min(1, 1 - ((e.clientY - box.top) / Math.max(box.height, 1)) * 2)
      );
      targetPar = [nx, ny];
      lastPointerAt = clock;
    };
    const onLeave = () => {
      if (!drag) targetPar = null;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      root.setPointerCapture(e.pointerId);
      root.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      root.style.cursor = "grab";
      if (root.hasPointerCapture(e.pointerId))
        root.releasePointerCapture(e.pointerId);
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    let raf = 0;
    let onScreen = true;
    let last = performance.now();

    const shouldRun = () => onScreen && !document.hidden && !motionQuery?.matches;
    const wake = () => {
      if (shouldRun() && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    io.observe(root);

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    };
    document.addEventListener("visibilitychange", onVis);

    const loop = (now: number) => {
      raf = 0;
      if (!shouldRun()) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock += dt;
      time += dt * (paramsRef.current.speed + fling);
      fling = approach(fling, 0, dt, drag ? 0.9 : 1.4);
      if (!drag) tiltOffset = approach(tiltOffset, 0, dt, 1.1);

      const isIdle = clock - lastPointerAt > 3.5;
      const goal: [number, number] =
        targetPar && !isIdle
          ? targetPar
          : [0.32 * Math.sin(clock * 0.22), 0.22 * Math.sin(clock * 0.17 + 0.8)];
      par = [
        approach(par[0], goal[0], dt, 2.2),
        approach(par[1], goal[1], dt, 2.2),
      ];

      renderFrame();
      raf = requestAnimationFrame(loop);
    };

    if (motionQuery?.matches) renderFrame();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [phenomenon]);

  return (
    <div
      ref={rootRef}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: background, cursor: "grab", touchAction: "none" }}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center text-sm opacity-60">
          WebGL unavailable in this browser.
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          style={{ width: "100%", height: "100%" }}
        />
      )}
    </div>
  );
}

export default CosmicPhenomenon;
