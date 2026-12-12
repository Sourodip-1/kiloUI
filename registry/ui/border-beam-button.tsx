"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type BorderBeamVariant = "graphite" | "alabaster" | "hairline" | "slate" | string;
export type BorderBeamSize = "sm" | "default" | "lg";

export interface BorderBeamButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BorderBeamVariant;
  size?: BorderBeamSize;
  beamDuration?: number;
  beamSize?: number;
  hoverSpeedup?: boolean;
  isLoading?: boolean;
}

const VARIANT_MAP: Record<
  string,
  { bg: string; text: string; border: string; trace: string }
> = {
  graphite: {
    bg: "bg-zinc-950 hover:bg-zinc-900",
    text: "text-zinc-100",
    border: "border-zinc-800",
    trace: "rgba(244, 244, 245, 0.55)",
  },
  alabaster: {
    bg: "bg-white hover:bg-zinc-50",
    text: "text-zinc-950",
    border: "border-zinc-200",
    trace: "rgba(24, 24, 27, 0.45)",
  },
  hairline: {
    bg: "bg-transparent hover:bg-zinc-950/[0.03] dark:hover:bg-white/[0.04]",
    text: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-zinc-800",
    trace: "rgba(161, 161, 170, 0.7)",
  },
  slate: {
    bg: "bg-zinc-900 hover:bg-zinc-800/90",
    text: "text-zinc-200",
    border: "border-zinc-700/80",
    trace: "rgba(212, 212, 216, 0.55)",
  },
};

const SIZE_MAP: Record<BorderBeamSize, string> = {
  sm: "h-9 px-4 text-xs",
  default: "h-10 px-5 text-[13px]",
  lg: "h-12 px-7 text-sm",
};

export const BorderBeamButton = React.forwardRef<HTMLButtonElement, BorderBeamButtonProps>(
  (
    {
      className,
      variant = "graphite",
      size = "default",
      beamDuration = 5,
      beamSize = 24,
      hoverSpeedup = true,
      isLoading = false,
      disabled,
      children = "View Index",
      ...props
    },
    ref
  ) => {
    const [hovered, setHovered] = React.useState(false);
    const theme = VARIANT_MAP[variant] ?? VARIANT_MAP.graphite;
    const duration = hoverSpeedup && hovered ? Math.max(1.5, beamDuration * 0.55) : beamDuration;

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || isLoading}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "relative inline-flex items-center justify-center overflow-hidden rounded-lg border font-medium tracking-[-0.01em] transition-all duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 select-none cursor-pointer",
          theme.bg,
          theme.text,
          theme.border,
          SIZE_MAP[size] ?? SIZE_MAP.default,
          className
        )}
        {...props}
      >
        <style>{`
          @keyframes kht-trace {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>

        {/* Whisper-thin hairline perimeter trace */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] p-px"
          style={{
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        >
          <span
            className="absolute inset-[-120%]"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, transparent ${360 - Math.min(80, Math.max(16, beamSize * 1.4))}deg, ${theme.trace} 360deg)`,
              animation: `kht-trace ${duration}s linear infinite`,
              opacity: hovered ? 0.95 : 0.45,
              transition: "opacity 250ms ease",
            }}
          />
        </span>

        <span className="relative z-10 inline-flex items-center gap-2">
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin opacity-70" /> : null}
          <span>{children}</span>
        </span>
      </button>
    );
  }
);

BorderBeamButton.displayName = "BorderBeamButton";

export default BorderBeamButton;
