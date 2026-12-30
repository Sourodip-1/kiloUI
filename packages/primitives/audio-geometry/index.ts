export type SyntheticAudioPreset = "percussive-pulse" | "ambient-swell" | "polyrhythm";

export interface AudioGeometryOptions {
  hopSize?: number;
  windowSize?: number;
  lookaheadMs?: number;
}

export interface AudioGeometryBuffer {
  sampleRate: number;
  hopSize: number;
  fps: number;
  duration: number;
  frameCount: number;
  rms: Float32Array;
  transient: Float32Array;
  lowBand: Float32Array;
  midBand: Float32Array;
  highBand: Float32Array;
  beatEnvelope: Float32Array;
}

export interface EnergyAtOptions {
  lookaheadMs?: number;
  playbackRate?: number;
  reducedMotion?: boolean;
}

export interface EnergySample {
  time: number;
  lookaheadTime: number;
  rms: number;
  transient: number;
  low: number;
  mid: number;
  high: number;
  beat: number;
  anticipation: number;
  direction: "forward" | "reverse" | "paused";
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/** Deterministic PRNG (mulberry32) so synthetic studio tracks are repeatable across runs. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generates deterministic synthetic PCM audio for offline demos and unit tests. */
export function generateSyntheticPcm(
  preset: SyntheticAudioPreset,
  durationSec = 8,
  sampleRate = 22050
): Float32Array {
  const length = Math.max(1024, Math.floor(durationSec * sampleRate));
  const pcm = new Float32Array(length);
  const rand = seededRandom(preset === "percussive-pulse" ? 101 : preset === "ambient-swell" ? 202 : 303);

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    let sample = 0;

    if (preset === "percussive-pulse") {
      const beatPeriod = 0.5; // 120 BPM
      const beatPhase = t % beatPeriod;
      const kickEnv = Math.exp(-beatPhase * 18);
      const kickFreq = 58 + 90 * Math.exp(-beatPhase * 28);
      const kick = Math.sin(2 * Math.PI * kickFreq * beatPhase) * kickEnv * 0.72;

      const hatPhase = (t + 0.25) % 0.5;
      const hatEnv = Math.exp(-hatPhase * 45);
      const hat = (rand() * 2 - 1) * hatEnv * 0.24;

      const midPulse = Math.sin(2 * Math.PI * 330 * t) * Math.exp(-((t + 0.125) % 0.25) * 16) * 0.2;
      sample = kick + hat + midPulse;
    } else if (preset === "ambient-swell") {
      const swell = 0.35 + 0.65 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 4), 1.4);
      const sub = Math.sin(2 * Math.PI * 65.41 * t) * 0.34;
      const fifth = Math.sin(2 * Math.PI * 196 * t) * 0.22;
      const shimmer = Math.sin(2 * Math.PI * 587.33 * t + Math.sin(t * 2) * 0.4) * 0.14;
      sample = (sub + fifth + shimmer) * swell;
    } else {
      // Polyrhythm: 3 against 4
      const p4 = t % 0.5;
      const p3 = t % 0.375;
      const low = Math.sin(2 * Math.PI * 72 * p4) * Math.exp(-p4 * 16) * 0.55;
      const mid = Math.sin(2 * Math.PI * 260 * p3) * Math.exp(-p3 * 18) * 0.34;
      const high = (rand() * 2 - 1) * Math.exp(-(t % 0.1875) * 55) * 0.18;
      sample = low + mid + high;
    }

    pcm[i] = clamp(sample, -1, 1);
  }

  return pcm;
}

