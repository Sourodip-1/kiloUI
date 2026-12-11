"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ArcListPreset = "arc" | "editorial" | "minimal" | "tight" | "wide";
export type ArcListOrientation = "auto" | "vertical" | "horizontal";
export type ArcListImageSide = "left" | "right";
export type ArcListTransition = "blur" | "fade" | "slide" | "scale";

export interface ArcListItem {
  title: string;
  subtitle?: string;
  image: string;
  href?: string;
}

export interface ArcListProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Items displayed in the arc list and image preview */
  items?: ArcListItem[];
  /** Visual preset */
  preset?: ArcListPreset;
  /** Layout orientation */
  orientation?: ArcListOrientation;
  /** Which side the preview image sits on */
  imageSide?: ArcListImageSide;
  /** Image transition style */
  transition?: ArcListTransition;
  /** Inactive title text color */
  textColor?: string;
  /** Active title highlight color */
  activeColor?: string;
  /** Container background color */
  backgroundColor?: string;
  /** Curvature intensity of the arc (0 to 1) */
  curve?: number;
  /** Vertical/horizontal spacing between items in px */
  spacing?: number;
  /** Number of visible items on each side of the active item */
  visible?: number;
  /** Opacity falloff per step from center (0 to 1) */
  fade?: number;
  /** Scale reduction per step from center (0 to 0.4) */
  shrink?: number;
  /** Blur amount on inactive items in px */
  blur?: number;
  /** Base font size for item titles in px */
  fontSize?: number;
  /** Font weight for item titles */
  fontWeight?: number;
  /** Autoplay interval in seconds */
  interval?: number;
  /** Transition smoothing duration in seconds */
  smoothing?: number;
  /** Drag/wheel inertia factor (0 to 1) */
  inertia?: number;
  /** Preview image width in px */
  imageWidth?: number;
  /** Preview image aspect ratio (width / height) */
  imageAspect?: number;
  /** Preview image border radius in px */
  imageRadius?: number;
  /** Gap between image preview and arc list in px */
  gap?: number;
  /** Peak blur in px during blur image transition */
  imageBlur?: number;
  /** Show chevron indicator next to active item */
  showIndicator?: boolean;
  /** Show item subtitles below the active title */
  showSubtitles?: boolean;
  /** Automatically cycle through items */
  autoplay?: boolean;
  /** Pause autoplay when pointer hovers */
  pauseOnHover?: boolean;
  /** Loop infinitely around items */
  loop?: boolean;
  /** Allow mouse wheel to scrub through items */
  wheel?: boolean;
  /** Allow pointer drag to scrub through items */
  draggable?: boolean;
  /** Callback when active item changes */
  onActiveChange?: (index: number, item: ArcListItem) => void;
}

