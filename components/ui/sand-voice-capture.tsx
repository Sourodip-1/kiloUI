"use client";

import * as React from "react";
import { Check, Copy, Mic, Square, X } from "lucide-react";

export type SandSurfaceTheme = "dark" | "light";

export interface SandVoiceCaptureProps {
  /** Surface theme: warm obsidian ("dark") or warm archival paper ("light"). */
  theme?: SandSurfaceTheme;
  /** Fractal noise grain overlay opacity (0 to 0.45). */
  grainOpacity?: number;
  /** Demo phrase streamed during recording simulation. */
  demoPhrase?: string;
  /** Optional callback fired when transcript updates. */
  onTranscriptChange?: (transcript: string) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

const DEFAULT_DEMO_PHRASE =
  "Ship the v2.4 design tokens to staging and notify the frontend team once edge checks pass.";

function getCardSurfaceStyle(isDark: boolean, highlightColor?: string): React.CSSProperties {
  return {
    background: isDark
      ? "radial-gradient(130% 115% at 15% 8%, #1c1b1f 0%, #101012 62%, #09090b 100%)"
      : "radial-gradient(130% 115% at 15% 8%, #faf8f4 0%, #f1ede5 65%, #e8e2d7 100%)",
    border: highlightColor
      ? `1px solid ${highlightColor}`
      : isDark
      ? "1px solid rgba(255,255,255,0.085)"
      : "1px solid rgba(24,24,27,0.11)",
    boxShadow: isDark
      ? "0 14px 38px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.05)"
      : "0 10px 26px rgba(24,24,27,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
  };
}

function GrainLayer({ opacity, theme }: { opacity: number; theme: SandSurfaceTheme }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      style={{
        opacity,
        mixBlendMode: theme === "dark" ? "overlay" : "multiply",
      }}
    >
      <filter id={`sand-voice-grain-${id}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#sand-voice-grain-${id})`} />
    </svg>
  );
}

/**
 * SandVoiceCapture — Acoustic sand-particle dictation card.
 * Rests as a calm horizon strip, then expands into a multi-band sand wave
 * while streaming a copy-ready transcript.
 */
