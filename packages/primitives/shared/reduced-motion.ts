import { useCallback, useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const emptySubscribe = () => () => {};
const serverSnapshot = () => false;

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => {
    mql.removeEventListener("change", onChange);
  };
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Pure helper that resolves explicit override before falling back to host preference. */
export function resolveReducedMotion(override?: boolean): boolean {
  if (typeof override === "boolean") return override;
  return getReducedMotionSnapshot();
}

/** SSR-safe React hook for prefers-reduced-motion with optional manual override. */
export function usePrefersReducedMotion(override?: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) =>
      typeof override === "boolean" ? emptySubscribe() : subscribeReducedMotion(onChange),
    [override]
  );

  const getSnapshot = useCallback(
    () => (typeof override === "boolean" ? override : getReducedMotionSnapshot()),
    [override]
  );

  return useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
}
