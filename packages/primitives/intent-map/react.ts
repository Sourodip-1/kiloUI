"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "../shared/reduced-motion";
import {
  buildIntentIndex,
  predict,
  type IntentPrediction,
  type IntentPredictOptions,
  type IntentTarget,
  type PointerSample,
  type SpatialIntentIndex,
} from "./index";

export interface UseIntentMapOptions {
  cellSize?: number;
  lookaheadMs?: number;
  reducedMotionOverride?: boolean;
}

export interface UseIntentMapReturn {
  index: SpatialIntentIndex;
  reducedMotion: boolean;
  recordPointer: (x: number, y: number, activeParentId?: string | null) => IntentPrediction;
  predictFromHistory: (history: PointerSample[], opts?: IntentPredictOptions) => IntentPrediction;
}

export function useIntentMap(
  containerRef: RefObject<HTMLElement | null>,
  targets: IntentTarget[],
  options: UseIntentMapOptions = {}
): UseIntentMapReturn {
  const { cellSize = 64, lookaheadMs = 120, reducedMotionOverride } = options;
  const reducedMotion = usePrefersReducedMotion(reducedMotionOverride);
  const historyRef = useRef<PointerSample[]>([]);
  const [index, setIndex] = useState<SpatialIntentIndex>(() => buildIntentIndex(targets, cellSize));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rebuild = () => {
      setIndex(buildIntentIndex(targets, cellSize));
    };

    const rafId = requestAnimationFrame(rebuild);
    if (typeof ResizeObserver === "undefined") {
      return () => cancelAnimationFrame(rafId);
    }

    const observer = new ResizeObserver(rebuild);
    observer.observe(container);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [containerRef, targets, cellSize]);

  const predictFromHistory = useCallback(
    (history: PointerSample[], opts: IntentPredictOptions = {}) =>
      predict(index, history, {
        lookaheadMs: opts.lookaheadMs ?? lookaheadMs,
        activeParentId: opts.activeParentId,
        reducedMotion: opts.reducedMotion ?? reducedMotion,
      }),
    [index, lookaheadMs, reducedMotion]
  );

  const recordPointer = useCallback(
    (x: number, y: number, activeParentId?: string | null) => {
      const now = performance.now();
      const history = historyRef.current;
      history.push({ x, y, t: now });
      if (history.length > 8) history.shift();
      return predict(index, history, {
        lookaheadMs,
        activeParentId,
        reducedMotion,
      });
    },
    [index, lookaheadMs, reducedMotion]
  );

  return { index, reducedMotion, recordPointer, predictFromHistory };
}
