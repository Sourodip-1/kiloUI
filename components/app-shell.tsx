"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import {
  Search,
  Moon,
  Sun,
  Monitor,
  Menu,
  Check,
  X,
  ExternalLink,
  ChevronRight,
  Code,
  Terminal,
  Heart,
  Trash2,
  Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/sidebar";
import { AiryBreadcrumbs, AiryBreadcrumbItem } from "@/components/airy-breadcrumbs";
import dynamic from "next/dynamic";
const KiloTuckFooter = dynamic(
  () => import("@/components/kilo-tuck-footer").then((m) => m.KiloTuckFooter),
  {
    ssr: false,
    loading: () => <div className="mt-auto shrink-0 min-h-[280px]" aria-hidden="true" />,
  }
);
import { SlidingHighlightContainer } from "@/components/sliding-highlight";
import {
  VectorKiloLogo,
  VectorComponentIcon,
  VectorGithubIcon,
} from "@/components/vector-icons";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { KiloSplash } from "@/components/kilo-splash";
import { SmartSearchModal } from "@/components/smart-search-modal";
import { PostCopyPrompt } from "@/components/post-copy-prompt";
import { AshTopGlow } from "@/registry/ui/ash-glow-navbar";
import { notifyComponentCopied } from "@/lib/mcp-onboarding";

type ThemeMode = "dark" | "light" | "system";
export type AccentColor = "green" | "violet" | "blue" | "amber" | "rose" | "cyan";

export const ACCENT_PALETTES: { id: AccentColor; name: string; hex: string; lightHex: string }[] = [
  { id: "green", name: "Lime Green", hex: "#5CA904", lightHex: "#5CA904" },
  { id: "violet", name: "Violet", hex: "#a78bfa", lightHex: "#6d28d9" },
  { id: "blue", name: "Cobalt Blue", hex: "#60a5fa", lightHex: "#1d4ed8" },
  { id: "amber", name: "Amber Gold", hex: "#fbbf24", lightHex: "#b45309" },
  { id: "rose", name: "Rose", hex: "#fb7185", lightHex: "#be123c" },
  { id: "cyan", name: "Teal Cyan", hex: "#2dd4bf", lightHex: "#0f766e" },
];

interface AppShellContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  showToast: (message: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  favorites: string[];
  isFavorited: (name: string) => boolean;
  toggleFavorite: (name: string, title?: string) => void;
  clearFavorites: () => void;
  likedDrawerOpen: boolean;
  setLikedDrawerOpen: (open: boolean) => void;
  triggerSplash: (targetRoute: string, customLabel?: string) => void;
  isSplashActive: boolean;
}

const AppShellContext = React.createContext<AppShellContextType | null>(null);

