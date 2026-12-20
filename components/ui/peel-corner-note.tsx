"use client";

import * as React from "react";

export type PeelVariant = "cotton" | "kraft" | "charcoal" | "vellum";

export interface PeelCornerNoteProps {
  variant?: PeelVariant;
  title?: string;
  body?: string;
  hiddenLabel?: string;
  hiddenDetail?: string;
  className?: string;
}

const PEEL_THEMES: Record<
  PeelVariant,
  {
    frontBg: string;
    backBg: string;
    underBg: string;
    border: string;
    ink: string;
    muted: string;
    underInk: string;
  }
> = {
  cotton: {
    frontBg: "#FAF9F6",
    backBg: "#EAE6DC",
    underBg: "#18181B",
    border: "rgba(20,20,19,0.14)",
    ink: "#141413",
    muted: "rgba(20,20,19,0.55)",
    underInk: "#F4F4F5",
  },
  kraft: {
    frontBg: "#E6DAC6",
    backBg: "#D2C2A8",
    underBg: "#1F2421",
    border: "rgba(41,32,24,0.18)",
    ink: "#292018",
    muted: "rgba(41,32,24,0.58)",
    underInk: "#EDE8DF",
  },
  charcoal: {
    frontBg: "#18181C",
    backBg: "#25252B",
    underBg: "#09090B",
    border: "rgba(255,255,255,0.12)",
    ink: "#F4F4F5",
    muted: "rgba(244,244,245,0.55)",
    underInk: "#38BDF8",
  },
  vellum: {
    frontBg: "#F3F5F8",
    backBg: "#E0E6EF",
    underBg: "#0F172A",
    border: "rgba(15,23,42,0.12)",
    ink: "#0F172A",
    muted: "rgba(15,23,42,0.54)",
    underInk: "#E2E8F0",
  },
};

/**
 * PeelCornerNote uses exact corner-fold triangle geometry so hovering or
 * dragging the bottom-right corner curls the stock back to reveal hidden
 * metadata or specifications underneath. Clicking locks the peel open.
 */
export function PeelCornerNote({
  variant = "cotton",
  title = "Archival Note · 04",
  body = "Move your pointer near the bottom-right corner to lift the sheet and inspect the hidden revision stamp beneath.",
  hiddenLabel = "REV 1.45 // VERIFIED",
  hiddenDetail = "300gsm Uncoated · 100% Cotton",
  className = "",
}: PeelCornerNoteProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [peel, setPeel] = React.useState(26);
  const [locked, setLocked] = React.useState(false);
  const targetRef = React.useRef(26);
  const curRef = React.useRef(26);
  const theme = PEEL_THEMES[variant];

  React.useEffect(() => {
    targetRef.current = locked ? 148 : 26;
  }, [locked]);

  React.useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const k = 1 - Math.exp(-16 * dt);
      curRef.current += (targetRef.current - curRef.current) * k;
      setPeel(Number(curRef.current.toFixed(2)));
      if (Math.abs(targetRef.current - curRef.current) > 0.25) {
        rafId = requestAnimationFrame(step);
      } else {
        curRef.current = targetRef.current;
        setPeel(targetRef.current);
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const host = hostRef.current;
    if (!host) return;

    const onMove = (e: PointerEvent) => {
      if (locked) return;
      const rect = host.getBoundingClientRect();
      const dx = rect.right - e.clientX;
      const dy = rect.bottom - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 170) {
        const next = Math.max(28, Math.min(156, 175 - dist * 0.82));
        targetRef.current = next;
      } else {
        targetRef.current = 26;
      }
      wake();
    };

    const onLeave = () => {
      if (!locked) {
        targetRef.current = 26;
        wake();
      }
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    wake();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [locked]);

  return (
    <div
      ref={hostRef}
      role="button"
      tabIndex={0}
      aria-pressed={locked}
      onClick={() => setLocked((l) => !l)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setLocked((l) => !l);
        }
      }}
      style={{ backgroundColor: theme.underBg, borderColor: theme.border }}
      className={`relative h-[260px] w-full max-w-lg cursor-pointer overflow-hidden rounded-2xl border select-none focus:outline-none ${className}`}
    >
      {/* Underlying Recessed Layer */}
      <div
        style={{ color: theme.underInk }}
        className="absolute inset-0 flex flex-col items-end justify-end p-6 text-right"
      >
        <div className="font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">
          {hiddenLabel}
        </div>
        <div className="mt-1 font-mono text-[10px] opacity-65">
          {hiddenDetail}
        </div>
      </div>

      {/* Top Paper Sheet clipped along the diagonal fold line */}
      <div
        style={{
          backgroundColor: theme.frontBg,
          color: theme.ink,
          clipPath: `polygon(0 0, 100% 0, 100% calc(100% - ${peel}px), calc(100% - ${peel}px) 100%, 0 100%)`,
        }}
        className="absolute inset-0 flex flex-col justify-between p-6"
      >
        <div>
          <div className="text-base font-semibold tracking-tight">{title}</div>
          <p
            style={{ color: theme.muted }}
            className="mt-2.5 max-w-sm text-sm leading-relaxed"
          >
            {body}
          </p>
        </div>

        <span
          style={{ color: theme.muted }}
          className="font-mono text-[10px] tracking-[0.14em] uppercase"
        >
          {locked ? "Pinned open · Click to close" : "Hover corner · Click to pin"}
        </span>
      </div>

      {/* Curled Backface Triangle + Crease Shadow */}
      <div
        aria-hidden="true"
        style={{
          width: peel,
          height: peel,
          right: 0,
          bottom: 0,
          backgroundColor: theme.backBg,
          clipPath: "polygon(0 0, 100% 0, 0 100%)",
          boxShadow: "-6px -6px 16px rgba(0,0,0,0.18)",
          transform: `translate(${-peel * 0.0}px, ${-peel * 0.0}px)`,
        }}
        className="pointer-events-none absolute"
      />
    </div>
  );
}

export default PeelCornerNote;
