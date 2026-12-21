// @ts-nocheck
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

/* Studio variants for LiquidDrag: PrismShutter, MercuryRipple, SilkFold. Three.js r128 is loaded from a CDN on demand. */

// ============================================================================
// THREE.JS CDN LOADER (Singleton, StrictMode-safe)
// ============================================================================

const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let threeLoadPromise = null;

function loadThree() {
  if (typeof window !== 'undefined' && window.THREE) {
    return Promise.resolve(window.THREE);
  }
  if (!threeLoadPromise) {
    threeLoadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${THREE_CDN}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(window.THREE));
        existing.addEventListener('error', reject);
        return;
      }
      const script = document.createElement('script');
      script.src = THREE_CDN;
      script.async = true;
      script.onload = () => resolve(window.THREE);
      script.onerror = () => reject(new Error('Failed to load Three.js'));
      document.head.appendChild(script);
    });
  }
  return threeLoadPromise;
}

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// ============================================================================
// CURATED 3D INDUSTRIAL DESIGN SHOWCASE ITEMS
// ============================================================================

const STUDIO_ITEMS = [
  {
    id: 'aether',
    title: 'Aether Pod™',
    subtitle: 'Acoustic Titanium Sphere',
    background: '#d9e3ec',
    color: '#121c26',
    imageScale: 1.08
  },
  {
    id: 'lens',
    title: 'Optic M50™',
    subtitle: 'Apocromatic Cinema Lens',
    background: '#e7dfd5',
    color: '#211913',
    imageScale: 1.06
  },
  {
    id: 'prism',
    title: 'Helios Core™',
    subtitle: 'Kinetic Chrome Gyroscope',
    background: '#d8dcf0',
    color: '#15182b',
    imageScale: 1.08
  },
  {
    id: 'vinyl',
    title: 'Phono S1™',
    subtitle: 'Direct-Drive Reference Deck',
    background: '#e6e4de',
    color: '#1c1b18',
    imageScale: 1.12
  }
];

// ============================================================================
// PROCEDURAL STUDIO SOFTBOX ENVIRONMENT MAP (For PBR Metal & Glass Reflections)
// ============================================================================

