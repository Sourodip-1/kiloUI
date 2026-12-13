"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export type LiquidOrbitPreset = "liquid" | "prism" | "tunnel" | "halo" | "vortex";
export type LiquidOrbitEdges = "all" | "horizontal" | "vertical" | "none";

export interface LiquidOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Named visual preset. */
  preset?: LiquidOrbitPreset;
  /** Image URLs mapped onto the orbiting circular discs. */
  images?: string[];
  /** Canvas background hex color. */
  background?: string;
  /** Total number of orbiting photo circles. */
  circles?: number;
  /** Number of concentric orbital rings. */
  rings?: number;
  /** Base circle radius relative to the viewport. */
  size?: number;
  /** Random size variation across circles (0 to 1). */
  sizeVariance?: number;
  /** Inner ring radius fraction. */
  radius?: number;
  /** Outer ring reach fraction. */
  reach?: number;
  /** Radial jitter spread across rings. */
  spread?: number;
  /** Z-depth scatter across circles. */
  depth?: number;
  /** X-axis tilt of the orbital plane in degrees. */
  tilt?: number;
  /** Z-axis roll angle of the orbital plane in degrees. */
  angle?: number;
  /** Camera field-of-view perspective in degrees. */
  perspective?: number;
  /** Orbital rotation speed in degrees per second. */
  speed?: number;
  /** Strength of the radial edge liquid stretching. */
  refraction?: number;
  /** Which viewport edges trigger liquid refraction. */
  edges?: LiquidOrbitEdges;
  /** Normalized width of the edge refraction zone (0 to 0.5). */
  edge?: number;
  /** RGB chromatic dispersion split in the edge trails. */
  dispersion?: number;
  /** Directional blur amount along the liquid streaks. */
  blur?: number;
  /** Animated flow ripple speed inside the edge refraction. */
  flow?: number;
  /** Tilt and nudge orbit with pointer movement. */
  interactive?: boolean;
  /** Allow mouse wheel to scrub orbital rotation. */
  wheel?: boolean;
  /** Scale up hovered or clicked circle. */
  focus?: boolean;
  /** Play entrance scale-in animation on mount. */
  intro?: boolean;
  /** Explicit container height (px or CSS length). */
  height?: number | string;
}

export const LIQUID_ORBIT_PRESETS: Record<
  LiquidOrbitPreset,
  Partial<Omit<LiquidOrbitProps, "preset" | "images" | "height" | "className">>
> = {
  liquid: {
    background: "#0A0A0A",
    circles: 20,
    rings: 2,
    size: 0.24,
    sizeVariance: 0,
    radius: 0.52,
    reach: 0.86,
    spread: 0.32,
    depth: 0,
    tilt: 46,
    angle: 10,
    perspective: 20,
    speed: 7,
    refraction: 0.65,
    edges: "all",
    edge: 0.18,
    dispersion: 0.22,
    blur: 0.45,
    flow: 0.8,
  },
  prism: {
    background: "#070709",
    circles: 24,
    rings: 3,
    size: 0.19,
    sizeVariance: 0.25,
    radius: 0.42,
    reach: 0.88,
    spread: 0.25,
    depth: 0.35,
    tilt: 54,
    angle: -14,
    perspective: 28,
    speed: 10,
    refraction: 1.35,
    edges: "all",
    edge: 0.28,
    dispersion: 0.68,
    blur: 0.4,
    flow: 1.1,
  },
  tunnel: {
    background: "#050507",
    circles: 28,
    rings: 4,
    size: 0.17,
    sizeVariance: 0.15,
    radius: 0.28,
    reach: 0.92,
    spread: 0.18,
    depth: 0.85,
    tilt: 18,
    angle: 0,
    perspective: 42,
    speed: 12,
    refraction: 1.2,
    edges: "all",
    edge: 0.22,
    dispersion: 0.45,
    blur: 0.65,
    flow: 0.95,
  },
  halo: {
    background: "#0B0B0D",
    circles: 16,
    rings: 1,
    size: 0.25,
    sizeVariance: 0,
    radius: 0.68,
    reach: 0.72,
    spread: 0.1,
    depth: 0,
    tilt: 62,
    angle: 22,
    perspective: 18,
    speed: 5.5,
    refraction: 0.9,
    edges: "horizontal",
    edge: 0.26,
    dispersion: 0.35,
    blur: 0.45,
    flow: 0.6,
  },
  vortex: {
    background: "#06080A",
    circles: 32,
    rings: 3,
    size: 0.18,
    sizeVariance: 0.4,
    radius: 0.36,
    reach: 0.9,
    spread: 0.48,
    depth: 0.5,
    tilt: 38,
    angle: -28,
    perspective: 30,
    speed: 15,
    refraction: 1.45,
    edges: "all",
    edge: 0.3,
    dispersion: 0.55,
    blur: 0.6,
    flow: 1.35,
  },
};

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=500&q=85",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=500&q=85",
];

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function hexToThreeColor(hex: string): THREE.Color {
  try {
    return new THREE.Color(hex);
  } catch {
    return new THREE.Color("#0A0A0A");
  }
}

