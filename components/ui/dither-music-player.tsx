"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

// --- utils.ts ---
export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b))
      return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b))
      return [r, g, b];
  }
  return [255, 255, 255];
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// --- Procedural Demo WAV Synthesizer ---
const demoBlobCache = new Map<string, string>();

function getDemoTrackUrl(seed: string): string {
  if (typeof window === "undefined") return "";
  const cached = demoBlobCache.get(seed);
  if (cached) return cached;

  const sampleRate = 22050;
  const durationSec = 8;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  const chordSets: Record<string, number[][]> = {
    "synth:midnight": [
      [220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 349.23],
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
    ],
    "synth:velvet": [
      [246.94, 293.66, 369.99, 440.0],
      [220.0, 261.63, 329.63, 415.3],
      [196.0, 246.94, 293.66, 369.99],
      [185.0, 220.0, 277.18, 329.63],
    ],
    "synth:solstice": [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ],
  };

  const chords = chordSets[seed] ?? chordSets["synth:midnight"];
  const beatLen = 0.5;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.floor(t / 2) % chords.length;
    const chord = chords[chordIdx];
    const chordEnv = Math.exp(-((t % 2) * 0.85));

    let pad = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      pad +=
        Math.sin(2 * Math.PI * f * t) * 0.14 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.04;
    }
    pad *= 0.45 + 0.55 * chordEnv;

    const beatT = t % beatLen;
    const kickFreq = 52 + 88 * Math.exp(-beatT * 28);
    const kick =
      Math.sin(2 * Math.PI * kickFreq * beatT) * Math.exp(-beatT * 9) * 0.34;

    const fadeIn = Math.min(1, t / 0.04);
    const fadeOut = Math.min(1, (durationSec - t) / 0.08);
    const sample = Math.max(
      -0.95,
      Math.min(0.95, (pad + kick) * fadeIn * fadeOut)
    );
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  demoBlobCache.set(seed, url);
  return url;
}

// --- dither.frag.ts ---
/**
 * Ordered 8x8 Bayer WebGL fragment shader for MusicPlayer.
 * Kept as a TS string export so both Vite and Next.js App Router/Turbopack
 * bundle it with zero extra loader configuration.
 */
export const DITHER_FRAG_SHADER = /* glsl */ `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_cell;
uniform vec3 u_color;
uniform float u_bias;
uniform float u_dissolve;
uniform float u_hasOld;
uniform float u_hasNew;
uniform float u_aspectOld;
uniform float u_aspectNew;
uniform vec2 u_thumbCenter;
uniform float u_shockProgress;
uniform float u_shockActive;
uniform vec2 u_shockOrigin;
uniform float u_shockWidth;
uniform float u_shockMaxRadius;

uniform sampler2D u_texOld;
uniform sampler2D u_texNew;

float bayer2(vec2 p) {
  vec2 c = floor(mod(p, 2.0));
  return mod(c.x * 2.0 + c.y * 3.0, 4.0);
}

float bayer8(vec2 p) {
  float b0 = bayer2(p);
  float b1 = bayer2(floor(p * 0.5));
  float b2 = bayer2(floor(p * 0.25));
  return (b2 * 16.0 + b1 * 4.0 + b0 + 0.5) / 64.0;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float luminance(vec3 c) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  l = pow(max(l, 0.0), 0.9);
  return clamp((l - 0.5) * 1.25 + 0.5, 0.0, 1.0);
}

vec2 coverUv(vec2 uv, vec2 res, float texAspect) {
  float cardAspect = res.x / max(res.y, 1.0);
  vec2 scaled = uv;
  if (cardAspect > texAspect) {
    float ratio = texAspect / cardAspect;
    scaled.y = uv.y * ratio;
  } else {
    float ratio = cardAspect / max(texAspect, 0.01);
    scaled.x = (uv.x - 0.5) * ratio + 0.5;
  }
  return clamp(scaled, 0.0, 1.0);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
  vec2 cellIdx = floor(frag / u_cell);
  vec2 cellCenter = (cellIdx + 0.5) * u_cell;
  vec2 uv = clamp(cellCenter / u_resolution, 0.0, 1.0);

  float vMask = 1.0;
  if (uv.y > 0.55) {
    vMask = mix(0.25, 0.0, smoothstep(0.55, 0.70, uv.y));
  } else if (uv.y > 0.30) {
    vMask = mix(0.85, 0.25, smoothstep(0.30, 0.55, uv.y));
  } else {
    vMask = mix(1.0, 0.85, smoothstep(0.0, 0.30, uv.y));
  }
  if (vMask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float bayer = bayer8(cellIdx);
  float noiseL = 0.22 + 0.28 * hash12(cellIdx);

  vec2 uvOld = coverUv(uv, u_resolution, u_aspectOld);
  vec2 uvNew = coverUv(uv, u_resolution, u_aspectNew);

  vec3 rgbOld = u_hasOld > 0.5 ? texture2D(u_texOld, uvOld).rgb : u_color;
  vec3 rgbNew = u_hasNew > 0.5 ? texture2D(u_texNew, uvNew).rgb : u_color;

  float lumOld = u_hasOld > 0.5 ? luminance(rgbOld) : noiseL;
  float lumNew = u_hasNew > 0.5 ? luminance(rgbNew) : noiseL;

  float radial = length(cellCenter - u_thumbCenter) / max(length(u_resolution), 1.0);
  float threshold = 0.7 * clamp(radial * 1.15, 0.0, 1.0) + 0.3 * bayer;
  float mixFactor = smoothstep(threshold - 0.08, threshold + 0.08, u_dissolve);
  float L = mix(lumOld, lumNew, mixFactor);
  vec3 artRgb = mix(rgbOld, rgbNew, mixFactor);

  float artGray = dot(artRgb, vec3(0.299, 0.587, 0.114));
  vec3 dotColor = clamp(mix(vec3(artGray), artRgb, 1.28), 0.0, 1.0);
  if (u_hasNew < 0.5 && u_hasOld < 0.5) {
    dotColor = u_color;
  }

  float shockBias = 0.0;
  if (u_shockActive > 0.5) {
    float dist = length(cellCenter - u_shockOrigin);
    float ringPos = u_shockProgress * u_shockMaxRadius;
    float ringDist = abs(dist - ringPos);
    float ring = exp(-(ringDist * ringDist) / (2.0 * u_shockWidth * u_shockWidth * 0.25));
    shockBias = 0.5 * ring * (1.0 - u_shockProgress);
  }

  float totalBias = u_bias + shockBias;
  float eps = 0.08;
  float radius = 0.46 * u_cell * smoothstep(-eps, eps, L + totalBias - bayer);

  float d = length(frag - cellCenter);
  float aa = 0.65;
  float circle = 1.0 - smoothstep(radius - aa, radius + aa, d);

  float maxAlpha = (u_hasNew < 0.5 && u_hasOld < 0.5) ? 0.08 : 0.42;
  float alpha = circle * vMask * maxAlpha;

  gl_FragColor = vec4(dotColor * alpha, alpha);
}
`;

// --- useRafLoop.ts ---
export type RafSubscriber = (dt: number, nowMs: number) => boolean;

export interface AdaptiveQualityState {
  cellSize: number;
  disablePointerDepth: boolean;
  freezeBackground: boolean;
}

export interface SharedRafController {
  subscribe: (id: string, fn: RafSubscriber) => () => void;
  wake: () => void;
  getQuality: () => AdaptiveQualityState;
  onQualityChange: (listener: (q: AdaptiveQualityState) => void) => () => void;
}

export function useRafLoop(
  containerRef: React.RefObject<HTMLElement | null>
): SharedRafController {
  const subscribersRef = React.useRef<Map<string, RafSubscriber>>(new Map());
  const qualityListenersRef = React.useRef<
    Set<(q: AdaptiveQualityState) => void>
  >(new Set());
  const rafIdRef = React.useRef<number | null>(null);
  const lastTimeRef = React.useRef<number>(0);
  const visibleRef = React.useRef<boolean>(true);
  const onScreenRef = React.useRef<boolean>(true);
  const overBudgetMsRef = React.useRef<number>(0);

  const qualityRef = React.useRef<AdaptiveQualityState>({
    cellSize: 2.5,
    disablePointerDepth: false,
    freezeBackground: false,
  });

  const emitQuality = React.useCallback((next: AdaptiveQualityState) => {
    qualityRef.current = next;
    for (const listener of qualityListenersRef.current) {
      listener(next);
    }
  }, []);

  const stop = React.useCallback(() => {
    if (
      rafIdRef.current !== null &&
      typeof cancelAnimationFrame !== "undefined"
    ) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTimeRef.current = 0;
  }, []);

  const tick = React.useCallback(
    (nowMs: number) => {
      rafIdRef.current = null;
      if (!visibleRef.current || !onScreenRef.current) {
        lastTimeRef.current = 0;
        return;
      }

      const prev = lastTimeRef.current || nowMs;
      const rawDt = Math.max(0, (nowMs - prev) / 1000);
      lastTimeRef.current = nowMs;
      const dt = Math.min(rawDt, 1 / 30);

      const frameStart =
        typeof performance !== "undefined" ? performance.now() : nowMs;
      let keepAlive = false;
      for (const fn of subscribersRef.current.values()) {
        if (fn(dt, nowMs)) {
          keepAlive = true;
        }
      }
      const frameCost =
        (typeof performance !== "undefined" ? performance.now() : nowMs) -
        frameStart;

      if (rawDt > 0 && (rawDt > 0.022 || frameCost > 10)) {
        overBudgetMsRef.current += rawDt * 1000;
        if (overBudgetMsRef.current >= 2000) {
          overBudgetMsRef.current = 0;
          const q = qualityRef.current;
          if (q.cellSize < 6) {
            emitQuality({ ...q, cellSize: 6 });
          } else if (!q.disablePointerDepth) {
            emitQuality({ ...q, disablePointerDepth: true });
          } else if (!q.freezeBackground) {
            emitQuality({ ...q, freezeBackground: true });
          }
        }
      } else {
        overBudgetMsRef.current = Math.max(
          0,
          overBudgetMsRef.current - rawDt * 500
        );
      }

      if (keepAlive && typeof requestAnimationFrame !== "undefined") {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        lastTimeRef.current = 0;
      }
    },
    [emitQuality]
  );

  const wake = React.useCallback(() => {
    if (
      typeof window === "undefined" ||
      typeof requestAnimationFrame === "undefined"
    )
      return;
    if (!visibleRef.current || !onScreenRef.current) return;
    if (rafIdRef.current !== null) return;
    lastTimeRef.current = performance.now();
    rafIdRef.current = requestAnimationFrame(tick);
  }, [tick]);

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      visibleRef.current = !document.hidden;
      if (!visibleRef.current) {
        stop();
      } else {
        wake();
      }
    };
    visibleRef.current = !document.hidden;
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [stop, wake]);

  React.useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        onScreenRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          stop();
        } else {
          wake();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [containerRef, stop, wake]);

  React.useEffect(() => () => stop(), [stop]);

  return React.useMemo(
    () => ({
      subscribe: (id: string, fn: RafSubscriber) => {
        subscribersRef.current.set(id, fn);
        wake();
        return () => {
          subscribersRef.current.delete(id);
        };
      },
      wake,
      getQuality: () => qualityRef.current,
      onQualityChange: (listener: (q: AdaptiveQualityState) => void) => {
        qualityListenersRef.current.add(listener);
        return () => {
          qualityListenersRef.current.delete(listener);
        };
      },
    }),
    [wake]
  );
}