/** Pure synchronous PCM analyzer converting raw waveform into compact typed-array envelopes. */
export function analyzePcmBuffer(
  pcm: Float32Array,
  sampleRate: number,
  options: AudioGeometryOptions = {}
): AudioGeometryBuffer {
  const safeRate = Math.max(1000, sampleRate);
  const hopSize = Math.max(64, Math.floor(options.hopSize ?? 256));
  const windowSize = Math.max(hopSize, Math.floor(options.windowSize ?? 512));
  const frameCount = Math.max(1, Math.floor(Math.max(0, pcm.length - 1) / hopSize) + 1);
  const fps = safeRate / hopSize;
  const duration = pcm.length / safeRate;

  const rms = new Float32Array(frameCount);
  const transient = new Float32Array(frameCount);
  const lowBand = new Float32Array(frameCount);
  const midBand = new Float32Array(frameCount);
  const highBand = new Float32Array(frameCount);
  const beatEnvelope = new Float32Array(frameCount);

  // Simple 1-pole low-pass and band-split filters computed in a single linear pass
  const dt = 1 / safeRate;
  const alphaLow = dt / (1 / (2 * Math.PI * 180) + dt);
  const alphaMid = dt / (1 / (2 * Math.PI * 1600) + dt);

  let lp = 0;
  let mp = 0;
  let prevEnergy = 0;
  let maxRms = 1e-6;
  let maxLow = 1e-6;
  let maxMid = 1e-6;
  let maxHigh = 1e-6;
  let maxTransient = 1e-6;

  // Pre-filter band streams
  const lowStream = new Float32Array(pcm.length);
  const midStream = new Float32Array(pcm.length);
  const highStream = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) {
    const x = pcm[i];
    lp += alphaLow * (x - lp);
    mp += alphaMid * (x - mp);
    lowStream[i] = lp;
    midStream[i] = mp - lp;
    highStream[i] = x - mp;
  }

  for (let f = 0; f < frameCount; f++) {
    const start = f * hopSize;
    const end = Math.min(pcm.length, start + windowSize);
    const n = Math.max(1, end - start);

    let sumSq = 0;
    let sumLow = 0;
    let sumMid = 0;
    let sumHigh = 0;

    for (let i = start; i < end; i++) {
      const s = pcm[i];
      const l = lowStream[i];
      const m = midStream[i];
      const h = highStream[i];
      sumSq += s * s;
      sumLow += l * l;
      sumMid += m * m;
      sumHigh += h * h;
    }

    const rVal = Math.sqrt(sumSq / n);
    const lVal = Math.sqrt(sumLow / n);
    const mVal = Math.sqrt(sumMid / n);
    const hVal = Math.sqrt(sumHigh / n);
    const flux = Math.max(0, rVal - prevEnergy);
    prevEnergy = rVal;

    rms[f] = rVal;
    lowBand[f] = lVal;
    midBand[f] = mVal;
    highBand[f] = hVal;
    transient[f] = flux;

    if (rVal > maxRms) maxRms = rVal;
    if (lVal > maxLow) maxLow = lVal;
    if (mVal > maxMid) maxMid = mVal;
    if (hVal > maxHigh) maxHigh = hVal;
    if (flux > maxTransient) maxTransient = flux;
  }

  // Normalize all arrays to [0, 1] and compute exponential-release beat envelope
  let beat = 0;
  const decay = Math.exp(-hopSize / (safeRate * 0.14));
  for (let f = 0; f < frameCount; f++) {
    rms[f] = clamp(rms[f] / maxRms, 0, 1);
    lowBand[f] = clamp(lowBand[f] / maxLow, 0, 1);
    midBand[f] = clamp(midBand[f] / maxMid, 0, 1);
    highBand[f] = clamp(highBand[f] / maxHigh, 0, 1);
    transient[f] = clamp(transient[f] / maxTransient, 0, 1);

    const drive = clamp(transient[f] * 0.72 + lowBand[f] * 0.55, 0, 1);
    beat = Math.max(drive, beat * decay);
    beatEnvelope[f] = clamp(beat, 0, 1);
  }

  return {
    sampleRate: safeRate,
    hopSize,
    fps,
    duration,
    frameCount,
    rms,
    transient,
    lowBand,
    midBand,
    highBand,
    beatEnvelope,
  };
}

