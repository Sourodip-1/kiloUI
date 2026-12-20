"use client";

import * as React from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";

export type ClayTrayTheme = "ceramic" | "terracotta" | "obsidian" | "matcha";

export interface ClayTumbleTrayProps {
  theme?: ClayTrayTheme;
  pieceCount?: number;
  tiltStrength?: number;
  headline?: string;
  height?: number | string;
  className?: string;
}

const TRAY_THEMES: Record<
  ClayTrayTheme,
  {
    bgHex: number;
    bgCss: string;
    trayHex: number;
    wallHex: number;
    inkClass: string;
    mutedClass: string;
    borderClass: string;
    pieces: number[];
  }
> = {
  ceramic: {
    bgHex: 0xf4f2ec,
    bgCss: "#F4F2EC",
    trayHex: 0xe8e4da,
    wallHex: 0xded9cd,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-500",
    borderClass: "border-stone-900/12",
    pieces: [0xffffff, 0xd94e28, 0x2f2e2c, 0xd6cfc2, 0xe8b87d],
  },
  terracotta: {
    bgHex: 0xeee5d9,
    bgCss: "#EEE5D9",
    trayHex: 0xe2d5c4,
    wallHex: 0xd5c4ae,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-600",
    borderClass: "border-stone-900/14",
    pieces: [0xfaf6f0, 0xd96b43, 0x42352d, 0xe8b87d, 0xc97b5d],
  },
  obsidian: {
    bgHex: 0x0e0e11,
    bgCss: "#0E0E11",
    trayHex: 0x17171c,
    wallHex: 0x222229,
    inkClass: "text-zinc-100",
    mutedClass: "text-zinc-400",
    borderClass: "border-white/10",
    pieces: [0x2b2b33, 0x38bdf8, 0xe4e4e7, 0x52525b, 0xf4f4f5],
  },
  matcha: {
    bgHex: 0xeaf0eb,
    bgCss: "#EAF0EB",
    trayHex: 0xdce5dd,
    wallHex: 0xcdd9cf,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-500",
    borderClass: "border-stone-900/12",
    pieces: [0xf8faf8, 0x739072, 0x3a4d39, 0xd4a373, 0xcfdad0],
  },
};

/**
 * ClayTumbleTray renders a recessed 3D matte clay desk tray filled with
 * tactile geometric pieces under Cannon-es rigid-body physics. Moving the
 * pointer tilts gravity smoothly; clicking pops pieces; Shake tosses them.
 */