function createStudioEnvMap(THREE, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Neutral studio cyclorama base
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.38, '#dce3ec');
  bg.addColorStop(0.55, '#8e99a8');
  bg.addColorStop(1, '#333a45');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Overhead warm-white key softbox
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(60, 18, 170, 58);

  // Cool cyan-tinted right rim softbox
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(300, 32, 145, 72);

  // Subtle warm accent bounce strip
  ctx.fillStyle = '#ffedd5';
  ctx.fillRect(190, 118, 130, 24);

  const envTex = new THREE.CanvasTexture(canvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.encoding = THREE.sRGBEncoding;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(envTex);

  envTex.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * Generates a soft radial shadow texture placed beneath every 3D object
 */
function createContactShadowTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
  g.addColorStop(0, 'rgba(10, 15, 28, 0.36)');
  g.addColorStop(0.45, 'rgba(10, 15, 28, 0.16)');
  g.addColorStop(1, 'rgba(10, 15, 28, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/**
 * Builds each high-craft 3D object using PBR materials & multi-part geometry
 */
function build3DProduct(THREE, id) {
  const root = new THREE.Group();

  // Shared high-grade PBR material palette
  const brushedTitanium = new THREE.MeshPhysicalMaterial({
    color: 0xd8dee6,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2
  });

  const darkAnodized = new THREE.MeshPhysicalMaterial({
    color: 0x1e242c,
    metalness: 0.72,
    roughness: 0.32,
    clearcoat: 0.35
  });

  const polishedChrome = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.98,
    roughness: 0.06
  });

  const copperAccent = new THREE.MeshPhysicalMaterial({
    color: 0xd97742,
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 0.4
  });

  if (id === 'aether') {
    // --- 1. AETHER POD: Sculptural Spatial Audio Sphere ---
    const ceramicShell = new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f9,
      metalness: 0.05,
      roughness: 0.26,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15
    });

    // Main acoustic dome
    const outerSphere = new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 64), ceramicShell);
    outerSphere.position.y = 0.08;
    root.add(outerSphere);

    // Front recessed acoustic wave-guide bezel
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.1, 32, 64), brushedTitanium);
    bezel.position.set(0, 0.08, 0.96);
    root.add(bezel);

    // Inner dark acoustic chamber
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.36, 0.26, 48), darkAnodized);
    chamber.rotation.x = Math.PI / 2;
    chamber.position.set(0, 0.08, 0.92);
    root.add(chamber);

    // Copper driver phase-plug cone
    const phasePlug = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 32), copperAccent);
    phasePlug.scale.set(1, 1, 0.7);
    phasePlug.position.set(0, 0.08, 0.98);
    root.add(phasePlug);

    // Floating equatorial halo ring
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.038, 24, 96), polishedChrome);
    halo.rotation.x = Math.PI * 0.44;
    halo.rotation.y = 0.22;
    halo.position.y = 0.05;
    root.add(halo);

    // Weighted machined aluminum pedestal ring
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.22, 48), brushedTitanium);
    base.position.y = -1.06;
    root.add(base);

    // Subtle status LED dot on top
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    led.position.set(0, 1.24, 0.22);
    root.add(led);
  } else if (id === 'lens') {
    // --- 2. OPTIC M50: Precision Cinema Prime Lens ---
    const lensGroup = new THREE.Group();
    lensGroup.rotation.x = 0.24;
    lensGroup.rotation.y = -0.35;

    // Rear mount flange
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.22, 64), polishedChrome);
    mount.rotation.x = Math.PI / 2;
    mount.position.z = -1.02;
    lensGroup.add(mount);

    // Main matte black barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.92, 1.75, 64), darkAnodized);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = -0.1;
    lensGroup.add(barrel);

    // Knurled focus ring (built with 36 machined metal ribs)
    const knurlRing = new THREE.Group();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.56), brushedTitanium);
      rib.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.05);
      rib.rotation.z = a;
      knurlRing.add(rib);
    }
    lensGroup.add(knurlRing);

    // Signature anodized red cinema accent ring
    const redRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.99, 0.032, 20, 64),
      new THREE.MeshPhysicalMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.22, clearcoat: 0.8 })
    );
    redRing.position.z = 0.54;
    lensGroup.add(redRing);

    // Front flared hood lip
    const frontLip = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.08, 24, 64), darkAnodized);
    frontLip.position.z = 0.82;
    lensGroup.add(frontLip);

    // Inner aperture blades ring
    const innerStep = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 20, 48), brushedTitanium);
    innerStep.position.z = 0.72;
    lensGroup.add(innerStep);

    // Multi-coated optical front glass element (sapphire-violet sheen)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a,
      metalness: 0.25,
      roughness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0
    });
    const frontGlass = new THREE.Mesh(new THREE.SphereGeometry(0.76, 48, 48), glassMat);
    frontGlass.scale.set(1, 1, 0.34);
    frontGlass.position.z = 0.66;
    lensGroup.add(frontGlass);

    // Deep emerald inner reflection element
    const innerGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.46, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x064e3b, metalness: 0.6, roughness: 0.08, clearcoat: 1.0 })
    );
    innerGlass.position.z = 0.79;
    lensGroup.add(innerGlass);

    root.add(lensGroup);
  } else if (id === 'prism') {
    // --- 3. HELIOS CORE: Kinetic Chrome & Iridescent Torus Sculpture ---
    const iridescentCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x6366f1,
      metalness: 0.88,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });

    // Sculptural mathematical torus knot core
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.21, 160, 32, 2, 3), iridescentCoreMat);
    root.add(knot);
    root.userData.spinPart = knot;

    // Outer brushed titanium gimbal ring
    const gimbalOuter = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.045, 24, 96), brushedTitanium);
    gimbalOuter.rotation.x = 0.55;
    gimbalOuter.rotation.y = 0.4;
    root.add(gimbalOuter);
    root.userData.gimbalA = gimbalOuter;

    // Inner copper gimbal ring
    const gimbalInner = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.032, 24, 96), copperAccent);
    gimbalInner.rotation.x = -0.7;
    gimbalInner.rotation.y = 0.8;
    root.add(gimbalInner);
    root.userData.gimbalB = gimbalInner;

    // Orbiting polished chrome spheres
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 24), polishedChrome);
      orb.position.set(Math.cos(a) * 1.26, Math.sin(a) * 1.26, 0);
      gimbalOuter.add(orb);
    }
  } else {
    // --- 4. PHONO S1: Minimalist Reference Turntable ---
    const deck = new THREE.Group();
    deck.rotation.x = 0.62;
    deck.rotation.y = -0.32;
    deck.position.y = -0.05;

    // Matte alabaster machined plinth
    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f5f2,
      metalness: 0.08,
      roughness: 0.28,
      clearcoat: 0.45
    });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.22, 1.82), plinthMat);
    deck.add(plinth);

    // 4 rubber-damped aluminum isolation feet
    [
      [-0.95, -0.16, -0.7],
      [0.95, -0.16, -0.7],
      [-0.95, -0.16, 0.7],
      [0.95, -0.16, 0.7]
    ].forEach(([fx, fy, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 24), darkAnodized);
      foot.position.set(fx, fy, fz);
      deck.add(foot);
    });

    // Machined aluminum platter
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.1, 64), brushedTitanium);
    platter.position.set(-0.24, 0.16, 0);
    deck.add(platter);

    // Glossy obsidian vinyl record
    const vinyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.73, 0.73, 0.03, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0e14,
        metalness: 0.35,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
      })
    );
    vinyl.position.set(-0.24, 0.22, 0);
    deck.add(vinyl);

    // Cobalt record label + chrome spindle
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.034, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.1 })
    );
    label.position.set(-0.24, 0.225, 0);
    deck.add(label);

    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 16), polishedChrome);
    spindle.position.set(-0.24, 0.26, 0);
    deck.add(spindle);

    // Tonearm gimbal pivot & S-arm
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 32), darkAnodized);
    pivot.position.set(0.84, 0.2, -0.48);
    deck.add(pivot);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 16), polishedChrome);
    arm.rotation.x = Math.PI / 2;
    arm.rotation.z = 0.28;
    arm.position.set(0.68, 0.29, 0.04);
    deck.add(arm);

    // Headshell cartridge
    const cartridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.2), copperAccent);
    cartridge.rotation.y = -0.28;
    cartridge.position.set(0.5, 0.27, 0.56);
    deck.add(cartridge);

    // Speed selector dial
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 32), brushedTitanium);
    dial.position.set(0.86, 0.15, 0.54);
    deck.add(dial);

    root.add(deck);
  }

  return root;
}

