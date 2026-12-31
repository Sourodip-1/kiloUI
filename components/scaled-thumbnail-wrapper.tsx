"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const HEAVY_WEBGL_SLUGS = new Set([
  "clay-totem-stack",
  "clay-newton-cradle",
  "clay-tumble-tray",
  "ferrofluid-sculpture",
  "holographic-terrain",
  "3d-ai-mascot",
  "cosmic-phenomenon",
  "dither-music-player",
  "orbital-horizon",
  "knitted-wool",
  "silk-ribbons",
  "drift-canvas",
  "spatial-scroll-hero",
  "conveyor-marquee",
  "tactile-spec-rail",
  "tactile-command-deck",
  "asteroid-belt-planet",
  "lanyard",
  "liquid-orbit",
  "caustics-pool",
  "lenticular-card",
  "edge-blur-marquee-hero",
  "scatter-list",
  "grain-dissolve",
  "liquid-metal",
  "liquid-metal-background",
  "contour-tide",
  "ethereal-smoke-shader",
  "grainy-grid-shader",
  "grainy-horizon-shader",
  "prismatic-slats-bg",
  "glass-reveal",
  "morph-node-ring",
  "particle-image",
  "particle-morph",
]);

const mountQueue: Array<() => void> = [];
let mountRafId = 0;

function flushMountQueue() {
  mountRafId = 0;
  const next = mountQueue.shift();
  if (next) next();
  if (mountQueue.length > 0 && typeof requestAnimationFrame !== "undefined") {
    mountRafId = requestAnimationFrame(flushMountQueue);
  }
}

function enqueueThumbnailMount(fn: () => void): () => void {
  mountQueue.push(fn);
  if (!mountRafId && typeof requestAnimationFrame !== "undefined") {
    mountRafId = requestAnimationFrame(flushMountQueue);
  }
  return () => {
    const idx = mountQueue.indexOf(fn);
    if (idx !== -1) mountQueue.splice(idx, 1);
  };
}

export interface ScaledThumbnailWrapperProps {
  children: React.ReactNode;
  enabled?: boolean;
  category?: string;
  name?: string;
  className?: string;
  /** Custom base virtual width if override needed */
  baseWidth?: number;
  /** Custom base virtual height if override needed */
  baseHeight?: number;
}

/**
 * ScaledThumbnailWrapper
 * Universally scales any full-sized UI component, widescreen shader, or complex layout
 * to fit completely inside any thumbnail card, hover preview, or gallery pane without cropping,
 * overflow, or blowout.
 */
