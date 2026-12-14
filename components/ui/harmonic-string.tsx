"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface HarmonicStringProps {
  /** Number of parallel strings. */
  strings?: number;
  /** Visual theme variant. */
  variant?: "single" | "chord" | "neon";
  /** String stiffness / oscillation frequency. */
  tension?: number;
  /** How quickly vibration settles (higher = shorter ring). */
  damping?: number;
  /** Glow intensity around the vibrating string (0..1). */
  glow?: number;
  /** Play a subtle Web Audio harmonic pluck on pointer cross. */
  sound?: boolean;
  /** Stroke color for the string. */
  accentColor?: string;
  /** Optional subtle label shown in the corner. */
  label?: string;
  className?: string;
}

interface StringState {
  amp: number;
  vel: number;
  pluckX: number; // 0.15..0.85
  energy: number;
}

const CHORD_FREQS = [196.0, 246.94, 293.66, 369.99, 440.0, 523.25];

export function HarmonicString({
  strings = 3,
  variant = "chord",
  tension = 180,
  damping = 4.2,
  glow = 0.65,
  sound = false,
  accentColor,
  label,
  className,
}: HarmonicStringProps) {
  const count = variant === "single" ? 1 : Math.max(1, Math.min(6, strings));
  const strokeColor =
    accentColor ||
    (variant === "neon" ? "#38bdf8" : variant === "single" ? "#e4e4e7" : "#4ade80");

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const statesRef = React.useRef<StringState[]>([]);
  const lastPointerY = React.useRef<number | null>(null);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = React.useState(sound);

  React.useEffect(() => {
    setSoundEnabled(sound);
  }, [sound]);

  React.useEffect(() => {
    statesRef.current = Array.from({ length: count }, () => ({
      amp: 0,
      vel: 0,
      pluckX: 0.5,
      energy: 0,
    }));
  }, [count]);

  const playPluckTone = React.useCallback(
    (idx: number, velocity: number) => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(CHORD_FREQS[idx % CHORD_FREQS.length], ctx.currentTime);
        const vol = Math.min(0.12, Math.max(0.02, Math.abs(velocity) * 0.004));
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.15);
      } catch {
        // Ignore audio errors if blocked
      }
    },
    [soundEnabled]
  );

  React.useEffect(() => {
    const el = containerRef.current;
    const cv = canvasRef.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let lastTime = performance.now();

    const resize = () => {
      const rect = el.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const render = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, w, h);

      const states = statesRef.current;
      const padX = 24;
      const usableW = Math.max(40, w - padX * 2);

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        // Damped harmonic spring equation
        const force = -tension * s.amp - damping * s.vel;
        s.vel += force * dt;
        s.amp += s.vel * dt;
        s.energy = Math.min(1, Math.abs(s.amp) / 28);

        const baseY = ((i + 1) / (states.length + 1)) * h;
        const px = padX + s.pluckX * usableW;

        // End pegs
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.arc(padX, baseY, 3, 0, Math.PI * 2);
        ctx.arc(w - padX, baseY, 3, 0, Math.PI * 2);
        ctx.fill();

        // Glow pass when vibrating
        if (glow > 0 && Math.abs(s.amp) > 0.2) {
          ctx.save();
          ctx.strokeStyle = strokeColor;
          ctx.globalAlpha = Math.min(0.7, glow * (0.25 + s.energy * 0.75));
          ctx.lineWidth = 4 + s.energy * 6;
          ctx.filter = "blur(6px)";
          ctx.beginPath();
          ctx.moveTo(padX, baseY);
          ctx.quadraticCurveTo(px, baseY + s.amp * 2, w - padX, baseY);
          ctx.stroke();
          ctx.restore();
        }

        // Crisp core string
        ctx.save();
        ctx.strokeStyle = Math.abs(s.amp) > 0.4 ? strokeColor : "rgba(255,255,255,0.22)";
        ctx.lineWidth = variant === "neon" ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, baseY);
        ctx.quadraticCurveTo(px, baseY + s.amp * 2, w - padX, baseY);
        ctx.stroke();
        ctx.restore();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [count, tension, damping, glow, strokeColor, variant]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const prevY = lastPointerY.current ?? y;
    lastPointerY.current = y;

    const padX = 24;
    const xRatio = Math.max(0.15, Math.min(0.85, (x - padX) / Math.max(40, rect.width - padX * 2)));
    const states = statesRef.current;

    for (let i = 0; i < states.length; i++) {
      const baseY = ((i + 1) / (states.length + 1)) * rect.height;
      const crossedDown = prevY <= baseY && y >= baseY;
      const crossedUp = prevY >= baseY && y <= baseY;
      if (crossedDown || crossedUp) {
        const dir = crossedDown ? 1 : -1;
        const speed = Math.min(42, Math.max(14, Math.abs(y - prevY) * 2.2));
        states[i].pluckX = xRatio;
        states[i].vel += dir * speed * 14;
        playPluckTone(i, speed);
      }
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const padX = 24;
    const xRatio = Math.max(0.15, Math.min(0.85, (x - padX) / Math.max(40, rect.width - padX * 2)));
    statesRef.current.forEach((s, i) => {
      s.pluckX = xRatio;
      s.vel += (i % 2 === 0 ? 1 : -1) * 320;
      playPluckTone(i, 22);
    });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        lastPointerY.current = null;
      }}
      onClick={handleClick}
      className={cn(
        "relative w-full h-36 rounded-2xl border border-white/10 bg-[#090a0d] overflow-hidden cursor-crosshair select-none",
        className
      )}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      {label ? (
        <span className="relative z-10 inline-block px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-500 pointer-events-none">
          {label}
        </span>
      ) : null}
    </div>
  );
}

export default HarmonicString;