export function SandVoiceCapture({
  theme = "dark",
  grainOpacity = 0.2,
  demoPhrase = DEFAULT_DEMO_PHRASE,
  onTranscriptChange,
  className = "",
}: SandVoiceCaptureProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [recording, setRecording] = React.useState(false);
  const [transcript, setTranscript] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const recordingRef = React.useRef(recording);
  const onTranscriptRef = React.useRef(onTranscriptChange);

  React.useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  React.useEffect(() => {
    onTranscriptRef.current = onTranscriptChange;
  }, [onTranscriptChange]);

  const isDark = theme === "dark";

  React.useEffect(() => {
    if (!recording) return;
    const words = demoPhrase.split(" ");
    let idx = 0;
    setTranscript("");
    onTranscriptRef.current?.("");

    const interval = window.setInterval(() => {
      idx += 1;
      const next = words.slice(0, idx).join(" ");
      setTranscript(next);
      onTranscriptRef.current?.(next);
      if (idx >= words.length) {
        window.clearInterval(interval);
        setRecording(false);
      }
    }, 220);

    return () => window.clearInterval(interval);
  }, [recording, demoPhrase]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const root = rootRef.current;
    if (!canvas || !container || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cw = container.clientWidth || 340;
    const ch = 78;

    const resize = () => {
      cw = container.clientWidth || 340;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const cols = 64;
    const rows = 5;
    let energy = 0;
    let rafId = 0;
    let isVisible = true;

    const drawFrame = (now: number) => {
      const t = now * 0.001;
      const targetEnergy = recordingRef.current ? 1 : 0;
      energy += (targetEnergy - energy) * 0.08;

      ctx.clearRect(0, 0, cw, ch);

      const primary = isDark ? "#f5f5f4" : "#1c1917";
      const activeTint = isDark ? "#fde68a" : "#b45309";

      const padX = 8;
      const spanX = Math.max(10, cw - padX * 2);
      const midY = ch / 2;

      for (let c = 0; c < cols; c++) {
        const frac = c / (cols - 1);
        const x = padX + frac * spanX;
        const envelope = Math.sin(frac * Math.PI);

        const speech =
          Math.sin(c * 0.28 - t * 6.5) * 0.55 +
          Math.sin(c * 0.14 + t * 3.8) * 0.35 +
          Math.cos(c * 0.45 - t * 8.2) * 0.25;
        const idleBreath = Math.sin(c * 0.2 + t * 1.4) * 2.2;

        const amp = (idleBreath * (1 - energy) + speech * 22 * energy) * envelope;

        for (let r = 0; r < rows; r++) {
          const rNorm = (r - (rows - 1) / 2) / ((rows - 1) / 2);
          const spread = rNorm * (2.2 + energy * Math.abs(amp) * 0.55);
          const y = midY + amp * 0.55 + spread;

          const centerWeight = 1 - Math.abs(rNorm) * 0.55;
          const alpha = (0.24 + energy * 0.72) * centerWeight * (0.45 + 0.55 * envelope);

          ctx.beginPath();
          ctx.arc(x, y, 1.05 + energy * 0.28 * centerWeight, 0, Math.PI * 2);
          ctx.fillStyle = energy > 0.35 && Math.abs(rNorm) < 0.4 ? activeTint : primary;
          ctx.globalAlpha = Math.max(0.08, Math.min(0.96, alpha));
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    drawFrame(performance.now());
    rafId = requestAnimationFrame(animate);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isDark]);

  const handleCopy = async () => {
    if (!transcript) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(transcript);
      }
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full rounded-[22px] overflow-hidden p-6 flex flex-col justify-between gap-4 ${
        isDark ? "text-zinc-100" : "text-zinc-900"
      } ${className}`}
      style={getCardSurfaceStyle(
        isDark,
        recording
          ? isDark
            ? "rgba(253, 230, 138, 0.38)"
            : "rgba(180, 83, 9, 0.38)"
          : undefined
      )}
    >
      <GrainLayer opacity={grainOpacity} theme={theme} />

      <div className="relative z-30 flex items-center justify-between">
        <div>
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
              recording
                ? isDark
                  ? "text-amber-200"
                  : "text-amber-700"
                : isDark
                ? "text-zinc-400"
                : "text-zinc-500"
            }`}
          >
            {recording ? "Listening…" : "Voice Prompt"}
          </span>
          <h3 className="text-base font-semibold tracking-tight mt-0.5">
            Acoustic sand dictation
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setRecording((r) => !r)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
            recording
              ? isDark
                ? "bg-amber-200 text-zinc-950"
                : "bg-amber-700 text-white"
              : isDark
              ? "bg-zinc-100 text-zinc-950 hover:bg-white"
              : "bg-zinc-900 text-stone-100 hover:bg-zinc-800"
          }`}
        >
          {recording ? (
            <>
              <Square className="w-3 h-3 fill-current" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5" />
              <span>Record</span>
            </>
          )}
        </button>
      </div>

      <div ref={containerRef} className="relative z-30 w-full h-[78px]">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      <div className="relative z-30 flex items-end justify-between gap-3 min-h-[36px]">
        <p className={`text-xs leading-relaxed flex-1 ${transcript ? (isDark ? "text-zinc-200" : "text-zinc-800") : "text-zinc-500"}`}>
          {transcript || "Press Record to stream a voice note through the sand wave."}
        </p>

        {transcript && !recording && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy transcript"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.04] border-white/10 text-zinc-200 hover:border-white/25"
                  : "bg-black/[0.04] border-black/10 text-zinc-800 hover:border-black/25"
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTranscript("");
                onTranscriptRef.current?.("");
              }}
              aria-label="Clear transcript"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/[0.04] border-white/10 text-zinc-400 hover:text-zinc-100"
                  : "bg-black/[0.04] border-black/10 text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
