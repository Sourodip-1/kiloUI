"use client";

import * as React from "react";
import * as THREE from "three";

export type ClayCradleTheme = "alabaster" | "terracotta" | "obsidian" | "cobalt";

export interface ClayNewtonCradleProps {
  theme?: ClayCradleTheme;
  ballCount?: number;
  damping?: number;
  headline?: string;
  height?: number | string;
  className?: string;
}

const CRADLE_THEMES: Record<
  ClayCradleTheme,
  {
    bgHex: number;
    bgCss: string;
    frameHex: number;
    ballHex: number;
    accentBallHex: number;
    cordHex: number;
    inkClass: string;
    mutedClass: string;
    borderClass: string;
  }
> = {
  alabaster: {
    bgHex: 0xf4f2ec,
    bgCss: "#F4F2EC",
    frameHex: 0xd9d4c9,
    ballHex: 0xfaf8f4,
    accentBallHex: 0xd94e28,
    cordHex: 0x6b675f,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-500",
    borderClass: "border-stone-900/12",
  },
  terracotta: {
    bgHex: 0xefe7dc,
    bgCss: "#EFE7DC",
    frameHex: 0x42352d,
    ballHex: 0xd96b43,
    accentBallHex: 0xf7f2ea,
    cordHex: 0x6e5b4f,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-600",
    borderClass: "border-stone-900/14",
  },
  obsidian: {
    bgHex: 0x101013,
    bgCss: "#101013",
    frameHex: 0x222228,
    ballHex: 0x2c2c34,
    accentBallHex: 0x38bdf8,
    cordHex: 0x71717a,
    inkClass: "text-zinc-100",
    mutedClass: "text-zinc-400",
    borderClass: "border-white/10",
  },
  cobalt: {
    bgHex: 0xedf2f8,
    bgCss: "#EDF2F8",
    frameHex: 0x1e293b,
    ballHex: 0xffffff,
    accentBallHex: 0x2563eb,
    cordHex: 0x64748b,
    inkClass: "text-slate-900",
    mutedClass: "text-slate-500",
    borderClass: "border-slate-900/12",
  },
};

/**
 * ClayNewtonCradle renders a minimalist 3D claymorphic Newton's cradle with
 * matte spheres suspended from an architectural arch frame. Coupled angular
 * pendulum physics transfer momentum cleanly on click or Strike.
 */
