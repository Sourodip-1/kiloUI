"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RotateCcw, Sun, Moon, Grid, Check } from "lucide-react";

/**
 * ============================================================================
 * AgenticSwarm — Editorial DOM-Measured Cursor Swarm Engine
 *
 * Reusable Architecture:
 *   <AgenticSwarm>  — Single 60fps requestAnimationFrame engine measuring live
 *                     DOM bounding boxes via getBoundingClientRect() relative
 *                     to the stage container.
 *   <SwarmSlot>     — Always occupies its exact final layout geometry in the
 *                     DOM (opacity: 0 when hidden) so cursor coordinates and
 *                     drag boxes align pixel-for-pixel.
 * ============================================================================
 */

// ------------------------------------------------------------------ Types

export type AgentId = "architect" | "typesetter" | "stylist" | "data" | "verifier";
export type SwarmPresetId = "hero" | "pricing" | "analytics";
export type SwarmStepAction = "style" | "type" | "data";

export interface SwarmStep {
  id: string;
  label: string;
  action?: SwarmStepAction;
  dragMs?: number;
  stagger?: number;
}

export type SwarmSlotStage = "hidden" | "dragging" | "wireframe" | "hydrating" | "verified";

export interface SwarmSlotState {
  stage: SwarmSlotStage;
  variant: number;
  verifyFlash: boolean;
  refining: boolean;
}

export interface SwarmSlotRenderProps {
  stage: SwarmSlotStage;
  variant: number;
  isHydrating: boolean;
}

export interface SwarmSlotProps {
  id: string;
  label: string;
  className?: string;
  children: React.ReactNode | ((props: SwarmSlotRenderProps) => React.ReactNode);
}

export interface AgenticSwarmProps {
  presetKey: string;
  sequence: SwarmStep[];
  speed?: number;
  guides?: boolean;
  dark?: boolean;
  reducedMotion?: boolean;
  replayNonce?: number;
  children: React.ReactNode;
}

export interface AgenticSwarmStudioProps {
  preset?: SwarmPresetId;
  speed?: number;
  guides?: boolean;
  dark?: boolean;
  showToolbar?: boolean;
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RegisteredSlot {
  el: HTMLDivElement;
  label: string;
}

interface CursorMotionState {
  x: number;
  y: number;
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  startTime: number;
  duration: number;
  mode: "idle" | "move" | "drag";
  dragOrigin: Point;
  home: Point;
}

interface SwarmContextValue {
  slots: Record<string, SwarmSlotState>;
  guides: boolean;
  dark: boolean;
  isBuilding: boolean;
  registerSlot: (id: string, meta: RegisteredSlot) => void;
  unregisterSlot: (id: string) => void;
  refineSlot: (id: string) => void;
}

interface AgentConfig {
  id: AgentId;
  name: string;
  color: string;
  home: { rx: number; ry: number };
}

// ------------------------------------------------------------------ Agents

const AGENTS: AgentConfig[] = [
  { id: "architect", name: "Architect", color: "#2563eb", home: { rx: 0.03, ry: 0.12 } },
  { id: "typesetter", name: "Typesetter", color: "#d97706", home: { rx: 0.92, ry: 0.14 } },
  { id: "stylist", name: "Stylist", color: "#7c3aed", home: { rx: 0.03, ry: 0.86 } },
  { id: "data", name: "Data", color: "#0d9488", home: { rx: 0.92, ry: 0.84 } },
  { id: "verifier", name: "Verifier", color: "#16a34a", home: { rx: 0.5, ry: 0.04 } },
];

const AGENT_MAP = Object.fromEntries(AGENTS.map((a) => [a.id, a])) as Record<AgentId, AgentConfig>;

const PRESETS: Array<{ id: SwarmPresetId; label: string }> = [
  { id: "hero", label: "Editorial Hero" },
  { id: "pricing", label: "Pricing Table" },
  { id: "analytics", label: "Analytics Card" },
];

const SPEEDS = [
  { value: 0.7, label: "0.7×" },
  { value: 1, label: "1×" },
  { value: 1.5, label: "1.5×" },
];

// ------------------------------------------------------------------ Math

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

function cubicBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

// -------------------------------------------------------- Tool Cursor SVGs
// Every SVG is positioned so its exact functional hotspot sits at (0, 0).

function AgentCursorGraphic({ agentId, color }: { agentId: AgentId; color: string }) {
  if (agentId === "architect") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="-10 -10 20 20"
        fill="none"
        style={{ position: "absolute", left: -10, top: -10, overflow: "visible" }}
      >
        <line x1="-8" y1="0" x2="-2.5" y2="0" stroke={color} strokeWidth="1.5" />
        <line x1="2.5" y1="0" x2="8" y2="0" stroke={color} strokeWidth="1.5" />
        <line x1="0" y1="-8" x2="0" y2="-2.5" stroke={color} strokeWidth="1.5" />
        <line x1="0" y1="2.5" x2="0" y2="8" stroke={color} strokeWidth="1.5" />
        <circle cx="0" cy="0" r="1.2" fill={color} />
      </svg>
    );
  }

  if (agentId === "typesetter") {
    return (
      <svg
        width="16"
        height="22"
        viewBox="-8 -11 16 22"
        fill="none"
        style={{ position: "absolute", left: -8, top: -11, overflow: "visible" }}
      >
        <line x1="-4.5" y1="-9" x2="4.5" y2="-9" stroke={color} strokeWidth="1.5" strokeLinecap="square" />
        <line x1="0" y1="-9" x2="0" y2="9" stroke={color} strokeWidth="1.5" />
        <line x1="-4.5" y1="9" x2="4.5" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="square" />
      </svg>
    );
  }

  if (agentId === "stylist") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <path
          d="M0.5 0.5L12.5 5.2L8.8 8.8L5.2 12.5L0.5 0.5Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="1"
          strokeLinejoin="miter"
        />
        <line x1="0.5" y1="0.5" x2="6.4" y2="6.4" stroke="#ffffff" strokeWidth="1" />
        <circle cx="6.6" cy="6.6" r="1.1" fill="#ffffff" />
      </svg>
    );
  }

  if (agentId === "data") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="-9 -9 18 18"
        fill="none"
        style={{ position: "absolute", left: -9, top: -9, overflow: "visible" }}
      >
        <polygon
          points="0,-6 6,0 0,6 -6,0"
          fill="#ffffff"
          stroke={color}
          strokeWidth="1.5"
        />
        <circle cx="0" cy="0" r="1.4" fill={color} />
      </svg>
    );
  }

  return (
    <svg
      width="22"
      height="16"
      viewBox="-11 -8 22 16"
      fill="none"
      style={{ position: "absolute", left: -11, top: -8, overflow: "visible" }}
    >
      <path
        d="M-9.5 0C-6.8 -4.6 -3.2 -6.2 0 -6.2C3.2 -6.2 6.8 -4.6 9.5 0C6.8 4.6 3.2 6.2 0 6.2C-3.2 6.2 -6.8 4.6 -9.5 0Z"
        fill="#ffffff"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="0" r="2.6" fill={color} />
    </svg>
  );
}

