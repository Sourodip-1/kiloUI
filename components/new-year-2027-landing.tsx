"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Grid2x2,
  Hand,
  Palette,
  Snowflake,
  Terminal,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { DriftCanvas, type DriftCanvasHandle } from "@/registry/ui/drift-canvas";
import { AshGlowNavbar } from "@/registry/ui/ash-glow-navbar";
import { OrbitalHorizon } from "@/registry/ui/orbital-horizon";
import { CycleWordText } from "@/registry/ui/cycle-word-text";
import { KineticFlipText } from "@/registry/ui/kinetic-flip-text";
import { WatermarkText } from "@/registry/ui/watermark-text";
import { ContourLineArt, type ContourArtVariant } from "@/registry/ui/contour-navbar";
import { VectorKiloLogo } from "@/components/vector-icons";
import { useAppShell } from "@/components/app-shell";
import { BIG_TECH_OS_SYSTEMS } from "@/lib/design-systems/categories/big-tech-os";
import { DEVTOOLS_INFRA_SYSTEMS } from "@/lib/design-systems/categories/devtools-infra";
import { INDIAN_TECH_SYSTEMS } from "@/lib/design-systems/categories/indian-tech";
import {
  CATEGORY_META,
  type AestheticStyle,
  type DesignSystemPreset,
} from "@/lib/design-systems/types";

const TARGET_2027_MS = new Date(2027, 0, 1, 0, 0, 0).getTime();

function GitHubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

const ECOSYSTEM_PRODUCTS = [
  {
    name: "postpipe",
    domain: "postpipe.in",
    href: "https://postpipe.in",
    desc: "Multi-channel form backend, database integration & auth orchestration.",
    badge: "Platform",
  },
  {
    name: "kontext",
    domain: "kontext.postpipe.in",
    href: "https://kontext.postpipe.in",
    desc: "Autonomous persistent project memory engine for AI coding agents & MCP.",
    badge: "AI Memory",
  },
  {
    name: "logJson",
    domain: "logjson.postpipe.in",
    href: "https://logjson.postpipe.in/",
    desc: "High-velocity structured JSON logging & live telemetry explorer.",
    badge: "Telemetry",
  },
  {
    name: "Dev Portfolio",
    domain: "sourodip.me",
    href: "https://sourodip.me",
    desc: "Interactive UI systems, creative engineering & shaders by Sourodip.",
    badge: "Creator",
  },
] as const;

const LEDGER_STATS = [
  {
    index: "01",
    target: 250,
    suffix: "+",
    label: "Web Components",
    desc: "Copy-paste React, WebGL & physics",
    href: "/components",
    duration: 1200,
  },
  {
    index: "02",
    target: 88,
    suffix: "",
    label: "Design Systems",
    desc: "Real company tokens & agent prompts",
    href: "/design-systems",
    duration: 1050,
  },
  {
    index: "03",
    target: 152,
    suffix: "+",
    label: "Vector Icons",
    desc: "Monoline sets, motion & SVG loaders",
    href: "/icons",
    duration: 1150,
  },
  {
    index: "04",
    target: 42,
    suffix: "+",
    label: "Mobile Primitives",
    desc: "Material 3 & iOS touch patterns",
    href: "/mobile-primitives",
    duration: 950,
  },
] as const;

interface CollectionItem {
  index: string;
  slug: string;
  title: string;
  chips: string[];
  desc: string;
  art: ContourArtVariant;
}

const WINTER_COLLECTION: CollectionItem[] = [
  {
    index: "01",
    slug: "drift-canvas",
    title: "Drift Canvas",
    chips: ["Snow", "Dust · Sand"],
    desc: "WebGL2 granular floor you write in with your finger — displaced berms, slumping and storm resets.",
    art: "peaks",
  },
  {
    index: "02",
    slug: "liquid-glass-card",
    title: "Liquid Glass Card",
    chips: ["Optics", "Spring"],
    desc: "Multi-layer frosted glass with specular rim, refraction, drag and expand physics.",
    art: "waves",
  },
  {
    index: "03",
    slug: "silk-ribbons",
    title: "Silk Ribbons",
    chips: ["WebGL2", "6 palettes"],
    desc: "Cascading satin strata with soft cast shadows and a moving sheen.",
    art: "dune",
  },
  {
    index: "04",
    slug: "contour-navbar",
    title: "Contour Navbar",
    chips: ["Line art", "5 plates"],
    desc: "Editorial drafting navigation with hand-inked architectural survey plates.",
    art: "canyon",
  },
  {
    index: "05",
    slug: "knitted-wool",
    title: "Knitted Wool",
    chips: ["Fiber shader"],
    desc: "Hyperreal braided and stockinette wool with twisted ply micro-fibers.",
    art: "arch",
  },
  {
    index: "06",
    slug: "spatial-scroll-hero",
    title: "Spatial Scroll Hero",
    chips: ["Scroll film"],
    desc: "Scroll-scrubbed cinematic travel hero powered by a WebP frame sequence.",
    art: "peaks",
  },
];

const STYLE_LABELS: Record<AestheticStyle, string> = {
  flat: "Flat",
  bordered: "Bordered",
  elevated: "Elevated",
  "tactile-3d": "Tactile 3D",
  glass: "Glass",
};

