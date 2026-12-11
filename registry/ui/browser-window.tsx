"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Lock, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

export type BrowserWindowPreset = "studio" | "minimal" | "showcase" | "editorial";
export type BrowserWindowChrome = "compact" | "tall" | "tabs";
export type BrowserWindowFrame = "inset" | "flush" | "bordered";
export type BrowserWindowDots = "mono" | "traffic" | "none";
export type BrowserWindowTransition = "blur" | "slide" | "fade" | "scale";
export type BrowserWindowTheme = "auto" | "dark" | "light";

export interface BrowserPage {
  url: string;
  title: string;
  image: string;
  caption?: string;
}

export interface BrowserWindowProps {
  pages?: BrowserPage[];
  preset?: BrowserWindowPreset;
  chrome?: BrowserWindowChrome;
  frame?: BrowserWindowFrame;
  dots?: BrowserWindowDots;
  transition?: BrowserWindowTransition;
  theme?: BrowserWindowTheme;
  accent?: string;
  windowBg?: string;
  textColor?: string;
  radius?: number;
  aspect?: number;
  interval?: number;
  typing?: boolean;
  loader?: boolean;
  scroll?: boolean;
  controls?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  pauseOnHover?: boolean;
  className?: string;
}

export const DEFAULT_BROWSER_PAGES: BrowserPage[] = [
  {
    url: "atelier.studio/projects",
    title: "Projects",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85",
    caption: "Architectural Light Study",
  },
  {
    url: "atelier.studio/monolith",
    title: "Monolith",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85",
    caption: "Concrete & Timber Pavilion",
  },
  {
    url: "atelier.studio/materials",
    title: "Materials",
    image:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85",
    caption: "Warm Minimalist Interior",
  },
  {
    url: "atelier.studio/journal",
    title: "Journal",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
    caption: "Glass Facade Geometry",
  },
];

