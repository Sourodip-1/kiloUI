"use client";

import * as React from "react";

export type PeelStickerPreset = "atelier" | "mono" | "object";

export interface PeelStickerProps {
  /** Visual decal edition preset. */
  preset?: PeelStickerPreset;
  /** Surface color theme. */
  theme?: "dark" | "light";
  /** Sticker diameter/size in pixels. */
  size?: number;
  /** Enable lightweight synthesized Foley sound effects. */
  soundEnabled?: boolean;
  /** Show minimal preset swatch dots and hint below the sticker. */
  showControls?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

interface StickerPresetConfig {
  id: PeelStickerPreset;
  edition: string;
  label: string;
  sublabel: string;
  secret: string;
  secretSub: string;
  bg: string;
  accent: string;
  ring: string;
  shape: "circle" | "rounded";
  swatch: string;
  serialCode: string;
}

const STICKER_PRESETS: StickerPresetConfig[] = [
  {
    id: "atelier",
    edition: "NO. 04",
    label: "ATELIER",
    sublabel: "LIMITED FOIL",
    secret: "AUTHENTIC",
    secretSub: "ARCHIVE · 04 / 26",
    bg: "radial-gradient(circle at 26% 20%, #445085 0%, #1d243c 55%, #0c0f1a 100%)",
    accent: "#e4c58c",
    ring: "rgba(228,197,140,0.42)",
    shape: "circle",
    swatch: "#2d375e",
    serialCode: "AT-0482",
  },
  {
    id: "mono",
    edition: "NO. 07",
    label: "MONO",
    sublabel: "PRESS PROOF",
    secret: "VERIFIED",
    secretSub: "EDITION · 07 / 26",
    bg: "radial-gradient(circle at 28% 22%, #b65336 0%, #612919 56%, #240e08 100%)",
    accent: "#f5e1d2",
    ring: "rgba(245,225,210,0.4)",
    shape: "rounded",
    swatch: "#964128",
    serialCode: "MN-0719",
  },
  {
    id: "object",
    edition: "NO. 12",
    label: "OBJECT",
    sublabel: "STUDIO GRADE",
    secret: "COLLECTED",
    secretSub: "SERIES · 12 / 26",
    bg: "radial-gradient(circle at 26% 18%, #2e6e5d 0%, #15382f 56%, #091915 100%)",
    accent: "#d9e7e0",
    ring: "rgba(217,231,224,0.4)",
    shape: "circle",
    swatch: "#205648",
    serialCode: "OB-1204",
  },
];

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playSound(type: "tick" | "peel", enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    if (type === "tick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.028);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } else {
      const length = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.16);
      filter.Q.value = 1.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.22);
    }
  } catch {
    // Ignore blocked audio contexts
  }
}

type Point = [number, number];

function clipPolygonHalfPlane(
  poly: Point[],
  nx: number,
  ny: number,
  d: number,
  keepLess: boolean
): Point[] {
  const out: Point[] = [];
  if (!poly.length) return out;
  const dist = ([x, y]: Point) => x * nx + y * ny - d;
  const inside = (val: number) => (keepLess ? val <= 0 : val >= 0);

  let prev = poly[poly.length - 1];
  let prevDist = dist(prev);

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const currDist = dist(curr);
    const currIn = inside(currDist);
    const prevIn = inside(prevDist);

    if (currIn) {
      if (!prevIn) {
        const t = prevDist / (prevDist - currDist);
        out.push([prev[0] + t * (curr[0] - prev[0]), prev[1] + t * (curr[1] - prev[1])]);
      }
      out.push(curr);
    } else if (prevIn) {
      const t = prevDist / (prevDist - currDist);
      out.push([prev[0] + t * (curr[0] - prev[0]), prev[1] + t * (curr[1] - prev[1])]);
    }

    prev = curr;
    prevDist = currDist;
  }
  return out;
}

