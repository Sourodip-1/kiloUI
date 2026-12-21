"use client";

import * as React from "react";

export type PullCordFinish = "brass" | "graphite";

export interface PullCordProps {
  /** Metallic hardware finish for canopy, chain, and fob. */
  finish?: PullCordFinish;
  /** Uncontrolled initial lit state. */
  defaultOn?: boolean;
  /** Controlled lit state. */
  isOn?: boolean;
  /** Callback fired when pulled or tapped. */
  onToggle?: (on: boolean) => void;
  /** Enable lightweight synthesized brass pull-chain SFX. */
  soundEnabled?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

interface CordNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

const CORD_NODES = 9;
const CORD_SEG_LEN = 14.5;
const CORD_ANCHOR_X = 110;
const CORD_ANCHOR_Y = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function createInitialCordNodes(): CordNode[] {
  return Array.from({ length: CORD_NODES }, (_, i) => {
    const x = CORD_ANCHOR_X;
    const y = CORD_ANCHOR_Y + i * CORD_SEG_LEN;
    return { x, y, ox: x, oy: y };
  });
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

function playCordSound(enabled: boolean, on: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const pitch = on ? 1420 : 980;
    [0, 0.022].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? "square" : "triangle";
      osc.frequency.setValueAtTime(pitch * (i === 0 ? 1 : 0.72), now + offset);
      osc.frequency.exponentialRampToValueAtTime(220, now + offset + 0.024);
      gain.gain.setValueAtTime(i === 0 ? 0.04 : 0.065, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.035);
    });
  } catch {
    // Ignore blocked audio contexts
  }
}

/**
 * Minimal 9-node Verlet pendulum pull-cord switch with idle RAF sleep,
 * IntersectionObserver pausing, and optional brass/graphite finishes.
 */
