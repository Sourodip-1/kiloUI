"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

export interface GhostAccordionItem {
  id: string;
  title: string;
  description: string;
  tag?: string;
  actionLabel?: string;
  href?: string;
}

export type GhostAccordionVariant =
  | "inline-editorial"
  | "stacked-minimal"
  | "auto-cycle"
  | "left-rail";

export interface GhostAccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items?: GhostAccordionItem[];
  variant?: GhostAccordionVariant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  triggerMode?: "click" | "hover" | "auto";
  autoIntervalMs?: number;
  maskFade?: boolean;
  allowCollapse?: boolean;
}

const DEFAULT_ITEMS: GhostAccordionItem[] = [
  {
    id: "agents",
    title: "For coding agents",
    description:
      "to deploy in their native language, with zero-config APIs, CLI workflows, and instant MCP tool discovery.",
    actionLabel: "Read docs",
    href: "#agents",
  },
  {
    id: "ship",
    title: "To ship apps and agents",
    description:
      "from prototype to global edge compute in seconds with deterministic builds, preview environments, and telemetry.",
    actionLabel: "Explore runtime",
    href: "#ship",
  },
  {
    id: "automated",
    title: "Automated by agents",
    description:
      "with self-healing rollbacks, continuous schema validation, and autonomous pull-request verification.",
    actionLabel: "View workflows",
    href: "#automated",
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function GhostAccordion({
  items = DEFAULT_ITEMS,
  variant = "inline-editorial",
  value: controlledValue,
  defaultValue,
  onValueChange,
  triggerMode,
  autoIntervalMs = 3800,
  maskFade = true,
  allowCollapse = false,
  className,
  ...props
}: GhostAccordionProps) {
  const effectiveTrigger =
    triggerMode ?? (variant === "auto-cycle" ? "auto" : "click");

  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    () => defaultValue ?? items[0]?.id ?? null
  );
  const [isPaused, setIsPaused] = React.useState(false);

  const activeId =
    controlledValue !== undefined ? controlledValue : uncontrolledId;

  const selectItem = React.useCallback(
    (id: string) => {
      if (controlledValue === undefined) {
        setUncontrolledId((prev) =>
          allowCollapse && prev === id && effectiveTrigger === "click"
            ? null
            : id
        );
      }
      onValueChange?.(id);
    },
    [allowCollapse, controlledValue, effectiveTrigger, onValueChange]
  );

  React.useEffect(() => {
    if (effectiveTrigger !== "auto" || isPaused || items.length <= 1) return;
    const timer = setInterval(() => {
      const currentIdx = items.findIndex((it) => it.id === activeId);
      const nextIdx = (currentIdx + 1) % items.length;
      const nextId = items[nextIdx]?.id;
      if (nextId) {
        if (controlledValue === undefined) {
          setUncontrolledId(nextId);
        }
        onValueChange?.(nextId);
      }
    }, autoIntervalMs);

    return () => clearInterval(timer);
  }, [
    activeId,
    autoIntervalMs,
    controlledValue,
    effectiveTrigger,
    isPaused,
    items,
    onValueChange,
  ]);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "w-full max-w-md flex flex-col gap-3 select-none",
        className
      )}
      {...props}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const isInline =
          variant === "inline-editorial" || variant === "auto-cycle";
        const isRail = variant === "left-rail";

        return (
          <div
            key={item.id}
            className={cn(
              "relative transition-all duration-300",
              isRail && "pl-4"
            )}
          >
            {/* Optional minimal left rail indicator */}
            {isRail && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-0 top-1 bottom-1 w-[1.5px] rounded-full transition-all duration-300",
                  isActive
                    ? "bg-[var(--text-primary)] opacity-100"
                    : "bg-[var(--border)] opacity-45"
                )}
              />
            )}

            {isInline ? (
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => selectItem(item.id)}
                onMouseEnter={() => {
                  if (effectiveTrigger === "hover") selectItem(item.id);
                }}
                className="group w-full text-left cursor-pointer focus:outline-none"
              >
                <div
                  className={cn(
                    "text-[15px] sm:text-base leading-[1.55] tracking-[-0.01em] transition-colors duration-200",
                    isActive && maskFade && "relative"
                  )}
                  style={
                    isActive && maskFade
                      ? {
                          maskImage:
                            "linear-gradient(to bottom, rgba(0,0,0,1) 52%, rgba(0,0,0,0.42) 100%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, rgba(0,0,0,1) 52%, rgba(0,0,0,0.42) 100%)",
                        }
                      : undefined
                  }
                >
                  <span
                    className={cn(
                      "font-medium transition-colors duration-200",
                      isActive
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]/75 group-hover:text-[var(--text-primary)]"
                    )}
                  >
                    {item.title}
                  </span>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.span
                        key="inline-desc"
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(3px)" }}
                        transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                        className="text-[var(--text-muted)] font-normal"
                      >
                        {" "}
                        {item.description}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            ) : (
              <div>
                <button
                  type="button"
                  aria-expanded={isActive}
                  onClick={() => selectItem(item.id)}
                  onMouseEnter={() => {
                    if (effectiveTrigger === "hover") selectItem(item.id);
                  }}
                  className="group flex w-full items-center justify-between gap-3 text-left cursor-pointer focus:outline-none"
                >
                  <span
                    className={cn(
                      "text-[15px] sm:text-base font-medium tracking-[-0.01em] transition-colors duration-200",
                      isActive
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]/75 group-hover:text-[var(--text-primary)]"
                    )}
                  >
                    {item.title}
                  </span>
                  {item.tag && (
                    <span
                      className={cn(
                        "text-[10px] font-mono transition-opacity duration-200",
                        isActive
                          ? "text-[var(--text-muted)] opacity-100"
                          : "text-[var(--text-muted)] opacity-0 group-hover:opacity-70"
                      )}
                    >
                      {item.tag}
                    </span>
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      key="stacked-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: SMOOTH_EASE }}
                      className="overflow-hidden"
                    >
                      <div
                        className="pt-1.5 pb-1 text-sm leading-relaxed text-[var(--text-muted)]"
                        style={
                          maskFade
                            ? {
                                maskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.5) 100%)",
                                WebkitMaskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.5) 100%)",
                              }
                            : undefined
                        }
                      >
                        <p>{item.description}</p>
                        {item.actionLabel && (
                          <span className="mt-2 inline-flex items-center gap-1 text-xs font-mono text-[var(--text-primary)] opacity-85 hover:opacity-100 transition-opacity">
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default GhostAccordion;
