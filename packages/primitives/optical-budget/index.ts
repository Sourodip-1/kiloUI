export interface PaintWeightInput {
  areaPx: number;
  hasBlurFilter?: boolean;
  hasShadow?: boolean;
  svgNodeCount?: number;
  layerCount?: number;
}

export interface OpticalBlockSpec {
  id: string;
  y: number;
  height: number;
  weight: number;
}

export type FidelityTier = "full" | "balanced" | "minimal";

export interface OpticalBudgetConfig {
  maxFrameWeight?: number;
  flingVelocityPxPerSec?: number;
  balancedVelocityPxPerSec?: number;
  settleVelocityPxPerSec?: number;
  lookaheadMs?: number;
  hysteresisMs?: number;
  frictionDecelPxPerSec2?: number;
}

export interface ScrollVelocitySample {
  scrollTop: number;
  t: number;
}

export interface VelocityPrediction {
  velocityPxPerSec: number;
  decelPxPerSec2: number;
  predictedVelocity: number;
  timeToSettleMs: number;
}

export interface OpticalBudgetState {
  tier: FidelityTier;
  velocityPxPerSec: number;
  predictedVelocity: number;
  timeToSettleMs: number;
  activeWeight: number;
  downgradedIds: string[];
  restoringIds: string[];
  isFlinging: boolean;
  tierChangedAtMs: number;
}

const DEFAULT_CONFIG: Required<OpticalBudgetConfig> = {
  maxFrameWeight: 120,
  flingVelocityPxPerSec: 1100,
  balancedVelocityPxPerSec: 420,
  settleVelocityPxPerSec: 90,
  lookaheadMs: 140,
  hysteresisMs: 120,
  frictionDecelPxPerSec2: 3200,
};

/** Computes a deterministic static paint-weight score for a block before scrolling. */
export function computePaintWeight(input: PaintWeightInput): number {
  const areaUnits = Math.max(0, input.areaPx) / 25000;
  const blurPenalty = input.hasBlurFilter ? 18 : 0;
  const shadowPenalty = input.hasShadow ? 8 : 0;
  const svgPenalty = Math.max(0, input.svgNodeCount ?? 0) * 0.65;
  const layerPenalty = Math.max(0, input.layerCount ?? 1) * 2.5;
  return Math.round((areaUnits + blurPenalty + shadowPenalty + svgPenalty + layerPenalty) * 10) / 10;
}

/** Predicts scroll velocity and remaining time-to-settle from recent scroll samples. */
export function predictScrollVelocity(
  samples: ScrollVelocitySample[],
  config: OpticalBudgetConfig = {}
): VelocityPrediction {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  if (samples.length < 2) {
    return {
      velocityPxPerSec: 0,
      decelPxPerSec2: cfg.frictionDecelPxPerSec2,
      predictedVelocity: 0,
      timeToSettleMs: 0,
    };
  }

  const last = samples[samples.length - 1];
  const prev = samples[samples.length - 2];
  const dtSec = Math.max(0.001, (last.t - prev.t) / 1000);
  const vNow = Math.abs(last.scrollTop - prev.scrollTop) / dtSec;

  let decel = cfg.frictionDecelPxPerSec2;
  if (samples.length >= 3) {
    const prev2 = samples[samples.length - 3];
    const dtPrev = Math.max(0.001, (prev.t - prev2.t) / 1000);
    const vPrev = Math.abs(prev.scrollTop - prev2.scrollTop) / dtPrev;
    const measuredDecel = (vPrev - vNow) / dtSec;
    if (measuredDecel > 200) {
      decel = Math.min(18000, measuredDecel);
    }
  }

  const lookaheadSec = cfg.lookaheadMs / 1000;
  const predictedVelocity = Math.max(0, vNow - decel * lookaheadSec);
  const timeToSettleMs =
    vNow <= cfg.settleVelocityPxPerSec
      ? 0
      : ((vNow - cfg.settleVelocityPxPerSec) / decel) * 1000;

  return {
    velocityPxPerSec: vNow,
    decelPxPerSec2: decel,
    predictedVelocity,
    timeToSettleMs,
  };
}

