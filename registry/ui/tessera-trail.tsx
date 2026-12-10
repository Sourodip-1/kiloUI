"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type TesseraPreset = "Candy" | "Sunset" | "Cyber" | "Mono" | "Emerald";

export const TESSERA_PRESETS: Record<
  TesseraPreset,
  { colorA: string; colorB: string; letterColor: string }
> = {
  Candy: { colorA: "#5227FF", colorB: "#FF9FFC", letterColor: "#FFFFFF" },
  Sunset: { colorA: "#FF4D4D", colorB: "#F9CB28", letterColor: "#FFFFFF" },
  Cyber: { colorA: "#00D2FF", colorB: "#3A7BD5", letterColor: "#FFFFFF" },
  Mono: { colorA: "#27272A", colorB: "#71717A", letterColor: "#FAFAFA" },
  Emerald: { colorA: "#059669", colorB: "#34D399", letterColor: "#FFFFFF" },
};

export interface TesseraTrailProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Color preset */
  preset?: TesseraPreset;
  /** Characters cycled across spawned tiles */
  text?: string;
  /** Primary gradient start color */
  colorA?: string;
  /** Secondary gradient end color */
  colorB?: string;
  /** Letter text color */
  letterColor?: string;
  /** Grid cell size in px (20 to 80, default: 40) */
  cellSize?: number;
  /** Gap between grid cells in px (0 to 16, default: 4.0) */
  gap?: number;
  /** Tile corner radius in px (0 to 24, default: 9) */
  radius?: number;
  /** Tile lifetime in seconds (0.3 to 3.0, default: 1.10) */
  life?: number;
  /** Maximum active tiles (10 to 160, default: 60) */
  maxTiles?: number;
  /** Pop-in overshoot bounce (0.0 to 2.0, default: 1.00) */
  pop?: number;
  /** Scale at end of tile life (0.0 to 1.0, default: 0.50) */
  exitScale?: number;
  /** Random rotational/positional jitter (0.0 to 1.0, default: 0.40) */
  jitter?: number;
  /** Top glossy highlight intensity (0.0 to 1.0, default: 0.60) */
  gloss?: number;
  /** Burst spread radius in grid cells (1 to 8, default: 3) */
  spread?: number;
  /** Tile letter font weight (400 to 900, default: 600) */
  fontWeight?: number;
  /** Autoplay orbit speed multiplier (0.2 to 3.0, default: 1.00) */
  autoplaySpeed?: number;
  /** Seconds of inactivity before autoplay resumes (0.2 to 5.0, default: 1.50) */
  idleDelay?: number;
  /** Click to spawn a burst cluster of tiles */
  burst?: boolean;
  /** Orbit automatically when cursor is idle */
  autoplay?: boolean;
  /** Respond to pointer movement */
  interactive?: boolean;
}

interface Tile {
  id: number;
  col: number;
  row: number;
  char: string;
  bornAt: number;
  tRatio: number;
  rot: number;
  jx: number;
  jy: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "").trim();
  if (c.length === 3) {
    return [
      parseInt(c[0] + c[0], 16) || 0,
      parseInt(c[1] + c[1], 16) || 0,
      parseInt(c[2] + c[2], 16) || 0,
    ];
  }
  if (c.length === 6) {
    return [
      parseInt(c.slice(0, 2), 16) || 0,
      parseInt(c.slice(2, 4), 16) || 0,
      parseInt(c.slice(4, 6), 16) || 0,
    ];
  }
  return [82, 39, 255];
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const bl = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const safeR = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, safeR);
    return;
  }
  ctx.moveTo(x + safeR, y);
  ctx.arcTo(x + w, y, x + w, y + h, safeR);
  ctx.arcTo(x + w, y + h, x, y + h, safeR);
  ctx.arcTo(x, y + h, x, y, safeR);
  ctx.arcTo(x, y, x + w, y, safeR);
  ctx.closePath();
}

/**
 * TesseraTrail renders a cursor trail of bouncy, glossy letter tiles snapped
 * to a responsive grid with idle autoplay and click bursts.
 */
