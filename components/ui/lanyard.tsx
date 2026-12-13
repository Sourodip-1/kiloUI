"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export type LanyardTheme = "obsidian" | "frosted" | "emerald";

export interface LanyardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card holder display name. */
  name?: string;
  /** Role or title printed on the badge. */
  role?: string;
  /** Handle printed on the badge footer. */
  handle?: string;
  /** Access pass identifier. */
  badgeId?: string;
  /** Portrait photo URL displayed on the front of the badge. */
  avatarUrl?: string;
  /** Card material theme. */
  theme?: LanyardTheme;
  /** Woven strap base color. */
  strapColor?: string;
  /** Accent color for the KiloUI slash and badge highlights. */
  accentColor?: string;
  /** Gravity acceleration driving the pendulum swing. */
  gravity?: number;
  /** Enable pointer drag, swing, and click-to-flip. */
  interactive?: boolean;
  /** Explicit container height (px or CSS length). */
  height?: number | string;
}

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85";

const KILO_K_PATH =
  "m144.4 264.7l-5.6 12.1v106.2h-79.6v-251.1h79.6v110.6l56.8-110.6h92.9l-72 120.4 72 130.7h-92.9z";
const KILO_SLASH_PATH = "m385.2 127.1h85.2l-73.8 261.1h-79.6z";

function drawKiloLogo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  kFill: string,
  slashFill: string
) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 512;
  ctx.scale(scale, scale);

  const kPath = new Path2D(KILO_K_PATH);
  ctx.fillStyle = kFill;
  ctx.fill(kPath);

  const slashPath = new Path2D(KILO_SLASH_PATH);
  ctx.fillStyle = slashFill;
  ctx.fill(slashPath);
  ctx.restore();
}

