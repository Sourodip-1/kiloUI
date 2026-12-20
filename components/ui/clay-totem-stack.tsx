"use client";

import * as React from "react";
import * as THREE from "three";
import * as CANNON from "cannon-es";

export type ClayTotemTheme = "terracotta" | "studio-clay" | "obsidian" | "sage";

export interface ClayTotemStackProps {
  theme?: ClayTotemTheme;
  gravity?: number;
  nudgeForce?: number;
  headline?: string;
  height?: number | string;
  className?: string;
}

const TOTEM_THEMES: Record<
  ClayTotemTheme,
  {
    bgHex: number;
    bgCss: string;
    floorHex: number;
    inkClass: string;
    mutedClass: string;
    borderClass: string;
    pieces: number[];
  }
> = {
  terracotta: {
    bgHex: 0xf4efe6,
    bgCss: "#F4EFE6",
    floorHex: 0xebe4d8,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-500",
    borderClass: "border-stone-900/12",
    pieces: [0xe6ddd0, 0xd96b43, 0xf2ebe0, 0xc97b5d, 0x3b3632, 0xe8b87d],
  },
  "studio-clay": {
    bgHex: 0xe9e6df,
    bgCss: "#E9E6DF",
    floorHex: 0xdfdbd2,
    inkClass: "text-zinc-900",
    mutedClass: "text-zinc-500",
    borderClass: "border-zinc-900/12",
    pieces: [0xf7f5f0, 0xd5cfc4, 0xbdb6a9, 0x2f2e2c, 0xe5dfd5, 0xc87d55],
  },
  obsidian: {
    bgHex: 0x101013,
    bgCss: "#101013",
    floorHex: 0x16161a,
    inkClass: "text-zinc-100",
    mutedClass: "text-zinc-400",
    borderClass: "border-white/10",
    pieces: [0x26262b, 0x38bdf8, 0x1e1e24, 0xe4e4e7, 0x32323a, 0xf4f4f5],
  },
  sage: {
    bgHex: 0xeaf0eb,
    bgCss: "#EAF0EB",
    floorHex: 0xe0e8e2,
    inkClass: "text-stone-900",
    mutedClass: "text-stone-500",
    borderClass: "border-stone-900/12",
    pieces: [0xf7f9f7, 0x739072, 0xcfdad0, 0x3a4d39, 0xe6ece7, 0xd4a373],
  },
};

function createRoundedBoxGeo(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = w * 0.5 - r;
  const hh = h * 0.5 - r;
  shape.moveTo(-hw, -h * 0.5);
  shape.lineTo(hw, -h * 0.5);
  shape.quadraticCurveTo(w * 0.5, -h * 0.5, w * 0.5, -hh);
  shape.lineTo(w * 0.5, hh);
  shape.quadraticCurveTo(w * 0.5, h * 0.5, hw, h * 0.5);
  shape.lineTo(-hw, h * 0.5);
  shape.quadraticCurveTo(-w * 0.5, h * 0.5, -w * 0.5, hh);
  shape.lineTo(-w * 0.5, -hh);
  shape.quadraticCurveTo(-w * 0.5, -h * 0.5, -hw, -h * 0.5);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d - r * 2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
  });
  geo.center();
  return geo;
}

/**
 * ClayTotemStack renders a balanced 3D vertical stack of matte claymorphic
 * shapes under Cannon-es rigid-body physics. Sweep or click any piece to
 * nudge or pop it; use the minimal hairline controls to restack or drop.
 */
