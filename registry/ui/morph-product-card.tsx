"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface ProductFinish {
  id: string;
  label: string;
  swatch: string;
  glow: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface MorphProductData {
  id: string;
  category: string;
  name: string;
  price: string;
  availability: string;
  description: string;
  images: { src: string; alt: string }[];
  finishes: ProductFinish[];
  specs: ProductSpec[];
}

export interface MorphProductCardProps {
  /** Product data displayed in both compact and expanded states. */
  product?: MorphProductData;
  /** Surface theme palette for the morphing card. */
  surface?: "dark" | "light";
  /** Initial expanded state when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Callback fired when the card expands or collapses. */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when the user clicks Add to Bag. */
  onAddToBag?: (product: MorphProductData, finish: ProductFinish) => void;
  /** Show a subtle ambient glow tinted by the selected finish. */
  showAmbientGlow?: boolean;
  /** Close the expanded card when clicking outside. */
  closeOnOutsideClick?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const MORPH_PRODUCT_DEMO_DATA: MorphProductData = {
  id: "kilo-studio-m1",
  category: "Acoustic Audio",
  name: "Kilo Studio M1",
  price: "$349",
  availability: "In Stock",
  description:
    "Precision-milled reference headphones tuned for effortless spatial clarity, low-fatigue listening, and all-day anodized aluminum comfort.",
  images: [
    {
      src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
      alt: "Kilo Studio M1 headphones front studio view",
    },
    {
      src: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
      alt: "Kilo Studio M1 acoustic ear cup detail",
    },
    {
      src: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80",
      alt: "Kilo Studio M1 angled profile view",
    },
    {
      src: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80",
      alt: "Kilo Studio M1 matte dark finish showcase",
    },
  ],
  finishes: [
    {
      id: "obsidian",
      label: "Obsidian",
      swatch: "#18181b",
      glow: "#6366f1",
    },
    {
      id: "titanium",
      label: "Titanium",
      swatch: "#94a3b8",
      glow: "#60a5fa",
    },
    {
      id: "amber-brass",
      label: "Amber Brass",
      swatch: "#d97706",
      glow: "#f59e0b",
    },
  ],
  specs: [
    { label: "Audio", value: "48 kHz DAC" },
    { label: "Battery", value: "42h Playback" },
    { label: "Build", value: "CNC Alloy" },
  ],
};

const OPEN_DURATION = 0.54;
const CLOSE_DURATION = 0.78;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function MorphProductCard({
  product = MORPH_PRODUCT_DEMO_DATA,
  surface = "dark",
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  onAddToBag,
  showAmbientGlow = true,
  closeOnOutsideClick = true,
  className,
  style,
}: MorphProductCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [activeImage, setActiveImage] = React.useState(0);
  const [selectedFinishId, setSelectedFinishId] = React.useState(
    product.finishes[0]?.id ?? ""
  );
  const [added, setAdded] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const addedTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetScrollTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const reduceMotion = useReducedMotion();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const isLight = surface === "light";

  const activeFinish = React.useMemo(
    () =>
      product.finishes.find((f) => f.id === selectedFinishId) ??
      product.finishes[0],
    [product.finishes, selectedFinishId]
  );

  const setOpenState = React.useCallback(
    (next: boolean) => {
      if (resetScrollTimerRef.current) {
        clearTimeout(resetScrollTimerRef.current);
        resetScrollTimerRef.current = null;
      }

      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);

      if (!next) {
        // Gently reset carousel scroll only after the smooth close finishes so there is zero frame jump
        resetScrollTimerRef.current = setTimeout(
          () => {
            setActiveImage(0);
            if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
          },
          reduceMotion ? 0 : CLOSE_DURATION * 1000
        );
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [isControlled, onOpenChange, reduceMotion]
  );

  React.useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
      if (resetScrollTimerRef.current) clearTimeout(resetScrollTimerRef.current);
    };
  }, []);

  // Outside click dismissal
  React.useEffect(() => {
    if (!open || !closeOnOutsideClick) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenState(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, closeOnOutsideClick, setOpenState]);

  const scrollToImage = React.useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(product.images.length - 1, idx));
      setActiveImage(clamped);
      const el = scrollerRef.current;
      if (!el) return;
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [product.images.length, reduceMotion]
  );

  // Keyboard controls when expanded
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenState(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToImage((activeImage + 1) % product.images.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToImage(
          (activeImage - 1 + product.images.length) % product.images.length
        );
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, activeImage, product.images.length, scrollToImage, setOpenState]);

  const handleGalleryScroll = () => {
    if (!open) return;
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeImage) {
      setActiveImage(Math.max(0, Math.min(product.images.length - 1, nextIdx)));
    }
  };

  const handleAdd = () => {
    if (activeFinish) onAddToBag?.(product, activeFinish);
    setAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setAdded(false), 1800);
  };

  const morphTransition = reduceMotion
    ? { duration: 0 }
    : {
        duration: open ? OPEN_DURATION : CLOSE_DURATION,
        ease: EASE_OUT_EXPO,
      };

  const glowColor = activeFinish?.glow ?? "#6366f1";

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex w-full items-center justify-center",
        className
      )}
      style={style}
    >
      {/* Single persistent morphing card — zero unmount/remount or layout projection bounce */}
      <motion.div
        initial={false}
        animate={{
          width: open ? 762 : 288,
          borderRadius: open ? 34 : 26,
        }}
        transition={morphTransition}
        className={cn(
          "relative max-w-full overflow-hidden border select-none",
          isLight
            ? "border-black/10 bg-[#f6f6f4] text-zinc-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.18)]"
            : "border-white/12 bg-[#0c0d10] text-white shadow-[0_30px_80px_-22px_rgba(0,0,0,0.85)]"
        )}
        style={{
          boxShadow:
            open && showAmbientGlow
              ? isLight
                ? `0 28px 70px -22px ${glowColor}38, 0 0 0 1px ${glowColor}20`
                : `0 32px 84px -20px rgba(0,0,0,0.88), 0 0 64px -28px ${glowColor}66`
              : undefined,
        }}
      >
        {/* Ambient radial glow tinted by active finish */}
        {showAmbientGlow && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 z-0 h-64 w-64 rounded-full"
            initial={false}
            animate={{
              opacity: open ? (isLight ? 0.22 : 0.28) : 0.08,
              scale: open ? 1.15 : 0.85,
            }}
            transition={morphTransition}
            style={{
              background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
              filter: "blur(40px)",
            }}
          />
        )}

        <div className="relative z-10 flex flex-col items-start p-3 sm:flex-row">
          {/* Left column: persistent image container + collapsible teaser footer */}
          <div className="flex shrink-0 flex-col">
            <motion.div
              initial={false}
              animate={{
                width: open ? 332 : 264,
                height: open ? 436 : 226,
                borderRadius: open ? 26 : 20,
              }}
              transition={morphTransition}
              className="group relative max-w-full overflow-hidden bg-zinc-900"
            >
              {/* Persistent horizontal snap-scroll image gallery */}
              <div
                ref={scrollerRef}
                onScroll={handleGalleryScroll}
                role={open ? "region" : undefined}
                aria-roledescription={open ? "carousel" : undefined}
                aria-label={open ? `${product.name} photo gallery` : undefined}
                className={cn(
                  "flex h-full w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                  open
                    ? "snap-x snap-mandatory overflow-x-auto scroll-smooth"
                    : "overflow-hidden"
                )}
              >
                {product.images.map((img, idx) => (
                  <div
                    key={img.src}
                    className={cn(
                      "relative h-full w-full shrink-0 snap-center overflow-hidden",
                      !open && idx > 0 && "hidden"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className={cn(
                        "h-full w-full object-cover transition-transform duration-500 ease-out",
                        !open && "group-hover:scale-[1.03]"
                      )}
                    />
                  </div>
                ))}
              </div>

              {/* Clickable full-image button overlay when closed */}
              <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpenState(true)}
                aria-expanded={open}
                aria-label={`Inspect ${product.name}`}
                tabIndex={open ? -1 : 0}
                className={cn(
                  "absolute inset-0 z-10 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-2px]",
                  isLight
                    ? "focus-visible:outline-zinc-900"
                    : "focus-visible:outline-white",
                  open && "pointer-events-none"
                )}
              >
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    opacity: open ? 0 : 1,
                    scale: open ? 0.85 : 1,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: open ? 0.2 : 0.35, ease: EASE_OUT_EXPO }
                  }
                  className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  style={{
                    WebkitBackdropFilter: "blur(8px)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                </motion.span>
              </button>

              {/* Expanded gallery overlays (fade cleanly without unmounting image) */}
              <motion.div
                initial={false}
                animate={{ opacity: open ? 1 : 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        duration: open ? 0.32 : 0.2,
                        delay: open ? 0.16 : 0,
                      }
                }
                style={{ pointerEvents: open ? "auto" : "none" }}
                aria-hidden={!open}
                inert={!open}
              >
                {/* Top-left mono image counter */}
                <div
                  className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[10px] tabular-nums tracking-[0.12em] text-white"
                  style={{
                    WebkitBackdropFilter: "blur(8px)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <span>{String(activeImage + 1).padStart(2, "0")}</span>
                  <span className="text-white/45">/</span>
                  <span className="text-white/65">
                    {String(product.images.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Floating Prev / Next chevrons */}
                {product.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        scrollToImage(
                          (activeImage - 1 + product.images.length) %
                            product.images.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        WebkitBackdropFilter: "blur(8px)",
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        scrollToImage((activeImage + 1) % product.images.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        WebkitBackdropFilter: "blur(8px)",
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {/* Bottom clickable scroll dots */}
                {product.images.length > 1 && (
                  <div
                    className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1.5"
                    style={{
                      WebkitBackdropFilter: "blur(8px)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {product.images.map((_, idx) => {
                      const active = idx === activeImage;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => scrollToImage(idx)}
                          aria-label={`View photo ${idx + 1}`}
                          aria-current={active ? "true" : undefined}
                          className={cn(
                            "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                            active
                              ? "w-5 bg-white"
                              : "w-1.5 bg-white/40 hover:bg-white/75"
                          )}
                        />
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </motion.div>

            {/* Compact Teaser Footer (smoothly collapses when open) */}
            <motion.div
              initial={false}
              animate={{
                height: open ? 0 : "auto",
                opacity: open ? 0 : 1,
              }}
              transition={morphTransition}
              aria-hidden={open}
              inert={open}
              className="overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenState(true)}
                tabIndex={open ? -1 : 0}
                className="flex w-full cursor-pointer items-end justify-between gap-3 px-2 pb-1.5 pt-3.5 text-left"
              >
                <div className="min-w-0">
                  <p
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-[0.16em]",
                      isLight ? "text-zinc-500" : "text-zinc-400"
                    )}
                  >
                    {product.category}
                  </p>
                  <h3 className="mt-1 truncate text-lg font-semibold tracking-[-0.025em]">
                    {product.name}
                  </h3>
                </div>
                <span className="shrink-0 font-mono text-sm font-medium tabular-nums">
                  {product.price}
                </span>
              </button>
            </motion.div>
          </div>

          {/* Right column: Product details with fixed-width inner wrapper so text never squishes */}
          <motion.div
            initial={false}
            animate={{
              width: open ? 406 : 0,
              height: open ? "auto" : 0,
              opacity: open ? 1 : 0,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    width: {
                      duration: open ? OPEN_DURATION : CLOSE_DURATION,
                      ease: EASE_OUT_EXPO,
                    },
                    height: {
                      duration: open ? OPEN_DURATION : CLOSE_DURATION,
                      ease: EASE_OUT_EXPO,
                    },
                    opacity: {
                      duration: open ? 0.36 : 0.28,
                      delay: open ? 0.14 : 0,
                      ease: EASE_OUT_EXPO,
                    },
                  }
            }
            aria-hidden={!open}
            inert={!open}
            className="max-w-full overflow-hidden"
          >
            <div className="relative flex h-full w-full flex-col justify-between p-4 sm:w-[406px] sm:p-5 sm:pl-6">
              {/* Borderless close button */}
              <button
                type="button"
                onClick={() => setOpenState(false)}
                aria-label="Close product details"
                className={cn(
                  "absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2",
                  isLight
                    ? "text-zinc-500 hover:bg-black/6 hover:text-zinc-900 focus-visible:outline-zinc-900"
                    : "text-zinc-400 hover:bg-white/10 hover:text-white focus-visible:outline-white"
                )}
              >
                <X className="h-4 w-4" strokeWidth={1.9} />
              </button>

              <div className="space-y-4 pr-8">
                <div>
                  <p
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-[0.18em]",
                      isLight ? "text-zinc-500" : "text-zinc-400"
                    )}
                  >
                    {product.category}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em]">
                    {product.name}
                  </h2>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="font-mono text-lg font-medium tabular-nums">
                      {product.price}
                    </span>
                    {product.availability && (
                      <>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-3.5 w-px",
                            isLight ? "bg-black/15" : "bg-white/15"
                          )}
                        />
                        <span
                          className={cn(
                            "font-mono text-[10px] uppercase tracking-[0.16em]",
                            isLight ? "text-zinc-500" : "text-zinc-400"
                          )}
                        >
                          {product.availability}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <p
                  className={cn(
                    "text-[13px] leading-relaxed",
                    isLight ? "text-zinc-600" : "text-zinc-400"
                  )}
                >
                  {product.description}
                </p>

                {/* Interactive Finish selector */}
                {product.finishes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={cn(
                          "font-mono uppercase tracking-[0.14em]",
                          isLight ? "text-zinc-500" : "text-zinc-400"
                        )}
                      >
                        Finish
                      </span>
                      <span className="font-medium">{activeFinish?.label}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {product.finishes.map((finish) => {
                        const selected = finish.id === activeFinish?.id;
                        return (
                          <button
                            key={finish.id}
                            type="button"
                            onClick={() => setSelectedFinishId(finish.id)}
                            aria-label={`Select ${finish.label} finish`}
                            aria-pressed={selected}
                            className={cn(
                              "h-7 w-7 cursor-pointer rounded-full border-2 p-0.5 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2",
                              selected
                                ? isLight
                                  ? "border-zinc-900"
                                  : "border-white"
                                : "border-transparent"
                            )}
                          >
                            <span
                              className={cn(
                                "block h-full w-full rounded-full border",
                                isLight ? "border-black/15" : "border-white/20"
                              )}
                              style={{ backgroundColor: finish.swatch }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Spec chips */}
                {product.specs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {product.specs.map((spec) => (
                      <span
                        key={spec.label}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px]",
                          isLight
                            ? "border-black/10 bg-black/[0.03] text-zinc-700"
                            : "border-white/10 bg-white/[0.04] text-zinc-300"
                        )}
                      >
                        <span className="opacity-55">{spec.label}</span>
                        <span className="font-medium">{spec.value}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Add to Bag action */}
              <div className="mt-6 flex items-center gap-2.5 pt-2">
                <motion.button
                  type="button"
                  onClick={handleAdd}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  className={cn(
                    "inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    added
                      ? "bg-emerald-500 text-zinc-950 focus-visible:outline-emerald-400"
                      : isLight
                        ? "bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:outline-zinc-900"
                        : "bg-white text-zinc-950 hover:bg-zinc-200 focus-visible:outline-white"
                  )}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {added ? (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check className="h-4 w-4" strokeWidth={2.2} />
                        <span>Added to Bag</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="add"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <ShoppingBag className="h-4 w-4" strokeWidth={1.9} />
                        <span>Add to Bag · {product.price}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default MorphProductCard;