export function TesseraTrail({
  preset = "Candy",
  text = "CREATE",
  colorA,
  colorB,
  letterColor,
  cellSize = 40,
  gap = 4.0,
  radius = 9,
  life = 1.1,
  maxTiles = 60,
  pop = 1.0,
  exitScale = 0.5,
  jitter = 0.4,
  gloss = 0.6,
  spread = 3,
  fontWeight = 600,
  autoplaySpeed = 1.0,
  idleDelay = 1.5,
  burst = true,
  autoplay = true,
  interactive = true,
  className,
  style,
  ...props
}: TesseraTrailProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);

  const presetColors = TESSERA_PRESETS[preset] ?? TESSERA_PRESETS.Candy;
  const resolvedA = colorA || presetColors.colorA;
  const resolvedB = colorB || presetColors.colorB;
  const resolvedLetters = letterColor || presetColors.letterColor;

  const propsRef = React.useRef({
    text,
    colorA: resolvedA,
    colorB: resolvedB,
    letterColor: resolvedLetters,
    cellSize,
    gap,
    radius,
    life,
    maxTiles,
    pop,
    exitScale,
    jitter,
    gloss,
    spread,
    fontWeight,
    autoplaySpeed,
    idleDelay,
    burst,
    autoplay,
    interactive,
  });

  propsRef.current = {
    text,
    colorA: resolvedA,
    colorB: resolvedB,
    letterColor: resolvedLetters,
    cellSize,
    gap,
    radius,
    life,
    maxTiles,
    pop,
    exitScale,
    jitter,
    gloss,
    spread,
    fontWeight,
    autoplaySpeed,
    idleDelay,
    burst,
    autoplay,
    interactive,
  };

  const tilesRef = React.useRef<Tile[]>([]);
  const nextIdRef = React.useRef(1);
  const charIdxRef = React.useRef(0);
  const lastCellRef = React.useRef<string>("");
  const lastPointerAtRef = React.useRef<number>(-1e9);

  const spawnTile = React.useCallback((col: number, row: number, now: number) => {
    const p = propsRef.current;
    const str = (p.text || "CREATE").trim() || "CREATE";
    const ch = str[charIdxRef.current % str.length];
    charIdxRef.current += 1;
    const maxTiles = Math.max(1, Math.min(300, Math.round(Number.isFinite(p.maxTiles) ? p.maxTiles : 60)));

    const existingIdx = tilesRef.current.findIndex(
      (t) => t.col === col && t.row === row
    );
    const tile: Tile = {
      id: nextIdRef.current++,
      col,
      row,
      char: ch,
      bornAt: now,
      tRatio: (charIdxRef.current % 8) / 7,
      rot: (Math.random() - 0.5) * 0.24 * p.jitter,
      jx: (Math.random() - 0.5) * 6 * p.jitter,
      jy: (Math.random() - 0.5) * 6 * p.jitter,
    };

    if (existingIdx !== -1) {
      tilesRef.current[existingIdx] = tile;
    } else {
      tilesRef.current.push(tile);
      if (tilesRef.current.length > maxTiles) {
        tilesRef.current.splice(0, tilesRef.current.length - maxTiles);
      }
    }
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisibleRef.current = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!isVisibleRef.current || document.hidden) return;

      const p = propsRef.current;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;

      const cellSize = Math.max(8, Number.isFinite(p.cellSize) ? p.cellSize : 40);
      const gap = Math.max(0, Number.isFinite(p.gap) ? p.gap : 4);
      const step = Math.max(12, cellSize + gap);

      // Autoplay orbit when idle
      if (
        p.autoplay &&
        now - lastPointerAtRef.current > p.idleDelay * 1000
      ) {
        const t = ((now - start) * 0.001) * p.autoplaySpeed * 1.9;
        const ox = w * (0.5 + Math.sin(t) * 0.28);
        const oy = h * (0.5 + Math.sin(t * 2.0) * 0.16);
        const col = Math.floor(ox / step);
        const row = Math.floor(oy / step);
        const key = `${col},${row}`;
        if (key !== lastCellRef.current) {
          lastCellRef.current = key;
          spawnTile(col, row, now);
        }
      }

      ctx.clearRect(0, 0, w, h);

      const lifeMs = Math.max(200, (Number.isFinite(p.life) ? p.life : 1.1) * 1000);
      const alive: Tile[] = [];

      for (const tile of tilesRef.current) {
        const ageMs = now - tile.bornAt;
        if (ageMs >= lifeMs) continue;
        alive.push(tile);
        if (ageMs < 0) continue;

        const progress = ageMs / lifeMs;
        // Bouncy pop-in over first 18% of life, then ease to exitScale
        let scale = 1;
        if (progress < 0.18) {
          const u = progress / 0.18;
          const overshoot = 1 + 0.28 * Math.max(0, p.pop);
          scale =
            u < 0.65
              ? (u / 0.65) * overshoot
              : overshoot - ((u - 0.65) / 0.35) * (overshoot - 1);
        } else {
          const u = (progress - 0.18) / 0.82;
          const safeExit = Math.max(0.05, Math.min(2, Number.isFinite(p.exitScale) ? p.exitScale : 0.5));
          scale = 1 - (1 - safeExit) * (u * u);
        }

        const safeScale = Math.max(0.05, Number.isFinite(scale) ? scale : 0.05);
        const alpha = progress < 0.12 ? progress / 0.12 : 1 - Math.pow((progress - 0.12) / 0.88, 1.5);
        const cx = tile.col * step + cellSize * 0.5 + tile.jx;
        const cy = tile.row * step + cellSize * 0.5 + tile.jy;
        const size = cellSize * safeScale;
        const half = size * 0.5;
        const r = Math.max(0, Math.min(half, (Number.isFinite(p.radius) ? p.radius : 0) * safeScale));

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(cx, cy);
        ctx.rotate(tile.rot);

        // Rounded tile body
        ctx.beginPath();
        drawRoundedRect(ctx, -half, -half, size, size, r);
        const baseColor = lerpColor(p.colorA, p.colorB, tile.tRatio);
        ctx.fillStyle = baseColor;
        ctx.fill();

        // Glossy top highlight
        if (p.gloss > 0.01) {
          const glossGrad = ctx.createLinearGradient(0, -half, 0, half);
          glossGrad.addColorStop(0, `rgba(255, 255, 255, ${0.42 * p.gloss})`);
          glossGrad.addColorStop(0.55, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = glossGrad;
          ctx.fill();
        }

        // Letter
        ctx.fillStyle = p.letterColor;
        ctx.font = `${p.fontWeight} ${Math.max(1, Math.round(size * 0.44))}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tile.char, 0, 1);

        ctx.restore();
      }

      tilesRef.current = alive;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
    };
  }, [spawnTile]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!propsRef.current.interactive) return;
    const container = containerRef.current;
    const rect = container?.getBoundingClientRect();
    if (!container || !rect || rect.width <= 0 || rect.height <= 0) return;
    const now = performance.now();
    lastPointerAtRef.current = now;

    const p = propsRef.current;
    const cellSize = Math.max(8, Number.isFinite(p.cellSize) ? p.cellSize : 40);
    const gap = Math.max(0, Number.isFinite(p.gap) ? p.gap : 4);
    const step = Math.max(12, cellSize + gap);
    const scaleX = container.clientWidth / rect.width;
    const scaleY = container.clientHeight / rect.height;
    const col = Math.floor(((e.clientX - rect.left) * scaleX) / step);
    const row = Math.floor(((e.clientY - rect.top) * scaleY) / step);
    const key = `${col},${row}`;
    if (key !== lastCellRef.current) {
      lastCellRef.current = key;
      spawnTile(col, row, now);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!propsRef.current.interactive || !propsRef.current.burst) return;
    const container = containerRef.current;
    const rect = container?.getBoundingClientRect();
    if (!container || !rect || rect.width <= 0 || rect.height <= 0) return;
    const now = performance.now();
    lastPointerAtRef.current = now;

    const p = propsRef.current;
    const cellSize = Math.max(8, Number.isFinite(p.cellSize) ? p.cellSize : 40);
    const gap = Math.max(0, Number.isFinite(p.gap) ? p.gap : 4);
    const step = Math.max(12, cellSize + gap);
    const scaleX = container.clientWidth / rect.width;
    const scaleY = container.clientHeight / rect.height;
    const baseCol = Math.floor(((e.clientX - rect.left) * scaleX) / step);
    const baseRow = Math.floor(((e.clientY - rect.top) * scaleY) / step);
    const rad = Math.max(1, Math.min(10, Math.round(p.spread)));

    for (let dc = -rad; dc <= rad; dc++) {
      for (let dr = -rad; dr <= rad; dr++) {
        if (dc * dc + dr * dr <= rad * rad && Math.random() > 0.35) {
          spawnTile(baseCol + dc, baseRow + dr, now + Math.random() * 60);
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className={cn(
        "relative w-full h-full overflow-hidden select-none rounded-2xl bg-[#09090b]",
        className
      )}
      style={style}
      {...props}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