export function ClayNewtonCradle({
  theme = "alabaster",
  ballCount = 5,
  damping = 0.9985,
  headline = "Transfer of force.",
  height = 460,
  className = "",
}: ClayNewtonCradleProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const strikeRef = React.useRef<(() => void) | null>(null);
  const palette = CRADLE_THEMES[theme];
  const count = Math.max(3, Math.min(7, Math.round(ballCount)));

  const propsRef = React.useRef({ damping });
  propsRef.current = { damping };

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = host.clientWidth || 640;
    let heightPx = host.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bgHex);

    const camera = new THREE.PerspectiveCamera(34, width / heightPx, 0.1, 50);
    camera.position.set(0, 1.8, 8.6);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: width >= 460,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(
      width < 460 ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, heightPx, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    // Matte studio lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b2a6, 1.2));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.35);
    keyLight.position.set(4.5, 8, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(width < 460 ? 512 : 1024, width < 460 ? 512 : 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const disposables: Array<{ dispose: () => void }> = [];

    const frameMat = new THREE.MeshStandardMaterial({
      color: palette.frameHex,
      roughness: 0.82,
      metalness: 0.05,
    });
    const ballMat = new THREE.MeshStandardMaterial({
      color: palette.ballHex,
      roughness: 0.72,
      metalness: 0.04,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.accentBallHex,
      roughness: 0.72,
      metalness: 0.04,
    });
    const cordMat = new THREE.LineBasicMaterial({ color: palette.cordHex });
    disposables.push(frameMat, ballMat, accentMat, cordMat);

    const r = 0.42;
    const spacing = r * 2.02;
    const armLen = 2.65;
    const topY = 2.2;
    const span = (count - 1) * spacing + 2.2;

    // Architectural plinth + frame posts
    const plinthGeo = new THREE.BoxGeometry(span + 1.0, 0.24, 2.4);
    const plinth = new THREE.Mesh(plinthGeo, frameMat);
    plinth.position.set(0, -1.1, 0);
    plinth.receiveShadow = true;
    scene.add(plinth);
    disposables.push(plinthGeo);

    const barGeo = new THREE.CylinderGeometry(0.055, 0.055, span, 16);
    barGeo.rotateZ(Math.PI / 2);
    const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 3.3, 16);
    disposables.push(barGeo, postGeo);

    for (const zSign of [-0.65, 0.65]) {
      const topBar = new THREE.Mesh(barGeo, frameMat);
      topBar.position.set(0, topY, zSign);
      topBar.castShadow = true;
      scene.add(topBar);

      for (const xSign of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(xSign * (span * 0.5 - 0.15), 0.55, zSign);
        post.castShadow = true;
        scene.add(post);
      }
    }

    const sphereGeo = new THREE.SphereGeometry(r, 32, 24);
    disposables.push(sphereGeo);

    const angles = new Float32Array(count);
    const omegas = new Float32Array(count);
    const anchorXs: number[] = [];
    const meshes: THREE.Mesh[] = [];
    const cords: THREE.Line[] = [];

    // Start with left ball raised for an immediate, graceful first swing
    if (!reducedMotion) {
      angles[0] = -0.78;
    }

    for (let i = 0; i < count; i++) {
      const ax = (i - (count - 1) * 0.5) * spacing;
      anchorXs.push(ax);

      const isEnd = i === 0 || i === count - 1;
      const mesh = new THREE.Mesh(sphereGeo, isEnd ? accentMat : ballMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      meshes.push(mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(ax, topY, -0.65),
        new THREE.Vector3(ax, topY - armLen, 0),
        new THREE.Vector3(ax, topY, 0.65),
      ]);
      disposables.push(lineGeo);
      const line = new THREE.Line(lineGeo, cordMat);
      scene.add(line);
      cords.push(line);
    }

    const syncMeshes = () => {
      for (let i = 0; i < count; i++) {
        const a = angles[i];
        const bx = anchorXs[i] + Math.sin(a) * armLen;
        const by = topY - Math.cos(a) * armLen;
        meshes[i].position.set(bx, by, 0);

        const posAttr = cords[i].geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        posAttr.setXYZ(1, bx, by, 0);
        posAttr.needsUpdate = true;
      }
    };

    strikeRef.current = () => {
      angles[0] = -0.88;
      omegas[0] = 0;
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes);
      if (hits.length > 0) {
        const idx = meshes.indexOf(hits[0].object as THREE.Mesh);
        if (idx >= 0) {
          const dir = idx < count * 0.5 ? -1 : 1;
          omegas[idx] += dir * 2.4;
        }
      } else {
        strikeRef.current?.();
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const ro = new ResizeObserver(() => {
      width = Math.max(200, Math.round(host.clientWidth || 640));
      heightPx = Math.max(200, Math.round(host.clientHeight || 460));
      camera.aspect = width / heightPx;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        width < 460 ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(width, heightPx, false);
    });
    ro.observe(host);

    let rafId = 0;
    let isVisible = true;
    let isTabActive = typeof document === "undefined" ? true : !document.hidden;
    let lastTime = performance.now();

    const stepPhysics = (dt: number) => {
      const subSteps = 6;
      const h = dt / subSteps;
      const gOverL = 9.81 / armLen;
      const damp = Math.pow(propsRef.current.damping, h * 60);

      for (let s = 0; s < subSteps; s++) {
        for (let i = 0; i < count; i++) {
          const alpha = -gOverL * Math.sin(angles[i]);
          omegas[i] = (omegas[i] + alpha * h) * damp;
          angles[i] += omegas[i] * h;
        }

        // Elastic pairwise collision resolution between adjacent spheres
        for (let i = 0; i < count - 1; i++) {
          const x1 = anchorXs[i] + Math.sin(angles[i]) * armLen;
          const x2 = anchorXs[i + 1] + Math.sin(angles[i + 1]) * armLen;
          const overlap = x1 + r - (x2 - r);
          if (overlap > 0 && omegas[i] > omegas[i + 1]) {
            const v1 = omegas[i];
            const v2 = omegas[i + 1];
            omegas[i] = v2;
            omegas[i + 1] = v1;
            angles[i] -= overlap * 0.25;
            angles[i + 1] += overlap * 0.25;
          }
        }
      }
    };

    const animate = (now: number) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!reducedMotion) {
        stepPhysics(dt);
      }
      syncMeshes();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabActive) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const onVis = () => {
      isTabActive = !document.hidden;
      if (isTabActive) startLoop();
      else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", onVis);

    syncMeshes();
    renderer.render(scene, camera);
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      strikeRef.current = null;
    };
  }, [theme, count, palette]);

  return (
    <div
      style={{
        height: typeof height === "number" ? `${height}px` : height,
        backgroundColor: palette.bgCss,
      }}
      className={`relative w-full overflow-hidden rounded-2xl border select-none ${palette.borderClass} ${className}`}
    >
      <div ref={hostRef} className="h-full w-full cursor-pointer" />

      <div className="pointer-events-none absolute top-5 left-6">
        <h3 className={`text-xl font-medium tracking-tight ${palette.inkClass}`}>
          {headline}
        </h3>
      </div>

      <div
        className={`absolute inset-x-0 bottom-0 flex items-center justify-between border-t px-6 py-3 ${palette.borderClass}`}
      >
        <span
          className={`font-mono text-[10px] tracking-[0.14em] uppercase ${palette.mutedClass}`}
        >
          Click any sphere to impulse
        </span>
        <button
          type="button"
          onClick={() => strikeRef.current?.()}
          className={`cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-opacity hover:opacity-70 ${palette.inkClass}`}
        >
          [Strike]
        </button>
      </div>
    </div>
  );
}

export default ClayNewtonCradle;