/**
 * Pure-math hot path: selects fidelity tier and downgraded/restoring block IDs.
 * Restores full fidelity ahead of scroll settle when timeToSettleMs <= lookaheadMs.
 */
export function budget(
  blocks: OpticalBlockSpec[],
  viewportTop: number,
  viewportHeight: number,
  prediction: VelocityPrediction,
  config: OpticalBudgetConfig = {},
  previousState?: OpticalBudgetState | null,
  nowMs = 0,
  reducedMotion = false
): OpticalBudgetState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const viewBottom = viewportTop + Math.max(1, viewportHeight);

  const visibleBlocks = blocks
    .filter((b) => b.y + b.height >= viewportTop - 64 && b.y <= viewBottom + 64)
    .sort((a, b) => b.weight - a.weight);

  const activeWeight =
    Math.round(visibleBlocks.reduce((sum, b) => sum + b.weight, 0) * 10) / 10;

  if (reducedMotion) {
    return {
      tier: "minimal",
      velocityPxPerSec: prediction.velocityPxPerSec,
      predictedVelocity: prediction.predictedVelocity,
      timeToSettleMs: prediction.timeToSettleMs,
      activeWeight,
      downgradedIds: visibleBlocks.filter((b) => b.weight >= 18).map((b) => b.id),
      restoringIds: [],
      isFlinging: false,
      tierChangedAtMs: nowMs,
    };
  }

  let nextTier: FidelityTier = "full";
  const isFlinging = prediction.velocityPxPerSec >= cfg.flingVelocityPxPerSec;

  if (prediction.timeToSettleMs <= cfg.lookaheadMs && prediction.predictedVelocity <= cfg.balancedVelocityPxPerSec) {
    // Anticipate settle: restore full fidelity slightly ahead of the scroll stopping
    nextTier = activeWeight > cfg.maxFrameWeight * 1.4 ? "balanced" : "full";
  } else if (isFlinging) {
    nextTier = "minimal";
  } else if (prediction.velocityPxPerSec >= cfg.balancedVelocityPxPerSec || activeWeight > cfg.maxFrameWeight) {
    nextTier = "balanced";
  }

  let tierChangedAtMs = nowMs;
  if (previousState && previousState.tier !== nextTier) {
    const elapsed = nowMs - previousState.tierChangedAtMs;
    const isUpgrading =
      (previousState.tier === "minimal" && nextTier !== "minimal") ||
      (previousState.tier === "balanced" && nextTier === "full");
    // Require hysteresis before upgrading (unless predicted to settle immediately), downgrade immediately on fling
    if (isUpgrading && prediction.timeToSettleMs > cfg.lookaheadMs && elapsed < cfg.hysteresisMs) {
      nextTier = previousState.tier;
      tierChangedAtMs = previousState.tierChangedAtMs;
    }
  } else if (previousState) {
    tierChangedAtMs = previousState.tierChangedAtMs;
  }

  const downgradedIds: string[] = [];
  if (nextTier === "minimal") {
    for (const block of visibleBlocks) {
      if (block.weight >= 12) downgradedIds.push(block.id);
    }
  } else if (nextTier === "balanced") {
    let running = 0;
    for (const block of visibleBlocks) {
      if (running + block.weight > cfg.maxFrameWeight || block.weight >= 24) {
        downgradedIds.push(block.id);
      } else {
        running += block.weight;
      }
    }
  }

  const downgradedSet = new Set(downgradedIds);
  const restoringIds = previousState
    ? previousState.downgradedIds.filter((id) => !downgradedSet.has(id))
    : [];

  return {
    tier: nextTier,
    velocityPxPerSec: prediction.velocityPxPerSec,
    predictedVelocity: prediction.predictedVelocity,
    timeToSettleMs: prediction.timeToSettleMs,
    activeWeight,
    downgradedIds,
    restoringIds,
    isFlinging,
    tierChangedAtMs,
  };
}
