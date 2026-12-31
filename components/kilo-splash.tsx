"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface KiloSplashProps {
  isLoading?: boolean;
  minDuration?: number;
  onRevealStart?: () => void;
  onComplete?: () => void;
  targetLabel?: string;
}

interface MorphTarget {
  dx: number;
  dy: number;
  scale: number;
}

const MORPH_EASE = [0.22, 1, 0.36, 1] as const;

function findVisibleElement(selector: string): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(selector);
  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return node;
  }
  return null;
}

export function KiloSplash({
  isLoading = false,
  minDuration = 1450,
  onRevealStart,
  onComplete,
  targetLabel,
}: KiloSplashProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<"intro" | "morph" | "done">("intro");
  const [logoMorph, setLogoMorph] = useState<MorphTarget | null>(null);
  const [labelMorph, setLabelMorph] = useState<MorphTarget | null>(null);

  const logoRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);
  const morphStartedRef = useRef<boolean>(false);
  const onCompleteCalledRef = useRef<boolean>(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const triggerComplete = React.useCallback(() => {
    if (!onCompleteCalledRef.current) {
      onCompleteCalledRef.current = true;
      setPhase("done");
      onComplete?.();
    }
  }, [onComplete]);

  const beginMorph = React.useCallback(() => {
    if (morphStartedRef.current) return;
    morphStartedRef.current = true;

    if (!prefersReducedMotion && logoRef.current) {
      const from = logoRef.current.getBoundingClientRect();
      const fromCx = from.left + from.width / 2;
      const fromCy = from.top + from.height / 2;

      const destLogo = findVisibleElement('[data-kilo-brand-logo="true"]');
      if (destLogo) {
        const to = destLogo.getBoundingClientRect();
        const toCx = to.left + to.width / 2;
        const toCy = to.top + to.height / 2;
        // Visible K/ glyph spans ~77% of the 345-unit viewBox width
        const glyphWidth = Math.max(1, from.width * 0.77);
        setLogoMorph({
          dx: toCx - fromCx,
          dy: toCy - fromCy,
          scale: Math.max(0.08, to.width / glyphWidth),
        });
      } else {
        setLogoMorph({ dx: 0, dy: -28, scale: 0.78 });
      }

      if (labelRef.current) {
        const lf = labelRef.current.getBoundingClientRect();
        const destCrumb = findVisibleElement('[data-kilo-breadcrumb="true"]');
        if (destCrumb) {
          const lt = destCrumb.getBoundingClientRect();
          setLabelMorph({
            dx: lt.left + lt.width * 0.7 - (lf.left + lf.width / 2),
            dy: lt.top + lt.height / 2 - (lf.top + lf.height / 2),
            scale: 0.88,
          });
        } else {
          setLabelMorph({ dx: 0, dy: -20, scale: 0.92 });
        }
      }
    }

    setPhase("morph");
    onRevealStart?.();
  }, [onRevealStart, prefersReducedMotion]);

  // Hold intro until route finishes loading AND minDuration elapses
  useEffect(() => {
    if (!isLoading && !morphStartedRef.current) {
      const origin = startTimeRef.current || Date.now();
      const elapsed = Date.now() - origin;
      const remaining = Math.max(0, minDuration - elapsed);
      const timer = setTimeout(beginMorph, remaining);
      return () => clearTimeout(timer);
    }
  }, [isLoading, minDuration, beginMorph]);

  // Safety timeout (max 4.5s) in case loading hangs
  useEffect(() => {
    const safetyTimer = setTimeout(beginMorph, 4500);
    return () => clearTimeout(safetyTimer);
  }, [beginMorph]);

  // Unmount cleanly after morph lands
  useEffect(() => {
    if (phase !== "morph") return;
    const durationMs = prefersReducedMotion ? 320 : 860;
    const timer = setTimeout(triggerComplete, durationMs);
    return () => clearTimeout(timer);
  }, [phase, prefersReducedMotion, triggerComplete]);

  if (phase === "done") return null;

  const isMorphing = phase === "morph";

  // Unified geometric 'K' and forward slash paths
  const kPath =
    "M 40 50 L 85 50 L 85 100 L 135 50 L 195 50 L 120 125 L 195 200 L 135 200 L 85 150 L 85 200 L 40 200 Z";
  const slashPath = "M 215 200 L 260 50 L 305 50 L 260 200 Z";

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none ${
        isMorphing ? "pointer-events-none" : "cursor-wait"
      }`}
    >
      {/* Theme-aware surface backdrop — softly yields to the real page underneath (no mask/wipe) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={isMorphing ? { opacity: 0 } : { opacity: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.28 : 0.62,
          delay: isMorphing && !prefersReducedMotion ? 0.14 : 0,
          ease: MORPH_EASE,
        }}
        className="pointer-events-none absolute inset-0 bg-[var(--bg-main)]"
      />

      {/* Ambient radial glow that dissolves into the layout */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.65 }}
        animate={
          isMorphing
            ? { opacity: 0, scale: 1.3 }
            : { opacity: [0, 0.22, 0.12], scale: [0.65, 1.12, 1] }
        }
        transition={
          isMorphing
            ? { duration: 0.52, ease: MORPH_EASE }
            : { duration: 2.2, ease: "easeInOut" }
        }
        className="pointer-events-none absolute h-[240px] w-[240px] md:h-[340px] md:w-[340px] rounded-full bg-[#A3E635] [.light_&]:bg-[#5CA904] [.light_&]:opacity-25 blur-[100px]"
      />

      {/* Shared-element K/ mark — physically morphs into the real sidebar brand mark */}
      <motion.div
        ref={logoRef}
        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        animate={
          isMorphing
            ? prefersReducedMotion
              ? { opacity: 0 }
              : {
                  x: logoMorph?.dx ?? 0,
                  y: logoMorph?.dy ?? -28,
                  scale: logoMorph?.scale ?? 0.78,
                  opacity: [1, 1, 0],
                }
            : { x: 0, y: 0, scale: 1, opacity: 1 }
        }
        transition={
          isMorphing
            ? {
                duration: prefersReducedMotion ? 0.25 : 0.76,
                ease: MORPH_EASE,
                opacity: {
                  duration: prefersReducedMotion ? 0.25 : 0.76,
                  times: [0, 0.72, 1],
                  ease: "easeOut",
                },
              }
            : { duration: 0.3 }
        }
        style={{ transformOrigin: "center center" }}
        className="relative z-10 flex items-center justify-center will-change-transform"
      >
        <svg
          viewBox="0 0 345 250"
          className="w-56 h-56 md:w-72 md:h-72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Unified K Path — follows --text-primary in light & dark mode */}
          <motion.path
            d={kPath}
            strokeWidth="2.2"
            strokeLinejoin="miter"
            style={{
              fill: "var(--text-primary)",
              stroke: "var(--text-primary)",
            }}
            initial={{ pathLength: 0, fillOpacity: 0, strokeOpacity: 1 }}
            animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0 }}
            transition={{
              pathLength: { duration: 0.95, ease: [0.8, 0, 0.2, 1] },
              fillOpacity: { duration: 0.38, delay: 0.92, ease: "easeOut" },
              strokeOpacity: { duration: 0.35, delay: 0.92, ease: "linear" },
            }}
          />

          {/* Forward Slash — high contrast green in light mode */}
          <motion.path
            d={slashPath}
            strokeWidth="2.2"
            strokeLinejoin="miter"
            className="fill-[#A3E635] stroke-[#A3E635] [.light_&]:fill-[#5CA904] [.light_&]:stroke-[#5CA904]"
            initial={{ pathLength: 0, fillOpacity: 0, strokeOpacity: 1 }}
            animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0 }}
            transition={{
              pathLength: { duration: 0.95, delay: 0.14, ease: [0.8, 0, 0.2, 1] },
              fillOpacity: { duration: 0.38, delay: 1.06, ease: "easeOut" },
              strokeOpacity: { duration: 0.35, delay: 1.06, ease: "linear" },
            }}
          />
        </svg>
      </motion.div>

      {/* Route label — glides and morphs directly into the active header breadcrumb */}
      {targetLabel && (
        <motion.div
          ref={labelRef}
          initial={{ opacity: 0, y: 8, x: 0, scale: 1 }}
          animate={
            isMorphing
              ? prefersReducedMotion
                ? { opacity: 0 }
                : {
                    x: labelMorph?.dx ?? 0,
                    y: labelMorph?.dy ?? -20,
                    scale: labelMorph?.scale ?? 0.9,
                    opacity: [0.78, 0.65, 0],
                  }
              : { opacity: 0.78, y: 0, x: 0, scale: 1 }
          }
          transition={
            isMorphing
              ? {
                  duration: prefersReducedMotion ? 0.2 : 0.66,
                  ease: MORPH_EASE,
                  opacity: {
                    duration: prefersReducedMotion ? 0.2 : 0.66,
                    times: [0, 0.58, 1],
                    ease: "easeOut",
                  },
                }
              : { delay: 0.35, duration: 0.35, ease: MORPH_EASE }
          }
          style={{ transformOrigin: "center center" }}
          className="relative z-10 mt-2 font-mono text-xs tracking-wider uppercase text-[var(--text-muted)] will-change-transform"
        >
          <span>{targetLabel}</span>
        </motion.div>
      )}
    </div>
  );
}
