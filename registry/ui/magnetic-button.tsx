"use client";

import * as React from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type MagneticButtonVariant = "ink" | "stone" | "ghost" | "outline" | string;
export type MagneticButtonSize = "sm" | "default" | "lg";

export interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MagneticButtonVariant;
  size?: MagneticButtonSize;
  strength?: number;
  showSpotlight?: boolean;
  isLoading?: boolean;
}

const VARIANT_STYLES: Record<string, string> = {
  ink: "bg-zinc-950 text-zinc-50 border border-zinc-800 hover:bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-200 dark:hover:bg-white",
  stone:
    "bg-zinc-100 text-zinc-900 border border-zinc-200/80 hover:bg-zinc-200/70 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800",
  ghost:
    "bg-transparent text-zinc-900 border border-transparent hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-900",
  outline:
    "bg-transparent text-zinc-900 border border-zinc-300 hover:border-zinc-900 dark:text-zinc-100 dark:border-zinc-700 dark:hover:border-zinc-300",
};

const SIZE_STYLES: Record<MagneticButtonSize, string> = {
  sm: "h-9 px-4 text-xs gap-1.5",
  default: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-7 text-[15px] gap-2.5",
};

export const MagneticButton = React.forwardRef<HTMLButtonElement, MagneticButtonProps>(
  (
    {
      className,
      variant = "ink",
      size = "default",
      strength = 0.28,
      showSpotlight = true,
      isLoading = false,
      disabled,
      children = "Explore Work",
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref
  ) => {
    const innerRef = React.useRef<HTMLButtonElement>(null);
    const [offset, setOffset] = React.useState({ x: 0, y: 0 });
    const [hovered, setHovered] = React.useState(false);

    React.useImperativeHandle(ref, () => innerRef.current as HTMLButtonElement);

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      if (disabled || isLoading || !innerRef.current) return;
      const rect = innerRef.current.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const pull = Math.max(0, Math.min(0.8, strength));
      setOffset({ x: dx * pull, y: dy * pull });
      setHovered(true);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e);
      setOffset({ x: 0, y: 0 });
      setHovered(false);
    };

    const resolvedVariant = VARIANT_STYLES[variant] ?? VARIANT_STYLES.ink;

    return (
      <button
        ref={innerRef}
        type="button"
        disabled={disabled || isLoading}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
        }}
        className={cn(
          "group relative inline-flex items-center justify-center rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,border-color,color,opacity] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 select-none cursor-pointer",
          resolvedVariant,
          SIZE_STYLES[size] ?? SIZE_STYLES.default,
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin opacity-70" />
        ) : null}
        <span
          className="inline-flex items-center gap-1.5 transition-transform duration-200"
          style={{
            transform: hovered
              ? `translate3d(${(offset.x * 0.18).toFixed(2)}px, ${(offset.y * 0.18).toFixed(2)}px, 0)`
              : "translate3d(0,0,0)",
          }}
        >
          <span>{children}</span>
          {showSpotlight && !isLoading && (
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          )}
        </span>
      </button>
    );
  }
);

MagneticButton.displayName = "MagneticButton";

export default MagneticButton;