// ============================================================================
// OFF-SCREEN 3D STUDIO STAGE (Renders live, interactive Three.js objects)
// ============================================================================

function createThreeStudioStage(THREE, items) {
  const size = 640;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(size, size, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0, 0.22, 5.15);
  camera.lookAt(0, -0.04, 0);

  // Studio PBR Environment
  const envRT = createStudioEnvMap(THREE, renderer);
  scene.environment = envRT.texture;

  // 3-Point Studio Lighting Rig
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.85);
  keyLight.position.set(3.5, 5.2, 4.4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.95);
  fillLight.position.set(-4.2, 2.0, 3.0);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
  rimLight.position.set(0.5, 3.5, -4.5);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x64748b, 0.65);
  scene.add(hemiLight);

  // Soft studio contact shadow plane beneath objects
  const shadowTex = createContactShadowTexture(THREE);
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.32;
  scene.add(shadowPlane);

  // Build all 3D models once and toggle visibility per render pass
  const models = items.map((item) => {
    const model = build3DProduct(THREE, item.id);
    model.visible = false;
    scene.add(model);
    return model;
  });

  return {
    canvas: renderer.domElement,
    renderItem(index, timeSec, dragOffset, pointerX, pointerY) {
      models.forEach((m, i) => {
        m.visible = i === index;
      });
      const active = models[index];
      if (!active) return;

      // Gentle alive floating + pointer parallax + responsive 3D spin while dragging
      const targetRotY = (pointerX - 0.5) * 0.45 + dragOffset * 1.15 + Math.sin(timeSec * 0.75) * 0.22;
      const targetRotX = (pointerY - 0.5) * 0.25 + Math.cos(timeSec * 0.55) * 0.06;
      active.rotation.y = targetRotY;
      active.rotation.x = targetRotX;
      active.position.y = Math.sin(timeSec * 1.35) * 0.055;

      // Extra kinetic motion for Helios Core gyroscope rings
      if (active.userData.spinPart) {
        active.userData.spinPart.rotation.y = timeSec * 0.55;
        active.userData.spinPart.rotation.x = timeSec * 0.35;
      }
      if (active.userData.gimbalA) {
        active.userData.gimbalA.rotation.z = timeSec * 0.38;
      }
      if (active.userData.gimbalB) {
        active.userData.gimbalB.rotation.x = -0.7 + timeSec * 0.45;
      }

      renderer.clear();
      renderer.render(scene, camera);
    },
    dispose() {
      envRT.dispose();
      shadowTex.dispose();
      renderer.dispose();
    }
  };
}

// ============================================================================
// REFINED WEBGL2 SHADER LIBRARY
// ============================================================================

const BASE_VERTEX_SHADER = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const GLSL_SLIDE_HELPER = `
float bell(float x) { return exp(-x * x); }

vec3 sampleLayer(sampler2D tex, vec2 p, float split, vec3 base) {
  vec2 dx = dFdx(p), dy = dFdy(p);
  vec4 c = textureGrad(tex, p, dx, dy);
  if (split < 0.00005) return c.rgb + base * (1.0 - c.a);
  vec4 r = textureGrad(tex, p - vec2(split, 0.0), dx, dy);
  vec4 b = textureGrad(tex, p + vec2(split, 0.0), dx, dy);
  return vec3(r.r, c.g, b.b) + base * (1.0 - vec3(r.a, c.a, b.a));
}

vec3 renderSlide(vec2 p, float offset, vec3 bg, sampler2D titleTex, sampler2D productTex, vec3 metrics, float split) {
  float scale = min(1.0, aspect / 1.85);
  float unit = min(1.0, aspect * 0.80);

  // Subtle studio radial key-light gradient on backdrop
  vec2 light = (p - vec2(0.5 - offset * 0.16, 0.32)) * vec2(aspect, 1.0);
  vec3 color = bg + 0.11 * exp(-2.3 * dot(light, light));
  // Soft vignette for gallery depth
  vec2 vig = (p - 0.5) * vec2(aspect * 0.65, 1.0);
  color *= 1.0 - 0.075 * dot(vig, vig);

  // Editorial title typography
  vec2 t = (p - vec2(0.5 - offset * 0.22, 0.185 + 0.03 * (1.0 - scale) + 0.045 * abs(offset))) * vec2(aspect, 1.0);
  float textWidth = min(0.24 * scale * metrics.x, 0.78 * aspect);
  vec2 q = t / max(0.001, textWidth) * vec2(1.0, metrics.y) + 0.5;
  color = sampleLayer(titleTex, q, split / max(0.001, textWidth), color);

  // 3D studio product render
  vec2 i = (p - vec2(0.5 - offset * 0.28, 0.57 + 0.02 * (1.0 - scale))) * vec2(aspect, 1.0);
  float side = max(0.001, 0.84 * unit * metrics.z);
  return sampleLayer(productTex, i / side + 0.5, split / side, color);
}
`;

