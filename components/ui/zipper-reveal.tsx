"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

export type ZipperFinish = "brass" | "steel";

export interface ZipperRevealProps {
  /** Surface color theme for the herringbone fabric panels. */
  theme?: "dark" | "light";
  /** Metallic finish for teeth, slider, and pull-tab. */
  finish?: ZipperFinish;
  /** Label displayed beside the hidden code. */
  secretLabel?: string;
  /** Copyable code revealed when unzipped. */
  secretCode?: string;
  /** Initial zipper progress (0 to 1). */
  defaultProgress?: number;
  /** Enable lightweight synthesized zipper & copy Foley SFX. */
  soundEnabled?: boolean;
  /** Optional wrapper className. */
  className?: string;
}

const ZIP_W = 540;
const ZIP_H = 156;
const ZIP_MID = ZIP_H / 2;
const ZIP_START = 46;
const ZIP_END = 494;
const ZIP_TEETH = 24;

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

async function safeCopyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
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

function playSound(
  type: "zip" | "copy",
  enabled: boolean,
  intensity = 0.5
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    if (type === "zip") {
      const baseFreq = 1650 + clamp(intensity, 0, 1) * 780;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.016);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1100;
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
      osc.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    } else {
      [660, 990].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.04, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.15);
      });
    }
  } catch {
    // Ignore blocked audio contexts
  }
}

/**
 * Minimal herringbone weave zipper with 24 interlocking metallic teeth,
 * velocity-hinged pull-tab, and copyable vault key reveal.
 */
