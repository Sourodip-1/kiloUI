"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Terminal,
  Copy,
  Check,
  ArrowUpRight,
  Crosshair,
  Waves,
  Type,
  LayoutGrid,
  Droplets,
  ChevronDown,
  Grid2x2,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ContourTide } from "@/registry/ui/contour-tide";
import { OrbitalHorizon, OrbitalHorizonPreset } from "@/registry/ui/orbital-horizon";
import { ArcList, ArcListTransition } from "@/registry/ui/arc-list";
import { CircularGallery } from "@/registry/ui/circular-gallery";
import { SpotlightIrisHero, SpotlightLensShape } from "@/registry/ui/spotlight-iris-hero";
import { ReadingMorphCard } from "@/registry/ui/reading-morph-card";
import { OptionWheel } from "@/registry/ui/option-wheel";
import { KiloTuckFooter } from "@/components/kilo-tuck-footer";
import { VectorKiloLogo } from "@/components/vector-icons";
import { useAppShell } from "@/components/app-shell";
import { McpLandingSection } from "@/components/mcp-landing-section";
import { LandingDesignSystemsSection } from "@/components/landing-design-systems-section";
import { LandingPlatformBento } from "@/components/landing-platform-bento";
import { SteppingWatermarkStats } from "@/components/stepping-watermark-stats";
import { AshGlowNavbar } from "@/registry/ui/ash-glow-navbar";

function LogJsonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logjson-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path
        d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"
        stroke="url(#logjson-logo-grad)"
      />
      <path
        d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"
        stroke="url(#logjson-logo-grad)"
      />
    </svg>
  );
}

interface ProductItem {
  name: string;
  domain: string;
  href: string;
  desc: string;
  badge: string;
  imageSrc?: string;
  renderLogo?: () => React.ReactNode;
  accentColor: string;
  containerBg?: string;
}

const ECOSYSTEM_PRODUCTS: ProductItem[] = [
  {
    name: "postpipe",
    domain: "postpipe.in",
    href: "https://postpipe.in",
    desc: "Multi-channel form backend, database integration & auth orchestration.",
    badge: "Platform",
    imageSrc: "/postpipe.png",
    containerBg: "bg-white p-0.5",
    accentColor: "#5CA904",
  },
  {
    name: "kontext",
    domain: "kontext.postpipe.in",
    href: "https://kontext.postpipe.in",
    desc: "Autonomous persistent project memory engine for AI coding agents & MCP.",
    badge: "AI Memory",
    imageSrc: "/Kontext-light.svg",
    containerBg: "bg-white p-1",
    accentColor: "#38bdf8",
  },
  {
    name: "logJson",
    domain: "logjson.postpipe.in",
    href: "https://logjson.postpipe.in/",
    desc: "High-velocity structured JSON logging & live telemetry explorer.",
    badge: "Telemetry",
    renderLogo: () => <LogJsonIcon className="h-4 w-4" />,
    containerBg: "bg-zinc-950 border border-zinc-800 p-0.5",
    accentColor: "#a855f7",
  },
  {
    name: "Dev Portfolio",
    domain: "sourodip.me",
    href: "https://sourodip.me",
    desc: "Interactive UI systems, creative engineering & shaders by Sourodip.",
    badge: "Creator",
    imageSrc: "/sourodip.webp",
    containerBg: "bg-zinc-800",
    accentColor: "#f59e0b",
  },
];

function GitHubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

const WHEEL_ITEMS = [
  "Orbital Horizon",
  "Arc List",
  "Circular Gallery",
  "Spotlight Iris",
  "Reading Morph",
];