// ------------------------------------------------------------ Swarm Context

const SwarmContext = createContext<SwarmContextValue | null>(null);

function StreamText({
  text,
  active,
  instant,
  caretColor = "#d97706",
  speed = 1,
  className = "",
}: {
  text: string;
  active: boolean;
  instant: boolean;
  caretColor?: string;
  speed?: number;
  className?: string;
}) {
  const [count, setCount] = useState(instant ? text.length : 0);

  useEffect(() => {
    if (instant) {
      setCount(text.length);
      return;
    }
    if (!active) {
      setCount(0);
      return;
    }
    setCount(0);
    let idx = 0;
    const stepMs = Math.max(10, Math.round(18 / speed));
    const timer = setInterval(() => {
      idx += Math.max(1, Math.ceil(text.length / 26));
      if (idx >= text.length) {
        setCount(text.length);
        clearInterval(timer);
      } else {
        setCount(idx);
      }
    }, stepMs);
    return () => clearInterval(timer);
  }, [text, active, instant, speed]);

  const done = count >= text.length;
  return (
    <span className={className}>
      {text.slice(0, count)}
      {active && !done && (
        <span
          aria-hidden="true"
          className="ml-[1px] inline-block h-[0.92em] w-[1.5px] align-middle"
          style={{ backgroundColor: caretColor }}
        />
      )}
    </span>
  );
}

/**
 * Reusable <SwarmSlot> wrapper.
 * Always occupies its exact final layout geometry in the DOM so
 * getBoundingClientRect() is 100% identical before, during, and after build.
 */
