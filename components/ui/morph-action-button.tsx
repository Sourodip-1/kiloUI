"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type MorphActionStatus = "idle" | "loading" | "success";
export type MorphActionVariant = "default" | "obsidian" | "emerald" | "cobalt";
export type MorphActionSize = "sm" | "md" | "lg";

const VARIANT_ACCENTS: Record<MorphActionVariant, string> = {
  default: "#F36A3E",
  obsidian: "#18181B",
  emerald: "#10B981",
  cobalt: "#2563EB",
};

const SIZE_METRICS: Record<
  MorphActionSize,
  {
    heightClass: string;
    minWidthClass: string;
    textClass: string;
    pad: number;
    stubWidth: number;
    stubLeftRadius: number;
    labelPadLeft: number;
    arrowSize: number;
    spinnerSize: number;
    checkWidth: number;
    checkHeight: number;
  }
> = {
  sm: {
    heightClass: "h-11",
    minWidthClass: "min-w-[148px]",
    textClass: "text-sm",
    pad: 4,
    stubWidth: 44,
    stubLeftRadius: 12,
    labelPadLeft: 20,
    arrowSize: 16,
    spinnerSize: 20,
    checkWidth: 22,
    checkHeight: 16,
  },
  md: {
    heightClass: "h-[54px]",
    minWidthClass: "min-w-[172px]",
    textClass: "text-[17px]",
    pad: 5,
    stubWidth: 52,
    stubLeftRadius: 14,
    labelPadLeft: 24,
    arrowSize: 19,
    spinnerSize: 24,
    checkWidth: 28,
    checkHeight: 20,
  },
  lg: {
    heightClass: "h-[62px]",
    minWidthClass: "min-w-[196px]",
    textClass: "text-[19px]",
    pad: 6,
    stubWidth: 58,
    stubLeftRadius: 16,
    labelPadLeft: 28,
    arrowSize: 22,
    spinnerSize: 28,
    checkWidth: 32,
    checkHeight: 23,
  },
};

const MORPH_EASE = [0.22, 1, 0.36, 1] as const;

export interface MorphActionButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onClick" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
  > {
  /** Idle text displayed on the left side of the pill. */
  label?: string;
  /** Centered dark text revealed inside the expanded white capsule on hover/focus. */
  hoverLabel?: string;
  /** Visual accent preset. Overridden if `accentColor` is provided. */
  variant?: MorphActionVariant;
  /** Custom pill accent background color (hex, rgb, or CSS color). */
  accentColor?: string;
  /** Button size preset. */
  size?: MorphActionSize;
  /** Controlled lifecycle status. Omit for automatic idle -> loading -> success flow. */
  status?: MorphActionStatus;
  /** Callback fired whenever the button status changes. */
  onStatusChange?: (status: MorphActionStatus) => void;
  /** Click action handler. If a Promise is returned, loading lasts until it settles. */
  onAction?: () => Promise<void> | void;
  /** Optional standard click handler invoked alongside `onAction`. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Duration in ms for the loading spinner when `onAction` is synchronous. */
  loadingDuration?: number;
  /** Duration in ms to hold the success checkmark before auto-resetting. */
  successDuration?: number;
  /** Whether to automatically return to `idle` after `successDuration`. */
  autoReset?: boolean;
}

