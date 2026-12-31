import {
  buildIntentIndex,
  predict,
  type IntentTarget,
  type PointerSample,
} from "@/packages/primitives/intent-map";

const MAX_SAMPLES = 8;

export function pushPointerSample(
  history: PointerSample[],
  clientX: number,
  clientY: number
): void {
  history.push({ x: clientX, y: clientY, t: performance.now() });
  if (history.length > MAX_SAMPLES) {
    history.shift();
  }
}

export function shouldHoldPanelIntent(
  history: PointerSample[],
  activeId: string,
  panelRect: DOMRect | null | undefined,
  parentRect: DOMRect | null | undefined,
  options: { lookaheadMs?: number; reducedMotion?: boolean } = {}
): boolean {
  if (options.reducedMotion || !panelRect || history.length < 2) {
    return false;
  }
  if (panelRect.width <= 0 || panelRect.height <= 0) {
    return false;
  }

  const baseRect = parentRect ?? panelRect;
  const target: IntentTarget = {
    id: activeId,
    rect: {
      x: baseRect.left,
      y: baseRect.top,
      width: Math.max(1, baseRect.width),
      height: Math.max(1, baseRect.height),
    },
    submenuRect: {
      x: panelRect.left,
      y: panelRect.top,
      width: panelRect.width,
      height: panelRect.height,
    },
    priority: 1,
  };

  const index = buildIntentIndex([target], 64);
  const prediction = predict(index, history, {
    activeParentId: activeId,
    lookaheadMs: options.lookaheadMs ?? 140,
    reducedMotion: Boolean(options.reducedMotion),
  });

  return prediction.submenuSafeTriangleActive;
}