const WORKER_SOURCE = `
self.onmessage = function(e) {
  var pcm = e.data.pcm;
  var sampleRate = Math.max(1000, e.data.sampleRate);
  var hopSize = Math.max(64, Math.floor(e.data.hopSize || 256));
  var windowSize = Math.max(hopSize, Math.floor(e.data.windowSize || 512));
  var frameCount = Math.max(1, Math.floor(Math.max(0, pcm.length - 1) / hopSize) + 1);
  var fps = sampleRate / hopSize;
  var duration = pcm.length / sampleRate;

  var rms = new Float32Array(frameCount);
  var transient = new Float32Array(frameCount);
  var lowBand = new Float32Array(frameCount);
  var midBand = new Float32Array(frameCount);
  var highBand = new Float32Array(frameCount);
  var beatEnvelope = new Float32Array(frameCount);

  var dt = 1 / sampleRate;
  var alphaLow = dt / (1 / (2 * Math.PI * 180) + dt);
  var alphaMid = dt / (1 / (2 * Math.PI * 1600) + dt);
  var lowStream = new Float32Array(pcm.length);
  var midStream = new Float32Array(pcm.length);
  var highStream = new Float32Array(pcm.length);

  var lp = 0;
  var mp = 0;
  for (var i = 0; i < pcm.length; i++) {
    var x = pcm[i];
    lp += alphaLow * (x - lp);
    mp += alphaMid * (x - mp);
    lowStream[i] = lp;
    midStream[i] = mp - lp;
    highStream[i] = x - mp;
  }

  var prevEnergy = 0;
  var maxRms = 1e-6, maxLow = 1e-6, maxMid = 1e-6, maxHigh = 1e-6, maxTransient = 1e-6;
  for (var f = 0; f < frameCount; f++) {
    var start = f * hopSize;
    var end = Math.min(pcm.length, start + windowSize);
    var n = Math.max(1, end - start);
    var sumSq = 0, sumLow = 0, sumMid = 0, sumHigh = 0;
    for (var j = start; j < end; j++) {
      var s = pcm[j], l = lowStream[j], m = midStream[j], h = highStream[j];
      sumSq += s * s; sumLow += l * l; sumMid += m * m; sumHigh += h * h;
    }
    var rVal = Math.sqrt(sumSq / n);
    var lVal = Math.sqrt(sumLow / n);
    var mVal = Math.sqrt(sumMid / n);
    var hVal = Math.sqrt(sumHigh / n);
    var flux = Math.max(0, rVal - prevEnergy);
    prevEnergy = rVal;
    rms[f] = rVal; lowBand[f] = lVal; midBand[f] = mVal; highBand[f] = hVal; transient[f] = flux;
    if (rVal > maxRms) maxRms = rVal;
    if (lVal > maxLow) maxLow = lVal;
    if (mVal > maxMid) maxMid = mVal;
    if (hVal > maxHigh) maxHigh = hVal;
    if (flux > maxTransient) maxTransient = flux;
  }

  var beat = 0;
  var decay = Math.exp(-hopSize / (sampleRate * 0.14));
  for (var k = 0; k < frameCount; k++) {
    rms[k] = Math.min(1, Math.max(0, rms[k] / maxRms));
    lowBand[k] = Math.min(1, Math.max(0, lowBand[k] / maxLow));
    midBand[k] = Math.min(1, Math.max(0, midBand[k] / maxMid));
    highBand[k] = Math.min(1, Math.max(0, highBand[k] / maxHigh));
    transient[k] = Math.min(1, Math.max(0, transient[k] / maxTransient));
    var drive = Math.min(1, Math.max(0, transient[k] * 0.72 + lowBand[k] * 0.55));
    beat = Math.max(drive, beat * decay);
    beatEnvelope[k] = Math.min(1, Math.max(0, beat));
  }

  self.postMessage(
    {
      sampleRate: sampleRate,
      hopSize: hopSize,
      fps: fps,
      duration: duration,
      frameCount: frameCount,
      rms: rms,
      transient: transient,
      lowBand: lowBand,
      midBand: midBand,
      highBand: highBand,
      beatEnvelope: beatEnvelope
    },
    [rms.buffer, transient.buffer, lowBand.buffer, midBand.buffer, highBand.buffer, beatEnvelope.buffer]
  );
};
`;

