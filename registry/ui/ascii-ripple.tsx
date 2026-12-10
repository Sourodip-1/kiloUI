"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type AsciiRippleEdgeMode = "Absorb" | "Reflect" | "Wrap";

export interface AsciiRippleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Prose text tiled across the background grid */
  text?: string;
  /** ASCII density glyph ramp from sparse to dense (default: ".:;~=*#%@") */
  glyphs?: string;
  /** Wave boundary behavior (default: "Absorb") */
  edges?: AsciiRippleEdgeMode;
  /** Enable pointer click drops and drag wakes (default: true) */
  interactive?: boolean;
  /** Base prose text hex color (default: "#f5f5f4") */
  textColor?: string;
  /** Wave crest highlight hex color (default: "#ffffff") */
  crestColor?: string;
  /** Wave trough highlight hex color (default: "#ad57ff") */
  troughColor?: string;
  /** Monospace font size in px (10 to 24, default: 16) */
  fontSize?: number;
  /** Line height multiplier (0.90 to 1.80, default: 1.20) */
  lineHeight?: number;
  /** Resting prose opacity (0.00 to 1.00, default: 0.15) */
  textOpacity?: number;
  /** Wave simulation grid density multiplier (1 to 6, default: 3) */
  resolution?: number;
  /** Wave propagation speed (0.10 to 1.00, default: 0.55) */
  speed?: number;
  /** Energy decay per step (0.005 to 0.150, default: 0.045) */
  damping?: number;
  /** Neighbor smoothing / fluid viscosity (0.00 to 1.00, default: 0.40) */
  viscosity?: number;
  /** Click drop impulse strength (0.2 to 3.0, default: 1.2) */
  dropStrength?: number;
  /** Click drop radius in px (8 to 60, default: 26) */
  dropRadius?: number;
  /** Pointer drag wake strength (0.05 to 1.00, default: 0.30) */
  dragStrength?: number;
  /** Pointer drag wake radius in px (6 to 40, default: 16) */
  dragRadius?: number;
  /** Ambient rain drops per second (0.0 to 10.0, default: 0.0) */
  rain?: number;
  /** Ambient rain drop impulse strength (0.1 to 2.0, default: 0.6) */
  rainStrength?: number;
  /** Wave height sensitivity multiplier (0.5 to 5.0, default: 2.2) */
  sensitivity?: number;
  /** Wave slope highlight gain (0.0 to 3.0, default: 1.0) */
  slopeGain?: number;
  /** Character index refraction displacement (0.0 to 10.0, default: 4.0) */
  refraction?: number;
  /** Character scramble probability in active waves (0.00 to 1.00, default: 1.00) */
  scramble?: number;
  /** Scramble refresh interval in ms (20 to 200, default: 90) */
  scrambleSpeed?: number;
  /** Ordered Bayer dither strength (0.00 to 1.00, default: 0.50) */
  dither?: number;
  /** Edge vignette strength (0.00 to 1.00, default: 0.60) */
  vignette?: number;
}

const DEFAULT_PROSE =
  "Nothing here is still, only slow. A shrimp no bigger than a comma drifts above the sand, its shadow arriving a moment before it does. The surface is a second sky. A gull passes through it, then a gull, then the tremble of my own breath as I lean too close. Weed lifts and settles as though the water were remembering a wave it once carried far up the shore. When a drop falls from my sleeve the whole pool answers at once, rings running outward until they meet the rock and come back folded over themselves, smaller, quieter, braided into a pattern that was never quite round. Light bends the moving glass and the sand below it wavers, letters on a page read through tears. I count the returns. Four, five, then the surface forgets and the sky is whole again. Farther out the real sea keeps its own time, heavy and unhurried, sending the same news up the channel it has always sent. The pool listens. It repeats every word in a smaller voice, and then, when it is sure no one is watching, it goes back to being a mirror. Low tide leaves the rock shelf glazed and quiet, and the pools that remain are small enough to hold in one long look. ";

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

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
  return [255, 255, 255];
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

/**
 * AsciiRipple simulates a 2D shallow-water wave field over a monospace prose
 * canvas, refracting characters and morphing wave crests and troughs into ASCII glyphs.
 */