export function PullCord({
  finish = "brass",
  defaultOn = true,
  isOn: isOnProp,
  onToggle,
  soundEnabled = true,
  className = "",
}: PullCordProps) {
  const [internalOn, setInternalOn] = React.useState(defaultOn);
  const isOn = isOnProp !== undefined ? isOnProp : internalOn;

  const setLit = React.useCallback(
    (nextVal: boolean) => {
      if (isOnProp === undefined) setInternalOn(nextVal);
      onToggle?.(nextVal);
    },
    [isOnProp, onToggle]
  );

  const rootRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const nodesRef = React.useRef<CordNode[]>(createInitialCordNodes());
  const dragRef = React.useRef<{
    id: number;
    startClientX: number;
    startClientY: number;
    targetX: number;
    targetY: number;
    triggered: boolean;
  } | null>(null);
  const isOnRef = React.useRef(isOn);
  const soundRef = React.useRef(soundEnabled);
  const visibleRef = React.useRef(true);
  const rafRef = React.useRef<number>(0);
  const lastRef = React.useRef<number>(0);
  const settledFramesRef = React.useRef<number>(0);

  const [renderNodes, setRenderNodes] = React.useState<
    Array<{ x: number; y: number }>
  >(() => createInitialCordNodes().map((n) => ({ x: n.x, y: n.y })));
  const uid = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    isOnRef.current = isOn;
  }, [isOn]);

  React.useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const toSvgCoords = React.useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) {
      return {
        x: CORD_ANCHOR_X,
        y: CORD_ANCHOR_Y + (CORD_NODES - 1) * CORD_SEG_LEN,
      };
    }
    const rect = svg.getBoundingClientRect();
    const scaleX = 220 / Math.max(1, rect.width);
    const scaleY = 260 / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const stepPhysics = React.useCallback((now: number) => {
    if (!visibleRef.current) {
      rafRef.current = 0;
      return;
    }

    const dt = clamp((now - lastRef.current) / 1000, 0.001, 0.032);
    lastRef.current = now;

    const nodes = nodesRef.current;
    const gravity = 1280 * dt * dt;
    const damping = 0.985;
    let maxDisp = 0;

    for (let i = 1; i < nodes.length; i++) {
      if (dragRef.current && i === nodes.length - 1) continue;
      const n = nodes[i];
      const vx = (n.x - n.ox) * damping;
      const vy = (n.y - n.oy) * damping;
      n.ox = n.x;
      n.oy = n.y;
      n.x += vx;
      n.y += vy + gravity;
    }

    nodes[0].x = CORD_ANCHOR_X;
    nodes[0].y = CORD_ANCHOR_Y;

    const activeDrag = dragRef.current;
    const restLen = CORD_SEG_LEN;
    const effectiveSegLen = activeDrag
      ? clamp(
          Math.hypot(
            activeDrag.targetX - CORD_ANCHOR_X,
            activeDrag.targetY - CORD_ANCHOR_Y
          ) /
            (CORD_NODES - 1),
          restLen * 0.95,
          restLen * 1.48
        )
      : restLen;

    for (let iter = 0; iter < 10; iter++) {
      nodes[0].x = CORD_ANCHOR_X;
      nodes[0].y = CORD_ANCHOR_Y;

      if (activeDrag) {
        const tip = nodes[nodes.length - 1];
        tip.x = activeDrag.targetX;
        tip.y = activeDrag.targetY;
      }

      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - effectiveSegLen) / d;

        const pinA = i === 0;
        const pinB = Boolean(activeDrag && i + 1 === nodes.length - 1);

        if (!pinA && !pinB) {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        } else if (pinA && !pinB) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else if (!pinA && pinB) {
          a.x += dx * diff;
          a.y += dy * diff;
        }
      }
    }

    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i];
      const disp = Math.abs(n.x - n.ox) + Math.abs(n.y - n.oy);
      if (disp > maxDisp) maxDisp = disp;
    }

    setRenderNodes(nodes.map((n) => ({ x: n.x, y: n.y })));

    if (!activeDrag && maxDisp < 0.015) {
      settledFramesRef.current += 1;
      if (settledFramesRef.current >= 20) {
        rafRef.current = 0;
        return;
      }
    } else {
      settledFramesRef.current = 0;
    }

    rafRef.current = requestAnimationFrame(stepPhysics);
  }, []);

  const wake = React.useCallback(() => {
    settledFramesRef.current = 0;
    if (!rafRef.current && visibleRef.current) {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(stepPhysics);
    }
  }, [stepPhysics]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      wake();
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        visibleRef.current = isVisible;
        if (isVisible && settledFramesRef.current < 20) {
          wake();
        } else if (!isVisible && rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [wake]);

  React.useEffect(() => {
    const onWindowMove = (e: PointerEvent) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      const pt = toSvgCoords(e.clientX, e.clientY);
      const clampedX = clamp(pt.x, 32, 188);
      const clampedY = clamp(pt.y, 48, 212);
      const tip = nodesRef.current[nodesRef.current.length - 1];
      tip.ox = tip.x;
      tip.oy = tip.y;
      dragRef.current.targetX = clampedX;
      dragRef.current.targetY = clampedY;

      const restY = CORD_ANCHOR_Y + (CORD_NODES - 1) * CORD_SEG_LEN;
      if (!dragRef.current.triggered && clampedY - restY >= 24) {
        dragRef.current.triggered = true;
        const nextVal = !isOnRef.current;
        playCordSound(soundRef.current, nextVal);
        setLit(nextVal);
      }
      wake();
    };

    const onWindowUp = (e: PointerEvent) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      const d = dragRef.current;
      dragRef.current = null;
      const moved = Math.hypot(
        e.clientX - d.startClientX,
        e.clientY - d.startClientY
      );
      if (!d.triggered && moved < 9) {
        const nextVal = !isOnRef.current;
        playCordSound(soundRef.current, nextVal);
        setLit(nextVal);
        const tip = nodesRef.current[nodesRef.current.length - 1];
        tip.oy = tip.y - 6;
        tip.ox = tip.x + (Math.random() > 0.5 ? -3 : 3);
      }
      wake();
    };

    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    return () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }, [setLit, toSvgCoords, wake]);

  const handleFobDown = React.useCallback(
    (e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      const pt = toSvgCoords(e.clientX, e.clientY);
      dragRef.current = {
        id: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        targetX: clamp(pt.x, 32, 188),
        targetY: clamp(pt.y, 48, 212),
        triggered: false,
      };
      wake();
    },
    [toSvgCoords, wake]
  );

  const nodes = renderNodes;
  const end = nodes[nodes.length - 1];
  const prev = nodes[nodes.length - 2];
  const fobAngleDeg = (Math.atan2(end.x - prev.x, end.y - prev.y) * -180) / Math.PI;

  let pathD = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
  for (let i = 1; i < nodes.length - 1; i++) {
    const midX = (nodes[i].x + nodes[i + 1].x) / 2;
    const midY = (nodes[i].y + nodes[i + 1].y) / 2;
    pathD += ` Q ${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  pathD += ` L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;

  const isBrass = finish === "brass";
  const fobGradId = `pc-fob-${uid}`;
  const canopyBg = isBrass
    ? isOn
      ? "linear-gradient(90deg, #7d5d28 0%, #ead196 50%, #735422 100%)"
      : "linear-gradient(90deg, #3c3120 0%, #6d5a3b 50%, #2d2518 100%)"
    : isOn
      ? "linear-gradient(90deg, #52525b 0%, #d4d4d8 50%, #3f3f46 100%)"
      : "linear-gradient(90deg, #27272c 0%, #52525b 50%, #18181b 100%)";

  return (
    <div
      ref={rootRef}
      className={`relative flex h-full min-h-[296px] w-full select-none flex-col items-center justify-between overflow-hidden rounded-2xl border transition-colors duration-500 ${className}`}
      style={{
        background: isOn
          ? "linear-gradient(180deg, #f6f1e6 0%, #ece3cf 100%)"
          : "linear-gradient(180deg, #0e0f12 0%, #090a0d 100%)",
        borderColor: isOn
          ? "rgba(24,20,14,0.12)"
          : "rgba(255,255,255,0.08)",
        color: isOn ? "#262017" : "#d4d4d8",
      }}
    >
      {/* Soft single overhead warmth when illuminated */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isOn ? 1 : 0,
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(251,218,148,0.34) 0%, transparent 72%)",
        }}
      />

      {/* Ceiling Canopy & Recessed Diffuser */}
      <div className="relative z-10 flex flex-col items-center">
        <div
          className="h-2.5 w-16 rounded-b-[4px] transition-colors duration-500"
          style={{ background: canopyBg }}
        />
        <div
          className="h-2 w-9 rounded-b-full transition-colors duration-500"
          style={{
            background: isOn ? "#fffaf0" : "#27272a",
            borderBottom: isOn
              ? "1px solid rgba(180,140,70,0.35)"
              : "1px solid rgba(255,255,255,0.06)",
          }}
        />
      </div>

      {/* Verlet Physics Chain & Acorn Fob */}
      <svg
        ref={svgRef}
        viewBox="0 0 220 260"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={fobGradId} x1="0" y1="0" x2="1" y2="0">
            {isBrass ? (
              <>
                <stop offset="0%" stopColor="#856124" />
                <stop offset="32%" stopColor="#f0d99f" />
                <stop offset="68%" stopColor="#c69646" />
                <stop offset="100%" stopColor="#614416" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#3f3f46" />
                <stop offset="35%" stopColor="#d4d4d8" />
                <stop offset="72%" stopColor="#71717a" />
                <stop offset="100%" stopColor="#27272a" />
              </>
            )}
          </linearGradient>
        </defs>

        <path
          d={pathD}
          fill="none"
          stroke={isOn ? "rgba(92,68,30,0.14)" : "rgba(0,0,0,0.4)"}
          strokeWidth="3"
          strokeLinecap="round"
          transform="translate(6, 2)"
        />
        <path
          d={pathD}
          fill="none"
          stroke={isBrass ? (isOn ? "#7a5c2c" : "#6b5a3c") : isOn ? "#52525b" : "#52525b"}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {nodes.slice(1, -1).map((n, idx) => (
          <g key={idx}>
            <circle
              cx={n.x}
              cy={n.y}
              r="2.7"
              fill={isBrass ? "#c49647" : "#71717a"}
            />
            <circle
              cx={n.x - 0.8}
              cy={n.y - 0.8}
              r="0.85"
              fill="rgba(255,255,255,0.6)"
            />
          </g>
        ))}

        <g
          role="button"
          tabIndex={0}
          aria-label={isOn ? "Pull cord to turn off" : "Pull cord to turn on"}
          transform={`translate(${end.x.toFixed(1)}, ${end.y.toFixed(1)}) rotate(${fobAngleDeg.toFixed(1)})`}
          className="pointer-events-auto cursor-grab focus:outline-none active:cursor-grabbing"
          style={{ touchAction: "none" }}
          onPointerDown={handleFobDown}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const nextVal = !isOnRef.current;
              playCordSound(soundRef.current, nextVal);
              setLit(nextVal);
              const tip = nodesRef.current[nodesRef.current.length - 1];
              tip.oy = tip.y - 6;
              wake();
            }
          }}
        >
          <circle cx="0" cy="16" r="34" fill="transparent" />
          <rect
            x="-9"
            y="4"
            width="18"
            height="32"
            rx="9"
            fill={isOn ? "rgba(92,62,20,0.16)" : "rgba(0,0,0,0.45)"}
            transform="translate(4, 4)"
          />
          <rect
            x="-4.5"
            y="-3"
            width="9"
            height="7"
            rx="2"
            fill={isBrass ? "#7d5d28" : "#3f3f46"}
          />
          <rect
            x="-9"
            y="3"
            width="18"
            height="31"
            rx="9"
            fill={`url(#${fobGradId})`}
          />
          <line x1="-7.5" y1="15" x2="7.5" y2="15" stroke="rgba(0,0,0,0.18)" strokeWidth="0.9" />
          <line x1="-7.5" y1="19" x2="7.5" y2="19" stroke="rgba(0,0,0,0.18)" strokeWidth="0.9" />
          <line x1="-7.5" y1="23" x2="7.5" y2="23" stroke="rgba(0,0,0,0.18)" strokeWidth="0.9" />
          <rect
            x="-4.5"
            y="7"
            width="2.2"
            height="21"
            rx="1.1"
            fill="rgba(255,255,255,0.42)"
          />
        </g>
      </svg>

      {/* Minimal Status Label */}
      <div className="pointer-events-none relative z-10 pb-5 text-center">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.24em] opacity-70">
          {isOn ? "2700K · ON" : "STANDBY"}
        </span>
        <p className="mt-1 font-mono text-[10px] opacity-40">
          Pull or tap · Flick to swing
        </p>
      </div>
    </div>
  );
}

export default PullCord;
