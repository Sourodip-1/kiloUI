"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";

export type InkStampType = "approved" | "verified" | "shipped" | "draft";

export interface InkStampProps {
  /** Initial active stamp geometry and ink. */
  defaultStamp?: InkStampType;
  /** Surface color theme. */
  theme?: "dark" | "light";
  /** Automatically cycle through stamp types after each impression. */
  autoCycle?: boolean;
  /** Enable lightweight synthesized stamp thud audio. */
  soundEnabled?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

interface StampMeta {
  id: InkStampType;
  label: string;
  sub: string;
  shape: "rect" | "circle" | "pill" | "slanted";
  color: string;
  lightColor: string;
}

const STAMP_PALETTE: StampMeta[] = [
  {
    id: "approved",
    label: "APPROVED",
    sub: "BY STUDIO",
    shape: "rect",
    color: "#d46b5d",
    lightColor: "#a33226",
  },
  {
    id: "verified",
    label: "VERIFIED",
    sub: "ARCHIVE · 26",
    shape: "circle",
    color: "#6b94cc",
    lightColor: "#234a7f",
  },
  {
    id: "shipped",
    label: "SHIPPED",
    sub: "EDITION 04",
    shape: "pill",
    color: "#57a88a",
    lightColor: "#1f644b",
  },
  {
    id: "draft",
    label: "DRAFT",
    sub: "PROOF COPY",
    shape: "slanted",
    color: "#d9a459",
    lightColor: "#965e14",
  },
];

interface StampMark {
  id: number;
  x: number;
  y: number;
  rot: number;
  stampIdx: number;
  specks: Array<[number, number]>;
}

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

function playSound(type: "tick" | "stamp", enabled: boolean): void {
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
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.095);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.115);

      const slapLen = Math.floor(ctx.sampleRate * 0.035);
      const slapBuf = ctx.createBuffer(1, slapLen, ctx.sampleRate);
      const slapData = slapBuf.getChannelData(0);
      for (let i = 0; i < slapLen; i++) {
        slapData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / slapLen, 2);
      }
      const slap = ctx.createBufferSource();
      slap.buffer = slapBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1400;
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.055, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      slap.connect(lp);
      lp.connect(sGain);
      sGain.connect(ctx.destination);
      slap.start(now);
    }
  } catch {
    // Ignore blocked audio contexts
  }
}