// ----------------------------------------------------------------------------
// 1. PRISM SHUTTER — Refined Architectural Fluted Glass Refraction
// ----------------------------------------------------------------------------
const PRISM_SHUTTER_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;

uniform sampler2D titleA, titleB, imageA, imageB;
uniform vec3 bgA, bgB, layoutA, layoutB;
uniform vec3 effects;
uniform float aspect, progress, velocity, pointerX, pointerY, customParam;

${GLSL_SLIDE_HELPER}

void main() {
  float amount = smoothstep(0.0, 0.14, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);

  // Architectural glass reed count (10 to 30 crisp vertical flutes)
  float slats = floor(mix(10.0, 30.0, customParam));
  float cellX = uv.x * slats;
  float slatIndex = floor(cellX);
  float localX = fract(cellX) - 0.5; // -0.5 .. 0.5

  // Smooth staggered wave sweeping across the glass reeds
  float slatNorm = (slatIndex + 0.5) / slats;
  float delay = (1.0 - slatNorm) * 0.44;
  float localProg = clamp((progress * 1.44) - delay, 0.0, 1.0);
  float flip = smoothstep(0.0, 1.0, localProg);
  float activity = sin(flip * 3.14159265);

  // True cylindrical glass lens normal for physically believable refraction
  float sinTheta = clamp(localX * 1.92, -0.96, 0.96);
  float cosTheta = sqrt(max(0.04, 1.0 - sinTheta * sinTheta));
  float refractOffset = (sinTheta / cosTheta) * 0.022 * activity * effects.x;

  vec2 p = uv;
  p.x += refractOffset + speed * 0.004 * activity * effects.x;
  p.y += (uv.y - pointerY) * 0.018 * activity * effects.x;

  // Prismatic RGB dispersion concentrated where the glass lens curves sharpest
  float split = (0.0055 + 0.0045 * abs(sinTheta)) * activity * effects.y * amount;

  // Crisp optical flip at the turning point of each reed
  float mixEdge = smoothstep(0.47, 0.53, flip);
  vec3 colA = renderSlide(p, progress * 0.85, bgA, titleA, imageA, layoutA, split);
  vec3 colB = renderSlide(p, (progress - 1.0) * 0.85, bgB, titleB, imageB, layoutB, split);
  vec3 color = mix(colA, colB, mixEdge);

  // Crisp Fresnel specular edge highlight + subtle recessed flute groove
  float fresnel = pow(1.0 - cosTheta, 3.2);
  float keySpec = pow(max(0.0, 1.0 - abs(localX - 0.32) * 8.0), 4.0);
  float groove = smoothstep(0.45, 0.50, abs(localX)) * 0.09 * activity;

  color = color * (1.0 - groove * effects.z)
        + (keySpec * 0.30 + fresnel * 0.14) * activity * effects.z * (1.0 - color * 0.45);

  fragColor = vec4(color, 1.0);
}
`;

// ----------------------------------------------------------------------------
// 2. MERCURY RIPPLE — Analytical Normal Surface-Tension Liquid Portal
// ----------------------------------------------------------------------------
const MERCURY_RIPPLE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;

uniform sampler2D titleA, titleB, imageA, imageB;
uniform vec3 bgA, bgB, layoutA, layoutB;
uniform vec3 effects;
uniform float aspect, progress, velocity, pointerX, pointerY, customParam;

${GLSL_SLIDE_HELPER}

void main() {
  float amount = smoothstep(0.0, 0.12, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);

  vec2 origin = vec2(mix(0.5, pointerX, 0.55), mix(0.5, pointerY, 0.55));
  vec2 delta = (uv - origin) * vec2(aspect, 1.0);
  float dist = length(delta);
  vec2 dir = dist > 0.0001 ? delta / dist : vec2(1.0, 0.0);

  float maxRadius = length(vec2(aspect, 1.0)) * 0.90;
  float radius = progress * maxRadius;
  float r = dist - radius;

  // Damped capillary wave heightfield & its analytical radial slope (normal)
  float freq = mix(24.0, 52.0, customParam);
  float env = bell(r * 7.8);
  float phase = r * freq - progress * 9.0;
  float waveSlope = cos(phase) * env * 0.032 + (-r * 16.0 * bell(r * 11.0)) * 0.038;

  // Liquid lens refraction along radial normal
  vec2 displace = dir * (waveSlope + speed * 0.005 * env) * amount * effects.x;
  vec2 p = uv + displace / vec2(aspect, 1.0);

  float split = (0.0075 * bell(r * 11.0) + 0.0025 * abs(sin(phase)) * env) * effects.y * amount;

  float mixEdge = smoothstep(0.016, -0.016, r);
  vec3 color;
  if (mixEdge < 1.0) {
    color = renderSlide(p, progress * 0.48, bgA, titleA, imageA, layoutA, split);
  }
  if (mixEdge > 0.0) {
    vec3 nextCol = renderSlide(p, (progress - 1.0) * 0.48, bgB, titleB, imageB, layoutB, split);
    color = mixEdge == 1.0 ? nextCol : mix(color, nextCol, mixEdge);
  }

  // Physically shaded liquid specular using surface normal
  vec3 N = normalize(vec3(dir * waveSlope * 14.0 * effects.x, 1.0));
  vec3 L1 = normalize(vec3(-0.55, -0.75, 0.85));
  vec3 L2 = normalize(vec3(0.65, 0.55, 0.7));
  vec3 V = vec3(0.0, 0.0, 1.0);

  float spec1 = pow(max(0.0, dot(N, normalize(L1 + V))), 42.0);
  float spec2 = pow(max(0.0, dot(N, normalize(L2 + V))), 28.0);
  float meniscusRim = bell((r + 0.006) * 58.0) * 0.34;

  color += amount * effects.z * ((spec1 * 0.55 + spec2 * 0.25 + meniscusRim) * (1.0 - color * 0.48));

  fragColor = vec4(color, 1.0);
}
`;