export function SwarmSlot({
  id,
  label,
  className = "",
  children,
}: SwarmSlotProps) {
  const ctx = useContext(SwarmContext);
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ctx || !elRef.current) return;
    ctx.registerSlot(id, { el: elRef.current, label });
    return () => ctx.unregisterSlot(id);
  }, [ctx, id, label]);

  const slot: SwarmSlotState = ctx?.slots[id] || {
    stage: "verified",
    variant: 0,
    verifyFlash: false,
    refining: false,
  };
  const { stage, variant, verifyFlash, refining } = slot;
  const guides = ctx?.guides ?? true;
  const dark = ctx?.dark ?? false;
  const canRefine = stage === "verified" && !ctx?.isBuilding;

  const isWireframe = stage === "wireframe";
  const isHydrating = stage === "hydrating" || stage === "verified";

  return (
    <div
      ref={elRef}
      onClick={() => {
        if (canRefine && ctx) ctx.refineSlot(id);
      }}
      role={canRefine ? "button" : undefined}
      tabIndex={canRefine ? 0 : undefined}
      onKeyDown={(e) => {
        if (canRefine && ctx && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          ctx.refineSlot(id);
        }
      }}
      title={canRefine ? `Click to refine ${label}` : undefined}
      className={`group relative ${className} ${canRefine ? "cursor-pointer" : ""}`}
    >
      {/* Real UI element: always rendered at final dimensions */}
      <div
        className={`transition-opacity duration-300 ease-out ${
          isHydrating ? "opacity-100" : "opacity-0 pointer-events-none select-none"
        }`}
      >
        {typeof children === "function"
          ? children({ stage, variant, isHydrating })
          : children}
      </div>

      {/* Stage 2: Exact 1px dashed wireframe outline matching DOM bounds pixel-for-pixel */}
      {isWireframe && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[4px] border border-dashed"
          style={{
            borderColor: dark ? "rgba(244,244,245,0.28)" : "rgba(20,20,22,0.28)",
          }}
        >
          <span
            className={`absolute top-1.5 left-2 font-mono text-[10px] tracking-tight ${
              dark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            {label}
          </span>
        </div>
      )}

      {/* Optional architectural guide overlay */}
      {guides && isHydrating && !verifyFlash && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[4px] border border-dashed transition-opacity duration-200 ${
            refining
              ? "opacity-100"
              : canRefine
              ? "opacity-35 group-hover:opacity-90"
              : "opacity-35"
          }`}
          style={{
            borderColor: refining
              ? "#7c3aed"
              : dark
              ? "rgba(244,244,245,0.18)"
              : "rgba(20,20,22,0.18)",
          }}
        >
          <span
            className={`absolute -top-2.5 left-2 px-1 font-mono text-[9px] uppercase tracking-wider ${
              dark ? "bg-[#0b0b0c] text-zinc-400" : "bg-[#f8f8f6] text-zinc-500"
            }`}
          >
            {label}
          </span>
        </div>
      )}

      {/* Stage 4: Crisp 1px verification border flash that fades out cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[4px] border transition-opacity duration-500"
        style={{
          borderColor: "#16a34a",
          opacity: verifyFlash ? 1 : 0,
        }}
      />
    </div>
  );
}

// ------------------------------------------------------------ Swarm Engine

export function AgenticSwarm({
  presetKey,
  sequence,
  speed = 1,
  guides = true,
  dark = false,
  reducedMotion = false,
  replayNonce = 0,
  children,
}: AgenticSwarmProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const registryRef = useRef<Record<string, RegisteredSlot>>({});
  const rectsRef = useRef<Record<string, SlotRect>>({});
  const cursorRefs = useRef<Record<AgentId, HTMLDivElement | null>>({
    architect: null,
    typesetter: null,
    stylist: null,
    data: null,
    verifier: null,
  });
  const dragBoxRef = useRef<HTMLDivElement | null>(null);
  const dragDimRef = useRef<HTMLSpanElement | null>(null);

  const [slots, setSlots] = useState<Record<string, SwarmSlotState>>({});
  const [isBuilding, setIsBuilding] = useState(true);

  const speedRef = useRef(speed);
  speedRef.current = speed;

  // Mutable 60fps cursor state (zero React re-renders per frame)
  const animRef = useRef<{
    cursors: Record<AgentId, CursorMotionState>;
    timers: Array<ReturnType<typeof setTimeout>>;
    runId: number;
  }>({
    cursors: Object.fromEntries(
      AGENTS.map((a) => [
        a.id,
        {
          x: 24,
          y: 24,
          p0: { x: 24, y: 24 },
          p1: { x: 24, y: 24 },
          p2: { x: 24, y: 24 },
          p3: { x: 24, y: 24 },
          startTime: 0,
          duration: 0,
          mode: "idle",
          dragOrigin: { x: 0, y: 0 },
          home: { x: 24, y: 24 },
        },
      ])
    ) as Record<AgentId, CursorMotionState>,
    timers: [],
    runId: 0,
  });

  const registerSlot = useCallback((id: string, meta: RegisteredSlot) => {
    registryRef.current[id] = meta;
  }, []);

  const unregisterSlot = useCallback((id: string) => {
    delete registryRef.current[id];
  }, []);

  // Measure every registered slot's exact rect relative to stageRef (compensating for any CSS transform scale)
  const measureAllSlots = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const scaleX = stage.offsetWidth > 0 && sr.width > 0 ? sr.width / stage.offsetWidth : 1;
    const scaleY = stage.offsetHeight > 0 && sr.height > 0 ? sr.height / stage.offsetHeight : 1;
    const next: Record<string, SlotRect> = {};
    Object.entries(registryRef.current).forEach(([id, entry]) => {
      if (!entry?.el) return;
      const er = entry.el.getBoundingClientRect();
      next[id] = {
        x: (er.left - sr.left) / scaleX,
        y: (er.top - sr.top) / scaleY,
        w: er.width / scaleX,
        h: er.height / scaleY,
      };
    });
    rectsRef.current = next;
  }, []);

  const getRect = useCallback((id: string): SlotRect | null => {
    const stage = stageRef.current;
    const entry = registryRef.current[id];
    if (!stage || !entry?.el) return rectsRef.current[id] || null;
    const sr = stage.getBoundingClientRect();
    const scaleX = stage.offsetWidth > 0 && sr.width > 0 ? sr.width / stage.offsetWidth : 1;
    const scaleY = stage.offsetHeight > 0 && sr.height > 0 ? sr.height / stage.offsetHeight : 1;
    const er = entry.el.getBoundingClientRect();
    const rect: SlotRect = {
      x: (er.left - sr.left) / scaleX,
      y: (er.top - sr.top) / scaleY,
      w: er.width / scaleX,
      h: er.height / scaleY,
    };
    rectsRef.current[id] = rect;
    return rect;
  }, []);

  // Re-measure on any stage resize
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measureAllSlots());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [measureAllSlots]);

  const moveAgent = useCallback(
    (
      agentId: AgentId,
      toX: number,
      toY: number,
      durationMs: number,
      opts: { straight?: boolean; flip?: boolean; dragOrigin?: Point } = {}
    ) => {
      const c = animRef.current.cursors[agentId];
      if (!c) return;
      const now = performance.now();
      c.p0 = { x: c.x, y: c.y };
      c.p3 = { x: toX, y: toY };

      if (opts.straight) {
        c.p1 = { x: c.p0.x + (toX - c.p0.x) * 0.33, y: c.p0.y + (toY - c.p0.y) * 0.33 };
        c.p2 = { x: c.p0.x + (toX - c.p0.x) * 0.66, y: c.p0.y + (toY - c.p0.y) * 0.66 };
      } else {
        const dx = toX - c.p0.x;
        const dy = toY - c.p0.y;
        const dist = Math.hypot(dx, dy);
        const bend = clamp(dist * 0.16, 14, 64) * (opts.flip ? -1 : 1);
        const nx = dist > 1 ? -dy / dist : 0;
        const ny = dist > 1 ? dx / dist : 0;
        c.p1 = { x: c.p0.x + dx * 0.3 + nx * bend, y: c.p0.y + dy * 0.3 + ny * bend };
        c.p2 = { x: c.p0.x + dx * 0.7 + nx * bend, y: c.p0.y + dy * 0.7 + ny * bend };
      }

      c.startTime = now;
      c.duration = Math.max(70, durationMs / speedRef.current);
      c.mode = opts.dragOrigin ? "drag" : "move";
      if (opts.dragOrigin) {
        c.dragOrigin = opts.dragOrigin;
      } else if (agentId === "architect" && dragBoxRef.current) {
        dragBoxRef.current.style.opacity = "0";
      }
    },
    []
  );

  const hideDragBox = useCallback(() => {
    if (dragBoxRef.current) dragBoxRef.current.style.opacity = "0";
    const arch = animRef.current.cursors.architect;
    if (arch && arch.mode === "drag") {
      arch.mode = "idle";
    }
  }, []);

  // Single 60fps RAF loop updating cursor transforms + Architect drag box directly (paused when off-screen)
  useEffect(() => {
    const stage = stageRef.current;
    let raf = 0;
    let isInView = true;
    const paintedInit = new Set<AgentId>();

    const startLoop = () => {
      if (!raf && isInView) {
        raf = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!isInView) return;

      for (let i = 0; i < AGENTS.length; i++) {
        const agent = AGENTS[i];
        const c = animRef.current.cursors[agent.id];
        const el = cursorRefs.current[agent.id];
        if (!c || !el) continue;

        if (c.mode === "move" || c.mode === "drag") {
          const rawT = c.duration > 0 ? clamp((now - c.startTime) / c.duration, 0, 1) : 1;
          const t = c.mode === "drag" ? easeOutCubic(rawT) : easeInOutCubic(rawT);
          const pt = cubicBezier(c.p0, c.p1, c.p2, c.p3, t);
          c.x = pt.x;
          c.y = pt.y;

          if (c.mode === "drag" && agent.id === "architect" && dragBoxRef.current) {
            if (rawT < 1) {
              const left = Math.min(c.dragOrigin.x, c.x);
              const top = Math.min(c.dragOrigin.y, c.y);
              const w = Math.max(1, Math.abs(c.x - c.dragOrigin.x));
              const h = Math.max(1, Math.abs(c.y - c.dragOrigin.y));
              dragBoxRef.current.style.opacity = "1";
              dragBoxRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
              dragBoxRef.current.style.width = `${w}px`;
              dragBoxRef.current.style.height = `${h}px`;
              if (dragDimRef.current) {
                dragDimRef.current.textContent = `${Math.round(w)} × ${Math.round(h)}`;
              }
            } else {
              dragBoxRef.current.style.opacity = "0";
            }
          }

          if (rawT >= 1) {
            c.mode = "idle";
          }
          el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
          paintedInit.add(agent.id);
        } else if (!paintedInit.has(agent.id)) {
          el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
          paintedInit.add(agent.id);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    const io =
      stage && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              isInView = Boolean(entry?.isIntersecting);
              if (isInView) startLoop();
              else stopLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    if (stage && io) io.observe(stage);

    startLoop();
    return () => {
      stopLoop();
      io?.disconnect();
    };
  }, []);

  const schedule = useCallback((runId: number, delayMs: number, fn: () => void) => {
    const t = setTimeout(() => {
      if (animRef.current.runId !== runId) return;
      fn();
    }, Math.max(0, Math.round(delayMs / speedRef.current)));
    animRef.current.timers.push(t);
  }, []);

  const clearTimers = useCallback(() => {
    animRef.current.timers.forEach((t) => clearTimeout(t));
    animRef.current.timers = [];
  }, []);

  // Main build choreography
  useEffect(() => {
    clearTimers();
    const runId = ++animRef.current.runId;
    hideDragBox();

    if (reducedMotion) {
      const doneSlots: Record<string, SwarmSlotState> = {};
      sequence.forEach((s) => {
        doneSlots[s.id] = { stage: "verified", variant: 0, verifyFlash: false, refining: false };
      });
      setSlots(doneSlots);
      setIsBuilding(false);
      return;
    }

    const initSlots: Record<string, SwarmSlotState> = {};
    sequence.forEach((s) => {
      initSlots[s.id] = { stage: "hidden", variant: 0, verifyFlash: false, refining: false };
    });
    setSlots(initSlots);
    setIsBuilding(true);

    // Measure DOM layout right before starting the sequence
    measureAllSlots();
    const stage = stageRef.current;
    const sw = stage?.clientWidth || 960;
    const sh = stage?.clientHeight || 620;

    AGENTS.forEach((a) => {
      const c = animRef.current.cursors[a.id];
      c.x = clamp(a.home.rx * sw, 20, sw - 96);
      c.y = clamp(a.home.ry * sh, 20, sh - 36);
      c.home = { x: c.x, y: c.y };
      c.mode = "idle";
    });

    let tCursor = 180;

    sequence.forEach((step, idx) => {
      const { id, action = "style", dragMs = 380, stagger = 240 } = step;
      const startAt = tCursor;

      // 1. Architect flies to exact top-left (rect.x, rect.y)
      schedule(runId, startAt, () => {
        const r = getRect(id);
        if (!r) return;
        moveAgent("architect", r.x, r.y, 280, { flip: idx % 2 === 0 });
      });

      // 2. Architect drags cleanly to exact bottom-right (rect.x + rect.w, rect.y + rect.h)
      schedule(runId, startAt + 290, () => {
        const r = getRect(id);
        if (!r) return;
        setSlots((prev) => ({ ...prev, [id]: { ...prev[id], stage: "dragging" } }));
        moveAgent("architect", r.x + r.w, r.y + r.h, dragMs, {
          straight: true,
          dragOrigin: { x: r.x, y: r.y },
        });
      });

      // 3. Snap selection box into exact 1px dashed wireframe outline
      schedule(runId, startAt + 290 + dragMs + 25, () => {
        hideDragBox();
        setSlots((prev) => ({ ...prev, [id]: { ...prev[id], stage: "wireframe" } }));
      });

      // 4. Role-specific cursor hydrates the exact element
      const hydrateAt = startAt + 290 + dragMs + 110;
      schedule(runId, hydrateAt, () => {
        const r = getRect(id);
        if (!r) return;
        setSlots((prev) => ({ ...prev, [id]: { ...prev[id], stage: "hydrating" } }));

        if (action === "type") {
          const yMid = r.y + Math.min(r.h * 0.42, 56);
          moveAgent("typesetter", r.x + 24, yMid, 220);
          schedule(runId, 230, () => {
            moveAgent("typesetter", r.x + Math.min(r.w - 32, r.w * 0.72), yMid, 460, { straight: true });
          });
        } else if (action === "data") {
          const yLine = r.y + r.h * 0.56;
          moveAgent("data", r.x + 24, yLine, 220);
          schedule(runId, 230, () => {
            moveAgent("data", r.x + r.w - 24, r.y + r.h * 0.34, 480, { straight: true });
          });
        } else {
          moveAgent("stylist", r.x, r.y, 220);
          schedule(runId, 230, () => {
            moveAgent("stylist", r.x + r.w, r.y, 380, { straight: true });
          });
        }
      });

      tCursor += stagger + Math.round(dragMs * 0.65);
    });

    // 5. Verifier eye cursor scans smoothly left-to-right across each finished element
    const verifyStart = tCursor + 620;
    sequence.forEach((step, idx) => {
      const at = verifyStart + idx * 320;
      schedule(runId, at, () => {
        const r = getRect(step.id);
        if (!r) return;
        const scanY = r.y + r.h * 0.5;
        moveAgent("verifier", r.x + 14, scanY, 150);
        schedule(runId, 160, () => {
          moveAgent("verifier", r.x + r.w - 14, scanY, 180, { straight: true });
          setSlots((prev) => ({
            ...prev,
            [step.id]: { ...prev[step.id], stage: "verified", verifyFlash: true },
          }));
          schedule(runId, 540, () => {
            setSlots((prev) => ({
              ...prev,
              [step.id]: { ...prev[step.id], verifyFlash: false },
            }));
          });
        });
      });
    });

    // 6. Return all 5 cursors quietly to canvas margins
    const finishAt = verifyStart + sequence.length * 320 + 260;
    schedule(runId, finishAt, () => {
      const st = stageRef.current;
      const w = st?.clientWidth || 960;
      const h = st?.clientHeight || 620;
      AGENTS.forEach((a, i) => {
        moveAgent(
          a.id,
          clamp(a.home.rx * w, 20, w - 96),
          clamp(a.home.ry * h, 20, h - 36),
          440,
          { flip: i % 2 === 0 }
        );
      });
      setIsBuilding(false);
    });

    return () => clearTimers();
  }, [
    presetKey,
    sequence,
    replayNonce,
    reducedMotion,
    clearTimers,
    getRect,
    hideDragBox,
    measureAllSlots,
    moveAgent,
    schedule,
  ]);

  // Click-to-refine: dispatches Stylist/Typesetter + Verifier to refine that slot in place
  const refineSlot = useCallback(
    (id: string) => {
      if (isBuilding) return;
      const r = getRect(id);
      if (!r) return;
      const runId = animRef.current.runId;

      setSlots((prev) => ({ ...prev, [id]: { ...prev[id], refining: true } }));

      moveAgent("stylist", r.x, r.y, 220);
      moveAgent("typesetter", r.x + 24, r.y + r.h * 0.45, 240, { flip: true });

      schedule(runId, 250, () => {
        moveAgent("stylist", r.x + r.w, r.y, 280, { straight: true });
        moveAgent("typesetter", r.x + Math.min(r.w - 24, r.w * 0.65), r.y + r.h * 0.45, 280, {
          straight: true,
        });
        setSlots((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            variant: ((prev[id]?.variant ?? 0) + 1) % 3,
          },
        }));
      });

      schedule(runId, 560, () => {
        const scanY = r.y + r.h * 0.5;
        moveAgent("verifier", r.x + 14, scanY, 160);
        schedule(runId, 170, () => {
          moveAgent("verifier", r.x + r.w - 14, scanY, 180, { straight: true });
          setSlots((prev) => ({ ...prev, [id]: { ...prev[id], verifyFlash: true } }));
        });
      });

      schedule(runId, 980, () => {
        const st = stageRef.current;
        const w = st?.clientWidth || 960;
        const h = st?.clientHeight || 620;
        (["stylist", "typesetter", "verifier"] as AgentId[]).forEach((aid) => {
          const a = AGENT_MAP[aid];
          moveAgent(
            aid,
            clamp(a.home.rx * w, 20, w - 96),
            clamp(a.home.ry * h, 20, h - 36),
            380
          );
        });
        setSlots((prev) => ({
          ...prev,
          [id]: { ...prev[id], refining: false, verifyFlash: false },
        }));
      });
    },
    [isBuilding, getRect, moveAgent, schedule]
  );

  const ctxValue = useMemo<SwarmContextValue>(
    () => ({
      slots,
      guides,
      dark,
      isBuilding,
      registerSlot,
      unregisterSlot,
      refineSlot,
    }),
    [slots, guides, dark, isBuilding, registerSlot, unregisterSlot, refineSlot]
  );

  return (
    <SwarmContext.Provider value={ctxValue}>
      <div ref={stageRef} className="relative w-full">
        {children}

        {/* Architect's exact 1px solid drag selection box + 5px corner handles + W × H readout */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          <div
            ref={dragBoxRef}
            style={{
              opacity: 0,
              borderColor: "#2563eb",
              backgroundColor: "rgba(37, 99, 235, 0.04)",
              willChange: "transform, width, height",
            }}
            className="absolute top-0 left-0 border"
          >
            <span className="absolute -top-[3px] -left-[3px] h-[5px] w-[5px] border border-[#2563eb] bg-white" />
            <span className="absolute -top-[3px] -right-[3px] h-[5px] w-[5px] border border-[#2563eb] bg-white" />
            <span className="absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] border border-[#2563eb] bg-white" />
            <span className="absolute -bottom-[3px] -right-[3px] h-[5px] w-[5px] border border-[#2563eb] bg-white" />
            <span
              ref={dragDimRef}
              className="absolute -bottom-5 right-0 whitespace-nowrap rounded-[2px] bg-[#2563eb] px-1.5 py-0.5 font-mono text-[10px] leading-none text-white"
            >
              0 × 0
            </span>
          </div>
        </div>

        {/* 5 Specialized Tool Cursors */}
        {!reducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
            {AGENTS.map((agent) => (
              <div
                key={agent.id}
                ref={(el) => {
                  cursorRefs.current[agent.id] = el;
                }}
                style={{ willChange: "transform" }}
                className="absolute top-0 left-0"
              >
                <AgentCursorGraphic agentId={agent.id} color={agent.color} />
                <div
                  className="ml-3 mt-3 inline-block whitespace-nowrap rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] leading-none tracking-tight text-white"
                  style={{ backgroundColor: agent.color }}
                >
                  {agent.name}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SwarmContext.Provider>
  );
}

// ------------------------------------------------------ Preset 1: Editorial Hero

const HERO_SEQUENCE: SwarmStep[] = [
  { id: "hero-nav", label: "Navigation", action: "style", dragMs: 360, stagger: 210 },
  { id: "hero-main", label: "Display Hero", action: "type", dragMs: 420, stagger: 260 },
  { id: "hero-feat-1", label: "Typography", action: "style", dragMs: 340, stagger: 190 },
  { id: "hero-feat-2", label: "Layout", action: "style", dragMs: 340, stagger: 190 },
  { id: "hero-feat-3", label: "Motion", action: "style", dragMs: 340, stagger: 190 },
];

const HERO_HEADLINES = [
  "Interfaces built with quiet precision.",
  "Editorial software for deliberate teams.",
  "Clarity, structure, and measured craft.",
];

function EditorialHeroPreset({
  dark,
  speed,
  reducedMotion,
}: {
  dark: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const card = dark
    ? "border-[#232326] bg-[#111113] text-[#f4f4f5]"
    : "border-[#e4e4e7] bg-white text-[#141416]";
  const borderCol = dark ? "border-[#232326]" : "border-[#e4e4e7]";
  const muted = dark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-8 sm:px-6">
      {/* Top Navigation Bar */}
      <SwarmSlot id="hero-nav" label="Navigation">
        {() => (
          <nav className={`flex items-center justify-between rounded-[4px] border px-5 py-3.5 ${card}`}>
            <span className="text-sm font-semibold tracking-tight">Kilo</span>
            <div className={`hidden items-center gap-7 text-xs font-medium sm:flex ${muted}`}>
              <span>Index</span>
              <span>Docs</span>
              <span>Changelog</span>
            </div>
            <span className="text-xs font-medium">Sign in</span>
          </nav>
        )}
      </SwarmSlot>

      {/* Main Display Hero */}
      <SwarmSlot id="hero-main" label="Display Hero">
        {({ stage, variant, isHydrating }) => (
          <section className={`rounded-[4px] border px-6 py-12 sm:px-10 sm:py-16 ${card}`}>
            <h1 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
              <StreamText
                text={HERO_HEADLINES[variant % HERO_HEADLINES.length]}
                active={isHydrating}
                instant={reducedMotion || stage === "verified"}
                speed={speed}
              />
            </h1>
            <p className={`mt-4 max-w-xl text-sm leading-relaxed sm:text-base ${muted}`}>
              A disciplined layout system for product interfaces, documentation, and technical publishing.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-[3px] px-4 py-2 text-xs font-medium sm:text-sm ${
                  dark ? "bg-[#f4f4f5] text-[#0b0b0c]" : "bg-[#141416] text-white"
                }`}
              >
                Start building
              </span>
              <span
                className={`inline-block rounded-[3px] border px-4 py-2 text-xs font-medium sm:text-sm ${borderCol}`}
              >
                Read documentation
              </span>
            </div>
          </section>
        )}
      </SwarmSlot>

      {/* 3-Column Architectural Feature Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            id: "hero-feat-1",
            title: "Typography",
            body: "Optical sizing, balanced line heights, and tabular numerals calibrated for dense interfaces.",
          },
          {
            id: "hero-feat-2",
            title: "Layout",
            body: "Consistent 1px hairlines and predictable spacing scales that hold alignment at every breakpoint.",
          },
          {
            id: "hero-feat-3",
            title: "Motion",
            body: "Measured transitions with zero decorative noise, respecting system reduced-motion preferences.",
          },
        ].map((feat) => (
          <SwarmSlot key={feat.id} id={feat.id} label={feat.title}>
            {() => (
              <div className={`flex h-full flex-col justify-between rounded-[4px] border p-5 ${card}`}>
                <h2 className="text-sm font-semibold tracking-tight">{feat.title}</h2>
                <p className={`mt-2 text-xs leading-relaxed ${muted}`}>{feat.body}</p>
              </div>
            )}
          </SwarmSlot>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------ Preset 2: Pricing Table

const PRICING_SEQUENCE: SwarmStep[] = [
  { id: "price-head", label: "Header", action: "type", dragMs: 360, stagger: 210 },
  { id: "price-1", label: "Starter", action: "style", dragMs: 380, stagger: 200 },
  { id: "price-2", label: "Studio", action: "style", dragMs: 380, stagger: 200 },
  { id: "price-3", label: "Enterprise", action: "style", dragMs: 380, stagger: 200 },
];

function PricingTablePreset({
  dark,
  speed,
  reducedMotion,
}: {
  dark: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const card = dark
    ? "border-[#232326] bg-[#111113] text-[#f4f4f5]"
    : "border-[#e4e4e7] bg-white text-[#141416]";
  const borderCol = dark ? "border-[#232326]" : "border-[#e4e4e7]";
  const muted = dark ? "text-zinc-400" : "text-zinc-500";

  const plans = [
    {
      id: "price-1",
      name: "Starter",
      price: "$0",
      unit: "/month",
      desc: "For individual projects and technical prototypes.",
      features: ["Up to 3 active workspaces", "Standard grid primitives", "Community documentation"],
      cta: "Get started",
      primary: false,
    },
    {
      id: "price-2",
      name: "Studio",
      price: "$24",
      unit: "/month",
      desc: "For product teams shipping production software.",
      features: ["Unlimited workspaces", "Custom token export", "Versioned design history", "Priority email support"],
      cta: "Start Studio",
      primary: true,
    },
    {
      id: "price-3",
      name: "Enterprise",
      price: "Custom",
      unit: "",
      desc: "For organizations with strict security requirements.",
      features: ["SAML SSO & audit logs", "Dedicated infrastructure", "99.99% uptime SLA"],
      cta: "Contact sales",
      primary: false,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <SwarmSlot id="price-head" label="Header">
        {({ stage, isHydrating }) => (
          <div className="border-b pb-5" style={{ borderColor: dark ? "#232326" : "#e4e4e7" }}>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
              <StreamText
                text="Simple, predictable pricing."
                active={isHydrating}
                instant={reducedMotion || stage === "verified"}
                speed={speed}
              />
            </h2>
            <p className={`mt-1.5 text-sm ${muted}`}>
              Flat monthly rates with no per-request surprises.
            </p>
          </div>
        )}
      </SwarmSlot>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <SwarmSlot key={plan.id} id={plan.id} label={plan.name}>
            {() => (
              <div
                className={`flex h-full flex-col justify-between rounded-[4px] border p-6 ${card}`}
                style={
                  plan.primary
                    ? { borderColor: dark ? "#f4f4f5" : "#141416" }
                    : undefined
                }
              >
                <div>
                  <div className="text-sm font-semibold">{plan.name}</div>
                  <div className="mt-3 flex items-baseline gap-1 font-mono">
                    <span className="text-3xl font-semibold tracking-tight tabular-nums">{plan.price}</span>
                    {plan.unit && <span className={`text-xs ${muted}`}>{plan.unit}</span>}
                  </div>
                  <p className={`mt-2 text-xs leading-relaxed ${muted}`}>{plan.desc}</p>

                  <ul className={`mt-6 space-y-2.5 border-t pt-5 text-xs ${borderCol}`}>
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`mt-7 rounded-[3px] py-2 text-center text-xs font-medium ${
                    plan.primary
                      ? dark
                        ? "bg-[#f4f4f5] text-[#0b0b0c]"
                        : "bg-[#141416] text-white"
                      : `border ${borderCol}`
                  }`}
                >
                  {plan.cta}
                </div>
              </div>
            )}
          </SwarmSlot>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------ Preset 3: Analytics Card

const ANALYTICS_SEQUENCE: SwarmStep[] = [
  { id: "an-head", label: "Card Header", action: "type", dragMs: 340, stagger: 200 },
  { id: "an-kpis", label: "KPI Row", action: "data", dragMs: 360, stagger: 210 },
  { id: "an-chart", label: "Latency Chart", action: "data", dragMs: 420, stagger: 240 },
  { id: "an-table", label: "Region Table", action: "style", dragMs: 380, stagger: 200 },
];

const CHART_PATHS = [
  "M 0 92 L 45 84 L 90 88 L 135 64 L 180 70 L 225 46 L 270 52 L 315 34 L 360 39 L 405 26 L 450 22",
  "M 0 86 L 45 78 L 90 72 L 135 76 L 180 54 L 225 48 L 270 40 L 315 44 L 360 30 L 405 24 L 450 18",
  "M 0 96 L 45 90 L 90 80 L 135 72 L 180 66 L 225 58 L 270 48 L 315 42 L 360 36 L 405 32 L 450 28",
];

function AnalyticsCardPreset({
  dark,
  speed,
  reducedMotion,
}: {
  dark: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const card = dark
    ? "border-[#232326] bg-[#111113] text-[#f4f4f5]"
    : "border-[#e4e4e7] bg-white text-[#141416]";
  const borderCol = dark ? "border-[#232326]" : "border-[#e4e4e7]";
  const muted = dark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8 sm:px-6">
      {/* Header */}
      <SwarmSlot id="an-head" label="Card Header">
        {({ stage, isHydrating }) => (
          <div className={`flex items-baseline justify-between rounded-[4px] border px-5 py-4 ${card}`}>
            <h2 className="text-base font-semibold tracking-tight">
              <StreamText
                text="Request Latency"
                active={isHydrating}
                instant={reducedMotion || stage === "verified"}
                speed={speed}
              />
            </h2>
            <span className={`font-mono text-xs tabular-nums ${muted}`}>Last 24h · UTC</span>
          </div>
        )}
      </SwarmSlot>

      {/* 3 Tabular-Nums KPI Cells */}
      <SwarmSlot id="an-kpis" label="KPI Row">
        {({ variant }) => {
          const p50 = variant === 1 ? "16ms" : variant === 2 ? "19ms" : "18ms";
          const p95 = variant === 1 ? "38ms" : variant === 2 ? "44ms" : "42ms";
          const up = variant === 1 ? "99.99%" : "99.98%";
          return (
            <div className={`grid grid-cols-3 divide-x rounded-[4px] border ${card} ${dark ? "divide-[#232326]" : "divide-[#e4e4e7]"}`}>
              {[
                { label: "p50", value: p50 },
                { label: "p95", value: p95 },
                { label: "Uptime", value: up },
              ].map((kpi) => (
                <div key={kpi.label} className="px-5 py-4">
                  <div className={`font-mono text-[11px] uppercase tracking-wider ${muted}`}>{kpi.label}</div>
                  <div className="mt-1 font-mono text-xl font-semibold tabular-nums sm:text-2xl">{kpi.value}</div>
                </div>
              ))}
            </div>
          );
        }}
      </SwarmSlot>

      {/* Self-Drawing SVG Line Chart */}
      <SwarmSlot id="an-chart" label="Latency Chart">
        {({ variant, isHydrating }) => (
          <div className={`rounded-[4px] border p-5 ${card}`}>
            <svg viewBox="0 0 450 116" className="h-32 w-full overflow-visible">
              {[24, 58, 92].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="450"
                  y2={y}
                  stroke={dark ? "#232326" : "#e4e4e7"}
                  strokeWidth="1"
                />
              ))}
              <path
                d={CHART_PATHS[variant % CHART_PATHS.length]}
                fill="none"
                stroke="#0d9488"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 540,
                  strokeDashoffset: isHydrating ? 0 : 540,
                  transition: "stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </svg>
          </div>
        )}
      </SwarmSlot>

      {/* 3-Row Region Breakdown Table */}
      <SwarmSlot id="an-table" label="Region Table">
        {() => (
          <div className={`rounded-[4px] border ${card}`}>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className={`border-b font-mono text-[10px] uppercase tracking-wider ${borderCol} ${muted}`}>
                  <th className="px-5 py-2.5 font-medium">Region</th>
                  <th className="px-5 py-2.5 font-medium text-right">p50</th>
                  <th className="px-5 py-2.5 font-medium text-right">p95</th>
                  <th className="px-5 py-2.5 font-medium text-right">Availability</th>
                </tr>
              </thead>
              <tbody className={`divide-y font-mono tabular-nums ${dark ? "divide-[#232326]" : "divide-[#e4e4e7]"}`}>
                {[
                  { region: "us-east-1", p50: "14ms", p95: "34ms", avail: "100.00%" },
                  { region: "eu-central-1", p50: "19ms", p95: "41ms", avail: "99.98%" },
                  { region: "ap-south-1", p50: "22ms", p95: "49ms", avail: "99.97%" },
                ].map((row) => (
                  <tr key={row.region}>
                    <td className="px-5 py-3 font-sans font-medium">{row.region}</td>
                    <td className={`px-5 py-3 text-right ${muted}`}>{row.p50}</td>
                    <td className={`px-5 py-3 text-right ${muted}`}>{row.p95}</td>
                    <td className="px-5 py-3 text-right">{row.avail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SwarmSlot>
    </div>
  );
}

// ------------------------------------------------------------ Main Studio App

export function AgenticSwarmStudio({
  preset = "hero",
  speed = 1,
  guides = true,
  dark = true,
  showToolbar = true,
  className = "",
}: AgenticSwarmStudioProps) {
  const [activePreset, setActivePreset] = useState<SwarmPresetId>(preset);
  const [activeSpeed, setActiveSpeed] = useState<number>(speed);
  const [activeGuides, setActiveGuides] = useState<boolean>(guides);
  const [activeDark, setActiveDark] = useState<boolean>(dark);
  const [replayNonce, setReplayNonce] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setActivePreset(preset);
  }, [preset]);

  useEffect(() => {
    setActiveSpeed(speed);
  }, [speed]);

  useEffect(() => {
    setActiveGuides(guides);
  }, [guides]);

  useEffect(() => {
    setActiveDark(dark);
  }, [dark]);

  const sequence = useMemo(() => {
    if (activePreset === "pricing") return PRICING_SEQUENCE;
    if (activePreset === "analytics") return ANALYTICS_SEQUENCE;
    return HERO_SEQUENCE;
  }, [activePreset]);

  const bg = activeDark ? "#0b0b0c" : "#f8f8f6";
  const ink = activeDark ? "#f4f4f5" : "#141416";
  const borderCol = activeDark ? "border-[#232326]" : "border-[#e4e4e7]";
  const muted = activeDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div
      className={`relative w-full min-h-[580px] overflow-hidden rounded-xl border font-sans transition-colors duration-200 ${borderCol} ${className}`}
      style={{ backgroundColor: bg, color: ink }}
    >
      {/* Quiet, flat 48px architectural top bar */}
      {showToolbar && (
        <header className={`relative z-20 h-12 border-b ${borderCol}`} style={{ backgroundColor: bg }}>
          <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            {/* Simple text tabs for the 3 presets */}
            <nav aria-label="Layout presets" className="flex h-full items-center gap-5 overflow-x-auto">
              {PRESETS.map((p) => {
                const active = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePreset(p.id)}
                    className={`relative flex h-full shrink-0 items-center text-xs font-medium transition-colors cursor-pointer ${
                      active ? "" : `${muted} hover:opacity-100`
                    }`}
                  >
                    {p.label}
                    {active && (
                      <span
                        className="absolute right-0 bottom-0 left-0 h-[1.5px]"
                        style={{ backgroundColor: ink }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Minimal flat controls */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${borderCol} ${
                  activeDark ? "hover:bg-[#18181b]" : "hover:bg-zinc-100"
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Replay</span>
              </button>

              <div className={`hidden items-center rounded-[3px] border font-mono text-[11px] sm:inline-flex ${borderCol}`}>
                {SPEEDS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setActiveSpeed(s.value)}
                    className={`px-2 py-1 transition-colors cursor-pointer ${
                      activeSpeed === s.value
                        ? activeDark
                          ? "bg-[#232326] text-white"
                          : "bg-[#e4e4e7] text-[#141416]"
                        : muted
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveGuides((v) => !v)}
                aria-pressed={activeGuides}
                className={`inline-flex items-center gap-1 rounded-[3px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${borderCol} ${
                  activeGuides
                    ? activeDark
                      ? "bg-[#232326] text-white"
                      : "bg-[#e4e4e7] text-[#141416]"
                    : muted
                }`}
              >
                <Grid className="h-3 w-3" />
                <span className="hidden sm:inline">Guides</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveDark((v) => !v)}
                aria-label="Toggle Light and Dark mode"
                className={`inline-flex items-center gap-1 rounded-[3px] border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${borderCol} ${
                  activeDark ? "hover:bg-[#18181b]" : "hover:bg-zinc-100"
                }`}
              >
                {activeDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Swarm Stage */}
      <main className="mx-auto max-w-5xl pb-8">
        <AgenticSwarm
          presetKey={activePreset}
          sequence={sequence}
          speed={activeSpeed}
          guides={activeGuides}
          dark={activeDark}
          reducedMotion={reducedMotion}
          replayNonce={replayNonce}
        >
          {activePreset === "hero" && (
            <EditorialHeroPreset dark={activeDark} speed={activeSpeed} reducedMotion={reducedMotion} />
          )}
          {activePreset === "pricing" && (
            <PricingTablePreset dark={activeDark} speed={activeSpeed} reducedMotion={reducedMotion} />
          )}
          {activePreset === "analytics" && (
            <AnalyticsCardPreset dark={activeDark} speed={activeSpeed} reducedMotion={reducedMotion} />
          )}
        </AgenticSwarm>
      </main>
    </div>
  );
}

export { AgenticSwarmStudio as AgenticSwarmApp };
export default AgenticSwarmStudio;
