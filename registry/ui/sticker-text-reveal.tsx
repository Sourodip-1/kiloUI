"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type StickerTextTheme = "dark" | "light";
export type StickerHighlightStyle = "pill" | "underline" | "marker";

export interface StickerBrand {
  id: string;
  label: string;
  logoUrl: string;
  accent: string;
  tilt: number;
  alt?: string;
}

export const DEFAULT_AI_STICKERS: StickerBrand[] = [
  {
    id: "chatgpt",
    label: "ChatGPT",
    logoUrl:
      "https://static.vecteezy.com/system/resources/previews/022/841/109/non_2x/chatgpt-logo-transparent-background-free-png.png",
    accent: "#10a37f",
    tilt: -8,
    alt: "ChatGPT logo sticker",
  },
  {
    id: "gemini",
    label: "Gemini",
    logoUrl:
      "https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/google-gemini-icon.png",
    accent: "#4f86f7",
    tilt: 6,
    alt: "Gemini logo sticker",
  },
  {
    id: "claude",
    label: "Claude",
    logoUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Claude_AI_symbol.svg/960px-Claude_AI_symbol.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
    accent: "#d97757",
    tilt: -6,
    alt: "Claude logo sticker",
  },
];

/**
 * Builds an 8-directional crisp white die-cut outline stroke around transparent
 * PNG silhouettes, plus soft elevation shadows underneath.
 */
function buildStickerFilter(strokeWidth: number): string {
  const s = Math.max(1, Math.round(strokeWidth));
  const d = Math.max(1, Math.round(s * 0.72));
  const outline = [
    `drop-shadow(${s}px 0 0 #ffffff)`,
    `drop-shadow(${-s}px 0 0 #ffffff)`,
    `drop-shadow(0 ${s}px 0 #ffffff)`,
    `drop-shadow(0 ${-s}px 0 #ffffff)`,
    `drop-shadow(${d}px ${d}px 0 #ffffff)`,
    `drop-shadow(${-d}px ${d}px 0 #ffffff)`,
    `drop-shadow(${d}px ${-d}px 0 #ffffff)`,
    `drop-shadow(${-d}px ${-d}px 0 #ffffff)`,
  ].join(" ");

  return `${outline} drop-shadow(0 6px 12px rgba(0, 0, 0, 0.28)) drop-shadow(0 14px 24px rgba(0, 0, 0, 0.22))`;
}

export interface StickerHighlightProps {
  brand: StickerBrand;
  theme?: StickerTextTheme;
  highlightStyle?: StickerHighlightStyle;
  stickerSize?: number;
  strokeWidth?: number;
  followPointer?: boolean;
  className?: string;
}

/**
 * Inline highlighted brand token that pops a die-cut vinyl sticker with a
 * white outline stroke above the word on hover, focus, or tap.
 */