function splitUrl(url: string): { host: string; path: string } {
  const clean = url.replace(/^https?:\/\//, "");
  const slash = clean.indexOf("/");
  if (slash === -1) return { host: clean, path: "" };
  return { host: clean.slice(0, slash), path: clean.slice(slash) };
}

export function BrowserWindow({
  pages = DEFAULT_BROWSER_PAGES,
  preset = "studio",
  chrome = "compact",
  frame = "inset",
  dots = "mono",
  transition = "blur",
  theme = "auto",
  accent = "#A99BFF",
  windowBg = "#111113",
  textColor = "#E7E7EA",
  radius = 16,
  aspect = 1.6,
  interval = 4600,
  typing = true,
  loader = true,
  scroll = false,
  controls = true,
  autoplay = true,
  loop = true,
  pauseOnHover = true,
  className,
}: BrowserWindowProps) {
  const safePages = pages.length > 0 ? pages : DEFAULT_BROWSER_PAGES;
  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [hovered, setHovered] = React.useState(false);
  const [reloadTick, setReloadTick] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [typedChars, setTypedChars] = React.useState<number>(
    safePages[0]?.url.length ?? 0
  );

  const activePage = safePages[index % safePages.length] ?? safePages[0];
  const fullUrl = activePage.url;

  const isLight =
    theme === "light" ||
    (theme === "auto" &&
      (windowBg.toLowerCase().startsWith("#f") ||
        windowBg.toLowerCase().startsWith("#e")));

  const effectiveBg =
    theme === "light" ? "#F5F5F7" : theme === "dark" ? "#111113" : windowBg;
  const effectiveText =
    theme === "light" ? "#18181B" : theme === "dark" ? "#E7E7EA" : textColor;

  const borderSubtle = isLight
    ? "rgba(24, 24, 27, 0.1)"
    : "rgba(255, 255, 255, 0.08)";
  const surfaceMuted = isLight
    ? "rgba(24, 24, 27, 0.06)"
    : "rgba(255, 255, 255, 0.055)";
  const textMuted = isLight
    ? "rgba(24, 24, 27, 0.5)"
    : "rgba(231, 231, 234, 0.48)";

  const goTo = React.useCallback(
    (nextIdx: number, dir?: number) => {
      const len = safePages.length;
      if (len === 0) return;
      let target = nextIdx;
      if (loop) {
        target = ((nextIdx % len) + len) % len;
      } else {
        target = Math.max(0, Math.min(len - 1, nextIdx));
      }
      if (target === index && !dir) return;
      setDirection(dir ?? (target >= index ? 1 : -1));
      setIndex(target);
      setReloadTick((t) => t + 1);
    },
    [index, loop, safePages.length]
  );

  const handleNext = React.useCallback(() => {
    if (!loop && index >= safePages.length - 1) return;
    goTo(index + 1, 1);
  }, [goTo, index, loop, safePages.length]);

  const handlePrev = React.useCallback(() => {
    if (!loop && index <= 0) return;
    goTo(index - 1, -1);
  }, [goTo, index, loop]);

  const handleReload = React.useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  // Autoplay timer
  React.useEffect(() => {
    if (!autoplay || safePages.length <= 1) return;
    if (pauseOnHover && hovered) return;
    if (!loop && index >= safePages.length - 1) return;
    const id = window.setInterval(() => {
      goTo(index + 1, 1);
    }, Math.max(1200, interval));
    return () => window.clearInterval(id);
  }, [autoplay, pauseOnHover, hovered, interval, loop, index, safePages.length, goTo]);

  // Loader bar pulse on navigation/reload
  React.useEffect(() => {
    if (!loader) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const id = window.setTimeout(() => setLoading(false), 620);
    return () => window.clearTimeout(id);
  }, [index, reloadTick, loader]);

  // Typewriter URL effect on navigation/reload
  React.useEffect(() => {
    if (!typing) {
      setTypedChars(fullUrl.length);
      return;
    }
    setTypedChars(0);
    let current = 0;
    const stepMs = Math.max(14, Math.min(34, Math.round(420 / Math.max(1, fullUrl.length))));
    const id = window.setInterval(() => {
      current += 1;
      setTypedChars(current);
      if (current >= fullUrl.length) {
        window.clearInterval(id);
      }
    }, stepMs);
    return () => window.clearInterval(id);
  }, [fullUrl, typing, reloadTick]);

  const visibleUrl = typing ? fullUrl.slice(0, typedChars) : fullUrl;
  const { host, path } = splitUrl(visibleUrl);

  const outerPad =
    frame === "inset" ? "p-2.5 sm:p-3 pt-0 sm:pt-0" : frame === "bordered" ? "p-1.5 pt-0" : "p-0";
  const innerRadius =
    frame === "inset" ? Math.max(4, radius - 6) : frame === "bordered" ? Math.max(2, radius - 4) : 0;

  const variants = {
    blur: {
      initial: { opacity: 0, filter: "blur(12px)", scale: 1.02 },
      animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
      exit: { opacity: 0, filter: "blur(10px)", scale: 0.99 },
    },
    slide: {
      initial: (d: number) => ({ opacity: 0, x: d > 0 ? 48 : -48 }),
      animate: { opacity: 1, x: 0 },
      exit: (d: number) => ({ opacity: 0, x: d > 0 ? -48 : 48 }),
    },
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    scale: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 1.04 },
    },
  }[transition];

  const renderDots = () => {
    if (dots === "none") return null;
    const colors =
      dots === "traffic"
        ? ["#FF5F57", "#FEBC2E", "#28C840"]
        : isLight
          ? ["rgba(24,24,27,0.22)", "rgba(24,24,27,0.18)", "rgba(24,24,27,0.14)"]
          : ["rgba(255,255,255,0.24)", "rgba(255,255,255,0.18)", "rgba(255,255,255,0.14)"];
    return (
      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
        {colors.map((c, i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full transition-colors"
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      data-preset={preset}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative w-full overflow-hidden select-none shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]",
        className
      )}
      style={{
        backgroundColor: effectiveBg,
        color: effectiveText,
        borderRadius: `${radius}px`,
        border: `1px solid ${borderSubtle}`,
      }}
    >
      {/* Top Tabs Strip (when chrome === "tabs") */}
      {chrome === "tabs" && (
        <div
          className="flex items-center gap-2 px-3 pt-2.5 pb-1 border-b overflow-x-auto no-scrollbar"
          style={{ borderColor: borderSubtle }}
        >
          {renderDots()}
          <div className="flex items-center gap-1 ml-1">
            {safePages.map((p, i) => {
              const active = i === index;
              return (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => goTo(i)}
                  className="px-3 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? surfaceMuted : "transparent",
                    color: active ? effectiveText : textMuted,
                    borderBottom: active ? `1.5px solid ${accent}` : "1.5px solid transparent",
                  }}
                >
                  {p.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Chrome Toolbar */}
      <div
        className={cn(
          "relative flex items-center justify-between gap-3 px-3.5",
          chrome === "tall" ? "h-13" : "h-10"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          {chrome !== "tabs" && renderDots()}
          {controls && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous page"
                disabled={!loop && index === 0}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition-colors"
                style={{ color: textMuted }}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next page"
                disabled={!loop && index === safePages.length - 1}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition-colors"
                style={{ color: textMuted }}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Address Bar */}
        <div
          className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium tracking-tight min-w-0 max-w-[300px] w-full"
          style={{
            backgroundColor: surfaceMuted,
            border: `1px solid ${borderSubtle}`,
          }}
        >
          <Lock className="h-2.5 w-2.5 shrink-0" style={{ color: textMuted }} />
          <span className="truncate font-mono">
            <span style={{ color: effectiveText }}>{host}</span>
            <span style={{ color: textMuted }}>{path}</span>
            {typing && typedChars < fullUrl.length && (
              <span
                className="inline-block w-[1.5px] h-3 ml-0.5 align-middle animate-pulse"
                style={{ backgroundColor: accent }}
              />
            )}
          </span>
        </div>

        <div className="flex items-center justify-end gap-1.5 min-w-[44px]">
          {controls && (
            <button
              type="button"
              onClick={handleReload}
              aria-label="Reload page"
              className="p-1 rounded hover:bg-white/10 transition-colors"
              style={{ color: textMuted }}
            >
              <RotateCw
                className={cn("h-3.5 w-3.5 transition-transform duration-500", loading && "rotate-180")}
              />
            </button>
          )}
        </div>

        {/* Loader Sweep */}
        {loader && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
            <motion.div
              key={`${index}-${reloadTick}`}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: loading ? 0.85 : 1, opacity: loading ? 1 : 0 }}
              transition={{ duration: loading ? 0.45 : 0.25, ease: "easeOut" }}
              className="h-full w-full origin-left"
              style={{ backgroundColor: accent }}
            />
          </div>
        )}
      </div>

      {/* Viewport */}
      <div className={outerPad}>
        <div
          className="relative w-full overflow-hidden bg-black/40"
          style={{
            aspectRatio: String(aspect),
            borderRadius: `${innerRadius}px`,
            border: frame !== "flush" ? `1px solid ${borderSubtle}` : undefined,
          }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${activePage.url}-${reloadTick}`}
              custom={direction}
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <motion.img
                src={activePage.image}
                alt={activePage.title}
                draggable={false}
                animate={
                  scroll
                    ? { y: ["0%", "-12%", "0%"] }
                    : { y: "0%" }
                }
                transition={
                  scroll
                    ? {
                        duration: Math.max(4, interval / 1000),
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                    : { duration: 0.3 }
                }
                className={cn(
                  "w-full object-cover select-none",
                  scroll ? "h-[116%]" : "h-full"
                )}
              />
            </motion.div>
          </AnimatePresence>

          {/* Subtle bottom page dots indicator when multiple pages */}
          {safePages.length > 1 && controls && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/10">
              {safePages.map((p, i) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${p.title}`}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? 16 : 6,
                    backgroundColor: i === index ? accent : "rgba(255,255,255,0.35)",
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BrowserWindow;
