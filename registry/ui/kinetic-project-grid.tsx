"use client";

import * as React from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

export interface KineticProjectItem {
  id: string;
  title: string;
  tags: string[];
  mediaUrl: string;
  href: string;
}

export type KineticDistortionMode =
  | "convex"
  | "concave"
  | "ribbon"
  | "fisheye"
  | "trapezoid"
  | "parallax";

export interface KineticProjectGridProps {
  items?: KineticProjectItem[];
  maxSkew?: number;
  distortion?: KineticDistortionMode;
  scrambleOnView?: boolean;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

export const DEFAULT_KINETIC_PROJECTS: KineticProjectItem[] = [
  {
    id: "everswap",
    title: "Everswap",
    tags: ["CONCEPT", "WEB", "DESIGN", "DEVELOPMENT"],
    mediaUrl:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1200&q=85",
    href: "#everswap",
  },
  {
    id: "dream-machine",
    title: "Dream Machine",
    tags: ["CONCEPT", "3D ILLUSTRATION", "MOGRAPH"],
    mediaUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    href: "#dream-machine",
  },
  {
    id: "solstice-spatial",
    title: "Solstice Spatial",
    tags: ["DIRECTION", "WEBGL", "INTERACTIVE"],
    mediaUrl:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    href: "#solstice-spatial",
  },
  {
    id: "monolith-audio",
    title: "Monolith Audio",
    tags: ["BRAND", "3D", "SOUND DESIGN"],
    mediaUrl:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
    href: "#monolith-audio",
  },
  {
    id: "kinetix-studio",
    title: "Kinetix Studio",
    tags: ["MOTION", "IDENTITY", "EDITORIAL"],
    mediaUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    href: "#kinetix-studio",
  },
  {
    id: "atelier-horizon",
    title: "Atelier Horizon",
    tags: ["ARCHITECTURE", "WEB", "PHOTOGRAPHY"],
    mediaUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    href: "#atelier-horizon",
  },
  {
    id: "vesper-archive",
    title: "Vesper Archive",
    tags: ["CURATION", "TYPOGRAPHY", "SYSTEMS"],
    mediaUrl:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85",
    href: "#vesper-archive",
  },
  {
    id: "aether-acoustics",
    title: "Aether Acoustics",
    tags: ["INDUSTRIAL", "3D", "DEVELOPMENT"],
    mediaUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
    href: "#aether-acoustics",
  },
];

const GLYPHS = "/{_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function buildLensPath(
  normVel: number,
  mode: KineticDistortionMode,
  isLeft: boolean
): string {
  const absV = Math.min(1, Math.abs(normVel));
  const dir = normVel >= 0 ? 1 : -1;

  if (mode === "parallax") {
    return "M 0,0 L 1,0 L 1,1 L 0,1 Z";
  }

  if (mode === "convex") {
    const c = absV * 0.035;
    return [
      `M ${c.toFixed(4)},${c.toFixed(4)}`,
      `Q 0.5,${(-c * 0.9).toFixed(4)} ${(1 - c).toFixed(4)},${c.toFixed(4)}`,
      `Q ${(1 + c * 0.9).toFixed(4)},0.5 ${(1 - c).toFixed(4)},${(1 - c).toFixed(4)}`,
      `Q 0.5,${(1 + c * 0.9).toFixed(4)} ${c.toFixed(4)},${(1 - c).toFixed(4)}`,
      `Q ${(-c * 0.9).toFixed(4)},0.5 ${c.toFixed(4)},${c.toFixed(4)}`,
      "Z",
    ].join(" ");
  }

  if (mode === "concave") {
    const inY = absV * 0.085;
    const inX = absV * 0.055;
    return [
      "M 0,0",
      `Q 0.5,${inY.toFixed(4)} 1,0`,
      `Q ${(1 - inX).toFixed(4)},0.5 1,1`,
      `Q 0.5,${(1 - inY).toFixed(4)} 0,1`,
      `Q ${inX.toFixed(4)},0.5 0,0`,
      "Z",
    ].join(" ");
  }

  if (mode === "ribbon") {
    // S-wave vertical ripple opposite on left vs right column
    const amp = absV * 0.075 * dir * (isLeft ? 1 : -1);
    const pad = absV * 0.04;
    return [
      `M 0,${pad.toFixed(4)}`,
      `C 0.33,${(pad + amp).toFixed(4)} 0.66,${(pad - amp).toFixed(4)} 1,${pad.toFixed(4)}`,
      `L 1,${(1 - pad).toFixed(4)}`,
      `C 0.66,${(1 - pad - amp).toFixed(4)} 0.33,${(1 - pad + amp).toFixed(4)} 0,${(1 - pad).toFixed(4)}`,
      "Z",
    ].join(" ");
  }

  if (mode === "fisheye") {
    // Strong spherical dome bulge
    const c = absV * 0.085;
    return [
      `M ${c.toFixed(4)},${c.toFixed(4)}`,
      `Q 0.5,${(-c * 0.7).toFixed(4)} ${(1 - c).toFixed(4)},${c.toFixed(4)}`,
      `Q ${(1 + c * 0.7).toFixed(4)},0.5 ${(1 - c).toFixed(4)},${(1 - c).toFixed(4)}`,
      `Q 0.5,${(1 + c * 0.7).toFixed(4)} ${c.toFixed(4)},${(1 - c).toFixed(4)}`,
      `Q ${(-c * 0.7).toFixed(4)},0.5 ${c.toFixed(4)},${c.toFixed(4)}`,
      "Z",
    ].join(" ");
  }

  // trapezoid: perspective wedge taper top vs bottom based on scroll direction
  const topInset = dir > 0 ? absV * 0.075 : 0;
  const botInset = dir < 0 ? absV * 0.075 : 0;
  return [
    `M ${topInset.toFixed(4)},0`,
    `L ${(1 - topInset).toFixed(4)},0`,
    `L ${(1 - botInset).toFixed(4)},1`,
    `L ${botInset.toFixed(4)},1`,
    "Z",
  ].join(" ");
}

