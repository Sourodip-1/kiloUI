import * as React from "react";
import { cn } from "@/lib/utils";

export type WatermarkElement = "h1" | "h2" | "h3" | "p" | "span" | "div";
export type WatermarkSize = "sm" | "md" | "lg" | "xl" | "display";
export type WatermarkIntensity = "subtle" | "default" | "strong";
export type WatermarkFadeEdge = "none" | "right" | "left";

export interface WatermarkTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Semantic HTML element to render. */
  as?: WatermarkElement;
  /** Responsive corporate display scale preset. */
  size?: WatermarkSize;
  /** Vertical fade opacity intensity (adapts to light and dark themes). */
  intensity?: WatermarkIntensity;
  /** Optional horizontal edge mask fade. */
  fadeEdge?: WatermarkFadeEdge;
  /** Text or inline content to render in watermark style. */
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<WatermarkSize, string> = {
  sm: "text-2xl sm:text-3xl tracking-[-0.04em] leading-[0.95]",
  md: "text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl tracking-[-0.045em] leading-[0.92]",
  lg: "text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[4.25rem] tracking-[-0.055em] leading-[0.88]",
  xl: "text-5xl sm:text-6xl lg:text-[4.25rem] xl:text-7xl tracking-[-0.055em] leading-[0.86]",
  display: "text-4xl sm:text-5xl lg:text-[4.5rem] xl:text-[5.75rem] tracking-[-0.06em] leading-[0.86]",
};

const INTENSITY_CLASSES: Record<WatermarkIntensity, string> = {
  subtle:
    "from-[var(--text-primary)]/18 via-[var(--text-primary)]/7 to-[var(--text-primary)]/[0.01]",
  default:
    "from-[var(--text-primary)]/34 via-[var(--text-primary)]/14 to-[var(--text-primary)]/[0.02]",
  strong:
    "from-[var(--text-primary)]/90 via-[var(--text-primary)]/52 to-[var(--text-primary)]/12",
};

const FADE_MASK: Record<Exclude<WatermarkFadeEdge, "none">, React.CSSProperties> = {
  right: {
    WebkitMaskImage: "linear-gradient(to right, black 0%, black 78%, transparent 100%)",
    maskImage: "linear-gradient(to right, black 0%, black 78%, transparent 100%)",
  },
  left: {
    WebkitMaskImage: "linear-gradient(to left, black 0%, black 78%, transparent 100%)",
    maskImage: "linear-gradient(to left, black 0%, black 78%, transparent 100%)",
  },
};

export function WatermarkText({
  as: Component = "span",
  size = "lg",
  intensity = "default",
  fadeEdge = "none",
  className,
  style,
  children,
  ...props
}: WatermarkTextProps) {
  const maskStyle = fadeEdge === "none" ? undefined : FADE_MASK[fadeEdge];

  return (
    <Component
      className={cn(
        "inline-block font-sans font-black bg-gradient-to-b bg-clip-text text-transparent select-none whitespace-nowrap",
        SIZE_CLASSES[size],
        INTENSITY_CLASSES[intensity],
        className
      )}
      style={{ ...maskStyle, ...style }}
      {...props}
    >
      {children}
    </Component>
  );
}

export default WatermarkText;
