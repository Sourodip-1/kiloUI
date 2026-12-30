import type { Rect2D, Vec2 } from "../shared/types";

export interface IntentTarget {
  id: string;
  rect: Rect2D;
  groupId?: string;
  submenuRect?: Rect2D;
  priority?: number;
}

export interface SpatialIntentIndex {
  cellSize: number;
  cols: number;
  rows: number;
  originX: number;
  originY: number;
  targets: IntentTarget[];
  cells: Int32Array[];
}

export interface PointerSample {
  x: number;
  y: number;
  t: number;
}

export interface IntentPredictOptions {
  lookaheadMs?: number;
  activeParentId?: string | null;
  reducedMotion?: boolean;
}

export interface IntentPrediction {
  directTargetId: string | null;
  predictedTargetId: string | null;
  predictedPoint: Vec2;
  velocity: Vec2;
  confidence: number;
  submenuSafeTriangleActive: boolean;
  safeTriangle: readonly [Vec2, Vec2, Vec2] | null;
  prewarmIds: string[];
}

function pointInRect(px: number, py: number, rect: Rect2D): boolean {
  return (
    px >= rect.x &&
    px <= rect.x + rect.width &&
    py >= rect.y &&
    py <= rect.y + rect.height
  );
}

function sign(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  return (px - bx) * (ay - by) - (ax - bx) * (py - by);
}

/** Pure point-in-triangle check used for diagonal mega-menu intent disambiguation. */
export function isPointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const d1 = sign(px, py, ax, ay, bx, by);
  const d2 = sign(px, py, bx, by, cx, cy);
  const d3 = sign(px, py, cx, cy, ax, ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/** One-time bake phase: indexes target rectangles into a flat JS spatial grid. */
export function buildIntentIndex(
  targets: IntentTarget[],
  cellSize = 64
): SpatialIntentIndex {
  const size = Math.max(16, cellSize);
  if (targets.length === 0) {
    return {
      cellSize: size,
      cols: 1,
      rows: 1,
      originX: 0,
      originY: 0,
      targets: [],
      cells: [new Int32Array(0)],
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const t of targets) {
    if (t.rect.x < minX) minX = t.rect.x;
    if (t.rect.y < minY) minY = t.rect.y;
    if (t.rect.x + t.rect.width > maxX) maxX = t.rect.x + t.rect.width;
    if (t.rect.y + t.rect.height > maxY) maxY = t.rect.y + t.rect.height;
    if (t.submenuRect) {
      if (t.submenuRect.x < minX) minX = t.submenuRect.x;
      if (t.submenuRect.y < minY) minY = t.submenuRect.y;
      if (t.submenuRect.x + t.submenuRect.width > maxX) maxX = t.submenuRect.x + t.submenuRect.width;
      if (t.submenuRect.y + t.submenuRect.height > maxY) maxY = t.submenuRect.y + t.submenuRect.height;
    }
  }

  const originX = minX - size;
  const originY = minY - size;
  const cols = Math.max(1, Math.ceil((maxX + size - originX) / size));
  const rows = Math.max(1, Math.ceil((maxY + size - originY) / size));
  const buckets: number[][] = Array.from({ length: cols * rows }, () => []);

  for (let i = 0; i < targets.length; i++) {
    const r = targets[i].rect;
    const c0 = Math.max(0, Math.floor((r.x - originX) / size));
    const c1 = Math.min(cols - 1, Math.floor((r.x + r.width - originX) / size));
    const r0 = Math.max(0, Math.floor((r.y - originY) / size));
    const r1 = Math.min(rows - 1, Math.floor((r.y + r.height - originY) / size));
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        buckets[row * cols + col].push(i);
      }
    }
  }

  return {
    cellSize: size,
    cols,
    rows,
    originX,
    originY,
    targets,
    cells: buckets.map((b) => new Int32Array(b)),
  };
}

/** O(1) cell lookup returning the highest-priority target containing (x, y). */
export function queryPoint(
  index: SpatialIntentIndex,
  x: number,
  y: number
): IntentTarget | null {
  const col = Math.floor((x - index.originX) / index.cellSize);
  const row = Math.floor((y - index.originY) / index.cellSize);
  if (col < 0 || col >= index.cols || row < 0 || row >= index.rows) return null;

  const cell = index.cells[row * index.cols + col];
  let best: IntentTarget | null = null;
  let bestPriority = -Infinity;

  for (let i = 0; i < cell.length; i++) {
    const candidate = index.targets[cell[i]];
    if (pointInRect(x, y, candidate.rect)) {
      const priority = candidate.priority ?? 0;
      if (priority >= bestPriority) {
        best = candidate;
        bestPriority = priority;
      }
    }
  }

  return best;
}

