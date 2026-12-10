"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PrismPreset = "Prism" | "Gallery" | "Cinema" | "Editorial" | "Minimal";

export const PRISM_PRESETS: Record<
  PrismPreset,
  {
    backgroundColor: string;
    aspect: number;
    size: number;
    neighborScale: number;
    gap: number;
    radius: number;
    saturation: number;
    dim: number;
    sweep: number;
    sweepDuration: number;
    dispersion: number;
  }
> = {
  Prism: {
    backgroundColor: "#0A0A0A",
    aspect: 1.5,
    size: 0.62,
    neighborScale: 0.66,
    gap: 14,
    radius: 18,
    saturation: 0.0,
    dim: 0.2,
    sweep: 1.0,
    sweepDuration: 1.1,
    dispersion: 1.0,
  },
  Gallery: {
    backgroundColor: "#09090B",
    aspect: 1.35,
    size: 0.65,
    neighborScale: 0.72,
    gap: 18,
    radius: 14,
    saturation: 0.15,
    dim: 0.25,
    sweep: 0.85,
    sweepDuration: 1.25,
    dispersion: 0.85,
  },
  Cinema: {
    backgroundColor: "#050507",
    aspect: 1.78,
    size: 0.6,
    neighborScale: 0.58,
    gap: 16,
    radius: 16,
    saturation: 0.0,
    dim: 0.35,
    sweep: 1.15,
    sweepDuration: 1.3,
    dispersion: 1.2,
  },
  Editorial: {
    backgroundColor: "#0E0E10",
    aspect: 1.25,
    size: 0.64,
    neighborScale: 0.68,
    gap: 12,
    radius: 10,
    saturation: 0.25,
    dim: 0.18,
    sweep: 0.9,
    sweepDuration: 0.95,
    dispersion: 0.75,
  },
  Minimal: {
    backgroundColor: "#0A0A0A",
    aspect: 1.5,
    size: 0.58,
    neighborScale: 0.62,
    gap: 10,
    radius: 12,
    saturation: 0.0,
    dim: 0.3,
    sweep: 0.65,
    sweepDuration: 0.9,
    dispersion: 0.55,
  },
};

export interface PrismCarouselItem {
  id: string | number;
  title: string;
  subtitle?: string;
  imageUrl: string;
}

export const DEFAULT_PRISM_ITEMS: PrismCarouselItem[] = [
  {
    id: 1,
    title: "Atrium",
    subtitle: "Light through concrete",
    imageUrl:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    title: "Cantilever",
    subtitle: "Alpine brutalism",
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    title: "Threshold",
    subtitle: "Shadow and stone",
    imageUrl:
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    title: "Monolith",
    subtitle: "Concrete in rhythm",
    imageUrl:
      "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    title: "Vault",
    subtitle: "Curved geometry",
    imageUrl:
      "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    title: "Helix",
    subtitle: "Ascending form",
    imageUrl:
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 7,
    title: "Colonnade",
    subtitle: "Symmetry in dusk",
    imageUrl:
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=1000&auto=format&fit=crop&q=80",
  },
  {
    id: 8,
    title: "Pavilion",
    subtitle: "Glass and steel",
    imageUrl:
      "https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?w=1000&auto=format&fit=crop&q=80",
  },
];

export interface PrismCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: PrismCarouselItem[];
  preset?: PrismPreset;
  backgroundColor?: string;
  aspect?: number;
  size?: number;
  neighborScale?: number;
  gap?: number;
  radius?: number;
  saturation?: number;
  dim?: number;
  sweep?: number;
  sweepDuration?: number;
  dispersion?: number;
  interval?: number;
  autoplay?: boolean;
  loop?: boolean;
  captions?: boolean;
  controls?: boolean;
  draggable?: boolean;
  wheel?: boolean;
  pauseOnHover?: boolean;
  paused?: boolean;
  initialIndex?: number;
  onIndexChange?: (index: number, item: PrismCarouselItem) => void;
}

/**
 * PrismCarousel is a coverflow gallery that sweeps a chromatic dispersion beam
 * across each newly active image, revealing full color from monochrome.
 */