export const DEFAULT_ARC_LIST_ITEMS: ArcListItem[] = [
  {
    title: "Courtyard",
    subtitle: "Elena Vance",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Monolith",
    subtitle: "Marcus Thorne",
    image:
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Ribbons",
    subtitle: "Kenji Ara",
    image:
      "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Whitewash",
    subtitle: "Clara Lindqvist",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Twist",
    subtitle: "Soren Kael",
    image:
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Atrium",
    subtitle: "Nadia Solis",
    image:
      "https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?w=900&auto=format&fit=crop&q=80",
  },
  {
    title: "Solstice",
    subtitle: "Henrik Mikkelsen",
    image:
      "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=900&auto=format&fit=crop&q=80",
  },
];

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function ArcList({
  items = DEFAULT_ARC_LIST_ITEMS,
  preset = "arc",
  orientation = "auto",
  imageSide = "left",
  transition = "blur",
  textColor = "#737373",
  activeColor = "#B19EEF",
  backgroundColor = "#0A0A0A",
  curve = 0.5,
  spacing = 76,
  visible = 3,
  fade = 0.35,
  shrink = 0.1,
  blur = 0,
  fontSize = 30,
  fontWeight = 600,
  interval = 3.5,
  smoothing = 0.45,
  inertia = 0.6,
  imageWidth = 340,
  imageAspect = 0.78,
  imageRadius = 14,
  gap = 64,
  imageBlur = 18,
  showIndicator = true,
  showSubtitles = true,
  autoplay = true,
  pauseOnHover = true,
  loop = true,
  wheel = true,
  draggable = true,
  onActiveChange,
  className,
  style,
  ...props
}: ArcListProps) {
  const activeItems = items.length > 0 ? items : DEFAULT_ARC_LIST_ITEMS;
  const count = activeItems.length;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(920);
  const [isHovered, setIsHovered] = React.useState(false);

  // Continuous virtual index (can be fractional during drag/scroll, snaps to integer)
  const targetPosRef = React.useRef<number>(2);
  const currentPosRef = React.useRef<number>(2);
  const velocityRef = React.useRef<number>(0);
  const [renderPos, setRenderPos] = React.useState<number>(2);

  const dragRef = React.useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastY: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const lastReportedIdxRef = React.useRef<number>(2);
  const activeIndex = loop
    ? wrapIndex(Math.round(renderPos), count)
    : clamp(Math.round(renderPos), 0, count - 1);

  // Notify on active index change
  React.useEffect(() => {
    if (lastReportedIdxRef.current !== activeIndex) {
      lastReportedIdxRef.current = activeIndex;
      onActiveChange?.(activeIndex, activeItems[activeIndex]);
    }
  }, [activeIndex, activeItems, onActiveChange]);

  // Measure container width for responsive auto-orientation & image scaling
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isHorizontal =
    orientation === "horizontal" ||
    (orientation === "auto" && containerWidth < 560);

  // Smooth spring/exponential animation loop
  React.useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!dragRef.current.active) {
        if (Math.abs(velocityRef.current) > 0.01) {
          targetPosRef.current += velocityRef.current * dt;
          const damping = Math.pow(0.04 + (1 - clamp(inertia, 0, 0.98)) * 0.5, dt * 3);
          velocityRef.current *= damping;

          if (!loop) {
            targetPosRef.current = clamp(targetPosRef.current, 0, count - 1);
          }
          if (Math.abs(velocityRef.current) <= 0.05) {
            velocityRef.current = 0;
            targetPosRef.current = loop
              ? Math.round(targetPosRef.current)
              : clamp(Math.round(targetPosRef.current), 0, count - 1);
          }
        }

        const smoothTime = Math.max(0.08, smoothing);
        const factor = 1 - Math.exp((-4.2 / smoothTime) * dt);
        const diff = targetPosRef.current - currentPosRef.current;

        if (Math.abs(diff) > 0.0005) {
          currentPosRef.current += diff * factor;
          setRenderPos(currentPosRef.current);
        } else if (currentPosRef.current !== targetPosRef.current) {
          currentPosRef.current = targetPosRef.current;
          setRenderPos(currentPosRef.current);
        }
      } else {
        setRenderPos(currentPosRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [smoothing, inertia, loop, count]);

  // Autoplay timer
  React.useEffect(() => {
    if (!autoplay || (pauseOnHover && isHovered)) return;
    const ms = Math.max(800, interval * 1000);
    const id = window.setInterval(() => {
      if (dragRef.current.active) return;
      if (loop) {
        targetPosRef.current = Math.round(targetPosRef.current) + 1;
      } else {
        const cur = Math.round(targetPosRef.current);
        targetPosRef.current = cur >= count - 1 ? 0 : cur + 1;
      }
    }, ms);
    return () => window.clearInterval(id);
  }, [autoplay, pauseOnHover, isHovered, interval, loop, count]);

  const stepTo = React.useCallback(
    (delta: number) => {
      const next = Math.round(targetPosRef.current) + delta;
      targetPosRef.current = loop ? next : clamp(next, 0, count - 1);
      velocityRef.current = 0;
    },
    [loop, count]
  );

  // Native non-passive wheel listener on the whole ArcList container
  const wheelAccumRef = React.useRef(0);
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || !wheel) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const raw = isHorizontal && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wheelAccumRef.current += raw;
      if (Math.abs(wheelAccumRef.current) >= 42) {
        const steps = Math.sign(wheelAccumRef.current);
        wheelAccumRef.current = 0;
        stepTo(steps);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [wheel, isHorizontal, stepTo]);

  // Pointer drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
      moved: false,
    };
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !draggable) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - dragRef.current.lastTime) / 1000);
    const deltaPx = isHorizontal
      ? e.clientX - dragRef.current.lastX
      : e.clientY - dragRef.current.lastY;

    const totalMove = Math.hypot(
      e.clientX - dragRef.current.startX,
      e.clientY - dragRef.current.startY
    );
    if (totalMove > 5) {
      dragRef.current.moved = true;
    }

    const stepDelta = -deltaPx / Math.max(36, spacing);
    currentPosRef.current += stepDelta;
    if (!loop) {
      currentPosRef.current = clamp(currentPosRef.current, -0.35, count - 0.65);
    }
    targetPosRef.current = currentPosRef.current;

    const instantVel = stepDelta / dt;
    velocityRef.current = velocityRef.current * 0.5 + instantVel * 0.5;

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.lastTime = now;
  };

  const endDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (performance.now() - dragRef.current.lastTime > 90) {
      velocityRef.current = 0;
    }
    if (Math.abs(velocityRef.current) < 0.25) {
      velocityRef.current = 0;
      targetPosRef.current = loop
        ? Math.round(currentPosRef.current)
        : clamp(Math.round(currentPosRef.current), 0, count - 1);
    }
  };

  // Compute responsive image dimensions
  const effectiveImageWidth = isHorizontal
    ? Math.min(imageWidth, Math.max(180, containerWidth - 48))
    : Math.min(imageWidth, Math.max(180, Math.round(containerWidth * 0.42)));
  const effectiveImageHeight = Math.round(
    effectiveImageWidth / Math.max(0.4, imageAspect)
  );

  // Build visible slot offsets [-visible .. +visible]
  const slots = React.useMemo(() => {
    const arr: number[] = [];
    for (let i = -visible; i <= visible; i++) {
      arr.push(i);
    }
    return arr;
  }, [visible]);

  const baseFloat = renderPos;
  const centerFloor = Math.round(baseFloat);

  // Preset curve multiplier
  const curveFactor =
    preset === "minimal" ? 0 : preset === "tight" ? curve * 0.65 : preset === "wide" ? curve * 1.35 : curve;

  const listNode = (
    <div
      className={cn(
        "relative flex-1 flex items-center select-none",
        isHorizontal ? "justify-center w-full h-24" : "justify-start min-h-[340px]",
        draggable && "cursor-grab active:cursor-grabbing"
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      tabIndex={0}
      role="listbox"
      aria-label="Arc List"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          stepTo(1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          stepTo(-1);
        }
      }}
    >
      <div
        className={cn(
          "relative",
          isHorizontal ? "w-full h-full" : "w-full h-[360px]"
        )}
      >
        {slots.map((slotOffset) => {
          const virtualIdx = centerFloor + slotOffset;
          if (!loop && (virtualIdx < 0 || virtualIdx >= count)) {
            return null;
          }
          const itemIdx = wrapIndex(virtualIdx, count);
          const item = activeItems[itemIdx];
          const d = virtualIdx - baseFloat; // signed distance from center
          const absD = Math.abs(d);

          if (absD > visible + 0.65) return null;

          // Arc geometry
          const arcRadius = 280;
          const xOffset = isHorizontal
            ? d * spacing * 1.6
            : Math.sin(absD * 0.48) * arcRadius * curveFactor * 0.42;
          const yOffset = isHorizontal
            ? Math.sin(absD * 0.48) * 32 * curveFactor
            : d * spacing;
          const rotateDeg = isHorizontal
            ? d * 6 * curveFactor
            : d * -9.5 * curveFactor;

          const itemScale = Math.max(0.45, 1 - absD * shrink);
          const itemOpacity = clamp(1 - absD * fade, 0.06, 1);
          const itemBlur = absD > 0.25 ? absD * blur : 0;

          // Smooth active highlight sweep (1 when d=0, 0 when |d|>=0.65)
          const activeMix = clamp(1 - absD / 0.65, 0, 1);

          return (
            <button
              key={`slot-${virtualIdx}`}
              type="button"
              role="option"
              aria-selected={absD < 0.35}
              onClick={() => {
                if (dragRef.current.moved) return;
                targetPosRef.current = virtualIdx;
                velocityRef.current = 0;
              }}
              className="absolute left-0 top-1/2 text-left focus:outline-none cursor-pointer group"
              style={{
                transform: isHorizontal
                  ? `translate3d(calc(50% + ${xOffset.toFixed(1)}px), calc(-50% + ${yOffset.toFixed(1)}px), 0) translateX(-50%) rotate(${rotateDeg.toFixed(2)}deg) scale(${itemScale.toFixed(3)})`
                  : `translate3d(${xOffset.toFixed(1)}px, calc(-50% + ${yOffset.toFixed(1)}px), 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${itemScale.toFixed(3)})`,
                transformOrigin: isHorizontal ? "center center" : "left center",
                opacity: itemOpacity,
                filter: itemBlur > 0.05 ? `blur(${itemBlur.toFixed(1)}px)` : undefined,
                zIndex: Math.round(20 - absD * 3),
                willChange: "transform, opacity",
              }}
            >
              <div className="flex items-center gap-2.5">
                {showIndicator && (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 transition-opacity duration-200"
                    style={{
                      opacity: activeMix,
                      color: textColor,
                      transform: `translateX(${((1 - activeMix) * -6).toFixed(1)}px)`,
                    }}
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                )}

                <div className="flex flex-col">
                  <span
                    className="relative inline-block whitespace-nowrap tracking-tight leading-none"
                    style={{
                      fontSize: `${fontSize}px`,
                      fontWeight,
                      color: textColor,
                    }}
                  >
                    {item.title}
                    {activeMix > 0.01 && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 whitespace-nowrap pointer-events-none"
                        style={{
                          color: activeColor,
                          clipPath: `inset(0 ${((1 - activeMix) * 100).toFixed(1)}% 0 0)`,
                        }}
                      >
                        {item.title}
                      </span>
                    )}
                  </span>

                  {showSubtitles && item.subtitle && (
                    <span
                      className="text-xs font-normal tracking-normal mt-1 whitespace-nowrap transition-opacity duration-200"
                      style={{
                        color: textColor,
                        opacity: activeMix,
                      }}
                    >
                      {item.subtitle}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const previewNode = (
    <div
      className="relative shrink-0 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/10 bg-black/40"
      style={{
        width: `${effectiveImageWidth}px`,
        height: `${effectiveImageHeight}px`,
        borderRadius: `${imageRadius}px`,
      }}
    >
      {activeItems.map((item, idx) => {
        const isCurrent = idx === activeIndex;
        const blurPx = !isCurrent && transition === "blur" ? imageBlur : 0;
        const transformVal =
          transition === "slide"
            ? isCurrent
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, 14px, 0)"
            : transition === "scale"
            ? isCurrent
              ? "scale(1)"
              : "scale(1.06)"
            : "scale(1)";

        return (
          <img
            key={`${item.title}-${idx}`}
            src={item.image}
            alt={item.title}
            draggable={false}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
            style={{
              opacity: isCurrent ? 1 : 0,
              filter: blurPx > 0 ? `blur(${blurPx}px)` : "blur(0px)",
              transform: transformVal,
              transition: `opacity ${Math.max(0.18, smoothing)}s cubic-bezier(0.16, 1, 0.3, 1), filter ${Math.max(0.22, smoothing)}s cubic-bezier(0.16, 1, 0.3, 1), transform ${Math.max(0.22, smoothing)}s cubic-bezier(0.16, 1, 0.3, 1)`,
            }}
          />
        );
      })}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-lenis-prevent-wheel={wheel ? "" : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative w-full overflow-hidden px-6 py-8 sm:px-12 sm:py-10 flex items-center justify-center",
        isHorizontal ? "flex-col" : "flex-row",
        className
      )}
      style={{
        backgroundColor,
        gap: `${isHorizontal ? Math.min(gap, 32) : gap}px`,
        ...style,
      }}
      {...props}
    >
      {imageSide === "left" || isHorizontal ? (
        <>
          {previewNode}
          {listNode}
        </>
      ) : (
        <>
          {listNode}
          {previewNode}
        </>
      )}
    </div>
  );
}

export default ArcList;
