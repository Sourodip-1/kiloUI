"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface RadialMenuItem {
  id: string;
  label: string;
  href?: string;
  description: string;
  routeHint?: string;
  accent?: string;
}

export interface RadialBloomMenuProps {
  /** Navigation items revealed inside the expanding squircle menu. */
  items?: RadialMenuItem[];
  /** Anchor side: "right" grows leftward; "left" grows rightward. */
  align?: "right" | "left";
  /** Surface theme palette for the trigger circle and expanded card. */
  surface?: "dark" | "light";
  /** Base colored tint used for the soft bottom colored blur glow. */
  accentColor?: string;
  /** Initial expanded state. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Callback fired whenever the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when an item is selected. */
  onSelect?: (item: RadialMenuItem) => void;
  /** Render inside a parent container (true) or fixed to viewport (false). */
  contained?: boolean;
  /** Pure monochrome minimalist mode: disables colored glow, arrow, and description. */
  minimal?: boolean;
  /** Width (in pixels) of the expanded menu card. */
  width?: number;
  /** Kept for API compatibility; optional label ignored in minimalist layout. */
  brandLabel?: string;
  /** Show the soft colored blur glow blooming behind hovered rows. */
  showBottomVeil?: boolean;
  /** Show the soft ambient colored haze along the bottom edge of the card. */
  showAmbientBloom?: boolean;
  /** Kept for API compatibility; optional footer label. */
  footerLabel?: string;
  /** Accessible label for the navigation landmark. */
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const RADIAL_BLOOM_DEMO_ITEMS: RadialMenuItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/overview",
    description: "Curated releases, architecture notes, and live stats.",
    routeHint: "/overview",
    accent: "#60a5fa",
  },
  {
    id: "components",
    label: "Components",
    href: "/components",
    description: "250+ interactive React primitives ready to drop in.",
    routeHint: "/components",
    accent: "#34d399",
  },
  {
    id: "icons",
    label: "Icons",
    href: "/icons",
    description: "Monoline geometric symbols and crisp SVG loaders.",
    routeHint: "/icons",
    accent: "#a78bfa",
  },
  {
    id: "systems",
    label: "Systems",
    href: "/design-systems",
    description: "Real company tokens paired with AI agent init prompts.",
    routeHint: "/design-systems",
    accent: "#f472b6",
  },
  {
    id: "showcase",
    label: "Showcase",
    href: "/mobile-primitives",
    description: "Touch-first mobile sheets, docks, and haptic controls.",
    routeHint: "/mobile-primitives",
    accent: "#fbbf24",
  },
];

const TRIGGER_SIZE = 52;