export function PrismCarousel({
  items = DEFAULT_PRISM_ITEMS,
  preset = "Prism",
  backgroundColor,
  aspect,
  size,
  neighborScale,
  gap,
  radius,
  saturation,
  dim,
  sweep,
  sweepDuration,
  dispersion,
  interval = 4.5,
  autoplay = true,
  loop = true,
  captions = true,
  controls = true,
  draggable = true,
  wheel = true,
  pauseOnHover = true,
  paused = false,
  initialIndex = 3,
  onIndexChange,
  className,
  style,
  ...props
}: PrismCarouselProps) {
  const cfg = PRISM_PRESETS[preset] ?? PRISM_PRESETS.Prism;
  const resolvedBg = backgroundColor ?? cfg.backgroundColor;
  const resolvedAspect = Math.max(0.6, Math.min(2.2, aspect ?? cfg.aspect));
  const resolvedSize = Math.max(0.3, Math.min(0.85, size ?? cfg.size));
  const resolvedNeighborScale = Math.max(0.35, Math.min(0.95, neighborScale ?? cfg.neighborScale));
  const resolvedGap = gap ?? cfg.gap;
  const resolvedRadius = Math.max(0, radius ?? cfg.radius);
  const resolvedSaturation = Math.max(0, Math.min(1, saturation ?? cfg.saturation));
  const resolvedDim = Math.max(0, Math.min(0.9, dim ?? cfg.dim));
  const resolvedSweep = Math.max(0, sweep ?? cfg.sweep);
  const resolvedSweepDur = Math.max(0.2, sweepDuration ?? cfg.sweepDuration);
  const resolvedDispersion = Math.max(0, dispersion ?? cfg.dispersion);

  const safeItems = items.length > 0 ? items : DEFAULT_PRISM_ITEMS;
  const count = safeItems.length;

  const [activeIndex, setActiveIndex] = React.useState(() =>
    Math.max(0, Math.min(count - 1, initialIndex))
  );
  const [isHovered, setIsHovered] = React.useState(false);
  const [stageDims, setStageDims] = React.useState({ width: 720, height: 420 });

  const containerRef = React.useRef<HTMLDivElement>(null);
  const revealLayerRef = React.useRef<HTMLImageElement>(null);
  const beamLayerRef = React.useRef<HTMLDivElement>(null);
  const prevOffsetsRef = React.useRef<Record<string | number, number>>({});
  const dragRef = React.useRef<{ active: boolean; startX: number; moved: boolean }>({
    active: false,
    startX: 0,
    moved: false,
  });
  const wheelLockRef = React.useRef<number>(0);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setStageDims((prev) =>
          Math.abs(prev.width - w) > 2 || Math.abs(prev.height - h) > 2
            ? { width: w, height: h }
            : prev
        );
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Animate chromatic prism sweep via direct DOM refs (zero React re-renders per frame)
  React.useEffect(() => {
    const applySweep = (p: number) => {
      if (revealLayerRef.current) {
        const rightInset = Math.max(0, (1 - p) * 100);
        revealLayerRef.current.style.clipPath = `inset(0 ${rightInset.toFixed(2)}% 0 0)`;
      }
      if (beamLayerRef.current) {
        const beamOp =
          resolvedSweep > 0.01 && p < 0.995
            ? Math.sin(p * Math.PI) * Math.min(1, resolvedSweep)
            : 0;
        beamLayerRef.current.style.left = `${(p * 100).toFixed(2)}%`;
        beamLayerRef.current.style.opacity = beamOp.toFixed(3);
      }
    };

    if (resolvedSweep <= 0.01) {
      applySweep(1);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const durMs = resolvedSweepDur * 1000;
    applySweep(0);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durMs);
      const eased = 1 - Math.pow(1 - t, 3);
      applySweep(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, resolvedSweep, resolvedSweepDur]);

  const goTo = React.useCallback(
    (nextIdx: number) => {
      setActiveIndex((prev) => {
        const resolved = loop
          ? ((nextIdx % count) + count) % count
          : Math.max(0, Math.min(count - 1, nextIdx));
        if (resolved !== prev) {
          onIndexChange?.(resolved, safeItems[resolved]);
        }
        return resolved;
      });
    },
    [count, loop, onIndexChange, safeItems]
  );

  const stepBy = React.useCallback(
    (delta: number) => {
      setActiveIndex((prev) => {
        const next = prev + delta;
        const resolved = loop
          ? ((next % count) + count) % count
          : Math.max(0, Math.min(count - 1, next));
        if (resolved !== prev) {
          onIndexChange?.(resolved, safeItems[resolved]);
        }
        return resolved;
      });
    },
    [count, loop, onIndexChange, safeItems]
  );

  const autoplayActive = autoplay && !paused && !(pauseOnHover && isHovered);

  React.useEffect(() => {
    if (!autoplayActive || count <= 1) return;
    const ms = Math.max(1000, interval * 1000);
    const id = window.setInterval(() => {
      stepBy(1);
    }, ms);
    return () => window.clearInterval(id);
  }, [autoplayActive, count, interval, stepBy]);

  const reservedFooter = (captions ? 54 : 0) + (controls ? 48 : 0) + 28;
  const availH = Math.max(120, stageDims.height - reservedFooter);
  const centerH = Math.min(availH * resolvedSize * 1.15, stageDims.width * 0.44);
  const centerW = centerH * resolvedAspect;
  const sideH = centerH * resolvedNeighborScale;
  const sideW = sideH * 0.82;

  const activeItem = safeItems[activeIndex] ?? safeItems[0];

  const getCardSize = (k: number) => {
    if (k === 0) return { w: centerW, h: centerH };
    const wFactor = Math.max(0.45, 1 - (k - 1) * 0.22);
    const hFactor = Math.max(0.76, 1 - (k - 1) * 0.08);
    return { w: sideW * wFactor, h: sideH * hFactor };
  };

  const getTranslateX = (offset: number) => {
    if (offset === 0) return 0;
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);
    let dist = getCardSize(0).w * 0.5 + resolvedGap + getCardSize(1).w * 0.5;
    for (let k = 2; k <= abs; k++) {
      dist += getCardSize(k - 1).w * 0.5 + resolvedGap + getCardSize(k).w * 0.5;
    }
    return sign * dist;
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        dragRef.current.active = false;
      }}
      onPointerDown={(e) => {
        if (!draggable || (e.target as HTMLElement).closest("button")) return;
        dragRef.current = { active: true, startX: e.clientX, moved: false };
      }}
      onPointerMove={(e) => {
        if (!draggable || !dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        if (Math.abs(dx) > 36) {
          dragRef.current.moved = true;
          dragRef.current.startX = e.clientX;
          stepBy(dx < 0 ? 1 : -1);
        }
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
      onWheel={(e) => {
        if (!wheel) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 12) return;
        const now = performance.now();
        if (now - wheelLockRef.current < 220) return;
        wheelLockRef.current = now;
        stepBy(delta > 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepBy(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepBy(1);
        }
      }}
      className={cn(
        "relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none rounded-2xl focus:outline-none",
        draggable ? "cursor-grab active:cursor-grabbing" : "",
        className
      )}
      style={{ backgroundColor: resolvedBg, ...style }}
      {...props}
    >
      {/* Coverflow Strip */}
      <div
        className="relative w-full flex items-center justify-center overflow-hidden"
        style={{
          height: `${Math.max(120, centerH + 16)}px`,
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      >
        {safeItems.map((item, idx) => {
          let offset = idx - activeIndex;
          if (loop && count > 2) {
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;
          }

          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = abs <= 3;

          const prevOff = prevOffsetsRef.current[item.id];
          const wrappedAround = prevOff !== undefined && Math.abs(offset - prevOff) > count / 2;
          prevOffsetsRef.current[item.id] = offset;

          const { w, h } = getCardSize(abs);
          const tx = getTranslateX(offset);
          const brightness = isCenter ? 1 : Math.max(0.2, 1 - abs * resolvedDim);

          return (
            <div
              key={item.id}
              onClick={() => {
                if (dragRef.current.moved) return;
                if (!isCenter) goTo(idx);
              }}
              style={{
                width: `${w.toFixed(1)}px`,
                height: `${h.toFixed(1)}px`,
                borderRadius: `${Math.round(resolvedRadius * (isCenter ? 1 : 0.78))}px`,
                zIndex: 30 - abs,
                opacity: isVisible ? 1 : 0,
                pointerEvents: isVisible ? "auto" : "none",
                transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                transition: wrappedAround
                  ? "none"
                  : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), width 480ms cubic-bezier(0.22, 1, 0.36, 1), height 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
                willChange: "transform",
              }}
              className="absolute overflow-hidden bg-neutral-900 shadow-2xl cursor-pointer border border-white/10"
            >
              {/* Monochrome / Desaturated Base Layer */}
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={(e) => {
                  const el = e.currentTarget;
                  if (!el.dataset.fallbackApplied) {
                    el.dataset.fallbackApplied = "1";
                    el.src = "/images/sunflowers.jpg";
                  } else {
                    el.style.display = "none";
                  }
                }}
                style={{
                  filter: `saturate(${resolvedSaturation}) brightness(${brightness.toFixed(2)})`,
                  transition: "filter 400ms ease",
                }}
                className="w-full h-full object-cover pointer-events-none select-none"
              />

              {/* Full-Color Reveal Layer (swept in on active card) */}
              {isCenter && (
                <img
                  ref={revealLayerRef}
                  src={item.imageUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (!el.dataset.fallbackApplied) {
                      el.dataset.fallbackApplied = "1";
                      el.src = "/images/sunflowers.jpg";
                    } else {
                      el.style.display = "none";
                    }
                  }}
                  style={{
                    clipPath: "inset(0 100% 0 0)",
                  }}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
              )}

              {/* Prismatic Rainbow Dispersion Beam */}
              {isCenter && (
                <div
                  ref={beamLayerRef}
                  aria-hidden="true"
                  style={{
                    left: "0%",
                    width: `${Math.max(24, Math.round(74 * resolvedDispersion))}px`,
                    opacity: 0,
                    transform: "translateX(-50%)",
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,0,128,0.45) 22%, rgba(255,204,0,0.48) 42%, rgba(0,255,170,0.48) 62%, rgba(56,189,248,0.5) 82%, rgba(255,255,255,0) 100%)",
                    mixBlendMode: "screen",
                    filter: "blur(6px)",
                  }}
                  className="absolute inset-y-0 pointer-events-none"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Captions */}
      {captions && activeItem && (
        <div className="mt-3 text-center px-4">
          <div className="text-sm font-semibold tracking-tight text-white">
            {activeItem.title}
          </div>
          {activeItem.subtitle && (
            <div className="text-xs text-white/50 mt-0.5">{activeItem.subtitle}</div>
          )}
        </div>
      )}

      {/* Navigation Counter Controls */}
      {controls && (
        <div className="mt-3 flex items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous image"
            className="h-7 w-7 rounded-full border border-white/10 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="font-mono text-[11px] text-white/50 tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next image"
            className="h-7 w-7 rounded-full border border-white/10 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