const FEATURED_SYSTEM_IDS = [
  "vercel-geist",
  "apple-hig",
  "google-m3",
  "ibm-carbon",
  "github-primer",
  "cred-neopop",
] as const;

const SYSTEM_POOL: Record<string, DesignSystemPreset> = Object.fromEntries(
  [...BIG_TECH_OS_SYSTEMS, ...DEVTOOLS_INFRA_SYSTEMS, ...INDIAN_TECH_SYSTEMS].map((s) => [
    s.id,
    s,
  ])
);

const FEATURED_SYSTEMS: DesignSystemPreset[] = FEATURED_SYSTEM_IDS.map(
  (id) => SYSTEM_POOL[id]
).filter((s): s is DesignSystemPreset => Boolean(s));

const MCP_AGENTS = [
  { id: "claude", name: "Claude", icon: "/images/agents/claude.svg" },
  { id: "devin", name: "Devin", icon: "/images/agents/devin.png" },
  { id: "antigravity", name: "Antigravity", icon: "/images/agents/antigravity.png" },
  { id: "cursor", name: "Cursor", icon: "/images/agents/cursor.png" },
  { id: "vscode", name: "VS Code", icon: "/images/agents/vscode.svg" },
] as const;

const TERMINAL_STEPS = [
  {
    id: "init",
    cmd: "npx @kilo-ui/cli init",
    out: "✓ Tailwind v4 tokens ready",
  },
  {
    id: "add",
    cmd: "npx @kilo-ui/cli add drift-canvas",
    out: "✓ components/ui/drift-canvas.tsx",
  },
] as const;

const STAR_FIELD_BG = [
  "radial-gradient(1px 1px at 40px 30px, rgba(255,255,255,0.65), transparent)",
  "radial-gradient(1px 1px at 130px 110px, rgba(255,255,255,0.45), transparent)",
  "radial-gradient(1.5px 1.5px at 220px 60px, rgba(156,195,230,0.7), transparent)",
  "radial-gradient(1px 1px at 310px 175px, rgba(255,255,255,0.5), transparent)",
  "radial-gradient(1px 1px at 380px 85px, rgba(255,255,255,0.38), transparent)",
  "radial-gradient(1.2px 1.2px at 90px 210px, rgba(255,255,255,0.42), transparent)",
].join(", ");

const noopSubscribe = () => () => undefined;

function subscribeDesktopMQ(cb: () => void) {
  const mq = window.matchMedia("(min-width: 1280px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getDesktopSnapshot() {
  return window.matchMedia("(min-width: 1280px)").matches;
}

function subscribe1s(cb: () => void) {
  const id = window.setInterval(cb, 1000);
  return () => window.clearInterval(id);
}

function getNowSecSnapshot() {
  return Math.floor(Date.now() / 1000);
}

function useStepUp(target: number, active: boolean, durationMs = 1100): number {
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!active || prefersReducedMotion) return;
    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, target, durationMs, prefersReducedMotion]);

  return prefersReducedMotion ? target : value;
}