function createStrapTexture(strapColor: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = strapColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle woven twill diagonal texture
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 2;
  for (let y = -512; y < 1536; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 180);
    ctx.stroke();
  }

  // Edge stitching lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(24, 1024);
  ctx.moveTo(488, 0);
  ctx.lineTo(488, 1024);
  ctx.stroke();
  ctx.setLineDash([]);

  // Large, bold repeating KiloUI logo + wordmark along the woven strap
  const slots = [256, 768];
  for (const cy of slots) {
    ctx.save();
    ctx.translate(256, cy);
    ctx.rotate(-Math.PI / 2);

    drawKiloLogo(ctx, -205, -74, 148, "#ffffff", accentColor);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px 'Inter', system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("KILO", -36, 4);

    ctx.fillStyle = accentColor;
    ctx.fillText("/", 128, 4);

    ctx.fillStyle = "#d4d4d8";
    ctx.fillText("UI", 156, 4);

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1.35);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawCardFront(
  canvas: HTMLCanvasElement,
  name: string,
  role: string,
  handle: string,
  badgeId: string,
  theme: LanyardTheme,
  accentColor: string,
  img?: HTMLImageElement
) {
  const ctx = canvas.getContext("2d")!;
  const isLight = theme === "frosted";
  const bg =
    theme === "frosted" ? "#f4f4f6" : theme === "emerald" ? "#07140e" : "#0d0e11";
  const fg = isLight ? "#09090b" : "#f4f4f5";
  const muted = isLight ? "#52525b" : "#a1a1aa";
  const borderCol = isLight ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.1)";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 1024);

  // Subtle ambient radial accent glow
  const grad = ctx.createRadialGradient(580, 180, 20, 580, 180, 540);
  grad.addColorStop(0, `${accentColor}28`);
  grad.addColorStop(1, "transparent");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1024);

  // Technical micro-grid
  ctx.strokeStyle = isLight ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.03)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 720; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  for (let y = 0; y <= 1024; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(720, y);
    ctx.stroke();
  }

  // Top punch slot
  ctx.fillStyle = isLight ? "#d4d4d8" : "#050507";
  ctx.beginPath();
  ctx.roundRect(280, 42, 160, 26, 13);
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header brand
  drawKiloLogo(ctx, 56, 110, 92, fg, accentColor);
  ctx.fillStyle = muted;
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText(badgeId, 664, 164);

  // Holographic accent stripe
  const stripe = ctx.createLinearGradient(56, 0, 664, 0);
  stripe.addColorStop(0, accentColor);
  stripe.addColorStop(0.5, isLight ? "#18181b" : "#ffffff");
  stripe.addColorStop(1, accentColor);
  ctx.fillStyle = stripe;
  ctx.fillRect(56, 240, 608, 3);

  // Portrait Photo Frame (240x240 rounded-2xl)
  const px = 56;
  const py = 286;
  const ps = 240;
  const pr = 28;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, ps, ps, pr);
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const scale = Math.max(ps / img.naturalWidth, ps / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, px + (ps - dw) / 2, py + (ps - dh) / 2, dw, dh);
  } else {
    // Minimal silhouette fallback while image loads
    ctx.fillStyle = isLight ? "#e4e4e7" : "#18181b";
    ctx.fillRect(px, py, ps, ps);
    ctx.fillStyle = isLight ? "#a1a1aa" : "#3f3f46";
    ctx.beginPath();
    ctx.arc(px + ps / 2, py + 95, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + ps / 2, py + 230, 82, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();

  // Portrait frame border
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, ps, ps, pr);
  ctx.stroke();

  // Verified active indicator dot at corner of portrait
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(px + ps - 18, py + ps - 18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = bg;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Access tag
  ctx.fillStyle = accentColor;
  ctx.font = "600 20px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("ALL ACCESS // CREATOR PASS", 56, 590);

  // Holder Name
  ctx.fillStyle = fg;
  ctx.font = "700 66px 'Inter', system-ui, sans-serif";
  ctx.fillText(name, 56, 672, 608);

  // Role
  ctx.fillStyle = muted;
  ctx.font = "500 32px 'Inter', system-ui, sans-serif";
  ctx.fillText(role, 56, 728, 608);

  // Footer divider
  ctx.fillStyle = borderCol;
  ctx.fillRect(56, 860, 608, 2);

  ctx.fillStyle = fg;
  ctx.font = "600 26px 'JetBrains Mono', monospace";
  ctx.fillText(handle, 56, 932);

  ctx.fillStyle = muted;
  ctx.font = "500 22px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText("KILO/UI · 2026", 664, 932);
}

function createCardBackTexture(
  badgeId: string,
  theme: LanyardTheme,
  accentColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const isLight = theme === "frosted";
  const bg =
    theme === "frosted" ? "#ececef" : theme === "emerald" ? "#05100b" : "#0a0b0d";
  const fg = isLight ? "#09090b" : "#f4f4f5";
  const muted = isLight ? "#52525b" : "#71717a";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 1024);

  // Top punch slot
  ctx.fillStyle = isLight ? "#d4d4d8" : "#050507";
  ctx.beginPath();
  ctx.roundRect(280, 42, 160, 26, 13);
  ctx.fill();

  // Centered KiloUI Logo
  drawKiloLogo(ctx, 260, 260, 200, fg, accentColor);

  ctx.fillStyle = muted;
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("KILO/UI · VERIFIED PASS", 360, 515);

  // Deterministic QR-style dot matrix
  const qrSize = 11;
  const cell = 16;
  const startX = 360 - (qrSize * cell) / 2;
  const startY = 600;
  for (let r = 0; r < qrSize; r++) {
    for (let c = 0; c < qrSize; c++) {
      const corner =
        (r < 3 && c < 3) ||
        (r < 3 && c >= qrSize - 3) ||
        (r >= qrSize - 3 && c < 3);
      const hash = Math.sin((r + 1) * 19.3 + (c + 1) * 47.7 + badgeId.length) * 43758.54;
      const on = corner || hash - Math.floor(hash) > 0.45;
      if (on) {
        ctx.fillStyle = corner ? accentColor : fg;
        ctx.fillRect(startX + c * cell + 2, startY + r * cell + 2, cell - 4, cell - 4);
      }
    }
  }

  ctx.fillStyle = muted;
  ctx.font = "500 20px 'JetBrains Mono', monospace";
  ctx.fillText(badgeId, 360, 845);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedCardShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export function Lanyard({
  name = "Sourodip",
  role = "Design Engineer",
  handle = "@kiloui",
  badgeId = "KLO-042",
  avatarUrl = DEFAULT_AVATAR_URL,
  theme = "obsidian",
  strapColor = "#111214",
  accentColor = "#22c55e",
  gravity = 28,
  interactive = true,
  height = 520,
  className,
  style,
  ...props
}: LanyardProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = React.useState(false);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.0, 9.0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3.5, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(accentColor, 0.75);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // Textures
    const strapTex = createStrapTexture(strapColor, accentColor);

    const frontCanvas = document.createElement("canvas");
    frontCanvas.width = 720;
    frontCanvas.height = 1024;
    drawCardFront(frontCanvas, name, role, handle, badgeId, theme, accentColor);
    const frontTex = new THREE.CanvasTexture(frontCanvas);
    frontTex.anisotropy = 8;
    frontTex.colorSpace = THREE.SRGBColorSpace;

    const backTex = createCardBackTexture(badgeId, theme, accentColor);

    // Load portrait image asynchronously onto card front
    let disposed = false;
    if (avatarUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        drawCardFront(frontCanvas, name, role, handle, badgeId, theme, accentColor, img);
        frontTex.needsUpdate = true;
        if (reducedMotion) renderer.render(scene, camera);
      };
      img.src = avatarUrl;
    }

    // Card Group — local origin (0, 0, 0) sits right at the metal ring center!
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const cardW = 1.95;
    const cardH = 2.78;
    const cardDepth = 0.045;
    const cardOffsetY = -(cardH / 2 + 0.24);

    const cardShape = createRoundedCardShape(cardW, cardH, 0.12);
    const cardGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: cardDepth,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    cardGeo.translate(0, 0, -cardDepth / 2);

    const edgeColor =
      theme === "frosted" ? 0xd4d4d8 : theme === "emerald" ? 0x0f291e : 0x1c1d22;
    const cardEdgeMat = new THREE.MeshPhysicalMaterial({
      color: edgeColor,
      metalness: 0.25,
      roughness: 0.35,
      clearcoat: 0.6,
    });
    const cardBody = new THREE.Mesh(cardGeo, cardEdgeMat);
    cardBody.position.set(0, cardOffsetY, 0);
    cardGroup.add(cardBody);

    const faceGeo = new THREE.PlaneGeometry(cardW - 0.02, cardH - 0.02);
    const frontMat = new THREE.MeshPhysicalMaterial({
      map: frontTex,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });
    const frontFace = new THREE.Mesh(faceGeo, frontMat);
    frontFace.position.set(0, cardOffsetY, cardDepth / 2 + 0.016);
    cardGroup.add(frontFace);

    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      roughness: 0.32,
      metalness: 0.05,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
    });
    const backFace = new THREE.Mesh(faceGeo, backMat);
    backFace.rotation.y = Math.PI;
    backFace.position.set(0, cardOffsetY, -(cardDepth / 2 + 0.016));
    cardGroup.add(backFace);

    // Metallic clasp & ring centered around cardGroup origin (0, 0, 0)
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.85,
      roughness: 0.22,
    });
    const claspGeo = new THREE.BoxGeometry(0.38, 0.22, 0.11);
    const claspMesh = new THREE.Mesh(claspGeo, metalMat);
    claspMesh.position.set(0, -0.15, 0);
    cardGroup.add(claspMesh);

    const ringGeo = new THREE.TorusGeometry(0.11, 0.024, 12, 24);
    const ringMesh = new THREE.Mesh(ringGeo, metalMat);
    ringMesh.position.set(0, 0, 0);
    cardGroup.add(ringMesh);

    // Dynamic Ribbon Strap Geometry
    const STRAP_SEGMENTS = 28;
    const strapHalfW = 0.27;
    const strapPositions = new Float32Array((STRAP_SEGMENTS + 1) * 2 * 3);
    const strapUvs = new Float32Array((STRAP_SEGMENTS + 1) * 2 * 2);
    const strapIndices: number[] = [];

    for (let i = 0; i <= STRAP_SEGMENTS; i++) {
      const v = i / STRAP_SEGMENTS;
      strapUvs[i * 4] = 0;
      strapUvs[i * 4 + 1] = v;
      strapUvs[i * 4 + 2] = 1;
      strapUvs[i * 4 + 3] = v;
      if (i < STRAP_SEGMENTS) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        strapIndices.push(a, b, c, b, d, c);
      }
    }

    const strapGeo = new THREE.BufferGeometry();
    strapGeo.setAttribute("position", new THREE.BufferAttribute(strapPositions, 3));
    strapGeo.setAttribute("uv", new THREE.BufferAttribute(strapUvs, 2));
    strapGeo.setIndex(strapIndices);

    const strapMat = new THREE.MeshStandardMaterial({
      map: strapTex,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.05,
    });
    const strapMesh = new THREE.Mesh(strapGeo, strapMat);
    scene.add(strapMesh);

    // Verlet Rope Simulation (7 nodes from top anchor down to ring center)
    const NODE_COUNT = 7;
    const ANCHOR = new THREE.Vector3(0, 4.5, 0);
    const REST_LEN = 0.56;
    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      pos: new THREE.Vector3(0, ANCHOR.y - i * REST_LEN, 0),
      prev: new THREE.Vector3(i === NODE_COUNT - 1 ? 0.14 : 0, ANCHOR.y - i * REST_LEN, 0),
    }));

    let rotY = 0;
    let rotYVel = 0;
    let cardRotZ = 0;
    let cardRotZVel = 0;
    let cardRotX = 0;
    let cardRotXVel = 0;
    let isFlipped = false;
    let hoverX = 0;
    let hoverY = 0;
    let pointerHeld = false;
    const dragTarget = new THREE.Vector3();
    const downPos = { x: 0, y: 0 };
    let movedDist = 0;

    const rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();

    const updateDragTarget = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      raycaster.ray.intersectPlane(rayPlane, hitPoint);
      dragTarget.copy(hitPoint);
      dragTarget.y += cardH * 0.45;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || e.button > 0) return;
      e.preventDefault();
      downPos.x = e.clientX;
      downPos.y = e.clientY;
      movedDist = 0;
      pointerHeld = true;
      setDragging(true);
      updateDragTarget(e.clientX, e.clientY);
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      if (pointerHeld) {
        movedDist = Math.max(
          movedDist,
          Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y)
        );
        updateDragTarget(e.clientX, e.clientY);
      } else {
        const rect = container.getBoundingClientRect();
        hoverX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        hoverY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      }
    };

    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerHeld) return;
      pointerHeld = false;
      setDragging(false);
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
      if (movedDist < 6) {
        isFlipped = !isFlipped;
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isVisible = true;
    let rafId = 0;
    let last = performance.now();
    const sideVec = new THREE.Vector3();

    const stepPhysicsAndRender = (dt: number) => {
      const SUBSTEPS = 4;
      const subDt = dt / SUBSTEPS;
      const damping = 0.994;

      for (let s = 0; s < SUBSTEPS; s++) {
        // Verlet integrate
        for (let i = 1; i < NODE_COUNT; i++) {
          const n = nodes[i];
          const vx = (n.pos.x - n.prev.x) * damping;
          const vy = (n.pos.y - n.prev.y) * damping;
          const vz = (n.pos.z - n.prev.z) * damping;
          n.prev.copy(n.pos);
          n.pos.x += vx;
          n.pos.y += vy - gravity * subDt * subDt;
          n.pos.z += vz;
        }

        if (pointerHeld) {
          const tip = nodes[NODE_COUNT - 1];
          const blend = 1 - Math.exp(-subDt * 24);
          tip.pos.lerp(dragTarget, blend);
          // Cap throw velocity so release feels weighty and smooth
          const maxStep = 0.22;
          const dx = tip.pos.x - tip.prev.x;
          const dy = tip.pos.y - tip.prev.y;
          const dz = tip.pos.z - tip.prev.z;
          const len = Math.hypot(dx, dy, dz);
          if (len > maxStep) {
            const scale = maxStep / len;
            tip.prev.set(tip.pos.x - dx * scale, tip.pos.y - dy * scale, tip.pos.z - dz * scale);
          }
        }

        // Distance constraints
        for (let iter = 0; iter < 12; iter++) {
          nodes[0].pos.copy(ANCHOR);
          for (let i = 0; i < NODE_COUNT - 1; i++) {
            const a = nodes[i].pos;
            const b = nodes[i + 1].pos;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dz = b.z - a.z;
            const dist = Math.hypot(dx, dy, dz) || 1e-5;
            const diff = (dist - REST_LEN) / dist;
            if (i === 0) {
              b.x -= dx * diff;
              b.y -= dy * diff;
              b.z -= dz * diff;
            } else {
              a.x += dx * diff * 0.5;
              a.y += dy * diff * 0.5;
              a.z += dz * diff * 0.5;
              b.x -= dx * diff * 0.5;
              b.y -= dy * diff * 0.5;
              b.z -= dz * diff * 0.5;
            }
          }
        }
      }

      // Pivot cardGroup directly at the ring center (tip) with damped secondary springs
      const tip = nodes[NODE_COUNT - 1];
      const prevNode = nodes[NODE_COUNT - 2].pos;
      const ropeAngleZ = Math.atan2(tip.pos.x - prevNode.x, prevNode.y - tip.pos.y);
      const lateralVelX = (tip.pos.x - tip.prev.x) / Math.max(subDt, 1e-4);

      const targetRotY = (isFlipped ? Math.PI : 0) + (pointerHeld ? 0 : hoverX * 0.34);
      const springY = (targetRotY - rotY) * 28 - rotYVel * 7.2;
      rotYVel += springY * dt;
      rotY += rotYVel * dt;

      const targetRotZ = Math.max(-0.55, Math.min(0.55, ropeAngleZ * 0.92 - lateralVelX * 0.025));
      const springZ = (targetRotZ - cardRotZ) * 36 - cardRotZVel * 8.0;
      cardRotZVel += springZ * dt;
      cardRotZ += cardRotZVel * dt;

      const targetRotX = pointerHeld ? 0 : -hoverY * 0.14;
      const springX = (targetRotX - cardRotX) * 24 - cardRotXVel * 7.0;
      cardRotXVel += springX * dt;
      cardRotX += cardRotXVel * dt;

      cardGroup.position.copy(tip.pos);
      cardGroup.rotation.set(cardRotX, rotY, cardRotZ);

      // Build smooth strap ribbon terminating flush at the ring center with bounded twist
      const curvePts = nodes.map((n) => n.pos.clone());
      const curve = new THREE.CatmullRomCurve3(curvePts);

      const posAttr = strapGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i <= STRAP_SEGMENTS; i++) {
        const t = i / STRAP_SEGMENTS;
        const pt = curve.getPoint(t);
        const tangent = curve.getTangent(t).normalize();
        sideVec.set(-tangent.y, tangent.x, 0);
        if (sideVec.lengthSq() < 1e-5) sideVec.set(1, 0, 0);
        else sideVec.normalize();

        // Metal swivel ring isolates the strap from multi-turn twists
        const strapTwist = Math.sin(rotY) * 0.35 * t;
        sideVec.applyAxisAngle(tangent, strapTwist).multiplyScalar(strapHalfW);

        posAttr.setXYZ(i * 2, pt.x - sideVec.x, pt.y - sideVec.y, pt.z - sideVec.z);
        posAttr.setXYZ(i * 2 + 1, pt.x + sideVec.x, pt.y + sideVec.y, pt.z + sideVec.z);
      }
      posAttr.needsUpdate = true;
      strapGeo.computeVertexNormals();

      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      stepPhysicsAndRender(dt);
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
      stepPhysicsAndRender(0.016);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      strapTex.dispose();
      frontTex.dispose();
      backTex.dispose();
      cardGeo.dispose();
      faceGeo.dispose();
      claspGeo.dispose();
      ringGeo.dispose();
      strapGeo.dispose();
      cardEdgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      metalMat.dispose();
      strapMat.dispose();
      renderer.dispose();
    };
  }, [
    name,
    role,
    handle,
    badgeId,
    avatarUrl,
    theme,
    strapColor,
    accentColor,
    gravity,
    interactive,
  ]);

  const cssHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden select-none",
        interactive ? (dragging ? "cursor-grabbing" : "cursor-grab") : "",
        className
      )}
      style={{
        height: cssHeight,
        touchAction: interactive ? "none" : undefined,
        ...style,
      }}
      {...props}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {interactive && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/[0.08] bg-black/55 px-3 py-1 font-mono text-[10.5px] tracking-wider text-neutral-400 backdrop-blur-md">
          DRAG TO SWING · CLICK TO FLIP
        </div>
      )}
    </div>
  );
}

export default Lanyard;
