"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CircularGalleryProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** Array of image URLs to display in the circular gallery */
  images?: string[];
  /** Radius of the circle as a percentage of viewport/container (10-50) */
  radiusPercent?: number;
  /** Width of each gallery item in pixels */
  itemWidth?: number;
  /** Height of each gallery item in pixels */
  itemHeight?: number;
  /** Scale factor for items (0.5-1.5) */
  itemScale?: number;
  /** Border radius for items in pixels */
  borderRadius?: number;
  /** Enable drag rotation of the gallery */
  enableDrag?: boolean;
  /** Throw resistance for inertia (0-1, lower = more momentum) */
  throwResistance?: number;
  /** Duration for initial animation in seconds */
  animationDuration?: number;
  /** Show item numbers on cards */
  showNumbers?: boolean;
  /** Auto-spin speed in degrees per second (0 = disabled) */
  autoSpin?: number;
  /** Open a centered lightbox with blurred backdrop when an item is clicked */
  enableLightbox?: boolean;
  /** Additional CSS classes for the wrapper container */
  className?: string;
  /** Additional CSS classes for each gallery item */
  itemClassName?: string;
  /** Callback function when an item is clicked */
  onItemClick?: (index: number, image: string) => void;
}

export const DEFAULT_CIRCULAR_GALLERY_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=700&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?w=700&auto=format&fit=crop&q=80",
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

let supportsDisplayTransitionCache: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (supportsDisplayTransitionCache !== undefined) {
    return supportsDisplayTransitionCache;
  }
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransitionCache = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

const LIGHTBOX_STYLES = `
.kilo-cg-lightbox {
  margin: auto;
  padding: 0;
  border: none;
  background: transparent;
  overflow: visible;
  max-width: min(90vw, 860px);
  max-height: 85vh;
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: 0.36s;
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  transition-behavior: allow-discrete;
}
.kilo-cg-lightbox:modal {
  overscroll-behavior: contain;
}
.kilo-cg-lightbox::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background-color: rgba(0, 0, 0, 0);
  backdrop-filter: blur(0px);
  -webkit-backdrop-filter: blur(0px);
  transition-property: background-color, backdrop-filter, -webkit-backdrop-filter, display, overlay;
  transition-duration: 0.36s;
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  transition-behavior: allow-discrete;
}
.kilo-cg-lightbox[open]:where(:not([data-closing])) {
  opacity: 1;
}
.kilo-cg-lightbox[open]:where(:not([data-closing]))::backdrop {
  background-color: rgba(6, 7, 10, 0.65);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}
@starting-style {
  .kilo-cg-lightbox[open]:where(:not([data-closing])) {
    opacity: 0;
  }
  .kilo-cg-lightbox[open]:where(:not([data-closing]))::backdrop {
    background-color: rgba(0, 0, 0, 0);
    backdrop-filter: blur(0px);
    -webkit-backdrop-filter: blur(0px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .kilo-cg-lightbox {
    transform: scale(0.72);
  }
  .kilo-cg-lightbox[open]:where(:not([data-closing])) {
    transform: scale(1);
  }
  @starting-style {
    .kilo-cg-lightbox[open]:where(:not([data-closing])) {
      transform: scale(0.72);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .kilo-cg-lightbox,
  .kilo-cg-lightbox::backdrop {
    transition-duration: 0.12s;
  }
}
`;

