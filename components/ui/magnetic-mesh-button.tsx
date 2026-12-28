"use client";

import * as React from "react";

export type MagneticMeshVariant = "obsidian" | "chalk" | "cobalt" | "amber";

export interface MagneticMeshButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MagneticMeshVariant;
  label?: string;
  /** Spacing between background matrix dots in px. */
  dotSpacing?: number;
  /** Magnetic pull strength in px. */
  magnetStrength?: number;
  /** Trigger a radial dot shockwave on click. */
  rippleOnClick?: boolean;
}

const BUTTON_THEMES: Record<
  MagneticMeshVariant,
  {
    bg: string;
    border: string;
    text: string;
    dotBase: string;
    dotActive: string;
  }
> = {
  obsidian: {
    bg: "#111114",
    border: "rgba(255,255,255,0.16)",
    text: "#f4f4f5",
    dotBase: "rgba(255,255,255,0.16)",
    dotActive: "#38bdf8",
  },
  chalk: {
    bg: "#faf9f6",
    border: "rgba(20,20,19,0.18)",
    text: "#141413",
    dotBase: "rgba(20,20,19,0.14)",
    dotActive: "#d94e28",
  },
  cobalt: {
    bg: "#0b1736",
    border: "rgba(96,165,250,0.34)",
    text: "#eff6ff",
    dotBase: "rgba(147,197,253,0.2)",
    dotActive: "#60a5fa",
  },
  amber: {
    bg: "#1c130a",
    border: "rgba(251,191,36,0.28)",
    text: "#fef3c7",
    dotBase: "rgba(252,211,77,0.18)",
    dotActive: "#fbbf24",
  },
};

/**
 * MagneticMeshButton embeds a live micro dot-matrix canvas inside a precision
 * action button. Dots magnetically warp toward the cursor and fire a radial
 * shockwave on click, running RAF only while active (0% idle CPU).
 */
export function MagneticMeshButton({
  variant = "obsidian",
  label = "Deploy Primitive",
  dotSpacing = 9,
  magnetStrength = 10,
  rippleOnClick = true,
  className = "",
  onClick,
  ...props
}: MagneticMeshButtonProps) {
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const theme = BUTTON_THEMES[variant];

  const stateRef = React.useRef({
    hovered: false,
    px: 0,
    py: 0,
    pullX: 0,
    pullY: 0,
    rippleAge: -1,
    rx: 0,
    ry: 0,
  });

  React.useEffect(() => {
    const btn = btnRef.current;
    const canvas = canvasRef.current;
    if (!btn || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = btn.clientWidth || 220;
    let height = btn.clientHeight || 52;
    const spacing = Math.max(6, Math.min(16, dotSpacing));

    const syncSize = () => {
      const rect = btn.getBoundingClientRect();
      width = Math.max(80, Math.round(btn.clientWidth || rect.width || 220));
      height = Math.max(36, Math.round(btn.clientHeight || rect.height || 52));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const st = stateRef.current;
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);
      const offX = (width - (cols - 1) * spacing) * 0.5;
      const offY = (height - (rows - 1) * spacing) * 0.5;

      const rippleR = st.rippleAge >= 0 ? st.rippleAge * 260 : -1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offX + c * spacing;
          const by = offY + r * spacing;
          let x = bx;
          let y = by;
          let radius = 1.05;
          let activeAmt = 0;

          if (st.hovered && !reducedMotion) {
            const dx = bx - st.px;
            const dy = by - st.py;
            const dist = Math.hypot(dx, dy);
            if (dist < 64 && dist > 0.1) {
              const factor = 1 - dist / 64;
              x -= (dx / dist) * factor * 3.2;
              y -= (dy / dist) * factor * 3.2;
              radius += factor * 0.85;
              activeAmt = Math.max(activeAmt, factor);
            }
          }

          if (rippleR >= 0 && !reducedMotion) {
            const rdx = bx - st.rx;
            const rdy = by - st.ry;
            const rdist = Math.hypot(rdx, rdy);
            const band = Math.abs(rdist - rippleR);
            if (band < 24) {
              const wave = 1 - band / 24;
              radius += wave * 1.1;
              activeAmt = Math.max(activeAmt, wave);
              if (rdist > 0.1) {
                x += (rdx / rdist) * wave * 2.5;
                y += (rdy / rdist) * wave * 2.5;
              }
            }
          }

          ctx.fillStyle = activeAmt > 0.18 ? theme.dotActive : theme.dotBase;
          ctx.globalAlpha = activeAmt > 0.18 ? 0.35 + activeAmt * 0.65 : 1;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    syncSize();
    draw();

    const ro = new ResizeObserver(() => {
      syncSize();
      draw();
    });
    ro.observe(btn);

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const st = stateRef.current;

      const targetPullX =
        st.hovered && !reducedMotion
          ? ((st.px / width - 0.5) * 2) * magnetStrength * 0.45
          : 0;
      const targetPullY =
        st.hovered && !reducedMotion
          ? ((st.py / height - 0.5) * 2) * magnetStrength * 0.45
          : 0;

      const k = 1 - Math.exp(-16 * dt);
      st.pullX += (targetPullX - st.pullX) * k;
      st.pullY += (targetPullY - st.pullY) * k;
      btn.style.transform = `translate3d(${st.pullX.toFixed(2)}px, ${st.pullY.toFixed(2)}px, 0)`;

      if (st.rippleAge >= 0) {
        st.rippleAge += dt;
        if (st.rippleAge > 0.7) st.rippleAge = -1;
      }

      draw();

      const settled =
        !st.hovered &&
        st.rippleAge < 0 &&
        Math.abs(st.pullX) < 0.08 &&
        Math.abs(st.pullY) < 0.08;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        btn.style.transform = "translate3d(0, 0, 0)";
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = btn.getBoundingClientRect();
      const scaleX = (btn.clientWidth || 1) / (rect.width || 1);
      const scaleY = (btn.clientHeight || 1) / (rect.height || 1);
      stateRef.current.px = (e.clientX - rect.left) * scaleX;
      stateRef.current.py = (e.clientY - rect.top) * scaleY;
      stateRef.current.hovered = true;
      wake();
    };
    const onLeave = () => {
      stateRef.current.hovered = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (!rippleOnClick) return;
      const rect = btn.getBoundingClientRect();
      const scaleX = (btn.clientWidth || 1) / (rect.width || 1);
      const scaleY = (btn.clientHeight || 1) / (rect.height || 1);
      stateRef.current.rx = (e.clientX - rect.left) * scaleX;
      stateRef.current.ry = (e.clientY - rect.top) * scaleY;
      stateRef.current.rippleAge = 0;
      wake();
    };

    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("pointerdown", onDown);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      btn.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("pointerdown", onDown);
    };
  }, [dotSpacing, magnetStrength, rippleOnClick, theme]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.text,
      }}
      className={`relative inline-flex h-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border px-7 text-sm font-medium tracking-tight shadow-lg transition-shadow hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${className}`}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <span className="relative z-10 flex items-center gap-2">{label}</span>
    </button>
  );
}

export default MagneticMeshButton;