export function MorphActionButton({
  label = "Continue",
  hoverLabel,
  variant = "default",
  accentColor,
  size = "md",
  status: controlledStatus,
  onStatusChange,
  onAction,
  onClick,
  loadingDuration = 1400,
  successDuration = 1800,
  autoReset = true,
  disabled = false,
  type = "button",
  className,
  style,
  "aria-label": ariaLabel,
  ...props
}: MorphActionButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [internalStatus, setInternalStatus] = React.useState<MorphActionStatus>("idle");
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  const timersRef = React.useRef<number[]>([]);
  const mountedRef = React.useRef(true);

  const clearTimers = React.useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const resolvedStatus = controlledStatus ?? internalStatus;
  const resolvedAccent = accentColor ?? VARIANT_ACCENTS[variant];
  const resolvedHoverLabel = hoverLabel ?? label;
  const metrics = SIZE_METRICS[size];

  const isIdle = resolvedStatus === "idle";
  const isLoading = resolvedStatus === "loading";
  const isSuccess = resolvedStatus === "success";
  const isExpanded = isIdle && !disabled && (isHovered || isFocused);

  const updateStatus = React.useCallback(
    (next: MorphActionStatus) => {
      if (controlledStatus === undefined) {
        setInternalStatus(next);
      }
      onStatusChange?.(next);
    },
    [controlledStatus, onStatusChange]
  );

  const scheduleReset = React.useCallback(() => {
    if (!autoReset) return;
    const resetTimer = window.setTimeout(() => {
      if (!mountedRef.current) return;
      updateStatus("idle");
    }, successDuration);
    timersRef.current.push(resetTimer);
  }, [autoReset, successDuration, updateStatus]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled || !isIdle) return;

    if (controlledStatus !== undefined) {
      onAction?.();
      return;
    }

    clearTimers();
    updateStatus("loading");

    const result = onAction?.();
    if (result && typeof (result as Promise<void>).then === "function") {
      (result as Promise<void>)
        .then(() => {
          if (!mountedRef.current) return;
          updateStatus("success");
          scheduleReset();
        })
        .catch(() => {
          if (!mountedRef.current) return;
          updateStatus("idle");
        });
      return;
    }

    const loadTimer = window.setTimeout(() => {
      if (!mountedRef.current) return;
      updateStatus("success");
      scheduleReset();
    }, loadingDuration);
    timersRef.current.push(loadTimer);
  };

  const morphDuration = prefersReducedMotion ? 0.01 : 0.42;
  const exitDuration = prefersReducedMotion ? 0.01 : 0.28;
  const textDuration = prefersReducedMotion ? 0.01 : 0.24;

  const statusAnnouncement = isLoading
    ? "Loading"
    : isSuccess
      ? "Completed"
      : "";

  const widthReserve = metrics.pad + metrics.stubWidth + metrics.labelPadLeft + 18;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-busy={isLoading}
      aria-label={
        ariaLabel ??
        (isLoading
          ? `${label}, loading`
          : isSuccess
            ? `${label}, completed`
            : label)
      }
      data-slot="morph-action-button"
      data-status={resolvedStatus}
      onClick={handleClick}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) {
          setIsFocused(true);
        }
      }}
      onBlur={() => setIsFocused(false)}
      whileTap={
        isIdle && !disabled && !prefersReducedMotion
          ? { scale: 0.97 }
          : undefined
      }
      transition={{ duration: 0.16, ease: MORPH_EASE }}
      className={cn(
        "relative inline-flex select-none items-center justify-center rounded-full font-medium tracking-[-0.015em] text-white outline-none",
        "focus-visible:outline-2 focus-visible:outline-offset-[3px]",
        "disabled:cursor-not-allowed disabled:opacity-55",
        isIdle && !disabled ? "cursor-pointer" : isLoading ? "cursor-wait" : "cursor-default",
        metrics.heightClass,
        metrics.minWidthClass,
        metrics.textClass,
        className
      )}
      style={{
        backgroundColor: resolvedAccent,
        outlineColor: resolvedAccent,
        ...style,
      }}
      {...props}
    >
      {/* Hidden live region for screen reader state updates */}
      <span className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </span>

      {/* Invisible intrinsic width spacer so the pill never jumps between states */}
      <span
        aria-hidden="true"
        className="invisible inline-flex items-center whitespace-nowrap"
        style={{ paddingLeft: metrics.labelPadLeft, paddingRight: widthReserve - metrics.labelPadLeft }}
      >
        {label.length >= resolvedHoverLabel.length ? label : resolvedHoverLabel}
      </span>

      {/* Inner clipped track keeps focus outline unclipped on the outer button */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
      >
        {/* Expanding / retracting white inner capsule */}
        <motion.span
          initial={false}
          animate={
            isIdle
              ? isExpanded
                ? {
                    width: `calc(100% - ${metrics.pad * 2}px)`,
                    borderTopLeftRadius: 999,
                    borderBottomLeftRadius: 999,
                    borderTopRightRadius: 999,
                    borderBottomRightRadius: 999,
                    opacity: 1,
                    scale: 1,
                  }
                : {
                    width: metrics.stubWidth,
                    borderTopLeftRadius: metrics.stubLeftRadius,
                    borderBottomLeftRadius: metrics.stubLeftRadius,
                    borderTopRightRadius: 999,
                    borderBottomRightRadius: 999,
                    opacity: 1,
                    scale: 1,
                  }
              : {
                  width: metrics.stubWidth,
                  borderTopLeftRadius: 999,
                  borderBottomLeftRadius: 999,
                  borderTopRightRadius: 999,
                  borderBottomRightRadius: 999,
                  opacity: 0,
                  scale: 0.72,
                }
          }
          transition={{
            duration: isIdle ? morphDuration : exitDuration,
            ease: MORPH_EASE,
          }}
          className="absolute bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
          style={{
            top: metrics.pad,
            right: metrics.pad,
            bottom: metrics.pad,
            transformOrigin: "center right",
          }}
        />

        {/* Idle left label (white on accent track) */}
        <motion.span
          initial={false}
          animate={{
            opacity: isIdle && !isExpanded ? 1 : 0,
            x: isIdle && !isExpanded ? 0 : -8,
          }}
          transition={{ duration: textDuration, ease: MORPH_EASE }}
          className="absolute inset-y-0 left-0 flex items-center whitespace-nowrap text-white"
          style={{
            paddingLeft: metrics.labelPadLeft,
            paddingRight: metrics.stubWidth + metrics.pad + 6,
          }}
        >
          {label}
        </motion.span>

        {/* Idle right arrow centered inside the white stub */}
        <motion.span
          initial={false}
          animate={{
            opacity: isIdle && !isExpanded ? 1 : 0,
            x: isIdle && !isExpanded ? 0 : 10,
          }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.22,
            ease: MORPH_EASE,
          }}
          className="absolute flex items-center justify-center text-[#111111]"
          style={{
            top: metrics.pad,
            bottom: metrics.pad,
            right: metrics.pad,
            width: metrics.stubWidth,
          }}
        >
          <svg
            width={metrics.arrowSize}
            height={metrics.arrowSize}
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M3.5 10H15.5M11.25 5.25L16 10L11.25 14.75"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>

        {/* Hover/focus centered dark label inside expanded white capsule */}
        <motion.span
          initial={false}
          animate={{
            opacity: isExpanded ? 1 : 0,
            y: isExpanded ? 0 : 3,
            scale: isExpanded ? 1 : 0.96,
          }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.26,
            delay: isExpanded && !prefersReducedMotion ? 0.06 : 0,
            ease: MORPH_EASE,
          }}
          className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-[#0B0B0D]"
        >
          {resolvedHoverLabel}
        </motion.span>

        {/* Loading open-arc spinner & Success bold checkmark */}
        <AnimatePresence mode="wait" initial={false}>
          {isLoading && (
            <motion.span
              key="loading"
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.76 }}
              transition={{ duration: textDuration, ease: MORPH_EASE }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <motion.svg
                width={metrics.spinnerSize}
                height={metrics.spinnerSize}
                viewBox="0 0 28 28"
                fill="none"
                animate={{ rotate: 360 }}
                transition={{
                  repeat: Infinity,
                  ease: "linear",
                  duration: prefersReducedMotion ? 6 : 0.85,
                }}
              >
                <circle
                  cx="14"
                  cy="14"
                  r="9.5"
                  stroke="#FFFFFF"
                  strokeWidth="4.2"
                  strokeDasharray="44.77 15"
                  strokeLinecap="butt"
                />
              </motion.svg>
            </motion.span>
          )}

          {isSuccess && (
            <motion.span
              key="success"
              initial={{ opacity: 0, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ duration: textDuration, ease: MORPH_EASE }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <svg
                width={metrics.checkWidth}
                height={metrics.checkHeight}
                viewBox="0 0 28 22"
                fill="none"
              >
                <motion.path
                  d="M4.5 11.2L11.1 17.6L23.5 4.8"
                  stroke="#FFFFFF"
                  strokeWidth="4.2"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.34,
                    ease: MORPH_EASE,
                  }}
                />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

export default MorphActionButton;
