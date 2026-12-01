"use client";

import React, { useEffect } from "react";
import { MotionConfig, motion } from "motion/react";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MotionProvider({
  children,
  reducedMotion = "user",
}: {
  children: React.ReactNode;
  reducedMotion?: "user" | "always" | "never";
}) {
  return (
    <MotionConfig reducedMotion={reducedMotion} transition={{ duration: 0.32, ease: SMOOTH_EASE }}>
      {children}
    </MotionConfig>
  );
}

export function PageTransition({
  children,
  routeKey,
  className = "flex-1 flex flex-col",
}: {
  children: React.ReactNode;
  routeKey?: string;
  className?: string;
}) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SmoothAnchorHandler() {
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    };
    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return null;
}

export function SmoothScrollProvider({
  children,
  reducedMotion = "user",
}: {
  children: React.ReactNode;
  reducedMotion?: "user" | "always" | "never";
}) {
  return (
    <MotionProvider reducedMotion={reducedMotion}>
      <SmoothAnchorHandler />
      {children}
    </MotionProvider>
  );
}

export default SmoothScrollProvider;

