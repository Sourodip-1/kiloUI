"use client";

import * as React from "react";

export interface StringFieldProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Glow colour of strings near the pointer. Any CSS colour, including `var(--…)`. */
  color?: string;
  /** Colour of the strings at rest. Drawn at `lineOpacity`. */
  lineColor?: string;
  /** Opacity of the strings at rest, 0 to 1. */
  lineOpacity?: number;
  /** Colour of the occasional odd particle. */
  sparkColor?: string;
  /** Distance between strings, in px. */
  gap?: number;
  /** How far the pointer's influence extends, in px. */
  reach?: number;
  /** How far neighbouring strings are pushed aside, in px. */
  push?: number;
  /** Glow strength, 0 to 2. */
  glow?: number;
  /** Particles travelling along the plucked string. */
  particles?: number;
  /** Speed multiplier for particles and dashes. */
  speed?: number;
  /** Light up a few random strings now and then while nobody is hovering. */
  ambient?: boolean;
}

interface Particle {
  /** Position along the string, 0 (top) to 1 (bottom). */
  at: number;
  velocity: number;
  radius: number;
  phase: number;
  pulse: number;
  spark: boolean;
}

interface Str {
  x: number;
  /** Horizontal offset and velocity of every node, top to bottom. */
  offset: Float32Array;
  velocity: Float32Array;
  /** 0 to 1: how strongly this string is the plucked one. */
  energy: number;
  /** 0 to 1: how strongly it is lit as a neighbour. */
  halo: number;
  /** 0 to 1: ambient light, fades by itself. */
  ambient: number;
  /** Vertical centre of the light. */
  lightY: number;
  resting: boolean;
  particles: Particle[];
}

type RGB = readonly [number, number, number];

const NODE_SPACING = 8;
// Damped spring, in per-second units so it feels the same at 60, 120 and 144 Hz.
const STIFFNESS = 363;
const DAMPING = 19.7;
const MAX_BEND = 7;

const rgba = ([r, g, b]: RGB, alpha: number) =>
  `rgba(${r},${g},${b},${Math.min(1, Math.max(0, alpha))})`;
const gauss = (distance: number, width: number) =>
  Math.exp(-((distance / width) ** 2));
/** Frame-rate independent easing factor. */
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/**
 * A field of vertical strings that part around the pointer. The nearest string
 * turns into a glowing, dashed line carrying particles.
 *
 * Children render above the strings. Put `data-calm` on an element to slow the
 * particles down while the pointer is over it.
 */
