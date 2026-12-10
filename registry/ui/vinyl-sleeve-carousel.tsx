"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export type VinylPreset = "Sleeve" | "Crate" | "Turntable" | "Showcase" | "Minimal";

export const VINYL_PRESETS: Record<
  VinylPreset,
  {
    backgroundColor: string;
    accentColor: string;
    vinylColor: string;
    aspect: number;
    size: number;
    spread: number;
    stack: number;
    fan: number;
    turn: number;
    depth: number;
    visible: number;
    radius: number;
    dim: number;
    shadow: number;
    rpm: number;
  }
> = {
  Sleeve: {
    backgroundColor: "#0A0A0A",
    accentColor: "#B19EEF",
    vinylColor: "#131116",
    aspect: 1.0,
    size: 0.62,
    spread: 0.58,
    stack: 0.5,
    fan: 6.0,
    turn: 22,
    depth: 0.5,
    visible: 3,
    radius: 14,
    dim: 0.45,
    shadow: 0.6,
    rpm: 33,
  },
  Crate: {
    backgroundColor: "#0D0B0A",
    accentColor: "#F59E0B",
    vinylColor: "#141210",
    aspect: 1.0,
    size: 0.58,
    spread: 0.42,
    stack: 0.72,
    fan: 3.5,
    turn: 34,
    depth: 0.65,
    visible: 4,
    radius: 10,
    dim: 0.55,
    shadow: 0.75,
    rpm: 33,
  },
  Turntable: {
    backgroundColor: "#090B10",
    accentColor: "#38BDF8",
    vinylColor: "#101218",
    aspect: 1.0,
    size: 0.66,
    spread: 0.65,
    stack: 0.38,
    fan: 8.0,
    turn: 16,
    depth: 0.42,
    visible: 3,
    radius: 16,
    dim: 0.35,
    shadow: 0.55,
    rpm: 45,
  },
  Showcase: {
    backgroundColor: "#09090B",
    accentColor: "#F43F5E",
    vinylColor: "#18141A",
    aspect: 1.0,
    size: 0.64,
    spread: 0.72,
    stack: 0.3,
    fan: 10.0,
    turn: 26,
    depth: 0.6,
    visible: 3,
    radius: 18,
    dim: 0.4,
    shadow: 0.7,
    rpm: 33,
  },
  Minimal: {
    backgroundColor: "#0A0A0A",
    accentColor: "#E4E4E7",
    vinylColor: "#161618",
    aspect: 1.0,
    size: 0.6,
    spread: 0.52,
    stack: 0.55,
    fan: 0.0,
    turn: 12,
    depth: 0.35,
    visible: 2,
    radius: 12,
    dim: 0.5,
    shadow: 0.45,
    rpm: 33,
  },
};

export interface VinylAlbumItem {
  id: string | number;
  title: string;
  artist: string;
  coverUrl: string;
  accent?: string;
  gradient?: string;
}