// ----------------------------------------------------------------------------
// 3. SILK FOLD — True 3D Cylindrical Page Curl with Backface & Cast Shadow
// ----------------------------------------------------------------------------
const SILK_FOLD_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;

uniform sampler2D titleA, titleB, imageA, imageB;
uniform vec3 bgA, bgB, layoutA, layoutB;
uniform vec3 effects;
uniform float aspect, progress, velocity, pointerX, pointerY, customParam;

${GLSL_SLIDE_HELPER}

void main() {
  float amount = smoothstep(0.0, 0.14, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);

  // Dynamic diagonal curl axis responding to pointerY & customParam
  float angle = ((pointerY - 0.5) * 0.36 + (customParam - 0.5) * 0.45) * amount;
  vec2 axis = normalize(vec2(cos(angle), sin(angle)));
  vec2 ortho = vec2(-axis.y, axis.x);

  float foldPos = 1.14 - progress * 1.32;
  float d = dot(uv - vec2(foldPos, 0.5), axis);

  // Cylinder curl radius scales cleanly with distortion slider
  float R = mix(0.065, 0.145, clamp(effects.x * 0.55, 0.0, 1.0)) * amount + 0.0001;

  // Slide B (revealed underneath) with soft distance-attenuated drop shadow
  vec2 pB = uv + axis * (0.018 * (1.0 - progress));
  vec3 colB = renderSlide(pB, (progress - 1.0) * 0.42, bgB, titleB, imageB, layoutB, 0.0);
  float shadow = exp(-max(0.0, d) / max(0.02, R * 1.15)) * 0.34 * amount * effects.z;
  colB *= (1.0 - shadow);

  vec3 color;

  if (d > R) {
    // Fully revealed slide B
    color = colB;
  } else if (d > 0.0) {
    // Inside the curved cylindrical curl zone (shows front + curled satin underside!)
    float theta = asin(clamp(d / R, 0.0, 1.0));
    float arcLen = R * theta;
    vec2 curledUV = uv - axis * (d - arcLen);
    // Subtle perspective pinch along the curl
    curledUV += ortho * (dot(uv - 0.5, ortho) * 0.03 * sin(theta) * amount * effects.x);

    float split = 0.0038 * sin(theta) * effects.y * amount;
    vec3 frontCurl = renderSlide(curledUV, progress * 0.72, bgA, titleA, imageA, layoutA, split);

    // Satin Blinn-Phong highlight along the cylinder crest
    float sheen = pow(max(0.0, cos(theta - 0.55)), 10.0) * (0.38 + 0.08 * abs(speed)) * amount * effects.z;
    float rimShade = smoothstep(0.55, 1.0, d / R) * 0.16 * amount * effects.z;
    color = frontCurl * (1.0 - rimShade) + sheen * (1.0 - frontCurl * 0.45);
  } else {
    // Flat portion of Slide A with gentle silk ripple near the fold
    float wave = sin(uv.y * 8.0 + progress * 5.0) * exp(d * 6.0) * 0.005 * amount * effects.x;
    vec2 pA = uv + vec2(wave, 0.0);
    color = renderSlide(pA, progress * 0.72, bgA, titleA, imageA, layoutA, 0.0);

    // Soft highlight leading into the fold
    float leadSheen = exp(d * 18.0) * 0.08 * amount * effects.z;
    color += leadSheen * (1.0 - color * 0.5);
  }

  // Smooth anti-aliased edge at d == R
  float edgeBlend = smoothstep(R - 0.004, R + 0.004, d);
  color = mix(color, colB, edgeBlend);

  fragColor = vec4(color, 1.0);
}
`;

// ============================================================================
// CORE WEBGL2 + LIVE 3D TEXTURE COMPOSITOR ENGINE
// ============================================================================

function compileShaderProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, BASE_VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, fragmentSource]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  return program;
}

function createHybridRenderer(canvas, items, fragmentSource, threeStage) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const program = compileShaderProgram(gl, fragmentSource);
  if (!program) return null;

  const uniforms = {};
  [
    'aspect',
    'progress',
    'velocity',
    'pointerX',
    'pointerY',
    'customParam',
    'bgA',
    'bgB',
    'layoutA',
    'layoutB',
    'effects'
  ].forEach((name) => {
    uniforms[name] = gl.getUniformLocation(program, name);
  });

  ['titleA', 'imageA', 'titleB', 'imageB'].forEach((name, idx) => {
    gl.uniform1i(gl.getUniformLocation(program, name), idx);
  });

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const textCanvas = document.createElement('canvas');
  const textCtx = textCanvas.getContext('2d');
  const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  swatch.canvas.width = swatch.canvas.height = 1;

  // Pre-build typography textures & create dynamic GPU texture slots for the 3D objects
  const entries = items.map((item) => {
    const titleTex = gl.createTexture();
    const productTex = gl.createTexture();

    swatch.fillStyle = item.background || '#dfe6e9';
    swatch.fillRect(0, 0, 1, 1);
    const bg = Array.from(swatch.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255);

    const hasMark = item.title.endsWith('™');
    const mainText = hasMark ? item.title.slice(0, -1) : item.title;
    textCanvas.width = 1440;
    textCanvas.height = 480;
    textCtx.setTransform(1, 0, 0, 1, 0, 0);
    textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
    textCtx.font = '500 185px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
    const measuredW = textCtx.measureText(mainText).width;
    const fullW = Math.max(760, measuredW + (hasMark ? 130 : 60));
    const ascent = textCtx.measureText('H').actualBoundingBoxAscent || 135;
    const scale = textCanvas.width / fullW;

    textCtx.translate(textCanvas.width / 2, textCanvas.height / 2);
    textCtx.scale(scale, scale);
    textCtx.fillStyle = item.color || '#111827';
    textCtx.fillText(mainText, -(measuredW + (hasMark ? 18 : 0)) / 2, ascent / 2);
    if (hasMark) {
      textCtx.font = '600 44px -apple-system, BlinkMacSystemFont, Arial, sans-serif';
      textCtx.fillText('™', measuredW / 2 - 4, -ascent / 2 + 28);
    }

    gl.bindTexture(gl.TEXTURE_2D, titleTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);

    // Initialize dynamic 3D product texture parameters
    gl.bindTexture(gl.TEXTURE_2D, productTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return {
      titleTex,
      productTex,
      bg,
      metrics: [fullW / 195, textCanvas.width / textCanvas.height, item.imageScale ?? 1]
    };
  });

  function upload3DFrame(index, timeSec, dragOffset, pointerX, pointerY) {
    threeStage.renderItem(index, timeSec, dragOffset, pointerX, pointerY);
    gl.bindTexture(gl.TEXTURE_2D, entries[index].productTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, threeStage.canvas);
  }

  return {
    draw(position, velocity, pointerX, pointerY, timeSec, opts, at) {
      const base = Math.floor(position);
      const progress = position - base;
      const curIdx = at(base);
      const nextIdx = at(base + 1);

      // Live-render the visible 3D object(s) from Three.js into our WebGL2 textures
      upload3DFrame(curIdx, timeSec, progress, pointerX, pointerY);
      if (progress > 0.0005 && nextIdx !== curIdx) {
        upload3DFrame(nextIdx, timeSec, progress - 1.0, pointerX, pointerY);
      }

      const a = entries[curIdx];
      const b = progress > 0.0005 ? entries[nextIdx] : a;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a.titleTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, a.productTex);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, b.titleTex);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, b.productTex);

      gl.uniform3fv(uniforms.bgA, a.bg);
      gl.uniform3fv(uniforms.bgB, b.bg);
      gl.uniform3fv(uniforms.layoutA, a.metrics);
      gl.uniform3fv(uniforms.layoutB, b.metrics);
      gl.uniform3f(uniforms.effects, opts.distortion, opts.dispersion, opts.shine);
      gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.velocity, velocity);
      gl.uniform1f(uniforms.pointerX, pointerX);
      gl.uniform1f(uniforms.pointerY, pointerY);
      gl.uniform1f(uniforms.customParam, opts.customParam);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      entries.forEach((e) => {
        gl.deleteTexture(e.titleTex);
        gl.deleteTexture(e.productTex);
      });
      gl.deleteProgram(program);
    }
  };
}

// ============================================================================
// REUSABLE TACTILE 3D SHADER CAROUSEL ENGINE
// ============================================================================

function Tactile3DCarousel({
  items = STUDIO_ITEMS,
  fragmentShader,
  distortion = 1.0,
  dispersion = 1.0,
  shine = 1.0,
  customParam = 0.5,
  duration = 0.82,
  dragSensitivity = 1.05,
  loop = true,
  onIndexChange,
  ariaLabel = '3D WebGL2 carousel'
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const controlsRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [loading3D, setLoading3D] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const optsRef = useRef({ distortion, dispersion, shine, customParam, duration, dragSensitivity, loop, onIndexChange });
  useEffect(() => {
    optsRef.current = { distortion, dispersion, shine, customParam, duration, dragSensitivity, loop, onIndexChange };
  }, [distortion, dispersion, shine, customParam, duration, dragSensitivity, loop, onIndexChange]);

  const count = items.length;

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let threeStage = null;
    let renderer = null;
    let ro = null;

    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !count) return;

    const at = (n) => (optsRef.current.loop ? ((n % count) + count) % count : clamp(n, 0, count - 1));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let lastTime = performance.now();
    let selected = 0;
    let position = 0;
    let target = 0;
    let velocity = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothPtrX = 0.5;
    let smoothPtrY = 0.5;
    let drag = null;
    let tween = null;

    function animateTo(to, isRelease) {
      const opts = optsRef.current;
      const lead = target - position;
      target = opts.loop ? to : at(to);
      const nextIdx = at(target);
      const distance = Math.min(1, Math.abs(target - position));
      const length = Math.max(0, opts.duration) * (isRelease ? 760 : 920 * Math.sqrt(distance));

      tween = {
        from: position,
        to: target,
        start: performance.now(),
        length: position === target ? 0 : length,
        momentum: isRelease && distance > 0 ? clamp((1.35 * lead) / (target - position), 0, 1) : null
      };

      if (nextIdx !== selected) {
        selected = nextIdx;
        setActiveIndex(nextIdx);
        opts.onIndexChange?.(nextIdx);
      }
    }

    function go(step) {
      if (count < 2 || drag) return;
      pointerX = step > 0 ? 0.72 : 0.28;
      pointerY = 0.5;
      const next = (tween?.to ?? selected) + step;
      if (Math.abs(next - position) > 2 || (!optsRef.current.loop && at(next) !== next)) return;
      animateTo(next, false);
    }

    function goToIndex(idx) {
      if (drag || idx === selected) return;
      pointerX = 0.5;
      pointerY = 0.5;
      animateTo(idx, false);
    }

    function onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0 || count < 2 || e.target.closest('button')) return;
      const bounds = host.getBoundingClientRect();
      host.setPointerCapture(e.pointerId);
      host.style.cursor = 'grabbing';
      drag = {
        id: e.pointerId,
        startX: e.clientX,
        origin: position,
        time: e.timeStamp,
        speed: 0,
        bounds
      };
      tween = null;
      velocity = 0;
      target = position;
      pointerX = clamp((e.clientX - bounds.left) / bounds.width, 0, 1);
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
    }

    function onPointerMove(e) {
      const bounds = host.getBoundingClientRect();
      pointerX = clamp((e.clientX - bounds.left) / bounds.width, 0, 1);
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);

      if (!drag || drag.id !== e.pointerId) return;
      const { origin, startX } = drag;
      const delta = ((startX - e.clientX) * optsRef.current.dragSensitivity) / bounds.width;
      const value = clamp(origin + delta, Math.ceil(origin) - 1, Math.floor(origin) + 1);
      const next = optsRef.current.loop ? value : at(value);
      const speed = ((next - target) * 1000) / Math.max(8, e.timeStamp - drag.time);
      drag.speed = 0.4 * drag.speed + 0.6 * speed;
      drag.time = e.timeStamp;
      target = next;
    }

    function onPointerUp(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const { origin, speed, time } = drag;
      const delta = target - origin;
      const isFlick = e.timeStamp - time < 110 && Math.abs(speed) > 0.52 && Math.abs(delta) > 0.025;
      const advance = e.type === 'pointerup' && (Math.abs(delta) > 0.14 || isFlick);
      const to = advance ? (delta > 0 ? Math.floor(origin) + 1 : Math.ceil(origin) - 1) : Math.round(origin);
      drag = null;
      host.style.cursor = 'grab';
      animateTo(to, true);
    }

    function onPointerLeave() {
      if (!drag) {
        pointerX = 0.5;
        pointerY = 0.5;
      }
    }

    controlsRef.current = { go, goToIndex };

    loadThree()
      .then((THREE) => {
        if (cancelled) return;
        threeStage = createThreeStudioStage(THREE, items);
        renderer = createHybridRenderer(canvas, items, fragmentShader, threeStage);
        if (!renderer) {
          setErrorMsg('WebGL2 is not supported in this browser.');
          setLoading3D(false);
          return;
        }
        setLoading3D(false);

        const updateSize = () => {
          const wCss = host.clientWidth;
          const hCss = host.clientHeight;
          if (!wCss || !hCss) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const w = Math.round(wCss * dpr);
          const h = Math.round(hCss * dpr);
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
        };

        ro = new ResizeObserver(updateSize);
        ro.observe(host);
        updateSize();

        const tick = (now) => {
          if (cancelled) return;
          const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
          lastTime = now;
          const opts = optsRef.current;
          const prevPos = position;

          // Smooth pointer tracking for silky 3D tilt
          const ptrLerp = 1 - Math.exp(-8 * dt);
          smoothPtrX += (pointerX - smoothPtrX) * ptrLerp;
          smoothPtrY += (pointerY - smoothPtrY) * ptrLerp;

          if (drag && !reducedMotion.matches) {
            const offset = position - target;
            const decay = Math.exp(-22 * dt);
            const travel = (velocity + 22 * offset) * dt;
            position = target + (offset + travel) * decay;
            velocity = (velocity - 22 * travel) * decay;
            if (Math.abs(target - position) < 0.0001 && Math.abs(velocity) < 0.001) {
              position = target;
              velocity = 0;
            }
          } else if (tween) {
            const t =
              reducedMotion.matches || tween.length <= 0 ? 1 : clamp((now - tween.start) / tween.length, 0, 1);
            let ease = t * t * (3 - 2 * t);
            if (tween.momentum !== null) {
              const slope = 1 - tween.momentum;
              ease = (1 - (1 + 7 * t * slope) * Math.exp(-7 * t)) / (1 - (1 + 7 * slope) * Math.exp(-7));
            }
            position = tween.from + (tween.to - tween.from) * ease;
            velocity += ((position - prevPos) / dt - velocity) * (1 - Math.exp(-dt / 0.035));
            if (t === 1) {
              selected = position = target = at(tween.to);
              tween = null;
              velocity = 0;
            }
          }

          if (canvas.width > 0 && canvas.height > 0) {
            renderer.draw(position, velocity, smoothPtrX, smoothPtrY, now * 0.001, opts, at);
          }
          frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Unable to initialize 3D engine.');
          setLoading3D(false);
        }
      });

    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', onPointerUp);
    host.addEventListener('pointercancel', onPointerUp);
    host.addEventListener('lostpointercapture', onPointerUp);
    host.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelled = true;
      controlsRef.current = null;
      cancelAnimationFrame(frame);
      ro?.disconnect();
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointercancel', onPointerUp);
      host.removeEventListener('lostpointercapture', onPointerUp);
      host.removeEventListener('pointerleave', onPointerLeave);
      renderer?.dispose();
      threeStage?.dispose();
    };
  }, [items, fragmentShader, count]);

  const currentItem = items[activeIndex] || items[0];

  return (
    <div
      ref={hostRef}
      role="region"
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          controlsRef.current?.go(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          controlsRef.current?.go(-1);
        }
      }}
      className="relative w-full h-full select-none overflow-hidden rounded-[28px] shadow-[0_24px_70px_rgba(0,0,0,0.45)] ring-1 ring-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      style={{
        cursor: 'grab',
        touchAction: 'pan-y pinch-zoom',
        backgroundColor: currentItem.background
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none block" />

      {loading3D && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-neutral-900/20 backdrop-blur-sm text-slate-900">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs font-medium tracking-wide">Initializing 3D Studio...</span>
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-slate-100 text-slate-800">
          <p className="text-sm font-medium">{errorMsg}</p>
        </div>
      )}

      {/* Minimalist tactile navigation arrows */}
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => controlsRef.current?.go(-1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 shadow-[0_4px_14px_rgba(0,0,0,0.12)] ring-1 ring-black/5 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        aria-label="Next slide"
        onClick={() => controlsRef.current?.go(1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 shadow-[0_4px_14px_rgba(0,0,0,0.12)] ring-1 ring-black/5 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Subtle bottom gallery caption & pagination */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full bg-white/70 backdrop-blur-md px-4 py-1.5 shadow-sm ring-1 ring-black/5">
        <span className="text-[11px] font-medium tracking-wide text-slate-700 hidden sm:inline">
          {currentItem.subtitle}
        </span>
        <div className="h-3 w-px bg-slate-400/40 hidden sm:block" />
        <div className="flex items-center gap-1.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to ${item.title}`}
              onClick={() => controlsRef.current?.goToIndex(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-5 bg-slate-900' : 'w-1.5 bg-slate-500/45 hover:bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EXPORTABLE COMPONENT WRAPPERS
// ============================================================================

export function PrismShutter(props) {
  return <Tactile3DCarousel {...props} fragmentShader={PRISM_SHUTTER_FRAGMENT} ariaLabel="PrismShutter 3D carousel" />;
}

export function MercuryRipple(props) {
  return <Tactile3DCarousel {...props} fragmentShader={MERCURY_RIPPLE_FRAGMENT} ariaLabel="MercuryRipple 3D carousel" />;
}

export function SilkFold(props) {
  return <Tactile3DCarousel {...props} fragmentShader={SILK_FOLD_FRAGMENT} ariaLabel="SilkFold 3D carousel" />;
}


export type LiquidDragStudioVariant = "prism-shutter" | "mercury-ripple" | "silk-fold";

export interface LiquidDragStudioProps {
  variant?: LiquidDragStudioVariant;
  items?: { id: string; title: string; subtitle: string; background: string; color: string; imageScale?: number }[];
  distortion?: number;
  dispersion?: number;
  shine?: number;
  /** Variant-specific amount: glass reeds / ripple density / curl angle (0-1). */
  customParam?: number;
  duration?: number;
  dragSensitivity?: number;
  loop?: boolean;
  onIndexChange?: (index: number) => void;
}

export function LiquidDragStudio({ variant = "prism-shutter", ...props }: LiquidDragStudioProps) {
  if (variant === "mercury-ripple") return <MercuryRipple {...props} />;
  if (variant === "silk-fold") return <SilkFold {...props} />;
  return <PrismShutter {...props} />;
}
