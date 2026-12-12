"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type CyberGlitchVariant = "monochrome" | "paper" | "carbon" | "muted" | string;
export type CyberGlitchSize = "sm" | "default" | "lg";

export interface CyberGlitchButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: CyberGlitchVariant;
  size?: CyberGlitchSize;
  hudCode?: string;
  showBrackets?: boolean;
  showScanlines?: boolean;
  isLoading?: boolean;
}

const VARIANT_STYLES: Record<string, string> = {
  monochrome:
    "bg-zinc-950 text-zinc-100 border border-zinc-800 hover:border-zinc-600",
  paper:
    "bg-stone-100 text-stone-950 border border-stone-300 hover:border-stone-900",
  carbon:
    "bg-neutral-900 text-neutral-100 border border-neutral-800 hover:bg-neutral-800",
  muted:
    "bg-transparent text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-400",
};

const SIZE_STYLES: Record<CyberGlitchSize, string> = {
  sm: "h-9 px-3.5 text-[11px] gap-2",
  default: "h-10 px-4 text-xs gap-2.5",
  lg: "h-12 px-6 text-[13px] gap-3",
};

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export const CyberGlitchButton = React.forwardRef<HTMLButtonElement, CyberGlitchButtonProps>(
  (
    {
      className,
      variant = "monochrome",
      size = "default",
      hudCode = "01",
      showBrackets = true,
      showScanlines = false,
      isLoading = false,
      disabled,
      children = "Open Archive",
      onMouseEnter,
      ...props
    },
    ref
  ) => {
    const labelText = typeof children === "string" ? children : "Open Archive";
    const [display, setDisplay] = React.useState(labelText);
    const rafRef = React.useRef<number | null>(null);

    React.useEffect(() => {
      setDisplay(labelText);
    }, [labelText]);

    React.useEffect(() => {
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, []);

    const scramble = () => {
      if (disabled || isLoading) return;
      let frame = 0;
      const total = Math.max(10, labelText.length * 1.4);
      const tick = () => {
        frame += 0.65;
        const settled = Math.floor((frame / total) * labelText.length);
        const next = labelText
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < settled) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");
        setDisplay(next);
        if (frame < total) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setDisplay(labelText);
        }
      };
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    const resolvedVariant = VARIANT_STYLES[variant] ?? VARIANT_STYLES.monochrome;

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || isLoading}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          scramble();
        }}
        className={cn(
          "group relative inline-flex items-center justify-center rounded-md font-mono uppercase tracking-[0.08em] transition-colors duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 select-none cursor-pointer",
          resolvedVariant,
          SIZE_STYLES[size] ?? SIZE_STYLES.default,
          className
        )}
        {...props}
      >
        {showBrackets && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px h-1.5 w-1.5 border-t border-l border-current opacity-40 transition-opacity group-hover:opacity-90"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-current opacity-40 transition-opacity group-hover:opacity-90"
            />
          </>
        )}

        {hudCode ? (
          <span className="text-[10px] opacity-45 tabular-nums">{hudCode}</span>
        ) : null}

        <span className={cn("inline-flex items-center gap-1.5", showScanlines && "tabular-nums")}>
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin opacity-70" /> : null}
          <span>{typeof children === "string" ? display : children}</span>
        </span>
      </button>
    );
  }
);

CyberGlitchButton.displayName = "CyberGlitchButton";

export default CyberGlitchButton;