export const DEFAULT_VINYL_ALBUMS: VinylAlbumItem[] = [
  {
    id: 1,
    title: "Scaled And Icy",
    artist: "twenty one pilots",
    coverUrl:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80",
    accent: "#EC4899",
    gradient: "linear-gradient(135deg, #f472b6 0%, #38bdf8 100%)",
  },
  {
    id: 2,
    title: "Plastic Beach",
    artist: "Gorillaz",
    coverUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
    accent: "#38BDF8",
    gradient: "linear-gradient(135deg, #0ea5e9 0%, #f97316 100%)",
  },
  {
    id: 3,
    title: "Currents",
    artist: "Tame Impala",
    coverUrl:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=80",
    accent: "#A855F7",
    gradient: "linear-gradient(135deg, #7e22ce 0%, #ec4899 100%)",
  },
  {
    id: 4,
    title: "Midnight Telemetry",
    artist: "Kilo Synth",
    coverUrl:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
    accent: "#22D3EE",
    gradient: "linear-gradient(135deg, #06b6d4 0%, #1e1b4b 100%)",
  },
  {
    id: 5,
    title: "Solaris Dusk",
    artist: "Aurora Drift",
    coverUrl:
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=900&q=80",
    accent: "#F59E0B",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #7c2d12 100%)",
  },
  {
    id: 6,
    title: "Orbital Echoes",
    artist: "Deep Horizon",
    coverUrl:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    accent: "#60A5FA",
    gradient: "linear-gradient(135deg, #2563eb 0%, #09090b 100%)",
  },
  {
    id: 7,
    title: "Marble & Reverie",
    artist: "Atrium Ensemble",
    coverUrl:
      "https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=900&q=80",
    accent: "#E879F9",
    gradient: "linear-gradient(135deg, #c084fc 0%, #312e81 100%)",
  },
  {
    id: 8,
    title: "Sakura Static",
    artist: "Yume Tape",
    coverUrl:
      "https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=900&q=80",
    accent: "#FB7185",
    gradient: "linear-gradient(135deg, #fb7185 0%, #881337 100%)",
  },
  {
    id: 9,
    title: "Monolith Concrete",
    artist: "Brutalist Club",
    coverUrl:
      "https://images.unsplash.com/photo-1545558014-8692077e9b5c?auto=format&fit=crop&w=900&q=80",
    accent: "#34D399",
    gradient: "linear-gradient(135deg, #10b981 0%, #064e3b 100%)",
  },
  {
    id: 10,
    title: "Nocturne Glass",
    artist: "Vespera",
    coverUrl:
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=900&q=80",
    accent: "#B19EEF",
    gradient: "linear-gradient(135deg, #8b5cf6 0%, #1e1b4b 100%)",
  },
  {
    id: 11,
    title: "Silvergrain 400",
    artist: "Analog Ghost",
    coverUrl:
      "https://images.unsplash.com/photo-1552168324-d612d77725e3?auto=format&fit=crop&w=900&q=80",
    accent: "#A1A1AA",
    gradient: "linear-gradient(135deg, #71717a 0%, #18181b 100%)",
  },
];

export interface VinylSleeveCarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Album items to display */
  items?: VinylAlbumItem[];
  /** Visual preset */
  preset?: VinylPreset;
  /** Stage background hex color (default: "#0A0A0A") */
  backgroundColor?: string;
  /** Primary accent hex color (default: "#B19EEF") */
  accentColor?: string;
  /** Vinyl record disc hex color (default: "#131116") */
  vinylColor?: string;
  /** Sleeve width-to-height aspect ratio (0.60 to 1.40, default: 1.00) */
  aspect?: number;
  /** Sleeve size relative to stage height (0.35 to 0.85, default: 0.62) */
  size?: number;
  /** Horizontal spread between stacked sleeves (0.15 to 1.00, default: 0.58) */
  spread?: number;
  /** Stack compression factor (0.00 to 1.00, default: 0.50) */
  stack?: number;
  /** Fan tilt angle per step in degrees (0 to 20, default: 6.0) */
  fan?: number;
  /** 3D Y-axis turn angle per step in degrees (0 to 60, default: 22) */
  turn?: number;
  /** Z-axis depth separation (0.00 to 1.00, default: 0.50) */
  depth?: number;
  /** Visible cards on each side of center (1 to 5, default: 3) */
  visible?: number;
  /** Sleeve corner radius in px (0 to 32, default: 14) */
  radius?: number;
  /** Dimming intensity on side sleeves (0.00 to 0.90, default: 0.45) */
  dim?: number;
  /** Drop shadow intensity (0.00 to 1.00, default: 0.60) */
  shadow?: number;
  /** Vinyl spin speed in RPM (10 to 78, default: 33) */
  rpm?: number;
  /** Autoplay slide interval in seconds (1.0 to 10.0, default: 4.0) */
  interval?: number;
  /** Tint controls using the active album's accent color (default: true) */
  albumAccent?: boolean;
  /** Show peeking spinning vinyl disc behind active sleeve (default: true) */
  vinyl?: boolean;
  /** Automatically advance albums (default: true) */
  autoplay?: boolean;
  /** Pause autoplay when pointer hovers stage (default: true) */
  pauseOnHover?: boolean;
  /** Wrap around infinitely at ends (default: true) */
  loop?: boolean;
  /** Allow horizontal pointer drag to switch albums (default: true) */
  draggable?: boolean;
  /** Allow mouse wheel scrolling to switch albums (default: true) */
  wheel?: boolean;
  /** Show active album title and artist caption (default: true) */
  captions?: boolean;
  /** Show playback and tick-bar navigation controls (default: true) */
  controls?: boolean;
  /** Pause vinyl rotation and autoplay (default: false) */
  paused?: boolean;
  /** Initial active index (default: 0) */
  initialIndex?: number;
  /** Controlled callback when active album changes */
  onIndexChange?: (index: number, item: VinylAlbumItem) => void;
}