/** Runs PCM analysis inside an isolated Blob Web Worker with automatic cleanup and sync fallback. */
export async function analyzeInWorker(
  pcm: Float32Array,
  sampleRate: number,
  options: AudioGeometryOptions = {}
): Promise<AudioGeometryBuffer> {
  if (typeof window === "undefined" || typeof Worker === "undefined" || typeof Blob === "undefined") {
    return analyzePcmBuffer(pcm, sampleRate, options);
  }

  const copy = new Float32Array(pcm);
  const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);

  return new Promise<AudioGeometryBuffer>((resolve) => {
    let settled = false;
    const worker = new Worker(url);

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    worker.onmessage = (event: MessageEvent<AudioGeometryBuffer>) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(event.data);
    };

    worker.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(analyzePcmBuffer(pcm, sampleRate, options));
    };

    worker.postMessage(
      {
        pcm: copy,
        sampleRate,
        hopSize: options.hopSize ?? 256,
        windowSize: options.windowSize ?? 512,
      },
      [copy.buffer]
    );
  });
}

function sampleSeries(arr: Float32Array, framePos: number): number {
  const maxIdx = arr.length - 1;
  if (maxIdx <= 0) return arr[0] ?? 0;
  const clamped = clamp(framePos, 0, maxIdx);
  const i0 = Math.floor(clamped);
  const i1 = Math.min(maxIdx, i0 + 1);
  const f = clamped - i0;
  return arr[i0] + (arr[i1] - arr[i0]) * f;
}

/** O(1) deterministic energy lookup supporting scrubbing, reverse play, lookahead, and reduced motion. */
export function energyAt(
  buffer: AudioGeometryBuffer,
  timeSec: number,
  options: EnergyAtOptions = {}
): EnergySample {
  const playbackRate = options.playbackRate ?? 1;
  const lookaheadSec = Math.max(0, (options.lookaheadMs ?? 110) / 1000);
  const direction: EnergySample["direction"] =
    playbackRate < 0 ? "reverse" : playbackRate > 0 ? "forward" : "paused";

  const clampedTime = clamp(timeSec, 0, buffer.duration);
  const sign = playbackRate < 0 ? -1 : 1;
  const lookaheadTime = clamp(clampedTime + sign * lookaheadSec, 0, buffer.duration);

  const framePos = clampedTime * buffer.fps;
  const lookPos = lookaheadTime * buffer.fps;

  const rawRms = sampleSeries(buffer.rms, framePos);
  const rawTransient = sampleSeries(buffer.transient, framePos);
  const rawLow = sampleSeries(buffer.lowBand, framePos);
  const rawMid = sampleSeries(buffer.midBand, framePos);
  const rawHigh = sampleSeries(buffer.highBand, framePos);
  const rawBeat = sampleSeries(buffer.beatEnvelope, framePos);
  const rawAnticipation = sampleSeries(buffer.beatEnvelope, lookPos);

  if (options.reducedMotion) {
    return {
      time: clampedTime,
      lookaheadTime,
      rms: clamp(rawRms * 0.65, 0, 1),
      transient: 0,
      low: clamp(rawLow * 0.6, 0, 1),
      mid: clamp(rawMid * 0.6, 0, 1),
      high: clamp(rawHigh * 0.5, 0, 1),
      beat: clamp(rawBeat * 0.35, 0, 1),
      anticipation: clamp(rawAnticipation * 0.35, 0, 1),
      direction,
    };
  }

  return {
    time: clampedTime,
    lookaheadTime,
    rms: rawRms,
    transient: rawTransient,
    low: rawLow,
    mid: rawMid,
    high: rawHigh,
    beat: rawBeat,
    anticipation: rawAnticipation,
    direction,
  };
}
