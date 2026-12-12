"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DiagonalBandItem {
  src: string;
  alt: string;
}

export interface DiagonalBandMarqueeProps {
  topItems?: DiagonalBandItem[];
  bottomItems?: DiagonalBandItem[];
  /** Gap between photo tiles in px */
  gap?: number;
  /** Dark diagonal band gap between top and bottom tracks in px */
  band?: number;
  /** Skew/lean angle of individual tiles in degrees */
  lean?: number;
  /** Diagonal rotation angle of the split seam in degrees */
  angle?: number;
  /** Subtle pointer parallax drift in px */
  drift?: number;
  /** Base marquee scroll speed multiplier */
  speed?: number;
  /** Enable scroll-triggered opposite directional acceleration */
  scrollDirectional?: boolean;
  /** Height of the marquee stage */
  height?: number | string;
  className?: string;
}

export const DEFAULT_TOP_BAND_ITEMS: DiagonalBandItem[] = [
  {
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=85",
    alt: "Editorial portrait against deep blue sky",
  },
  {
    src: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=640&q=85",
    alt: "Motion blur light study in warm tones",
  },
  {
    src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=640&q=85",
    alt: "Minimal studio portrait on cyan backdrop",
  },
  {
    src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=85",
    alt: "Warm emerald portrait study",
  },
  {
    src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=640&q=85",
    alt: "High-contrast fashion silhouette",
  },
  {
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=640&q=85",
    alt: "Studio portrait with warm rim light",
  },
];

export const DEFAULT_BOTTOM_BAND_ITEMS: DiagonalBandItem[] = [
  {
    src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=640&q=85",
    alt: "Architectural light through frosted glass",
  },
  {
    src: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=640&q=85",
    alt: "Soft pastel motion portrait",
  },
  {
    src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=640&q=85",
    alt: "Clean white studio close-up",
  },
  {
    src: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=640&q=85",
    alt: "Warm amber silhouette study",
  },
  {
    src: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=85",
    alt: "Monochrome editorial portrait",
  },
  {
    src: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=640&q=85",
    alt: "Soft sunlit editorial frame",
  },
];

export function DiagonalBandMarquee({
  topItems = DEFAULT_TOP_BAND_ITEMS,
  bottomItems = DEFAULT_BOTTOM_BAND_ITEMS,
  gap = 0,
  band = 14,
  lean = 8,
  angle = 9,
  drift = 24,
  speed = 0.7,
  scrollDirectional = true,
  height = 460,
  className,
}: DiagonalBandMarqueeProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const topTrackRef = React.useRef<HTMLDivElement>(null);
  const bottomTrackRef = React.useRef<HTMLDivElement>(null);
  const pointerRef = React.useRef({ tx: 0, ty: 0, x: 0, y: 0, hovered: false });
  const scrollStateRef = React.useRef({
    dir: 1,
    boost: 0,
    lastY: typeof window !== "undefined" ? window.scrollY : 0,
  });

  const resolvedHeight = typeof height === "number" ? `${height}px` : height;
  const safeTop = topItems.length > 0 ? topItems : DEFAULT_TOP_BAND_ITEMS;
  const safeBottom = bottomItems.length > 0 ? bottomItems : DEFAULT_BOTTOM_BAND_ITEMS;

  // Listen to page scroll & wheel to drive opposite directional momentum
  React.useEffect(() => {
    if (!scrollDirectional) return;
    scrollStateRef.current.lastY = window.scrollY;

    const applyDelta = (delta: number) => {
      if (Math.abs(delta) < 0.5) return;
      scrollStateRef.current.dir = delta > 0 ? 1 : -1;
      scrollStateRef.current.boost = Math.min(
        480,
        scrollStateRef.current.boost + Math.min(140, Math.abs(delta) * 2.2)
      );
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - scrollStateRef.current.lastY;
      scrollStateRef.current.lastY = y;
      applyDelta(dy);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        applyDelta(e.deltaY * 0.45);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, [scrollDirectional]);

  // Continuous 60fps dual-track opposite marquee + scroll-directional reversal
  React.useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let topPos = 0;
    let bottomPos = 0;

    const wrap = (val: number, period: number) =>
      ((val % period) + period) % period;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;

      const st = scrollStateRef.current;
      st.boost *= Math.exp(-dt * 4.5);

      const basePxPerSec = 52 * Math.max(0.05, speed) * (p.hovered ? 0.5 : 1);
      const step = (basePxPerSec + st.boost) * st.dir * dt;

      // Top moves left when scrolling down (+dir), right when scrolling up (-dir)
      // Bottom moves in the exact opposite direction
      topPos += step;
      bottomPos -= step;

      if (topTrackRef.current) {
        const halfW = topTrackRef.current.scrollWidth / 2;
        if (halfW > 0) {
          const x = -wrap(topPos, halfW);
          topTrackRef.current.style.transform = `translate3d(${(x + p.x * drift).toFixed(2)}px, ${(p.y * drift * 0.35).toFixed(2)}px, 0)`;
        }
      }

      if (bottomTrackRef.current) {
        const halfW = bottomTrackRef.current.scrollWidth / 2;
        if (halfW > 0) {
          const x = -wrap(bottomPos, halfW);
          bottomTrackRef.current.style.transform = `translate3d(${(x - p.x * drift).toFixed(2)}px, ${(-p.y * drift * 0.35).toFixed(2)}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speed, drift]);

  const renderTrack = (
    items: DiagonalBandItem[],
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    const repeated = [...items, ...items, ...items, ...items];
    return (
      <div
        ref={ref}
        className="flex h-full items-stretch will-change-transform"
        style={{ gap: `${gap}px` }}
      >
        {repeated.map((item, idx) => (
          <div
            key={`${item.src}-${idx}`}
            className="group relative h-full aspect-[4/3] shrink-0 overflow-hidden bg-zinc-900"
            style={{
              transform: `skewX(${-lean}deg)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt}
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.22] select-none"
              style={{
                transform: `skewX(${lean}deg) scale(1.16)`,
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        pointerRef.current.ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        pointerRef.current.hovered = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
        pointerRef.current.hovered = false;
      }}
      className={cn(
        "relative w-full overflow-hidden bg-[#09090b] select-none",
        className
      )}
      style={{ height: resolvedHeight }}
    >
      {/* Rotated dual-band container with compact tile height */}
      <div
        className="absolute inset-x-[-28%] top-1/2 -translate-y-1/2 flex flex-col justify-center"
        style={{
          transform: `rotate(${angle}deg)`,
          gap: `${band}px`,
        }}
      >
        <div className="h-[148px] sm:h-[168px] w-full overflow-hidden">
          {renderTrack(safeTop, topTrackRef)}
        </div>
        <div className="h-[148px] sm:h-[168px] w-full overflow-hidden">
          {renderTrack(safeBottom, bottomTrackRef)}
        </div>
      </div>
    </div>
  );
}

export default DiagonalBandMarquee;