// --- Squircle.tsx ---
export function getSquirclePath(
  width: number,
  height: number,
  radius: number,
  smoothing = 0.6
): string {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  if (w === 0 || h === 0) return "";

  const maxR = Math.min(w, h) / 2;
  const r = Math.max(0, Math.min(radius, maxR));
  if (r <= 0.5) {
    return `M0,0 H${w} V${h} H0 Z`;
  }

  const p = Math.min(maxR, r * (1 + smoothing * 0.48));
  const k = r * (0.45 * (1 - smoothing * 0.35));

  return [
    `M ${p.toFixed(2)},0`,
    `L ${(w - p).toFixed(2)},0`,
    `C ${(w - k).toFixed(2)},0 ${w.toFixed(2)},${k.toFixed(2)} ${w.toFixed(2)},${p.toFixed(2)}`,
    `L ${w.toFixed(2)},${(h - p).toFixed(2)}`,
    `C ${w.toFixed(2)},${(h - k).toFixed(2)} ${(w - k).toFixed(2)},${h.toFixed(2)} ${(w - p).toFixed(2)},${h.toFixed(2)}`,
    `L ${p.toFixed(2)},${h.toFixed(2)}`,
    `C ${k.toFixed(2)},${h.toFixed(2)} 0,${(h - k).toFixed(2)} 0,${(h - p).toFixed(2)}`,
    `L 0,${p.toFixed(2)}`,
    `C 0,${k.toFixed(2)} ${k.toFixed(2)},0 ${p.toFixed(2)},0`,
    "Z",
  ].join(" ");
}

export interface SquircleProps {
  radius: number;
  smoothing?: number;
  strokeColor?: string;
  topHighlightColor?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function Squircle({
  radius,
  smoothing = 0.6,
  strokeColor,
  topHighlightColor,
  className,
  style,
  children,
}: SquircleProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const gradId = React.useId().replace(/:/g, "");

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const path = React.useMemo(
    () => getSquirclePath(size.w, size.h, radius, smoothing),
    [size.w, size.h, radius, smoothing]
  );

  return (
    <div
      ref={ref}
      className={`relative ${className ?? ""}`}
      style={{
        ...style,
        clipPath: path ? `path('${path}')` : undefined,
        WebkitClipPath: path ? `path('${path}')` : undefined,
      }}
    >
      {children}

      {(strokeColor || topHighlightColor) && size.w > 0 && size.h > 0 ? (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size.w} ${size.h}`}
          className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          fill="none"
        >
          {topHighlightColor ? (
            <defs>
              <linearGradient id={`${gradId}-hi`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={topHighlightColor} />
                <stop offset="28%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
          ) : null}
          {strokeColor ? (
            <path
              d={path}
              stroke={strokeColor}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          {topHighlightColor ? (
            <path
              d={path}
              stroke={`url(#${gradId}-hi)`}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
        </svg>
      ) : null}
    </div>
  );
}

export function SquircleFocusRing({
  size,
  radius,
  visible,
}: {
  size: number;
  radius: number;
  visible: boolean;
}) {
  const pad = 3;
  const outer = size + pad * 2;
  const path = React.useMemo(
    () => getSquirclePath(size + pad, size + pad, radius + pad * 0.5, 0.6),
    [size, pad, radius]
  );

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${outer} ${outer}`}
      className="pointer-events-none absolute -inset-[3px] z-30 transition-opacity duration-150"
      style={{ width: outer, height: outer, opacity: visible ? 1 : 0 }}
      fill="none"
    >
      <g transform={`translate(${pad * 0.5}, ${pad * 0.5})`}>
        <path d={path} stroke="rgba(255, 255, 255, 0.8)" strokeWidth={2} />
      </g>
    </svg>
  );
}

// --- useAudioEngine.ts ---
export interface MusicTrack {
  src: string;
  title: string;
  artist: string;
  artwork: string;
}

export const DEFAULT_MUSIC_TRACKS: MusicTrack[] = [
  {
    src: "synth:midnight",
    title: "Midnight Signal",
    artist: "Kilo Studio",
    artwork:
      "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=512&q=80",
  },
  {
    src: "synth:velvet",
    title: "Velvet Telemetry",
    artist: "Analog Ensemble",
    artwork:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=512&q=80",
  },
  {
    src: "synth:solstice",
    title: "Solstice Drift",
    artist: "Monolith FM",
    artwork:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=512&q=80",
  },
];

export type PlayerStatus =
  | "loading"
  | "ready"
  | "playing"
  | "paused"
  | "buffering"
  | "error"
  | "ended";

export interface AudioEngineState {
  status: PlayerStatus;
  trackIndex: number;
  duration: number;
  isBuffering: boolean;
  volume: number;
  muted: boolean;
}

export interface AudioEngineControls {
  state: AudioEngineState;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  retry: () => void;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
  getCurrentTime: () => number;
  getBufferedRatio: () => number;
  sampleSpectrum: (dt: number) => { bands: Float32Array; bass: number };
  getBass: () => number;
}

const BAND_COUNT = 24;

function computeLogBandEdges(
  sampleRate: number,
  binCount: number
): Array<[number, number]> {
  const nyquist = sampleRate / 2;
  const fMin = 40;
  const fMax = Math.min(12000, nyquist);
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < BAND_COUNT; i += 1) {
    const f0 = fMin * Math.pow(fMax / fMin, i / BAND_COUNT);
    const f1 = fMin * Math.pow(fMax / fMin, (i + 1) / BAND_COUNT);
    const b0 = Math.max(1, Math.floor((f0 / nyquist) * binCount));
    const b1 = Math.max(
      b0,
      Math.min(binCount - 1, Math.ceil((f1 / nyquist) * binCount))
    );
    edges.push([b0, b1]);
  }
  return edges;
}

function syntheticSpectrum(t: number, out: Float32Array): void {
  for (let i = 0; i < BAND_COUNT; i += 1) {
    const freq = 2.1 + i * 0.73;
    const phase = i * 1.37;
    const wave =
      0.5 +
      0.28 * Math.sin(t * freq + phase) +
      0.16 * Math.sin(t * (freq * 1.61) - phase * 0.5) +
      0.08 * Math.cos(t * 7.4 + i * 2.1);
    const tilt = 1 - i * 0.05;
    out[i] = Math.max(0.04, Math.min(1, wave * tilt));
  }
}

export function useAudioEngine(
  tracks: MusicTrack[],
  autoPlay: boolean,
  onTrackChange?: (index: number, track: MusicTrack) => void,
  options?: { volume?: number; muted?: boolean; defaultTrackIndex?: number }
): AudioEngineControls {
  const initialIndex =
    tracks.length > 0
      ? Math.max(0, Math.min(tracks.length - 1, options?.defaultTrackIndex ?? 0))
      : 0;
  const [trackIndex, setTrackIndex] = React.useState(initialIndex);
  const [status, setStatus] = React.useState<PlayerStatus>("loading");
  const [duration, setDuration] = React.useState(0);
  const [isBuffering, setIsBuffering] = React.useState(false);
  const [volume, setVolumeState] = React.useState(() =>
    Math.max(0, Math.min(1, options?.volume ?? 1))
  );
  const [muted, setMutedState] = React.useState(() =>
    Boolean(options?.muted ?? false)
  );

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const analyserRef = React.useRef<AnalyserNode | null>(null);
  const freqDataRef = React.useRef<Uint8Array<ArrayBuffer> | null>(null);
  const bandEdgesRef = React.useRef<Array<[number, number]> | null>(null);
  const sourceConnectedRef = React.useRef(false);

  const smoothedBandsRef = React.useRef<Float32Array>(
    new Float32Array(BAND_COUNT)
  );
  const rawBandsRef = React.useRef<Float32Array>(new Float32Array(BAND_COUNT));
  const autoGainRef = React.useRef(0.35);
  const smoothedBassRef = React.useRef(0);
  const bufferingTimerRef = React.useRef<number | null>(null);
  const wantPlayRef = React.useRef(autoPlay);
  const lastMediaPosAtRef = React.useRef(0);

  const tracksRef = React.useRef(tracks);
  tracksRef.current = tracks;
  const trackIndexRef = React.useRef(trackIndex);
  trackIndexRef.current = trackIndex;
  const statusRef = React.useRef(status);
  statusRef.current = status;
  const onTrackChangeRef = React.useRef(onTrackChange);
  onTrackChangeRef.current = onTrackChange;

  const ensureAudioGraph = React.useCallback(() => {
    if (typeof window === "undefined") return;
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ??
        (
          window as unknown as {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;
      if (!Ctor) return;
      try {
        const ctx = new Ctor();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0;

        if (!sourceConnectedRef.current) {
          const source = ctx.createMediaElementSource(audio);
          source.connect(analyser);
          analyser.connect(ctx.destination);
          sourceConnectedRef.current = true;
        }

        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);
        bandEdgesRef.current = computeLogBandEdges(
          ctx.sampleRate,
          analyser.frequencyBinCount
        );
      } catch {
        // Fallback synthetic spectrum will run if Web Audio cannot attach.
      }
    }

    if (audioCtxRef.current?.state === "suspended") {
      void audioCtxRef.current.resume().catch(() => undefined);
    }
  }, []);

  const clearBufferingTimer = React.useCallback(() => {
    if (bufferingTimerRef.current !== null) {
      window.clearTimeout(bufferingTimerRef.current);
      bufferingTimerRef.current = null;
    }
    setIsBuffering(false);
  }, []);

  const updateMediaSessionPosition = React.useCallback(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator))
      return;
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0)
      return;
    try {
      navigator.mediaSession.setPositionState({
        duration: audio.duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.duration, Math.max(0, audio.currentTime || 0)),
      });
    } catch {
      // Some browsers reject position updates during load.
    }
  }, []);

  const loadTrack = React.useCallback(
    (index: number, autoplayAfterLoad: boolean) => {
      const audio = audioRef.current;
      const list = tracksRef.current;
      if (!audio || list.length === 0) return;
      const safe = ((index % list.length) + list.length) % list.length;
      const track = list[safe];
      wantPlayRef.current = autoplayAfterLoad;
      clearBufferingTimer();
      setTrackIndex(safe);
      setStatus("loading");
      setDuration(0);
      audio.src = track.src.startsWith("synth:")
        ? getDemoTrackUrl(track.src)
        : track.src;
      audio.load();
      if (autoplayAfterLoad) {
        ensureAudioGraph();
        void audio.play().catch(() => {
          setStatus("paused");
        });
      }
      onTrackChangeRef.current?.(safe, track);
    },
    [clearBufferingTimer, ensureAudioGraph]
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new window.Audio();
    audio.preload = "metadata";
    audio.crossOrigin = "anonymous";
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
      if (statusRef.current === "loading") {
        setStatus(wantPlayRef.current ? "playing" : "ready");
      }
      updateMediaSessionPosition();
    };
    const onCanPlay = () => {
      clearBufferingTimer();
      if (
        statusRef.current === "loading" ||
        statusRef.current === "buffering"
      ) {
        setStatus(audio.paused ? "ready" : "playing");
      }
    };
    const onPlay = () => {
      clearBufferingTimer();
      setStatus("playing");
    };
    const onPause = () => {
      clearBufferingTimer();
      if (!audio.ended) setStatus("paused");
    };
    const onWaiting = () => {
      if (bufferingTimerRef.current !== null) return;
      bufferingTimerRef.current = window.setTimeout(() => {
        bufferingTimerRef.current = null;
        if (!audio.paused && !audio.ended) {
          setIsBuffering(true);
          setStatus("buffering");
        }
      }, 250);
    };
    const onPlaying = () => {
      clearBufferingTimer();
      setStatus("playing");
    };
    const onEnded = () => {
      clearBufferingTimer();
      wantPlayRef.current = false;
      setStatus("ended");
    };
    const onError = () => {
      clearBufferingTimer();
      wantPlayRef.current = false;
      setStatus("error");
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    if (tracksRef.current.length > 0) {
      loadTrack(initialIndex, autoPlay);
    }

    return () => {
      clearBufferingTimer();
      audio.pause();
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.src = "";
      audioRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [
    autoPlay,
    clearBufferingTimer,
    initialIndex,
    loadTrack,
    updateMediaSessionPosition,
  ]);

  React.useEffect(() => {
    if (options?.volume !== undefined) {
      setVolumeState(Math.max(0, Math.min(1, options.volume)));
    }
  }, [options?.volume]);

  React.useEffect(() => {
    if (options?.muted !== undefined) {
      setMutedState(Boolean(options.muted));
    }
  }, [options?.muted]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const tracksKey = tracks.map((t) => t.src).join("|");
  const prevTracksKeyRef = React.useRef(tracksKey);
  React.useEffect(() => {
    if (prevTracksKeyRef.current === tracksKey) return;
    prevTracksKeyRef.current = tracksKey;
    if (tracks.length === 0) {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = "";
      }
      setStatus("ready");
      setDuration(0);
      return;
    }
    const nextIdx = Math.max(
      0,
      Math.min(tracks.length - 1, trackIndexRef.current)
    );
    loadTrack(nextIdx, wantPlayRef.current);
  }, [tracksKey, tracks.length, loadTrack]);

  const setVolume = React.useCallback((next: number) => {
    setVolumeState(Math.max(0, Math.min(1, next)));
  }, []);

  const setMuted = React.useCallback((next: boolean) => {
    setMutedState(next);
  }, []);

  const play = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    ensureAudioGraph();
    wantPlayRef.current = true;
    if (audio.ended) audio.currentTime = 0;
    void audio.play().catch((err: unknown) => {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "AbortError") {
        wantPlayRef.current = false;
        setStatus("paused");
      } else {
        setStatus("error");
      }
    });
  }, [ensureAudioGraph]);

  const pause = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    wantPlayRef.current = false;
    audio.pause();
  }, []);

  const togglePlay = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (statusRef.current === "error") {
      loadTrack(trackIndexRef.current, true);
      return;
    }
    if (audio.paused || audio.ended) {
      play();
    } else {
      pause();
    }
  }, [loadTrack, pause, play]);

  const next = React.useCallback(() => {
    if (tracksRef.current.length < 2) return;
    const shouldPlay =
      statusRef.current === "playing" || statusRef.current === "buffering";
    loadTrack(trackIndexRef.current + 1, shouldPlay);
  }, [loadTrack]);

  const prev = React.useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      updateMediaSessionPosition();
      return;
    }
    if (tracksRef.current.length < 2) {
      if (audio) audio.currentTime = 0;
      return;
    }
    const shouldPlay =
      statusRef.current === "playing" || statusRef.current === "buffering";
    loadTrack(trackIndexRef.current - 1, shouldPlay);
  }, [loadTrack, updateMediaSessionPosition]);

  const seek = React.useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const max = Number.isFinite(audio.duration) ? audio.duration : 0;
      const clamped = Math.max(0, Math.min(max || seconds, seconds));
      audio.currentTime = clamped;
      if (statusRef.current === "ended" && clamped < max) {
        setStatus("paused");
      }
      updateMediaSessionPosition();
    },
    [updateMediaSessionPosition]
  );

  const retry = React.useCallback(() => {
    loadTrack(trackIndexRef.current, true);
  }, [loadTrack]);

  React.useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator))
      return;
    const track = tracks[trackIndex];
    if (!track) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        artwork: track.artwork ? [{ src: track.artwork }] : [],
      });
      navigator.mediaSession.setActionHandler("play", play);
      navigator.mediaSession.setActionHandler("pause", pause);
      navigator.mediaSession.setActionHandler("previoustrack", prev);
      navigator.mediaSession.setActionHandler("nexttrack", next);
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number") seek(details.seekTime);
      });
    } catch {
      // Ignore MediaSession errors in restricted environments.
    }
    return () => {
      try {
        navigator.mediaSession.setActionHandler("play", null);
        navigator.mediaSession.setActionHandler("pause", null);
        navigator.mediaSession.setActionHandler("previoustrack", null);
        navigator.mediaSession.setActionHandler("nexttrack", null);
        navigator.mediaSession.setActionHandler("seekto", null);
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, [tracks, trackIndex, play, pause, prev, next, seek]);

  const getCurrentTime = React.useCallback(() => {
    return audioRef.current?.currentTime ?? 0;
  }, []);

  const getBufferedRatio = React.useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0)
      return 0;
    const len = audio.buffered.length;
    if (len === 0) return 0;
    return Math.min(1, audio.buffered.end(len - 1) / audio.duration);
  }, []);

  const sampleSpectrum = React.useCallback(
    (dt: number) => {
      const audio = audioRef.current;
      const playing = Boolean(audio && !audio.paused && !audio.ended);
      const raw = rawBandsRef.current;
      const smoothed = smoothedBandsRef.current;

      if (playing && typeof performance !== "undefined") {
        const now = performance.now();
        if (now - lastMediaPosAtRef.current >= 1000) {
          lastMediaPosAtRef.current = now;
          updateMediaSessionPosition();
        }
      }

      if (playing && audio) {
        const analyser = analyserRef.current;
        const data = freqDataRef.current;
        const edges = bandEdgesRef.current;
        let maxVal = 0;

        if (analyser && data && edges) {
          analyser.getByteFrequencyData(data);
          for (let i = 0; i < BAND_COUNT; i += 1) {
            const [b0, b1] = edges[i];
            let sum = 0;
            for (let b = b0; b <= b1; b += 1) sum += data[b];
            const mean = sum / Math.max(1, b1 - b0 + 1) / 255;
            raw[i] = mean;
            if (mean > maxVal) maxVal = mean;
          }
        }

        if (maxVal < 0.005) {
          syntheticSpectrum(audio.currentTime || 0, raw);
        } else {
          if (maxVal > autoGainRef.current) {
            autoGainRef.current +=
              (maxVal - autoGainRef.current) * Math.min(1, dt / 0.12);
          } else {
            autoGainRef.current +=
              (maxVal - autoGainRef.current) * Math.min(1, dt / 4.0);
          }
          const gain = Math.max(0.18, autoGainRef.current);
          for (let i = 0; i < BAND_COUNT; i += 1) {
            raw[i] = Math.min(1, Math.pow(raw[i] / gain, 0.8));
          }
        }
      } else {
        raw.fill(0);
      }

      for (let i = 0; i < BAND_COUNT; i += 1) {
        const target = raw[i];
        const tau = target > smoothed[i] ? 0.035 : 0.18;
        smoothed[i] += (target - smoothed[i]) * Math.min(1, dt / tau);
      }

      const bassTarget =
        (smoothed[0] * 0.6 + smoothed[1] * 0.4) * (playing ? 1 : 0);
      const bassTau = bassTarget > smoothedBassRef.current ? 0.06 : 0.3;
      smoothedBassRef.current +=
        (bassTarget - smoothedBassRef.current) * Math.min(1, dt / bassTau);

      return { bands: smoothed, bass: smoothedBassRef.current };
    },
    [updateMediaSessionPosition]
  );

  const getBass = React.useCallback(() => smoothedBassRef.current, []);

  return React.useMemo(
    () => ({
      state: { status, trackIndex, duration, isBuffering, volume, muted },
      togglePlay,
      play,
      pause,
      next,
      prev,
      seek,
      retry,
      setVolume,
      setMuted,
      getCurrentTime,
      getBufferedRatio,
      sampleSpectrum,
      getBass,
    }),
    [
      status,
      trackIndex,
      duration,
      isBuffering,
      volume,
      muted,
      togglePlay,
      play,
      pause,
      next,
      prev,
      seek,
      retry,
      setVolume,
      setMuted,
      getCurrentTime,
      getBufferedRatio,
      sampleSpectrum,
      getBass,
    ]
  );
}

// --- DitherBackground.tsx ---
const VERT_SHADER = /* glsl */ `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

function parseHexColor(hex: string): [number, number, number] {
  const [r, g, b] = parseHexRgb(hex);
  return [r / 255, g / 255, b / 255];
}

function easeInOutCubicBezier(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  let s = u;
  for (let i = 0; i < 4; i += 1) {
    const inv = 1 - s;
    const x =
      3 * inv * inv * s * 0.65 + 3 * inv * s * s * 0.35 + s * s * s;
    const dx =
      3 * inv * inv * 0.65 +
      6 * inv * s * (0.35 - 0.65) +
      3 * s * s * (1 - 0.35);
    if (Math.abs(dx) < 1e-5) break;
    s = Math.max(0, Math.min(1, s - (x - u) / dx));
  }
  return s * s * s;
}

export interface DitherBackgroundProps {
  artworkSrc: string;
  color: string;
  grain: number;
  isPlaying: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
  shockwaveKey: number;
  getBass: () => number;
  thumbCenter?: { x: number; y: number };
  playCenter?: { x: number; y: number };
  raf: SharedRafController;
}

interface GlState {
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer | null;
  texOld: WebGLTexture | null;
  texNew: WebGLTexture | null;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  src: string
): { shader: WebGLShader | null; log: string | null } {
  const shader = gl.createShader(type);
  if (!shader) return { shader: null, log: "createShader returned null" };
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "unknown compile error";
    console.warn("[MusicPlayer] Shader compile log:", log);
    gl.deleteShader(shader);
    return { shader: null, log };
  }
  return { shader, log: null };
}

function createPlaceholderTexture(
  gl: WebGLRenderingContext | WebGL2RenderingContext
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 255])
  );
  return tex;
}