export function RadialBloomMenu({
  items = RADIAL_BLOOM_DEMO_ITEMS,
  align = "right",
  surface = "dark",
  accentColor = "#7c3aed",
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  onSelect,
  contained = true,
  minimal = false,
  width = 340,
  showBottomVeil = true,
  showAmbientBloom = true,
  ariaLabel = "Navigation menu",
  className,
  style,
}: RadialBloomMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<(HTMLElement | null)[]>([]);
  const menuId = React.useId();
  const reduceMotion = useReducedMotion();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const isLight = surface === "light";
  const isRight = align === "right";

  const surfaceHex = isLight ? "#f6f6f4" : "#050506";
  const showColoredVeil = !minimal && showBottomVeil;
  const showColoredAmbient = !minimal && showAmbientBloom;

  const activeItem = React.useMemo(
    () => items.find((it) => it.id === activeId) ?? null,
    [items, activeId]
  );
  const activeAccent = activeItem?.accent ?? accentColor;

  const setOpenState = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next) setActiveId(null);
    },
    [isControlled, onOpenChange]
  );

  // Outside click dismissal
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenState(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, setOpenState]);

  // Escape key dismissal
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenState(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, setOpenState]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (items.length === 0) return;
    const currentIdx = items.findIndex((it) => it.id === activeId);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
      itemRefs.current[nextIdx]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx =
        currentIdx < 0
          ? items.length - 1
          : (currentIdx - 1 + items.length) % items.length;
      itemRefs.current[nextIdx]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      itemRefs.current[items.length - 1]?.focus();
    }
  };

  const morphTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const };

  const watermarkGradient = isLight
    ? "linear-gradient(to bottom, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.18) 52%, rgba(9,9,11,0.0) 92%)"
    : "linear-gradient(to bottom, rgba(255,255,255,0.56) 0%, rgba(255,255,255,0.20) 52%, rgba(255,255,255,0.0) 92%)";

  return (
    <div
      ref={rootRef}
      className={cn(
        contained ? "relative inline-block" : "fixed top-5 z-50",
        !contained && (isRight ? "right-5" : "left-5"),
        "select-none",
        className
      )}
      style={{ width: TRIGGER_SIZE, height: TRIGGER_SIZE, ...style }}
    >
      {/* Single morphing shape: 52px circle -> minimalist rounded squircle */}
      <motion.div
        id={menuId}
        initial={false}
        animate={{
          width: open ? width : TRIGGER_SIZE,
          height: open ? "auto" : TRIGGER_SIZE,
          borderRadius: open ? 32 : TRIGGER_SIZE / 2,
        }}
        transition={morphTransition}
        className={cn(
          "absolute top-0 z-10 overflow-hidden",
          isRight ? "right-0" : "left-0",
          isLight
            ? "border border-black/10 text-zinc-900 shadow-[0_24px_64px_-18px_rgba(0,0,0,0.24)]"
            : "border border-white/10 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.88)]"
        )}
        style={{
          minHeight: TRIGGER_SIZE,
          maxWidth: "calc(100vw - 2rem)",
          backgroundColor: surfaceHex,
          boxShadow:
            open && showColoredAmbient
              ? isLight
                ? `0 24px 64px -18px ${activeAccent}40`
                : `0 30px 80px -20px rgba(0,0,0,0.9), 0 0 60px -28px ${activeAccent}66`
              : undefined,
        }}
      >
        {/* Fixed-width normal-flow inner stage so height grows naturally with zero cutoff */}
        <div
          aria-hidden={!open}
          inert={!open}
          className={cn(
            "relative flex flex-col justify-start px-7 pt-14 pb-9",
            isRight ? "ml-auto" : "mr-auto"
          )}
          style={{
            width,
            pointerEvents: open ? "auto" : "none",
          }}
        >
          {/* Ambient colored haze resting softly along the bottom edge */}
          {showColoredAmbient && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 inset-x-[-10%] z-0 h-[55%]"
              initial={false}
              animate={{
                opacity: open ? (activeItem ? 0.42 : 0.22) : 0,
              }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                background: `radial-gradient(75% 85% at 50% 100%, ${activeAccent} 0%, ${activeAccent}33 48%, transparent 78%)`,
                filter: "blur(28px)",
              }}
            />
          )}

          {/* Huge watermark-faded navigation links */}
          <nav aria-label={ariaLabel} className="relative z-10 w-full">
            <ul
              className="flex flex-col gap-1"
              onPointerLeave={() => setActiveId(null)}
              onKeyDown={handleMenuKeyDown}
            >
              {items.map((item, idx) => {
                const isActive = activeId === item.id;
                const isDimmed = activeId !== null && !isActive;
                const itemAccent = item.accent ?? accentColor;

                const commonProps = {
                  ref: (el: HTMLElement | null) => {
                    itemRefs.current[idx] = el;
                  },
                  onPointerEnter: () => setActiveId(item.id),
                  onFocus: () => setActiveId(item.id),
                  onBlur: (e: React.FocusEvent<HTMLElement>) => {
                    if (
                      rootRef.current &&
                      !rootRef.current.contains(e.relatedTarget as Node | null)
                    ) {
                      setActiveId(null);
                    }
                  },
                  onClick: (e: React.MouseEvent<HTMLElement>) => {
                    if (onSelect) {
                      if (!item.href) e.preventDefault();
                      onSelect(item);
                      setOpenState(false);
                    }
                  },
                  className: cn(
                    "group relative block w-full py-1.5 text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-xl",
                    isLight
                      ? "focus-visible:outline-zinc-900"
                      : "focus-visible:outline-white",
                    isDimmed ? "opacity-[0.45]" : "opacity-100"
                  ),
                };

                const inner = (
                  <motion.div
                    initial={false}
                    animate={{
                      y: isActive ? -5 : 0,
                      x: isActive ? 4 : 0,
                      scale: isActive ? 1.02 : 1,
                    }}
                    style={{ transformOrigin: "left center" }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 360, damping: 28 }
                    }
                    className="relative"
                  >
                    {/* Soft colored blur glow blooming behind the lower edge of the hovered word */}
                    {showColoredVeil && (
                      <motion.span
                        aria-hidden="true"
                        initial={false}
                        animate={{
                          opacity: isActive ? 0.55 : 0,
                          scale: isActive ? 1 : 0.85,
                        }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="pointer-events-none absolute -bottom-1 left-0 h-6 w-4/5 rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${itemAccent} 0%, ${itemAccent}88 55%, transparent 100%)`,
                          filter: "blur(22px)",
                        }}
                      />
                    )}

                    <div className="relative flex items-center justify-between gap-2">
                      {/* Two-layer vertical watermark fade -> crisp illuminated crossfade */}
                      <div className="relative min-w-0">
                        {/* Base vertical gradient watermark layer */}
                        <span
                          className="block whitespace-nowrap text-[36px] sm:text-[40px] font-normal leading-[1.16] tracking-[-0.03em]"
                          style={{
                            backgroundImage: watermarkGradient,
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            color: "transparent",
                          }}
                        >
                          {item.label}
                        </span>

                        {/* Illuminated crisp solid layer fading smoothly on hover/focus */}
                        <motion.span
                          aria-hidden="true"
                          initial={false}
                          animate={{ opacity: isActive ? 1 : 0 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                          }
                          className="pointer-events-none absolute inset-0 block whitespace-nowrap text-[36px] sm:text-[40px] font-normal leading-[1.16] tracking-[-0.03em]"
                          style={{
                            color: isLight ? "#09090b" : "#ffffff",
                            textShadow:
                              isActive && !isLight && !minimal
                                ? `0 0 28px ${itemAccent}55`
                                : "none",
                          }}
                        >
                          {item.label}
                        </motion.span>
                      </div>

                      {/* Launching diagonal arrow on hover/focus */}
                      {!minimal && (
                        <motion.span
                          aria-hidden="true"
                          initial={false}
                          animate={{
                            opacity: isActive ? 1 : 0,
                            x: isActive ? 0 : -8,
                            y: isActive ? 0 : 8,
                            scale: isActive ? 1 : 0.72,
                          }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 24 }
                          }
                          className="shrink-0"
                          style={{ color: itemAccent }}
                        >
                          <ArrowUpRight className="h-5 w-5" strokeWidth={1.8} />
                        </motion.span>
                      )}
                    </div>

                    {/* Subtle 1-line description unfolding smoothly on hover/focus */}
                    {!minimal && (
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.p
                            key={`${item.id}-desc`}
                            initial={
                              reduceMotion
                                ? { opacity: 1, height: "auto" }
                                : { opacity: 0, height: 0, y: -3 }
                            }
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={
                              reduceMotion
                                ? { opacity: 0, height: 0 }
                                : { opacity: 0, height: 0, y: -3 }
                            }
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
                            }
                            className={cn(
                              "overflow-hidden pt-0.5 text-[12px] leading-snug truncate",
                              isLight ? "text-zinc-600" : "text-zinc-400"
                            )}
                          >
                            {item.description}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    )}
                  </motion.div>
                );

                return (
                  <motion.li
                    key={item.id}
                    initial={false}
                    animate={{
                      opacity: open ? 1 : 0,
                      y: open ? 0 : 14,
                    }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.44,
                            ease: [0.22, 1, 0.36, 1],
                            delay: open ? 0.1 + idx * 0.04 : 0,
                          }
                    }
                  >
                    {item.href ? (
                      <a
                        href={item.href}
                        {...(commonProps as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
                      >
                        {inner}
                      </a>
                    ) : (
                      <button
                        type="button"
                        {...(commonProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
                      >
                        {inner}
                      </button>
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Borderless in-place morphing hamburger -> X icon (no double circle!) */}
        <motion.button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenState(!open)}
          whileTap={reduceMotion ? undefined : { scale: 0.9 }}
          className={cn(
            "absolute top-0 z-20 flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-4px]",
            isRight ? "right-0" : "left-0",
            isLight
              ? "text-zinc-900 focus-visible:outline-zinc-900"
              : "text-white focus-visible:outline-white"
          )}
        >
          <span
            className="relative flex h-[16px] w-[20px] flex-col items-center justify-between"
            aria-hidden="true"
          >
            {/* Top bar */}
            <motion.span
              className={cn(
                "block h-[2.5px] w-full rounded-full",
                isLight ? "bg-zinc-900" : "bg-white"
              )}
              initial={false}
              animate={
                open ? { y: 6.75, rotate: 45, width: "18px" } : { y: 0, rotate: 0, width: "20px" }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
              }
            />
            {/* Shorter centered middle bar matching reference sketch */}
            <motion.span
              className={cn(
                "block h-[2.5px] w-[13px] rounded-full",
                isLight ? "bg-zinc-900" : "bg-white"
              )}
              initial={false}
              animate={open ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.16 }}
            />
            {/* Bottom bar */}
            <motion.span
              className={cn(
                "block h-[2.5px] w-full rounded-full",
                isLight ? "bg-zinc-900" : "bg-white"
              )}
              initial={false}
              animate={
                open ? { y: -6.75, rotate: -45, width: "18px" } : { y: 0, rotate: 0, width: "20px" }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
              }
            />
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

export default RadialBloomMenu;