export function StickerHighlight({
  brand,
  theme = "dark",
  highlightStyle = "pill",
  stickerSize = 72,
  strokeWidth = 4,
  followPointer = true,
  className,
}: StickerHighlightProps) {
  const [active, setActive] = React.useState(false);
  const prefersReduced = useReducedMotion();
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const rawX = useMotionValue(0);
  const rawTilt = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 360, damping: 26, mass: 0.6 });
  const springTilt = useSpring(rawTilt, {
    stiffness: 360,
    damping: 26,
    mass: 0.6,
  });

  const filterValue = React.useMemo(
    () => buildStickerFilter(strokeWidth),
    [strokeWidth],
  );

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!followPointer || prefersReduced || !triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const norm = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const clamped = Math.max(-1, Math.min(1, norm));
      rawX.set(clamped * 14);
      rawTilt.set(clamped * 7);
    },
    [followPointer, prefersReduced, rawX, rawTilt],
  );

  const resetPointer = React.useCallback(() => {
    rawX.set(0);
    rawTilt.set(0);
  }, [rawX, rawTilt]);

  const isDark = theme === "dark";

  const tokenStyle = React.useMemo<React.CSSProperties>(() => {
    if (highlightStyle === "pill") {
      return {
        backgroundColor: active
          ? `${brand.accent}${isDark ? "36" : "24"}`
          : `${brand.accent}${isDark ? "1f" : "14"}`,
        borderColor: active
          ? `${brand.accent}${isDark ? "88" : "77"}`
          : `${brand.accent}${isDark ? "44" : "38"}`,
        color: isDark ? "#f8fafc" : "#0f172a",
      };
    }
    if (highlightStyle === "marker") {
      return {
        backgroundImage: `linear-gradient(120deg, ${brand.accent}${
          active ? (isDark ? "44" : "36") : isDark ? "2a" : "22"
        } 0%, ${brand.accent}${
          active ? (isDark ? "28" : "20") : isDark ? "16" : "12"
        } 100%)`,
        color: isDark ? "#ffffff" : "#09090b",
      };
    }
    return {
      borderBottomColor: active
        ? brand.accent
        : `${brand.accent}${isDark ? "99" : "88"}`,
      color: isDark ? "#ffffff" : "#09090b",
    };
  }, [active, brand.accent, highlightStyle, isDark]);

  const tokenClasses = cn(
    "relative inline-flex items-center align-baseline font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer select-none",
    highlightStyle === "pill" &&
      "mx-0.5 rounded-lg border px-2 py-0.5 leading-[1.25]",
    highlightStyle === "marker" &&
      "mx-0.5 rounded-md px-1.5 py-0.5 leading-[1.25]",
    highlightStyle === "underline" &&
      "mx-0.5 border-b-2 pb-0.5 leading-[1.25]",
    isDark
      ? "focus-visible:ring-white/40 focus-visible:ring-offset-[#0a0a0c]"
      : "focus-visible:ring-neutral-900/30 focus-visible:ring-offset-white",
    className,
  );

  return (
    <span className="relative inline-block align-baseline">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={active}
        aria-label={`${brand.label} — hover or focus to reveal logo sticker`}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => {
          setActive(false);
          resetPointer();
        }}
        onPointerMove={handlePointerMove}
        onFocus={() => setActive(true)}
        onBlur={() => {
          setActive(false);
          resetPointer();
        }}
        onClick={() => setActive((prev) => !prev)}
        style={tokenStyle}
        className={tokenClasses}
      >
        <span>{brand.label}</span>
      </button>

      <AnimatePresence>
        {active && (
          <motion.span
            aria-hidden="true"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.45,
                    y: 12,
                    rotate: brand.tilt - 10,
                  }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    rotate: brand.tilt,
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.65,
                    y: 8,
                    rotate: brand.tilt + 6,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.15 }
                : {
                    type: "spring",
                    stiffness: 420,
                    damping: 24,
                    mass: 0.75,
                  }
            }
            style={{
              left: "50%",
              bottom: "calc(100% + 14px)",
              x: followPointer && !prefersReduced ? springX : 0,
              rotate: followPointer && !prefersReduced ? springTilt : undefined,
              translateX: "-50%",
              width: stickerSize,
              height: stickerSize,
            }}
            className="pointer-events-none absolute z-30 flex items-center justify-center"
          >
            <img
              src={brand.logoUrl}
              alt={brand.alt ?? `${brand.label} sticker`}
              draggable={false}
              style={{
                width: stickerSize,
                height: stickerSize,
                filter: filterValue,
              }}
              className="h-full w-full object-contain select-none"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export interface StickerTextRevealProps {
  theme?: StickerTextTheme;
  highlightStyle?: StickerHighlightStyle;
  stickerSize?: number;
  strokeWidth?: number;
  followPointer?: boolean;
  brands?: StickerBrand[];
  className?: string;
}

/**
 * Editorial text line with highlighted AI model names (ChatGPT, Gemini, Claude)
 * that pop floating die-cut vinyl logo stickers with a white border outline on hover.
 */
export function StickerTextReveal({
  theme = "dark",
  highlightStyle = "pill",
  stickerSize = 72,
  strokeWidth = 4,
  followPointer = true,
  brands = DEFAULT_AI_STICKERS,
  className,
}: StickerTextRevealProps) {
  const isDark = theme === "dark";

  React.useEffect(() => {
    brands.forEach((b) => {
      const img = new window.Image();
      img.src = b.logoUrl;
    });
  }, [brands]);

  const chatgpt = brands[0] ?? DEFAULT_AI_STICKERS[0];
  const gemini = brands[1] ?? DEFAULT_AI_STICKERS[1];
  const claude = brands[2] ?? DEFAULT_AI_STICKERS[2];

  return (
    <div
      className={cn(
        "relative flex min-h-[260px] w-full items-center justify-center overflow-visible rounded-2xl px-6 py-20 transition-colors duration-300",
        isDark
          ? "bg-[#0a0a0c] text-neutral-300"
          : "bg-[#faf9f6] text-neutral-700",
        className,
      )}
    >
      <p className="max-w-2xl text-center text-xl font-normal leading-[1.7] tracking-[-0.02em] sm:text-2xl md:text-[1.75rem]">
        <span>Switch effortlessly between </span>
        <StickerHighlight
          brand={chatgpt}
          theme={theme}
          highlightStyle={highlightStyle}
          stickerSize={stickerSize}
          strokeWidth={strokeWidth}
          followPointer={followPointer}
        />
        <span>, </span>
        <StickerHighlight
          brand={gemini}
          theme={theme}
          highlightStyle={highlightStyle}
          stickerSize={stickerSize}
          strokeWidth={strokeWidth}
          followPointer={followPointer}
        />
        <span>, and </span>
        <StickerHighlight
          brand={claude}
          theme={theme}
          highlightStyle={highlightStyle}
          stickerSize={stickerSize}
          strokeWidth={strokeWidth}
          followPointer={followPointer}
        />
        <span> in a single workspace.</span>
      </p>
    </div>
  );
}