export function ScaledThumbnailWrapper({
  children,
  enabled = true,
  category = "",
  name = "",
  className,
  baseWidth: customBaseWidth,
  baseHeight: customBaseHeight,
}: ScaledThumbnailWrapperProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Widescreen / Complex / Full-bleed components render in a desktop canvas
  // UI control atoms (buttons, badges, switches) render in a compact canvas
  const isLarge =
    category === "Heroes" ||
    category === "Backgrounds & Shaders" ||
    category === "Media & Layout" ||
    name === "table" ||
    name === "card" ||
    name === "dialog" ||
    name === "expanding-card" ||
    name === "content-slider" ||
    name === "blurred-carousel" ||
    name === "concave-carousel" ||
    name === "directional-marquee" ||
    name === "scroll-marquee" ||
    name === "kinetic-motion-text" ||
    name === "footer";

  let targetBaseWidth = customBaseWidth || 320;
  let targetBaseHeight = customBaseHeight || 160;
  let defaultInitialScale = 1.0;

  if (!customBaseWidth || !customBaseHeight) {
    if (name === "neon-script-partners") {
      targetBaseWidth = 960;
      targetBaseHeight = 600;
      defaultInitialScale = 0.34;
    } else if (name === "minimalist-login" || name === "horizon-login" || name === "blueprint-login" || name === "dot-matrix-signin" || name === "noel-snow-auth") {
      targetBaseWidth = 780;
      targetBaseHeight = 460;
      defaultInitialScale = 0.44;
    } else if (name === "search-bar" || name === "liquid-glass-search-bar") {
      targetBaseWidth = 460;
      targetBaseHeight = 180;
      defaultInitialScale = 0.82;
    } else if (name === "tabs") {
      targetBaseWidth = 440;
      targetBaseHeight = 165;
      defaultInitialScale = 1.0;
    } else if (name === "notched-navbar") {
      targetBaseWidth = 430;
      targetBaseHeight = 155;
      defaultInitialScale = 1.0;
    } else if (name === "ash-glow-navbar") {
      targetBaseWidth = 1040;
      targetBaseHeight = 360;
      defaultInitialScale = 0.34;
    } else if (name === "finance-bento") {
      targetBaseWidth = 1280;
      targetBaseHeight = 820;
      defaultInitialScale = 0.28;
    } else if (name === "avatar-group") {
      targetBaseWidth = 340;
      targetBaseHeight = 160;
      defaultInitialScale = 1.0;
    } else if (name === "animated-scroll") {
      targetBaseWidth = 960;
      targetBaseHeight = 560;
      defaultInitialScale = 0.34;
    } else if (name === "source-stack") {
      targetBaseWidth = 360;
      targetBaseHeight = 200;
      defaultInitialScale = 0.92;
    } else if (name === "radial-bloom-menu") {
      targetBaseWidth = 860;
      targetBaseHeight = 520;
      defaultInitialScale = 0.42;
    } else if (name === "morph-product-card") {
      targetBaseWidth = 360;
      targetBaseHeight = 420;
      defaultInitialScale = 0.54;
    } else if (name === "morph-action-button") {
      targetBaseWidth = 340;
      targetBaseHeight = 160;
      defaultInitialScale = 1.0;
    } else if (name === "accordion") {
      targetBaseWidth = 400;
      targetBaseHeight = 160;
      defaultInitialScale = 1.0;
    } else if (name === "sidebar") {
      targetBaseWidth = 400;
      targetBaseHeight = 165;
      defaultInitialScale = 1.0;
    } else if (name === "morph-node-ring") {
      targetBaseWidth = 380;
      targetBaseHeight = 260;
      defaultInitialScale = 0.68;
    } else if (name === "glass-reveal") {
      targetBaseWidth = 480;
      targetBaseHeight = 270;
      defaultInitialScale = 0.58;
    } else if (name === "stack-cards") {
      targetBaseWidth = 440;
      targetBaseHeight = 280;
      defaultInitialScale = 0.65;
    } else if (name === "command-palette" || name === "spotlight-modal" || name === "drawer-dialog") {
      targetBaseWidth = 480;
      targetBaseHeight = 260;
      defaultInitialScale = 0.65;
    } else if (name === "dynamic-island-banner" || name === "toast-stack") {
      targetBaseWidth = 380;
      targetBaseHeight = 160;
      defaultInitialScale = 0.85;
    } else if (name === "announcement-bar" || name === "ticker-notification") {
      targetBaseWidth = 440;
      targetBaseHeight = 140;
      defaultInitialScale = 0.82;
    } else if (name === "popover-dialog") {
      targetBaseWidth = 340;
      targetBaseHeight = 180;
      defaultInitialScale = 0.9;
    } else if (name === "reading-morph-card") {
      targetBaseWidth = 500;
      targetBaseHeight = 580;
      defaultInitialScale = 0.35;
    } else if (name === "lattice-loader") {
      targetBaseWidth = 360;
      targetBaseHeight = 140;
      defaultInitialScale = 0.9;
    } else if (name === "prompt-bar") {
      targetBaseWidth = 540;
      targetBaseHeight = 200;
      defaultInitialScale = 0.64;
    } else if (name === "agent-reasoning-trace" || name === "ai-response-stream") {
      targetBaseWidth = 520;
      targetBaseHeight = 280;
      defaultInitialScale = 0.6;
    } else if (name === "not-found-screen" || name === "arc-list" || name === "tuck-pile-footer") {
      targetBaseWidth = 960;
      targetBaseHeight = 600;
      defaultInitialScale = 0.32;
    } else if (name === "agentic-swarm") {
      targetBaseWidth = 960;
      targetBaseHeight = 680;
      defaultInitialScale = 0.34;
    } else if (name === "dither-music-player") {
      targetBaseWidth = 460;
      targetBaseHeight = 460;
      defaultInitialScale = 0.5;
    } else if (
      name === "pendulum-wipe-hero" ||
      name === "grow-reveal-hero" ||
      name === "curtain-split-hero" ||
      name === "equation-synthesis-hero" ||
      name === "camera-choreography-hero" ||
      name === "spatial-scroll-hero" ||
      name === "contour-navbar" ||
      name === "spotlight-iris-hero" ||
      name === "bloom-reveal-hero" ||
      name === "editorial-column-showcase" ||
      name === "circular-reveal-scroll" ||
      name === "window-grid" ||
      name === "kinetic-project-grid" ||
      name === "conveyor-marquee" ||
      name === "tactile-spec-rail" ||
      name === "tactile-command-deck" ||
      name === "polaroid-arc" ||
      name === "folio-spread" ||
      name === "shutter-blinds" ||
      name === "contact-sheet-loupe" ||
      name === "fan-hover" ||
      name === "dot-morph-card" ||
      name === "clay-totem-stack" ||
      name === "clay-newton-cradle" ||
      name === "clay-tumble-tray"
    ) {
      targetBaseWidth = 860;
      targetBaseHeight = 520;
      defaultInitialScale = 0.36;
    } else if (name === "circular-gallery" || name === "browser-window" || name === "ghost-type" || name === "diagonal-band-marquee" || name === "chromatic-ridges" || name === "sticker-text-reveal" || name === "kinetic-marquee-ribbon" || name === "obstacle-reflow-editorial" || name === "peel-corner-note") {
      targetBaseWidth = 680;
      targetBaseHeight = 425;
      defaultInitialScale = 0.45;
    } else if (
      name === "dashboard-shell" ||
      name === "dynamic-bento-grid" ||
      name === "token-comparison-card" ||
      name === "protocol-runtime-cards" ||
      name === "inspector-detail-drawer" ||
      name === "wizard-onboarding-modal" ||
      name === "searchable-picker-modal" ||
      name === "floating-navbar" ||
      name === "craft-buttons" ||
      name === "item-reviews-section" ||
      name === "collapsible-cards" ||
      name === "vinyl-sleeve-carousel" ||
      name === "ink-curtain-index" ||
      name === "structural-diff" ||
      name === "string-field" ||
      name === "tear-ticket" ||
      name === "morphing-dock" ||
      name === "sand-file-upload" ||
      name === "sand-publish-action" ||
      category === "Typing Cursor" ||
      category === "Labs" ||
      name === "elastic-typing-cursor"
    ) {
      targetBaseWidth = 680;
      targetBaseHeight = 360;
      defaultInitialScale = 0.42;
    } else if (
      name === "zipper-reveal"
    ) {
      targetBaseWidth = 680;
      targetBaseHeight = 360;
      defaultInitialScale = 0.42;
    } else if (
      name === "sand-otp-verification" ||
      name === "sand-voice-capture" ||
      name === "gooey-action-dock" ||
      name === "dynamic-status-capsule" ||
      name === "radial-iris-switch" ||
      name === "magnetic-app-dock" ||
      name === "elastic-rubber-slider" ||
      name === "specular-flip-card" ||
      name === "wave-reveal" ||
      name === "noise-reveal" ||
      name === "liquid-drag" ||
      name === "peel-sticker" ||
      name === "ink-stamp" ||
      name === "pull-cord" ||
      name === "subject-depth-stage"
    ) {
      targetBaseWidth = 520;
      targetBaseHeight = 325;
      defaultInitialScale = 0.6;
    } else if (
      name === "vernier-dial" ||
      name === "elastic-thread-tabs" ||
      name === "paper-stack-deck" ||
      name === "horizon-split-scrub" ||
      name === "magnetic-glyph-field" ||
      name === "origami-fold-note" ||
      name === "3d-ai-mascot" ||
      name === "edge-matrix" ||
      name === "build-waterfall" ||
      name === "kinetic-keycaps" ||
      name === "telemetry-brush" ||
      name === "command-tree" ||
      name === "mandapa-plinth-card" ||
      name === "orchid-dusk-arch-card" ||
      name === "toran-pavilion-card" ||
      name === "architecture-diagrams" ||
      name === "artisanal-emblems" ||
      name === "animated-env-guide" ||
      name === "cookie-consent" ||
      name === "ghost-accordion" ||
      name === "notched-corner-card" ||
      name === "glass-cursor" ||
      name === "animated-code-block" ||
      name === "particle-image" ||
      name === "tessera-trail" ||
      name === "notification-feed" ||
      name === "ascii-ripple" ||
      name === "asteroid-belt-planet" ||
      name === "lanyard" ||
      name === "liquid-orbit" ||
      name === "split-flap-board" ||
      name === "cosmic-phenomenon" ||
      name === "ferrofluid-sculpture" ||
      name === "holographic-terrain" ||
      name === "caustics-pool" ||
      name === "lenticular-card" ||
      name === "edge-blur-marquee-hero" ||
      name === "scatter-list" ||
      name === "liquid-ribbon" ||
      name === "magnetic-veil" ||
      name === "kinetic-deck" ||
      name === "fluid-ink" ||
      name === "citation-stack" ||
      name === "revision-lens" ||
      name === "entity-deck" ||
      name === "phantom-input" ||
      name === "token-gauge" ||
      name === "approval-gate" ||
      name === "section-rail" ||
      name === "orbital-horizon" ||
      name === "knitted-wool" ||
      name === "silk-ribbons" ||
      name === "drift-canvas" ||
      name === "liquid-glass-card" ||
      name === "kinetic-flip-text" ||
      name === "cycle-word-text" ||
      name === "prism-carousel" ||
      name === "particle-morph" ||
      name === "segmented-tabs" ||
      name === "rolling-counter" ||
      name === "hairline-accordion" ||
      name === "command-sheet" ||
      name === "specs-grid-card" ||
      name === "host-trust-card"
    ) {
      targetBaseWidth = 480;
      targetBaseHeight = 280;
      defaultInitialScale = 0.6;
    } else if (
      name === "shaped-image-card" ||
      name === "3d-depth-carousel" ||
      name === "hero-lotus-dome" ||
      name === "jali-splash-screen" ||
      name === "smooth-scroll-provider" ||
      name === "grain-dissolve" ||
      name === "dot-matrix-loader"
    ) {
      targetBaseWidth = 560;
      targetBaseHeight = 350;
      defaultInitialScale = 0.55;
    } else if (category === "Backgrounds & Shaders") {
      targetBaseWidth = 560;
      targetBaseHeight = 350;
      defaultInitialScale = 0.55;
    } else if (isLarge) {
      targetBaseWidth = 640;
      targetBaseHeight = 320;
      defaultInitialScale = 0.42;
    } else {
      targetBaseWidth = 320;
      targetBaseHeight = 160;
      defaultInitialScale = 1.0;
    }
  }

  // Initialize with sensible scale to avoid initial render flicker - ALL HOOKS UNCONDITIONAL
  const [scale, setScale] = React.useState<number>(defaultInitialScale);
  const [ready, setReady] = React.useState<boolean>(false);
  // Lazy-mount off-screen thumbnails so 130+ cards & 20+ WebGL contexts never mount at once ("Aw, Snap!" GPU OOM fix)
  const [inView, setInView] = React.useState<boolean>(() => !enabled);

  React.useEffect(() => {
    if (!enabled) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const isHeavy =
      HEAVY_WEBGL_SLUGS.has(name) ||
      category === "Backgrounds & Shaders" ||
      category === "Heroes";

    let cancelQueuedMount: (() => void) | null = null;
    let mounted = false;

    const mountIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || mounted) return;
        if (!isHeavy) {
          mounted = true;
          setInView(true);
          return;
        }
        if (!cancelQueuedMount) {
          cancelQueuedMount = enqueueThumbnailMount(() => {
            cancelQueuedMount = null;
            mounted = true;
            setInView(true);
          });
        }
      },
      { rootMargin: "180px 80px" }
    );

    const unmountIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || entry.isIntersecting) return;
        if (cancelQueuedMount) {
          cancelQueuedMount();
          cancelQueuedMount = null;
        }
        if (mounted) {
          mounted = false;
          setInView(false);
        }
      },
      { rootMargin: "650px 200px" }
    );

    mountIo.observe(el);
    unmountIo.observe(el);
    return () => {
      if (cancelQueuedMount) cancelQueuedMount();
      mountIo.disconnect();
      unmountIo.disconnect();
    };
  }, [enabled, name, category]);

  React.useEffect(() => {
    if (!enabled || category === "Cursors") return;

    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    const applyMeasurement = () => {
      const parentRect = el.parentElement?.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      // Prefer explicit container dimensions so sizerWidth/sizerHeight inside `el` cannot self-trigger ResizeObserver loops
      const availW =
        rect.width > 0
          ? rect.width
          : parentRect && parentRect.width > 0
          ? parentRect.width
          : targetBaseWidth;
      const availH =
        rect.height > 20
          ? rect.height
          : parentRect && parentRect.height > 20
          ? parentRect.height
          : targetBaseHeight;

      if (availW > 0 && availH > 0) {
        const sX = availW / targetBaseWidth;
        const sY = availH / targetBaseHeight;
        const computed = Math.max(Math.min(sX, sY, 1.0), 0.05);
        setScale((prev) => (Math.abs(prev - computed) > 0.005 ? computed : prev));
        setReady(true);
      }
    };

    const scheduleMeasure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyMeasurement);
    };

    applyMeasurement();
    const targetToObserve = el.parentElement || el;
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(targetToObserve);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [enabled, category, targetBaseWidth, targetBaseHeight]);

  // When disabled (e.g. in full playground mode) or for full-bleed interactive cursors,
  // return AFTER hooks have run so hook call order remains 100% constant across renders
  if (!enabled || category === "Cursors") {
    return (
      <div
        ref={containerRef}
        className={cn(
          "w-full h-full flex items-center justify-center relative overflow-hidden",
          !enabled && "min-h-[280px]",
          className
        )}
      >
        {inView ? children : null}
      </div>
    );
  }

  const sizerWidth = Math.max(1, Math.round(targetBaseWidth * scale));
  const sizerHeight = Math.max(1, Math.round(targetBaseHeight * scale));

  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full h-full min-h-0 flex items-center justify-center overflow-hidden relative select-none [contain:layout_style_paint]",
        className
      )}
    >
      <div
        style={{
          width: `${sizerWidth}px`,
          height: `${sizerHeight}px`,
          position: "relative",
          overflow: "hidden",
          flexShrink: 0,
        }}
        className="pointer-events-auto flex items-center justify-center max-w-full max-h-full"
      >
        {inView ? (
          <div
            style={{
              width: `${targetBaseWidth}px`,
              height: `${targetBaseHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              position: "absolute",
              top: 0,
              left: 0,
              opacity: 1,
            }}
            className="w-full h-full flex items-center justify-center"
          >
            {children}
          </div>
        ) : (
          <div className="w-full h-full rounded-md bg-[var(--surface-secondary)]/30" />
        )}
      </div>
    </div>
  );
}