export function ClassicLanding() {
  const { showToast } = useAppShell();
  const [copiedCli, setCopiedCli] = React.useState(false);
  const [productsOpen, setProductsOpen] = React.useState(false);
  const productsTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const navRowRef = React.useRef<HTMLDivElement>(null);
  const [collapsedIslandWidth, setCollapsedIslandWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    const el = navRowRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width) + 2; // +2px for 1px left/right border
      setCollapsedIslandWidth((prev) => (prev === next ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    return () => {
      if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!productsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [productsOpen]);

  const handleProductsEnter = () => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    setProductsOpen(true);
  };

  const handleProductsLeave = (delay = 160) => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    productsTimeoutRef.current = setTimeout(() => {
      setProductsOpen(false);
    }, delay);
  };

  const handleOtherNavEnter = () => {
    if (productsOpen) handleProductsLeave(140);
  };
  const [copiedStageCli, setCopiedStageCli] = React.useState(false);

  // Sticky Scroll Pinned Section Ref & Active Index
  const showcaseSectionRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  // Stage component states
  const [orbitalPreset, setOrbitalPreset] = React.useState<OrbitalHorizonPreset>("Dawn");
  const [arcTransition, setArcTransition] = React.useState<ArcListTransition>("blur");
  const [galleryMode, setGalleryMode] = React.useState<"compact" | "wide" | "static">("compact");
  const [irisLensShape, setIrisLensShape] = React.useState<SpotlightLensShape>("circle");

  // Track scroll position to compute sticky scroll progress
  React.useEffect(() => {
    const handleScroll = () => {
      if (showcaseSectionRef.current) {
        const rect = showcaseSectionRef.current.getBoundingClientRect();
        const totalDist = showcaseSectionRef.current.offsetHeight - window.innerHeight;
        if (totalDist > 0) {
          const scrolledDist = -rect.top;
          const progress = Math.max(0, Math.min(1, scrolledDist / totalDist));

          // Map progress directly to the 5 components (0 to 4)
          const count = WHEEL_ITEMS.length;
          const computedIndex = Math.min(
            count - 1,
            Math.max(0, Math.floor(progress * count * 0.9999))
          );
          setActiveIndex(computedIndex);
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCli(true);
      showToast("Copied command to clipboard");
      setTimeout(() => setCopiedCli(false), 2000);
    } catch {
      showToast("Failed to copy");
    }
  };

  const handleCopyStageCli = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStageCli(true);
      showToast("Copied installation command");
      setTimeout(() => setCopiedStageCli(false), 2000);
    } catch {
      showToast("Failed to copy");
    }
  };

  // Smooth scroll to an item when clicked on the wheel
  const scrollToItem = (index: number) => {
    if (!showcaseSectionRef.current) return;
    const rect = showcaseSectionRef.current.getBoundingClientRect();
    const currentScroll = window.scrollY;
    const sectionTop = currentScroll + rect.top;
    const totalDist = showcaseSectionRef.current.offsetHeight - window.innerHeight;
    const count = WHEEL_ITEMS.length;
    const targetProgress = (index + 0.45) / count;
    const targetScroll = sectionTop + targetProgress * totalDist;
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  // Active component metadata
  const currentMeta = React.useMemo(() => {
    switch (activeIndex) {
      case 0:
        return {
          title: "Orbital Horizon",
          category: "Backgrounds & Shaders",
          slug: "orbital-horizon",
          tag: "WebGL2 • Atmospheric Shader",
          command: "npx @kilo-ui/cli add orbital-horizon",
          desc: "Orbital planetary horizon shader with volumetric atmosphere, aurora, and starfield.",
          icon: Waves,
        };
      case 1:
        return {
          title: "Arc List",
          category: "Media & Layout",
          slug: "arc-list",
          tag: "Curved Inertia • Image Sync",
          command: "npx @kilo-ui/cli add arc-list",
          desc: "Curved arc list of titles with sweeping highlight, wheel/drag inertia, and blurred image preview.",
          icon: Type,
        };
      case 2:
        return {
          title: "Circular Gallery",
          category: "Media & Layout",
          slug: "circular-gallery",
          tag: "Radial Physics • Lightbox",
          command: "npx @kilo-ui/cli add circular-gallery",
          desc: "Interactive circular ring image gallery with drag-to-spin inertia and modal lightbox.",
          icon: Droplets,
        };
      case 3:
        return {
          title: "Spotlight Iris Hero",
          category: "Heroes",
          slug: "spotlight-iris-hero",
          tag: "240Hz Loupe • X-Ray Reveal",
          command: "npx @kilo-ui/cli add spotlight-iris-hero",
          desc: "Magnetic X-ray optical loupe hero with hold-to-flood reveal and spring tracking.",
          icon: Crosshair,
        };
      case 4:
      default:
        return {
          title: "Reading Morph Card",
          category: "Data Display",
          slug: "reading-morph-card",
          tag: "Dual-Face • Spring Morph",
          command: "npx @kilo-ui/cli add reading-morph-card",
          desc: "Dual-face book card that morphs between a dark full-bleed cover and a light scene carousel.",
          icon: LayoutGrid,
        };
    }
  }, [activeIndex]);

  return (
    <div className="min-h-screen bg-[#070709] text-white selection:bg-[var(--accent-green)] selection:text-black">
      {/* 1. Rounded Dark Ash Expanding Island Navbar (Borderless, Overhead Dark Blurry Glow) */}
      <AshGlowNavbar
        variant="command"
        edges="rounded"
        glowColor="#070709"
        glowHeight={132}
        glowIntensity={1.08}
        ashSurface="#191a1d"
        maxWidthClassName="max-w-7xl"
        ariaLabel="Primary navigation"
        brand={
          <Link prefetch={false}
            href="/"
            className="flex items-center gap-2.5 group cursor-pointer"
            aria-label="kilo/ui Home"
          >
            <VectorKiloLogo kColor="#f4f4f2" className="h-6 w-6 sm:h-7 sm:w-7" />
            <div className="font-mono text-base sm:text-lg font-bold tracking-tight text-[#f4f4f2] flex items-center">
              <span>kilo</span>
              <span className="text-[var(--accent-green)]">/</span>
              <span>ui</span>
            </div>
            <span className="hidden sm:inline-flex items-center ml-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#191a1d] text-zinc-200 border border-[#2d3036] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
              v1.55.0
            </span>
          </Link>
        }
        centerSlot={
          /* Single morphing island: hugs nav links when collapsed and expands downward ONLY on Products hover/click */
          <div
            onMouseLeave={() => handleProductsLeave(160)}
            style={
              collapsedIslandWidth
                ? { width: productsOpen ? Math.max(collapsedIslandWidth, 520) : collapsedIslandWidth }
                : undefined
            }
            className={cn(
              "relative flex flex-col items-center border border-[#2d3036] bg-[#191a1d] overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_18px_46px_-12px_rgba(0,0,0,0.92)] transition-[width,border-radius] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              productsOpen ? "rounded-[22px]" : "rounded-[21px]",
              !collapsedIslandWidth && (productsOpen ? "w-[520px]" : "w-fit")
            )}
          >
            {/* Constant top link bar centered optically inside the island */}
            <div
              ref={navRowRef}
              className="inline-flex w-max h-[42px] items-center justify-center gap-0.5 px-1.5 text-xs font-sans font-medium text-zinc-300 whitespace-nowrap shrink-0"
            >
              <Link prefetch={false}
                href="/overview"
                onMouseEnter={handleOtherNavEnter}
                className="px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors whitespace-nowrap"
              >
                Overview
              </Link>
              <Link prefetch={false}
                href="/components"
                onMouseEnter={handleOtherNavEnter}
                className="px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors whitespace-nowrap"
              >
                Components
              </Link>
              <Link prefetch={false}
                href="/design-systems"
                onMouseEnter={handleOtherNavEnter}
                className="px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors whitespace-nowrap"
              >
                Systems
              </Link>
              <Link prefetch={false}
                href="/icons"
                onMouseEnter={handleOtherNavEnter}
                className="px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors whitespace-nowrap"
              >
                Icons
              </Link>

              <button
                type="button"
                onMouseEnter={handleProductsEnter}
                onClick={() => setProductsOpen((prev) => !prev)}
                className={cn(
                  "px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors flex items-center gap-1 cursor-pointer select-none whitespace-nowrap",
                  productsOpen && "bg-[#26282d] text-[#f4f4f2]"
                )}
                aria-expanded={productsOpen}
                aria-controls="island-products-panel"
              >
                <span>Products</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-200",
                    productsOpen ? "rotate-180 text-[var(--accent-green)]" : "opacity-60"
                  )}
                />
              </button>

              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={handleOtherNavEnter}
                className="px-3 py-1.5 rounded-full hover:bg-[#26282d] hover:text-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2] transition-colors flex items-center gap-1 whitespace-nowrap"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>
            </div>

            {/* Expandable interior panel — part of the SAME continuous island (no detached second box) */}
            <div
              id="island-products-panel"
              aria-hidden={!productsOpen}
              onMouseEnter={() => {
                if (productsOpen) handleProductsEnter();
              }}
              className={cn(
                "w-full grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                productsOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
              )}
            >
              <div className={cn("overflow-hidden min-w-0", !collapsedIslandWidth && !productsOpen && "w-0")}>
                <div className="w-[518px] mx-auto border-t border-[#2d3036] px-4 pt-3.5 pb-4">
                  <div className="flex items-center justify-between pb-3 px-0.5 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5 text-zinc-200 font-semibold">
                      <Grid2x2 className="h-3.5 w-3.5 text-[var(--accent-green)]" aria-hidden="true" />
                      <span>Ecosystem & Products</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 uppercase tracking-wider">Engineered by Sourodip</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {ECOSYSTEM_PRODUCTS.map((prod) => (
                      <a
                        key={prod.name}
                        href={prod.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={productsOpen ? 0 : -1}
                        className="group flex flex-col justify-between p-3 rounded-xl border border-[#2a2c31] bg-[#141517] hover:bg-[#24262b] hover:border-[#3e4148] transition-colors duration-150 cursor-pointer text-left"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className={cn(
                                  "h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border border-[#32353b] overflow-hidden",
                                  prod.containerBg || "bg-[#111214]"
                                )}
                              >
                                {prod.imageSrc ? (
                                  <img
                                    src={prod.imageSrc}
                                    alt={prod.name}
                                    className={cn(
                                      "h-full w-full",
                                      prod.name === "Dev Portfolio" ? "object-cover" : "object-contain"
                                    )}
                                    loading="lazy"
                                  />
                                ) : prod.renderLogo ? (
                                  prod.renderLogo()
                                ) : null}
                              </div>
                              <span className="font-mono text-xs font-bold text-[#f4f4f2] group-hover:text-[var(--accent-green)] transition-colors">
                                {prod.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-medium bg-[#191a1d] text-zinc-300 border border-[#2d3036]">
                                {prod.badge}
                              </span>
                              <ArrowUpRight className="h-3 w-3 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                            </div>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">
                            {prod.desc}
                          </p>
                        </div>

                        <div className="pt-2 font-mono text-[10px] text-zinc-400 group-hover:text-zinc-200 transition-colors flex items-center justify-between">
                          <span>{prod.domain}</span>
                          <span className="text-[var(--accent-green)] opacity-0 group-hover:opacity-100 transition-opacity">Visit →</span>
                        </div>
                      </a>
                    ))}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#2d3036] px-0.5 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span>Part of the kilo/ui software family</span>
                    <a
                      href="https://sourodip.me"
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={productsOpen ? 0 : -1}
                      className="text-zinc-300 hover:text-[var(--accent-green)] transition-colors"
                    >
                      sourodip.me ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        rightSlot={
          <>
            <a
              href="https://github.com/Sourodip-1/kiloUI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-full border border-[#2d3036] bg-[#191a1d] hover:bg-[#26282d] hover:border-[#3e4148] text-xs font-sans font-medium text-zinc-200 transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_22px_-8px_rgba(0,0,0,0.85)] whitespace-nowrap"
              title="Star on GitHub"
            >
              <GitHubIcon className="h-3.5 w-3.5 text-zinc-200" />
              <span className="hidden lg:inline">Star on GitHub</span>
              <span className="lg:hidden">GitHub</span>
            </a>

            <Link prefetch={false}
              href="/overview"
              className="inline-flex items-center h-[40px] p-[3px] rounded-full bg-[var(--accent-green)] cursor-pointer hover:brightness-110 transition-all active:scale-[0.98] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.85)] whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-1.5 pl-3.5 pr-2.5 text-[#090a0c] text-xs font-sans font-bold tracking-tight">
                <span>Browse</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center h-full px-2.5 rounded-r-full rounded-l-[5px] bg-white text-[#0c0d0f] text-[11px] font-mono font-bold border-l border-dashed border-black/20">
                UI
              </span>
            </Link>
          </>
        }
        mobileMenuContent={
          <div className="space-y-3 font-sans text-xs">
            <div className="grid grid-cols-2 gap-1.5">
              <Link prefetch={false}
                href="/overview"
                className="px-3.5 py-2 rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:bg-[#26282d] text-center"
              >
                Overview
              </Link>
              <Link prefetch={false}
                href="/components"
                className="px-3.5 py-2 rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:bg-[#26282d] text-center"
              >
                Components
              </Link>
              <Link prefetch={false}
                href="/design-systems"
                className="px-3.5 py-2 rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:bg-[#26282d] text-center"
              >
                Design Systems
              </Link>
              <Link prefetch={false}
                href="/icons"
                className="px-3.5 py-2 rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:bg-[#26282d] text-center"
              >
                Icons
              </Link>
              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 px-3.5 py-2 rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:bg-[#26282d] flex items-center justify-center gap-1"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
            <div className="pt-2 border-t border-[#2d3036] space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 px-1">
                Ecosystem
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ECOSYSTEM_PRODUCTS.map((prod) => (
                  <a
                    key={prod.name}
                    href={prod.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl border border-[#2a2c31] bg-[#1b1c1f] text-zinc-200 hover:bg-[#26282d] flex items-center justify-between"
                  >
                    <span className="truncate">{prod.name}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
            <Link prefetch={false}
              href="/overview"
              className="flex items-center justify-center gap-2 w-full h-9 rounded-full bg-[#f4f4f2] text-[#0c0d0f] font-semibold"
            >
              <span>Browse Components</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {/* 2. Hero Section: Contour Tide Background */}
      <section className="relative w-full min-h-[92vh] sm:min-h-screen flex flex-col justify-center items-center overflow-hidden">
        <ContourTide
          preset="silver"
          backgroundColor="#070709"
          waterColor="#a8a8be"
          crestColor="#ffffff"
          density={0.95}
          particleSize={0.95}
          waveHeight={0.65}
          choppiness={0.55}
          speed={0.75}
          horizon={0.20}
          fog={0.55}
          glow={0.45}
          swell={1.15}
          swellRadius={0.95}
          clickRipples={true}
          interactive={true}
          className="relative w-full min-h-[92vh] sm:min-h-screen flex flex-col justify-center items-center pt-24 pb-20 overflow-hidden"
        >
          {/* Hero Foreground Content */}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-7 pointer-events-none">
            <div className="space-y-4 flex flex-col items-center">
              {/* Version 1.55.0 Release Pill */}
              <Link prefetch={false}
                href="/overview"
                className="group inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 backdrop-blur-md shadow-2xs pointer-events-auto transition-all duration-200"
              >
                <span className="font-mono text-[11px] font-semibold text-[var(--accent-green)]">
                  v1.55.0
                </span>
                <span className="h-3 w-[1px] bg-white/20" />
                <span className="text-xs text-zinc-300 font-sans tracking-tight group-hover:text-white transition-colors">
                  250+ Components · 88 Design Systems · MCP Ready
                </span>
                <ArrowRight className="h-3 w-3 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-150" />
              </Link>

              <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white uppercase font-sans leading-[1.06]">
                Precision UI Primitives For Modern React
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed font-normal">
                Copy-paste components, real company design systems, vector icons, mobile primitives, and an MCP server engineered for speed. Strict TypeScript, zero external bloat.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 pointer-events-auto">
              <Link prefetch={false}
                href="/overview"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all shadow-md cursor-pointer"
              >
                <span>Explore Components</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link prefetch={false}
                href="/design-systems"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 text-sm font-medium backdrop-blur-sm active:scale-[0.98] transition-all cursor-pointer shadow-md"
              >
                <Palette className="h-4 w-4 text-[var(--accent-green)]" />
                <span>Design Systems</span>
              </Link>

              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 text-sm font-medium backdrop-blur-sm active:scale-[0.98] transition-all cursor-pointer shadow-md"
              >
                <GitHubIcon className="h-4 w-4 text-zinc-300" />
                <span>Star on GitHub</span>
              </a>
            </div>

            {/* General NPX Command Box */}
            <div className="pt-2 flex flex-col items-center justify-center gap-2 pointer-events-auto">
              <div className="inline-flex h-11 items-center gap-2.5 px-5 rounded-full bg-black/80 border border-zinc-800 backdrop-blur-md font-mono text-xs text-zinc-300 shadow-xl">
                <Terminal className="h-3.5 w-3.5 text-[var(--accent-green)]" />
                <span className="text-zinc-600 select-none">$</span>
                <span className="text-white font-medium">npx @kilo-ui/cli init</span>
                <button
                  type="button"
                  onClick={() => handleCopy("npx @kilo-ui/cli init")}
                  className="ml-2 p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title="Copy installation command"
                  aria-label="Copy installation command"
                >
                  {copiedCli ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="text-[11px] font-mono text-zinc-500">
                Interactive CLI drops source code directly into your repository.
              </p>
            </div>
          </div>
        </ContourTide>
      </section>

      {/* 3. Section Divider: Black Colour Blur Transition */}
      <div
        className="relative w-full h-24 sm:h-32 -mt-12 sm:-mt-16 z-20 pointer-events-none flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-[#070709]/75 to-[#070709]"
          style={{
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 75%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 75%)",
          }}
        />
      </div>

      {/* 4. Monumental Stepping-Up Scale Watermark Band */}
      <SteppingWatermarkStats variant="monumental" />

      {/* 5. Complete Platform Bento (Everything Inside Kilo UI) */}
      <LandingPlatformBento />

      {/* 6. Scroll-Driven Interactive Showcase (Sticky Lock: Pins firmly through 5 Components, then continues down) */}
      <section
        ref={showcaseSectionRef}
        className="relative w-full z-20"
        style={{ height: "480vh" }}
      >
        {/* Sticky Pinned Viewport Container with explicit inline style */}
        <div
          className="w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-16 sm:pt-20 pb-8 overflow-visible select-none"
          style={{
            position: "sticky",
            top: 0,
            height: "100vh",
          }}
        >
          {/* Unboxed Section Header matching 2nd pic */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 sm:mb-6">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
              Wheel Through The Primitives
            </h2>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
              <span>Scroll page to rotate wheel ({activeIndex + 1}/5)</span>
            </div>
          </div>

          {/* 5-Step Progress Bar Track */}
          <div className="grid grid-cols-5 gap-2 mb-6 sm:mb-8">
            {WHEEL_ITEMS.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => scrollToItem(idx)}
                className="group flex flex-col gap-1 text-left cursor-pointer transition-all"
              >
                <div
                  className={`h-1 w-full rounded-full transition-all duration-300 ${activeIndex === idx
                      ? "bg-[var(--accent-green)]"
                      : activeIndex > idx
                        ? "bg-zinc-600"
                        : "bg-zinc-800"
                    }`}
                />
                <span
                  className={`text-[10px] font-mono tracking-wider transition-colors truncate ${activeIndex === idx
                      ? "text-white font-semibold"
                      : "text-zinc-600 group-hover:text-zinc-400"
                    }`}
                >
                  0{idx + 1} {item}
                </span>
              </button>
            ))}
          </div>

          {/* Master Unboxed Layout: Left (OptionWheel) + Right (Live Floating Preview) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1 max-h-[70vh]">
            {/* LEFT: Typographic OptionWheel directly on page background */}
            <div className="lg:col-span-5 h-[320px] sm:h-[420px] relative flex items-center overflow-visible">
              <OptionWheel
                items={WHEEL_ITEMS}
                value={activeIndex}
                disableWheelCapture={true}
                onItemClick={scrollToItem}
                side="left"
                fontSize={2.9}
                spacing={1.5}
                curve={1.2}
                tilt={7}
                blur={2.2}
                fade={0.34}
                minOpacity={0.08}
                smoothing={180}
                inset={50}
                loop={false}
                draggable={true}
                textColor="#52525b"
                activeColor="#ffffff"
                className="w-full h-full"
              />
            </div>

            {/* RIGHT: Live Component Display (No enclosing outer card box) */}
            <div className="lg:col-span-7 flex flex-col justify-center relative">
              {/* Option 0: Orbital Horizon WebGL Shader */}
              {activeIndex === 0 && (
                <div className="w-full space-y-4 animate-in fade-in duration-300">
                  <div className="relative w-full h-[260px] sm:h-[320px] rounded-2xl overflow-hidden border border-zinc-800/90 shadow-2xl bg-[#050507]">
                    <OrbitalHorizon
                      preset={orbitalPreset}
                      interactive={true}
                      autoAurora={true}
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end text-center p-4">
                      <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-300 bg-black/60 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
                        Atmospheric WebGL2 Horizon • Move Mouse To Orbit
                      </span>
                    </div>
                  </div>

                  {/* Preset Pills Bar */}
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-zinc-500 mr-1">PRESET:</span>
                      {(["Dawn", "Eclipse", "Solaris", "Nebula", "Cryo"] as OrbitalHorizonPreset[]).map(
                        (p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setOrbitalPreset(p)}
                            className={`px-3 py-1 rounded-full text-xs transition-all cursor-pointer ${orbitalPreset === p
                                ? "bg-white text-black font-semibold"
                                : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                              }`}
                          >
                            {p}
                          </button>
                        )
                      )}
                    </div>
                    <Link prefetch={false}
                      href="/components/orbital-horizon"
                      className="inline-flex items-center gap-1 text-white hover:text-[var(--accent-green)] transition-colors shrink-0 ml-2"
                    >
                      <span>Inspect Primitive</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Option 1: Arc List */}
              {activeIndex === 1 && (
                <div className="w-full space-y-4 animate-in fade-in duration-300">
                  <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#0A0A0A] shadow-2xl flex items-center justify-center">
                    <ArcList
                      preset="arc"
                      transition={arcTransition}
                      imageWidth={210}
                      spacing={54}
                      fontSize={22}
                      gap={36}
                      visible={2}
                      wheel={false}
                      autoplay={true}
                      className="h-full py-4 px-6"
                    />
                  </div>

                  {/* Transition Pills Bar */}
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-zinc-500 mr-1">TRANSITION:</span>
                      {(["blur", "fade", "slide", "scale"] as ArcListTransition[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setArcTransition(t)}
                          className={`px-3 py-1 rounded-full text-xs capitalize transition-all cursor-pointer ${arcTransition === t
                              ? "bg-white text-black font-semibold"
                              : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                            }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <Link prefetch={false}
                      href="/components/arc-list"
                      className="inline-flex items-center gap-1 text-white hover:text-[var(--accent-green)] transition-colors shrink-0 ml-2"
                    >
                      <span>Inspect Primitive</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Option 2: Circular Gallery */}
              {activeIndex === 2 && (
                <div className="w-full space-y-4 animate-in fade-in duration-300">
                  <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#0d0e11] shadow-2xl">
                    <CircularGallery
                      radiusPercent={galleryMode === "wide" ? 36 : 22}
                      itemWidth={galleryMode === "wide" ? 130 : 115}
                      itemHeight={galleryMode === "wide" ? 170 : 150}
                      autoSpin={galleryMode === "static" ? 0 : galleryMode === "wide" ? 12 : 6}
                      enableDrag={true}
                      enableLightbox={false}
                      className="h-full min-h-0"
                    />
                  </div>

                  {/* Mode Switcher */}
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-500 mr-1">MODE:</span>
                      {(["compact", "wide", "static"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setGalleryMode(m)}
                          className={`px-3 py-1 rounded-full text-xs capitalize transition-all cursor-pointer ${galleryMode === m
                              ? "bg-white text-black font-semibold"
                              : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                            }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <Link prefetch={false}
                      href="/components/circular-gallery"
                      className="inline-flex items-center gap-1 text-white hover:text-[var(--accent-green)] transition-colors shrink-0 ml-2"
                    >
                      <span>Inspect Primitive</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Option 3: Spotlight Iris Hero */}
              {activeIndex === 3 && (
                <div className="w-full space-y-4 animate-in fade-in duration-300">
                  <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-zinc-800/90 shadow-2xl">
                    <SpotlightIrisHero
                      height={340}
                      lensShape={irisLensShape}
                      lensRadius={105}
                      palette="monochrome-xray"
                      showNav={false}
                    />
                  </div>

                  {/* Lens Shape Selector */}
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-500 mr-1">LENS:</span>
                      {(["circle", "squircle", "pill"] as SpotlightLensShape[]).map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => setIrisLensShape(shape)}
                          className={`px-3 py-1 rounded-full text-xs capitalize transition-all cursor-pointer ${irisLensShape === shape
                              ? "bg-white text-black font-semibold"
                              : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                            }`}
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                    <Link prefetch={false}
                      href="/components/spotlight-iris-hero"
                      className="inline-flex items-center gap-1 text-white hover:text-[var(--accent-green)] transition-colors shrink-0 ml-2"
                    >
                      <span>Inspect Primitive</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Option 4: Reading Morph Card */}
              {activeIndex === 4 && (
                <div className="w-full space-y-4 animate-in fade-in duration-300">
                  <div className="w-full h-[280px] sm:h-[340px] rounded-2xl border border-zinc-800/90 bg-[#0d0e11] flex items-center justify-center overflow-hidden shadow-2xl">
                    <div className="scale-[0.55] sm:scale-[0.58] origin-center">
                      <ReadingMorphCard />
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <span className="text-zinc-500">HOVER OR TAP CARD TO MORPH</span>
                    <Link prefetch={false}
                      href="/components/reading-morph-card"
                      className="inline-flex items-center gap-1 text-white hover:text-[var(--accent-green)] transition-colors"
                    >
                      <span>Inspect Primitive</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Quick CLI Copy Bar */}
              <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">{currentMeta.desc}</span>
                <button
                  type="button"
                  onClick={() => handleCopyStageCli(currentMeta.command)}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer shrink-0 ml-4"
                  title="Copy command"
                >
                  <Terminal className="h-3 w-3 text-zinc-500" />
                  <span>{currentMeta.command}</span>
                  {copiedStageCli ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 text-zinc-500" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Real Company Design Systems Hub */}
      <LandingDesignSystemsSection />

      {/* 8. AI Agent Integration (MCP Server) */}
      <McpLandingSection />

      {/* 9. Quickstart 3-Step Continuous Pipeline */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-800/80">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-zinc-500">
              <span>{"// QUICKSTART"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              Install and Deploy
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-zinc-400">
            <span className="rounded-full border border-zinc-800 bg-zinc-950/70 px-2.5 py-1">0 KB runtime</span>
            <span className="rounded-full border border-zinc-800 bg-zinc-950/70 px-2.5 py-1">Strict TypeScript</span>
            <span className="rounded-full border border-zinc-800 bg-zinc-950/70 px-2.5 py-1">Tailwind v4</span>
          </div>
        </div>

        <div className="border border-zinc-800/80 rounded-2xl bg-zinc-950/40 p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-zinc-300 font-bold">01 // INIT</span>
                <span className="text-zinc-500">Setup Tokens</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Initialize your project with Tailwind utilities and theme primitives.
              </p>
              <div className="p-3 rounded-lg bg-black/60 border border-zinc-800 font-mono text-xs text-zinc-300 flex items-center justify-between">
                <code>npx @kilo-ui/cli init</code>
                <button
                  type="button"
                  onClick={() => handleCopy("npx @kilo-ui/cli init")}
                  className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  title="Copy"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-zinc-300 font-bold">02 // ADD</span>
                <span className="text-zinc-500">Target Cursor</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Pull component source code straight into your components folder.
              </p>
              <div className="p-3 rounded-lg bg-black/60 border border-zinc-800 font-mono text-xs text-zinc-300 flex items-center justify-between">
                <code>npx @kilo-ui/cli add target-cursor</code>
                <button
                  type="button"
                  onClick={() => handleCopy("npx @kilo-ui/cli add target-cursor")}
                  className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  title="Copy"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-zinc-300 font-bold">03 // SHIP</span>
                <span className="text-zinc-500">Direct Import</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                Import and render directly in your page with zero configuration.
              </p>
              <div className="p-3 rounded-lg bg-black/60 border border-zinc-800 font-mono text-xs text-zinc-300 flex items-center justify-between">
                <code>import TargetCursor from ...</code>
                <button
                  type="button"
                  onClick={() => handleCopy('import TargetCursor from "@/components/ui/target-cursor";')}
                  className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  title="Copy"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer: Clean Dark Theme (Zero Whitish Glow) */}
      <KiloTuckFooter />
    </div>
  );
}

export default ClassicLanding;