function ScrambleTags({
  text,
  triggerKey,
}: {
  text: string;
  triggerKey: number;
}) {
  const [display, setDisplay] = React.useState(text);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setDisplay(text);
  }, [text]);

  React.useEffect(() => {
    if (triggerKey === 0) return;
    const duration = 320;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const settled = Math.floor(progress * text.length);
      const next = text
        .split("")
        .map((ch, idx) => {
          if (ch === " " || ch === "•") return ch;
          if (idx < settled) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");
      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [triggerKey, text]);

  return (
    <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-neutral-600">
      {display}
    </p>
  );
}

function KineticProjectCard({
  item,
  index,
  smoothVelocity,
  maxSkew,
  distortion,
  rotateX,
  rotateY,
  translateY,
  cardScale,
  innerImageZoom,
  scrambleOnView,
}: {
  item: KineticProjectItem;
  index: number;
  smoothVelocity: ReturnType<typeof useSpring>;
  maxSkew: number;
  distortion: KineticDistortionMode;
  rotateX: ReturnType<typeof useTransform<number, number>>;
  rotateY: ReturnType<typeof useTransform<number, number>>;
  translateY: ReturnType<typeof useTransform<number, number>>;
  cardScale: ReturnType<typeof useTransform<number, number>>;
  innerImageZoom: ReturnType<typeof useTransform<number, number>>;
  scrambleOnView: boolean;
}) {
  const cardRef = React.useRef<HTMLAnchorElement>(null);
  const textRef = React.useRef<HTMLDivElement>(null);
  const pathRef = React.useRef<SVGPathElement>(null);
  const uid = React.useId().replace(/:/g, "");
  const clipId = `kpg-lens-${uid}-${index}`;

  const inView = useInView(cardRef, { once: true, amount: 0.15 });
  const textInView = useInView(textRef, { once: false, amount: 0.2 });
  const [scrambleTick, setScrambleTick] = React.useState(0);

  const isLeft = index % 2 === 0;
  const revealDelay = isLeft ? 0 : 0.08;

  useMotionValueEvent(smoothVelocity, "change", (v) => {
    if (!pathRef.current) return;
    const strength = Math.max(0.2, maxSkew / 4);
    const norm = Math.max(-1, Math.min(1, (v / 1100) * strength));
    pathRef.current.setAttribute("d", buildLensPath(norm, distortion, isLeft));
  });

  React.useEffect(() => {
    if (pathRef.current) {
      pathRef.current.setAttribute("d", buildLensPath(0, distortion, isLeft));
    }
  }, [distortion, isLeft]);

  React.useEffect(() => {
    if (scrambleOnView && textInView) {
      setScrambleTick((t) => t + 1);
    }
  }, [textInView, scrambleOnView]);

  const tagString = item.tags.map((t) => t.toUpperCase()).join(" • ");

  return (
    <motion.a
      ref={cardRef}
      href={item.href}
      onClick={(e) => {
        if (item.href.startsWith("#")) e.preventDefault();
      }}
      onMouseEnter={() => setScrambleTick((t) => t + 1)}
      initial={{ opacity: 0, y: 38 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 38 }}
      transition={{
        duration: 0.72,
        ease: [0.16, 1, 0.3, 1],
        delay: revealDelay,
      }}
      style={{
        rotateX,
        rotateY,
        y: translateY,
        scale: cardScale,
        transformPerspective: 1000,
      }}
      className="group block will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
    >
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path ref={pathRef} d={buildLensPath(0, distortion, isLeft)} />
          </clipPath>
        </defs>
      </svg>

      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{
          duration: 0.75,
          ease: [0.16, 1, 0.3, 1],
          delay: revealDelay,
        }}
        style={{ clipPath: `url(#${clipId})` }}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-neutral-200"
      >
        <motion.img
          src={item.mediaUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          style={{ scale: innerImageZoom }}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
      </motion.div>

      <div ref={textRef}>
        <ScrambleTags text={tagString} triggerKey={scrambleTick} />

        <div className="mt-1.5 overflow-hidden">
          <motion.h3
            initial={{ y: "100%", opacity: 0 }}
            animate={textInView ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-3xl font-medium tracking-tight text-neutral-900"
          >
            {item.title}
          </motion.h3>
        </div>
      </div>
    </motion.a>
  );
}

export function KineticProjectGrid({
  items = DEFAULT_KINETIC_PROJECTS,
  maxSkew = 4,
  distortion = "ribbon",
  scrambleOnView = true,
  scrollContainerRef,
  className,
}: KineticProjectGridProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_KINETIC_PROJECTS;

  const { scrollY } = useScroll({ container: scrollContainerRef });
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 32,
    stiffness: 260,
    mass: 0.55,
  });

  const lensRotateX = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "trapezoid"
      ? [maxSkew * 3.8, 0, -maxSkew * 3.8]
      : distortion === "parallax"
        ? [0, 0, 0]
        : distortion === "convex" || distortion === "fisheye"
          ? [maxSkew * 2.1, 0, -maxSkew * 2.1]
          : [-maxSkew * 2.1, 0, maxSkew * 2.1]
  );

  const leftRotateY = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "ribbon"
      ? [-maxSkew * 2.2, 0, maxSkew * 2.2]
      : [0, 0, 0]
  );
  const rightRotateY = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "ribbon"
      ? [maxSkew * 2.2, 0, -maxSkew * 2.2]
      : [0, 0, 0]
  );

  const leftY = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "parallax" ? [-26, 0, 26] : [0, 0, 0]
  );
  const rightY = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "parallax" ? [26, 0, -26] : [0, 0, 0]
  );

  const cardScale = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "fisheye"
      ? [1.1, 1, 1.1]
      : distortion === "convex"
        ? [1.07, 1, 1.07]
        : distortion === "concave"
          ? [0.93, 1, 0.93]
          : distortion === "parallax"
            ? [1.03, 1, 1.03]
            : [1, 1, 1]
  );

  const innerImageZoom = useTransform(
    smoothVelocity,
    [-1100, 0, 1100],
    distortion === "fisheye"
      ? [1.2, 1, 1.2]
      : distortion === "parallax"
        ? [1.06, 1, 1.06]
        : [1.12, 1, 1.12]
  );

  return (
    <section
      className={cn(
        "w-full bg-[#f0f2f7] px-6 py-12 sm:px-10 sm:py-16",
        className
      )}
      style={{ perspective: "1000px" }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
        {safeItems.map((item, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <KineticProjectCard
              key={item.id}
              item={item}
              index={idx}
              smoothVelocity={smoothVelocity}
              maxSkew={maxSkew}
              distortion={distortion}
              rotateX={lensRotateX}
              rotateY={isLeft ? leftRotateY : rightRotateY}
              translateY={isLeft ? leftY : rightY}
              cardScale={cardScale}
              innerImageZoom={innerImageZoom}
              scrambleOnView={scrambleOnView}
            />
          );
        })}
      </div>
    </section>
  );
}

export default KineticProjectGrid;