export const DitherBackground = React.memo(function DitherBackground({
  artworkSrc,
  color,
  grain,
  isPlaying,
  isHovered,
  reducedMotion,
  shockwaveKey,
  getBass,
  thumbCenter = { x: 74, y: 74 },
  playCenter = { x: 200, y: 266 },
  raf,
}: DitherBackgroundProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const glStateRef = React.useRef<GlState | null>(null);
  const [glDisabled, setGlDisabled] = React.useState(false);

  const sizeRef = React.useRef({ cssW: 0, cssH: 0 });
  const hasOldRef = React.useRef(false);
  const hasNewRef = React.useRef(false);
  const aspectOldRef = React.useRef(1);
  const aspectNewRef = React.useRef(1);
  const dissolveRef = React.useRef(1);
  const dissolveActiveRef = React.useRef(false);

  const hoverBiasRef = React.useRef(0);
  const bassBiasRef = React.useRef(0);
  const lastBassStepAtRef = React.useRef(0);
  const targetBassBiasRef = React.useRef(0);

  const shockProgressRef = React.useRef(0);
  const shockActiveRef = React.useRef(false);
  const lastShockKeyRef = React.useRef(shockwaveKey);

  const propsRef = React.useRef({
    color,
    grain,
    isPlaying,
    isHovered,
    reducedMotion,
    thumbCenter,
    playCenter,
    getBass,
  });
  propsRef.current = {
    color,
    grain,
    isPlaying,
    isHovered,
    reducedMotion,
    thumbCenter,
    playCenter,
    getBass,
  };

  const drawFrame = React.useCallback(
    (dt: number, nowMs: number): boolean => {
      const state = glStateRef.current;
      const canvas = canvasRef.current;
      if (!state || !canvas) return false;

      const cssW = sizeRef.current.cssW || canvas.clientWidth;
      const cssH = sizeRef.current.cssH || canvas.clientHeight;
      if (cssW <= 0 || cssH <= 0) return false;

      const { gl, uniforms } = state;
      const p = propsRef.current;
      const quality = raf.getQuality();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.max(1, Math.round(cssW * dpr));
      const pxH = Math.max(1, Math.round(cssH * dpr));

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      let stillAnimating = false;

      const targetHover = p.isHovered ? 0.03 : 0;
      if (Math.abs(hoverBiasRef.current - targetHover) > 0.0004) {
        hoverBiasRef.current +=
          (targetHover - hoverBiasRef.current) * Math.min(1, dt / 0.12);
        stillAnimating = true;
      } else {
        hoverBiasRef.current = targetHover;
      }

      if (p.isPlaying && !p.reducedMotion && !quality.freezeBackground) {
        if (nowMs - lastBassStepAtRef.current >= 160) {
          lastBassStepAtRef.current = nowMs;
          targetBassBiasRef.current = p.getBass() * 0.07;
        }
        const tau =
          targetBassBiasRef.current > bassBiasRef.current ? 0.06 : 0.3;
        bassBiasRef.current +=
          (targetBassBiasRef.current - bassBiasRef.current) *
          Math.min(1, dt / tau);
        stillAnimating = true;
      } else if (Math.abs(bassBiasRef.current) > 0.0004) {
        bassBiasRef.current +=
          (0 - bassBiasRef.current) * Math.min(1, dt / 0.18);
        stillAnimating = true;
      } else {
        bassBiasRef.current = 0;
      }

      if (dissolveActiveRef.current) {
        const dur = p.reducedMotion ? 0.18 : 0.8;
        dissolveRef.current = Math.min(1, dissolveRef.current + dt / dur);
        if (dissolveRef.current >= 1) {
          dissolveActiveRef.current = false;
        } else {
          stillAnimating = true;
        }
      }

      if (shockActiveRef.current) {
        shockProgressRef.current = Math.min(
          1,
          shockProgressRef.current + dt / 0.6
        );
        if (shockProgressRef.current >= 1) {
          shockActiveRef.current = false;
          shockProgressRef.current = 0;
        } else {
          stillAnimating = true;
        }
      }

      const cellCss = Math.max(p.grain, quality.cellSize);
      const [r, g, b] = parseHexColor(p.color);
      const maxRadius = Math.hypot(cssW, cssH) * dpr;

      gl.viewport(0, 0, pxW, pxH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state.texOld);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, state.texNew);

      gl.uniform2f(uniforms.u_resolution, pxW, pxH);
      gl.uniform1f(uniforms.u_cell, cellCss * dpr);
      gl.uniform3f(uniforms.u_color, r, g, b);
      gl.uniform1f(
        uniforms.u_bias,
        hoverBiasRef.current + bassBiasRef.current
      );
      gl.uniform1f(
        uniforms.u_dissolve,
        easeInOutCubicBezier(dissolveRef.current)
      );
      gl.uniform1f(uniforms.u_hasOld, hasOldRef.current ? 1 : 0);
      gl.uniform1f(uniforms.u_hasNew, hasNewRef.current ? 1 : 0);
      gl.uniform1f(uniforms.u_aspectOld, aspectOldRef.current);
      gl.uniform1f(uniforms.u_aspectNew, aspectNewRef.current);
      gl.uniform2f(
        uniforms.u_thumbCenter,
        p.thumbCenter.x * dpr,
        p.thumbCenter.y * dpr
      );
      gl.uniform1f(uniforms.u_shockProgress, shockProgressRef.current);
      gl.uniform1f(uniforms.u_shockActive, shockActiveRef.current ? 1 : 0);
      gl.uniform2f(
        uniforms.u_shockOrigin,
        p.playCenter.x * dpr,
        p.playCenter.y * dpr
      );
      gl.uniform1f(uniforms.u_shockWidth, 60 * dpr);
      gl.uniform1f(uniforms.u_shockMaxRadius, maxRadius);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return stillAnimating;
    },
    [raf]
  );

  const initGl = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const opts: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    };
    const gl =
      canvas.getContext("webgl2", opts) ?? canvas.getContext("webgl", opts);
    if (!gl) {
      setGlDisabled(true);
      return false;
    }

    const vsRes = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
    const fsRes = compileShader(gl, gl.FRAGMENT_SHADER, DITHER_FRAG_SHADER);
    if (!vsRes.shader || !fsRes.shader) {
      setGlDisabled(true);
      return false;
    }
    const vs = vsRes.shader;
    const fs = fsRes.shader;

    const program = gl.createProgram();
    if (!program) {
      setGlDisabled(true);
      return false;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setGlDisabled(true);
      return false;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const texOld = createPlaceholderTexture(gl);
    const texNew = createPlaceholderTexture(gl);

    const uniformNames = [
      "u_resolution",
      "u_cell",
      "u_color",
      "u_bias",
      "u_dissolve",
      "u_hasOld",
      "u_hasNew",
      "u_aspectOld",
      "u_aspectNew",
      "u_thumbCenter",
      "u_shockProgress",
      "u_shockActive",
      "u_shockOrigin",
      "u_shockWidth",
      "u_shockMaxRadius",
      "u_texOld",
      "u_texNew",
    ];
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    for (const name of uniformNames) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    gl.useProgram(program);
    gl.uniform1i(uniforms.u_texOld, 0);
    gl.uniform1i(uniforms.u_texNew, 1);

    glStateRef.current = {
      gl,
      program,
      buffer: buf,
      texOld,
      texNew,
      uniforms,
    };
    return true;
  }, []);

  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    initGl();

    const updateSize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        sizeRef.current = { cssW: w, cssH: h };
        drawFrame(0, performance.now());
      }
    };

    updateSize();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateSize)
        : null;
    ro?.observe(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      glStateRef.current = null;
    };
    const onRestored = () => {
      if (initGl()) {
        drawFrame(0, performance.now());
        raf.wake();
      }
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      ro?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      const st = glStateRef.current;
      if (st) {
        if (st.texOld) st.gl.deleteTexture(st.texOld);
        if (st.texNew) st.gl.deleteTexture(st.texNew);
        if (st.buffer) st.gl.deleteBuffer(st.buffer);
        st.gl.deleteProgram(st.program);
      }
      glStateRef.current = null;
    };
  }, [drawFrame, initGl, raf]);

  React.useEffect(() => {
    if (!artworkSrc || glDisabled) return;
    let cancelled = false;

    const loadArtwork = async () => {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.src = artworkSrc;
        await img.decode();
        if (cancelled) return;

        const w = img.naturalWidth || 128;
        const h = img.naturalHeight || 128;
        const aspect = w / Math.max(1, h);
        const scale = Math.min(1, 128 / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));

        let source: TexImageSource = img;
        let bitmap: ImageBitmap | null = null;
        if (typeof createImageBitmap === "function") {
          try {
            bitmap = await createImageBitmap(img, {
              resizeWidth: targetW,
              resizeHeight: targetH,
              resizeQuality: "medium",
            });
            source = bitmap;
          } catch {
            source = img;
          }
        }
        if (cancelled) {
          bitmap?.close();
          return;
        }

        const state = glStateRef.current;
        if (!state) {
          bitmap?.close();
          return;
        }
        const { gl, texOld, texNew } = state;

        if (hasNewRef.current && texOld && texNew) {
          state.texOld = texNew;
          state.texNew = texOld;
          hasOldRef.current = true;
          aspectOldRef.current = aspectNewRef.current;
        }
        aspectNewRef.current = aspect;

        const uploadTarget = state.texNew;
        if (uploadTarget) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, uploadTarget);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          try {
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              source
            );
            hasNewRef.current = true;
          } catch {
            bitmap?.close();
            return;
          }
        }
        bitmap?.close();

        dissolveRef.current = 0;
        dissolveActiveRef.current = true;
        drawFrame(0, performance.now());
        raf.wake();
      } catch {
        // Ignore artwork decode errors
      }
    };

    void loadArtwork();
    return () => {
      cancelled = true;
    };
  }, [artworkSrc, drawFrame, glDisabled, raf]);

  React.useEffect(() => {
    drawFrame(0, performance.now());
    raf.wake();
  }, [isPlaying, isHovered, color, grain, drawFrame, raf]);

  React.useEffect(() => {
    if (shockwaveKey === lastShockKeyRef.current) return;
    lastShockKeyRef.current = shockwaveKey;
    if (propsRef.current.reducedMotion) return;
    shockProgressRef.current = 0;
    shockActiveRef.current = true;
    raf.wake();
  }, [shockwaveKey, raf]);

  React.useEffect(() => {
    return raf.subscribe("dither-bg", drawFrame);
  }, [drawFrame, raf]);

  if (glDisabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
});

