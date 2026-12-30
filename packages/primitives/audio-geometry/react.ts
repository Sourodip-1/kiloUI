"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePrefersReducedMotion } from "../shared/reduced-motion";
import {
  analyzeInWorker,
  analyzePcmBuffer,
  energyAt,
  generateSyntheticPcm,
  type AudioGeometryBuffer,
  type AudioGeometryOptions,
  type EnergyAtOptions,
  type EnergySample,
  type SyntheticAudioPreset,
} from "./index";

export interface UseAudioGeometryOptions extends AudioGeometryOptions {
  durationSec?: number;
  sampleRate?: number;
  reducedMotionOverride?: boolean;
}

export interface UseAudioGeometryReturn {
  buffer: AudioGeometryBuffer;
  isAnalyzing: boolean;
  source: "sync-seed" | "worker";
  energyAt: (timeSec: number, opts?: EnergyAtOptions) => EnergySample;
}

export function useAudioGeometry(
  presetOrPcm: SyntheticAudioPreset | Float32Array,
  options: UseAudioGeometryOptions = {}
): UseAudioGeometryReturn {
  const {
    durationSec = 8,
    sampleRate = 22050,
    hopSize = 256,
    windowSize = 512,
    lookaheadMs = 110,
    reducedMotionOverride,
  } = options;

  const reducedMotion = usePrefersReducedMotion(reducedMotionOverride);

  const pcm = useMemo(
    () =>
      presetOrPcm instanceof Float32Array
        ? presetOrPcm
        : generateSyntheticPcm(presetOrPcm, durationSec, sampleRate),
    [presetOrPcm, durationSec, sampleRate]
  );

  // Immediate deterministic seed so SSR and first paint always have valid typed arrays
  const seedBuffer = useMemo(
    () => analyzePcmBuffer(pcm, sampleRate, { hopSize, windowSize, lookaheadMs }),
    [pcm, sampleRate, hopSize, windowSize, lookaheadMs]
  );

  const [workerResult, setWorkerResult] = useState<{
    sourcePcm: Float32Array;
    buffer: AudioGeometryBuffer;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void analyzeInWorker(pcm, sampleRate, { hopSize, windowSize, lookaheadMs }).then((result) => {
      if (!cancelled) {
        setWorkerResult({ sourcePcm: pcm, buffer: result });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pcm, sampleRate, hopSize, windowSize, lookaheadMs]);

  const activeBuffer = workerResult && workerResult.sourcePcm === pcm ? workerResult.buffer : seedBuffer;
  const isAnalyzing = !(workerResult && workerResult.sourcePcm === pcm);
  const source: "sync-seed" | "worker" = isAnalyzing ? "sync-seed" : "worker";

  const evaluateEnergy = useCallback(
    (timeSec: number, opts: EnergyAtOptions = {}) =>
      energyAt(activeBuffer, timeSec, {
        lookaheadMs: opts.lookaheadMs ?? lookaheadMs,
        playbackRate: opts.playbackRate,
        reducedMotion: opts.reducedMotion ?? reducedMotion,
      }),
    [activeBuffer, lookaheadMs, reducedMotion]
  );

  return { buffer: activeBuffer, isAnalyzing, source, energyAt: evaluateEnergy };
}