export function ClayTotemStack({
  theme = "terracotta",
  gravity = 14,
  nudgeForce = 12,
  headline = "Sculpted balance.",
  height = 460,
  className = "",
}: ClayTotemStackProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const actionsRef = React.useRef<{ restack: () => void; drop: () => void } | null>(null);
  const palette = TOTEM_THEMES[theme];

  const propsRef = React.useRef({ gravity, nudgeForce });
  propsRef.current = { gravity, nudgeForce };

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

    const camera = new THREE.PerspectiveCamera(34, width / heightPx, 0.1, 60);
    camera.position.set(0, 3.3, 9.2);
    camera.lookAt(0, 1.5, 0);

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

    // Studio matte lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xbdb6aa, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.45);
    keyLight.position.set(5.5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(width < 460 ? 512 : 1024, width < 460 ? 512 : 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Matte shadow-catching studio floor
    const floorGeo = new THREE.PlaneGeometry(32, 32);
    const floorMat = new THREE.MeshStandardMaterial({
      color: palette.floorHex,
      roughness: 0.94,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Cannon-es world
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -propsRef.current.gravity, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = true;

    const clayMat = new CANNON.Material("clay");
    world.defaultContactMaterial = new CANNON.ContactMaterial(clayMat, clayMat, {
      friction: 0.58,
      restitution: 0.16,
    });

    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
      material: clayMat,
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    interface TotemItem {
      mesh: THREE.Mesh;
      body: CANNON.Body;
    }
    const items: TotemItem[] = [];
    const disposables: Array<{ dispose: () => void }> = [floorGeo, floorMat];

    const makeClayMat = (hex: number) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.8,
        metalness: 0.04,
      });
      disposables.push(m);
      return m;
    };

    const spawnStack = () => {
      for (const it of items) {
        scene.remove(it.mesh);
        world.removeBody(it.body);
      }
      items.length = 0;

      const specs = [
        { type: "box", w: 2.1, h: 0.58, d: 2.1, y: 0.29 },
        { type: "cyl", r: 0.78, h: 0.64, y: 0.9 },
        { type: "box", w: 1.38, h: 0.54, d: 1.38, y: 1.49 },
        { type: "torus", r: 0.58, tube: 0.22, y: 1.98 },
        { type: "cyl", r: 0.54, h: 0.72, y: 2.56 },
        { type: "sphere", r: 0.44, y: 3.36 },
      ] as const;

      specs.forEach((s, idx) => {
        const col = palette.pieces[idx % palette.pieces.length];
        const mat = makeClayMat(col);
        let geo: THREE.BufferGeometry;
        let shape: CANNON.Shape;

        if (s.type === "box") {
          geo = createRoundedBoxGeo(s.w, s.h, s.d, 0.12);
          shape = new CANNON.Box(new CANNON.Vec3(s.w * 0.5, s.h * 0.5, s.d * 0.5));
        } else if (s.type === "cyl") {
          geo = new THREE.CylinderGeometry(s.r, s.r, s.h, 32);
          shape = new CANNON.Cylinder(s.r, s.r, s.h, 16);
        } else if (s.type === "torus") {
          geo = new THREE.TorusGeometry(s.r, s.tube, 20, 36);
          geo.rotateX(Math.PI / 2);
          shape = new CANNON.Cylinder(
            s.r + s.tube,
            s.r + s.tube,
            s.tube * 2,
            16
          );
        } else {
          geo = new THREE.SphereGeometry(s.r, 32, 24);
          shape = new CANNON.Sphere(s.r);
        }
        disposables.push(geo);

        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.set(0, s.y, 0);
        scene.add(mesh);

        const body = new CANNON.Body({
          mass: 1.4,
          shape,
          position: new CANNON.Vec3(0, s.y, 0),
          material: clayMat,
          linearDamping: 0.22,
          angularDamping: 0.28,
        });
        world.addBody(body);
        items.push({ mesh, body });
      });
    };

    const dropTopPiece = () => {
      const col = palette.pieces[items.length % palette.pieces.length];
      const mat = makeClayMat(col);
      const r = 0.42;
      const geo = new THREE.SphereGeometry(r, 28, 20);
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const startX = (Math.random() - 0.5) * 1.4;
      const startZ = (Math.random() - 0.5) * 0.8;
      mesh.position.set(startX, 5.2, startZ);
      scene.add(mesh);

      const body = new CANNON.Body({
        mass: 1.2,
        shape: new CANNON.Sphere(r),
        position: new CANNON.Vec3(startX, 5.2, startZ),
        material: clayMat,
        linearDamping: 0.2,
        angularDamping: 0.25,
      });
      world.addBody(body);
      items.push({ mesh, body });
    };

    spawnStack();
    actionsRef.current = { restack: spawnStack, drop: dropTopPiece };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const applyHit = (clientX: number, clientY: number, strength: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(items.map((i) => i.mesh));
      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        const found = items.find((i) => i.mesh === hitMesh);
        if (found) {
          found.body.wakeUp();
          const dir = raycaster.ray.direction;
          found.body.applyImpulse(
            new CANNON.Vec3(
              dir.x * strength,
              Math.max(1.5, strength * 0.35),
              dir.z * strength
            ),
            new CANNON.Vec3(0, 0, 0)
          );
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      applyHit(e.clientX, e.clientY, propsRef.current.nudgeForce);
    };

    let lastMove = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 50) return;
      lastMove = now;
      applyHit(e.clientX, e.clientY, propsRef.current.nudgeForce * 0.22);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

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

      world.gravity.set(0, -propsRef.current.gravity, 0);
      if (!reducedMotion) {
        world.step(1 / 60, dt, 3);
      }

      for (const it of items) {
        it.mesh.position.set(
          it.body.position.x,
          it.body.position.y,
          it.body.position.z
        );
        it.mesh.quaternion.set(
          it.body.quaternion.x,
          it.body.quaternion.y,
          it.body.quaternion.z,
          it.body.quaternion.w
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
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      actionsRef.current = null;
    };
  }, [theme, palette]);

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
          Click or sweep blocks
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => actionsRef.current?.drop()}
            className={`cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-opacity hover:opacity-70 ${palette.inkClass}`}
          >
            [Drop Sphere]
          </button>
          <button
            type="button"
            onClick={() => actionsRef.current?.restack()}
            className={`cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-opacity hover:opacity-70 ${palette.inkClass}`}
          >
            [Restack]
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClayTotemStack;
