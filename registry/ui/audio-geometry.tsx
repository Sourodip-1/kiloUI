"use client";

import * as React from "react";
import { Play, Pause, Volume2, VolumeX, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useAudioGeometry,
  type SyntheticAudioPreset,
} from "@/packages/primitives";

export type AudioGeometryVariant = "porsche-ds" | "vercel-geist" | "ft-origami";

export interface AudioGeometryProps {
  /** Kilo UI design-system preset variant. */
  variant?: AudioGeometryVariant;
  /** Built-in musical synthesizer track. */
  preset?: SyntheticAudioPreset;
  /** Beat-anticipation lookahead window in milliseconds. */
  lookaheadMs?: number;
  /** Play audio and geometry in reverse. */
  reverse?: boolean;
  /** Optional override for reduced-motion behavior. */
  reducedMotion?: boolean;
  className?: string;
}

const TRACKS: { id: SyntheticAudioPreset; label: string; bpm: string }[] = [
  { id: "percussive-pulse", label: "Midnight Pulse", bpm: "120 BPM" },
  { id: "ambient-swell", label: "Warm Horizon", bpm: "84 BPM" },
  { id: "polyrhythm", label: "Clockwork", bpm: "108 BPM" },
];

const SAMPLE_RATE = 22050;
const DURATION_SEC = 8;

/** Synthesizes warm, genuinely musical PCM loops for real Web Audio playback. */
function synthesizeMusicalLoop(preset: SyntheticAudioPreset): Float32Array {
  const len = DURATION_SEC * SAMPLE_RATE;
  const pcm = new Float32Array(len);

  let seed = preset === "percussive-pulse" ? 1337 : preset === "ambient-swell" ? 4242 : 9001;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    let out = 0;

    if (preset === "percussive-pulse") {
      // Warm 4-on-the-floor electronic groove (Am7 - Fmaj7 - C - G)
      const beat = t % 0.5;
      const bar = Math.floor(t / 2) % 4;
      const roots = [110, 87.31, 130.81, 98.0];
      const chords = [
        [220, 261.63, 329.63, 392],
        [174.61, 220, 261.63, 329.63],
        [261.63, 329.63, 392, 523.25],
        [196, 246.94, 293.66, 392],
      ];

      // Punchy rounded kick
      const kickEnv = Math.exp(-beat * 14);
      const kickPitch = 52 + 88 * Math.exp(-beat * 34);
      const kick = Math.sin(2 * Math.PI * kickPitch * beat) * kickEnv * 0.58;

      // Off-beat silky hi-hat
      const hatPhase = (t + 0.25) % 0.5;
      const hatEnv = Math.exp(-hatPhase * 42);
      const hat = (rand() * 2 - 1) * hatEnv * 0.08;

      // Soft pulsing bass
      const bassEnv = Math.pow(Math.min(1, beat / 0.04), 0.7) * Math.exp(-beat * 5);
      const bass = Math.sin(2 * Math.PI * roots[bar] * t) * bassEnv * 0.22;

      // Gentle chord stab
      const stabBeat = t % 1.0;
      const stabEnv = Math.exp(-stabBeat * 4.5);
      const c = chords[bar];
      let pad = 0;
      for (let n = 0; n < c.length; n++) {
        pad += Math.sin(2 * Math.PI * c[n] * t) * 0.045;
      }
      out = kick + hat + bass + pad * stabEnv;
    } else if (preset === "ambient-swell") {
      // Lush drifting warm pad (Fmaj7 <-> Dm9)
      const prog = Math.floor(t / 4) % 2;
      const freqs = prog === 0 ? [174.61, 220, 261.63, 329.63] : [146.83, 220, 261.63, 329.63];
      const swell = 0.28 + 0.72 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 4), 1.3);
      let chord = 0;
      for (let n = 0; n < freqs.length; n++) {
        const detune = 1 + (n % 2 === 0 ? 0.002 : -0.002);
        chord += Math.sin(2 * Math.PI * freqs[n] * t) * 0.1;
        chord += Math.sin(2 * Math.PI * freqs[n] * detune * t) * 0.06;
      }
      const sub = Math.sin(2 * Math.PI * (prog === 0 ? 87.31 : 73.42) * t) * 0.18;
      const bellPhase = t % 2.0;
      const bellFreq = prog === 0 ? 523.25 : 440;
      const bell = Math.sin(2 * Math.PI * bellFreq * t) * Math.exp(-bellPhase * 2.2) * 0.07;
      out = (chord + sub) * swell + bell;
    } else {
      // Clockwork: warm marimba/kalimba polyrhythm (4 against 3)
      const p4 = t % 0.55;
      const p3 = t % 0.366;
      const step = Math.floor(t / 0.366) % 8;
      const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 440, 392];
      const marimba =
        (Math.sin(2 * Math.PI * scale[step] * t) + 0.25 * Math.sin(4 * Math.PI * scale[step] * t)) *
        Math.exp(-p3 * 11) *
        0.24;
      const kick = Math.sin(2 * Math.PI * (64 + 65 * Math.exp(-p4 * 32)) * p4) * Math.exp(-p4 * 15) * 0.36;
      const tick = (rand() * 2 - 1) * Math.exp(-(t % 0.183) * 65) * 0.05;
      out = marimba + kick + tick;
    }

    // Gentle fade edges for seamless looping
    const edge = Math.min(1, i / 400, (len - 1 - i) / 400);
    pcm[i] = Math.max(-0.95, Math.min(0.95, out * edge * 0.85));
  }

  return pcm;
}

