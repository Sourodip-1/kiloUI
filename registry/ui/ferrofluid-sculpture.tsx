"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export type FerrofluidVariant = "obsidian" | "mercury" | "iridescent" | "molten";

export interface FerrofluidSculptureProps {
  /** Surface material & lighting preset. */
  variant?: FerrofluidVariant;
  /** Spatial frequency of the magnetic ferrofluid spikes. */
  spikeDensity?: number;
  /** Maximum radial displacement of the spikes. */
  spikeHeight?: number;
  /** Strength of the pointer magnetic attraction. */
  magnetStrength?: number;
  /** Animation speed multiplier. */
  speed?: number;
  /** Thin-film iridescence intensity (0–1+). */
  iridescence?: number;
  /** Gently rotate the sculpture when not dragging. */
  autoRotate?: boolean;
  /** Enable pointer magnetic attraction, drag orbit, and click shockwave. */
  interactive?: boolean;
  /** Container background color. */
  background?: string;
  /** Additional CSS classes for the container. */
  className?: string;
}

const VARIANT_INDEX: Record<FerrofluidVariant, number> = {
  obsidian: 0,
  mercury: 1,
  iridescent: 2,
  molten: 3,
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpikeDensity;
  uniform float uSpikeHeight;
  uniform float uMagnetStrength;
  uniform float uMagnetActive;
  uniform vec3 uMagnetPos;
  uniform float uPulseTime;
  uniform vec3 uPulseOrigin;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying float vDisplacement;
  varying float vMagnetInfluence;
  varying float vPulseWave;

  // --- 3D Simplex Noise (Ashima / Stefan Gustavson) ---
  vec4 permute(vec4 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }
  vec4 taylorInvSqrt(vec4 r) {
    return 1.79284291400159 - 0.85373472095314 * r;
  }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  // Evaluates radial ferrofluid displacement + directional magnetic pull at local position p
  vec3 evalDisplacedPosition(vec3 p, out float outDisp, out float outMag, out float outPulse) {
    vec3 dir = normalize(p);
    float t = uTime;

    // Gentle low-frequency fluid breathing
    float swell = snoise(dir * 1.15 + vec3(t * 0.22, -t * 0.18, t * 0.15)) * 0.06;

    // Domain warp for organic magnetic flow
    vec3 warp = vec3(
      snoise(dir * 1.6 + vec3(0.0, t * 0.28, 1.3)),
      snoise(dir * 1.6 + vec3(4.1, -t * 0.24, 2.7)),
      snoise(dir * 1.6 + vec3(8.3, t * 0.21, -1.9))
    ) * 0.32;

    // Primary Rosensweig-style ferrofluid spikes (sharp ridges + peaks)
    vec3 samplePos = (dir + warp) * uSpikeDensity;
    float n1 = snoise(samplePos + vec3(t * 0.35, t * 0.25, -t * 0.3));
    float ridge1 = 1.0 - abs(n1);
    float spike1 = pow(clamp(ridge1, 0.0, 1.0), 2.4);

    // Secondary finer harmonic spikes
    float n2 = snoise(samplePos * 1.85 - vec3(t * 0.42, -t * 0.31, t * 0.27));
    float ridge2 = 1.0 - abs(n2);
    float spike2 = pow(clamp(ridge2, 0.0, 1.0), 3.0) * 0.42;

    // Magnetic attraction toward hovered 3D surface point
    vec3 magDir = normalize(uMagnetPos + vec3(1e-5));
    float magAlign = clamp(dot(dir, magDir) * 0.5 + 0.5, 0.0, 1.0);
    float magFalloff = pow(magAlign, 4.5) * uMagnetActive;
    outMag = magFalloff;

    // Boost spike sharpness & height near the magnetic pole
    float localSpikeBoost = 1.0 + magFalloff * uMagnetStrength * 1.15;
    float spikes = (spike1 + spike2) * uSpikeHeight * localSpikeBoost;

    // Radial magnetic shockwave pulse from click/tap origin
    float pulseWave = 0.0;
    if (uPulseTime >= 0.0 && uPulseTime < 2.2) {
      vec3 pulseDir = normalize(uPulseOrigin + vec3(1e-5));
      float angDist = acos(clamp(dot(dir, pulseDir), -1.0, 1.0));
      float waveRadius = uPulseTime * 2.6;
      float ring = exp(-pow((angDist - waveRadius) * 4.2, 2.0));
      float decay = exp(-uPulseTime * 1.85);
      pulseWave = ring * decay * sin((angDist - waveRadius) * 14.0) * 0.14;
      // Add an outward crest at the wavefront
      pulseWave += ring * decay * 0.11;
    }
    outPulse = max(pulseWave, 0.0);

    float totalRadial = swell + spikes + pulseWave + magFalloff * uMagnetStrength * 0.22;
    outDisp = totalRadial;

    // Pull vertices slightly toward the magnetic pole vector for a physical tether feel
    vec3 pullOffset = magDir * (magFalloff * uMagnetStrength * 0.18);
    return p + dir * totalRadial + pullOffset;
  }

  void main() {
    float disp = 0.0;
    float magInf = 0.0;
    float pulseInf = 0.0;

    vec3 displaced = evalDisplacedPosition(position, disp, magInf, pulseInf);

    // Finite-difference normal perturbation in local space
    vec3 N = normalize(position);
    vec3 up = abs(N.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(up, N));
    vec3 B = cross(N, T);

    float eps = 0.018;
    float d1, m1, p1_out;
    float d2, m2, p2_out;
    vec3 pT = evalDisplacedPosition(normalize(position + T * eps) * length(position), d1, m1, p1_out);
    vec3 pB = evalDisplacedPosition(normalize(position + B * eps) * length(position), d2, m2, p2_out);

    vec3 perturbedNormal = normalize(cross(pT - displaced, pB - displaced));

    vLocalPos = displaced;
    vDisplacement = disp;
    vMagnetInfluence = magInf;
    vPulseWave = pulseInf;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * perturbedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIridescence;
  uniform int uVariant;
  uniform vec2 uResolution;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying float vDisplacement;
  varying float vMagnetInfluence;
  varying float vPulseWave;

  // Procedural studio environment reflection (soft overhead key, rim lights, ground bounce)
  vec3 sampleStudioEnv(vec3 R, int variant) {
    // Overhead softbox key
    float key = smoothstep(0.55, 0.96, dot(R, normalize(vec3(0.25, 0.92, 0.35))));
    // Cool left rim light
    float rimCool = smoothstep(0.42, 0.92, dot(R, normalize(vec3(-0.88, 0.32, -0.35))));
    // Warm/accent right rim light
    float rimWarm = smoothstep(0.45, 0.94, dot(R, normalize(vec3(0.85, 0.25, -0.45))));
    // Subtle studio horizon band
    float horizon = exp(-pow(R.y * 4.5, 2.0));
    // Ground bounce
    float ground = smoothstep(-0.1, -0.85, R.y);

    if (variant == 1) {
      // Mercury: crisp liquid chrome studio
      vec3 env = vec3(0.06, 0.07, 0.09);
      env += vec3(0.98, 0.99, 1.0) * key * 1.35;
      env += vec3(0.55, 0.72, 0.98) * rimCool * 0.95;
      env += vec3(0.88, 0.92, 0.98) * rimWarm * 0.85;
      env += vec3(0.32, 0.36, 0.44) * horizon * 0.65;
      env += vec3(0.10, 0.12, 0.16) * ground;
      return env;
    }

    if (variant == 3) {
      // Molten: dark smoky studio with warm amber-red rim
      vec3 env = vec3(0.02, 0.015, 0.015);
      env += vec3(0.85, 0.72, 0.58) * key * 0.65;
      env += vec3(0.95, 0.35, 0.12) * rimCool * 0.55;
      env += vec3(1.0, 0.62, 0.22) * rimWarm * 0.75;
      env += vec3(0.18, 0.08, 0.05) * horizon * 0.4;
      env += vec3(0.25, 0.06, 0.02) * ground * 0.5;
      return env;
    }

    if (variant == 0) {
      // Obsidian: deep jet studio with sharp silver-violet rim
      vec3 env = vec3(0.012, 0.012, 0.018);
      env += vec3(0.92, 0.93, 1.0) * key * 0.95;
      env += vec3(0.58, 0.45, 0.98) * rimCool * 0.85;
      env += vec3(0.82, 0.84, 0.95) * rimWarm * 0.65;
      env += vec3(0.14, 0.13, 0.22) * horizon * 0.35;
      env += vec3(0.02, 0.02, 0.04) * ground;
      return env;
    }

    // Iridescent (default): high-contrast studio for oil-slick interference
    vec3 env = vec3(0.02, 0.022, 0.032);
    env += vec3(1.0, 0.99, 0.98) * key * 1.15;
    env += vec3(0.45, 0.75, 1.0) * rimCool * 0.85;
    env += vec3(0.95, 0.55, 0.85) * rimWarm * 0.75;
    env += vec3(0.18, 0.20, 0.28) * horizon * 0.45;
    env += vec3(0.04, 0.04, 0.06) * ground;
    return env;
  }

  // Thin-film interference spectral palette
  vec3 thinFilm(float cosTheta, float thickness) {
    float phase = 6.28318 * (thickness * 1.35 + (1.0 - cosTheta) * 1.65);
    return 0.5 + 0.5 * cos(phase + vec3(0.0, 2.09439, 4.18879));
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-V, N);

    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 3.6);
    float sharpFresnel = pow(1.0 - NdotV, 5.2);

    vec3 env = sampleStudioEnv(R, uVariant);

    // Direct studio lights for crisp wet specular highlights
    vec3 keyDir = normalize(vec3(0.35, 0.9, 0.55));
    vec3 rimDir1 = normalize(vec3(-0.85, 0.35, -0.4));
    vec3 rimDir2 = normalize(vec3(0.8, 0.25, -0.5));

    vec3 Hkey = normalize(keyDir + V);
    vec3 Hrim1 = normalize(rimDir1 + V);
    vec3 Hrim2 = normalize(rimDir2 + V);

    float specKey = pow(max(dot(N, Hkey), 0.0), 96.0);
    float specRim1 = pow(max(dot(N, Hrim1), 0.0), 56.0);
    float specRim2 = pow(max(dot(N, Hrim2), 0.0), 64.0);

    // Spike height factor (0 in valleys, 1 on tips)
    float spikeFactor = smoothstep(-0.02, 0.36, vDisplacement);

    vec3 color = vec3(0.0);

    if (uVariant == 0) {
      // Obsidian: glossy jet-black ferrofluid with sharp silver-violet rim
      vec3 base = vec3(0.015, 0.015, 0.022);
      vec3 rimTint = mix(vec3(0.68, 0.62, 0.98), vec3(0.92, 0.94, 1.0), sharpFresnel);
      vec3 film = thinFilm(NdotV, 0.45 + vDisplacement * 1.4);

      color = base + env * (0.28 + 0.55 * fresnel);
      color += rimTint * sharpFresnel * 0.95;
      color += film * fresnel * uIridescence * 0.22;
      color += vec3(0.96, 0.97, 1.0) * specKey * 1.15;
      color += vec3(0.62, 0.52, 1.0) * specRim1 * 0.75;
      color += vec3(0.85, 0.88, 1.0) * specRim2 * 0.55;
    } else if (uVariant == 1) {
      // Mercury: liquid chrome mirror with subtle cool reflections
      vec3 chromeTint = vec3(0.88, 0.92, 0.97);
      vec3 film = thinFilm(NdotV, 0.3 + vDisplacement * 1.1);

      color = env * chromeTint * (0.72 + 0.35 * fresnel);
      color += vec3(0.75, 0.86, 1.0) * sharpFresnel * 0.55;
      color += film * fresnel * uIridescence * 0.14;
      color += vec3(1.0) * specKey * 1.35;
      color += vec3(0.75, 0.88, 1.0) * specRim1 * 0.65;
      color += vec3(0.95, 0.97, 1.0) * specRim2 * 0.6;
    } else if (uVariant == 2) {
      // Iridescent: oil-slick chromatic thin-film interference
      vec3 base = vec3(0.025, 0.028, 0.04);
      vec3 film = thinFilm(NdotV, 0.25 + vDisplacement * 2.2 + uTime * 0.04);
      vec3 filmSecondary = thinFilm(NdotV * 0.85, 0.7 + spikeFactor * 1.6);
      vec3 irid = mix(film, filmSecondary, 0.45);

      color = base + env * (0.42 + 0.52 * fresnel);
      color += irid * (0.25 + 0.85 * fresnel + 0.25 * spikeFactor) * uIridescence;
      color += vec3(1.0, 0.98, 1.0) * specKey * 1.2;
      color += mix(vec3(0.4, 0.85, 1.0), irid, 0.5) * specRim1 * 0.8;
      color += mix(vec3(1.0, 0.5, 0.85), irid, 0.5) * specRim2 * 0.7;
    } else {
      // Molten: dark volcanic crust with glowing amber/crimson fissures
      float fissure = 1.0 - smoothstep(-0.02, 0.18, vDisplacement);
      fissure = clamp(fissure + vPulseWave * 2.2 + vMagnetInfluence * 0.55, 0.0, 1.0);

      vec3 crust = vec3(0.028, 0.022, 0.022) + env * (0.24 + 0.35 * fresnel);
      vec3 magmaDeep = vec3(0.85, 0.12, 0.03);
      vec3 magmaHot = vec3(1.0, 0.68, 0.16);
      vec3 glow = mix(magmaDeep, magmaHot, pow(fissure, 1.7));

      vec3 film = thinFilm(NdotV, 0.5 + vDisplacement * 1.5);

      color = mix(crust, glow * 1.45, fissure * 0.88);
      color += glow * (0.35 * sharpFresnel);
      color += film * fresnel * uIridescence * 0.12;
      color += vec3(1.0, 0.88, 0.72) * specKey * (0.85 * (1.0 - fissure * 0.5));
      color += vec3(1.0, 0.42, 0.12) * specRim1 * 0.65;
      color += vec3(1.0, 0.7, 0.25) * specRim2 * 0.55;
    }

    // Subtle energy sheen from active magnetic tether or shockwave pulse
    float energy = vMagnetInfluence * 0.18 + vPulseWave * 1.4;
    if (energy > 0.001) {
      vec3 energyTint = uVariant == 3
        ? vec3(1.0, 0.55, 0.18)
        : (uVariant == 0 ? vec3(0.65, 0.55, 1.0) : vec3(0.7, 0.9, 1.0));
      color += energyTint * energy * (0.35 + 0.65 * fresnel);
    }

    // Soft ACES-like filmic tone mapping
    color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function FerrofluidSculpture({
  variant = "iridescent",
  spikeDensity = 2.6,
  spikeHeight = 0.32,
  magnetStrength = 1.1,
  speed = 0.85,
  iridescence = 0.85,
  autoRotate = true,
  interactive = true,
  background = "#060608",
  className,
}: FerrofluidSculptureProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const propsRef = React.useRef({
    variant,
    spikeDensity,
    spikeHeight,
    magnetStrength,
    speed,
    iridescence,
    autoRotate,
    interactive,
  });

  propsRef.current = {
    variant,
    spikeDensity,
    spikeHeight,
    magnetStrength,
    speed,
    iridescence,
    autoRotate,
    interactive,
  };

  const materialRef = React.useRef<THREE.ShaderMaterial | null>(null);

  // Keep reactive uniforms synced immediately when props change
  React.useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uVariant.value = VARIANT_INDEX[variant];
    mat.uniforms.uSpikeDensity.value = spikeDensity;
    mat.uniforms.uSpikeHeight.value = spikeHeight;
    mat.uniforms.uMagnetStrength.value = magnetStrength;
    mat.uniforms.uIridescence.value = iridescence;
  }, [variant, spikeDensity, spikeHeight, magnetStrength, iridescence]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const container = containerRef.current;
    if (!container) return;

    const initialWidth = Math.max(container.clientWidth, 1);
    const initialHeight = Math.max(container.clientHeight, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      initialWidth / initialHeight,
      0.1,
      50
    );
    camera.position.set(0, 0, 4.4);

    const geometry = new THREE.IcosahedronGeometry(1.35, 48);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uSpikeDensity: { value: propsRef.current.spikeDensity },
        uSpikeHeight: { value: propsRef.current.spikeHeight },
        uMagnetStrength: { value: propsRef.current.magnetStrength },
        uMagnetActive: { value: 0 },
        uMagnetPos: { value: new THREE.Vector3(0, 0, 1.35) },
        uPulseTime: { value: -1 },
        uPulseOrigin: { value: new THREE.Vector3(0, 0, 1.35) },
        uIridescence: { value: propsRef.current.iridescence },
        uVariant: { value: VARIANT_INDEX[propsRef.current.variant] },
        uResolution: {
          value: new THREE.Vector2(initialWidth, initialHeight),
        },
      },
    });
    materialRef.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Raycasting state for 3D magnetic attraction & shockwave pulse
    const raycaster = new THREE.Raycaster();
    const boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1.45);
    const pointerNdc = new THREE.Vector2(0, 0);
    const rayHitWorld = new THREE.Vector3();
    const rayHitLocal = new THREE.Vector3();
    const targetMagnetLocal = new THREE.Vector3(0, 0, 1.35);
    const currentMagnetLocal = new THREE.Vector3(0, 0, 1.35);
    let targetMagnetActive = 0;
    let currentMagnetActive = 0;

    // Orbit drag & inertia state
    let isDragging = false;
    let dragMoved = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let velX = 0;
    let velY = 0;

    // Pulse timer
    let pulseElapsed = -1;

    const updateRayTarget = (clientX: number, clientY: number): boolean => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectSphere(boundingSphere, rayHitWorld);
      if (hit) {
        rayHitLocal.copy(hit);
        mesh.worldToLocal(rayHitLocal);
        targetMagnetLocal.copy(rayHitLocal);
        return true;
      }
      return false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      isDragging = true;
      dragMoved = false;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      if (updateRayTarget(e.clientX, e.clientY)) {
        targetMagnetActive = 1;
      }
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!propsRef.current.interactive) {
        targetMagnetActive = 0;
        return;
      }

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;

        if (
          Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 5
        ) {
          dragMoved = true;
        }

        velY = dx * 0.008;
        velX = dy * 0.008;
        mesh.rotation.y += velY;
        mesh.rotation.x = THREE.MathUtils.clamp(
          mesh.rotation.x + velX,
          -1.25,
          1.25
        );
      }

      const hit = updateRayTarget(e.clientX, e.clientY);
      targetMagnetActive = hit ? 1 : 0;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      if (propsRef.current.interactive && !dragMoved) {
        const hit = updateRayTarget(e.clientX, e.clientY);
        if (hit) {
          material.uniforms.uPulseOrigin.value.copy(rayHitLocal);
        } else {
          const front = new THREE.Vector3(0, 0, 1.35);
          mesh.worldToLocal(front);
          material.uniforms.uPulseOrigin.value.copy(front);
        }
        pulseElapsed = 0;
        material.uniforms.uPulseTime.value = 0;
      }
    };

    const handlePointerLeave = () => {
      targetMagnetActive = 0;
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    // Visibility, Intersection, and Reduced Motion lifecycle
    let isVisible = true;
    let isTabVisible =
      typeof document !== "undefined" ? !document.hidden : true;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let rafId = 0;
    let lastTime = performance.now();
    let simTime = 0;

    const renderFrame = () => {
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible || !isTabVisible || prefersReducedMotion) {
        return;
      }

      const rawDt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      const { speed: curSpeed, autoRotate: curAutoRotate, interactive: curInteractive } =
        propsRef.current;

      simTime += rawDt * curSpeed;
      material.uniforms.uTime.value = simTime;

      if (pulseElapsed >= 0) {
        pulseElapsed += rawDt;
        if (pulseElapsed >= 2.2) {
          pulseElapsed = -1;
          material.uniforms.uPulseTime.value = -1;
        } else {
          material.uniforms.uPulseTime.value = pulseElapsed;
        }
      }

      if (!curInteractive) {
        targetMagnetActive = 0;
      }

      // Smoothly damp magnetic attraction
      const lerpAlpha = 1 - Math.exp(-rawDt * 12);
      currentMagnetActive += (targetMagnetActive - currentMagnetActive) * lerpAlpha;
      currentMagnetLocal.lerp(targetMagnetLocal, lerpAlpha);
      material.uniforms.uMagnetActive.value = currentMagnetActive;
      material.uniforms.uMagnetPos.value.copy(currentMagnetLocal);

      // Orbit inertia & auto-rotation
      if (!isDragging) {
        const damping = Math.exp(-rawDt * 5.5);
        velX *= damping;
        velY *= damping;
        mesh.rotation.y += velY;
        mesh.rotation.x = THREE.MathUtils.clamp(
          mesh.rotation.x + velX,
          -1.25,
          1.25
        );

        if (curAutoRotate) {
          mesh.rotation.y += rawDt * 0.28 * curSpeed;
        }
      }

      renderFrame();
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        renderFrame();
        return;
      }
      if (!rafId && isVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible && !prefersReducedMotion) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        renderFrame();
      } else {
        startLoop();
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        material.uniforms.uResolution.value.set(w, h);
        if (prefersReducedMotion) {
          renderFrame();
        }
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
        }
        if (isVisible && isTabVisible && !prefersReducedMotion) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    // Initial render / start
    if (prefersReducedMotion) {
      renderFrame();
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);

      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      canvas.removeEventListener("pointerleave", handlePointerLeave);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      materialRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ background }}
      className={cn(
        "relative w-full h-full min-h-[320px] overflow-hidden select-none",
        className
      )}
      aria-label="Interactive 3D ferrofluid sculpture"
      role="img"
    />
  );
}

export default FerrofluidSculpture;