function buildReflectionMatrix(nx: number, ny: number, d: number): string {
  const a = 1 - 2 * nx * nx;
  const b = -2 * nx * ny;
  const c = -2 * nx * ny;
  const dd = 1 - 2 * ny * ny;
  const tx = 2 * d * nx;
  const ty = 2 * d * ny;
  return `matrix(${a.toFixed(5)}, ${b.toFixed(5)}, ${c.toFixed(5)}, ${dd.toFixed(5)}, ${tx.toFixed(2)}, ${ty.toFixed(2)})`;
}

function StickerArtwork({
  preset,
  size,
  isBack = false,
  sheenX = 32,
  sheenY = 26,
}: {
  preset: StickerPresetConfig;
  size: number;
  isBack?: boolean;
  sheenX?: number;
  sheenY?: number;
}) {
  const outerRadius = preset.shape === "circle" ? "9999px" : "36px";
  const innerRadius = preset.shape === "circle" ? "9999px" : "28px";
  const ringRadius = preset.shape === "circle" ? "9999px" : "21px";

  return (
    <div
      className="relative flex h-full w-full items-center justify-center p-[8px]"
      style={{
        borderRadius: outerRadius,
        background: isBack
          ? "linear-gradient(148deg, #eeebe4 0%, #dad5ca 100%)"
          : "linear-gradient(155deg, #ffffff 0%, #efede7 55%, #e6e2d8 100%)",
        boxShadow: isBack
          ? "inset 0 0 0 1px rgba(0,0,0,0.08)"
          : "inset 0 0 0 1px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.95)",
      }}
    >
      {isBack ? (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden"
          style={{
            borderRadius: innerRadius,
            background:
              "repeating-linear-gradient(-45deg, #edeae2 0px, #edeae2 4.5px, #e3dfd4 4.5px, #e3dfd4 9px)",
          }}
        >
          <span
            className="select-none font-serif italic tracking-[0.06em] text-neutral-900 opacity-[0.13]"
            style={{ fontSize: size * 0.14 }}
          >
            {preset.label}
          </span>
          <span className="mt-1 font-mono text-[7px] uppercase tracking-[0.3em] text-neutral-900 opacity-[0.15]">
            {preset.serialCode}
          </span>
        </div>
      ) : (
        <div
          className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden text-white"
          style={{
            borderRadius: innerRadius,
            background: preset.bg,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.85) 0.65px, transparent 0.65px)",
              backgroundSize: "6.5px 6.5px",
            }}
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 32%, transparent 62%)`,
            }}
          />

          <div
            className="pointer-events-none absolute inset-[8px]"
            style={{
              borderRadius: ringRadius,
              border: `1px solid ${preset.ring}`,
            }}
          />

          <span
            className="mb-2 font-mono uppercase tracking-[0.28em] opacity-80"
            style={{ fontSize: Math.max(8, size * 0.043), color: preset.accent }}
          >
            {preset.edition}
          </span>

          <svg
            viewBox="0 0 24 24"
            className="mb-2 h-4 w-4"
            fill={preset.accent}
            aria-hidden="true"
          >
            <path d="M12 1.2C12.8 7 17 11.2 22.8 12 17 12.8 12.8 17 12 22.8 11.2 17 7 12.8 1.2 12 7 11.2 11.2 7 12 1.2Z" />
          </svg>

          <span
            className="font-semibold leading-none tracking-[0.16em]"
            style={{
              fontSize: size * 0.132,
              color: "#fbf9f5",
            }}
          >
            {preset.label}
          </span>
          <span
            className="mt-2 font-mono uppercase tracking-[0.22em] opacity-65"
            style={{ fontSize: Math.max(7.2, size * 0.038), color: preset.accent }}
          >
            {preset.sublabel}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Minimal satin foil sticker with polygon half-plane clipping, mirrored silicone liner,
 * pointer-reactive specular sheen, and synthesized peel Foley audio.
 */
export function PeelSticker({
  preset: presetProp = "atelier",
  theme = "dark",
  size = 204,
  soundEnabled = true,
  showControls = true,
  className,
}: PeelStickerProps) {
  const initialIdx = Math.max(
    0,
    STICKER_PRESETS.findIndex((p) => p.id === presetProp)
  );
  const [presetIdx, setPresetIdx] = React.useState(initialIdx);
  const [progress, setProgress] = React.useState(0);
  const [peeledOff, setPeeledOff] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [sheen, setSheen] = React.useState({ x: 30, y: 24 });
  const [angle, setAngle] = React.useState(Math.PI * 0.25);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const animRef = React.useRef<number>(0);
  const dragRef = React.useRef<{
    id: number;
    startX: number;
    startY: number;
    startP: number;
    lastP: number;
  } | null>(null);
  const progressRef = React.useRef<number>(0);

  const preset = STICKER_PRESETS[presetIdx];
  const isDark = theme === "dark";

  const setProgressSync = React.useCallback((val: number) => {
    progressRef.current = val;
    setProgress(val);
  }, []);

  const animateTo = React.useCallback(
    (target: number, onDone?: () => void) => {
      cancelAnimationFrame(animRef.current);
      let current = progressRef.current;
      let vel = 0;
      let lastTime = performance.now();

      const step = (now: number) => {
        const dt = clamp((now - lastTime) / 1000, 0.001, 0.04);
        lastTime = now;
        const force = (target - current) * 210;
        vel = (vel + force * dt) * Math.exp(-16 * dt);
        current += vel * dt;

        if (Math.abs(target - current) < 0.002 && Math.abs(vel) < 0.01) {
          setProgressSync(target);
          onDone?.();
          return;
        }
        setProgressSync(clamp(current, 0, 1.15));
        animRef.current = requestAnimationFrame(step);
      };

      animRef.current = requestAnimationFrame(step);
    },
    [setProgressSync]
  );

  React.useEffect(() => {
    const nextIdx = STICKER_PRESETS.findIndex((p) => p.id === presetProp);
    if (nextIdx >= 0 && nextIdx !== presetIdx) {
      cancelAnimationFrame(animRef.current);
      setPresetIdx(nextIdx);
      setPeeledOff(false);
      setProgressSync(0);
      setAngle(Math.PI * 0.25);
      setSheen({ x: 30, y: 24 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetProp]);

  React.useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const effectiveProgress = isDragging
    ? progress
    : peeledOff
      ? 1.15
      : progress > 0.005
        ? progress
        : isHovered
          ? 0.14
          : 0.035;

  const handleStageMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || isDragging) return;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 100, 10, 90);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 100, 10, 90);
      setSheen({ x: nx, y: ny });
    },
    [isDragging]
  );

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (peeledOff) return;
      e.stopPropagation();
      cancelAnimationFrame(animRef.current);
      if (!stageRef.current) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      setIsDragging(true);
      dragRef.current = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startP: effectiveProgress,
        lastP: effectiveProgress,
      };
    },
    [effectiveProgress, peeledOff]
  );

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      const dx = dragRef.current.startX - e.clientX;
      const dy = dragRef.current.startY - e.clientY;
      const pull = (dx * 0.72 + dy * 0.72) / (size * 1.1);
      const nextP = clamp(dragRef.current.startP + pull, 0, 1.08);
      const tilt = clamp((dx - dy) / (size * 2.2), -0.26, 0.26);
      setAngle(Math.PI * 0.25 + tilt);
      setSheen({
        x: clamp(32 + nextP * 44, 15, 85),
        y: clamp(24 + nextP * 38, 15, 85),
      });
      dragRef.current.lastP = nextP;
      setProgressSync(nextP);
    },
    [setProgressSync, size]
  );

  const finishDrag = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      const finalP = dragRef.current.lastP;
      dragRef.current = null;
      setIsDragging(false);

      if (finalP > 0.44) {
        playSound("peel", soundEnabled);
        setPeeledOff(true);
        animateTo(1.15);
      } else {
        setAngle(Math.PI * 0.25);
        animateTo(0);
      }
    },
    [animateTo, soundEnabled]
  );

  const selectPreset = React.useCallback(
    (idx: number) => {
      cancelAnimationFrame(animRef.current);
      setPresetIdx(idx);
      setPeeledOff(false);
      setProgressSync(0);
      setAngle(Math.PI * 0.25);
      setSheen({ x: 30, y: 24 });
      playSound("tick", soundEnabled);
    },
    [setProgressSync, soundEnabled]
  );

  const cycleNextPreset = React.useCallback(() => {
    selectPreset((presetIdx + 1) % STICKER_PRESETS.length);
  }, [presetIdx, selectPreset]);

  const geom = React.useMemo(() => {
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const dMax = size * (nx + ny);
    const foldDist = dMax - effectiveProgress * (dMax + 14);
    const square: Point[] = [
      [0, 0],
      [size, 0],
      [size, size],
      [0, size],
    ];

    const frontPoly = clipPolygonHalfPlane(square, nx, ny, foldDist, true);
    const backPoly = clipPolygonHalfPlane(square, nx, ny, foldDist, false);
    const toClip = (poly: Point[]) =>
      poly.length >= 3
        ? `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`
        : "polygon(0 0, 0 0, 0 0)";

    let midX = size * 0.5;
    let midY = size * 0.5;
    if (backPoly.length >= 2) {
      const creasePts = backPoly.filter(
        ([x, y]) => Math.abs(x * nx + y * ny - foldDist) < 1.5
      );
      if (creasePts.length >= 2) {
        midX = (creasePts[0][0] + creasePts[1][0]) / 2;
        midY = (creasePts[0][1] + creasePts[1][1]) / 2;
      }
    }

    const creaseAngleDeg = (Math.atan2(ny, nx) * 180) / Math.PI - 90;

    return {
      frontClip: toClip(frontPoly),
      backClip: toClip(backPoly),
      matrix: buildReflectionMatrix(nx, ny, foldDist),
      midX,
      midY,
      creaseAngleDeg,
      hasFlap: effectiveProgress > 0.004 && backPoly.length >= 3,
    };
  }, [angle, effectiveProgress, size]);

  const shapeRadius = preset.shape === "circle" ? "9999px" : "36px";

  return (
    <div
      className={cn(
        "flex select-none flex-col items-center justify-center gap-4",
        className
      )}
    >
      <div
        ref={stageRef}
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
        onPointerEnter={() => setIsHovered(true)}
        onPointerMove={handleStageMove}
        onPointerLeave={() => {
          if (!isDragging) {
            setIsHovered(false);
            setSheen({ x: 30, y: 24 });
          }
        }}
      >
        {/* Debossed authentication seal revealed underneath */}
        <button
          type="button"
          onClick={peeledOff ? cycleNextPreset : undefined}
          className={cn(
            "absolute inset-2 flex flex-col items-center justify-center border border-dashed transition-all duration-300",
            peeledOff
              ? "cursor-pointer hover:scale-[1.02] active:scale-[0.99]"
              : "cursor-default",
            isDark
              ? "border-white/20 bg-white/[0.02] text-neutral-100"
              : "border-black/15 bg-black/[0.02] text-neutral-900"
          )}
          style={{ borderRadius: shapeRadius }}
        >
          <span className="font-mono text-[8.5px] uppercase tracking-[0.26em] opacity-45">
            {preset.secretSub}
          </span>
          <span className="mt-1.5 text-base font-semibold tracking-[0.16em]">
            {preset.secret}
          </span>
          <span className="mt-1 font-mono text-[9px] tracking-[0.24em] opacity-35">
            {preset.serialCode}
          </span>
          {peeledOff && (
            <span
              className="mt-3 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.16em]"
              style={{
                borderColor: isDark
                  ? "rgba(228,197,140,0.35)"
                  : "rgba(138,98,32,0.3)",
                color: isDark ? preset.accent : "#5c3f14",
              }}
            >
              Apply Next
            </span>
          )}
        </button>

        {/* Interactive Clipped Foil Decal */}
        {!peeledOff && (
          <div
            role="slider"
            aria-label="Peel satin foil sticker"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(effectiveProgress * 100)}
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onLostPointerCapture={finishDrag}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                playSound("peel", soundEnabled);
                setPeeledOff(true);
                animateTo(1.15);
              }
            }}
            className="absolute inset-0 cursor-grab focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 active:cursor-grabbing"
            style={{
              borderRadius: shapeRadius,
              touchAction: "none",
              filter: isDark
                ? "drop-shadow(0 12px 20px rgba(0,0,0,0.36))"
                : "drop-shadow(0 10px 16px rgba(0,0,0,0.12))",
            }}
          >
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: geom.frontClip,
                WebkitClipPath: geom.frontClip,
                transition: isDragging
                  ? "none"
                  : "clip-path 260ms cubic-bezier(0.22, 1.25, 0.36, 1)",
              }}
            >
              <StickerArtwork
                preset={preset}
                size={size}
                sheenX={sheen.x}
                sheenY={sheen.y}
              />

              {geom.hasFlap && (
                <div
                  className="pointer-events-none absolute"
                  style={{
                    width: size * 2.1,
                    height: 60,
                    left: geom.midX - size * 1.05,
                    top: geom.midY - 60,
                    transformOrigin: "50% 100%",
                    transform: `rotate(${geom.creaseAngleDeg}deg)`,
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.1) 44%, transparent 100%)",
                  }}
                />
              )}
            </div>

            {geom.hasFlap && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  transformOrigin: "0 0",
                  transform: geom.matrix,
                  clipPath: geom.backClip,
                  WebkitClipPath: geom.backClip,
                  filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.26))",
                  transition: isDragging
                    ? "none"
                    : "clip-path 260ms cubic-bezier(0.22, 1.25, 0.36, 1), transform 260ms cubic-bezier(0.22, 1.25, 0.36, 1)",
                }}
              >
                <StickerArtwork preset={preset} size={size} isBack />
                <div
                  className="absolute"
                  style={{
                    width: size * 2.1,
                    height: 50,
                    left: geom.midX - size * 1.05,
                    top: geom.midY,
                    transformOrigin: "50% 0%",
                    transform: `rotate(${geom.creaseAngleDeg}deg)`,
                    background:
                      "linear-gradient(to bottom, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.18) 38%, rgba(0,0,0,0.1) 100%)",
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {showControls && (
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5">
            {STICKER_PRESETS.map((p, idx) => {
              const active = idx === presetIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Select ${p.label} decal`}
                  onClick={() => selectPreset(idx)}
                  className={cn(
                    "h-3.5 w-3.5 cursor-pointer rounded-full border transition-all",
                    active ? "scale-110" : "opacity-45 hover:opacity-90"
                  )}
                  style={{
                    backgroundColor: p.swatch,
                    borderColor: active
                      ? p.accent
                      : isDark
                        ? "rgba(255,255,255,0.18)"
                        : "rgba(0,0,0,0.18)",
                  }}
                />
              );
            })}
          </div>
          <span className="h-3 w-px bg-current opacity-15" />
          <span
            className={cn(
              "font-mono text-[10px] tracking-wide opacity-50",
              isDark ? "text-neutral-300" : "text-neutral-700"
            )}
          >
            {peeledOff ? "Tap seal for next" : "Peel bottom-right"}
          </span>
        </div>
      )}
    </div>
  );
}

export default PeelSticker;