function getVariantTheme(variant: AudioGeometryVariant) {
  if (variant === "ft-origami") {
    return {
      bg: "#fff1e5",
      surface: "#f7e5d6",
      fg: "#1c1917",
      muted: "#6b5d53",
      border: "#dcc7b6",
      accent: "#990f3d",
      ring: "rgba(28,25,23,0.14)",
      radius: "0px",
      pillRadius: "2px",
      isLight: true,
    };
  }
  if (variant === "vercel-geist") {
    return {
      bg: "#08080a",
      surface: "#121215",
      fg: "#f4f4f5",
      muted: "#8e8e93",
      border: "rgba(255,255,255,0.12)",
      accent: "#f4f4f5",
      ring: "rgba(255,255,255,0.12)",
      radius: "12px",
      pillRadius: "9999px",
      isLight: false,
    };
  }
  return {
    bg: "#0e0e12",
    surface: "#16161c",
    fg: "#f8fafc",
    muted: "#94a3b8",
    border: "rgba(255,255,255,0.1)",
    accent: "#d5001c",
    ring: "rgba(255,255,255,0.1)",
    radius: "8px",
    pillRadius: "6px",
    isLight: false,
  };
}

export function AudioGeometry({
  variant = "porsche-ds",
  preset: presetProp = "percussive-pulse",
  lookaheadMs = 120,
  reverse: reverseProp = false,
  reducedMotion: reducedMotionOverride,
  className,
}: AudioGeometryProps) {
  const theme = getVariantTheme(variant);
  const [preset, setPreset] = React.useState<SyntheticAudioPreset>(presetProp);
  const [lastPresetProp, setLastPresetProp] = React.useState<SyntheticAudioPreset>(presetProp);
  if (presetProp !== lastPresetProp) {
    setLastPresetProp(presetProp);
    setPreset(presetProp);
  }
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [reverse, setReverse] = React.useState(reverseProp);
  const [lastReverseProp, setLastReverseProp] = React.useState(reverseProp);
  if (reverseProp !== lastReverseProp) {
    setLastReverseProp(reverseProp);
    setReverse(reverseProp);
  }
  const [timeSec, setTimeSec] = React.useState(1.4);

  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const sourceNodeRef = React.useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = React.useRef<GainNode | null>(null);
  const timeRef = React.useRef(timeSec);
  const waveRef = React.useRef<HTMLDivElement>(null);
  const draggingRef = React.useRef(false);

  React.useEffect(() => {
    timeRef.current = timeSec;
  }, [timeSec]);

  const forwardPcm = React.useMemo(() => synthesizeMusicalLoop(preset), [preset]);
  const reversePcm = React.useMemo(() => {
    const rev = new Float32Array(forwardPcm.length);
    for (let i = 0; i < forwardPcm.length; i++) {
      rev[i] = forwardPcm[forwardPcm.length - 1 - i];
    }
    return rev;
  }, [forwardPcm]);

  const { buffer, energyAt } = useAudioGeometry(forwardPcm, {
    durationSec: DURATION_SEC,
    sampleRate: SAMPLE_RATE,
    lookaheadMs,
    reducedMotionOverride,
  });

  const stopAudioNode = React.useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // Already stopped
      }
      sourceNodeRef.current = null;
    }
  }, []);

  const startAudioAt = React.useCallback(
    (startSec: number, isRev: boolean) => {
      if (typeof window === "undefined") return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      if (!gainNodeRef.current) {
        gainNodeRef.current = ctx.createGain();
        gainNodeRef.current.connect(ctx.destination);
      }
      gainNodeRef.current.gain.setValueAtTime(muted ? 0 : 0.72, ctx.currentTime);

      stopAudioNode();

      const activePcm = isRev ? reversePcm : forwardPcm;
      const audioBuf = ctx.createBuffer(1, activePcm.length, SAMPLE_RATE);
      audioBuf.getChannelData(0).set(activePcm);

      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.loop = true;
      src.connect(gainNodeRef.current);

      const offset = isRev
        ? Math.max(0, Math.min(DURATION_SEC - 0.01, DURATION_SEC - startSec))
        : Math.max(0, Math.min(DURATION_SEC - 0.01, startSec));
      src.start(0, offset);
      sourceNodeRef.current = src;
    },
    [forwardPcm, reversePcm, muted, stopAudioNode]
  );

  // Sync mute state smoothly
  React.useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(muted ? 0 : 0.72, audioCtxRef.current.currentTime, 0.02);
    }
  }, [muted]);

  // Restart audio when track or reverse changes while playing
  React.useEffect(() => {
    if (playing) {
      startAudioAt(timeRef.current, reverse);
    } else {
      stopAudioNode();
    }
    return () => {
      stopAudioNode();
    };
  }, [playing, reverse, preset, startAudioAt, stopAudioNode]);

  // Clean up AudioContext on unmount
  React.useEffect(() => {
    return () => {
      stopAudioNode();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopAudioNode]);

  // Visual playhead clock
  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTimeSec((prev) => {
        const next = prev + (reverse ? -dt : dt);
        if (next < 0) return DURATION_SEC + (next % DURATION_SEC);
        if (next >= DURATION_SEC) return next % DURATION_SEC;
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reverse]);

  const sample = React.useMemo(
    () =>
      energyAt(timeSec, {
        lookaheadMs,
        playbackRate: reverse ? -1 : 1,
      }),
    [energyAt, timeSec, lookaheadMs, reverse]
  );

  const bars = React.useMemo(() => {
    const count = 64;
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const s = Math.floor((i / count) * buffer.frameCount);
      const e = Math.max(s + 1, Math.floor(((i + 1) / count) * buffer.frameCount));
      let acc = 0;
      for (let j = s; j < e; j++) acc += buffer.rms[j];
      out.push(acc / (e - s));
    }
    return out;
  }, [buffer]);

  const ringBars = React.useMemo(() => {
    const count = 48;
    const out: { angle: number; length: number }[] = [];
    for (let i = 0; i < count; i++) {
      const offsetSec = ((i / count) * 0.9 - 0.45);
      const s = energyAt(Math.max(0, Math.min(DURATION_SEC, timeSec + offsetSec)));
      const weight = i % 3 === 0 ? s.low : i % 3 === 1 ? s.mid : s.high;
      out.push({
        angle: (i / count) * Math.PI * 2 - Math.PI / 2,
        length: 6 + weight * 26 + s.beat * 8,
      });
    }
    return out;
  }, [energyAt, timeSec]);

  const scrubToClientX = (clientX: number) => {
    const el = waveRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const nextSec = ratio * DURATION_SEC;
    setTimeSec(nextSec);
    if (playing) {
      startAudioAt(nextSec, reverse);
    }
  };

  const track = TRACKS.find((t) => t.id === preset) ?? TRACKS[0];
  const playRatio = timeSec / DURATION_SEC;
  const lookRatio = sample.lookaheadTime / DURATION_SEC;
  const fmt = (sec: number) => `0:${Math.floor(sec).toString().padStart(2, "0")}`;

  return (
    <div
      className={cn("w-full max-w-[600px] border overflow-hidden select-none", className)}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        borderRadius: theme.radius,
        color: theme.fg,
      }}
    >
      {/* Track header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b"
        style={{ borderColor: theme.border }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause track" : "Play track"}
            className="flex size-8 shrink-0 items-center justify-center transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: theme.accent,
              color: variant === "vercel-geist" ? "#09090b" : "#ffffff",
              borderRadius: theme.pillRadius,
            }}
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5 ml-0.5" />}
          </button>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-tight truncate">{track.label}</p>
            <p className="text-[11px] leading-tight" style={{ color: theme.muted }}>
              {track.bpm} · {playing ? (reverse ? "Playing backwards" : "Live audio") : "Click play to listen"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex border overflow-hidden"
            style={{ borderColor: theme.border, borderRadius: theme.pillRadius, backgroundColor: theme.surface }}
          >
            {TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPreset(t.id)}
                className="px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: preset === t.id ? theme.accent : "transparent",
                  color:
                    preset === t.id
                      ? variant === "vercel-geist"
                        ? "#09090b"
                        : "#ffffff"
                      : theme.muted,
                }}
              >
                {t.label.split(" ")[t.label.split(" ").length - 1]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sculptural radial acoustic centerpiece */}
      <div className="relative flex flex-col items-center justify-center py-5 px-4">
        <svg viewBox="0 0 220 180" className="w-full max-w-[260px] h-[180px]" aria-label="Audio reactive radial geometry">
          {/* Outer reference rings */}
          <circle cx={110} cy={90} r={78} fill="none" stroke={theme.ring} strokeWidth={1} strokeDasharray="2 5" />
          <circle
            cx={110}
            cy={90}
            r={50 + sample.anticipation * 14}
            fill="none"
            stroke={theme.accent}
            strokeOpacity={0.28 + sample.anticipation * 0.4}
            strokeWidth={1.2}
          />
          <circle cx={110} cy={90} r={42} fill="none" stroke={theme.border} strokeWidth={1} />

          {/* 48 radial frequency spokes */}
          {ringBars.map((bar, idx) => {
            const innerR = 44;
            const x1 = 110 + Math.cos(bar.angle) * innerR;
            const y1 = 90 + Math.sin(bar.angle) * innerR;
            const x2 = 110 + Math.cos(bar.angle) * (innerR + bar.length);
            const y2 = 90 + Math.sin(bar.angle) * (innerR + bar.length);
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={idx % 4 === 0 ? theme.accent : theme.fg}
                strokeOpacity={idx % 4 === 0 ? 0.92 : 0.45}
                strokeWidth={idx % 4 === 0 ? 2 : 1.25}
                strokeLinecap="round"
              />
            );
          })}

          {/* Inner pulsing core */}
          <circle
            cx={110}
            cy={90}
            r={16 + sample.beat * 14}
            fill={theme.accent}
            fillOpacity={0.14 + sample.beat * 0.16}
          />
          <circle
            cx={110}
            cy={90}
            r={8 + sample.low * 8}
            fill={theme.accent}
          />
        </svg>

        <div className="flex items-center gap-4 text-[11px] font-mono tabular-nums mt-1" style={{ color: theme.muted }}>
          <span>{fmt(timeSec)}</span>
          <span style={{ color: theme.fg }}>{playing ? (reverse ? "REV -1×" : "FWD +1×") : "READY"}</span>
          <span>{fmt(DURATION_SEC)}</span>
        </div>
      </div>

      {/* Mirrored waveform scrubber & transport */}
      <div
        className="px-4 py-3 border-t space-y-2.5"
        style={{ borderColor: theme.border, backgroundColor: theme.surface }}
      >
        <div
          ref={waveRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubToClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) scrubToClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          className="relative h-12 flex items-center gap-[2px] cursor-pointer"
        >
          {bars.map((val, idx) => {
            const ratio = idx / bars.length;
            const active = ratio <= playRatio;
            return (
              <div key={idx} className="flex-1 flex items-center justify-center h-full">
                <div
                  className="w-full"
                  style={{
                    height: `${Math.max(12, Math.round(val * 96))}%`,
                    backgroundColor: active ? theme.accent : theme.border,
                    opacity: active ? 1 : 0.72,
                    borderRadius: "1px",
                  }}
                />
              </div>
            );
          })}
          {/* Playhead */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-[1.5px]"
            style={{ left: `${playRatio * 100}%`, backgroundColor: theme.fg }}
          />
          {/* Subtle anticipation preview window */}
          <div
            className="pointer-events-none absolute top-1 bottom-1 border-r"
            style={{
              left: `${Math.min(playRatio, lookRatio) * 100}%`,
              width: `${Math.abs(lookRatio - playRatio) * 100}%`,
              backgroundColor: theme.accent,
              opacity: 0.14,
              borderColor: theme.accent,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <button
            type="button"
            onClick={() => setReverse((r) => !r)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border font-medium transition-colors cursor-pointer"
            style={{
              borderColor: reverse ? theme.accent : theme.border,
              color: reverse ? theme.fg : theme.muted,
              borderRadius: theme.pillRadius,
            }}
          >
            <ArrowLeftRight className="size-3" />
            {reverse ? "Reverse On" : "Forward"}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border font-medium transition-colors cursor-pointer"
            style={{
              borderColor: theme.border,
              color: muted ? theme.muted : theme.fg,
              borderRadius: theme.pillRadius,
            }}
          >
            {muted ? <VolumeX className="size-3" /> : <Volume2 className="size-3" />}
            {muted ? "Muted" : "Sound On"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AudioGeometry;