/**
 * VinylSleeveCarousel renders a 3D fanned stack of album sleeves with a peeking
 * spinning vinyl record, album-reactive accent controls, and drag/wheel navigation.
 */
export function VinylSleeveCarousel({
  items = DEFAULT_VINYL_ALBUMS,
  preset = "Sleeve",
  backgroundColor,
  accentColor,
  vinylColor,
  aspect,
  size,
  spread,
  stack,
  fan,
  turn,
  depth,
  visible,
  radius,
  dim,
  shadow,
  rpm,
  interval = 4.0,
  albumAccent = true,
  vinyl = true,
  autoplay = true,
  pauseOnHover = true,
  loop = true,
  draggable = true,
  wheel = true,
  captions = true,
  controls = true,
  paused = false,
  initialIndex = 0,
  onIndexChange,
  className,
  style,
  ...props
}: VinylSleeveCarouselProps) {
  const presetCfg = VINYL_PRESETS[preset] ?? VINYL_PRESETS.Sleeve;
  const resolvedBg = backgroundColor ?? presetCfg.backgroundColor;
  const resolvedAccent = accentColor ?? presetCfg.accentColor;
  const resolvedVinyl = vinylColor ?? presetCfg.vinylColor;
  const resolvedAspect = Math.max(0.6, Math.min(1.4, aspect ?? presetCfg.aspect));
  const resolvedSize = Math.max(0.35, Math.min(0.85, size ?? presetCfg.size));
  const resolvedSpread = Math.max(0.15, Math.min(1.0, spread ?? presetCfg.spread));
  const resolvedStack = Math.max(0.0, Math.min(1.0, stack ?? presetCfg.stack));
  const resolvedFan = fan ?? presetCfg.fan;
  const resolvedTurn = turn ?? presetCfg.turn;
  const resolvedDepth = Math.max(0, Math.min(1, depth ?? presetCfg.depth));
  const resolvedVisible = Math.max(1, Math.min(5, Math.round(visible ?? presetCfg.visible)));
  const resolvedRadius = Math.max(0, radius ?? presetCfg.radius);
  const resolvedDim = Math.max(0, Math.min(0.95, dim ?? presetCfg.dim));
  const resolvedShadow = Math.max(0, Math.min(1, shadow ?? presetCfg.shadow));
  const resolvedRpm = Math.max(5, rpm ?? presetCfg.rpm);

  const safeItems = items.length > 0 ? items : DEFAULT_VINYL_ALBUMS;
  const count = safeItems.length;

  const [activeIndex, setActiveIndex] = React.useState(() =>
    Math.max(0, Math.min(count - 1, initialIndex))
  );
  const [localPaused, setLocalPaused] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [stageDims, setStageDims] = React.useState({ width: 640, height: 380 });

  const containerRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{ active: boolean; startX: number; moved: boolean }>({
    active: false,
    startX: 0,
    moved: false,
  });
  const wheelLockRef = React.useRef<number>(0);

  React.useEffect(() => {
    setActiveIndex((prev) => Math.max(0, Math.min(count - 1, prev)));
  }, [count]);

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

  const goTo = React.useCallback(
    (nextIdx: number) => {
      setActiveIndex((prev) => {
        let resolved = nextIdx;
        if (loop) {
          resolved = ((nextIdx % count) + count) % count;
        } else {
          resolved = Math.max(0, Math.min(count - 1, nextIdx));
        }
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

  const effectivePaused = paused || localPaused;
  const autoplayActive = autoplay && !effectivePaused && !(pauseOnHover && isHovered);

  React.useEffect(() => {
    if (!autoplayActive || count <= 1) return;
    const ms = Math.max(800, interval * 1000);
    const id = window.setInterval(() => {
      stepBy(1);
    }, ms);
    return () => window.clearInterval(id);
  }, [autoplayActive, count, interval, stepBy]);

  const activeItem = safeItems[activeIndex] ?? safeItems[0];
  const activeAccent =
    albumAccent && activeItem?.accent ? activeItem.accent : resolvedAccent;

  // Compute responsive sleeve geometry leaving room for captions & controls
  const reservedFooter = (captions ? 54 : 0) + (controls ? 48 : 0) + 24;
  const availH = Math.max(120, stageDims.height - reservedFooter);
  const sleeveH = Math.min(availH * resolvedSize * 1.18, stageDims.width * 0.44);
  const sleeveW = sleeveH * resolvedAspect;
  const spinDurationSec = 60 / resolvedRpm;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = { active: true, startX: e.clientX, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || !dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 36) {
      dragRef.current.moved = true;
      dragRef.current.startX = e.clientX;
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!wheel) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 220) return;
    wheelLockRef.current = now;
    stepBy(delta > 0 ? 1 : -1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === " ") {
      e.preventDefault();
      setLocalPaused((p) => !p);
    }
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
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none rounded-2xl focus:outline-none",
        draggable ? "cursor-grab active:cursor-grabbing" : "",
        className
      )}
      style={{ backgroundColor: resolvedBg, ...style }}
      {...props}
    >
      <style>{`
        @keyframes kilo-vinyl-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* 3D Fanned Vinyl Sleeve Stage */}
      <div
        className="relative flex items-center justify-center w-full"
        style={{
          height: `${Math.max(120, sleeveH + 28)}px`,
          perspective: "1200px",
          transformStyle: "preserve-3d",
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
          const isVisible = abs <= resolvedVisible;
          const sign = Math.sign(offset);

          const stepSpacing = sleeveW * (0.28 + resolvedSpread * 0.56);
          const compress = 1 - resolvedStack * 0.42;
          const tx = isCenter
            ? 0
            : sign * (stepSpacing + (abs - 1) * stepSpacing * compress);
          const ty = isCenter ? 0 : abs * 4 + abs * abs * 1.5;
          const tz = isCenter ? 0 : -abs * resolvedDepth * 130;
          const rz = isCenter ? 0 : sign * abs * resolvedFan;
          const ry = isCenter ? 0 : -sign * Math.min(60, resolvedTurn * Math.min(abs, 1.3));
          const cardScale = isCenter
            ? 1
            : Math.max(0.56, 1 - abs * (0.09 + resolvedStack * 0.05));
          const brightness = isCenter
            ? 1
            : Math.max(0.18, 1 - Math.min(1, abs / Math.max(1, resolvedVisible)) * resolvedDim * 1.25);

          const zIndex = 50 - Math.round(abs * 10);
          const discSize = Math.min(sleeveW, sleeveH) * 0.94;

          return (
            <div
              key={item.id}
              onClick={() => {
                if (dragRef.current.moved) return;
                if (!isCenter) {
                  goTo(idx);
                } else {
                  setLocalPaused((p) => !p);
                }
              }}
              style={{
                width: `${sleeveW}px`,
                height: `${sleeveH}px`,
                zIndex,
                opacity: isVisible ? 1 : 0,
                pointerEvents: isVisible ? "auto" : "none",
                transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${cardScale.toFixed(3)})`,
                transition:
                  "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease, filter 400ms ease",
                transformStyle: "preserve-3d",
              }}
              className="absolute cursor-pointer"
            >
              {/* Peeking Spinning Vinyl Disc (active sleeve only) */}
              {vinyl && (
                <div
                  aria-hidden="true"
                  style={{
                    width: `${discSize}px`,
                    height: `${discSize}px`,
                    top: `${(sleeveH - discSize) * 0.5}px`,
                    right: 0,
                    transform: isCenter
                      ? `translateX(${Math.round(discSize * 0.44)}px) scale(1)`
                      : "translateX(0px) scale(0.88)",
                    opacity: isCenter ? 1 : 0,
                    transition:
                      "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease",
                    zIndex: -1,
                    background: `radial-gradient(circle, ${resolvedVinyl} 0%, ${resolvedVinyl} 66%, rgba(255,255,255,0.08) 67%, ${resolvedVinyl} 69%, ${resolvedVinyl} 100%)`,
                    boxShadow: `0 ${Math.round(14 * resolvedShadow)}px ${Math.round(32 * resolvedShadow)}px rgba(0,0,0,${0.65 * resolvedShadow})`,
                  }}
                  className="absolute rounded-full pointer-events-none flex items-center justify-center overflow-hidden"
                >
                  <div
                    style={{
                      animation: `kilo-vinyl-spin ${spinDurationSec.toFixed(2)}s linear infinite`,
                      animationPlayState: isCenter && !effectivePaused ? "running" : "paused",
                      background: `repeating-radial-gradient(circle at center, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 2px, transparent 5px)`,
                    }}
                    className="relative w-full h-full rounded-full flex items-center justify-center"
                  >
                    {/* Specular groove highlight */}
                    <div
                      className="absolute inset-0 rounded-full opacity-25 pointer-events-none"
                      style={{
                        background:
                          "conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.55) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.35) 210deg, transparent 245deg)",
                      }}
                    />
                    {/* Center Vinyl Label */}
                    <div
                      className="relative rounded-full overflow-hidden border border-white/15 shadow-inner flex items-center justify-center"
                      style={{
                        width: `${Math.round(discSize * 0.34)}px`,
                        height: `${Math.round(discSize * 0.34)}px`,
                        background: item.gradient || activeAccent,
                      }}
                    >
                      <img
                        src={item.coverUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute w-2.5 h-2.5 rounded-full bg-[#0A0A0A] border border-white/25" />
                    </div>
                  </div>
                </div>
              )}

              {/* Album Sleeve Card */}
              <div
                style={{
                  borderRadius: `${resolvedRadius}px`,
                  background: item.gradient || "#18181b",
                  filter: `brightness(${brightness.toFixed(3)})`,
                  boxShadow: `0 ${Math.round(22 * resolvedShadow)}px ${Math.round(44 * resolvedShadow)}px rgba(0,0,0,${(0.75 * resolvedShadow).toFixed(2)}), 0 0 0 1px rgba(255,255,255,0.08)`,
                }}
                className="relative w-full h-full overflow-hidden"
              >
                <img
                  src={item.coverUrl}
                  alt={`${item.title} by ${item.artist}`}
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
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
                {/* Subtle sleeve spine / edge sheen */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-black/25 via-transparent to-white/10"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Album Caption */}
      {captions && activeItem && (
        <div className="mt-3 text-center px-4">
          <div className="text-sm font-semibold tracking-tight text-white truncate max-w-xs mx-auto">
            {activeItem.title}
          </div>
          <div className="text-xs text-white/50 truncate max-w-xs mx-auto mt-0.5">
            {activeItem.artist}
          </div>
        </div>
      )}

      {/* Playback & Tick-Indicator Controls */}
      {controls && (
        <div className="mt-3.5 flex items-center justify-center gap-3 px-4">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous album"
            className="p-1.5 text-white/45 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1.5">
            {safeItems.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              if (isCurrent) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLocalPaused((p) => !p)}
                    aria-label={effectivePaused ? "Play vinyl" : "Pause vinyl"}
                    style={{
                      backgroundColor: `${activeAccent}28`,
                      borderColor: `${activeAccent}88`,
                      color: activeAccent,
                    }}
                    className="h-7 w-7 mx-1 rounded-full border flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    {effectivePaused ? (
                      <Play className="h-3 w-3 fill-current translate-x-[0.5px]" />
                    ) : (
                      <Pause className="h-3 w-3 fill-current" />
                    )}
                  </button>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Select ${item.title}`}
                  className="h-3 w-[2px] rounded-full bg-white/20 hover:bg-white/55 transition-colors cursor-pointer"
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next album"
            className="p-1.5 text-white/45 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