export function ZipperReveal({
  theme = "dark",
  finish = "brass",
  secretLabel = "Private Key",
  secretCode = "TACTILE-26",
  defaultProgress = 0.18,
  soundEnabled = true,
  className,
}: ZipperRevealProps) {
  const [progress, setProgress] = React.useState(clamp(defaultProgress, 0, 1));
  const [tabTilt, setTabTilt] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  const trackRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{ id: number; lastX: number } | null>(null);
  const lastToothRef = React.useRef(
    Math.floor(clamp(defaultProgress, 0, 1) * ZIP_TEETH)
  );
  const tiltTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const soundRef = React.useRef(soundEnabled);
  const uid = React.useId().replace(/:/g, "");
  const isDark = theme === "dark";
  const isBrass = finish === "brass";

  React.useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  React.useEffect(() => {
    const clamped = clamp(defaultProgress, 0, 1);
    setProgress(clamped);
    lastToothRef.current = Math.floor(clamped * ZIP_TEETH);
  }, [defaultProgress]);

  React.useEffect(() => {
    return () => {
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const spacing = (ZIP_END - ZIP_START) / (ZIP_TEETH - 1);
  const sliderX = ZIP_START + progress * (ZIP_END - ZIP_START);

  const openAt = React.useCallback(
    (x: number) => {
      const dist = sliderX - x;
      if (dist <= 0) return 0;
      const t = clamp(dist / 78, 0, 1);
      return t * t * (3 - 2 * t);
    },
    [sliderX]
  );

  const updateProgressFromClientX = React.useCallback((clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !dragRef.current) return;
    const relX = ((clientX - rect.left) / rect.width) * ZIP_W;
    const nextP = clamp((relX - ZIP_START) / (ZIP_END - ZIP_START), 0, 1);

    const deltaX = clientX - dragRef.current.lastX;
    dragRef.current.lastX = clientX;
    setTabTilt(clamp(-deltaX * 2.4, -22, 22));
    if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
    tiltTimerRef.current = setTimeout(() => setTabTilt(0), 140);

    const toothIdx = Math.floor(nextP * ZIP_TEETH);
    if (toothIdx !== lastToothRef.current) {
      lastToothRef.current = toothIdx;
      playSound("zip", soundRef.current, nextP);
    }
    setProgress(nextP);
  }, []);

  React.useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      updateProgressFromClientX(e.clientX);
    };
    const onUp = (e: PointerEvent) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      dragRef.current = null;
      setTabTilt(0);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [updateProgressFromClientX]);

  const handleSliderDown = React.useCallback(
    (e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      dragRef.current = { id: e.pointerId, lastX: e.clientX };
    },
    []
  );

  const handleCopyCode = React.useCallback(async () => {
    const ok = await safeCopyText(secretCode);
    if (ok) {
      playSound("copy", soundEnabled);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  }, [secretCode, soundEnabled]);

  const {
    topPanelD,
    bottomPanelD,
    topTapeD,
    bottomTapeD,
    topSeamD,
    bottomSeamD,
    teeth,
  } = React.useMemo(() => {
    const samples = 44;
    const topPts: string[] = [];
    const botPts: string[] = [];
    const topTapePts: string[] = [];
    const botTapePts: string[] = [];
    const topSeamPts: string[] = [];
    const botSeamPts: string[] = [];

    for (let i = samples; i >= 0; i--) {
      const x = (i / samples) * ZIP_W;
      const open = openAt(x) * 48;
      const yTop = ZIP_MID - open - 1.5;
      const yBot = ZIP_MID + open + 1.5;

      topPts.push(`${x.toFixed(1)} ${yTop.toFixed(1)}`);
      botPts.push(`${x.toFixed(1)} ${yBot.toFixed(1)}`);
      topTapePts.push(`${x.toFixed(1)} ${(yTop + 7).toFixed(1)}`);
      botTapePts.push(`${x.toFixed(1)} ${(yBot - 7).toFixed(1)}`);
      topSeamPts.push(`${x.toFixed(1)} ${(yTop - 11).toFixed(1)}`);
      botSeamPts.push(`${x.toFixed(1)} ${(yBot + 11).toFixed(1)}`);
    }

    const teethArr = [];
    for (let i = 0; i < ZIP_TEETH; i++) {
      const tx = ZIP_START + i * spacing;
      const open = openAt(tx);
      const ySpread = open * 48;
      teethArr.push({
        i,
        tx,
        open,
        yTop: ZIP_MID - ySpread,
        yBot: ZIP_MID + ySpread,
        rotTop: -open * 17,
        rotBot: open * 17,
      });
    }

    return {
      topPanelD: `M 0 0 L ${ZIP_W} 0 L ${ZIP_W} ${ZIP_MID - 1.5} L ${topPts.join(" L ")} L 0 ${ZIP_MID - 1.5} Z`,
      bottomPanelD: `M 0 ${ZIP_H} L ${ZIP_W} ${ZIP_H} L ${ZIP_W} ${ZIP_MID + 1.5} L ${botPts.join(" L ")} L 0 ${ZIP_MID + 1.5} Z`,
      topTapeD: `M ${ZIP_W} ${ZIP_MID - 1} L ${topPts.join(" L ")} L 0 ${ZIP_MID + 6} L ${topTapePts.slice().reverse().join(" L ")} Z`,
      bottomTapeD: `M ${ZIP_W} ${ZIP_MID + 1} L ${botPts.join(" L ")} L 0 ${ZIP_MID - 6} L ${botTapePts.slice().reverse().join(" L ")} Z`,
      topSeamD: `M ${topSeamPts.join(" L ")}`,
      bottomSeamD: `M ${botSeamPts.join(" L ")}`,
      teeth: teethArr,
    };
  }, [openAt, spacing]);

  const fabricFill = isDark ? "#18191f" : "#e6e0d4";
  const fabricStroke = isDark ? "#2a2d38" : "#cbc3b2";
  const tapeFill = isDark ? "#0e0f13" : "#c8c0af";
  const seamStroke = isBrass
    ? isDark
      ? "rgba(228,197,140,0.26)"
      : "rgba(92,70,36,0.28)"
    : isDark
      ? "rgba(212,212,216,0.22)"
      : "rgba(63,63,70,0.25)";
  const accentHex = isBrass ? "#e4c58c" : "#d4d4d8";
  const sliderStroke = isBrass ? "#5c3f14" : "#3f3f46";
  const holeFill = isBrass ? "#3d290c" : "#27272a";

  const weaveId = `zp-weave-${uid}`;
  const toothGradId = `zp-tooth-${uid}`;
  const pullGradId = `zp-pull-${uid}`;

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[680px] select-none flex-col items-center justify-center gap-3.5 px-1",
        className
      )}
    >
      <div
        ref={trackRef}
        role="slider"
        aria-label="Zipper reveal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            setProgress((p) => {
              const np = clamp(p + 0.08, 0, 1);
              if (np !== p) playSound("zip", soundEnabled, np);
              return np;
            });
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setProgress((p) => {
              const np = clamp(p - 0.08, 0, 1);
              if (np !== p) playSound("zip", soundEnabled, np);
              return np;
            });
          }
        }}
        className={cn(
          "relative aspect-[540/156] w-full overflow-hidden rounded-2xl border focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50",
          isDark ? "border-white/[0.09]" : "border-black/[0.1]"
        )}
        style={{ backgroundColor: "#0a0b0e" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center px-6"
          style={{ background: "#0b0c10" }}
        >
          <div className="flex flex-col items-center gap-2 text-neutral-100 sm:flex-row sm:gap-4">
            <span
              className="font-mono text-[9.5px] uppercase tracking-[0.26em] opacity-75"
              style={{ color: accentHex }}
            >
              {secretLabel}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              tabIndex={progress > 0.55 ? 0 : -1}
              className={cn(
                "flex items-center gap-2.5 rounded-full border bg-white/[0.05] px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#faf5e8] transition-all sm:text-sm",
                progress > 0.55
                  ? "cursor-pointer hover:bg-white/[0.1]"
                  : "pointer-events-none opacity-60"
              )}
              style={{
                borderColor: isBrass
                  ? "rgba(228,197,140,0.32)"
                  : "rgba(212,212,216,0.28)",
              }}
            >
              <span>{copied ? "COPIED" : secretCode}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" style={{ color: accentHex }} />
              )}
            </button>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${ZIP_W} ${ZIP_H}`}
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <pattern
              id={weaveId}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 4 L 4 0 L 8 4 M 0 8 L 4 4 L 8 8"
                fill="none"
                stroke={fabricStroke}
                strokeWidth="0.7"
                opacity="0.55"
              />
            </pattern>
            <linearGradient id={toothGradId} x1="0" y1="0" x2="0" y2="1">
              {isBrass ? (
                <>
                  <stop offset="0%" stopColor="#f5e3b6" />
                  <stop offset="48%" stopColor="#cfa253" />
                  <stop offset="100%" stopColor="#805c1f" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#f4f4f5" />
                  <stop offset="48%" stopColor="#a1a1aa" />
                  <stop offset="100%" stopColor="#52525b" />
                </>
              )}
            </linearGradient>
            <linearGradient id={pullGradId} x1="0" y1="0" x2="1" y2="1">
              {isBrass ? (
                <>
                  <stop offset="0%" stopColor="#f7ecd0" />
                  <stop offset="45%" stopColor="#d4a652" />
                  <stop offset="100%" stopColor="#775419" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#fafafa" />
                  <stop offset="45%" stopColor="#a1a1aa" />
                  <stop offset="100%" stopColor="#3f3f46" />
                </>
              )}
            </linearGradient>
          </defs>

          <path d={topTapeD} fill={tapeFill} opacity="0.94" />
          <path d={bottomTapeD} fill={tapeFill} opacity="0.94" />

          <path d={topPanelD} fill={fabricFill} />
          <path d={topPanelD} fill={`url(#${weaveId})`} />
          <path d={bottomPanelD} fill={fabricFill} />
          <path d={bottomPanelD} fill={`url(#${weaveId})`} />

          <path
            d={topSeamD}
            fill="none"
            stroke={seamStroke}
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <path
            d={bottomSeamD}
            fill="none"
            stroke={seamStroke}
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {teeth.map((t) => (
            <g key={t.i}>
              <g
                transform={`translate(${t.tx.toFixed(1)}, ${t.yTop.toFixed(1)}) rotate(${t.rotTop.toFixed(1)})`}
              >
                <rect
                  x="-3.5"
                  y="-7.4"
                  width="7"
                  height="10.6"
                  rx="2.6"
                  fill="rgba(0,0,0,0.36)"
                  transform="translate(0.5, 1.2)"
                />
                <rect
                  x="-3.5"
                  y="-7.6"
                  width="7"
                  height="10.6"
                  rx="2.6"
                  fill={`url(#${toothGradId})`}
                />
                <rect
                  x="-2"
                  y="-5.6"
                  width="2"
                  height="5.2"
                  rx="1"
                  fill="rgba(255,255,255,0.58)"
                />
              </g>
              <g
                transform={`translate(${(t.tx + spacing * 0.48).toFixed(1)}, ${t.yBot.toFixed(1)}) rotate(${t.rotBot.toFixed(1)})`}
              >
                <rect
                  x="-3.5"
                  y="-2.2"
                  width="7"
                  height="10.6"
                  rx="2.6"
                  fill="rgba(0,0,0,0.36)"
                  transform="translate(0.5, 1.2)"
                />
                <rect
                  x="-3.5"
                  y="-2.9"
                  width="7"
                  height="10.6"
                  rx="2.6"
                  fill={`url(#${toothGradId})`}
                />
                <rect
                  x="-2"
                  y="-1"
                  width="2"
                  height="5.2"
                  rx="1"
                  fill="rgba(255,255,255,0.58)"
                />
              </g>
            </g>
          ))}

          <rect
            x="28"
            y={ZIP_MID - 12}
            width="7.5"
            height="24"
            rx="2.5"
            fill={`url(#${toothGradId})`}
          />
          <rect
            x={ZIP_END + 13}
            y={ZIP_MID - 12}
            width="7.5"
            height="24"
            rx="2.5"
            fill={`url(#${toothGradId})`}
            opacity="0.7"
          />

          <g
            transform={`translate(${sliderX.toFixed(1)}, ${ZIP_MID})`}
            className="pointer-events-auto cursor-grab active:cursor-grabbing"
            style={{ touchAction: "none" }}
            onPointerDown={handleSliderDown}
          >
            <circle cx="0" cy="0" r="44" fill="transparent" />

            <path
              d="M -18 -13 L 14 -16 C 22 -16, 25 -10, 25 0 C 25 10, 22 16, 14 16 L -18 13 Z"
              fill="rgba(0,0,0,0.44)"
              transform="translate(2, 4)"
            />
            <path
              d="M -18 -13 L 14 -16 C 22 -16, 25 -10, 25 0 C 25 10, 22 16, 14 16 L -18 13 Z"
              fill={`url(#${pullGradId})`}
              stroke={sliderStroke}
              strokeWidth="1"
            />
            <rect
              x="-5.5"
              y="-4"
              width="11"
              height="8"
              rx="2.8"
              fill={holeFill}
            />

            <g transform={`translate(-2, 0) rotate(${tabTilt.toFixed(1)})`}>
              <rect
                x="-48"
                y="-8.5"
                width="48"
                height="17"
                rx="8.5"
                fill={`url(#${pullGradId})`}
                stroke={sliderStroke}
                strokeWidth="1"
                style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.4))" }}
              />
              <rect
                x="-40"
                y="-3.2"
                width="12"
                height="6.4"
                rx="3.2"
                fill={holeFill}
                opacity="0.88"
              />
              <line
                x1="-20"
                y1="-4.5"
                x2="-20"
                y2="4.5"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="-15"
                y1="-4.5"
                x2="-15"
                y2="4.5"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </div>

      <div className="flex w-full items-center justify-between gap-4 px-1">
        <div className="flex max-w-[205px] flex-1 items-center gap-2.5">
          <div
            className={cn(
              "h-[2px] flex-1 overflow-hidden rounded-full",
              isDark ? "bg-white/10" : "bg-black/10"
            )}
          >
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${Math.round(progress * 100)}%`,
                background: isBrass
                  ? "linear-gradient(90deg, #a67c32, #e8cf97)"
                  : "linear-gradient(90deg, #71717a, #e4e4e7)",
              }}
            />
          </div>
          <span className="w-8 font-mono text-[9.5px] tabular-nums opacity-45">
            {Math.round(progress * 100)}%
          </span>
        </div>

        <span
          className={cn(
            "font-mono text-[10px] tracking-wide opacity-50",
            isDark ? "text-neutral-300" : "text-neutral-700"
          )}
        >
          {progress > 0.65
            ? `Tap ${secretCode} to copy`
            : "Slide pull-tab right"}
        </span>
      </div>
    </div>
  );
}

export default ZipperReveal;