// --- ProgressDots.tsx ---
export interface ProgressDotsProps {
  color: string;
  duration: number;
  isPlaying: boolean;
  isEnded: boolean;
  reducedMotion: boolean;
  getCurrentTime: () => number;
  getBufferedRatio: () => number;
  sampleSpectrum: (dt: number) => { bands: Float32Array; bass: number };
  onSeek: (seconds: number) => void;
  onScrubStateChange?: (scrubbing: boolean, scrubTime: number | null) => void;
  onDisplayTimeTick?: (seconds: number) => void;
  raf: SharedRafController;
}

const EQ_PITCH = 4;
const MAX_EQ_ROWS = 12;
const BAR_HEIGHT = 64;
const BUCKET_COUNT = 6;
const MAX_COLS = 160;

function formatSpokenTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  const mPart = mins === 1 ? "1 minute" : `${mins} minutes`;
  const sPart = secs === 1 ? "1 second" : `${secs} seconds`;
  return `${mPart} ${sPart}`;
}

function seededColJitter(col: number): number {
  const x = Math.sin(col * 12.9898 + 78.233) * 43758.5453;
  const frac = x - Math.floor(x);
  return 0.94 + frac * 0.12;
}

export const ProgressDots = React.memo(function ProgressDots({
  color,
  duration,
  isPlaying,
  isEnded,
  reducedMotion,
  getCurrentTime,
  getBufferedRatio,
  sampleSpectrum,
  onSeek,
  onScrubStateChange,
  onDisplayTimeTick,
  raf,
}: ProgressDotsProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const [hoverTime, setHoverTime] = React.useState<{
    x: number;
    time: number;
  } | null>(null);
  const [ariaNow, setAriaNow] = React.useState(0);

  const colHeightsRef = React.useRef<Float32Array>(new Float32Array(MAX_COLS));
  const colVelocitiesRef = React.useRef<Float32Array>(
    new Float32Array(MAX_COLS)
  );
  const peakHeightsRef = React.useRef<Float32Array>(new Float32Array(MAX_COLS));
  const peakHoldTimersRef = React.useRef<Float32Array>(
    new Float32Array(MAX_COLS)
  );
  const peakVelsRef = React.useRef<Float32Array>(new Float32Array(MAX_COLS));

  const bucketXRef = React.useRef<Float32Array[]>(
    Array.from(
      { length: BUCKET_COUNT },
      () => new Float32Array(MAX_COLS * (MAX_EQ_ROWS + 2))
    )
  );
  const bucketYRef = React.useRef<Float32Array[]>(
    Array.from(
      { length: BUCKET_COUNT },
      () => new Float32Array(MAX_COLS * (MAX_EQ_ROWS + 2))
    )
  );
  const bucketRRef = React.useRef<Float32Array[]>(
    Array.from(
      { length: BUCKET_COUNT },
      () => new Float32Array(MAX_COLS * (MAX_EQ_ROWS + 2))
    )
  );
  const bucketCountsRef = React.useRef<Int32Array>(
    new Int32Array(BUCKET_COUNT)
  );

  const displayPosRef = React.useRef(0);
  const snapNextRef = React.useRef(false);
  const mountStartRef = React.useRef<number | null>(null);
  const lastAriaAtRef = React.useRef(0);
  const lastUiSecondRef = React.useRef(-1);

  const pointerHoverXRef = React.useRef<number | null>(null);
  const scrubbingRef = React.useRef(false);
  const scrubRatioRef = React.useRef(0);

  const rippleActiveRef = React.useRef(false);
  const rippleOriginXRef = React.useRef(0);
  const rippleTimeRef = React.useRef(0);

  const cachedSizeRef = React.useRef({ w: 324, cols: 81 });

  const propsRef = React.useRef({
    color,
    duration,
    isPlaying,
    isEnded,
    reducedMotion,
    getCurrentTime,
    getBufferedRatio,
    sampleSpectrum,
    onSeek,
    onScrubStateChange,
    onDisplayTimeTick,
  });
  propsRef.current = {
    color,
    duration,
    isPlaying,
    isEnded,
    reducedMotion,
    getCurrentTime,
    getBufferedRatio,
    sampleSpectrum,
    onSeek,
    onScrubStateChange,
    onDisplayTimeTick,
  };

  const bucketStyles = React.useMemo(() => {
    const [r, g, b] = parseHexRgb(color);
    const alphas = [0.22, 0.34, 0.48, 0.64, 0.8, 0.95];
    return alphas.map((a) => `rgba(${r},${g},${b},${a})`);
  }, [color]);
  const bucketStylesRef = React.useRef(bucketStyles);
  bucketStylesRef.current = bucketStyles;

  const triggerRipple = React.useCallback(
    (originX: number) => {
      if (propsRef.current.reducedMotion) return;
      rippleActiveRef.current = true;
      rippleOriginXRef.current = originX;
      rippleTimeRef.current = 0;
      raf.wake();
    },
    [raf]
  );

  React.useEffect(() => {
    const node = wrapRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const updateSize = () => {
      const w = node.clientWidth || 324;
      const cols = Math.max(8, Math.min(MAX_COLS, Math.floor(w / EQ_PITCH)));
      cachedSizeRef.current = { w, cols };
      raf.wake();
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(node);
    return () => ro.disconnect();
  }, [raf]);

  React.useEffect(() => {
    raf.wake();
  }, [isPlaying, isEnded, duration, color, raf]);

  React.useEffect(() => {
    return raf.subscribe("progress-dots", (dt, nowMs) => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      if (mountStartRef.current === null) mountStartRef.current = nowMs;
      const mountElapsed = nowMs - mountStartRef.current;

      const p = propsRef.current;
      const { w, cols } = cachedSizeRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.max(1, Math.round(w * dpr));
      const pxH = Math.max(1, Math.round(BAR_HEIGHT * dpr));
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      let stillAnimating = false;
      const dur = p.duration > 0 ? p.duration : 1;
      const trueTime = p.getCurrentTime();
      const trueRatio = p.isEnded
        ? 1
        : Math.min(1, Math.max(0, trueTime / dur));

      const targetRatio = scrubbingRef.current
        ? scrubRatioRef.current
        : trueRatio;
      if (snapNextRef.current || scrubbingRef.current) {
        displayPosRef.current = targetRatio;
        snapNextRef.current = false;
      } else {
        const diff = targetRatio - displayPosRef.current;
        if (Math.abs(diff) > 0.0002) {
          displayPosRef.current += diff * Math.min(1, dt * 18);
          stillAnimating = true;
        } else {
          displayPosRef.current = targetRatio;
        }
      }

      if (p.isPlaying) {
        stillAnimating = true;
      }

      const shownSec = Math.floor(displayPosRef.current * (p.duration || 0));
      if (!scrubbingRef.current && shownSec !== lastUiSecondRef.current) {
        lastUiSecondRef.current = shownSec;
        p.onDisplayTimeTick?.(shownSec);
      }
      if (nowMs - lastAriaAtRef.current >= 1000) {
        lastAriaAtRef.current = nowMs;
        setAriaNow(shownSec);
      }

      const { bands } = p.sampleSpectrum(dt);
      const bandCount = bands.length;
      const maxRows = p.reducedMotion ? 2 : MAX_EQ_ROWS;
      const playheadCol = displayPosRef.current * (cols - 1);
      const bufferedCols = p.getBufferedRatio() * (cols - 1);
      const hoverCol =
        pointerHoverXRef.current !== null
          ? pointerHoverXRef.current / EQ_PITCH - 0.5
          : null;

      if (rippleActiveRef.current) {
        rippleTimeRef.current += dt;
        if (rippleTimeRef.current > 1.2) {
          rippleActiveRef.current = false;
        } else {
          stillAnimating = true;
        }
      }

      const totalMountMs = Math.min(400, cols * 4);
      if (mountElapsed < totalMountMs + 220) {
        stillAnimating = true;
      }

      const colHeights = colHeightsRef.current;
      const colVels = colVelocitiesRef.current;
      const peakHeights = peakHeightsRef.current;
      const peakHoldTimers = peakHoldTimersRef.current;
      const peakVels = peakVelsRef.current;
      const stiffness = 260;
      const damping = 20;

      for (let c = 0; c < cols; c += 1) {
        let targetH = 0;

        if (p.isPlaying && !p.isEnded) {
          const dist = Math.abs(c - playheadCol);
          if (dist <= 16) {
            const u = dist / 12.5;
            const superGauss = Math.exp(-(u * u * u * u));
            const bA = (c * 7) % bandCount;
            const bB = (c * 13 + 5) % bandCount;
            const specVal = Math.max(
              0.08,
              bands[bA] * 0.72 + bands[bB] * 0.28
            );
            targetH = Math.min(
              maxRows * 0.86,
              specVal * superGauss * seededColJitter(c) * maxRows * 0.92
            );
          }
        }

        if (scrubbingRef.current && hoverCol !== null) {
          const hDist = Math.abs(c - hoverCol);
          if (hDist <= 6) {
            targetH = Math.max(targetH, (1 - hDist / 6.5) * maxRows * 0.75);
          }
        }

        const force =
          (targetH - colHeights[c]) * stiffness - colVels[c] * damping;
        colVels[c] += force * dt;
        colHeights[c] = Math.max(0, colHeights[c] + colVels[c] * dt);

        if (colHeights[c] >= peakHeights[c]) {
          peakHeights[c] = colHeights[c];
          peakHoldTimers[c] = 0.2;
          peakVels[c] = 0;
        } else if (peakHoldTimers[c] > 0) {
          peakHoldTimers[c] = Math.max(0, peakHoldTimers[c] - dt);
        } else {
          peakVels[c] += 28 * dt;
          peakHeights[c] = Math.max(
            colHeights[c],
            peakHeights[c] - peakVels[c] * dt
          );
        }

        if (
          Math.abs(colVels[c]) > 0.01 ||
          Math.abs(targetH - colHeights[c]) > 0.01 ||
          peakHeights[c] > colHeights[c] + 0.05
        ) {
          stillAnimating = true;
        }
      }

      const counts = bucketCountsRef.current;
      counts.fill(0);

      const baselineY = BAR_HEIGHT - 4;
      const rowStep = 4;
      const offsetX = (w - cols * EQ_PITCH) * 0.5 + EQ_PITCH * 0.5;

      const pushDot = (x: number, y: number, r: number, opacity: number) => {
        if (r <= 0.1 || opacity <= 0.05) return;
        const clamped = Math.max(0.05, Math.min(1, opacity));
        const bucket = Math.min(
          BUCKET_COUNT - 1,
          Math.max(
            0,
            Math.round(((clamped - 0.2) / 0.75) * (BUCKET_COUNT - 1))
          )
        );
        const idx = counts[bucket];
        bucketXRef.current[bucket][idx] = x;
        bucketYRef.current[bucket][idx] = y;
        bucketRRef.current[bucket][idx] = r;
        counts[bucket] = idx + 1;
      };

      for (let c = 0; c < cols; c += 1) {
        const x = offsetX + c * EQ_PITCH;

        const colDelay = Math.min(400, c * 4);
        const mountT = Math.max(
          0,
          Math.min(1, (mountElapsed - colDelay) / 180)
        );
        const mountEase = 1 - Math.pow(1 - mountT, 3);
        const mountYOffset = (1 - mountEase) * 8;

        let rippleDy = 0;
        if (rippleActiveRef.current) {
          const tR = rippleTimeRef.current;
          const distPx = Math.abs(x - rippleOriginXRef.current);
          const waveFront = 360 * tR;
          if (distPx <= waveFront + 40) {
            const k = 0.09;
            rippleDy =
              -6 *
              Math.sin(k * (distPx - waveFront)) *
              Math.exp(-tR / 0.4) *
              Math.exp(-Math.max(0, waveFront - distPx) * 0.012);
          }
        }

        let scrubScale = 1;
        if (scrubbingRef.current && hoverCol !== null) {
          const hDist = Math.abs(c - hoverCol);
          if (hDist <= 6) {
            scrubScale = 1 + 0.5 * (1 - hDist / 6);
          }
        }

        let baseAlpha = 0.22;
        if (c <= Math.floor(playheadCol)) {
          baseAlpha = 0.95;
        } else if (c === Math.floor(playheadCol) + 1) {
          const frac = playheadCol - Math.floor(playheadCol);
          const restAlpha = c <= bufferedCols ? 0.4 : 0.22;
          baseAlpha = restAlpha + (0.95 - restAlpha) * frac;
        } else if (c <= bufferedCols) {
          baseAlpha = 0.4;
        }

        const isHoverCol =
          hoverCol !== null &&
          !scrubbingRef.current &&
          Math.round(hoverCol) === c;
        if (isHoverCol) {
          baseAlpha = Math.max(baseAlpha, 0.5);
        }

        const isPlayed = c <= Math.ceil(playheadCol);
        const baseR = (isPlayed ? 1.0 : 0.8) * scrubScale;
        pushDot(
          x,
          baselineY + mountYOffset + rippleDy,
          baseR,
          baseAlpha * mountEase
        );

        const hRows = colHeights[c];
        const wholeRows = Math.floor(hRows);
        const fracRow = hRows - wholeRows;

        for (let rIdx = 1; rIdx <= maxRows; rIdx += 1) {
          const heightFrac = rIdx / maxRows;
          const rampAlpha = 0.95 - heightFrac * (0.95 - 0.3);

          if (rIdx <= wholeRows) {
            pushDot(
              x,
              baselineY - rIdx * rowStep + mountYOffset + rippleDy,
              1.15 * scrubScale,
              rampAlpha * mountEase
            );
          } else if (rIdx === wholeRows + 1 && fracRow > 0.06) {
            pushDot(
              x,
              baselineY - rIdx * rowStep + mountYOffset + rippleDy,
              1.15 * fracRow * scrubScale,
              rampAlpha * mountEase
            );
          } else if (isHoverCol && rIdx <= 5) {
            pushDot(
              x,
              baselineY - rIdx * rowStep + mountYOffset + rippleDy,
              1.0 * scrubScale,
              0.5 * (1 - rIdx * 0.12) * mountEase
            );
          }
        }

        const peakRow = Math.round(peakHeights[c]);
        if (peakRow > wholeRows + 1 && peakRow <= maxRows) {
          const peakAlpha = 0.95 - (peakRow / maxRows) * (0.95 - 0.3);
          pushDot(
            x,
            baselineY - peakRow * rowStep + mountYOffset + rippleDy,
            1.15 * scrubScale,
            peakAlpha * mountEase
          );
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, BAR_HEIGHT);
      const styles = bucketStylesRef.current;

      for (let b = 0; b < BUCKET_COUNT; b += 1) {
        const count = counts[b];
        if (count === 0) continue;
        ctx.fillStyle = styles[b];
        ctx.beginPath();
        const bx = bucketXRef.current[b];
        const by = bucketYRef.current[b];
        const br = bucketRRef.current[b];
        for (let i = 0; i < count; i += 1) {
          const cx = bx[i];
          const cy = by[i];
          const cr = br[i];
          ctx.moveTo(cx + cr, cy);
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      return stillAnimating;
    });
  }, [raf]);

  const ratioFromClientX = (
    clientX: number
  ): { ratio: number; localX: number } => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return { ratio: 0, localX: 0 };
    const localX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    return { ratio: localX / rect.width, localX };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { ratio, localX } = ratioFromClientX(e.clientX);
    scrubbingRef.current = true;
    scrubRatioRef.current = ratio;
    pointerHoverXRef.current = localX;
    const t = ratio * (duration || 0);
    setHoverTime({ x: localX, time: t });
    onScrubStateChange?.(true, t);
    triggerRipple(localX);
    raf.wake();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { ratio, localX } = ratioFromClientX(e.clientX);
    pointerHoverXRef.current = localX;
    const t = ratio * (duration || 0);
    setHoverTime({ x: localX, time: t });
    if (scrubbingRef.current) {
      scrubRatioRef.current = ratio;
      onScrubStateChange?.(true, t);
    }
    raf.wake();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture release errors.
    }
    const { ratio } = ratioFromClientX(e.clientX);
    scrubbingRef.current = false;
    snapNextRef.current = true;
    const targetSec = ratio * (duration || 0);
    onSeek(targetSec);
    onScrubStateChange?.(false, null);
    raf.wake();
  };

  const onPointerLeave = () => {
    if (!scrubbingRef.current) {
      pointerHoverXRef.current = null;
      setHoverTime(null);
      raf.wake();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 15 : 5;
    let nextTime: number | null = null;
    if (e.key === "ArrowRight") nextTime = getCurrentTime() + step;
    else if (e.key === "ArrowLeft") nextTime = getCurrentTime() - step;
    else if (e.key === "Home") nextTime = 0;
    else if (e.key === "End") nextTime = duration || 0;
    if (nextTime === null) return;

    e.preventDefault();
    const clamped = Math.max(0, Math.min(duration || 0, nextTime));
    snapNextRef.current = true;
    onSeek(clamped);
    const playheadX =
      (clamped / (duration || 1)) * cachedSizeRef.current.w || 0;
    triggerRipple(playheadX);
  };

  const pillLeft = hoverTime
    ? Math.max(24, Math.min((cachedSizeRef.current.w || 324) - 24, hoverTime.x))
    : 0;

  return (
    <div
      ref={wrapRef}
      role="slider"
      tabIndex={0}
      aria-label="Seek audio"
      aria-valuemin={0}
      aria-valuemax={Math.max(0, Math.round(duration))}
      aria-valuenow={ariaNow}
      aria-valuetext={`${formatSpokenTime(ariaNow)} of ${formatSpokenTime(duration)}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      className="relative h-[64px] w-full cursor-pointer select-none touch-none rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white/80"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-hidden="true"
      />
      {hoverTime !== null ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -translate-x-1/2 rounded-md border border-white/15 px-1.5 py-0.5 text-[11px] tabular-nums text-white/95"
          style={{
            left: pillLeft,
            backgroundColor: "rgba(20, 20, 20, 0.92)",
            fontFamily: "var(--mp-font-mono, ui-monospace, monospace)",
          }}
        >
          {formatTime(hoverTime.time)}
        </div>
      ) : null}
    </div>
  );
});

// --- PlayPauseMorph.tsx ---
export interface GridDot {
  col: number;
  row: number;
  x: number;
  y: number;
  active: boolean;
  isBar?: boolean;
}

const MORPH_PITCH = 2;
const BASE_R = 0.62;
const SKIP_R = 0.58;

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const denom = dot00 * dot11 - dot01 * dot01;
  if (Math.abs(denom) < 1e-6) return false;
  const inv = 1 / denom;
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function buildPlayDots(): GridDot[] {
  const dots: GridDot[] = [];
  for (let row = 0; row < 20; row += 1) {
    for (let col = 0; col < 20; col += 1) {
      const gx = col + 0.5;
      const gy = row + 0.5;
      if (pointInTriangle(gx, gy, 3.8, 1.2, 3.8, 18.8, 17.8, 10.0)) {
        dots.push({
          col,
          row,
          x: gx * MORPH_PITCH,
          y: gy * MORPH_PITCH,
          active: true,
        });
      }
    }
  }
  return dots;
}

function buildPauseDots(): GridDot[] {
  const dots: GridDot[] = [];
  for (let row = 2; row <= 17; row += 1) {
    for (let col = 0; col < 20; col += 1) {
      if ((col >= 4 && col <= 7) || (col >= 12 && col <= 15)) {
        dots.push({
          col,
          row,
          x: (col + 0.5) * MORPH_PITCH,
          y: (row + 0.5) * MORPH_PITCH,
          active: true,
        });
      }
    }
  }
  return dots;
}

function buildRetryDots(): GridDot[] {
  const dots: GridDot[] = [];
  const cx = 10;
  const cy = 10;
  for (let row = 0; row < 20; row += 1) {
    for (let col = 0; col < 20; col += 1) {
      const gx = col + 0.5;
      const gy = row + 0.5;
      const d = Math.hypot(gx - cx, gy - cy);
      const angle = Math.atan2(gy - cy, gx - cx);
      const onArc = d >= 5.2 && d <= 7.8 && !(angle > -0.9 && angle < -0.15);
      const onHead = pointInTriangle(gx, gy, 14.5, 2.5, 18.0, 7.2, 12.2, 7.2);
      if (onArc || onHead) {
        dots.push({
          col,
          row,
          x: gx * MORPH_PITCH,
          y: gy * MORPH_PITCH,
          active: true,
        });
      }
    }
  }
  return dots;
}

interface PairedParticle {
  sx: number;
  sy: number;
  sa: number;
  ex: number;
  ey: number;
  ea: number;
  targetCol: number;
  perpX: number;
  perpY: number;
  p: number;
  v: number;
  delayMs: number;
}

function pairDotSets(from: GridDot[], to: GridDot[]): PairedParticle[] {
  const a = [...from].sort((u, v) =>
    u.row !== v.row ? u.row - v.row : u.col - v.col
  );
  const b = [...to].sort((u, v) =>
    u.row !== v.row ? u.row - v.row : u.col - v.col
  );
  const n = Math.max(a.length, b.length);
  const particles: PairedParticle[] = [];

  for (let i = 0; i < n; i += 1) {
    const src = a[i];
    const dst = b[i];

    let sx: number;
    let sy: number;
    let sa: number;
    let ex: number;
    let ey: number;
    let ea: number;
    let targetCol: number;

    if (src && dst) {
      sx = src.x;
      sy = src.y;
      sa = 1;
      ex = dst.x;
      ey = dst.y;
      ea = 1;
      targetCol = dst.col;
    } else if (src && !dst) {
      let best = b[0] ?? src;
      let bestD = Infinity;
      for (const cand of b) {
        const d = Math.hypot(cand.x - src.x, cand.y - src.y);
        if (d < bestD) {
          bestD = d;
          best = cand;
        }
      }
      sx = src.x;
      sy = src.y;
      sa = 1;
      ex = best.x;
      ey = best.y;
      ea = 0;
      targetCol = best.col;
    } else {
      let best = a[0] ?? dst;
      let bestD = Infinity;
      for (const cand of a) {
        const d = Math.hypot(cand.x - dst.x, cand.y - dst.y);
        if (d < bestD) {
          bestD = d;
          best = cand;
        }
      }
      sx = best.x;
      sy = best.y;
      sa = 0;
      ex = dst.x;
      ey = dst.y;
      ea = 1;
      targetCol = dst.col;
    }

    const dx = ex - sx;
    const dy = ey - sy;
    const len = Math.hypot(dx, dy) || 1;
    particles.push({
      sx,
      sy,
      sa,
      ex,
      ey,
      ea,
      targetCol,
      perpX: -dy / len,
      perpY: dx / len,
      p: 0,
      v: 0,
      delayMs: Math.min(150, targetCol * 7),
    });
  }
  return particles;
}

export interface PlayPauseMorphProps {
  isPlaying: boolean;
  isBuffering: boolean;
  isError: boolean;
  color: string;
  reducedMotion: boolean;
  onClick: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  raf: SharedRafController;
}

export const PlayPauseMorph = React.memo(function PlayPauseMorph({
  isPlaying,
  isBuffering,
  isError,
  color,
  reducedMotion,
  onClick,
  buttonRef,
  raf,
}: PlayPauseMorphProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const playDots = React.useMemo(() => buildPlayDots(), []);
  const pauseDots = React.useMemo(() => buildPauseDots(), []);
  const retryDots = React.useMemo(() => buildRetryDots(), []);

  const targetMode = isError ? "error" : isPlaying ? "pause" : "play";
  const prevModeRef = React.useRef<"play" | "pause" | "error">(targetMode);
  const particlesRef = React.useRef<PairedParticle[]>(
    pairDotSets(
      targetMode === "pause"
        ? pauseDots
        : targetMode === "error"
          ? retryDots
          : playDots,
      targetMode === "pause"
        ? pauseDots
        : targetMode === "error"
          ? retryDots
          : playDots
    ).map((pt) => ({ ...pt, p: 1 }))
  );

  const morphStartMsRef = React.useRef(0);
  const morphDirRef = React.useRef<"forward" | "reverse">("forward");
  const hoverProgRef = React.useRef(0);
  const pressScaleRef = React.useRef(1);
  const pressVelRef = React.useRef(0);
  const bufferAngleRef = React.useRef(0);

  const dotColor = color || "#ffffff";
  const squircle64 = React.useMemo(() => getSquirclePath(64, 64, 22, 0.6), []);

  const propsRef = React.useRef({
    hovered,
    pressed,
    isBuffering,
    dotColor,
    reducedMotion,
  });
  propsRef.current = { hovered, pressed, isBuffering, dotColor, reducedMotion };

  React.useEffect(() => {
    if (prevModeRef.current === targetMode) return;
    const fromDots =
      prevModeRef.current === "pause"
        ? pauseDots
        : prevModeRef.current === "error"
          ? retryDots
          : playDots;
    const toDots =
      targetMode === "pause"
        ? pauseDots
        : targetMode === "error"
          ? retryDots
          : playDots;

    morphDirRef.current = targetMode === "pause" ? "forward" : "reverse";
    prevModeRef.current = targetMode;
    particlesRef.current = pairDotSets(fromDots, toDots);
    morphStartMsRef.current = performance.now();
    raf.wake();
  }, [targetMode, playDots, pauseDots, retryDots, raf]);

  const drawCanvas = React.useCallback((dt: number, nowMs: number): boolean => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    const p = propsRef.current;
    const size = 40;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
    }

    let stillAnimating = false;

    const hTarget = p.hovered && !p.reducedMotion ? 1 : 0;
    if (Math.abs(hoverProgRef.current - hTarget) > 0.005) {
      hoverProgRef.current +=
        (hTarget - hoverProgRef.current) * Math.min(1, dt / 0.09);
      stillAnimating = true;
    } else {
      hoverProgRef.current = hTarget;
    }

    const sTarget = p.pressed && !p.reducedMotion ? 0.92 : 1;
    const sForce =
      (sTarget - pressScaleRef.current) * 700 - pressVelRef.current * 32;
    pressVelRef.current += sForce * dt;
    pressScaleRef.current += pressVelRef.current * dt;
    if (
      Math.abs(pressVelRef.current) > 0.002 ||
      Math.abs(sTarget - pressScaleRef.current) > 0.001
    ) {
      stillAnimating = true;
    } else {
      pressScaleRef.current = sTarget;
      pressVelRef.current = 0;
    }

    if (p.isBuffering) {
      bufferAngleRef.current =
        (bufferAngleRef.current + (dt / 0.9) * Math.PI * 2) % (Math.PI * 2);
      stillAnimating = true;
    }

    const stiffness = morphDirRef.current === "forward" ? 220 : 200;
    const damping = morphDirRef.current === "forward" ? 22 : 24;
    const elapsedMorph = nowMs - morphStartMsRef.current;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = p.dotColor;

    const particles = particlesRef.current;
    const center = size / 2;
    const perDotAlpha = p.isBuffering || hoverProgRef.current > 0.01;

    if (!perDotAlpha) {
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
    }

    for (let i = 0; i < particles.length; i += 1) {
      const pt = particles[i];
      if (p.reducedMotion) {
        pt.p = 1;
        pt.v = 0;
      } else if (
        elapsedMorph >= pt.delayMs &&
        (pt.p < 0.999 || Math.abs(pt.v) > 0.002)
      ) {
        const force = (1 - pt.p) * stiffness - pt.v * damping;
        pt.v += force * dt;
        pt.p += pt.v * dt;
        stillAnimating = true;
      } else if (elapsedMorph < pt.delayMs) {
        stillAnimating = true;
      } else {
        pt.p = 1;
        pt.v = 0;
      }

      const t = pt.p;
      const arc = Math.sin(Math.PI * Math.max(0, Math.min(1, t))) * 3;
      const rawX = pt.sx + (pt.ex - pt.sx) * t + pt.perpX * arc;
      const rawY = pt.sy + (pt.ey - pt.sy) * t + pt.perpY * arc;

      const x = center + (rawX - center) * pressScaleRef.current;
      const y = center + (rawY - center) * pressScaleRef.current;

      const activeScale =
        pt.sa + (pt.ea - pt.sa) * Math.max(0, Math.min(1, t));
      const arcGrow =
        1 + 0.25 * Math.sin(Math.PI * Math.max(0, Math.min(1, t)));

      const distFromCenter = Math.hypot(rawX - center, rawY - center) / 20;
      const wave = Math.max(
        0,
        Math.min(1, hoverProgRef.current * 1.4 - distFromCenter * 0.4)
      );
      const r = BASE_R * activeScale * arcGrow * (1 + 0.08 * wave);

      if (r <= 0.08) continue;

      if (perDotAlpha) {
        let alpha = 0.94 + 0.06 * wave;
        if (p.isBuffering && distFromCenter > 0.45) {
          const angle = Math.atan2(rawY - center, rawX - center);
          const diff = Math.cos(angle - bufferAngleRef.current);
          alpha = 0.4 + 0.6 * Math.max(0, diff);
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }

    if (!perDotAlpha) {
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    return stillAnimating;
  }, []);

  React.useLayoutEffect(() => {
    drawCanvas(0, performance.now());
  }, [drawCanvas, color]);

  React.useEffect(() => {
    raf.wake();
  }, [hovered, pressed, isBuffering, color, raf]);

  React.useEffect(() => {
    return raf.subscribe("play-pause-dots", drawCanvas);
  }, [drawCanvas, raf]);

  const bezelId = React.useId().replace(/:/g, "");

  return (
    <div
      className="relative h-[64px] w-[64px]"
      style={{ filter: "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65))" }}
    >
      <SquircleFocusRing size={64} radius={22} visible={focused} />
      <motion.button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setPressed(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onFocus={(e) => {
          try {
            setFocused(e.currentTarget.matches(":focus-visible"));
          } catch {
            setFocused(true);
          }
        }}
        onBlur={() => setFocused(false)}
        aria-label={isError ? "Retry playback" : isPlaying ? "Pause" : "Play"}
        animate={
          isError && !reducedMotion
            ? { x: [0, -4, 4, -4, 4, 0] }
            : { x: 0 }
        }
        transition={
          isError ? { duration: 0.34, ease: "easeInOut" } : undefined
        }
        whileTap={
          reducedMotion
            ? undefined
            : {
                scale: 0.95,
                transition: { type: "spring", stiffness: 700, damping: 32 },
              }
        }
        className="relative flex h-[64px] w-[64px] cursor-pointer items-center justify-center focus:outline-none"
        style={{
          background: hovered
            ? "radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 55%, rgba(0,0,0,0.45) 100%), #161618"
            : "radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.03) 55%, rgba(0,0,0,0.45) 100%), #121214",
          boxShadow:
            "inset 0 1px 1px rgba(255, 255, 255, 0.14), inset 0 -2px 5px rgba(0, 0, 0, 0.65)",
          clipPath: `path('${squircle64}')`,
          WebkitClipPath: `path('${squircle64}')`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id={`${bezelId}-bezel`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.34)" />
              <stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0.03)" />
            </linearGradient>
          </defs>
          <path
            d={squircle64}
            stroke={`url(#${bezelId}-bezel)`}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <canvas
          ref={canvasRef}
          className="relative h-[40px] w-[40px]"
          aria-hidden="true"
        />
      </motion.button>
    </div>
  );
});

function buildSkipDots(direction: "prev" | "next"): GridDot[] {
  const dots: GridDot[] = [];
  for (let row = 0; row < 16; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const gx = col + 0.5;
      const gy = row + 0.5;
      const inBar =
        direction === "prev"
          ? col >= 2 && col <= 3 && row >= 2 && row <= 13
          : col >= 12 && col <= 13 && row >= 2 && row <= 13;
      const inTri =
        direction === "prev"
          ? pointInTriangle(gx, gy, 5.2, 8.0, 14.0, 2.2, 14.0, 13.8)
          : pointInTriangle(gx, gy, 10.8, 8.0, 2.0, 2.2, 2.0, 13.8);
      if (inBar || inTri) {
        dots.push({
          col,
          row,
          x: gx * MORPH_PITCH,
          y: gy * MORPH_PITCH,
          active: true,
          isBar: inBar,
        });
      }
    }
  }
  return dots;
}

export const SkipDotButton = React.memo(function SkipDotButton({
  direction,
  disabled,
  reducedMotion,
  onClick,
  raf,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  reducedMotion: boolean;
  onClick: () => void;
  raf: SharedRafController;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const dots = React.useMemo(() => buildSkipDots(direction), [direction]);
  const squircle52 = React.useMemo(() => getSquirclePath(52, 52, 18, 0.6), []);

  const pressShiftRef = React.useRef(0);
  const pressVelRef = React.useRef(0);
  const clickAnimElapsedRef = React.useRef<number | null>(null);

  const propsRef = React.useRef({
    direction,
    disabled,
    hovered,
    pressed,
    reducedMotion,
  });
  propsRef.current = { direction, disabled, hovered, pressed, reducedMotion };

  const drawCanvas = React.useCallback(
    (dt: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      const p = propsRef.current;
      const size = 32;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.round(size * dpr);
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }

      let stillAnimating = false;
      const sign = p.direction === "next" ? 1 : -1;

      const shiftTarget =
        p.pressed && !p.disabled && !p.reducedMotion ? sign * 3 : 0;
      const force =
        (shiftTarget - pressShiftRef.current) * 520 - pressVelRef.current * 28;
      pressVelRef.current += force * dt;
      pressShiftRef.current += pressVelRef.current * dt;
      if (
        Math.abs(pressVelRef.current) > 0.01 ||
        Math.abs(shiftTarget - pressShiftRef.current) > 0.01
      ) {
        stillAnimating = true;
      } else {
        pressShiftRef.current = shiftTarget;
        pressVelRef.current = 0;
      }

      let triSlide = 0;
      let triAlphaMul = 1;
      if (clickAnimElapsedRef.current !== null && !p.reducedMotion) {
        clickAnimElapsedRef.current += dt;
        const t = clickAnimElapsedRef.current / 0.26;
        if (t >= 1) {
          clickAnimElapsedRef.current = null;
        } else {
          const wave = Math.sin(Math.PI * t);
          triSlide = sign * 6 * wave;
          triAlphaMul = 1 - 0.7 * wave;
          stillAnimating = true;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "#ffffff";

      const baseAlpha = p.disabled ? 0.25 : p.hovered ? 0.9 : 0.52;

      ctx.globalAlpha = baseAlpha;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (!d.isBar) continue;
        const colStagger = 1 - Math.min(0.4, d.col * 0.03);
        const x = d.x + pressShiftRef.current * colStagger;
        ctx.moveTo(x + SKIP_R, d.y);
        ctx.arc(x, d.y, SKIP_R, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.globalAlpha = baseAlpha * triAlphaMul;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (d.isBar) continue;
        const colStagger = 1 - Math.min(0.4, d.col * 0.03);
        const x = d.x + pressShiftRef.current * colStagger + triSlide;
        ctx.moveTo(x + SKIP_R, d.y);
        ctx.arc(x, d.y, SKIP_R, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;

      return stillAnimating;
    },
    [dots]
  );

  React.useLayoutEffect(() => {
    drawCanvas(0);
  }, [drawCanvas, disabled, hovered]);

  React.useEffect(() => {
    raf.wake();
  }, [disabled, hovered, pressed, raf]);

  React.useEffect(() => {
    return raf.subscribe(`skip-dots-${direction}`, (dt) => drawCanvas(dt));
  }, [direction, drawCanvas, raf]);

  return (
    <div className="relative h-[52px] w-[52px]">
      <SquircleFocusRing size={52} radius={18} visible={focused} />
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          clickAnimElapsedRef.current = 0;
          raf.wake();
          onClick();
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setPressed(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onFocus={(e) => {
          try {
            setFocused(e.currentTarget.matches(":focus-visible"));
          } catch {
            setFocused(true);
          }
        }}
        onBlur={() => setFocused(false)}
        aria-label={direction === "next" ? "Next track" : "Previous track"}
        className="relative flex h-[52px] w-[52px] cursor-pointer items-center justify-center transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed"
        style={{
          backgroundColor:
            !disabled && hovered ? "rgba(255, 255, 255, 0.06)" : "transparent",
          clipPath: `path('${squircle52}')`,
          WebkitClipPath: `path('${squircle52}')`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="h-[32px] w-[32px]"
          aria-hidden="true"
        />
      </button>
    </div>
  );
});

// --- MusicPlayer.tsx ---
export interface MusicPlayerProps {
  /** Playlist tracks. Audio needs same-origin or CORS headers for live spectrum analysis. */
  tracks?: MusicTrack[];
  /** Dot & primary play button color. Defaults to `#ffffff`. */
  color?: string;
  /** Dither cell size in CSS px. Defaults to `2.5`. */
  grain?: number;
  /** Whether to attempt playback automatically. Defaults to `false`. */
  autoPlay?: boolean;
  /** Initial track index. Defaults to `0`. */
  defaultTrackIndex?: number;
  /** Playback volume from `0` to `1`. Defaults to `1`. */
  volume?: number;
  /** Mute audio output. Defaults to `false`. */
  muted?: boolean;
  /** Fires whenever the active track changes. */
  onTrackChange?: (index: number, track: MusicTrack) => void;
  /** Optional className on the outer card. */
  className?: string;
  /** Optional inline styles on the outer card. */
  style?: React.CSSProperties;
}

function RollingTime({
  seconds,
  instant,
  reducedMotion,
}: {
  seconds: number;
  instant: boolean;
  reducedMotion: boolean;
}) {
  const formatted = formatTime(seconds);
  const chars = formatted.split("");

  if (instant || reducedMotion) {
    return (
      <span
        className="inline-flex tabular-nums"
        style={{
          fontFamily: "var(--mp-font-body, 'Inter', system-ui, sans-serif)",
        }}
      >
        {formatted}
      </span>
    );
  }

  return (
    <span
      className="inline-flex tabular-nums"
      style={{
        fontFamily: "var(--mp-font-body, 'Inter', system-ui, sans-serif)",
      }}
    >
      {chars.map((char, idx) => {
        const slotKey = chars.length - idx;
        return (
          <span
            key={slotKey}
            className="relative inline-block h-[1.25em] overflow-hidden align-top"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${slotKey}-${char}`}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="inline-block"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

function TitleText({
  text,
  trackKey,
  reducedMotion,
}: {
  text: string;
  trackKey: string;
  reducedMotion: boolean;
}) {
  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const [overflowPx, setOverflowPx] = React.useState(0);

  React.useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const diff = Math.max(0, inner.scrollWidth - outer.clientWidth);
    setOverflowPx(diff > 2 ? diff : 0);
  }, [text, trackKey]);

  React.useEffect(() => {
    const inner = innerRef.current;
    if (!inner || overflowPx <= 0 || reducedMotion) return;

    const travelMs = (overflowPx / 28) * 1000;
    const totalMs = 1500 + travelMs + 2000 + travelMs + 2000;
    const t1 = 1500 / totalMs;
    const t2 = (1500 + travelMs) / totalMs;
    const t3 = (1500 + travelMs + 2000) / totalMs;
    const t4 = (1500 + travelMs + 2000 + travelMs) / totalMs;

    const anim = inner.animate(
      [
        { transform: "translateX(0px)", offset: 0 },
        { transform: "translateX(0px)", offset: t1 },
        { transform: `translateX(-${overflowPx}px)`, offset: t2 },
        { transform: `translateX(-${overflowPx}px)`, offset: t3 },
        { transform: "translateX(0px)", offset: t4 },
        { transform: "translateX(0px)", offset: 1 },
      ],
      { duration: totalMs, iterations: Infinity, easing: "linear" }
    );
    return () => anim.cancel();
  }, [overflowPx, reducedMotion]);

  const words = text.split(" ");

  return (
    <div
      ref={outerRef}
      className="relative w-full overflow-hidden"
      style={
        overflowPx > 0 && !reducedMotion
          ? {
              maskImage:
                "linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%)",
            }
          : undefined
      }
    >
      <div
        ref={innerRef}
        className={
          reducedMotion
            ? "truncate"
            : overflowPx > 0
              ? "inline-block whitespace-nowrap"
              : "whitespace-normal"
        }
        style={{
          fontFamily:
            "var(--mp-font-title, 'Instrument Serif', Georgia, serif)",
          fontSize: 34,
          lineHeight: 1.0,
          letterSpacing: "-0.015em",
          fontWeight: 400,
          color: "#ffffff",
        }}
      >
        {words.map((word, idx) => (
          <motion.span
            key={`${trackKey}-w-${idx}`}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, filter: "blur(6px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, filter: "blur(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, filter: "blur(6px)" }
            }
            transition={{
              duration: reducedMotion ? 0.16 : 0.42,
              delay: reducedMotion ? 0 : idx * 0.03,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="inline-block"
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

export function MusicPlayer({
  tracks = DEFAULT_MUSIC_TRACKS,
  color = "#ffffff",
  grain = 2.5,
  autoPlay = false,
  defaultTrackIndex = 0,
  volume,
  muted,
  onTrackChange,
  className,
  style,
}: MusicPlayerProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const thumbWrapRef = React.useRef<HTMLDivElement | null>(null);
  const playBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const raf = useRafLoop(cardRef);
  const engine = useAudioEngine(tracks, autoPlay, onTrackChange, {
    volume,
    muted,
    defaultTrackIndex,
  });
  const { status, trackIndex, duration, isBuffering } = engine.state;
  const activeTrack = tracks[trackIndex];
  const [artError, setArtError] = React.useState(false);

  React.useEffect(() => {
    setArtError(false);
  }, [activeTrack?.artwork, trackIndex]);

  const isPlaying = status === "playing" || status === "buffering";
  const isError = status === "error";
  const isEnded = status === "ended";

  const [isHovered, setIsHovered] = React.useState(false);
  const [shockwaveKey, setShockwaveKey] = React.useState(0);
  const [displaySeconds, setDisplaySeconds] = React.useState(0);
  const [scrubbing, setScrubbing] = React.useState(false);
  const [scrubTime, setScrubTime] = React.useState<number | null>(null);
  const [finePointer, setFinePointer] = React.useState(false);

  const [centers, setCenters] = React.useState({
    thumb: { x: 66, y: 66 },
    play: { x: 190, y: 260 },
  });
  const [controlsScale, setControlsScale] = React.useState(1);

  const bgXRaw = useMotionValue(0);
  const bgYRaw = useMotionValue(0);
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const bgX = useSpring(bgXRaw, { stiffness: 120, damping: 18 });
  const bgY = useSpring(bgYRaw, { stiffness: 120, damping: 18 });
  const tiltX = useSpring(tiltXRaw, { stiffness: 120, damping: 18 });
  const tiltY = useSpring(tiltYRaw, { stiffness: 120, damping: 18 });

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(pointer: fine)");
    const update = () => setFinePointer(mql.matches);
    update();
    mql.addEventListener?.("change", update);
    return () => mql.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const measure = () => {
      const card = cardRef.current;
      const thumb = thumbWrapRef.current;
      const play = playBtnRef.current;
      if (!card || !thumb || !play) return;
      const cRect = card.getBoundingClientRect();
      const tRect = thumb.getBoundingClientRect();
      const pRect = play.getBoundingClientRect();
      setCenters({
        thumb: {
          x: tRect.left - cRect.left + tRect.width / 2,
          y: tRect.top - cRect.top + tRect.height / 2,
        },
        play: {
          x: pRect.left - cRect.left + pRect.width / 2,
          y: pRect.top - cRect.top + pRect.height / 2,
        },
      });
      setControlsScale(
        cRect.width > 0 && cRect.width < 296
          ? Math.max(0.7, cRect.width / 296)
          : 1
      );
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  React.useEffect(() => {
    return raf.subscribe("thumb-breath", () => {
      const node = thumbWrapRef.current;
      if (!node) return false;
      if (!isPlaying || reducedMotion) {
        node.style.transform = "scale(1)";
        return false;
      }
      const bass = engine.getBass();
      const s = 1 + bass * 0.012;
      node.style.transform = `scale(${s.toFixed(4)})`;
      return true;
    });
  }, [engine, isPlaying, raf, reducedMotion]);

  React.useEffect(() => {
    setDisplaySeconds(0);
  }, [trackIndex]);

  const handleTogglePlay = () => {
    setShockwaveKey((k) => k + 1);
    engine.togglePlay();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !finePointer ||
      reducedMotion ||
      raf.getQuality().disablePointerDepth
    )
      return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    bgXRaw.set(-nx * 6);
    bgYRaw.set(-ny * 6);
    tiltYRaw.set(nx * 2);
    tiltXRaw.set(-ny * 2);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    bgXRaw.set(0);
    bgYRaw.set(0);
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "k" || e.key === "K") {
      e.preventDefault();
      handleTogglePlay();
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      engine.setMuted(!engine.state.muted);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      engine.setVolume(engine.state.volume + 0.1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      engine.setVolume(engine.state.volume - 0.1);
    } else if (e.key === " ") {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        handleTogglePlay();
      }
    }
  };

  if (!activeTrack) return null;
  const artistWords = activeTrack.artist.split(" ");
  const shownSeconds =
    scrubbing && scrubTime !== null ? scrubTime : displaySeconds;

  return (
    <motion.section
      ref={cardRef}
      aria-label="Music player"
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      style={{
        width: "100%",
        maxWidth: 400,
        containerType: "inline-size",
        filter: "drop-shadow(0 30px 60px rgba(0, 0, 0, 0.8))",
        perspective: 900,
        rotateX: reducedMotion ? 0 : tiltX,
        rotateY: reducedMotion ? 0 : tiltY,
        ...style,
      }}
      className={`relative select-none text-white ${className ?? ""}`}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@400;500;600&display=swap');`}</style>
      <Squircle
        radius={40}
        strokeColor="rgba(255, 255, 255, 0.08)"
        topHighlightColor="rgba(255, 255, 255, 0.14)"
        className="w-full overflow-hidden"
        style={{
          backgroundColor: "#0b0b0b",
          padding: "clamp(16px, 7cqw, 28px)",
        }}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            x: reducedMotion ? 0 : bgX,
            y: reducedMotion ? 0 : bgY,
          }}
        >
          <DitherBackground
            artworkSrc={activeTrack.artwork}
            color={color}
            grain={grain}
            isPlaying={isPlaying}
            isHovered={isHovered}
            reducedMotion={reducedMotion}
            shockwaveKey={shockwaveKey}
            getBass={engine.getBass}
            thumbCenter={centers.thumb}
            playCenter={centers.play}
            raf={raf}
          />
        </motion.div>

        <div className="relative z-10 flex flex-col">
          <div className="flex items-center gap-4">
            <div ref={thumbWrapRef} className="h-[92px] w-[92px] shrink-0">
              <Squircle
                radius={24}
                strokeColor="rgba(255, 255, 255, 0.1)"
                className="h-full w-full overflow-hidden bg-white/5"
              >
                <AnimatePresence mode="sync" initial={false}>
                  {artError || !activeTrack.artwork ? (
                    <div
                      key={`fallback-${trackIndex}`}
                      className="absolute inset-0 flex items-center justify-center bg-white/[0.06] text-white/35"
                      aria-hidden="true"
                    >
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                    </div>
                  ) : (
                    <motion.img
                      key={activeTrack.artwork + trackIndex}
                      src={activeTrack.artwork}
                      alt={`${activeTrack.title} artwork`}
                      crossOrigin="anonymous"
                      draggable={false}
                      onError={() => setArtError(true)}
                      initial={{
                        opacity: 0,
                        scale: reducedMotion ? 1 : 1.04,
                      }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: reducedMotion ? 0.16 : 0.4,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                </AnimatePresence>
              </Squircle>
            </div>

            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`meta-${trackIndex}-${activeTrack.title}`}>
                  <TitleText
                    text={activeTrack.title}
                    trackKey={`${trackIndex}-${activeTrack.title}`}
                    reducedMotion={reducedMotion}
                  />
                  <div
                    className="mt-1.5 truncate"
                    style={{
                      fontFamily:
                        "var(--mp-font-body, 'Inter', system-ui, sans-serif)",
                      fontSize: 13.5,
                      fontWeight: 500,
                      color: "rgba(255, 255, 255, 0.55)",
                    }}
                  >
                    {artistWords.map((word, idx) => (
                      <motion.span
                        key={`artist-${trackIndex}-${idx}`}
                        initial={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 8, filter: "blur(6px)" }
                        }
                        animate={
                          reducedMotion
                            ? { opacity: 1 }
                            : { opacity: 1, y: 0, filter: "blur(0px)" }
                        }
                        exit={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -8, filter: "blur(6px)" }
                        }
                        transition={{
                          duration: reducedMotion ? 0.16 : 0.42,
                          delay: reducedMotion ? 0 : 0.06 + idx * 0.03,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                        className="inline-block"
                      >
                        {word}
                        {idx < artistWords.length - 1 ? "\u00A0" : ""}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-[24px]">
            <ProgressDots
              color={color}
              duration={duration}
              isPlaying={isPlaying}
              isEnded={isEnded}
              reducedMotion={reducedMotion}
              getCurrentTime={engine.getCurrentTime}
              getBufferedRatio={engine.getBufferedRatio}
              sampleSpectrum={engine.sampleSpectrum}
              onSeek={engine.seek}
              onScrubStateChange={(isScrub, t) => {
                setScrubbing(isScrub);
                setScrubTime(t);
              }}
              onDisplayTimeTick={(sec) => setDisplaySeconds(sec)}
              raf={raf}
            />
          </div>

          <div
            className="mt-[20px]"
            style={{
              display: "grid",
              gridTemplateColumns:
                "minmax(34px, 1fr) auto minmax(34px, 1fr)",
              alignItems: "center",
              height: 64,
            }}
          >
            <div
              className="font-medium tabular-nums"
              style={{
                justifySelf: "start",
                fontSize: "clamp(12px, 3.5cqw, 14px)",
                fontFamily:
                  "var(--mp-font-body, 'Inter', system-ui, sans-serif)",
                fontVariantNumeric: "tabular-nums",
                color: "rgba(255, 255, 255, 0.72)",
              }}
            >
              <RollingTime
                seconds={shownSeconds}
                instant={scrubbing}
                reducedMotion={reducedMotion}
              />
            </div>

            <div
              className="flex items-center justify-center"
              style={{
                gap: "clamp(2px, 1.5cqw, 8px)",
                transform:
                  controlsScale < 1
                    ? `scale(${controlsScale.toFixed(3)})`
                    : undefined,
                transformOrigin: "center center",
                marginInline:
                  controlsScale < 1
                    ? `${-((1 - controlsScale) * 88).toFixed(1)}px`
                    : undefined,
              }}
            >
              <SkipDotButton
                direction="prev"
                disabled={tracks.length < 2 && duration <= 3}
                reducedMotion={reducedMotion}
                onClick={engine.prev}
                raf={raf}
              />

              <PlayPauseMorph
                buttonRef={playBtnRef}
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                isError={isError}
                color={color}
                reducedMotion={reducedMotion}
                onClick={handleTogglePlay}
                raf={raf}
              />

              <SkipDotButton
                direction="next"
                disabled={tracks.length < 2}
                reducedMotion={reducedMotion}
                onClick={engine.next}
                raf={raf}
              />
            </div>

            <div
              className="font-medium tabular-nums"
              style={{
                justifySelf: "end",
                fontSize: "clamp(12px, 3.5cqw, 14px)",
                fontFamily:
                  "var(--mp-font-body, 'Inter', system-ui, sans-serif)",
                fontVariantNumeric: "tabular-nums",
                color: "rgba(255, 255, 255, 0.72)",
              }}
            >
              {formatTime(duration)}
            </div>
          </div>
        </div>
      </Squircle>
    </motion.section>
  );
}

export { MusicPlayer as DitherMusicPlayer };
export default MusicPlayer;
