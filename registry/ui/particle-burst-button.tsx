"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ParticleBurstVariant = "solid" | "subtle" | "outline" | "ivory" | string;
export type ParticleBurstSize = "sm" | "default" | "lg";

export interface ParticleBurstButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ParticleBurstVariant;
  size?: ParticleBurstSize;
  particleCount?: number;
  enableAmbient?: boolean;
  isLoading?: boolean;
}

const VARIANT_MAP: Record<string, string> = {
  solid:
    "bg-zinc-950 text-zinc-50 border border-zinc-800 hover:bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-200 dark:hover:bg-white",
  subtle:
    "bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800",
  outline:
    "bg-transparent text-zinc-900 border border-zinc-300 hover:border-zinc-900 dark:text-zinc-100 dark:border-zinc-700 dark:hover:border-zinc-300",
  ivory:
    "bg-[#F4F3EE] text-[#181816] border border-[#E2E0D8] hover:bg-[#EAE8DF]",
};

const SIZE_MAP: Record<ParticleBurstSize, string> = {
  sm: "h-9 px-4 text-xs",
  default: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-[15px]",
};

export const ParticleBurstButton = React.forwardRef<HTMLButtonElement, ParticleBurstButtonProps>(
  (
    {
      className,
      variant = "solid",
      size = "default",
      particleCount = 8,
      enableAmbient = false,
      isLoading = false,
      disabled,
      children = "Save Draft",
      onClick,
      ...props
    },
    ref
  ) => {
    const [confirmed, setConfirmed] = React.useState(false);
    const [burstKey, setBurstKey] = React.useState(0);
    const timerRef = React.useRef<number | null>(null);

    React.useEffect(() => {
      return () => {
        if (timerRef.current) window.clearTimeout(timerRef.current);
      };
    }, []);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (disabled || isLoading) return;
      setBurstKey((k) => k + 1);
      setConfirmed(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setConfirmed(false), 1100);
    };

    const dotCount = Math.max(4, Math.min(12, Math.round(particleCount / 3) || 8));
    const dots = Array.from({ length: dotCount }, (_, i) => (i / dotCount) * Math.PI * 2);

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || isLoading}
        onClick={handleClick}
        className={cn(
          "relative inline-flex items-center justify-center rounded-lg font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 select-none cursor-pointer",
          VARIANT_MAP[variant] ?? VARIANT_MAP.solid,
          SIZE_MAP[size] ?? SIZE_MAP.default,
          className
        )}
        {...props}
      >
        <style>{`
          @keyframes kdt-dot {
            0% { opacity: 0.75; transform: translate(0, 0) scale(1); }
            100% { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(0.35); }
          }
        `}</style>

        {/* Minimal micro-dot detent ring on click */}
        {burstKey > 0 && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
          >
            {dots.map((angle, i) => {
              const dist = 26;
              return (
                <span
                  key={i}
                  className="absolute h-1 w-1 rounded-full bg-current"
                  style={
                    {
                      "--tx": `${(Math.cos(angle) * dist).toFixed(1)}px`,
                      "--ty": `${(Math.sin(angle) * dist).toFixed(1)}px`,
                      animation: "kdt-dot 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </span>
        )}

        <span className="relative z-10 inline-flex items-center gap-2">
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin opacity-70" />
          ) : confirmed ? (
            <Check className="h-3.5 w-3.5" />
          ) : enableAmbient ? (
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" />
          ) : null}
          <span>{confirmed ? "Saved" : children}</span>
        </span>
      </button>
    );
  }
);

ParticleBurstButton.displayName = "ParticleBurstButton";

export default ParticleBurstButton;