export function ClayTumbleTray({
  theme = "ceramic",
  pieceCount = 14,
  tiltStrength = 1,
  headline = "Tactile objects.",
  height = 460,
  className = "",
}: ClayTumbleTrayProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const shakeRef = React.useRef<(() => void) | null>(null);
  const palette = TRAY_THEMES[theme];
  const count = Math.max(8, Math.min(22, Math.round(pieceCount)));

  const propsRef = React.useRef({ tiltStrength });
  propsRef.current = { tiltStrength };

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

    const camera = new THREE.PerspectiveCamera(36, width / heightPx, 0.1, 50);
    camera.position.set(0, 7.6, 5.2);
    camera.lookAt(0, 0, 0.2);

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

    scene.add(new THREE.HemisphereLight(0xffffff, 0xbab4a8, 1.2));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.35);
    keyLight.position.set(4, 10, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(width < 460 ? 512 : 1024, width < 460 ? 512 : 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const disposables: Array<{ dispose: () => void }> = [];

    const trayW = 5.4;
    const trayD = 3.6;
    const wallH = 0.75;
    const wallT = 0.28;

    const trayMat = new THREE.MeshStandardMaterial({
      color: palette.trayHex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      color: palette.wallHex,
      roughness: 0.84,
      metalness: 0.03,
    });
    disposables.push(trayMat, wallMat);

    // Tray floor & walls
    const baseGeo = new THREE.BoxGeometry(trayW + wallT * 2, 0.24, trayD + wallT * 2);
    const baseMesh = new THREE.Mesh(baseGeo, trayMat);
    baseMesh.position.y = -0.12;
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);
    disposables.push(baseGeo);

    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -16, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);

    const clayMat = new CANNON.Material("clay");
    world.defaultContactMaterial = new CANNON.ContactMaterial(clayMat, clayMat, {
      friction: 0.42,
      restitution: 0.24,
    });

    const addWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, wallMat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      const body = new CANNON.Body({
        type: CANNON.Body.STATIC,
        shape: new CANNON.Box(new CANNON.Vec3(w * 0.5, h * 0.5, d * 0.5)),
        position: new CANNON.Vec3(x, y, z),
        material: clayMat,
      });
      world.addBody(body);
    };

    // Floor collider
    const floorBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
      material: clayMat,
    });
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(floorBody);

    // 4 tray walls
    addWall(trayW + wallT * 2, wallH, wallT, 0, wallH * 0.5, -(trayD * 0.5 + wallT * 0.5));
    addWall(trayW + wallT * 2, wallH, wallT, 0, wallH * 0.5, trayD * 0.5 + wallT * 0.5);
    addWall(wallT, wallH, trayD, -(trayW * 0.5 + wallT * 0.5), wallH * 0.5, 0);
    addWall(wallT, wallH, trayD, trayW * 0.5 + wallT * 0.5, wallH * 0.5, 0);

    const pieces: Array<{ mesh: THREE.Mesh; body: CANNON.Body }> = [];

    for (let i = 0; i < count; i++) {
      const col = palette.pieces[i % palette.pieces.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.78,
        metalness: 0.04,
      });
      disposables.push(mat);

      const kind = i % 3;
      let geo: THREE.BufferGeometry;
      let shape: CANNON.Shape;

      if (kind === 0) {
        const r = 0.28 + (i % 2) * 0.05;
        geo = new THREE.SphereGeometry(r, 24, 18);
        shape = new CANNON.Sphere(r);
      } else if (kind === 1) {
        const s = 0.44;
        geo = new THREE.BoxGeometry(s, s, s);
        shape = new CANNON.Box(new CANNON.Vec3(s * 0.5, s * 0.5, s * 0.5));
      } else {
        const r = 0.26;
        const h = 0.36;
        geo = new THREE.CylinderGeometry(r, r, h, 20);
        shape = new CANNON.Cylinder(r, r, h, 12);
      }
      disposables.push(geo);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const x = ((i % 5) - 2) * 0.85;
      const z = (Math.floor(i / 5) - 1) * 0.75;
      const y = 0.6 + (i % 3) * 0.4;
      mesh.position.set(x, y, z);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass: 1.0,
        shape,
        position: new CANNON.Vec3(x, y, z),
        material: clayMat,
        linearDamping: 0.18,
        angularDamping: 0.24,
      });
      world.addBody(body);
      pieces.push({ mesh, body });
    }

    shakeRef.current = () => {
      for (const p of pieces) {
        p.body.wakeUp();
        p.body.applyImpulse(
          new CANNON.Vec3(
            (Math.random() - 0.5) * 6,
            4.5 + Math.random() * 3,
            (Math.random() - 0.5) * 6
          ),
          new CANNON.Vec3(0, 0, 0)
        );
      }
    };

    const tilt = { gx: 0, gz: 0 };

    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      tilt.gx = nx * 8 * propsRef.current.tiltStrength;
      tilt.gz = ny * 8 * propsRef.current.tiltStrength;
    };
    const onLeave = () => {
      tilt.gx = 0;
      tilt.gz = 0;
    };
    const onDown = () => {
      shakeRef.current?.();
    };

    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("pointerdown", onDown);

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

    const animate = (now: number) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      world.gravity.set(tilt.gx, -16, tilt.gz);
      if (!reducedMotion) {
        world.step(1 / 60, dt, 3);
      }

      for (const p of pieces) {
        p.mesh.position.set(p.body.position.x, p.body.position.y, p.body.position.z);
        p.mesh.quaternion.set(
          p.body.quaternion.x,
          p.body.quaternion.y,
          p.body.quaternion.z,
          p.body.quaternion.w
        );
      }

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

    renderer.render(scene, camera);
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      shakeRef.current = null;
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
          Move pointer to tilt tray
        </span>
        <button
          type="button"
          onClick={() => shakeRef.current?.()}
          className={`cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-opacity hover:opacity-70 ${palette.inkClass}`}
        >
          [Shake]
        </button>
      </div>
    </div>
  );
}

export default ClayTumbleTray;