function StampImpression({
  meta,
  ink,
  paperBg,
  specks,
  isPreview = false,
}: {
  meta: StampMeta;
  ink: string;
  paperBg: string;
  specks: Array<[number, number]>;
  isPreview?: boolean;
}) {
  if (meta.shape === "circle") {
    return (
      <div
        className={cn(
          "relative flex h-[78px] w-[78px] items-center justify-center rounded-full border-[2px] p-1",
          isPreview && "border-dashed"
        )}
        style={{ borderColor: ink, color: ink }}
      >
        <div
          className="flex h-full w-full flex-col items-center justify-center rounded-full border px-1 text-center"
          style={{ borderColor: `${ink}99` }}
        >
          <span className="font-mono text-[8.5px] font-black leading-none tracking-[0.14em]">
            {meta.label}
          </span>
          <span className="my-1 h-px w-7 opacity-55" style={{ backgroundColor: ink }} />
          <span className="font-mono text-[6px] leading-none tracking-[0.16em] opacity-80">
            {meta.sub}
          </span>
        </div>
        {!isPreview &&
          specks.map(([sx, sy], si) => (
            <span
              key={si}
              className="absolute rounded-full"
              style={{
                width: si % 2 === 0 ? "2px" : "1.4px",
                height: si % 2 === 0 ? "2px" : "1.4px",
                left: `${sx}%`,
                top: `${sy}%`,
                backgroundColor: paperBg,
                opacity: 0.78,
              }}
            />
          ))}
      </div>
    );
  }

  if (meta.shape === "pill") {
    return (
      <div
        className={cn(
          "relative rounded-full border-[2px] px-4 py-1.5 text-center",
          isPreview && "border-dashed"
        )}
        style={{ borderColor: ink, color: ink }}
      >
        <span className="block whitespace-nowrap font-mono text-[10px] font-black leading-none tracking-[0.22em]">
          {meta.label}
        </span>
        <span className="mt-1 block font-mono text-[6.5px] leading-none tracking-[0.2em] opacity-75">
          {meta.sub}
        </span>
        {!isPreview &&
          specks.map(([sx, sy], si) => (
            <span
              key={si}
              className="absolute rounded-full"
              style={{
                width: "1.8px",
                height: "1.8px",
                left: `${sx}%`,
                top: `${sy}%`,
                backgroundColor: paperBg,
                opacity: 0.76,
              }}
            />
          ))}
      </div>
    );
  }

  if (meta.shape === "slanted") {
    return (
      <div
        className={cn(
          "relative border-y-[2.5px] px-3.5 py-1.5 text-center",
          isPreview && "border-dashed"
        )}
        style={{ borderColor: ink, color: ink, transform: "skewX(-10deg)" }}
      >
        <span className="block whitespace-nowrap font-mono text-[11px] font-black leading-none tracking-[0.26em]">
          {meta.label}
        </span>
        <span className="mt-1 block font-mono text-[6.5px] leading-none tracking-[0.2em] opacity-75">
          {meta.sub} · 2026
        </span>
        {!isPreview &&
          specks.map(([sx, sy], si) => (
            <span
              key={si}
              className="absolute rounded-full"
              style={{
                width: "2px",
                height: "1.5px",
                left: `${sx}%`,
                top: `${sy}%`,
                backgroundColor: paperBg,
                opacity: 0.8,
              }}
            />
          ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-[5px] border-[2px] p-[3px]",
        isPreview && "border-dashed"
      )}
      style={{ borderColor: ink, color: ink }}
    >
      <div
        className="rounded-[2px] border px-3 py-1 text-center"
        style={{ borderColor: `${ink}99` }}
      >
        <span className="block whitespace-nowrap font-mono text-[11px] font-black leading-none tracking-[0.2em]">
          {meta.label}
        </span>
        <span className="mt-1 block font-mono text-[6.8px] leading-none tracking-[0.22em] opacity-75">
          {meta.sub} · 2026
        </span>
      </div>
      {!isPreview &&
        specks.map(([sx, sy], si) => (
          <span
            key={si}
            className="absolute rounded-full"
            style={{
              width: si % 2 === 0 ? "2.2px" : "1.5px",
              height: si % 2 === 0 ? "2.2px" : "1.5px",
              left: `${sx}%`,
              top: `${sy}%`,
              backgroundColor: paperBg,
              opacity: 0.78,
            }}
          />
        ))}
    </div>
  );
}

/**
 * Minimal laid-cotton proofing sheet with four bespoke letterpress rubber-stamp
 * geometries, subtle ink distress speckles, and optional synthesized thud SFX.
 */
export function InkStamp({
  defaultStamp = "approved",
  theme = "dark",
  autoCycle: autoCycleProp = true,
  soundEnabled = true,
  className,
}: InkStampProps) {
  const initialIdx = Math.max(
    0,
    STAMP_PALETTE.findIndex((s) => s.id === defaultStamp)
  );
  const [selectedStampIdx, setSelectedStampIdx] = React.useState(initialIdx);
  const [autoCycle, setAutoCycle] = React.useState(autoCycleProp);
  const [marks, setMarks] = React.useState<StampMark[]>([
    {
      id: 1,
      x: 34,
      y: 55,
      rot: -7,
      stampIdx: 0,
      specks: [
        [14, 22],
        [86, 38],
        [32, 82],
        [72, 16],
        [52, 74],
      ],
    },
    {
      id: 2,
      x: 69,
      y: 50,
      rot: 10,
      stampIdx: 1,
      specks: [
        [20, 62],
        [78, 26],
        [46, 18],
        [62, 80],
      ],
    },
  ]);
  const [hoverPos, setHoverPos] = React.useState<{ x: number; y: number } | null>(
    null
  );
  const [slamState, setSlamState] = React.useState<{
    id: number;
    x: number;
    y: number;
    color: string;
    circle: boolean;
  } | null>(null);
  const [cardBump, setCardBump] = React.useState(false);

  const padRef = React.useRef<HTMLDivElement>(null);
  const nextIdRef = React.useRef(3);
  const slamTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const bumpTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDark = theme === "dark";

  React.useEffect(() => {
    const idx = STAMP_PALETTE.findIndex((s) => s.id === defaultStamp);
    if (idx >= 0) setSelectedStampIdx(idx);
  }, [defaultStamp]);

  React.useEffect(() => {
    setAutoCycle(autoCycleProp);
  }, [autoCycleProp]);

  React.useEffect(() => {
    return () => {
      if (slamTimerRef.current) clearTimeout(slamTimerRef.current);
      if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);
    };
  }, []);

  const currentStamp = STAMP_PALETTE[selectedStampIdx];
  const paperBg = isDark ? "#121215" : "#f7f4ec";

  const applyStampAt = React.useCallback(
    (clientX: number, clientY: number) => {
      const rect = padRef.current?.getBoundingClientRect();
      if (!rect) return;
      const xPct = clamp(((clientX - rect.left) / rect.width) * 100, 17, 83);
      const yPct = clamp(((clientY - rect.top) / rect.height) * 100, 26, 76);
      const rot = (Math.random() - 0.5) * 20;
      const stampColor = isDark ? currentStamp.color : currentStamp.lightColor;

      const specks: Array<[number, number]> = Array.from({ length: 7 }, () => [
        Math.round(8 + Math.random() * 84),
        Math.round(10 + Math.random() * 80),
      ]);

      const id = nextIdRef.current++;
      setSlamState({
        id,
        x: xPct,
        y: yPct,
        color: stampColor,
        circle: currentStamp.shape === "circle",
      });
      setCardBump(true);
      playSound("stamp", soundEnabled);

      if (slamTimerRef.current) clearTimeout(slamTimerRef.current);
      if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);
      setMarks((prev) => [
        ...prev.slice(-11),
        { id, x: xPct, y: yPct, rot, stampIdx: selectedStampIdx, specks },
      ]);
      bumpTimerRef.current = setTimeout(() => setCardBump(false), 125);
      slamTimerRef.current = setTimeout(() => setSlamState(null), 260);

      if (autoCycle) {
        setSelectedStampIdx((idx) => (idx + 1) % STAMP_PALETTE.length);
      }
    },
    [autoCycle, currentStamp, isDark, selectedStampIdx, soundEnabled]
  );

  const clearMarks = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setMarks([]);
      playSound("tick", soundEnabled);
    },
    [soundEnabled]
  );

  return (
    <div
      className={cn(
        "flex w-full max-w-[480px] select-none flex-col items-center justify-center gap-3.5",
        className
      )}
    >
      <div
        ref={padRef}
        role="button"
        tabIndex={0}
        aria-label={`Ink stamp pad — click anywhere to stamp ${currentStamp.label}`}
        onPointerMove={(e) => {
          const rect = padRef.current?.getBoundingClientRect();
          if (!rect) return;
          setHoverPos({
            x: clamp(((e.clientX - rect.left) / rect.width) * 100, 15, 85),
            y: clamp(((e.clientY - rect.top) / rect.height) * 100, 22, 78),
          });
        }}
        onPointerLeave={() => setHoverPos(null)}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          applyStampAt(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const rect = padRef.current?.getBoundingClientRect();
            if (rect) {
              applyStampAt(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2
              );
            }
          }
        }}
        className={cn(
          "relative h-[212px] w-full cursor-crosshair overflow-hidden rounded-2xl border transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50",
          isDark ? "border-white/[0.09]" : "border-black/[0.09]"
        )}
        style={{
          backgroundColor: paperBg,
          backgroundImage: isDark
            ? "repeating-linear-gradient(0deg, rgba(255,255,255,0.016) 0px, rgba(255,255,255,0.016) 1px, transparent 1px, transparent 11px)"
            : "repeating-linear-gradient(0deg, rgba(0,0,0,0.02) 0px, rgba(0,0,0,0.02) 1px, transparent 1px, transparent 11px)",
          transform: cardBump ? "scale(0.988)" : "scale(1)",
          touchAction: "manipulation",
        }}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-3 rounded-xl border",
            isDark ? "border-white/[0.05]" : "border-black/[0.055]"
          )}
        />

        <div className="pointer-events-none absolute left-6 right-6 top-5 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.22em] opacity-35">
          <span>SPECIMEN 026-A</span>
          <span>
            {String(marks.length).padStart(2, "0")} / 12 · COTTON 300 GSM
          </span>
        </div>

        {[
          "top-2.5 left-2.5 border-t border-l",
          "top-2.5 right-2.5 border-t border-r",
          "bottom-2.5 left-2.5 border-b border-l",
          "bottom-2.5 right-2.5 border-b border-r",
        ].map((pos, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute h-2 w-2",
              pos,
              isDark ? "border-white/25" : "border-black/25"
            )}
          />
        ))}

        {marks.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] opacity-30">
              Click sheet to stamp
            </span>
          </div>
        )}

        {marks.map((m) => {
          const meta = STAMP_PALETTE[m.stampIdx];
          const ink = isDark ? meta.color : meta.lightColor;
          return (
            <div
              key={m.id}
              className="pointer-events-none absolute"
              style={{
                left: `${m.x}%`,
                top: `${m.y}%`,
                transform: `translate(-50%, -50%) rotate(${m.rot.toFixed(1)}deg)`,
                opacity: isDark ? 0.92 : 0.88,
              }}
            >
              <StampImpression
                meta={meta}
                ink={ink}
                paperBg={paperBg}
                specks={m.specks}
              />
            </div>
          );
        })}

        {hoverPos && !slamState && (
          <div
            className="pointer-events-none absolute opacity-45"
            style={{
              left: `${hoverPos.x}%`,
              top: `${hoverPos.y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <StampImpression
              meta={currentStamp}
              ink={isDark ? currentStamp.color : currentStamp.lightColor}
              paperBg={paperBg}
              specks={[]}
              isPreview
            />
          </div>
        )}

        {slamState && (
          <div
            key={slamState.id}
            className={cn(
              "pointer-events-none absolute border",
              slamState.circle ? "rounded-full" : "rounded-lg"
            )}
            style={{
              left: `${slamState.x}%`,
              top: `${slamState.y}%`,
              width: slamState.circle ? "84px" : "128px",
              height: slamState.circle ? "84px" : "54px",
              borderColor: slamState.color,
              animation: "kiloStampEcho 260ms ease-out forwards",
            }}
          />
        )}

        {marks.length > 0 && (
          <button
            type="button"
            onClick={clearMarks}
            aria-label="Clear ink stamps"
            className={cn(
              "absolute bottom-4 right-4 z-10 cursor-pointer rounded-md border p-1.5 transition-colors",
              isDark
                ? "border-white/10 bg-[#121215]/90 text-neutral-400 hover:bg-white/10 hover:text-white"
                : "border-black/10 bg-[#f7f4ec]/90 text-neutral-500 hover:bg-black/5 hover:text-neutral-900"
            )}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex w-full items-center justify-between px-1">
        <div className="flex items-center gap-2">
          {STAMP_PALETTE.map((st, idx) => {
            const color = isDark ? st.color : st.lightColor;
            const active = selectedStampIdx === idx;
            return (
              <button
                key={st.id}
                type="button"
                aria-label={`Select ${st.label} ink`}
                onClick={() => {
                  setSelectedStampIdx(idx);
                  setAutoCycle(false);
                  playSound("tick", soundEnabled);
                }}
                className={cn(
                  "flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border transition-all",
                  active ? "scale-110" : "opacity-45 hover:opacity-100"
                )}
                style={{
                  backgroundColor: color,
                  borderColor: active
                    ? isDark
                      ? "rgba(255,255,255,0.8)"
                      : "rgba(0,0,0,0.45)"
                    : "transparent",
                }}
              >
                {active && (
                  <span className="h-1 w-1 rounded-full bg-white/95" />
                )}
              </button>
            );
          })}
          <span className="ml-1 font-mono text-[9.5px] uppercase tracking-[0.18em] opacity-45">
            {currentStamp.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setAutoCycle((v) => !v);
            playSound("tick", soundEnabled);
          }}
          className={cn(
            "cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
            autoCycle
              ? isDark
                ? "border-white/15 bg-white/[0.06] text-neutral-200"
                : "border-black/15 bg-black/[0.05] text-neutral-800"
              : "border-transparent opacity-45 hover:opacity-80"
          )}
        >
          {autoCycle ? "Cycle" : "Locked"}
        </button>
      </div>

      <style>{`
        @keyframes kiloStampEcho {
          0% { transform: translate(-50%, -50%) scale(0.88); opacity: 0.6; }
          100% { transform: translate(-50%, -50%) scale(1.22); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default InkStamp;