const POST_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const POST_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uTime;
uniform float uRefraction;
uniform float uEdge;
uniform float uEdgeMode;
uniform float uDispersion;
uniform float uBlur;
uniform float uFlow;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  vec2 centered = uv - 0.5;
  float len = length(centered);
  vec2 dir = len > 1e-4 ? centered / len : vec2(0.0);

  // Distance to active edges (0 at border, 0.5 at center)
  float dx = min(uv.x, 1.0 - uv.x);
  float dy = min(uv.y, 1.0 - uv.y);
  float dEdge = 1.0;

  if (uEdgeMode < 0.5) {
    // All edges
    dEdge = min(dx, dy);
  } else if (uEdgeMode < 1.5) {
    // Horizontal edges
    dEdge = dx;
  } else if (uEdgeMode < 2.5) {
    // Vertical edges
    dEdge = dy;
  }

  float edgeZone = uEdge > 0.001 ? 1.0 - smoothstep(0.0, uEdge, dEdge) : 0.0;
  float mask = pow(edgeZone, 2.15);
  float wave = sin(uv.x * 9.0 + uTime * uFlow * 1.2) * cos(uv.y * 9.0 - uTime * uFlow * 0.9);
  float stretch = mask * uRefraction * (0.18 + 0.035 * wave * uFlow);

  vec4 acc = vec4(0.0);
  float totalW = 0.0;
  const int TAPS = 14;

  for (int i = 0; i < TAPS; i++) {
    float fi = float(i) / float(TAPS - 1);
    float blurFactor = mix(0.15, 1.25, fi) * (0.35 + uBlur * 0.75);
    float sampleOffset = stretch * blurFactor;

    vec2 baseUv = clamp(uv - dir * sampleOffset, 0.001, 0.999);
    float disp = uDispersion * mask * 0.024 * (0.4 + fi);

    vec2 rUv = clamp(baseUv - dir * disp, 0.001, 0.999);
    vec2 gUv = baseUv;
    vec2 bUv = clamp(baseUv + dir * disp, 0.001, 0.999);

    float r = texture2D(uScene, rUv).r;
    float g = texture2D(uScene, gUv).g;
    float b = texture2D(uScene, bUv).b;

    float w = 1.0 - fi * 0.5;
    acc += vec4(r, g, b, 1.0) * w;
    totalW += w;
  }

  vec3 col = acc.rgb / max(totalW, 1e-4);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function LiquidOrbit({
  preset = "liquid",
  images = DEFAULT_IMAGES,
  background,
  circles,
  rings,
  size,
  sizeVariance,
  radius,
  reach,
  spread,
  depth,
  tilt,
  angle,
  perspective,
  speed,
  refraction,
  edges,
  edge,
  dispersion,
  blur,
  flow,
  interactive = true,
  wheel = false,
  focus = true,
  intro = true,
  height = 520,
  className,
  style,
  ...props
}: LiquidOrbitProps) {
  const pDefaults = LIQUID_ORBIT_PRESETS[preset] ?? LIQUID_ORBIT_PRESETS.liquid;

  const cfg = React.useMemo(
    () => ({
      background: background ?? pDefaults.background ?? "#0A0A0A",
      circles: Math.max(4, Math.min(48, Math.round(circles ?? pDefaults.circles ?? 20))),
      rings: Math.max(1, Math.min(6, Math.round(rings ?? pDefaults.rings ?? 2))),
      size: size ?? pDefaults.size ?? 0.22,
      sizeVariance: sizeVariance ?? pDefaults.sizeVariance ?? 0,
      radius: radius ?? pDefaults.radius ?? 0.5,
      reach: reach ?? pDefaults.reach ?? 0.79,
      spread: spread ?? pDefaults.spread ?? 0.36,
      depth: depth ?? pDefaults.depth ?? 0,
      tilt: tilt ?? pDefaults.tilt ?? 46,
      angle: angle ?? pDefaults.angle ?? 10,
      perspective: Math.max(10, Math.min(75, perspective ?? pDefaults.perspective ?? 20)),
      speed: speed ?? pDefaults.speed ?? 7,
      refraction: refraction ?? pDefaults.refraction ?? 1.0,
      edges: edges ?? pDefaults.edges ?? "all",
      edge: edge ?? pDefaults.edge ?? 0.24,
      dispersion: dispersion ?? pDefaults.dispersion ?? 0.3,
      blur: blur ?? pDefaults.blur ?? 0.5,
      flow: flow ?? pDefaults.flow ?? 0.8,
    }),
    [
      pDefaults,
      background,
      circles,
      rings,
      size,
      sizeVariance,
      radius,
      reach,
      spread,
      depth,
      tilt,
      angle,
      perspective,
      speed,
      refraction,
      edges,
      edge,
      dispersion,
      blur,
      flow,
    ]
  );

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const cfgRef = React.useRef(cfg);
  cfgRef.current = cfg;

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(cfgRef.current.perspective, 1, 0.1, 100);

    const orbitRoot = new THREE.Group();
    scene.add(orbitRoot);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const safeImages = images.length > 0 ? images : DEFAULT_IMAGES;
    const textures = safeImages.map((src) => {
      const tex = loader.load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });

    const discGeo = new THREE.CircleGeometry(1, 48);
    const materials: THREE.MeshBasicMaterial[] = [];

    type DiscItem = {
      mesh: THREE.Mesh;
      ringIdx: number;
      baseAngle: number;
      radialNoise: number;
      sizeNoise: number;
      depthNoise: number;
      focusScale: number;
    };

    const items: DiscItem[] = [];
    for (let i = 0; i < cfg.circles; i++) {
      const ringIdx = i % cfg.rings;
      const inRingCount = Math.ceil((cfg.circles - ringIdx) / cfg.rings);
      const posInRing = Math.floor(i / cfg.rings);
      const baseAngle =
        (posInRing / Math.max(1, inRingCount)) * Math.PI * 2 + ringIdx * 0.55;

      const mat = new THREE.MeshBasicMaterial({
        map: textures[i % textures.length],
        color: 0xffffff,
        side: THREE.DoubleSide,
      });
      materials.push(mat);

      const mesh = new THREE.Mesh(discGeo, mat);
      orbitRoot.add(mesh);

      items.push({
        mesh,
        ringIdx,
        baseAngle,
        radialNoise: (hash1(i * 3.1 + 1) - 0.5) * 2,
        sizeNoise: (hash1(i * 7.3 + 2) - 0.5) * 2,
        depthNoise: (hash1(i * 11.7 + 3) - 0.5) * 2,
        focusScale: 1,
      });
    }

    // Post-processing target & fullscreen quad
    const renderTarget = new THREE.WebGLRenderTarget(512, 512, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const postMat = new THREE.ShaderMaterial({
      uniforms: {
        uScene: { value: renderTarget.texture },
        uRes: { value: new THREE.Vector2(512, 512) },
        uTime: { value: 0 },
        uRefraction: { value: cfg.refraction },
        uEdge: { value: cfg.edge },
        uEdgeMode: { value: 0 },
        uDispersion: { value: cfg.dispersion },
        uBlur: { value: cfg.blur },
        uFlow: { value: cfg.flow },
      },
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    const postQuad = new THREE.Mesh(quadGeo, postMat);
    postScene.add(postQuad);

    // Pointer & wheel interaction state
    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let wheelOffset = 0;
    let hoveredMesh: THREE.Object3D | null = null;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      if (interactive) {
        pointerX = nx;
        pointerY = ny;
      }
      if (focus) {
        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(
          items.map((it) => it.mesh),
          false
        );
        hoveredMesh = hits.length > 0 ? hits[0].object : null;
      } else {
        hoveredMesh = null;
      }
    };

    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
      hoveredMesh = null;
    };

    const onWheel = (e: WheelEvent) => {
      if (!wheel) return;
      e.preventDefault();
      wheelOffset += e.deltaY * 0.0022;
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("wheel", onWheel, { passive: false });

    let width = 512;
    let heightPx = 512;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      heightPx = Math.max(1, Math.round(rect.height));
      camera.aspect = width / heightPx;
      camera.updateProjectionMatrix();
      renderer.setSize(width, heightPx, false);
      renderTarget.setSize(Math.round(width * dpr), Math.round(heightPx * dpr));
      postMat.uniforms.uRes.value.set(width * dpr, heightPx * dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isVisible = true;
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let orbitAngle = 0;

    const edgeModeMap: Record<LiquidOrbitEdges, number> = {
      all: 0,
      horizontal: 1,
      vertical: 2,
      none: 3,
    };

    const renderFrame = (dt: number) => {
      const c = cfgRef.current;
      elapsed += dt;
      orbitAngle += THREE.MathUtils.degToRad(c.speed) * dt;

      const lerpAlpha = 1 - Math.exp(-dt * 6);
      smoothPX += (pointerX - smoothPX) * lerpAlpha;
      smoothPY += (pointerY - smoothPY) * lerpAlpha;

      // Update camera perspective & framing
      camera.fov = c.perspective;
      camera.position.set(
        smoothPX * (interactive ? 0.55 : 0),
        smoothPY * (interactive ? 0.42 : 0),
        1.75 / Math.tan(THREE.MathUtils.degToRad(c.perspective * 0.5))
      );
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      // Move, tilt & roll orbital plane smoothly with mouse
      orbitRoot.position.set(
        smoothPX * (interactive ? 0.75 : 0),
        smoothPY * (interactive ? 0.52 : 0),
        0
      );
      orbitRoot.rotation.set(
        THREE.MathUtils.degToRad(c.tilt) + smoothPY * (interactive ? 0.24 : 0),
        smoothPX * (interactive ? 0.28 : 0),
        THREE.MathUtils.degToRad(c.angle)
      );

      const introProgress =
        intro && !reducedMotion ? Math.min(1, elapsed / 1.1) : 1;
      const easedIntro = 1 - Math.pow(1 - introProgress, 3);

      for (const it of items) {
        const ringT = c.rings > 1 ? it.ringIdx / (c.rings - 1) : 0.5;
        const baseR = THREE.MathUtils.lerp(c.radius, c.reach, ringT) * 2.45;
        const r = Math.max(0.18, baseR + it.radialNoise * c.spread * 0.55);
        const dirSign = it.ringIdx % 2 === 0 ? 1 : -1;
        const theta = it.baseAngle + (orbitAngle + wheelOffset) * dirSign;

        const x = Math.cos(theta) * r * easedIntro;
        const y = Math.sin(theta) * r * easedIntro;
        const z = it.depthNoise * c.depth * 1.6;

        it.mesh.position.set(x, y, z);

        const targetFocus = focus && hoveredMesh === it.mesh ? 1.32 : 1.0;
        it.focusScale += (targetFocus - it.focusScale) * (1 - Math.exp(-dt * 10));

        const discScale =
          c.size *
          (1 + it.sizeNoise * c.sizeVariance * 0.65) *
          it.focusScale *
          easedIntro;
        const safeScale = Math.max(0.02, discScale);
        // Skewed elliptical circle shape
        it.mesh.scale.set(safeScale * 1.18, safeScale * 0.84, 1);
      }

      // Pass 1: Render 3D scene to target
      renderer.setRenderTarget(renderTarget);
      renderer.setClearColor(hexToThreeColor(c.background), 1);
      renderer.clear();
      renderer.render(scene, camera);

      // Pass 2: Liquid refraction & chromatic dispersion post pass
      renderer.setRenderTarget(null);
      postMat.uniforms.uTime.value = elapsed;
      postMat.uniforms.uRefraction.value = c.refraction;
      postMat.uniforms.uEdge.value = c.edge;
      postMat.uniforms.uEdgeMode.value = edgeModeMap[c.edges];
      postMat.uniforms.uDispersion.value = c.dispersion;
      postMat.uniforms.uBlur.value = c.blur;
      postMat.uniforms.uFlow.value = c.flow;
      renderer.render(postScene, postCam);
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !reducedMotion && !rafId) {
          last = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !reducedMotion && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (reducedMotion) {
      renderFrame(0.016);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("wheel", onWheel);
      discGeo.dispose();
      quadGeo.dispose();
      postMat.dispose();
      renderTarget.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();
    };
  }, [cfg.circles, cfg.rings, images, interactive, wheel, focus, intro]);

  const cssHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full overflow-hidden select-none", className)}
      style={{ height: cssHeight, backgroundColor: cfg.background, ...style }}
      {...props}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default LiquidOrbit;