export function CircularGallery({
  images = [],
  radiusPercent = 38,
  itemWidth = 280,
  itemHeight = 400,
  itemScale = 0.85,
  borderRadius = 8,
  enableDrag = true,
  throwResistance = 0.35,
  animationDuration = 0.9,
  showNumbers = true,
  autoSpin = 0,
  enableLightbox = true,
  className = "",
  itemClassName = "",
  onItemClick,
  style,
  ...props
}: CircularGalleryProps) {
  const activeImages =
    images.length > 0 ? images : DEFAULT_CIRCULAR_GALLERY_IMAGES;
  const count = activeImages.length;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<{
    index: number;
    src: string;
  } | null>(null);
  const hasPointerCaptureRef = React.useRef<boolean>(false);

  // Physics & animation refs (mutated in rAF for 60/120fps without React re-renders)
  const sizeRef = React.useRef<{ width: number; height: number }>({
    width: 800,
    height: 600,
  });
  const rotationRef = React.useRef<number>(0);
  const velocityRef = React.useRef<number>(0); // radians per second
  const isDraggingRef = React.useRef<boolean>(false);
  const lastPointerAngleRef = React.useRef<number>(0);
  const lastPointerTimeRef = React.useRef<number>(0);
  const dragDistanceRef = React.useRef<number>(0);
  const pointerStartPosRef = React.useRef<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const introStartRef = React.useRef<number | null>(null);
  const reducedMotionRef = React.useRef<boolean>(false);

  // Keep latest props accessible inside rAF without restarting the loop
  const propsRef = React.useRef({
    count,
    radiusPercent,
    itemScale,
    throwResistance,
    animationDuration,
    autoSpin,
  });

  React.useEffect(() => {
    propsRef.current = {
      count,
      radiusPercent,
      itemScale,
      throwResistance,
      animationDuration,
      autoSpin,
    };
  }, [count, radiusPercent, itemScale, throwResistance, animationDuration, autoSpin]);

  // Detect reduced motion preference
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Measure container size via ResizeObserver
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { width: rect.width, height: rect.height };
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Main animation & physics loop
  React.useEffect(() => {
    let rafId = 0;
    let prevTime = performance.now();
    if (introStartRef.current === null) {
      introStartRef.current = prevTime;
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const {
        count: itemCount,
        radiusPercent: rPct,
        itemScale: scaleTarget,
        throwResistance: resistance,
        animationDuration: animDur,
        autoSpin: spinDegPerSec,
      } = propsRef.current;

      // Intro progress (0 -> 1)
      let introProgress = 1;
      if (!reducedMotionRef.current && animDur > 0 && introStartRef.current !== null) {
        const elapsed = (now - introStartRef.current) / 1000;
        introProgress = clamp(elapsed / animDur, 0, 1);
      }
      const easedIntro = easeOutCubic(introProgress);

      // Update rotation when not dragging
      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.002) {
          rotationRef.current += velocityRef.current * dt;
          const clampedRes = clamp(resistance, 0, 1);
          const dampingPerFrame = 1 - clampedRes * 0.14;
          velocityRef.current *= Math.pow(dampingPerFrame, dt * 60);
        } else {
          velocityRef.current = 0;
        }

        if (spinDegPerSec !== 0) {
          rotationRef.current += ((spinDegPerSec * Math.PI) / 180) * dt;
        }
      }

      // Compute circle radius from container dimensions
      const minDim = Math.min(sizeRef.current.width, sizeRef.current.height);
      const clampedPct = clamp(rPct, 10, 50);
      const radius = minDim * (clampedPct / 100) * easedIntro;
      const clampedScale = clamp(scaleTarget, 0.5, 1.5);
      const currentScale = clampedScale * (0.45 + 0.55 * easedIntro);

      // Start angle so that for 8 items, item 004 sits at 12 o'clock (-PI/2)
      // and item 008 sits at 6 o'clock (+PI/2) on top in natural DOM order.
      const baseOffset = -Math.PI / 2 - (Math.floor((itemCount - 1) / 2) * (Math.PI * 2)) / Math.max(1, itemCount);

      for (let i = 0; i < itemCount; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const angle =
          baseOffset + (i / itemCount) * Math.PI * 2 + rotationRef.current;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${currentScale.toFixed(4)})`;
        card.style.opacity = easedIntro.toFixed(3);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getPointerAngle = (clientX: number, clientY: number): number => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableDrag) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    isDraggingRef.current = true;
    setIsDragging(true);
    velocityRef.current = 0;
    dragDistanceRef.current = 0;
    hasPointerCaptureRef.current = false;
    pointerStartPosRef.current = { x: e.clientX, y: e.clientY };
    lastPointerAngleRef.current = getPointerAngle(e.clientX, e.clientY);
    lastPointerTimeRef.current = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !enableDrag) return;

    const now = performance.now();
    const dt = Math.max(0.004, (now - lastPointerTimeRef.current) / 1000);
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    const delta = normalizeAngleDelta(currentAngle - lastPointerAngleRef.current);

    rotationRef.current += delta;

    const dx = e.clientX - pointerStartPosRef.current.x;
    const dy = e.clientY - pointerStartPosRef.current.y;
    dragDistanceRef.current = Math.max(
      dragDistanceRef.current,
      Math.hypot(dx, dy)
    );

    if (dragDistanceRef.current > 6 && !hasPointerCaptureRef.current) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
        hasPointerCaptureRef.current = true;
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    // Smooth angular velocity for natural throw inertia
    const instantVelocity = delta / dt;
    velocityRef.current = velocityRef.current * 0.45 + instantVelocity * 0.55;

    lastPointerAngleRef.current = currentAngle;
    lastPointerTimeRef.current = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    // Clear stale velocity if pointer paused before release
    if (performance.now() - lastPointerTimeRef.current > 80) {
      velocityRef.current = 0;
    }

    if (hasPointerCaptureRef.current) {
      hasPointerCaptureRef.current = false;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture was already released
      }
    }
  };

  const closeLightbox = React.useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      setSelectedItem(null);
      return;
    }

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 450)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
  }, []);

  // Open native modal dialog when an item is selected
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedItem) return;
    if (!dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.showModal();
    }
  }, [selectedItem]);

  // Intercept native cancel (Esc / closedby) to run top-layer exit animation & provide closedby fallback
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void closeLightbox();
    };

    dialog.addEventListener("cancel", handleCancel);

    // Light-dismiss fallback for browsers without <dialog closedby="any">
    let removeBackdropListeners: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void closeLightbox();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      removeBackdropListeners = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      removeBackdropListeners?.();
    };
  }, [closeLightbox]);

  const handleCardActivate = (index: number, src: string) => {
    onItemClick?.(index, src);
    if (enableLightbox) {
      setSelectedItem({ index, src });
    }
  };

  const isInteractive = Boolean(enableLightbox || onItemClick);

  return (
    <>
      {enableLightbox && (
        <style href="kilo-cg-lightbox" precedence="default">
          {LIGHTBOX_STYLES}
        </style>
      )}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          "relative w-full h-full min-h-[420px] overflow-hidden select-none touch-none",
          enableDrag ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "",
          className
        )}
        style={style}
        {...props}
      >
        {activeImages.map((src, index) => {
          const formattedNumber = String(index + 1).padStart(3, "0");

          return (
            <div
              key={`${src}-${index}`}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              role={isInteractive ? "button" : undefined}
              tabIndex={isInteractive ? 0 : undefined}
              aria-label={
                isInteractive ? `Gallery item ${formattedNumber}` : undefined
              }
              onClick={() => {
                if (dragDistanceRef.current > 6) return;
                handleCardActivate(index, src);
              }}
              onKeyDown={(e) => {
                if (isInteractive && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleCardActivate(index, src);
                }
              }}
              className={cn(
                "absolute left-1/2 top-1/2 overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.45)] ring-1 ring-white/10 will-change-transform",
                isInteractive &&
                  "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80",
                itemClassName
              )}
              style={{
                width: `${itemWidth}px`,
                height: `${itemHeight}px`,
                borderRadius: `${borderRadius}px`,
                transform: "translate3d(-50%, -50%, 0) scale(0.5)",
                opacity: 0,
              }}
            >
              <img
                src={src}
                alt={`Gallery item ${formattedNumber}`}
                draggable={false}
                loading="eager"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const el = e.currentTarget;
                  if (!el.dataset.fallbackApplied) {
                    el.dataset.fallbackApplied = "1";
                    el.src = "/images/sunflowers.jpg";
                  } else {
                    el.style.display = "none";
                  }
                }}
                className="h-full w-full object-cover pointer-events-none select-none"
              />
              {showNumbers && (
                <span className="pointer-events-none select-none absolute top-2.5 left-3 font-mono text-xs font-semibold tracking-wider text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                  {formattedNumber}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {enableLightbox && (
        <dialog
          ref={dialogRef}
          className="kilo-cg-lightbox"
          aria-label={
            selectedItem
              ? `Enlarged gallery item ${String(selectedItem.index + 1).padStart(3, "0")}`
              : "Enlarged gallery image"
          }
          onClose={() => {
            if (dialogRef.current) {
              dialogRef.current.returnValue = "";
            }
            setSelectedItem(null);
          }}
          {...({ closedby: "any" } as React.DialogHTMLAttributes<HTMLDialogElement>)}
        >
          {selectedItem && (
            <div
              className="relative overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.7)] ring-1 ring-white/15 bg-black/40"
              style={{ borderRadius: `${Math.max(borderRadius, 12)}px` }}
            >
              <img
                src={selectedItem.src}
                alt={`Gallery item ${String(selectedItem.index + 1).padStart(3, "0")}`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const el = e.currentTarget;
                  if (!el.dataset.fallbackApplied) {
                    el.dataset.fallbackApplied = "1";
                    el.src = "/images/sunflowers.jpg";
                  } else {
                    el.style.display = "none";
                  }
                }}
                className="block max-h-[82vh] max-w-[88vw] sm:max-w-[780px] w-auto h-auto object-contain select-none"
              />
              {showNumbers && (
                <span className="pointer-events-none select-none absolute top-3.5 left-4 font-mono text-xs font-semibold tracking-wider text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                  {String(selectedItem.index + 1).padStart(3, "0")}
                </span>
              )}
              <button
                type="button"
                onClick={() => void closeLightbox()}
                aria-label="Close image preview"
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white/90 ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}

export default CircularGallery;