export function AsciiRipple({
  text = DEFAULT_PROSE,
  glyphs = ".:;~=*#%@",
  edges = "Absorb",
  interactive = true,
  textColor = "#f5f5f4",
  crestColor = "#ffffff",
  troughColor = "#ad57ff",
  fontSize = 16,
  lineHeight = 1.2,
  textOpacity = 0.15,
  resolution = 3,
  speed = 0.55,
  damping = 0.045,
  viscosity = 0.4,
  dropStrength = 1.2,
  dropRadius = 26,
  dragStrength = 0.3,
  dragRadius = 16,
  rain = 0.0,
  rainStrength = 0.6,
  sensitivity = 2.2,
  slopeGain = 1.0,
  refraction = 4.0,
  scramble = 1.0,
  scrambleSpeed = 90,
  dither = 0.5,
  vignette = 0.6,
  className,
  style,
  ...props
}: AsciiRippleProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const isVisibleRef = React.useRef(true);

  const propsRef = React.useRef({
    text,
    glyphs,
    edges,
    interactive,
    textColor,
    crestColor,
    troughColor,
    fontSize,
    lineHeight,
    textOpacity,
    resolution,
    speed,
    damping,
    viscosity,
    dropStrength,
    dropRadius,
    dragStrength,
    dragRadius,
    rain,
    rainStrength,
    sensitivity,
    slopeGain,
    refraction,
    scramble,
    scrambleSpeed,
    dither,
    vignette,
  });

  propsRef.current = {
    text,
    glyphs,
    edges,
    interactive,
    textColor,
    crestColor,
    troughColor,
    fontSize,
    lineHeight,
    textOpacity,
    resolution,
    speed,
    damping,
    viscosity,
    dropStrength,
    dropRadius,
    dragStrength,
    dragRadius,
    rain,
    rainStrength,
    sensitivity,
    slopeGain,
    refraction,
    scramble,
    scrambleSpeed,
    dither,
    vignette,
  };

  const simRef = React.useRef<{
    gw: number;
    gh: number;
    prev: Float32Array;
    curr: Float32Array;
    next: Float32Array;
    injectDrop: (nx: number, ny: number, radiusPx: number, strength: number) => void;
  } | null>(null);

  const lastPointerAtRef = React.useRef<number>(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cw = 1;
    let ch = 1;
    let dpr = 1;
    let gw = 64;
    let gh = 40;
    let prev = new Float32Array(gw * gh);
    let curr = new Float32Array(gw * gh);
    let next = new Float32Array(gw * gh);

    const allocGrid = (w: number, h: number) => {
      const res = Math.max(1, Math.min(6, Math.round(propsRef.current.resolution)));
      const cellPx = Math.max(4, Math.round(14 / Math.sqrt(res)));
      const nextGw = Math.max(24, Math.min(220, Math.round(w / cellPx)));
      const nextGh = Math.max(16, Math.min(160, Math.round(h / cellPx)));
      if (nextGw !== gw || nextGh !== gh) {
        gw = nextGw;
        gh = nextGh;
        prev = new Float32Array(gw * gh);
        curr = new Float32Array(gw * gh);
        next = new Float32Array(gw * gh);
      }
    };

    const injectDrop = (nx: number, ny: number, radiusPx: number, strength: number) => {
      const cx = nx * gw;
      const cy = ny * gh;
      const rx = Math.max(1.2, (radiusPx / Math.max(1, cw)) * gw);
      const ry = Math.max(1.2, (radiusPx / Math.max(1, ch)) * gh);
      const r2 = 1;
      const minX = Math.max(1, Math.floor(cx - rx * 1.5));
      const maxX = Math.min(gw - 2, Math.ceil(cx + rx * 1.5));
      const minY = Math.max(1, Math.floor(cy - ry * 1.5));
      const maxY = Math.min(gh - 2, Math.ceil(cy + ry * 1.5));

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const falloff = Math.cos((Math.sqrt(d2) * Math.PI) / 2);
            const impulse = strength * falloff * falloff;
            curr[y * gw + x] += impulse * 1.35;
            prev[y * gw + x] -= impulse * 0.25;
          }
        }
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(1, container.clientWidth);
      ch = Math.max(1, container.clientHeight);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      allocGrid(cw, ch);
    };

    resize();
    // Seed a calm center ripple on mount
    injectDrop(0.5, 0.45, propsRef.current.dropRadius * 1.1, propsRef.current.dropStrength * 1.15);

    simRef.current = {
      get gw() {
        return gw;
      },
      get gh() {
        return gh;
      },
      get prev() {
        return prev;
      },
      get curr() {
        return curr;
      },
      get next() {
        return next;
      },
      injectDrop,
    };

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
    let lastRainAt = performance.now();
    let lastAmbientAt = performance.now();

    const stepSimulation = (now: number) => {
      const p = propsRef.current;

      // Ambient rain
      if (p.rain > 0.01) {
        const rainInterval = 1000 / Math.max(0.1, p.rain);
        if (now - lastRainAt >= rainInterval) {
          lastRainAt = now;
          injectDrop(
            0.1 + Math.random() * 0.8,
            0.1 + Math.random() * 0.8,
            p.dropRadius * 0.75,
            p.rainStrength
          );
        }
      } else if (now - lastPointerAtRef.current > 2400 && now - lastAmbientAt > 2600) {
        // Gentle idle drop when no rain and pointer is idle
        lastAmbientAt = now;
        injectDrop(
          0.25 + Math.random() * 0.5,
          0.25 + Math.random() * 0.5,
          p.dropRadius,
          p.dropStrength * 0.85
        );
      }

      const c2 = Math.max(0.06, Math.min(0.46, p.speed * 0.56));
      const damp = Math.max(0.92, Math.min(0.998, 1 - p.damping * 0.22));
      const visc = Math.max(0, Math.min(0.25, p.viscosity * 0.055));
      const wrap = p.edges === "Wrap";
      const absorb = p.edges === "Absorb";

      for (let y = 0; y < gh; y++) {
        const ym = y === 0 ? (wrap ? gh - 1 : 0) : y - 1;
        const yp = y === gh - 1 ? (wrap ? 0 : gh - 1) : y + 1;
        const row = y * gw;
        const rowM = ym * gw;
        const rowP = yp * gw;

        for (let x = 0; x < gw; x++) {
          const xm = x === 0 ? (wrap ? gw - 1 : 0) : x - 1;
          const xp = x === gw - 1 ? (wrap ? 0 : gw - 1) : x + 1;
          const idx = row + x;

          const avg =
            (curr[row + xm] + curr[row + xp] + curr[rowM + x] + curr[rowP + x]) * 0.25;
          const lap = avg - curr[idx];
          let val = (2 * curr[idx] - prev[idx] + c2 * 4 * lap) * damp;
          val = val * (1 - visc) + avg * visc;

          if (absorb) {
            const edgeDist = Math.min(x, gw - 1 - x, y, gh - 1 - y);
            if (edgeDist < 4) {
              val *= 0.82 + edgeDist * 0.04;
            }
          }

          next[idx] = val;
        }
      }

      const tmp = prev;
      prev = curr;
      curr = next;
      next = tmp;
    };

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!isVisibleRef.current || document.hidden || cw <= 1 || ch <= 1) return;

      const p = propsRef.current;
      allocGrid(cw, ch);
      stepSimulation(now);

      ctx.clearRect(0, 0, cw, ch);

      const fSize = Math.max(9, Math.min(28, p.fontSize));
      const lHeight = Math.max(0.85, Math.min(2.0, p.lineHeight));
      const lineH = fSize * lHeight;
      ctx.font = `400 ${fSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const charW = Math.max(6, ctx.measureText("M").width);
      const cols = Math.ceil(cw / charW);
      const rows = Math.ceil(ch / lineH);

      const prose = p.text && p.text.length > 0 ? p.text : DEFAULT_PROSE;
      const glyphStr = p.glyphs && p.glyphs.length > 0 ? p.glyphs : ".:;~=*#%@";
      const baseRgb = hexToRgb(p.textColor);
      const crestRgb = hexToRgb(p.crestColor);
      const troughRgb = hexToRgb(p.troughColor);
      const scrambleBucket = Math.floor(now / Math.max(16, p.scrambleSpeed));

      for (let r = 0; r < rows; r++) {
        const ny = (r + 0.5) / Math.max(1, rows);
        const gy = Math.min(gh - 2, Math.max(1, Math.floor(ny * gh)));
        const cy = r * lineH + lineH * 0.5;

        for (let c = 0; c < cols; c++) {
          const nx = (c + 0.5) / Math.max(1, cols);
          const gx = Math.min(gw - 2, Math.max(1, Math.floor(nx * gw)));
          const idx = gy * gw + gx;

          const h = curr[idx];
          const dhx = curr[idx + 1] - curr[idx - 1];
          const dhy = curr[idx + gw] - curr[idx - gw];
          const slope = Math.hypot(dhx, dhy);

          // Radial edge vignette
          const vx = (nx - 0.5) * 2;
          const vy = (ny - 0.5) * 2;
          const dist2 = vx * vx + vy * vy;
          const vig = Math.max(0.08, 1 - dist2 * 0.45 * p.vignette);

          const rawEnergy = Math.abs(h) * p.sensitivity + slope * p.slopeGain * 0.65;
          const bayer = (BAYER_4X4[(r & 3) * 4 + (c & 3)] / 15 - 0.5) * 0.16 * p.dither;
          const energy = Math.max(0, Math.min(1, rawEnergy + (rawEnergy > 0.04 ? bayer : 0)));

          // Refraction shifts source prose index
          const refCol = Math.round(c - dhx * p.refraction * 3.2);
          const refRow = Math.round(r - dhy * p.refraction * 2.2);
          const proseIdx = Math.abs(refRow * cols + refCol) % prose.length;
          let chRender = prose[proseIdx];

          if (energy < 0.08) {
            const alpha = Math.max(0.01, p.textOpacity * vig);
            ctx.fillStyle = `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, ${alpha.toFixed(3)})`;
            ctx.fillText(chRender, c * charW + charW * 0.5, cy);
            continue;
          }

          // Morph to ASCII density glyph or scrambled character on wave peaks/troughs
          const seed = ((r * 73856093) ^ (c * 19349663) ^ (scrambleBucket * 83492791)) >>> 0;
          if (energy > 0.34) {
            const gIdx = Math.min(
              glyphStr.length - 1,
              Math.floor(((energy - 0.34) / 0.66) * glyphStr.length)
            );
            chRender = glyphStr[gIdx];
          } else if (p.scramble > 0.01 && (seed % 100) / 100 < p.scramble * energy * 1.4) {
            chRender = glyphStr[seed % glyphStr.length];
          }

          const tintRgb = h >= 0 ? crestRgb : troughRgb;
          const rgb = lerpRgb(baseRgb, tintRgb, Math.min(1, energy * 1.35));
          const alpha = Math.min(1, (p.textOpacity + energy * 0.88) * vig);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
          ctx.fillText(chRender, c * charW + charW * 0.5, cy);
        }
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      simRef.current = null;
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = propsRef.current;
    if (!p.interactive || !simRef.current) return;
    const container = containerRef.current;
    const rect = container?.getBoundingClientRect();
    if (!container || !rect || rect.width <= 0 || rect.height <= 0) return;

    lastPointerAtRef.current = performance.now();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    simRef.current.injectDrop(nx, ny, p.dragRadius, p.dragStrength * 0.45);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = propsRef.current;
    if (!p.interactive || !simRef.current) return;
    const container = containerRef.current;
    const rect = container?.getBoundingClientRect();
    if (!container || !rect || rect.width <= 0 || rect.height <= 0) return;

    lastPointerAtRef.current = performance.now();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    simRef.current.injectDrop(nx, ny, p.dropRadius, p.dropStrength);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className={cn(
        "relative w-full h-full overflow-hidden select-none rounded-2xl bg-[#09090b]",
        interactive ? "cursor-crosshair" : "",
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
