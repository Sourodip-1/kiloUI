export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AABB2D {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export type ReducedMotionPolicy = "auto" | "force-reduced" | "force-full";

export type PrimitiveId =
  | "audio-geometry"
  | "optical-budget"
  | "intent-map";

export interface PrimitiveMetadata {
  id: PrimitiveId;
  title: string;
  hotPath: string;
  bakePhase: string;
  summary: string;
  designSystemPresets: readonly [string, string, string];
  honestyNote: string;
}

export const PRIMITIVES_CATALOG: readonly PrimitiveMetadata[] = [
  {
    id: "audio-geometry",
    title: "Audio-to-Geometry Pre-Processor",
    hotPath: "energyAt(buffer, timeSec)",
    bakePhase: "analyzeInWorker(pcm, sampleRate)",
    summary:
      "Analyzes PCM buffers off the main thread in a Web Worker into compact Float32Array RMS, transient, 3-band spectral energy, and beat envelopes.",
    designSystemPresets: ["porsche-ds", "vercel-geist", "ft-origami"],
    honestyNote:
      "Pure pre-processed playback supports deterministic scrubbing and reverse play; live microphone input falls back to short ring-buffer frames.",
  },
  {
    id: "optical-budget",
    title: "Scroll-Velocity Optical Budget",
    hotPath: "budget(blocks, top, height, prediction)",
    bakePhase: "computePaintWeight(input)",
    summary:
      "Pairs static per-block paint-weight scores with deceleration-aware scroll velocity prediction to shed heavy passes during flings and restore ahead of settle.",
    designSystemPresets: ["artsy-palette", "vercel-geist", "google-m3"],
    honestyNote:
      "Uses static paint-weight estimates and velocity hysteresis rather than browser internal raster-tile telemetry.",
  },
  {
    id: "intent-map",
    title: "Speculative Hit-Test & Intent Map",
    hotPath: "predict(index, history, options)",
    bakePhase: "buildIntentIndex(targets, cellSize)",
    summary:
      "Indexes interactive target rectangles in a flat JS spatial grid, projects pointer velocity forward, and computes diagonal mega-menu safe triangles.",
    designSystemPresets: ["github-primer", "vercel-geist", "palantir-blueprint"],
    honestyNote:
      "Re-indexes on container resize; dynamically mutated sticky/transformed nodes must update the target array.",
  },
] as const;

export function rectToAABB(rect: Rect2D): AABB2D {
  return {
    minX: rect.x,
    minY: rect.y,
    maxX: rect.x + rect.width,
    maxY: rect.y + rect.height,
  };
}

export function aabbOverlap(a: AABB2D, b: AABB2D, padding = 0): AABB2D | null {
  const minX = Math.max(a.minX - padding, b.minX - padding);
  const minY = Math.max(a.minY - padding, b.minY - padding);
  const maxX = Math.min(a.maxX + padding, b.maxX + padding);
  const maxY = Math.min(a.maxY + padding, b.maxY + padding);
  if (maxX <= minX || maxY <= minY) return null;
  return { minX, minY, maxX, maxY };
}