function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function NewYear2027Landing() {
  const { showToast } = useAppShell();
  const prefersReducedMotion = useReducedMotion();

  const isDesktop = React.useSyncExternalStore(
    subscribeDesktopMQ,
    getDesktopSnapshot,
    () => false
  );
  const hydrated = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const nowSec = React.useSyncExternalStore(subscribe1s, getNowSecSnapshot, () => 0);

  const remaining = nowSec ? Math.max(0, TARGET_2027_MS - nowSec * 1000) : null;
  const isNewYear = remaining === 0;

  const driftRef = React.useRef<DriftCanvasHandle>(null);
  const [storming, setStorming] = React.useState(false);

  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [productsOpen, setProductsOpen] = React.useState(false);
  const [activeAgentIdx, setActiveAgentIdx] = React.useState(0);
  const [statsVisible, setStatsVisible] = React.useState(false);
  const [finaleVisible, setFinaleVisible] = React.useState(false);

  const productsTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRowRef = React.useRef<HTMLDivElement>(null);
  const statsRef = React.useRef<HTMLElement>(null);
  const finaleRef = React.useRef<HTMLDivElement>(null);
  const [collapsedIslandWidth, setCollapsedIslandWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    const el = navRowRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width) + 2;
      setCollapsedIslandWidth((prev) => (prev === next ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStatsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    const el = finaleRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFinaleVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setActiveAgentIdx((prev) => (prev + 1) % MCP_AGENTS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion]);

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

  const webCount = useStepUp(250, statsVisible, 1200);
  const systemsCount = useStepUp(88, statsVisible, 1050);
  const iconsCount = useStepUp(152, statsVisible, 1150);
  const mobileCount = useStepUp(42, statsVisible, 950);
  const statCounts = [webCount, systemsCount, iconsCount, mobileCount];

  const handleProductsEnter = () => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    setProductsOpen(true);
  };

  const handleProductsLeave = (delay = 150) => {
    if (productsTimeoutRef.current) clearTimeout(productsTimeoutRef.current);
    productsTimeoutRef.current = setTimeout(() => setProductsOpen(false), delay);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast("Copied to clipboard");
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      showToast("Failed to copy");
    }
  };

  const activeAgent = MCP_AGENTS[activeAgentIdx];

  // Countdown parts
  let days = 0;
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  if (remaining !== null) {
    const totalSec = Math.floor(remaining / 1000);
    days = Math.floor(totalSec / 86400);
    hours = Math.floor((totalSec % 86400) / 3600);
    minutes = Math.floor((totalSec % 3600) / 60);
    seconds = totalSec % 60;
  }

  return (
    <div
      className="min-h-screen bg-[#f3f6f9] text-[#0a1424] selection:bg-[#0a1424] selection:text-white overflow-x-clip"
      style={
        {
          "--text-primary": "#0a1424",
          "--text-secondary": "#334155",
          "--text-muted": "#64748b",
        } as React.CSSProperties
      }
    >
      {/* NAVBAR: Frosted light expanding island (no top glow canopy so night sections stay crisp) */}
      <AshGlowNavbar
        variant="command"
        edges="rounded"
        showTopGlow={false}
        ashSurface="rgba(255, 255, 255, 0.84)"
        maxWidthClassName="max-w-7xl"
        ariaLabel="Primary navigation"
        className="[&>nav>button]:text-slate-800 [&>nav>button]:hover:text-[#0a1424] [&>nav>button]:border-slate-900/12 [&>nav>button]:backdrop-blur-md [&>div[id]]:bg-white/95 [&>div[id]]:border-slate-900/12 [&>div[id]]:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.2)]"
        brand={
          <Link
            prefetch={false}
            href="/"
            className="inline-flex items-center gap-2.5 h-[40px] px-3.5 rounded-full border border-slate-900/12 bg-white/82 hover:bg-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_8px_20px_-10px_rgba(15,23,42,0.16)] transition-colors cursor-pointer whitespace-nowrap"
            aria-label="kilo/ui Home"
          >
            <VectorKiloLogo kColor="#0a1424" className="h-5 w-5 sm:h-6 sm:w-6" />
            <div className="font-mono text-sm sm:text-base font-bold tracking-tight text-[#0a1424] flex items-center">
              <span>kilo</span>
              <span className="text-[#4a8c00]">/</span>
              <span>ui</span>
            </div>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-900/[0.05] text-slate-700 border border-slate-900/10">
              v1.55.0
            </span>
          </Link>
        }
        centerSlot={
          <div
            onMouseLeave={() => handleProductsLeave(150)}
            style={
              collapsedIslandWidth
                ? {
                    width: productsOpen
                      ? Math.max(collapsedIslandWidth, 500)
                      : collapsedIslandWidth,
                  }
                : undefined
            }
            className={cn(
              "relative flex flex-col items-center border border-slate-900/12 bg-white/80 backdrop-blur-xl overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_14px_34px_-12px_rgba(15,23,42,0.16)] transition-[width,border-radius] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              productsOpen ? "rounded-[22px]" : "rounded-[21px]",
              !collapsedIslandWidth && (productsOpen ? "w-[500px]" : "w-fit")
            )}
          >
            <div
              ref={navRowRef}
              className="inline-flex w-max h-[42px] items-center justify-center gap-0.5 px-1.5 text-xs font-sans font-medium text-slate-700 whitespace-nowrap shrink-0"
            >
              {[
                { label: "Overview", href: "/overview" },
                { label: "Components", href: "/components" },
                { label: "Systems", href: "/design-systems" },
                { label: "Icons", href: "/icons" },
              ].map((link) => (
                <Link
                  key={link.href}
                  prefetch={false}
                  href={link.href}
                  onMouseEnter={() => productsOpen && handleProductsLeave(120)}
                  className="px-3 py-1.5 rounded-full hover:bg-slate-900/[0.06] hover:text-[#0a1424] transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}

              <button
                type="button"
                onMouseEnter={handleProductsEnter}
                onClick={() => setProductsOpen((prev) => !prev)}
                className={cn(
                  "px-3 py-1.5 rounded-full hover:bg-slate-900/[0.06] hover:text-[#0a1424] transition-colors flex items-center gap-1 cursor-pointer select-none whitespace-nowrap",
                  productsOpen && "bg-slate-900/[0.07] text-[#0a1424]"
                )}
                aria-expanded={productsOpen}
              >
                <span>Products</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-200",
                    productsOpen ? "rotate-180 text-[#3f6e9e]" : "opacity-60"
                  )}
                />
              </button>

              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => productsOpen && handleProductsLeave(120)}
                className="px-3 py-1.5 rounded-full hover:bg-slate-900/[0.06] hover:text-[#0a1424] transition-colors flex items-center gap-1 whitespace-nowrap"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>
            </div>

            <div
              aria-hidden={!productsOpen}
              onMouseEnter={() => productsOpen && handleProductsEnter()}
              className={cn(
                "w-full grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                productsOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              )}
            >
              <div className="overflow-hidden min-w-0">
                <div className="w-[498px] mx-auto border-t border-slate-900/10 px-4 pt-3.5 pb-4">
                  <div className="flex items-center justify-between pb-2.5 px-0.5 font-mono text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <Grid2x2 className="h-3.5 w-3.5 text-[#3f6e9e]" />
                      <span>Ecosystem &amp; Products</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500">
                      By Sourodip
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ECOSYSTEM_PRODUCTS.map((prod) => (
                      <a
                        key={prod.name}
                        href={prod.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={productsOpen ? 0 : -1}
                        className="group flex flex-col justify-between p-3 rounded-xl border border-slate-900/10 bg-white/90 hover:bg-white hover:border-slate-900/20 transition-colors text-left"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {prod.name}
                            </span>
                            <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-slate-900" />
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                            {prod.desc}
                          </p>
                        </div>
                        <div className="pt-1.5 font-mono text-[10px] text-slate-500">
                          {prod.domain}
                        </div>
                      </a>
                    ))}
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
              className="inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-full border border-slate-900/12 bg-white/80 hover:bg-white text-xs font-sans font-medium text-slate-800 transition-colors backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_20px_-10px_rgba(15,23,42,0.16)] whitespace-nowrap"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Star on GitHub</span>
              <span className="lg:hidden">GitHub</span>
            </a>

            <Link
              prefetch={false}
              href="/overview"
              className="inline-flex items-center h-[40px] p-[3px] rounded-full bg-[#0a1424] hover:bg-slate-800 transition-all active:scale-[0.98] shadow-[0_10px_24px_-10px_rgba(15,23,42,0.45)] whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-1.5 pl-3.5 pr-2.5 text-white text-xs font-sans font-semibold">
                <span>Browse</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex items-center h-full px-2.5 rounded-r-full rounded-l-[5px] bg-white text-[#0a1424] text-[11px] font-mono font-bold">
                UI
              </span>
            </Link>
          </>
        }
        mobileMenuContent={
          <div className="space-y-3 font-sans text-xs">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "Overview", href: "/overview" },
                { label: "Components", href: "/components" },
                { label: "Design Systems", href: "/design-systems" },
                { label: "Icons", href: "/icons" },
              ].map((l) => (
                <Link
                  key={l.href}
                  prefetch={false}
                  href={l.href}
                  className="px-3.5 py-2 rounded-full border border-slate-900/12 bg-white text-slate-800 text-center"
                >
                  {l.label}
                </Link>
              ))}
            </div>
            <Link
              prefetch={false}
              href="/overview"
              className="flex items-center justify-center gap-2 w-full h-9 rounded-full bg-[#0a1424] text-white font-semibold"
            >
              <span>Browse Components</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {/* S1 HERO: Snow DriftCanvas full-bleed on desktop (2027 right, copy left) + slab on mobile */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#eef2f7,#e3eaf2)] xl:bg-[#e6ecf3] xl:h-[max(700px,100svh)]">
        {/* Desktop full-bleed interactive snow canvas (16:9 cover box keeps 512x288 sim undistorted) */}
        {isDesktop && (
          <div className="absolute inset-0 overflow-hidden [container-type:size]">
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: "max(100cqw, calc(100cqh * 16 / 9))",
                aspectRatio: "16 / 9",
              }}
            >
              <DriftCanvas
                ref={driftRef}
                variant="snow"
                text="2027"
                textXRatio={0.7}
                textYRatio={0.53}
                digitScale={0.6}
                brushSize={14}
                depth={0.88}
                coverThickness={0.79}
                maxDpr={1.25}
                showControls={false}
                onStormChange={setStorming}
                className="h-full w-full"
              />
            </div>
          </div>
        )}

        {/* Directional atmospheric fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#eef2f7]/85 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#f3f6f9]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden xl:block absolute inset-y-0 left-0 w-[60%] bg-[radial-gradient(70%_62%_at_24%_52%,rgba(246,249,252,0.8)_0%,rgba(246,249,252,0.4)_48%,transparent_76%)]"
        />

        {/* Hero Foreground */}
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-5 sm:px-8 pt-28 pb-12 xl:h-full xl:justify-center xl:pt-24 xl:pb-20 pointer-events-none">
          <div className="flex flex-col items-center text-center xl:items-start xl:text-left max-w-[590px] mx-auto xl:mx-0 space-y-6">
            {/* Release Pill */}
            <Link
              prefetch={false}
              href="/overview"
              className="group pointer-events-auto inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full border border-slate-900/12 bg-white/75 hover:bg-white hover:border-slate-900/20 backdrop-blur-md shadow-[0_4px_18px_rgba(15,23,42,0.06)] transition-all max-w-full"
            >
              <span className="font-mono text-[10.5px] sm:text-[11px] font-bold text-[#4a8c00] shrink-0">
                v1.55.0
              </span>
              <span className="h-3 w-px bg-slate-900/15 shrink-0" />
              <span className="text-[10.5px] sm:text-xs text-slate-800 font-sans tracking-tight whitespace-nowrap truncate">
                250+ Components · 88 Design Systems · MCP Ready
              </span>
              <ArrowRight className="h-3 w-3 text-slate-500 group-hover:text-[#0a1424] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            {/* Exact headline, stacked into 3 crisp lines */}
            <h1 className="font-bold uppercase tracking-[-0.045em] leading-[0.9] text-[2.5rem] sm:text-6xl xl:text-[4.4rem] text-[#0a1424]">
              <span className="block">Precision UI</span>
              <span className="block">Primitives For</span>
              <span className="block bg-gradient-to-br from-[#0a1424] via-[#1d3a5f] to-[#5b87b5] bg-clip-text text-transparent">
                Modern React
              </span>
            </h1>

            {/* Exact subtitle */}
            <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed max-w-[500px]">
              Copy-paste components, real company design systems, vector icons, mobile primitives, and an MCP server engineered for speed. Strict TypeScript, zero external bloat.
            </p>

            {/* Exact 3 CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center xl:justify-start gap-2.5 w-full sm:w-auto pointer-events-auto">
              <Link
                prefetch={false}
                href="/overview"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#0a1424] text-white font-semibold text-[13px] hover:bg-slate-800 active:scale-[0.98] transition-all shadow-[0_12px_30px_-10px_rgba(10,20,36,0.38)] cursor-pointer whitespace-nowrap"
              >
                <span>Explore Components</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>

              <Link
                prefetch={false}
                href="/design-systems"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-white/82 hover:bg-white border border-slate-900/12 text-[#0a1424] text-[13px] font-medium backdrop-blur-md active:scale-[0.98] transition-all cursor-pointer shadow-[0_8px_22px_-8px_rgba(15,23,42,0.12)] whitespace-nowrap"
              >
                <Palette className="h-4 w-4 text-[#3f6e9e] shrink-0" />
                <span>Design Systems</span>
              </Link>

              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-white/82 hover:bg-white border border-slate-900/12 text-[#0a1424] text-[13px] font-medium backdrop-blur-md active:scale-[0.98] transition-all cursor-pointer shadow-[0_8px_22px_-8px_rgba(15,23,42,0.12)] whitespace-nowrap"
              >
                <GitHubIcon className="h-4 w-4 text-slate-800 shrink-0" />
                <span>Star on GitHub</span>
              </a>
            </div>

            {/* CLI Command Pill + caption */}
            <div className="flex flex-col items-center xl:items-start gap-2 pt-1 pointer-events-auto">
              <div className="inline-flex h-10 items-center gap-2.5 px-4 sm:px-5 rounded-full bg-white/80 border border-slate-900/12 backdrop-blur-md font-mono text-xs text-slate-700 shadow-[0_8px_22px_-8px_rgba(15,23,42,0.12)]">
                <Terminal className="h-3.5 w-3.5 text-[#3f6e9e]" />
                <span className="text-slate-400 select-none">$</span>
                <span className="text-[#0a1424] font-semibold">npx @kilo-ui/cli init</span>
                <button
                  type="button"
                  onClick={() => handleCopy("npx @kilo-ui/cli init", "hero-cli")}
                  className="ml-1.5 p-1 rounded-full hover:bg-slate-900/10 text-slate-500 hover:text-[#0a1424] transition-colors cursor-pointer"
                  aria-label="Copy installation command"
                >
                  {copiedId === "hero-cli" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-500">
                Interactive CLI drops source code directly into your repository.
              </p>
            </div>
          </div>

          {/* Mobile / Tablet 16:9 interactive snow slab (Clean button hidden) */}
          <div className="xl:hidden mt-10 mx-auto w-full max-w-3xl aspect-video rounded-[28px] overflow-hidden ring-1 ring-slate-900/10 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)] bg-[#dfe6ee] pointer-events-auto">
            {hydrated && !isDesktop && (
              <DriftCanvas
                variant="snow"
                text="2027"
                brushSize={11}
                maxDpr={1.5}
                showClearButton={false}
                controlsClassName="bottom-3 right-3"
                className="h-full w-full"
              />
            )}
          </div>
        </div>

        {/* Desktop bottom bar: drag hint left + Snow Storm pill right (no Clean button) */}
        <div className="hidden xl:flex absolute inset-x-0 bottom-7 z-20 mx-auto max-w-7xl px-8 justify-between items-center pointer-events-none">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-600">
            <Hand className="h-3.5 w-3.5 text-[#3f6e9e]" aria-hidden="true" />
            <span>Drag anywhere on the snow to write your own 2027</span>
          </div>

          <button
            type="button"
            disabled={storming}
            onClick={() => driftRef.current?.storm()}
            className="pointer-events-auto inline-flex items-center gap-2 h-9 px-4 rounded-full border border-slate-900/12 bg-white/80 hover:bg-white text-[#0a1424] text-xs font-semibold backdrop-blur-md shadow-[0_8px_24px_-8px_rgba(15,23,42,0.2)] transition-all cursor-pointer disabled:opacity-60"
          >
            <Snowflake
              className={cn("h-3.5 w-3.5 text-[#3f6e9e]", storming && "animate-spin")}
              aria-hidden="true"
            />
            <span>{storming ? "Sweeping…" : "Snow Storm"}</span>
          </button>
        </div>
      </section>

      {/* S2 FIELD LEDGER (paper) */}
      <section
        ref={statsRef}
        aria-label="Kilo UI platform scale"
        className="relative z-20 w-full border-y border-[#0a1424]/10 bg-[#f3f6f9]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between py-4 border-b border-[#0a1424]/10 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-slate-500">
            <span>{"// Field Ledger · Winter 2027"}</span>
            <span>kilo/ui v1.55.0</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#0a1424]/10">
            {LEDGER_STATS.map((stat, idx) => (
              <Link
                key={stat.label}
                href={stat.href}
                prefetch={false}
                className={cn(
                  "group relative flex flex-col justify-between gap-7 min-w-0 py-10 px-6 transition-colors duration-200 hover:bg-white/70",
                  idx === 1 && "sm:border-l sm:border-[#0a1424]/10 lg:border-l-0",
                  idx >= 2 && "sm:border-t sm:border-[#0a1424]/10 lg:border-t-0",
                  idx === 3 && "sm:border-l sm:border-[#0a1424]/10 lg:border-l-0"
                )}
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span className="group-hover:text-[#0a1424] transition-colors">
                    {stat.index}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#3f6e9e] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <div className="font-sans font-black tracking-[-0.06em] leading-[0.85] tabular-nums text-6xl lg:text-[5.5rem] bg-gradient-to-b from-[#0a1424] to-[#0a1424]/30 bg-clip-text text-transparent select-none">
                  {statCounts[idx]}
                  {stat.suffix}
                </div>

                <div className="space-y-1">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a1424]">
                    {stat.label}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{stat.desc}</p>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] bg-[#3f6e9e] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* S3 WINTER COLLECTION (paper, editorial index) */}
      <section className="relative bg-[#f3f6f9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24 grid xl:grid-cols-12 gap-12">
          {/* Left sticky editorial rail */}
          <div className="xl:col-span-4 xl:sticky xl:top-28 self-start space-y-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">
              {"// The Winter Collection"}
            </div>
            <CycleWordText
              as="h2"
              prefix="Write 2027 in"
              words={["snow", "glass", "silk", "ink", "wool"]}
              suffix=""
              effect="blur"
              highlightStyle="underline"
              accentColor="#3f6e9e"
              secondaryAccentColor="#9cc3e6"
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.04em] leading-[1.06] text-[#0a1424]"
            />
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Six new primitives shipped for the new year — copy-pasted straight into your repo. Strict TypeScript, zero runtime lock-in.
            </p>
            <div className="pt-1">
              <Link
                prefetch={false}
                href="/components"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#0a1424] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                <span>Browse all components</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right editorial index list */}
          <ol className="xl:col-span-8">
            {WINTER_COLLECTION.map((row) => (
              <li key={row.slug} className="border-t border-[#0a1424]/10 last:border-b">
                <Link
                  prefetch={false}
                  href={`/components/${row.slug}`}
                  className="group grid grid-cols-[48px_1fr_auto] items-center gap-5 sm:gap-6 py-6 transition-colors"
                >
                  <span className="font-mono text-xs text-slate-400 group-hover:text-[#0a1424] transition-colors self-start pt-2">
                    {row.index}
                  </span>

                  <div className="min-w-0 space-y-2">
                    <h3
                      className="text-2xl lg:text-[2rem] font-semibold tracking-[-0.03em] text-[#0a1424] transition-transform duration-200 group-hover:translate-x-1.5"
                      style={{ color: "#0a1424" }}
                    >
                      {row.title}
                    </h3>
                    <p
                      className="text-[13px] text-slate-500 leading-relaxed max-w-lg"
                      style={{ color: "#64748b" }}
                    >
                      {row.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {row.chips.map((chip) => (
                        <span
                          key={chip}
                          className="font-mono text-[10px] rounded-full border border-[#0a1424]/12 px-2 py-0.5 text-slate-600"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <ContourLineArt
                      variant={row.art}
                      color="#3f6e9e"
                      className="hidden md:block w-28 h-auto opacity-[0.18] group-hover:opacity-100 transition-opacity duration-300"
                    />
                    <span className="h-11 w-11 rounded-full border border-[#0a1424]/15 grid place-items-center text-[#0a1424] group-hover:bg-[#0a1424] group-hover:text-white group-hover:border-[#0a1424] transition-all">
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-45" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* S4 RIDGE DIVIDER (paper → polar night) */}
      <div className="bg-[#f3f6f9] leading-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="block w-full h-[130px] sm:h-[200px]"
          aria-hidden="true"
        >
          <path
            fill="#070d18"
            fillOpacity="0.25"
            d="M0 160 L120 110 L210 140 L330 70 L450 130 L560 90 L690 150 L820 60 L940 120 L1060 80 L1180 140 L1300 95 L1440 130 L1440 220 L0 220 Z"
          />
          <path
            fill="#070d18"
            fillOpacity="0.55"
            d="M0 180 L140 130 L260 165 L380 105 L520 160 L650 120 L770 175 L900 110 L1030 165 L1160 125 L1290 170 L1440 140 L1440 220 L0 220 Z"
          />
          <path
            fill="#070d18"
            d="M0 200 L160 160 L300 190 L430 150 L580 195 L720 165 L860 200 L1000 160 L1150 195 L1290 170 L1440 190 L1440 220 L0 220 Z"
          />
        </svg>
      </div>

      {/* POLAR NIGHT WRAPPER */}
      <div
        className="relative bg-[#070d18] text-[#e8eef6] overflow-hidden"
        style={
          {
            "--text-primary": "#e8eef6",
            "--text-secondary": "rgba(232,238,246,0.7)",
            "--text-muted": "rgba(232,238,246,0.5)",
          } as React.CSSProperties
        }
      >
        {/* Static CSS starfield */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
          style={{
            backgroundImage: STAR_FIELD_BG,
            backgroundSize: "420px 240px",
          }}
        />

        {/* Soft polar aurora glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[min(900px,100%)] bg-[radial-gradient(closest-side,rgba(91,135,181,0.22),transparent)]"
        />

        {/* S5 DESIGN SYSTEMS (night) */}
        <section className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2 max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9cc3e6]/70">
                {"// 88 Design Systems · 10 Industries"}
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">
                Real Company Design Systems
              </h2>
              <p className="text-sm text-white/60 leading-relaxed">
                88 authentic design systems across 10 industries — live-preview on Kilo UI primitives and copy complete AI agent initialization prompts.
              </p>
            </div>

            <Link
              href="/design-systems"
              prefetch={false}
              className="group inline-flex items-center gap-2 self-start md:self-auto h-10 px-5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-white transition-colors whitespace-nowrap"
            >
              <span>Explore all 88 systems</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURED_SYSTEMS.map((system) => {
              const t = system.tokens.dark;
              const stripColors = [
                t.background,
                t.surface,
                t.primary,
                t.accent,
                t.border,
              ];

              return (
                <Link
                  key={system.id}
                  href={`/design-systems/${system.id}`}
                  prefetch={false}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05] overflow-hidden transition-all"
                >
                  <div
                    className="relative h-28 overflow-hidden p-4 flex flex-col justify-between"
                    style={{
                      backgroundColor: t.background,
                      backgroundImage: `radial-gradient(110% 90% at 100% 0%, color-mix(in oklab, ${t.primary} 24%, transparent), transparent 70%)`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -bottom-2.5 -right-2 font-sans font-black tracking-[-0.05em] leading-none whitespace-nowrap text-[2.65rem] opacity-[0.14] group-hover:opacity-[0.22] transition-opacity"
                      style={{ color: t.foreground }}
                    >
                      {system.company}
                    </span>

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="text-sm font-bold tracking-tight truncate"
                          style={{ color: t.foreground }}
                        >
                          {system.company}
                        </span>
                        {system.tokenStatus === "verified" && (
                          <span
                            title="Verified tokens"
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current/25"
                            style={{ color: t.foreground }}
                          >
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <span
                        className="font-mono text-[10px] opacity-70 shrink-0"
                        style={{ color: t.foreground }}
                      >
                        {STYLE_LABELS[system.shape.style]} · {system.shape.radiusMd}
                      </span>
                    </div>

                    {/* 5-segment token strip */}
                    <div className="absolute inset-x-0 bottom-0 flex h-1.5" aria-hidden="true">
                      {stripColors.map((hex, i) => (
                        <span
                          key={`${system.id}-${i}`}
                          className="flex-1"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="p-4 flex items-end justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[15px] font-semibold tracking-tight text-white truncate">
                        {system.name}
                      </h3>
                      <p className="text-xs text-white/50 truncate">{system.summary}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-white/60 group-hover:text-white transition-colors shrink-0">
                      <span>Preview</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-7">
            {CATEGORY_META.map((cat) => (
              <Link
                key={cat.id}
                href={`/design-systems?category=${cat.id}`}
                prefetch={false}
                className="inline-flex items-center rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-white/60 hover:border-white/25 hover:text-white transition-colors"
              >
                {cat.shortLabel}
              </Link>
            ))}
          </div>
        </section>

        {/* S6 MCP TERMINAL (night) */}
        <section className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-24 border-t border-white/[0.06] grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9cc3e6]/70">
              {"// MCP Server · 6 tools"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-white">
              Your agent already knows kilo/ui.
            </h2>
            <p className="text-sm text-white/60 leading-relaxed max-w-md">
              Connect Claude, Cursor, Devin, Antigravity or VS Code to browse primitives, pull full source and apply design tokens without leaving the editor.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {MCP_AGENTS.map((agent, idx) => {
                const isActive = idx === activeAgentIdx;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setActiveAgentIdx(idx)}
                    className={cn(
                      "inline-flex items-center gap-2 h-9 px-3 rounded-full text-xs font-medium border transition-all cursor-pointer",
                      isActive
                        ? "bg-white text-[#070d18] border-white"
                        : "border-white/10 text-white/70 hover:border-white/25 hover:text-white bg-white/[0.02]"
                    )}
                  >
                    <img
                      src={agent.icon}
                      alt={agent.name}
                      className="h-4 w-4 object-contain"
                    />
                    <span>{agent.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#0b1322] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] overflow-hidden">
              {/* Window chrome */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="font-mono text-[11px] text-white/45">
                  ~/my-app — zsh
                </span>
                <span className="w-10" aria-hidden="true" />
              </div>

              {/* Terminal body */}
              <div className="p-5 sm:p-6 font-mono text-[13px] space-y-5 leading-relaxed">
                {TERMINAL_STEPS.map((step) => (
                  <div key={step.id} className="group space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 truncate">
                        <span className="text-[#9cc3e6]/70 mr-2 select-none">$</span>
                        <span className="text-white">{step.cmd}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(step.cmd, `term-${step.id}`)}
                        aria-label={`Copy ${step.cmd}`}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer shrink-0"
                      >
                        {copiedId === `term-${step.id}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="text-emerald-400/80 pl-4">{step.out}</div>
                  </div>
                ))}

                <div className="group space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 truncate">
                      <span className="text-[#9cc3e6]/70 mr-2 select-none">$</span>
                      <span className="text-white">npx -y @kilo-ui/cli mcp</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("npx -y @kilo-ui/cli mcp", "term-mcp")}
                      aria-label="Copy MCP command"
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer shrink-0"
                    >
                      {copiedId === "term-mcp" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="text-emerald-400/80 pl-4">
                    ✓ MCP connected to {activeAgent.name}
                  </div>
                </div>

                {/* Endpoint row + pulsing caret */}
                <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white/40 text-[11px] uppercase tracking-wider shrink-0">
                      Endpoint
                    </span>
                    <code className="text-[#9cc3e6] text-xs truncate">
                      https://www.kiloui.dev/api/mcp
                    </code>
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-2 bg-white/70 animate-pulse motion-reduce:animate-none shrink-0"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("https://www.kiloui.dev/api/mcp", "mcp-url")}
                    className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-[11px] text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    {copiedId === "mcp-url" ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedId === "mcp-url" ? "Copied" : "Copy URL"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* S7 FINALE (night): lazy aurora + countdown to 2027 */}
        <section className="relative z-10 py-10 sm:py-16">
          <div
            ref={finaleRef}
            className="relative mx-4 sm:mx-6 xl:mx-auto max-w-7xl h-[540px] sm:h-[600px] rounded-[32px] overflow-hidden border border-white/10 bg-[radial-gradient(120%_80%_at_50%_100%,#1d3a5f_0%,#070d18_62%)]"
          >
            {finaleVisible && (
              <OrbitalHorizon
                preset="Cryo"
                interactive={false}
                autoAurora={true}
                className="absolute inset-0 h-full w-full"
              />
            )}

            {/* Readability veil */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_48%,rgba(7,13,24,0.45)_0%,rgba(7,13,24,0.12)_65%,rgba(7,13,24,0.55)_100%)]"
            />

            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 space-y-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9cc3e6]/80">
                {isNewYear ? "// It's 2027" : "// Countdown to 2027"}
              </div>

              {isNewYear ? (
                <div className="space-y-3">
                  <KineticFlipText
                    text="HAPPY NEW YEAR"
                    backText="WELCOME 2027"
                    trigger="auto"
                    axis="x"
                    frontColor="#ffffff"
                    backColor="#9cc3e6"
                    as="h2"
                    className="text-4xl sm:text-7xl font-black tracking-[-0.04em]"
                  />
                  <div className="text-7xl sm:text-9xl font-black tracking-[-0.06em] leading-none text-white/90 tabular-nums">
                    2027
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start justify-center gap-2 sm:gap-4 text-6xl sm:text-8xl font-black tracking-[-0.05em] tabular-nums text-white leading-none">
                    {remaining !== null && days > 0 && (
                      <>
                        <div className="flex flex-col items-center">
                          <span>{pad2(days)}</span>
                          <span className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/50">
                            Days
                          </span>
                        </div>
                        <span className="text-white/40">:</span>
                      </>
                    )}
                    <div className="flex flex-col items-center">
                      <span>{remaining === null ? "--" : pad2(hours)}</span>
                      <span className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/50">
                        Hours
                      </span>
                    </div>
                    <span className="text-white/40">:</span>
                    <div className="flex flex-col items-center">
                      <span>{remaining === null ? "--" : pad2(minutes)}</span>
                      <span className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/50">
                        Minutes
                      </span>
                    </div>
                    <span className="text-white/40">:</span>
                    <div className="flex flex-col items-center">
                      <span>{remaining === null ? "--" : pad2(seconds)}</span>
                      <span className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/50">
                        Seconds
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-white/70 font-sans">
                    Happy New Year from kilo/ui
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  prefetch={false}
                  href="/overview"
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-white text-[#070d18] text-sm font-semibold hover:bg-slate-100 active:scale-[0.98] transition-all"
                >
                  <span>Explore Components</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => handleCopy("npx @kilo-ui/cli init", "finale-cli")}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] backdrop-blur-md text-white font-mono text-xs transition-colors cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5 text-[#9cc3e6]" />
                  <span>npx @kilo-ui/cli init</span>
                  {copiedId === "finale-cli" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-white/60" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* S8 FOOTER (night) */}
        <footer className="relative z-10 border-t border-white/[0.06] mt-8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <Link
                prefetch={false}
                href="/"
                className="inline-flex items-center gap-2.5"
                aria-label="kilo/ui Home"
              >
                <VectorKiloLogo kColor="#e8eef6" className="h-6 w-6" />
                <span className="font-mono text-base font-bold tracking-tight text-[#e8eef6]">
                  kilo<span className="text-[#9cc3e6]">/</span>ui
                </span>
              </Link>

              <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/60">
                <Link prefetch={false} href="/overview" className="hover:text-white transition-colors">
                  Overview
                </Link>
                <Link prefetch={false} href="/components" className="hover:text-white transition-colors">
                  Components
                </Link>
                <Link prefetch={false} href="/design-systems" className="hover:text-white transition-colors">
                  Design Systems
                </Link>
                <Link prefetch={false} href="/icons" className="hover:text-white transition-colors">
                  Icons
                </Link>
                <Link prefetch={false} href="/mcp" className="hover:text-white transition-colors">
                  MCP
                </Link>
                <a
                  href="https://github.com/Sourodip-1/kiloUI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
              </nav>
            </div>

            <WatermarkText
              as="div"
              size="display"
              intensity="subtle"
              className="select-none mt-10"
            >
              kilo/ui 2027
            </WatermarkText>

            <div className="pt-6 mt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-white/40">
              <span>Temporary New Year 2027 edition · v1.55.0</span>
              <a
                href="https://sourodip.me"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Crafted by Sourodip ↗
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default NewYear2027Landing;