export function useAppShell() {
  const context = React.useContext(AppShellContext);
  if (!context) {
    throw new Error("useAppShell must be used within an <AppShell />");
  }
  return context;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [theme, setTheme] = React.useState<ThemeMode>("dark");
  const [accent, setAccent] = React.useState<AccentColor>("green");
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState<boolean>(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [searchOpen, setSearchOpen] = React.useState<boolean>(false);
  const [favorites, setFavorites] = React.useState<string[]>([]);
  const [likedDrawerOpen, setLikedDrawerOpen] = React.useState<boolean>(false);
  const [likedFilterQuery, setLikedFilterQuery] = React.useState<string>("");

  const showToast = React.useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 2500);
  }, []);

  // Apply theme to DOM and localStorage on explicit user action
  const applyTheme = React.useCallback((newTheme: ThemeMode) => {
    const root = document.documentElement;
    try {
      localStorage.setItem("kilo-theme", newTheme);
    } catch {
      // ignore
    }

    if (newTheme === "system") {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (systemDark) {
        root.classList.remove("light");
        root.classList.add("dark");
      } else {
        root.classList.add("light");
        root.classList.remove("dark");
      }
    } else if (newTheme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.remove("light");
      root.classList.add("dark");
    }
  }, []);

  const handleSetTheme = React.useCallback(
    (newTheme: ThemeMode) => {
      setTheme(newTheme);
      applyTheme(newTheme);
    },
    [applyTheme]
  );

  const applyAccent = React.useCallback((newAccent: AccentColor) => {
    try {
      localStorage.setItem("kilo-accent", newAccent);
    } catch {
      // ignore
    }
    document.documentElement.setAttribute("data-accent", newAccent);
  }, []);

  const handleSetAccent = React.useCallback(
    (newAccent: AccentColor) => {
      setAccent(newAccent);
      applyAccent(newAccent);
    },
    [applyAccent]
  );

  // Theme & Accent Sync on mount: read saved preference WITHOUT overwriting localStorage
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("kilo-theme") as ThemeMode | null;
      if (saved === "light" || saved === "dark" || saved === "system") {
        setTheme(saved);
        if (saved === "system") {
          const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
          if (systemDark) {
            document.documentElement.classList.remove("light");
            document.documentElement.classList.add("dark");
          } else {
            document.documentElement.classList.add("light");
            document.documentElement.classList.remove("dark");
          }
        }
      } else if (document.documentElement.classList.contains("light")) {
        setTheme("light");
      }

      const savedAccent = localStorage.getItem("kilo-accent") as AccentColor | null;
      if (savedAccent) {
        setAccent(savedAccent);
      }
    } catch {
      // ignore
    }
  }, []);

  // System theme dynamic listener (only active when in system mode)
  React.useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) {
        document.documentElement.classList.remove("light");
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  // Smooth scrolling via Lenis on the main scroll container (no CSS double-smoothing)
  React.useEffect(() => {
    const wrapper = mainScrollRef.current;
    const content = mainScrollContentRef.current;
    if (!wrapper || !content || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      wrapper,
      content,
      autoRaf: true,
      lerp: 0.16,
      smoothWheel: true,
      wheelMultiplier: 1,
      anchors: true,
      allowNestedScroll: false,
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Synchronize favorites with localStorage
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("kiloui_favorites");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
    } catch {
      // ignore
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "kiloui_favorites") {
        try {
          const parsed = e.newValue ? JSON.parse(e.newValue) : [];
          if (Array.isArray(parsed)) setFavorites(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const isFavorited = React.useCallback(
    (name: string) => favorites.includes(name),
    [favorites]
  );

  const toggleFavorite = React.useCallback(
    (name: string, customTitle?: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(name);
        const next = exists ? prev.filter((n) => n !== name) : [...prev, name];
        try {
          localStorage.setItem("kiloui_favorites", JSON.stringify(next));
        } catch {
          // ignore
        }
        if (exists) {
          showToast(`Removed from favorites`);
        } else {
          showToast(customTitle ? `Saved "${customTitle}" to favorites` : "Saved to favorites");
        }
        return next;
      });
    },
    [showToast]
  );

  const clearFavorites = React.useCallback(() => {
    setFavorites([]);
    try {
      localStorage.setItem("kiloui_favorites", JSON.stringify([]));
    } catch {
      // ignore
    }
    showToast("Cleared all favorites");
  }, [showToast]);

  // Global Keyboard Shortcuts (Cmd+K, Cmd+B, Escape)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      }
      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
        if (likedDrawerOpen) setLikedDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, likedDrawerOpen]);

  // Determine active component from pathname
  const activeComponent = pathname?.startsWith("/components/")
    ? pathname.replace("/components/", "")
    : undefined;

  const currentItem = activeComponent ? REGISTRY_META[activeComponent] : null;

  // Liked items resolved from registry
  const likedItems = React.useMemo(() => {
    return favorites
      .map((name) => REGISTRY_META[name])
      .filter((item): item is RegistryItem => Boolean(item));
  }, [favorites]);

  const filteredLikedItems = likedFilterQuery.trim()
    ? likedItems.filter(
        (i) =>
          i.title.toLowerCase().includes(likedFilterQuery.toLowerCase()) ||
          i.name.toLowerCase().includes(likedFilterQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(likedFilterQuery.toLowerCase()) ||
          i.description.toLowerCase().includes(likedFilterQuery.toLowerCase())
      )
    : likedItems;

  // Main content scroll container ref
  const mainScrollRef = React.useRef<HTMLDivElement>(null);
  const mainScrollContentRef = React.useRef<HTMLDivElement>(null);
  const lenisRef = React.useRef<Lenis | null>(null);

  // Splash Screen State & Route Transition Control
  const [splashState, setSplashState] = React.useState<{
    active: boolean;
    isLoading: boolean;
    revealing?: boolean;
    targetLabel?: string;
  } | null>(null);

  const targetRouteRef = React.useRef<string | null>(null);

  const isMainPage = React.useCallback((urlPath: string): boolean => {
    const clean = urlPath.split("?")[0].split("#")[0];
    return (
      clean === "/" ||
      clean === "/overview" ||
      clean === "/components" ||
      clean === "/mobile-primitives" ||
      clean === "/icons" ||
      clean === "/design-systems" ||
      clean === "/mcp" ||
      clean === "/liked"
    );
  }, []);

  const getRouteLabel = React.useCallback((urlPath: string): string => {
    const clean = urlPath.split("?")[0].split("#")[0];
    if (clean === "/overview") return "Overview";
    if (clean === "/components") return "All Components";
    if (clean === "/mobile-primitives") return "Mobile Studio";
    if (clean === "/icons") return "Icon Vault";
    if (clean === "/design-systems" || clean.startsWith("/design-systems/")) return "Design Systems";
    if (clean === "/mcp") return "MCP Connect";
    if (clean === "/liked") return "Favorites";
    return "Precision UI";
  }, []);

  const triggerSplash = React.useCallback(
    (targetRoute: string, customLabel?: string) => {
      const label = customLabel || getRouteLabel(targetRoute);
      targetRouteRef.current = targetRoute.split("?")[0].split("#")[0];
      setSplashState({
        active: true,
        isLoading: true,
        targetLabel: label,
      });
    },
    [getRouteLabel]
  );

  const handleSplashRevealStart = React.useCallback(() => {
    setSplashState((prev) => (prev ? { ...prev, revealing: true } : null));
  }, []);

  const handleSplashComplete = React.useCallback(() => {
    setSplashState(null);
    targetRouteRef.current = null;
  }, []);

  // When pathname changes to the target route, wait for DOM & shaders to mount, then finish loading
  React.useEffect(() => {
    if (splashState?.active && splashState.isLoading) {
      const currentClean = pathname.split("?")[0].split("#")[0];
      if (!targetRouteRef.current || currentClean === targetRouteRef.current) {
        const rafId = requestAnimationFrame(() => {
          setSplashState((prev) => (prev ? { ...prev, isLoading: false } : null));
        });
        return () => cancelAnimationFrame(rafId);
      }
    }
  }, [pathname, splashState?.active, splashState?.isLoading]);

  // Trigger splash for navigation between main pages (subpages use skeleton loading)
  React.useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("//") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.target === "_blank"
      ) {
        return;
      }

      const cleanTarget = href.split("?")[0].split("#")[0];
      const currentClean = pathname.split("?")[0].split("#")[0];

      // Only trigger splash when navigating to a main page!
      // Other pages (e.g. /components/[name]) use skeleton loading.
      if (cleanTarget !== currentClean && isMainPage(cleanTarget)) {
        triggerSplash(cleanTarget);
      }
    };

    window.addEventListener("click", handleGlobalClick, { capture: true });
    return () => window.removeEventListener("click", handleGlobalClick, { capture: true });
  }, [pathname, isMainPage, triggerSplash]);

  // Listen for explicit "kilo:splash" events only (e.g. major platform switch)
  React.useEffect(() => {
    const handleCustomSplash = (e: Event) => {
      const customEvent = e as CustomEvent<{ route: string; label?: string }>;
      if (customEvent.detail?.route) {
        const route = customEvent.detail.route.split("?")[0].split("#")[0];
        // Trigger splash for any main core portal
        if (isMainPage(route)) {
          triggerSplash(route, customEvent.detail.label);
        }
      }
    };
    window.addEventListener("kilo:splash", handleCustomSplash);
    return () => window.removeEventListener("kilo:splash", handleCustomSplash);
  }, [isMainPage, triggerSplash]);

  // Initial page load splash on direct entry to main portal routes only (once per session)
  React.useEffect(() => {
    const currentClean = pathname.split("?")[0].split("#")[0];
    if (isMainPage(currentClean)) {
      try {
        const hasShownInitial = sessionStorage.getItem("kilo_initial_splash_shown");
        if (!hasShownInitial) {
          sessionStorage.setItem("kilo_initial_splash_shown", "true");
          setSplashState({
            active: true,
            isLoading: true,
            targetLabel: getRouteLabel(currentClean),
          });

          const checkReady = () => {
            requestAnimationFrame(() => {
              setSplashState((prev) => (prev ? { ...prev, isLoading: false } : null));
            });
          };

          if (document.readyState === "complete") {
            checkReady();
          } else {
            window.addEventListener("load", checkReady, { once: true });
            return () => window.removeEventListener("load", checkReady);
          }
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [pathname, isMainPage, getRouteLabel]);

  // Reset scroll to top whenever navigating to a different component/route
  React.useEffect(() => {
    const scrollToTop = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else if (mainScrollRef.current) {
        mainScrollRef.current.scrollTop = 0;
      }
      if (typeof window !== "undefined") {
        window.scrollTo(0, 0);
      }
    };
    scrollToTop();
    const raf = requestAnimationFrame(scrollToTop);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <AppShellContext.Provider
      value={{
        theme,
        setTheme: handleSetTheme,
        accent,
        setAccent: handleSetAccent,
        showToast,
        sidebarCollapsed,
        setSidebarCollapsed,
        favorites,
        isFavorited,
        toggleFavorite,
        clearFavorites,
        likedDrawerOpen,
        setLikedDrawerOpen,
        triggerSplash,
        isSplashActive: Boolean(splashState?.active),
      }}
    >
      {/* Global Splash Screen on Page Transitions & Route Loading */}
      {splashState && (
        <KiloSplash
          isLoading={splashState.isLoading}
          targetLabel={splashState.targetLabel}
          onRevealStart={handleSplashRevealStart}
          onComplete={handleSplashComplete}
        />
      )}
      {pathname === "/" || !["/components", "/overview", "/icons", "/design-systems", "/liked", "/login", "/mobile-primitives", "/mcp"].some(r => pathname === r || pathname?.startsWith(r + "/")) ? (
        <div className="min-h-screen w-full bg-[#070709] text-white antialiased font-sans">
          {children}
        </div>
      ) : (
        <div className="h-screen max-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)] antialiased font-sans overflow-hidden">
          {/* Reusable Sidebar */}
          <Sidebar
            collapsed={sidebarCollapsed}
            onCollapsedChange={setSidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            onMobileOpenChange={setMobileMenuOpen}
            activeComponent={activeComponent}
            activeCategory={currentItem?.category}
            theme={theme}
          />

          {/* Main Content Area with dedicated vertical scrolling */}
          <div
            ref={mainScrollRef}
            id="main-scroll-container"
            className="flex-1 h-full overflow-y-auto overflow-x-hidden min-w-0 kilo-main-scrollbar"
          >
            <div ref={mainScrollContentRef} className="flex flex-col min-h-full w-full">
            {/* Top Sticky Header — Borderless Rounded Dark Ash Pills with Overhead Blurry Glow */}
            <header className="sticky top-0 z-[60] relative shrink-0 bg-transparent border-0 px-3 sm:px-6 py-2.5">
              <AshTopGlow
                glowColor={theme === "light" ? "#f8f9fa" : "#090a0a"}
                glowHeight={theme === "light" ? 96 : 120}
                glowIntensity={theme === "light" ? 0.94 : 1.05}
              />
              <div className="relative z-10 mx-auto flex w-full max-w-7xl min-h-9 items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {/* Mobile Menu Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-200 hover:text-[#f4f4f2] hover:bg-[#26282d] hover:border-[#3e4148] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)] lg:hidden cursor-pointer [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:text-[var(--text-primary)] [.light_&]:hover:bg-[var(--surface-secondary)]"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                </button>

                {/* Breadcrumb Navigation */}
                {(() => {
                  const breadcrumbItems: AiryBreadcrumbItem[] = [
                    { label: "kilo/ui", href: "/overview", isBrand: true },
                  ];
                  if (pathname === "/overview") {
                    breadcrumbItems.push({ label: "Overview" });
                  } else if (pathname === "/components") {
                    breadcrumbItems.push({ label: "All Components" });
                  } else if (pathname === "/design-systems") {
                    breadcrumbItems.push({ label: "Design Systems" });
                  } else if (pathname?.startsWith("/design-systems/")) {
                    const dsId = pathname.replace("/design-systems/", "").split("/")[0];
                    breadcrumbItems.push({
                      label: "Design Systems",
                      href: "/design-systems",
                      hideOnMobile: true,
                    });
                    breadcrumbItems.push({
                      label: dsId
                        .split("-")
                        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(" "),
                    });
                  } else if (pathname?.startsWith("/liked")) {
                    breadcrumbItems.push({ label: "Liked Components" });
                  } else if (pathname?.startsWith("/mobile-primitives")) {
                    breadcrumbItems.push({ label: "Mobile Primitives" });
                  } else if (pathname?.startsWith("/mcp")) {
                    breadcrumbItems.push({ label: "MCP Connect" });
                  } else if (pathname?.startsWith("/icons")) {
                    breadcrumbItems.push({ label: "Kilo/Icons" });
                  } else if (pathname?.startsWith("/login")) {
                    breadcrumbItems.push({ label: "Login" });
                  } else if (pathname?.startsWith("/components/") && currentItem) {
                    breadcrumbItems.push({
                      label: currentItem.category,
                      href: `/components?category=${encodeURIComponent(currentItem.category)}`,
                      hideOnMobile: true,
                    });
                    breadcrumbItems.push({ label: currentItem.title });
                  }
                  return (
                    <div data-kilo-breadcrumb="true" className="min-w-0">
                      <AiryBreadcrumbs items={breadcrumbItems} variant="ash-pill" />
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

              {/* Liked Navigation Button */}
              <Link prefetch={false}
                href="/liked"
                className={cn(
                  "relative hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-xs transition-colors cursor-pointer font-sans font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)]",
                  pathname === "/liked"
                    ? "border-[var(--accent-green)] bg-[#26282d] text-[#f4f4f2] [.light_&]:bg-[var(--surface-secondary)] [.light_&]:text-[var(--text-primary)]"
                    : "border-[#2d3036] bg-[#191a1d] text-zinc-300 hover:border-[#3e4148] hover:bg-[#26282d] hover:text-[#f4f4f2] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:border-[var(--border-hover)] [.light_&]:hover:text-[var(--text-primary)]"
                )}
                title="Liked components"
                aria-label="Liked components"
              >
                <Heart
                  className={cn(
                    "h-3.5 w-3.5 transition-colors",
                    favorites.length > 0 || pathname === "/liked"
                      ? "fill-rose-500 text-rose-500"
                      : "text-zinc-300 [.light_&]:text-[var(--text-secondary)]"
                  )}
                />
                <span>Liked</span>
                {favorites.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-rose-500/15 text-rose-400 font-mono text-[10px] font-bold border border-rose-500/30">
                    {favorites.length}
                  </span>
                )}
              </Link>

              <Link prefetch={false}
                href="/liked"
                className={cn(
                  "sm:hidden relative inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  pathname === "/liked"
                    ? "border-[var(--accent-green)] bg-[#26282d] text-[#f4f4f2] [.light_&]:bg-[var(--surface-secondary)] [.light_&]:text-[var(--text-primary)]"
                    : "border-[#2d3036] bg-[#191a1d] text-zinc-300 hover:text-[#f4f4f2] hover:bg-[#26282d] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)]"
                )}
                aria-label="Liked components"
                title="Liked components"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    favorites.length > 0 || pathname === "/liked"
                      ? "fill-rose-500 text-rose-500"
                      : "text-zinc-300 [.light_&]:text-[var(--text-secondary)]"
                  )}
                />
                {favorites.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-1 ring-[#191a1d]" />
                )}
              </Link>

              {/* GitHub Link Button */}
              <a
                href="https://github.com/sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#2d3036] bg-[#191a1d] text-xs text-zinc-300 hover:border-[#3e4148] hover:bg-[#26282d] hover:text-[#f4f4f2] transition-colors cursor-pointer font-sans font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:border-[var(--border-hover)] [.light_&]:hover:text-[var(--text-primary)]"
                title="GitHub (sourodip-1/kiloUI)"
                aria-label="GitHub repository"
              >
                <VectorGithubIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>

              <a
                href="https://github.com/sourodip-1/kiloUI"
                target="_blank"
                rel="noopener noreferrer"
                className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-300 hover:text-[#f4f4f2] hover:bg-[#26282d] cursor-pointer [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)]"
                aria-label="GitHub repository"
                title="GitHub: sourodip-1/kiloUI"
              >
                <VectorGithubIcon className="h-4 w-4" />
              </a>

              {/* Search Trigger Button */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="relative hidden sm:flex items-center gap-2 h-9 w-48 md:w-56 rounded-full border border-[#2d3036] bg-[#131417] pl-3.5 pr-2 text-xs text-zinc-400 hover:border-[#3e4148] hover:text-[#f4f4f2] transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_6px_18px_-8px_rgba(0,0,0,0.85)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-muted)] [.light_&]:hover:border-[var(--border-hover)] [.light_&]:hover:text-[var(--text-primary)]"
              >
                <Search className="h-3.5 w-3.5 text-zinc-400 [.light_&]:text-[var(--text-secondary)]" />
                <span className="truncate font-sans">Search primitives...</span>
                <kbd className="ml-auto pointer-events-none rounded-full border border-[#363a42] bg-[#1e2024] px-1.5 py-0.5 font-mono text-[9px] font-bold text-zinc-300 [.light_&]:border-[var(--border)] [.light_&]:bg-[var(--surface-secondary)] [.light_&]:text-[var(--text-muted)]">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2d3036] bg-[#191a1d] text-zinc-300 hover:text-[#f4f4f2] hover:bg-[#26282d] cursor-pointer [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)] [.light_&]:text-[var(--text-secondary)]"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Dynamic Accent Color Palette Picker */}
              <div
                suppressHydrationWarning
                className="hidden sm:inline-flex h-9 items-center gap-1 rounded-full border border-[#2d3036] bg-[#191a1d] px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)]"
              >
                {ACCENT_PALETTES.map((p) => {
                  const isSelected = accent === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSetAccent(p.id)}
                      className={cn(
                        "h-3.5 w-3.5 rounded-full transition-all cursor-pointer flex items-center justify-center",
                        isSelected
                          ? "ring-1.5 ring-offset-1 ring-[#f4f4f2] ring-offset-[#191a1d] scale-110 [.light_&]:ring-[var(--text-primary)] [.light_&]:ring-offset-[var(--bg-main)]"
                          : "opacity-60 hover:opacity-100 hover:scale-105"
                      )}
                      style={{ backgroundColor: theme === "light" ? p.lightHex : p.hex }}
                      title={`Accent: ${p.name}`}
                      aria-label={`Select ${p.name} accent`}
                    />
                  );
                })}
              </div>

              {/* Theme Switcher: Dark / Light / System with smooth rounded pill glide */}
              <SlidingHighlightContainer
                suppressHydrationWarning
                activeSelector='[data-state="active"]'
                activeKey={theme}
                className="inline-flex h-9 items-center rounded-full border border-[#2d3036] bg-[#191a1d] p-0.5 select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)]"
                pillClassName="bg-[#2a2c31] border border-[#3e4148] rounded-full [.light_&]:bg-[var(--surface-secondary)] [.light_&]:border-[var(--border)]"
              >
                <button
                  type="button"
                  data-hover-item="true"
                  data-state={theme === "dark" ? "active" : "inactive"}
                  onClick={() => handleSetTheme("dark")}
                  className={cn(
                    "group relative z-10 p-1.5 rounded-full transition-colors cursor-pointer",
                    theme === "dark"
                      ? "text-[#f4f4f2] [.light_&]:text-[var(--text-primary)]"
                      : "text-zinc-400 hover:text-[#f4f4f2] [.light_&]:text-[var(--text-muted)] [.light_&]:hover:text-[var(--text-primary)]"
                  )}
                  aria-label="Dark mode"
                  title="Dark mode"
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-hover-item="true"
                  data-state={theme === "light" ? "active" : "inactive"}
                  onClick={() => handleSetTheme("light")}
                  className={cn(
                    "group relative z-10 p-1.5 rounded-full transition-colors cursor-pointer",
                    theme === "light"
                      ? "text-[#f4f4f2] [.light_&]:text-[var(--text-primary)]"
                      : "text-zinc-400 hover:text-[#f4f4f2] [.light_&]:text-[var(--text-muted)] [.light_&]:hover:text-[var(--text-primary)]"
                  )}
                  aria-label="Light mode"
                  title="Light mode"
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-hover-item="true"
                  data-state={theme === "system" ? "active" : "inactive"}
                  onClick={() => handleSetTheme("system")}
                  className={cn(
                    "group relative z-10 p-1.5 rounded-full transition-colors cursor-pointer",
                    theme === "system"
                      ? "text-[#f4f4f2] [.light_&]:text-[var(--text-primary)]"
                      : "text-zinc-400 hover:text-[#f4f4f2] [.light_&]:text-[var(--text-muted)] [.light_&]:hover:text-[var(--text-primary)]"
                  )}
                  aria-label="System mode"
                  title="System mode"
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
              </SlidingHighlightContainer>
              </div>
              </div>
            </header>

          {/* Page Body — settles smoothly upward into place as the splash morphs into the chrome */}
          <main
            className={cn(
              "flex-1 w-full max-w-7xl mx-auto p-3 sm:p-6 lg:p-8 transition-[transform,opacity] duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              splashState && !splashState.revealing
                ? "translate-y-3 opacity-80"
                : splashState?.revealing
                  ? "translate-y-0 opacity-100"
                  : ""
            )}
          >
            {children}
          </main>

          {/* Tuck Pile Footer */}
          <KiloTuckFooter className="mt-auto shrink-0" />
            </div>
        </div>

        {/* Global Smart Search Modal with Tiered Ranking & Live Preview */}
        <SmartSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelect={(item) => {
            setSearchOpen(false);
            router.push(`/components/${item.name}`);
          }}
          onCopyCli={(cmd) => showToast(`Copied "${cmd}"`)}
        />

        {/* Liked Components Slide-Over Drawer Tab */}
        {likedDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
              onClick={() => setLikedDrawerOpen(false)}
            />
            <div className="relative z-50 h-full w-full max-w-md sm:max-w-lg border-l border-[var(--border)] bg-[var(--bg-main)] shadow-2xl flex flex-col animate-in slide-in-from-right duration-250 ease-out">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 bg-[var(--surface-elevated)]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                    <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <span>Liked Components</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)]">
                        {likedItems.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Your saved primitives & components
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Link prefetch={false}
                    href="/liked"
                    onClick={() => setLikedDrawerOpen(false)}
                    className="p-1.5 rounded border border-[var(--border)] bg-[var(--surface-secondary)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors text-xs flex items-center gap-1"
                    title="View full page"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline text-[11px] font-medium font-mono">Full view</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setLikedDrawerOpen(false)}
                    className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                    aria-label="Close drawer"
                    title="Close (ESC)"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Optional Quick Filter if more than 3 liked components */}
              {likedItems.length > 3 && (
                <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--surface-secondary)]/30">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={likedFilterQuery}
                      onChange={(e) => setLikedFilterQuery(e.target.value)}
                      placeholder="Filter liked components..."
                      className="w-full h-7.5 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-green)] transition-colors font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {likedItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                      <Heart className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        No liked components yet
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] max-w-xs leading-relaxed">
                        Click the heart icon on any component to save it here for instant reference and quick CLI installation.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLikedDrawerOpen(false);
                        router.push("/components");
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--accent-green)] hover:text-[var(--accent-green)] text-xs font-mono font-medium text-[var(--text-primary)] transition-all cursor-pointer"
                    >
                      <span>Explore all components</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : filteredLikedItems.length === 0 ? (
                  <div className="p-8 text-center text-xs font-mono text-[var(--text-muted)]">
                    No saved components matching &quot;{likedFilterQuery}&quot;
                  </div>
                ) : (
                  filteredLikedItems.map((item) => (
                    <div
                      key={item.name}
                      onClick={() => {
                        setLikedDrawerOpen(false);
                        router.push(`/components/${item.name}`);
                      }}
                      className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] hover:shadow-md transition-all cursor-pointer group space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <VectorComponentIcon
                            name={item.name}
                            className="h-4 w-4 text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-mono text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors block truncate">
                              {item.title}
                            </span>
                            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                              {item.category}
                            </span>
                          </div>
                        </div>

                        {/* Unlike / Remove Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(item.name, item.title);
                          }}
                          className="p-1 rounded text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                          title="Remove from favorites"
                          aria-label={`Remove ${item.title} from favorites`}
                        >
                          <Heart className="h-3.5 w-3.5 fill-rose-500" />
                        </button>
                      </div>

                      <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-[var(--border)] text-[11px]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(`npx @kilo-ui/cli add ${item.name}`);
                            showToast(`Copied "npx @kilo-ui/cli add ${item.name}"`);
                            notifyComponentCopied(item.title);
                          }}
                          className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors font-mono text-[10px] cursor-pointer"
                          title="Copy install command"
                        >
                          <Terminal className="h-3 w-3" />
                          <span>npx @kilo-ui/cli add {item.name}</span>
                          <Copy className="h-2.5 w-2.5 ml-0.5 opacity-60" />
                        </button>

                        <span className="inline-flex items-center gap-0.5 text-[var(--accent-green)] font-mono text-[10px] group-hover:translate-x-0.5 transition-transform">
                          <span>View</span>
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer */}
              {likedItems.length > 0 && (
                <div className="border-t border-[var(--border)] p-3 bg-[var(--surface-elevated)] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={clearFavorites}
                    className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-rose-500 transition-colors font-mono text-xs cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear all</span>
                  </button>

                  <Link prefetch={false}
                    href="/liked"
                    onClick={() => setLikedDrawerOpen(false)}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-primary)] hover:text-[var(--accent-green)] transition-colors font-medium"
                  >
                    <span>Open full tab page</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Global Floating Toast + Post-Copy GitHub Star & MCP Prompt */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5 pointer-events-none">
          <PostCopyPrompt />
          {toastMessage && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-[var(--accent-green)]/40 bg-[var(--surface-elevated)]/95 px-4 py-2.5 text-xs font-mono text-[var(--text-primary)] shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200">
              <Check className="h-4 w-4 text-[var(--accent-green)] animate-pop" />
              <span>{toastMessage}</span>
            </div>
          )}
        </div>
      </div>
      )}
    </AppShellContext.Provider>
  );
}
