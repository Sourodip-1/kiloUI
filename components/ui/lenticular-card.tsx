"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface LenticularSlide {
  src: string;
  alt: string;
  caption?: string;
}

export interface LenticularCardProps {
  /** Three frames revealed across the horizontal lenticular tilt angle. */
  slides?: [LenticularSlide, LenticularSlide, LenticularSlide];
  /** Visual surface preset. */
  variant?: "prism" | "mono" | "editorial";
  /** Rib spacing in pixels. */
  ribDensity?: number;
  /** Maximum 3D tilt angle in degrees. */
  tiltMax?: number;
  /** Specular glare intensity (0..1). */
  glare?: number;
  /** Gently auto-sweep when pointer is idle. */
  autoSweep?: boolean;
  className?: string;
}

const DEFAULT_SLIDES: [LenticularSlide, LenticularSlide, LenticularSlide] = [
  {
    src: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
    alt: "Brutalist concrete facade",
    caption: "Concrete / 01",
  },
  {
    src: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=80",
    alt: "Refracted glass light",
    caption: "Spectrum / 02",
  },
  {
    src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    alt: "Alpine ridge at dawn",
    caption: "Horizon / 03",
  },
];

export function LenticularCard({
  slides = DEFAULT_SLIDES,
  variant = "prism",
  ribDensity = 6,
  tiltMax = 14,
  glare = 0.55,
  autoSweep = true,
  className,
}: LenticularCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [angle, setAngle] = React.useState(0.5);
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0 });
  const hoveringRef = React.useRef(false);

  React.useEffect(() => {
    if (!autoSweep) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!hoveringRef.current) {
        const t = (now - start) / 1000;
        const v = 0.5 + 0.48 * Math.sin(t * 0.85);
        setAngle(v);
        setTilt({
          rx: Math.cos(t * 0.85) * 2.5,
          ry: (v - 0.5) * tiltMax * 0.55,
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSweep, tiltMax]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    hoveringRef.current = true;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setAngle(nx);
    setTilt({
      rx: (0.5 - ny) * tiltMax,
      ry: (nx - 0.5) * tiltMax,
    });
  };

  const handlePointerLeave = () => {
    hoveringRef.current = false;
    if (!autoSweep) {
      setAngle(0.5);
      setTilt({ rx: 0, ry: 0 });
    }
  };

  const weights = [
    Math.max(0, 1 - Math.abs(angle - 0.08) * 2.4),
    Math.max(0, 1 - Math.abs(angle - 0.5) * 2.4),
    Math.max(0, 1 - Math.abs(angle - 0.92) * 2.4),
  ];

  const activeIndex = angle < 0.33 ? 0 : angle < 0.66 ? 1 : 2;
  const activeSlide = slides[activeIndex];

  return (
    <div style={{ perspective: "1000px" }} className={cn("inline-block", className)}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: hoveringRef.current ? "transform 80ms ease-out" : "transform 450ms ease-out",
        }}
        className={cn(
          "relative w-[290px] sm:w-[320px] h-[390px] rounded-2xl border border-white/15 bg-zinc-950 overflow-hidden shadow-2xl select-none cursor-grab active:cursor-grabbing",
          variant === "mono" && "grayscale contrast-125"
        )}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.src + idx}
            style={{
              opacity: weights[idx],
              transform: `translateX(${(angle - 0.5) * (idx - 1) * -14}px) scale(${1.02 + weights[idx] * 0.02})`,
            }}
            className="absolute inset-0 will-change-[opacity,transform]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt={slide.alt}
              draggable={false}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />
          </div>
        ))}

        {/* Vertical lenticular micro-lens ribs */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-45"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, rgba(0,0,0,0.45) 1px, rgba(0,0,0,0.45) ${Math.max(3, ribDensity)}px)`,
          }}
        />

        {/* Specular glare band tracking tilt angle */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: glare,
            background: `linear-gradient(${105 + (angle - 0.5) * 35}deg, transparent ${Math.max(0, angle * 100 - 28)}%, rgba(255,255,255,0.22) ${angle * 100}%, transparent ${Math.min(100, angle * 100 + 28)}%)`,
          }}
        />

        {variant === "editorial" && activeSlide.caption && (
          <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/90">
              {activeSlide.caption}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default LenticularCard;
