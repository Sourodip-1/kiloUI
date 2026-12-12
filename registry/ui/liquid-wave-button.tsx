"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type LiquidWaveVariant = "obsidian" | "linen" | "sage" | "sand" | string;
export type LiquidWaveSize = "sm" | "default" | "lg";

export interface LiquidWaveButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LiquidWaveVariant;
  size?: LiquidWaveSize;
  waveSpeed?: number;
  showBubbles?: boolean;
  isLoading?: boolean;
}

const VARIANT_MAP: Record<
  string,
  {
    base: string;
    fill: string;
    hoverText: string;
  }
> = {
  obsidian: {
    base: "border-zinc-700 text-zinc-100 bg-transparent",
    fill: "bg-zinc-100",
    hoverText: "group-hover:text-zinc-950",
  },
  linen: {
    base: "border-stone-300 text-stone-900 bg-transparent dark:border-stone-700 dark:text-stone-100",
    fill: "bg-stone-900 dark:bg-stone-100",
    hoverText: "group-hover:text-stone-50 dark:group-hover:text-stone-950",
  },
  sage: {
    base: "border-emerald-900/40 text-emerald-950 bg-transparent dark:border-emerald-200/25 dark:text-emerald-100",
    fill: "bg-emerald-900 dark:bg-emerald-200",
    hoverText: "group-hover:text-emerald-50 dark:group-hover:text-emerald-950",
  },
  sand: {
    base: "border-amber-900/35 text-amber-950 bg-transparent dark:border-amber-200/25 dark:text-amber-100",
    fill: "bg-amber-900 dark:bg-amber-200",
    hoverText: "group-hover:text-amber-50 dark:group-hover:text-amber-950",
  },
};

const SIZE_MAP: Record<LiquidWaveSize, string> = {
  sm: "h-9 px-4 text-xs",
  default: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-[15px]",
};

export const LiquidWaveButton = React.forwardRef<HTMLButtonElement, LiquidWaveButtonProps>(
  (
    {
      className,
      variant = "obsidian",
      size = "default",
      waveSpeed = 1,
      showBubbles = false,
      isLoading = false,
      disabled,
      children = "Read Case Study",
      ...props
    },
    ref
  ) => {
    const theme = VARIANT_MAP[variant] ?? VARIANT_MAP.obsidian;
    const durationMs = Math.round(420 / Math.max(0.4, Math.min(2.5, waveSpeed)));

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || isLoading}
        className={cn(
          "group relative inline-flex items-center justify-center overflow-hidden rounded-full border font-medium tracking-[-0.01em] transition-transform duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 select-none cursor-pointer",
          theme.base,
          SIZE_MAP[size] ?? SIZE_MAP.default,
          className
        )}
        {...props}
      >
        {/* Smooth ink curtain rising from bottom */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 -bottom-[20%] h-[150%] rounded-t-[45%] translate-y-[85%] transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:rounded-t-none",
            theme.fill
          )}
          style={{ transitionDuration: `${durationMs}ms` }}
        />

        <span
          className={cn(
            "relative z-10 inline-flex items-center gap-2 transition-colors ease-out",
            theme.hoverText
          )}
          style={{ transitionDuration: `${Math.round(durationMs * 0.75)}ms` }}
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin opacity-70" /> : null}
          <span>{children}</span>
          {showBubbles && !isLoading && (
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60 transition-transform duration-300 group-hover:scale-125" />
          )}
        </span>
      </button>
    );
  }
);

LiquidWaveButton.displayName = "LiquidWaveButton";

export default LiquidWaveButton;
