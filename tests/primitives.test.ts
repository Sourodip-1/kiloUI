import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  generateSyntheticPcm,
  analyzePcmBuffer,
  energyAt,
} from "../packages/primitives/audio-geometry/index";
import {
  computePaintWeight,
  predictScrollVelocity,
  budget,
} from "../packages/primitives/optical-budget/index";
import {
  buildIntentIndex,
  queryPoint,
  isPointInTriangle,
  predict,
} from "../packages/primitives/intent-map/index";

describe("audio-geometry", () => {
  it("analyzes synthetic PCM into normalized typed arrays with deterministic scrubbing", () => {
    const pcm = generateSyntheticPcm("percussive-pulse", 2, 11025);
    const buf = analyzePcmBuffer(pcm, 11025, { hopSize: 256, windowSize: 512 });
    assert.ok(buf.frameCount > 0);
    assert.ok(buf.rms instanceof Float32Array);

    const s1 = energyAt(buf, 0.75, { lookaheadMs: 120, playbackRate: 1 });
    const s2 = energyAt(buf, 0.75, { lookaheadMs: 120, playbackRate: 1 });
    assert.deepEqual(s1, s2);
    assert.ok(s1.rms >= 0 && s1.rms <= 1);
    assert.ok(s1.beat >= 0 && s1.beat <= 1);
    assert.ok(s1.lookaheadTime > s1.time);
  });

  it("flips lookahead direction in reverse playback and dampens transients under reduced motion", () => {
    const pcm = generateSyntheticPcm("polyrhythm", 2, 11025);
    const buf = analyzePcmBuffer(pcm, 11025);
    const rev = energyAt(buf, 1.0, { lookaheadMs: 100, playbackRate: -1 });
    assert.equal(rev.direction, "reverse");
    assert.ok(rev.lookaheadTime < rev.time);

    const reduced = energyAt(buf, 0.5, { reducedMotion: true });
    assert.equal(reduced.transient, 0);
  });
});

describe("optical-budget", () => {
  it("downgrades heavy blocks during high-velocity flings and restores ahead of settle", () => {
    const heavyWeight = computePaintWeight({
      areaPx: 400 * 200,
      hasBlurFilter: true,
      hasShadow: true,
      svgNodeCount: 20,
      layerCount: 3,
    });
    assert.ok(heavyWeight > 30);

    const blocks = [
      { id: "b1", y: 0, height: 100, weight: heavyWeight },
      { id: "b2", y: 120, height: 100, weight: 8 },
    ];
    const flingPred = predictScrollVelocity([
      { scrollTop: 0, t: 0 },
      { scrollTop: 40, t: 16 },
    ]);
    assert.ok(flingPred.velocityPxPerSec > 1000);
    const flingState = budget(blocks, 0, 400, flingPred, { lookaheadMs: 120 }, null, 16);
    assert.equal(flingState.tier, "minimal");
    assert.ok(flingState.downgradedIds.includes("b1"));

    const settledState = budget(
      blocks,
      0,
      400,
      { velocityPxPerSec: 0, decelPxPerSec2: 3200, predictedVelocity: 0, timeToSettleMs: 0 },
      { lookaheadMs: 120 },
      flingState,
      500
    );
    assert.equal(settledState.tier, "full");
    assert.ok(settledState.restoringIds.includes("b1"));

    const reduced = budget(blocks, 0, 400, flingPred, {}, null, 500, true);
    assert.equal(reduced.tier, "minimal");
    assert.equal(reduced.isFlinging, false);
  });
});

describe("intent-map", () => {
  it("indexes targets in a flat grid and locks diagonal mega-menu safe triangle", () => {
    const targets = [
      {
        id: "parent-1",
        rect: { x: 0, y: 0, width: 180, height: 44 },
        submenuRect: { x: 200, y: 0, width: 220, height: 220 },
        priority: 1,
      },
      {
        id: "parent-2",
        rect: { x: 0, y: 44, width: 180, height: 44 },
        submenuRect: { x: 200, y: 0, width: 220, height: 220 },
        priority: 1,
      },
    ];
    const index = buildIntentIndex(targets, 48);
    assert.equal(queryPoint(index, 40, 20)?.id, "parent-1");
    assert.equal(queryPoint(index, 900, 900), null);
    assert.equal(isPointInTriangle(50, 20, 0, 0, 100, 0, 100, 100), true);

    const pred = predict(
      index,
      [
        { x: 100, y: 20, t: 0 },
        { x: 150, y: 55, t: 40 },
      ],
      { lookaheadMs: 120, activeParentId: "parent-1" }
    );
    assert.equal(pred.submenuSafeTriangleActive, true);
    assert.equal(pred.predictedTargetId, "parent-1");

    const reduced = predict(
      index,
      [
        { x: 100, y: 20, t: 0 },
        { x: 150, y: 55, t: 40 },
      ],
      { lookaheadMs: 120, activeParentId: "parent-1", reducedMotion: true }
    );
    assert.equal(reduced.submenuSafeTriangleActive, false);
    assert.equal(reduced.predictedPoint.x, 150);
  });
});