function buildSafeTriangle(prev: Vec2, submenuRect: Rect2D): readonly [Vec2, Vec2, Vec2] {
  const onLeft = prev.x <= submenuRect.x;
  const edgeX = onLeft ? submenuRect.x : submenuRect.x + submenuRect.width;
  const topCorner: Vec2 = { x: edgeX, y: submenuRect.y };
  const bottomCorner: Vec2 = { x: edgeX, y: submenuRect.y + submenuRect.height };
  return [prev, topCorner, bottomCorner];
}

/**
 * Pure-math hot path: projects pointer velocity forward (pos + v * dt), samples the
 * lookahead ray against the spatial grid, and evaluates diagonal mega-menu safe triangles.
 */
export function predict(
  index: SpatialIntentIndex,
  history: PointerSample[],
  options: IntentPredictOptions = {}
): IntentPrediction {
  if (history.length === 0) {
    return {
      directTargetId: null,
      predictedTargetId: null,
      predictedPoint: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      confidence: 0,
      submenuSafeTriangleActive: false,
      safeTriangle: null,
      prewarmIds: [],
    };
  }

  const curr = history[history.length - 1];
  const direct = queryPoint(index, curr.x, curr.y);
  const lookaheadSec = options.reducedMotion
    ? 0
    : Math.max(0, (options.lookaheadMs ?? 120) / 1000);

  let vx = 0;
  let vy = 0;
  let prevSample = curr;
  if (history.length >= 2) {
    prevSample = history[Math.max(0, history.length - 4)];
    const dtSec = (curr.t - prevSample.t) / 1000;
    if (dtSec > 0.001) {
      vx = (curr.x - prevSample.x) / dtSec;
      vy = (curr.y - prevSample.y) / dtSec;
    }
  }

  const speed = Math.hypot(vx, vy);
  const predictedPoint: Vec2 = {
    x: curr.x + vx * lookaheadSec,
    y: curr.y + vy * lookaheadSec,
  };

  let submenuSafeTriangleActive = false;
  let safeTriangle: readonly [Vec2, Vec2, Vec2] | null = null;
  if (options.activeParentId) {
    const parent = index.targets.find((t) => t.id === options.activeParentId);
    if (parent?.submenuRect) {
      const tri = buildSafeTriangle(prevSample, parent.submenuRect);
      safeTriangle = tri;
      const inTriangle = isPointInTriangle(
        curr.x,
        curr.y,
        tri[0].x,
        tri[0].y,
        tri[1].x,
        tri[1].y,
        tri[2].x,
        tri[2].y
      );
      const movingTowardSubmenu =
        (prevSample.x < parent.submenuRect.x && vx > 15) ||
        (prevSample.x > parent.submenuRect.x + parent.submenuRect.width && vx < -15);
      if (inTriangle && movingTowardSubmenu && !options.reducedMotion) {
        submenuSafeTriangleActive = true;
      }
    }
  }

  const prewarmSet = new Set<string>();
  let predictedTarget: IntentTarget | null = null;

  if (!options.reducedMotion && lookaheadSec > 0 && speed > 10) {
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const frac = s / steps;
      const hit = queryPoint(
        index,
        curr.x + vx * lookaheadSec * frac,
        curr.y + vy * lookaheadSec * frac
      );
      if (hit) {
        if (!predictedTarget) predictedTarget = hit;
        prewarmSet.add(hit.id);
      }
    }
  }

  if (submenuSafeTriangleActive && options.activeParentId) {
    predictedTarget = index.targets.find((t) => t.id === options.activeParentId) ?? predictedTarget;
    prewarmSet.add(options.activeParentId);
  } else if (direct) {
    prewarmSet.add(direct.id);
  }

  const resolvedPredictedId = predictedTarget?.id ?? direct?.id ?? null;
  let confidence = 0;
  if (submenuSafeTriangleActive) {
    confidence = 0.92;
  } else if (predictedTarget && direct && predictedTarget.id === direct.id) {
    confidence = 0.95;
  } else if (predictedTarget) {
    confidence = Math.min(0.88, 0.35 + Math.min(speed / 1200, 0.53));
  } else if (direct) {
    confidence = 0.82;
  }

  return {
    directTargetId: direct?.id ?? null,
    predictedTargetId: resolvedPredictedId,
    predictedPoint,
    velocity: { x: vx, y: vy },
    confidence: Math.round(confidence * 100) / 100,
    submenuSafeTriangleActive,
    safeTriangle,
    prewarmIds: Array.from(prewarmSet),
  };
}