export const StringField = React.forwardRef<HTMLDivElement, StringFieldProps>(
  function StringField(
    {
      color = "#a3e635",
      lineColor = "#ffffff",
      lineOpacity = 0.1,
      sparkColor = "#fb7185",
      gap = 22,
      reach = 70,
      push = 12,
      glow = 1,
      particles = 10,
      speed = 1,
      ambient = true,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      const root = canvas?.parentElement;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !root || !ctx) return;

      const spacing = Math.max(4, gap);
      const radius = Math.max(1, reach);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

      let width = 0;
      let height = 0;
      let strings: Str[] = [];
      let pointer: { x: number; y: number } | null = null;
      let time = 0;
      let flow = 0;
      let pace = 1;
      let targetPace = 1;
      let raf = 0;
      let last = 0;
      let visible = true;
      let ink: Record<"glow" | "line" | "spark", RGB> = {
        glow: [0, 0, 0],
        line: [0, 0, 0],
        spark: [0, 0, 0],
      };

      // Let the browser resolve var(), oklch(), color-mix()… down to sRGB bytes.
      const swatch = document.createElement("canvas");
      swatch.width = swatch.height = 1;
      const swatchCtx = swatch.getContext("2d", { willReadFrequently: true });
      const resolve = (value: string): RGB => {
        canvas.style.color = value;
        const computed = getComputedStyle(canvas).color;
        canvas.style.color = "";
        if (!swatchCtx) return [128, 128, 128];
        swatchCtx.clearRect(0, 0, 1, 1);
        swatchCtx.fillStyle = computed;
        swatchCtx.fillRect(0, 0, 1, 1);
        const [r, g, b] = swatchCtx.getImageData(0, 0, 1, 1).data;
        return [r, g, b];
      };
      const readColors = () => {
        ink = {
          glow: resolve(color),
          line: resolve(lineColor),
          spark: resolve(sparkColor),
        };
      };

      const build = () => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.max(1, Math.floor(width / spacing));
        const start = (width - (count - 1) * spacing) / 2;
        const nodes = Math.max(3, Math.ceil(height / NODE_SPACING) + 1);
        strings = Array.from({ length: count }, (_, i) => ({
          x: start + i * spacing,
          offset: new Float32Array(nodes),
          velocity: new Float32Array(nodes),
          energy: 0,
          halo: 0,
          ambient: 0,
          lightY: height / 2,
          resting: true,
          particles: Array.from({ length: Math.max(0, particles) }, () => ({
            at: Math.random(),
            velocity: 0.24 + Math.random() * 0.36,
            radius: 0.7 + Math.random() * 1.8,
            phase: Math.random() * Math.PI * 2,
            pulse: 2 + Math.random() * 5,
            spark: Math.random() < 0.05,
          })),
        }));
      };

      /** Advance the simulation. Returns whether anything is still moving. */
      const step = (dt: number) => {
        time += dt;
        pace += (targetPace - pace) * ease(3.7, dt);
        flow += dt * pace * speed;

        const plucked =
          pointer && strings.length > 0
            ? Math.round((pointer.x - strings[0].x) / spacing)
            : -1;
        const substeps = Math.max(1, Math.round(dt * 120));
        const h = dt / substeps;
        const friction = Math.exp(-DAMPING * h);
        let moving = false;

        strings.forEach((s, i) => {
          const active = i === plucked;
          const dx = pointer ? s.x - pointer.x : 0;
          const nearness = pointer && !active ? gauss(dx, radius) : 0;

          // The plucked string leans towards the pointer; the rest make way.
          let pull = 0;
          let spread = radius;
          if (active) {
            pull = Math.max(-MAX_BEND, Math.min(MAX_BEND, -dx * 0.55));
          } else if (nearness > 0.01) {
            pull = Math.sign(dx) * push * nearness;
            spread = radius * 1.4;
          }

          if (pull !== 0 || !s.resting) {
            const { offset, velocity } = s;
            const end = offset.length - 1;
            const nodeGap = height / end;
            let energy = 0;
            for (let n = 1; n < end; n++) {
              const target =
                pull && pointer
                  ? pull * gauss(n * nodeGap - pointer.y, spread)
                  : 0;
              for (let k = 0; k < substeps; k++) {
                velocity[n] =
                  velocity[n] * friction + (target - offset[n]) * STIFFNESS * h;
                offset[n] += velocity[n] * h;
              }
              energy = Math.max(
                energy,
                Math.abs(offset[n]),
                Math.abs(velocity[n]) * 0.05,
              );
            }
            s.resting = pull === 0 && energy < 0.02;
            if (s.resting) {
              offset.fill(0);
              velocity.fill(0);
            }
          }

          if (pointer) s.lightY = pointer.y;
          s.ambient *= Math.exp(-0.72 * dt);
          if (s.ambient < 0.01) s.ambient = 0;
          s.energy = active
            ? Math.min(1, s.energy + 9 * dt)
            : Math.max(s.energy * Math.exp(-11.9 * dt), s.ambient);
          s.halo += (nearness - s.halo) * ease(12.5, dt);

          if (s.energy > 0.02) {
            for (const p of s.particles) {
              p.at =
                (p.at + p.velocity * (1 + s.energy * 2) * pace * speed * dt) % 1;
            }
          }
          if (!s.resting || s.energy > 0.01 || s.halo > 0.01) moving = true;
        });

        return moving;
      };

      const trace = (s: Str) => {
        if (s.resting) {
          ctx.moveTo(s.x, 0);
          ctx.lineTo(s.x, height);
          return;
        }
        const nodeGap = height / (s.offset.length - 1);
        ctx.moveTo(s.x, 0);
        for (let n = 1; n < s.offset.length; n++) {
          ctx.lineTo(s.x + s.offset[n], n * nodeGap);
        }
      };

      /** Stroke a string with light that is brightest at `lightY`. */
      const light = (s: Str, band: number, alpha: number, blur: number) => {
        const g = ctx.createLinearGradient(0, s.lightY - band, 0, s.lightY + band);
        g.addColorStop(0, rgba(ink.glow, 0));
        g.addColorStop(0.25, rgba(ink.glow, 0.55 * alpha));
        g.addColorStop(0.5, rgba(ink.glow, alpha));
        g.addColorStop(0.75, rgba(ink.glow, 0.55 * alpha));
        g.addColorStop(1, rgba(ink.glow, 0));
        ctx.strokeStyle = g;
        ctx.shadowColor = rgba(ink.glow, alpha);
        // Canvas shadows ignore the transform, so scale them by hand.
        ctx.shadowBlur = (blur * alpha * glow * canvas.width) / width;
        ctx.beginPath();
        trace(s);
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      const drawParticles = (s: Str) => {
        const end = s.offset.length - 1;
        for (const p of s.particles) {
          const y = p.at * height;
          const alpha =
            0.9 * s.energy * (0.25 + 0.75 * gauss(y - s.lightY, radius * 3));
          if (alpha < 0.02) continue;
          const node = p.at * end;
          const n = Math.floor(node);
          const a = s.offset[n];
          const b = s.offset[Math.min(n + 1, end)];
          const r = p.radius * (0.6 + 0.5 * Math.sin(time * p.pulse + p.phase));
          const fill = rgba(p.spark ? ink.spark : ink.glow, alpha);
          ctx.fillStyle = fill;
          ctx.shadowColor = fill;
          ctx.shadowBlur = (8 * glow * canvas.width) / width;
          ctx.beginPath();
          ctx.arc(s.x + a + (b - a) * (node - n), y, Math.max(0.4, r), 0, 7);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      };

      const draw = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1;

        // Unlit strings all look the same, so they share a single path.
        ctx.strokeStyle = rgba(ink.line, lineOpacity);
        ctx.beginPath();
        for (const s of strings) if (s.energy < 0.02) trace(s);
        ctx.stroke();

        for (const s of strings) {
          if (s.halo > 0.02 && s.energy < 0.5) {
            light(s, radius * 2.6, Math.min(1, s.halo * 1.25), 6);
          }
          if (s.energy < 0.02) continue;
          ctx.strokeStyle = rgba(ink.line, lineOpacity * (1 - s.energy));
          ctx.beginPath();
          trace(s);
          ctx.stroke();
          ctx.setLineDash([2, 6]);
          ctx.lineDashOffset = -flow * 60;
          light(s, radius * 2.3, s.energy, 10);
          ctx.setLineDash([]);
          drawParticles(s);
        }
      };

      const frame = (now: number) => {
        raf = 0;
        // Clamp so a background tab doesn't come back with one huge step.
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        const moving = step(dt);
        draw();
        if (visible && (moving || pointer)) raf = requestAnimationFrame(frame);
      };
      const wake = () => {
        if (raf || !visible || !width || !height) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      };

      const onMove = (event: PointerEvent) => {
        if (reduced.matches || !width) return;
        if (!pointer) readColors();
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        pointer = {
          x: ((event.clientX - box.left) * width) / box.width,
          y: ((event.clientY - box.top) * height) / box.height,
        };
        const target = event.target as Element | null;
        targetPace = target?.closest?.("[data-calm]") ? 0.1 : 1;
        wake();
      };
      const onLeave = () => {
        pointer = null;
        targetPace = 1;
        wake();
      };

      let timer = 0;
      const pulses: number[] = [];
      const scheduleAmbient = (delay: number) => {
        timer = window.setTimeout(() => {
          pulses.length = 0;
          if (!pointer && visible && !document.hidden && !reduced.matches) {
            const picked: Str[] = [];
            for (let tries = 0; picked.length < 3 && tries < 30; tries++) {
              const s = strings[Math.floor(Math.random() * strings.length)];
              if (s && picked.every((o) => Math.abs(o.x - s.x) > radius * 2)) {
                picked.push(s);
              }
            }
            picked.forEach((s, i) => {
              pulses.push(
                window.setTimeout(() => {
                  if (pointer) return;
                  s.ambient = 0.95;
                  s.lightY = height * (0.15 + Math.random() * 0.7);
                  wake();
                }, i * 400),
              );
            });
          }
          scheduleAmbient(5000 + Math.random() * 4000);
        }, delay);
      };

      const repaint = () => {
        readColors();
        draw();
      };
      const onReduced = () => {
        if (!reduced.matches) return;
        pointer = null;
        cancelAnimationFrame(raf);
        raf = 0;
        build();
        draw();
      };

      readColors();
      build();
      draw();
      if (ambient) scheduleAmbient(800);

      const resize = new ResizeObserver(() => {
        if (canvas.clientWidth === width && canvas.clientHeight === height) return;
        build();
        draw();
      });
      resize.observe(canvas);
      const intersection = new IntersectionObserver(([entry]) => {
        const wasVisible = visible;
        visible = entry.isIntersecting;
        if (visible && !wasVisible) wake();
      });
      intersection.observe(canvas);
      // Follow light/dark switches made through a class or data attribute.
      const theme = new MutationObserver(repaint);
      const watched = { attributeFilter: ["class", "data-theme", "style"] };
      theme.observe(document.documentElement, watched);
      theme.observe(document.body, watched);
      theme.observe(root, watched);

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerdown", onMove);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("pointercancel", onLeave);
      reduced.addEventListener("change", onReduced);

      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
        pulses.forEach((id) => window.clearTimeout(id));
        resize.disconnect();
        intersection.disconnect();
        theme.disconnect();
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerdown", onMove);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("pointercancel", onLeave);
        reduced.removeEventListener("change", onReduced);
      };
    }, [
      color,
      lineColor,
      lineOpacity,
      sparkColor,
      gap,
      reach,
      push,
      glow,
      particles,
      speed,
      ambient,
    ]);

    return (
      <div
        ref={ref}
        data-slot="string-field"
        className={["relative isolate overflow-hidden", className]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 size-full"
        />
        {children}
      </div>
    );
  },
);

export default StringField;
