"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "../shared/reduced-motion";
import {
  budget,
  predictScrollVelocity,
  type OpticalBlockSpec,
  type OpticalBudgetConfig,
  type OpticalBudgetState,
  type ScrollVelocitySample,
} from "./index";

export interface UseOpticalBudgetOptions extends OpticalBudgetConfig {
  reducedMotionOverride?: boolean;
}

export interface UseOpticalBudgetReturn {
  state: OpticalBudgetState;
  simulateFling: (targetScrollTop?: number) => void;
}

export function useOpticalBudget(
  blocks: OpticalBlockSpec[],
  scrollRef: RefObject<HTMLElement | null>,
  options: UseOpticalBudgetOptions = {}
): UseOpticalBudgetReturn {
  const { reducedMotionOverride, ...config } = options;
  const reducedMotion = usePrefersReducedMotion(reducedMotionOverride);
  const samplesRef = useRef<ScrollVelocitySample[]>([]);
  const settleTimerRef = useRef<number | null>(null);
  const configRef = useRef(config);
  const blocksRef = useRef(blocks);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => {
    configRef.current = config;
    blocksRef.current = blocks;
    reducedRef.current = reducedMotion;
  });

  const [state, setState] = useState<OpticalBudgetState>(() =>
    budget(
      blocks,
      0,
      400,
      {
        velocityPxPerSec: 0,
        decelPxPerSec2: config.frictionDecelPxPerSec2 ?? 3200,
        predictedVelocity: 0,
        timeToSettleMs: 0,
      },
      config,
      null,
      0,
      reducedMotion
    )
  );

  const evaluateFromContainer = useCallback((el: HTMLElement) => {
    const now = performance.now();
    const samples = samplesRef.current;
    samples.push({ scrollTop: el.scrollTop, t: now });
    if (samples.length > 6) samples.shift();

    const pred = predictScrollVelocity(samples, configRef.current);
    setState((prev) =>
      budget(
        blocksRef.current,
        el.scrollTop,
        el.clientHeight,
        pred,
        configRef.current,
        prev,
        now,
        reducedRef.current
      )
    );

    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      samplesRef.current = [];
      setState((prev) =>
        budget(
          blocksRef.current,
          el.scrollTop,
          el.clientHeight,
          {
            velocityPxPerSec: 0,
            decelPxPerSec2: configRef.current.frictionDecelPxPerSec2 ?? 3200,
            predictedVelocity: 0,
            timeToSettleMs: 0,
          },
          configRef.current,
          prev,
          performance.now(),
          reducedRef.current
        )
      );
    }, 180);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => evaluateFromContainer(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, [scrollRef, evaluateFromContainer]);

  const simulateFling = useCallback(
    (targetScrollTop?: number) => {
      const el = scrollRef.current;
      if (!el) return;
      const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
      const nextTop =
        typeof targetScrollTop === "number"
          ? Math.max(0, Math.min(maxTop, targetScrollTop))
          : el.scrollTop > maxTop * 0.5
          ? 0
          : maxTop;
      const now = performance.now();
      samplesRef.current = [
        { scrollTop: el.scrollTop, t: now - 32 },
        { scrollTop: el.scrollTop + (nextTop - el.scrollTop) * 0.45, t: now - 16 },
      ];
      el.scrollTo({ top: nextTop, behavior: reducedRef.current ? "auto" : "smooth" });
      evaluateFromContainer(el);
    },
    [scrollRef, evaluateFromContainer]
  );

  return { state, simulateFling };
}
