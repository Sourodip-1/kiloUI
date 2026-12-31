"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, X, Menu, Terminal, ChevronsUpDown, ChevronsDownUp, Monitor, Smartphone, Layers, Palette, ArrowUpDown, RefreshCw, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  VectorLayersIcon,
  VectorFolderIcon,
  VectorApiIcon,
  VectorKiloLogo,
  VectorCategoryIcon,
  VectorComponentIcon,
  VectorCubeIcon,
  VectorMobileIcon,
} from "@/components/vector-icons";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { SidebarHoverPreview, HoverState } from "@/components/sidebar-hover-preview";
import { McpSidebarPreview } from "@/components/mcp-sidebar-preview";
import { SlidingHighlightContainer } from "@/components/sliding-highlight";
import { pushPointerSample, shouldHoldPanelIntent } from "@/lib/intent-guard";
import type { PointerSample } from "@/packages/primitives/intent-map";

const NEW_COMPONENTS = new Set<string>([
  "silk-ribbons",
  "kinetic-flip-text",
  "cycle-word-text",
  "spatial-scroll-hero",
  "liquid-glass-card",
  "contour-navbar",
  "drift-canvas",
  "knitted-wool",
  "watermark-text",
  "audio-geometry",
  "optical-budget",
  "intent-map",
  "noise-reveal",
  "wave-reveal",
  "elastic-typing-cursor",
  "particle-forge-cursor",
  "paper-engrave-cursor",
  "ink-bleed-cursor",
  "gravity-drop-cursor",
  "laser-etch-cursor",
  "kinetic-wave-cursor",
  "bracket-caliper-cursor",
  "kinetic-squash-cursor",
  "lineart-typing-cursor",
  "split-flap-cursor",
  "cipher-decode-cursor",
  "tape-label-cursor",
  "echo-ripple-cursor",
  "camera-choreography-hero",
  "equation-synthesis-hero",
  "morph-action-button",
  "morph-product-card",
  "radial-bloom-menu",
  "source-stack",
  "animated-scroll",
  "avatar-group",
  "finance-bento",
  "ash-glow-navbar",
  "noel-snow-auth",
  "subject-depth-stage",
  "neon-script-partners",
  "peel-sticker",
  "ink-stamp",
  "pull-cord",
  "zipper-reveal",
]);

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
  variant?: "scrollable-categories" | "default";
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  activeComponent?: string;
  activeCategory?: string;
  theme?: "dark" | "light" | "system";
  activeVariant?: string;
  activeCategoryParam?: string;
}

interface ComponentVariantsTreeProps {
  comp: RegistryItem;
  isCompActive: boolean;
  activeVariant?: string;
  isCollapsed: boolean;
  isVariantExpanded: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  onMouseEnter: (comp: RegistryItem, e: React.MouseEvent<HTMLElement>, variant: string) => void;
  onMouseLeave: () => void;
  onVariantSelect?: () => void;
}

function ComponentVariantsTree({
  comp,
  isCompActive,
  activeVariant,
  isCollapsed,
  isVariantExpanded,
  onMobileOpenChange,
  onMouseEnter,
  onMouseLeave,
  onVariantSelect,
}: ComponentVariantsTreeProps) {
  const treeRef = React.useRef<HTMLDivElement>(null);
  const effectiveVariant =
    activeVariant ||
    (comp.variants?.includes("default") ? "default" : comp.variants?.[0]);

  const activeVariantIdx = isCompActive
    ? (comp.variants?.findIndex((v) => v === effectiveVariant) ?? -1)
    : -1;

  // Track the exact pixel top position of the active variant item
  const [indicatorTop, setIndicatorTop] = React.useState<number>(() => {
    return activeVariantIdx >= 0 ? activeVariantIdx * 28 + 4 : 4;
  });

  const updatePosition = React.useCallback(() => {
    if (!treeRef.current || activeVariantIdx === -1) return;
    const activeEl = treeRef.current.querySelector<HTMLElement>(
      `[data-variant-idx="${activeVariantIdx}"]`
    );
    if (activeEl) {
      setIndicatorTop(activeEl.offsetTop);
    } else {
      setIndicatorTop(activeVariantIdx * 28 + 4);
    }
  }, [activeVariantIdx]);

  React.useEffect(() => {
    updatePosition();
    const timer = setTimeout(updatePosition, 50);
    window.addEventListener("resize", updatePosition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
    };
  }, [updatePosition, isVariantExpanded]);

  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
        !isCollapsed && isVariantExpanded
          ? "grid-rows-[1fr] opacity-100"
          : "grid-rows-[0fr] opacity-0 pointer-events-none"
      )}
    >
      <div className="overflow-hidden">
        <div ref={treeRef} className="relative ml-3.5 pl-3 pt-1 pb-1 space-y-1">
          {/* Animated active vertical trunk line (grows / reduces smoothly with natural spring physics) */}
          <span
            aria-hidden="true"
            className={cn(
              "absolute left-0 -top-1 w-px bg-[var(--accent-green)] z-10 pointer-events-none transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[height]",
              activeVariantIdx !== -1 ? "opacity-100" : "opacity-0"
            )}
            style={{
              height: `${Math.max(0, indicatorTop + 4)}px`,
            }}
          />

          {/* Animated active curved branch elbow (smoothly glides up / down to the selected variant) */}
          <span
            aria-hidden="true"
            className={cn(
              "absolute left-0 top-0 w-3 h-3.5 border-l border-b rounded-bl-[6px] border-[var(--accent-green)] z-20 pointer-events-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
              activeVariantIdx !== -1 ? "opacity-100" : "opacity-0"
            )}
            style={{
              transform: `translate3d(0, ${indicatorTop}px, 0)`,
            }}
          />

          {/* Base tree items and subtle static gray background lines */}
          {comp.variants?.map((variant, idx) => {
            const isThisVariantActive = activeVariantIdx !== -1 && idx === activeVariantIdx;
            const isLast = idx === (comp.variants?.length ?? 1) - 1;

            return (
              <div
                key={variant}
                data-variant-idx={idx}
                className="relative flex items-center h-6"
              >
                {/* Static top gray connector to parent for the first item */}
                {idx === 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-3 -top-1 h-1 w-px bg-[var(--border)] pointer-events-none"
                  />
                )}

                {/* Static base gray curved branch */}
                <span
                  aria-hidden="true"
                  className="absolute -left-3 top-0 w-3 h-3.5 border-l border-b rounded-bl-[6px] border-[var(--border)] pointer-events-none"
                />

                {/* Static base gray spine to subsequent siblings */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-3 top-3.5 bottom-[-4px] w-px bg-[var(--border)] pointer-events-none"
                  />
                )}

                <Link
                  href={`/components/${comp.name}?variant=${variant}`}
                  prefetch={false}
                  data-hover-item="true"
                  onClick={() => {
                    onMobileOpenChange?.(false);
                    onVariantSelect?.();
                  }}
                  onMouseEnter={(e) => onMouseEnter(comp, e, variant)}
                  onMouseLeave={onMouseLeave}
                  className={cn(
                    "group/v relative z-10 flex items-center gap-2 w-full px-2 py-1 rounded text-xs font-sans tracking-normal transition-colors duration-150 text-left",
                    isThisVariantActive
                      ? "bg-[var(--surface-secondary)] text-[var(--accent-green)] font-medium border border-[var(--border)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-normal border border-transparent"
                  )}
                  title={`${comp.title} (${variant} variant)`}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-all duration-300 shrink-0",
                      isThisVariantActive
                        ? "bg-[var(--accent-green)] scale-110"
                        : "bg-[var(--text-muted)]/50 group-hover/v:bg-[var(--text-primary)]"
                    )}
                  />
                  <span className="truncate">{variant}</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SidebarRailGlyph({
  direction,
  className,
}: {
  direction: "collapse" | "expand";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="3" />
      <line x1="5.75" y1="2.75" x2="5.75" y2="13.25" />
      {direction === "collapse" ? (
        <path
          d="M11 6.25L9.25 8L11 9.75"
          className="transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/toggle:-translate-x-[1px]"
        />
      ) : (
        <path
          d="M9.25 6.25L11 8L9.25 9.75"
          className="transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/brand:translate-x-[1px]"
        />
      )}
    </svg>
  );
}

function SidebarBase({
  className,
  collapsed = false,
  onCollapsedChange,
  mobileOpen = false,
  onMobileOpenChange,
  activeComponent,
  activeCategory,
  theme = "dark",
  activeVariant,
  activeCategoryParam,
  variant = "default",
  ...props
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [internalCollapsed, setInternalCollapsed] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const [logoHovered, setLogoHovered] = React.useState(false);
  const [toggleTooltip, setToggleTooltip] = React.useState<{
    label: string;
    top: number;
    left: number;
    placement: "right" | "bottom";
  } | null>(null);
  const isCollapsed = collapsed !== undefined ? collapsed : internalCollapsed;

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    setLogoHovered(false);
    setToggleTooltip(null);
  }, [isCollapsed]);

  const showToggleTooltip = React.useCallback(
    (
      e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>,
      label: string,
      placement: "right" | "bottom"
    ) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setToggleTooltip(
        placement === "right"
          ? { label, top: rect.top + rect.height / 2, left: rect.right + 10, placement }
          : { label, top: rect.bottom + 8, left: rect.left + rect.width / 2, placement }
      );
    },
    []
  );

  const handleToggleCollapse = () => {
    setLogoHovered(false);
    setToggleTooltip(null);
    setStuckCategory(null);
    const next = !isCollapsed;
    setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const registryItems = Object.values(REGISTRY_META);
  const categories = Array.from(new Set(registryItems.map((item) => item.category)));
  const webCategories = categories.filter((c) => c !== "Mobile App");
  const mobileItems = registryItems.filter((i) => i.category === "Mobile App");
  const webItemsCount = registryItems.filter((i) => i.category !== "Mobile App").length;

  const MOBILE_CATEGORIES = [
    "Actions",
    "Forms & Inputs",
    "Navigation",
    "Overlays",
    "Data Display",
  ] as const;

  type MobileCategory = typeof MOBILE_CATEGORIES[number];

  const MOBILE_ITEM_CATEGORY_MAP: Record<string, MobileCategory> = {
    // Actions (8)
    "m3-button": "Actions",
    "m3-fab": "Actions",
    "m3-segmented-button": "Actions",
    "m3-icon-button": "Actions",
    "floating-action-dock": "Actions",
    "haptic-stepper": "Actions",
    "mobile-haptic-stepper": "Actions",
    "booking-action-bar": "Actions",
    "booking-bar": "Actions",

    // Forms & Inputs (11)
    "m3-text-field": "Forms & Inputs",
    "m3-search-bar": "Forms & Inputs",
    "m3-switch": "Forms & Inputs",
    "m3-checkbox": "Forms & Inputs",
    "m3-radio": "Forms & Inputs",
    "m3-slider": "Forms & Inputs",
    "m3-chip": "Forms & Inputs",
    "biometric-scanner": "Forms & Inputs",
    "otp-input": "Forms & Inputs",
    "m3-otp-input": "Forms & Inputs",
    "mobile-numeric-keypad": "Forms & Inputs",
    "numeric-keypad": "Forms & Inputs",

    // Navigation (6)
    "m3-navigation-bar": "Navigation",
    "m3-top-app-bar": "Navigation",
    "m3-navigation-drawer": "Navigation",
    "m3-tabs": "Navigation",
    "thumb-segment-controller": "Navigation",
    "curated-filter-bar": "Navigation",
    "filter-bar": "Navigation",

    // Overlays (7)
    "mobile-bottom-sheet": "Overlays",
    "m3-dialog": "Overlays",
    "swipe-action-card": "Overlays",
    "pull-to-refresh": "Overlays",
    "dynamic-island": "Overlays",
    "dynamic-island-banner": "Overlays",
    "mobile-action-sheet": "Overlays",
    "action-sheet": "Overlays",
    "mobile-rating-sheet": "Overlays",
    "rating-sheet": "Overlays",

    // Data Display (10)
    "m3-card": "Data Display",
    "m3-list": "Data Display",
    "m3-badge": "Data Display",
    "m3-progress-indicator": "Data Display",
    "m3-snackbar": "Data Display",
    "shaped-image-card": "Data Display",
    "3d-depth-carousel": "Data Display",
    "depth-carousel": "Data Display",
    "specs-grid-card": "Data Display",
    "villa-specs": "Data Display",
    "host-trust-card": "Data Display",
    "host-card": "Data Display",
    "phone-mockup": "Data Display",
    "device-frame": "Data Display",
  };

  const MOBILE_CATEGORY_PARAM_MAP: Record<string, string> = {
    "Actions": "actions",
    "Forms & Inputs": "forms",
    "Navigation": "navigation",
    "Overlays": "overlays",
    "Data Display": "data-display",
  };

  const [activePlatform, setActivePlatform] = React.useState<"web" | "mobile">("web");
  const [currentMobileCategory, setCurrentMobileCategory] = React.useState<string | undefined>(activeCategoryParam);

  React.useEffect(() => {
    if (activeCategoryParam) {
      setCurrentMobileCategory(activeCategoryParam);
    }
  }, [activeCategoryParam]);

  React.useEffect(() => {
    const handleSetMobileCat = (e: Event) => {
      const detail = (e as CustomEvent<{ category: string }>).detail;
      if (detail?.category) {
        setCurrentMobileCategory(detail.category);
      }
    };
    window.addEventListener("kilo:set-mobile-category", handleSetMobileCat);
    return () => window.removeEventListener("kilo:set-mobile-category", handleSetMobileCat);
  }, []);

  const handlePlatformChange = (platform: "web" | "mobile") => {
    setActivePlatform(platform);
    setIsNavCompact(false);
    setStuckCategory(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("kilo:splash", {
          detail: {
            route: platform === "mobile" ? "/mobile-primitives" : "/components",
            label: platform === "mobile" ? "Mobile Studio" : "All Components",
          },
        })
      );
    }
    if (platform === "mobile") {
      router.push("/mobile-primitives");
      onMobileOpenChange?.(false);
    } else {
      router.push("/components");
      onMobileOpenChange?.(false);
    }
  };

  React.useEffect(() => {
    if (
      pathname === "/mobile-primitives" ||
      pathname?.startsWith("/mobile-primitives") ||
      (activeComponent && REGISTRY_META[activeComponent]?.category === "Mobile App")
    ) {
      setActivePlatform("mobile");
    } else if (
      pathname === "/components" ||
      (activeComponent && REGISTRY_META[activeComponent]?.category !== "Mobile App")
    ) {
      setActivePlatform("web");
    }
  }, [pathname, activeComponent]);

  const [expandedCategories, setExpandedCategories] = React.useState<Record<string, boolean>>({
    Heroes: true,
    Actions: true,
    "Forms & Inputs": true,
    Overlays: true,
    "Data Display": true,
    Navigation: true,
    "Media & Layout": true,
    "Backgrounds & Shaders": true,
    Cursors: true,
    "Typing Cursor": true,
    Labs: true,
  });

  const [expandedMobileCategories, setExpandedMobileCategories] = React.useState<Record<string, boolean>>({
    Actions: true,
    "Forms & Inputs": true,
    Navigation: true,
    Overlays: true,
    "Data Display": true,
  });

  const [expandedVariants, setExpandedVariants] = React.useState<Record<string, boolean>>({});

  // Automatically expand variant tree & parent category when activeComponent is selected
  React.useEffect(() => {
    if (activeComponent) {
      setExpandedVariants((prev) => ({
        ...prev,
        [activeComponent]: true,
      }));
      const mobileCat = MOBILE_ITEM_CATEGORY_MAP[activeComponent];
      if (mobileCat) {
        setExpandedMobileCategories((prev) => ({
          ...prev,
          [mobileCat]: true,
        }));
      }
    }
  }, [activeComponent]);

  const toggleComponentVariants = (compName: string) => {
    setExpandedVariants((prev) => ({
      ...prev,
      [compName]: !prev[compName],
    }));
  };

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  const toggleMobileCategory = (cat: string) => {
    setExpandedMobileCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  const expandAllCategories = () => {
    const next: Record<string, boolean> = {};
    webCategories.forEach((cat) => {
      next[cat] = true;
    });
    setExpandedCategories(next);
  };

  const collapseAllCategories = () => {
    const next: Record<string, boolean> = {};
    webCategories.forEach((cat) => {
      next[cat] = false;
    });
    setExpandedCategories(next);
  };

  const isAllCollapsed = webCategories.every((cat) => !expandedCategories[cat]);

  const handleToggleAllCategories = () => {
    if (isAllCollapsed) {
      expandAllCategories();
    } else {
      collapseAllCategories();
    }
  };

  const expandAllMobileCategories = () => {
    const next: Record<string, boolean> = {};
    MOBILE_CATEGORIES.forEach((cat) => {
      next[cat] = true;
    });
    setExpandedMobileCategories(next);
  };

  const collapseAllMobileCategories = () => {
    const next: Record<string, boolean> = {};
    MOBILE_CATEGORIES.forEach((cat) => {
      next[cat] = false;
    });
    setExpandedMobileCategories(next);
  };

  const isAllMobileCollapsed = MOBILE_CATEGORIES.every((cat) => !expandedMobileCategories[cat]);

  const handleToggleAllMobileCategories = () => {
    if (isAllMobileCollapsed) {
      expandAllMobileCategories();
    } else {
      collapseAllMobileCategories();
    }
  };

  // Hover preview state & intent-map diagonal crossing guard (no guide lines)
  const [hoverState, setHoverState] = React.useState<HoverState | null>(null);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const closeTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const intentSettleRef = React.useRef<NodeJS.Timeout | null>(null);
  const intentHistoryRef = React.useRef<PointerSample[]>([]);
  const previewPanelRef = React.useRef<HTMLDivElement | null>(null);
  const asideRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      if (intentSettleRef.current) clearTimeout(intentSettleRef.current);
    };
  }, []);

  const handleSidebarPointerMove = React.useCallback((e: React.PointerEvent<HTMLElement>) => {
    pushPointerSample(intentHistoryRef.current, e.clientX, e.clientY);
  }, []);

  const handleComponentMouseEnter = (
    compItem: RegistryItem,
    e: React.MouseEvent<HTMLElement>,
    variant?: string
  ) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (intentSettleRef.current) {
      clearTimeout(intentSettleRef.current);
      intentSettleRef.current = null;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const asideRect = asideRef.current?.getBoundingClientRect();
    const sidebarRight = asideRect ? asideRect.right : (isCollapsed ? 56 : 256);
    const centerY = rect.top + rect.height / 2;
    pushPointerSample(intentHistoryRef.current, e.clientX, e.clientY);

    const nextHover: HoverState = {
      item: compItem,
      top: centerY,
      sidebarRight,
      variant,
    };

    if (hoverState) {
      const isSwitchingItem =
        hoverState.item.name !== compItem.name || hoverState.variant !== variant;
      const previewRect = previewPanelRef.current?.getBoundingClientRect();
      if (
        isSwitchingItem &&
        shouldHoldPanelIntent(
          intentHistoryRef.current,
          hoverState.item.name,
          previewRect,
          asideRect,
          { lookaheadMs: 140, reducedMotion: Boolean(prefersReducedMotion) }
        )
      ) {
        // Hold current preview while cursor moves diagonally toward it
        intentSettleRef.current = setTimeout(() => {
          intentSettleRef.current = null;
          setHoverState(nextHover);
        }, 220);
        return;
      }

      setHoverState(nextHover);
      return;
    }

    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setHoverState(nextHover);
    }, 110);
  };

  const handleComponentMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (intentSettleRef.current) {
      clearTimeout(intentSettleRef.current);
      intentSettleRef.current = null;
    }
    closeTimeoutRef.current = setTimeout(() => {
      setHoverState(null);
    }, 160);
  };

  const handleMouseEnterPreview = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (intentSettleRef.current) {
      clearTimeout(intentSettleRef.current);
      intentSettleRef.current = null;
    }
  };

  const handleMouseLeavePreview = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setHoverState(null);
    }, 160);
  };

  const isOverview = pathname === "/overview";
  const isAllComponents = pathname === "/components";
  const isIcons = pathname === "/icons" || pathname?.startsWith("/icons");
  const isDesignSystems = pathname === "/design-systems" || pathname?.startsWith("/design-systems");
  const isMobilePrimitives = pathname === "/mobile-primitives" || pathname?.startsWith("/mobile-primitives");
  const isMcp = pathname === "/mcp" || pathname?.startsWith("/mcp");

  // Remove unused mcpButtonRef — query inside desktop asideRef directly so mobile drawer never clobbers it
  const prefersReducedMotion = useReducedMotion();
  const navMorphId = React.useId();
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const morphLockUntilRef = React.useRef<number>(0);
  const morphSettleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isNavCompact, setIsNavCompact] = React.useState(false);
  const [stuckCategory, setStuckCategory] = React.useState<string | null>(null);
  const [hoveredCompactTab, setHoveredCompactTab] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (morphSettleTimerRef.current) {
        clearTimeout(morphSettleTimerRef.current);
      }
    };
  }, []);

  const handleCategoriesScroll = React.useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollTop = container.scrollTop;

    if (scrollTop <= 2) {
      setStuckCategory(null);
    } else {
      const rootTop = container.getBoundingClientRect().top;
      const sections = container.querySelectorAll<HTMLElement>("[data-sticky-section]");
      let nextStuck: string | null = null;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top < rootTop - 1 && rect.bottom > rootTop + 4) {
          nextStuck = sec.dataset.stickySection || null;
        }
      }
      setStuckCategory(nextStuck);
    }

    const NAV_MORPH_DELTA = 154; // 196px expanded - 42px compact
    const MIN_POST_MORPH_OVERFLOW = 48;
    const canCompact = (el: HTMLDivElement | null) =>
      el !== null &&
      el.scrollHeight - el.clientHeight > NAV_MORPH_DELTA + MIN_POST_MORPH_OVERFLOW;

    const now = Date.now();
    if (now < morphLockUntilRef.current) {
      if (morphSettleTimerRef.current) clearTimeout(morphSettleTimerRef.current);
      morphSettleTimerRef.current = setTimeout(() => {
        const el = scrollContainerRef.current;
        const latest = el?.scrollTop ?? 0;
        setIsNavCompact((prev) => {
          if (!prev && latest > 32 && canCompact(el)) return true;
          if (prev && latest <= 8) {
            setHoveredCompactTab(null);
            return false;
          }
          return prev;
        });
      }, morphLockUntilRef.current - now + 16);
      return;
    }

    setIsNavCompact((prev) => {
      if (!prev && scrollTop > 32 && canCompact(container)) {
        morphLockUntilRef.current = now + 320;
        return true;
      }
      if (prev && scrollTop <= 8) {
        morphLockUntilRef.current = now + 320;
        setHoveredCompactTab(null);
        return false;
      }
      return prev;
    });
  }, []);

  const showCompactDock = !isCollapsed && isNavCompact;
  const calmEase: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const dockPillTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 36, mass: 0.7 };

  const primaryNavItems: {
    id: string;
    label: string;
    href: string;
    isActive: boolean;
    meta?: string;
    badge?: string;
    renderIcon: (cls: string) => React.ReactNode;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      href: "/overview",
      isActive: isOverview,
      renderIcon: (cls) => <VectorFolderIcon isActive={isOverview} className={cls} />,
    },
    {
      id: "components",
      label: "All Components",
      href: "/components",
      isActive: isAllComponents,
      meta: String(registryItems.length),
      renderIcon: (cls) => <VectorLayersIcon isActive={isAllComponents} className={cls} />,
    },
    {
      id: "icons",
      label: "Kilo/Icons",
      href: "/icons",
      isActive: isIcons,
      meta: "152",
      renderIcon: (cls) => <VectorCubeIcon isActive={isIcons} className={cls} />,
    },
    {
      id: "systems",
      label: "Design Systems",
      href: "/design-systems",
      isActive: isDesignSystems,
      badge: "New",
      renderIcon: (cls) => <Palette className={cls} />,
    },
    {
      id: "mcp",
      label: "MCP Connect",
      href: "/mcp",
      isActive: isMcp,
      meta: "6 tools",
      renderIcon: (cls) => <VectorApiIcon isActive={isMcp} className={cls} />,
    },
  ];

  const hoveredDockItem = hoveredCompactTab
    ? primaryNavItems.find((item) => item.id === hoveredCompactTab)
    : undefined;

  const topNavSection = (
    <div
      className={cn(
        "shrink-0 relative z-30 pt-2.5 pb-1.5 select-none",
        isCollapsed ? "w-14 px-2" : "w-64 px-3"
      )}
    >
      <LayoutGroup id={navMorphId}>
        {!isCollapsed ? (
          <div className="relative">
            {/* Deterministic height-morphing window — smooth 196px <-> 42px transition */}
            <div
              className={cn(
                "relative overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                showCompactDock ? "h-[42px]" : "h-[196px]"
              )}
            >
              {/* Layer 1: Expanded 5-Row Stack */}
              <motion.div
                aria-hidden={showCompactDock}
                initial={false}
                animate={
                  showCompactDock
                    ? { opacity: 0, y: -8, scale: 0.985, filter: "blur(3px)" }
                    : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: showCompactDock ? 0.16 : 0.24,
                        delay: showCompactDock ? 0 : 0.06,
                        ease: calmEase,
                      }
                }
                className={cn("absolute inset-x-0 top-0", showCompactDock && "pointer-events-none")}
              >
                <SlidingHighlightContainer
                  className="space-y-1"
                  pillClassName="bg-[var(--surface-secondary)]/80 border border-[var(--border)]/50 rounded-xl shadow-2xs"
                >
                  <nav aria-label="Primary navigation" className="space-y-1">
                    {primaryNavItems.map((item) => (
                      <Link
                        key={item.id}
                        data-mcp-anchor={item.id === "mcp" && !showCompactDock ? "true" : undefined}
                        prefetch={false}
                        href={item.href}
                        tabIndex={showCompactDock ? -1 : undefined}
                        data-hover-item="true"
                        onClick={() => onMobileOpenChange?.(false)}
                        className={cn(
                          "group relative z-10 flex h-9 items-center gap-2.5 w-full rounded-xl px-2.5 text-[12.5px] font-medium tracking-[-0.01em] transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-green)]",
                          item.isActive
                            ? "bg-[var(--surface-secondary)]/85 text-[var(--text-primary)] border border-[var(--border)]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                        )}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {item.renderIcon(
                            cn(
                              "h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110",
                              item.isActive
                                ? "text-[var(--accent-green)]"
                                : "text-[var(--text-primary)] group-hover:text-[var(--accent-green)]"
                            )
                          )}
                        </span>
                        <span className="truncate flex-1">{item.label}</span>
                        {item.meta && (
                          <span className="text-[11px] font-sans font-normal tabular-nums text-[var(--text-muted)] shrink-0">
                            {item.meta}
                          </span>
                        )}
                        {item.badge && (
                          <span className="inline-flex items-center rounded-full border border-[var(--border)]/65 bg-[var(--surface-secondary)]/70 px-1.5 py-[1px] font-sans text-[9.5px] font-medium tracking-[-0.01em] text-[var(--text-secondary)] shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ))}
                  </nav>
                </SlidingHighlightContainer>
              </motion.div>

              {/* Layer 2: Compact 1-Line 5-Icon Pill Dock */}
              <motion.div
                aria-hidden={!showCompactDock}
                initial={false}
                animate={
                  showCompactDock
                    ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
                    : { opacity: 0, y: -4, scale: 0.97, filter: "blur(3px)" }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: showCompactDock ? 0.24 : 0.14,
                        delay: showCompactDock ? 0.06 : 0,
                        ease: calmEase,
                      }
                }
                className={cn("absolute inset-x-0 top-0", !showCompactDock && "pointer-events-none")}
              >
                <nav
                  aria-label="Primary navigation"
                  className="grid grid-cols-5 gap-1 p-1 rounded-full border border-[var(--border)]/75 bg-[var(--surface-elevated)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_6px_18px_-10px_rgba(0,0,0,0.65)]"
                >
                  {primaryNavItems.map((item) => (
                    <Link
                      key={item.id}
                      data-mcp-anchor={item.id === "mcp" && showCompactDock ? "true" : undefined}
                      prefetch={false}
                      href={item.href}
                      tabIndex={showCompactDock ? undefined : -1}
                      aria-label={item.label}
                      title={item.meta ? `${item.label} (${item.meta})` : item.label}
                      onClick={() => onMobileOpenChange?.(false)}
                      onMouseEnter={() => setHoveredCompactTab(item.id)}
                      onMouseLeave={() => setHoveredCompactTab(null)}
                      onFocus={() => setHoveredCompactTab(item.id)}
                      onBlur={() => setHoveredCompactTab(null)}
                      className={cn(
                        "relative flex h-8 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-green)]",
                        item.isActive
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/55"
                      )}
                    >
                      {showCompactDock && item.isActive && (
                        <motion.span
                          layoutId={`${navMorphId}-dock-active`}
                          transition={dockPillTransition}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                        />
                      )}
                      <span className="relative z-10 flex h-5 w-5 items-center justify-center">
                        {item.renderIcon(
                          cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            item.isActive
                              ? "text-[var(--accent-green)]"
                              : "text-[var(--text-secondary)]"
                          )
                        )}
                      </span>
                    </Link>
                  ))}
                </nav>
              </motion.div>
            </div>

            {/* Floating hover caption rendered outside overflow-hidden so it is never clipped */}
            <AnimatePresence>
              {showCompactDock && hoveredDockItem && (
                <motion.div
                  key={hoveredDockItem.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -3, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2, scale: 0.97 }}
                  transition={{ duration: 0.14, ease: calmEase }}
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-40 rounded-full border border-[var(--border)]/80 bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] whitespace-nowrap shadow-md"
                >
                  <span>{hoveredDockItem.label}</span>
                  {hoveredDockItem.meta && (
                    <span className="ml-1.5 text-[var(--text-muted)] tabular-nums">
                      · {hoveredDockItem.meta}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <nav aria-label="Primary navigation" className="space-y-1">
            {primaryNavItems.map((item) => (
              <Link
                key={item.id}
                data-mcp-anchor={item.id === "mcp" && isCollapsed ? "true" : undefined}
                prefetch={false}
                href={item.href}
                onClick={() => onMobileOpenChange?.(false)}
                className={cn(
                  "group relative z-10 flex h-9 items-center justify-center w-full rounded-xl transition-colors duration-150 active:scale-[0.98]",
                  item.isActive
                    ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)]/75"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                )}
                title={item.label}
                aria-label={item.label}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {item.renderIcon(
                    cn(
                      "h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110",
                      item.isActive
                        ? "text-[var(--accent-green)]"
                        : "text-[var(--text-primary)] group-hover:text-[var(--accent-green)]"
                    )
                  )}
                </span>
              </Link>
            ))}
          </nav>
        )}
      </LayoutGroup>

      {/* Hairline Divider before Categories */}
      <div
        className={cn(
          "border-t border-[var(--border)]/70 mt-2 transition-all duration-300",
          isCollapsed ? "w-8 mx-auto" : "w-full"
        )}
      />
    </div>
  );

  const categoriesNavSection = (
    <SlidingHighlightContainer
      className="space-y-1 min-h-full"
      pillClassName="bg-[var(--surface-secondary)]/90 border border-[var(--border)]/40 rounded-md shadow-2xs"
    >
      <div className="space-y-1 pt-1.5">
        {/* Platform Tab Switcher: Web App | Mobile App (Single Line Height & Symmetrically Centered) */}
        {!isCollapsed ? (
          <div className="flex items-center w-full p-0.5 bg-[var(--surface-elevated)]/65 border border-[var(--border)]/70 rounded-full mb-2 gap-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] select-none">
            <button
              type="button"
              onClick={() => handlePlatformChange("web")}
              title={`Web App (${webItemsCount} components)`}
              className={cn(
                "flex-1 min-w-0 h-7 flex items-center justify-center gap-1.5 px-2.5 rounded-full text-[11px] font-medium transition-all duration-150 cursor-pointer",
                activePlatform === "web"
                  ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] border border-[var(--border)]/80 font-semibold"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent hover:bg-[var(--surface-secondary)]/45"
              )}
            >
              <Monitor className="h-3 w-3 shrink-0" />
              <span className="truncate">Web</span>
              <span className="text-[9.5px] font-normal tabular-nums text-[var(--text-muted)] shrink-0">
                {webItemsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handlePlatformChange("mobile")}
              title={`Mobile App (${mobileItems.length} primitives)`}
              className={cn(
                "flex-1 min-w-0 h-7 flex items-center justify-center gap-1.5 px-2.5 rounded-full text-[11px] font-medium transition-all duration-150 cursor-pointer",
                activePlatform === "mobile"
                  ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] border border-[var(--border)]/80 font-semibold"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent hover:bg-[var(--surface-secondary)]/45"
              )}
            >
              <Smartphone className="h-3 w-3 shrink-0" />
              <span className="truncate">Mobile</span>
              <span className="text-[9.5px] font-normal tabular-nums text-[var(--text-muted)] shrink-0">
                {mobileItems.length}
              </span>
            </button>
          </div>
        ) : (
          <div
            data-hover-item="true"
            onClick={() => handlePlatformChange(activePlatform === "web" ? "mobile" : "web")}
            className="group relative z-10 flex items-center justify-center w-full rounded p-2 text-xs font-semibold tracking-tight transition-colors duration-150 cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/60 mb-1 select-none"
            title={
              activePlatform === "web"
                ? `Web App (${webItemsCount} components) — click to switch to Mobile App`
                : `Mobile App (${mobileItems.length} primitives) — click to switch to Web App`
            }
          >
            <div className="flex h-5 w-5 shrink-0 items-center justify-center">
              {activePlatform === "web" ? (
                <Monitor className="h-4 w-4 text-[var(--accent-green)] transition-all duration-200 group-hover:scale-115" />
              ) : (
                <Smartphone className="h-4 w-4 text-[var(--accent-green)] transition-all duration-200 group-hover:scale-115" />
              )}
            </div>
          </div>
        )}

        {/* View according to activePlatform */}
        {activePlatform === "web" ? (
          <>
            {/* Categories Header */}
            {!isCollapsed && (
              <div className="flex items-center justify-between w-full rounded px-2 py-1 text-[10px] font-sans font-semibold uppercase tracking-wider text-[var(--text-muted)] select-none">
                <div className="flex items-center flex-1 min-w-0">
                  <div
                    className="flex h-5 w-5 shrink-0 items-center justify-center cursor-default"
                    title={isCollapsed ? `Categories (${webCategories.length})` : undefined}
                  >
                    <VectorCategoryIcon category="all" className="h-4 w-4 text-[var(--text-muted)]" />
                  </div>
                  <span
                    className={cn(
                      "ml-2.5 flex items-center gap-1.5 whitespace-nowrap transition-opacity duration-200",
                      isCollapsed && "opacity-0 pointer-events-none"
                    )}
                  >
                    <span>Categories</span>
                    <span className="text-[9px] text-[var(--text-muted)] font-normal tabular-nums">({webCategories.length})</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAllCategories}
                  className={cn(
                    "p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-opacity duration-200 cursor-pointer shrink-0",
                    isCollapsed && "opacity-0 pointer-events-none"
                  )}
                  title={isAllCollapsed ? "Expand all categories" : "Collapse all categories"}
                  aria-label={isAllCollapsed ? "Expand all categories" : "Collapse all categories"}
                >
                  {isAllCollapsed ? (
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            )}

            {/* Categories List */}
            {webCategories.map((cat) => {
              const catItems = registryItems.filter((i) => i.category === cat);
              const isCategoryActive = activeCategory === cat;
              const isExpanded = expandedCategories[cat] ?? true;
              const isStuck = !isCollapsed && stuckCategory === cat;

              return (
                <div key={cat} data-sticky-section={cat} className="space-y-0.5 [overflow-anchor:none]">
                  <div className={cn(!isCollapsed && "sticky top-0 z-[25] -mx-2.5")}>
                    <div
                      className={cn(
                        !isCollapsed &&
                          "relative bg-[var(--bg-sidebar)] px-2.5 py-0.5 border-b transition-[border-color] duration-200",
                        !isCollapsed && (isStuck ? "border-[var(--border)]/75" : "border-transparent")
                      )}
                    >
                      <div
                        className={cn(
                          "group/cat relative flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium tracking-tight transition-colors duration-150",
                          isCategoryActive
                            ? "bg-[var(--surface-secondary)]/85 text-[var(--text-primary)] border border-[var(--border)]/65"
                            : isStuck
                              ? "text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/70 border border-transparent"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/70 border border-transparent"
                        )}
                      >
                        <Link
                          href={`/components?category=${encodeURIComponent(cat)}`}
                          prefetch={false}
                          onClick={() => onMobileOpenChange?.(false)}
                          onMouseEnter={(e) => {
                            if (isCollapsed && catItems[0]) {
                              handleComponentMouseEnter(catItems[0], e);
                            }
                          }}
                          onMouseLeave={() => {
                            if (isCollapsed) handleComponentMouseLeave();
                          }}
                          className="flex items-center flex-1 min-w-0 text-left"
                          title={isCollapsed ? `${cat} (${catItems.length})` : undefined}
                        >
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                            <VectorCategoryIcon
                              category={cat}
                              isActive={isCategoryActive}
                              className={cn(
                                "h-4 w-4 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cat:scale-115 group-hover/cat:-translate-y-0.5",
                                isCategoryActive
                                  ? "text-[var(--accent-green)] scale-105"
                                  : "text-[var(--text-primary)] group-hover/cat:text-[var(--accent-green)]"
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              "ml-2.5 truncate whitespace-nowrap transition-opacity duration-200",
                              isCollapsed && "opacity-0 pointer-events-none"
                            )}
                          >
                            {cat}
                          </span>
                        </Link>

                        <div
                          className={cn(
                            "flex items-center gap-1 transition-opacity duration-200 shrink-0",
                            isCollapsed && "opacity-0 pointer-events-none"
                          )}
                        >
                          {!isCollapsed && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-1.5 w-1.5 rounded-full bg-[var(--accent-green)] transition-all duration-200 shrink-0",
                                isStuck ? "opacity-100 scale-100" : "opacity-0 scale-50"
                              )}
                            />
                          )}
                          <span className="text-[10px] font-sans font-medium tabular-nums text-[var(--text-muted)]">
                            {catItems.length}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCategory(cat);
                            }}
                            className="p-0.5 rounded-full hover:bg-[var(--surface-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-transform cursor-pointer"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            <ChevronDown
                              className={cn(
                                "h-3 w-3 transition-transform duration-200",
                                isExpanded ? "rotate-0" : "-rotate-90"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                      {!isCollapsed && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-x-0 top-full h-2.5 transition-opacity duration-200",
                            isStuck ? "opacity-100" : "opacity-0"
                          )}
                          style={{
                            background: "linear-gradient(to bottom, var(--bg-sidebar), transparent)",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Sub-items (deferred on SSR to keep cached HTML minimal) */}
                  {isMounted && !isCollapsed && isExpanded && (
                    <div className="overflow-hidden">
                      <div className="ml-3.5 pl-2 border-l border-[var(--border)] py-0.5 space-y-1">
                        {catItems.map((comp) => {
                          const isCompActive =
                            pathname === `/components/${comp.name}` || activeComponent === comp.name;
                          const hasVariants = Boolean(comp.variants && comp.variants.length > 0);
                          const isVariantExpanded = Boolean(expandedVariants[comp.name]);

                          return (
                            <div key={comp.name} className="relative">
                              <div
                                data-hover-item="true"
                                className={cn(
                                  "group/comp relative z-10 flex items-center justify-between w-full rounded text-xs font-medium tracking-tight transition-colors duration-150",
                                  isCompActive && !activeVariant
                                    ? "bg-[var(--surface-secondary)] text-[var(--accent-green)] border border-[var(--border)]"
                                    : isCompActive
                                      ? "bg-[var(--surface-secondary)]/60 text-[var(--text-primary)] border border-transparent"
                                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                                )}
                              >
                                <Link
                                  href={`/components/${comp.name}`}
                                  prefetch={false}
                                  onClick={() => onMobileOpenChange?.(false)}
                                  onMouseEnter={(e) => handleComponentMouseEnter(comp, e)}
                                  onMouseLeave={handleComponentMouseLeave}
                                  className="flex items-center gap-2 flex-1 min-w-0 px-2 py-1 text-left"
                                  title={comp.title}
                                >
                                  <VectorComponentIcon
                                    name={comp.name}
                                    className={cn(
                                      "h-3 w-3 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/comp:scale-120 group-hover/comp:translate-x-0.5 group-hover/comp:rotate-3",
                                      isCompActive
                                        ? "text-[var(--accent-green)] scale-105"
                                        : "text-[var(--text-primary)] group-hover/comp:text-[var(--accent-green)]"
                                    )}
                                  />
                                  <span className="truncate font-medium">{comp.title}</span>
                                  {NEW_COMPONENTS.has(comp.name) && (
                                    <span
                                      className="ml-auto inline-flex items-center rounded-full border border-[var(--border)]/65 bg-[var(--surface-secondary)]/70 px-1.5 py-[1px] font-sans text-[9.5px] font-medium tracking-[-0.01em] text-[var(--text-secondary)] shrink-0"
                                      title="Recently added"
                                    >
                                      New
                                    </span>
                                  )}
                                </Link>

                                {hasVariants && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      toggleComponentVariants(comp.name);
                                    }}
                                    className={cn(
                                      "flex items-center gap-0.5 px-1.5 py-0.5 mr-1 rounded text-[10px] font-sans font-medium tabular-nums transition-colors cursor-pointer select-none",
                                      isCompActive
                                        ? "text-[var(--accent-green)] hover:bg-[var(--accent-green)]/15"
                                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]"
                                    )}
                                    title={`${isVariantExpanded ? "Hide" : "Show"} ${comp.variants?.length} variants`}
                                    aria-label={`${isVariantExpanded ? "Hide" : "Show"} variants for ${comp.title}`}
                                  >
                                    <span className="text-[9px] font-bold opacity-80">{comp.variants?.length}</span>
                                    <ChevronDown
                                      className={cn(
                                        "h-2.5 w-2.5 transition-transform duration-200",
                                        isVariantExpanded ? "rotate-0" : "-rotate-90"
                                      )}
                                    />
                                  </button>
                                )}
                              </div>

                              {/* Expandable Variants Tree (only mounted when expanded) */}
                              {hasVariants && isVariantExpanded && (
                                <ComponentVariantsTree
                                  comp={comp}
                                  isCompActive={isCompActive}
                                  activeVariant={activeVariant}
                                  isCollapsed={isCollapsed}
                                  isVariantExpanded={isVariantExpanded}
                                  onMobileOpenChange={onMobileOpenChange}
                                  onMouseEnter={handleComponentMouseEnter}
                                  onMouseLeave={handleComponentMouseLeave}
                                  onVariantSelect={() => setHoverState(null)}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        ) : (
          <>
            {/* Mobile Studio header with expand/collapse all button (aligned with Categories header, no highlight) */}
            {!isCollapsed && (
              <div className="flex items-center justify-between w-full rounded px-2 py-1 text-[10px] font-sans font-semibold uppercase tracking-wider text-[var(--text-muted)] select-none">
                <Link prefetch={false}
                  href="/mobile-primitives"
                  onClick={() => onMobileOpenChange?.(false)}
                  className="flex items-center flex-1 min-w-0 hover:text-[var(--text-primary)] transition-colors group/studio"
                  title="Mobile Studio"
                >
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <VectorMobileIcon
                      isActive={false}
                      animated={false}
                      className="h-4 w-4 text-[var(--text-muted)] group-hover/studio:text-[var(--text-primary)] transition-colors"
                    />
                  </div>
                  <span className="ml-2.5 flex items-center gap-1.5 whitespace-nowrap">
                    <span className="group-hover/studio:text-[var(--text-primary)] transition-colors">Mobile Studio</span>
                    <span className="text-[9px] text-[var(--text-muted)] font-normal tabular-nums">({mobileItems.length})</span>
                  </span>
                </Link>

                {/* Expand all / Collapse all categories of primitives */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleAllMobileCategories();
                  }}
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-opacity duration-200 cursor-pointer shrink-0"
                  title={isAllMobileCollapsed ? "Expand all categories" : "Collapse all categories"}
                  aria-label={isAllMobileCollapsed ? "Expand all categories" : "Collapse all categories"}
                >
                  {isAllMobileCollapsed ? (
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            )}

            {/* Mobile Categories Accordion List */}
            {MOBILE_CATEGORIES.map((cat) => {
              const catItems = mobileItems.filter((i) => MOBILE_ITEM_CATEGORY_MAP[i.name] === cat);
              const isCategoryActive =
                (pathname === "/mobile-primitives" && currentMobileCategory === MOBILE_CATEGORY_PARAM_MAP[cat]) ||
                catItems.some(
                  (i) => pathname === `/components/${i.name}` || activeComponent === i.name
                );
              const isExpanded = expandedMobileCategories[cat] ?? true;
              const isStuck = !isCollapsed && stuckCategory === cat;

              return (
                <div key={cat} data-sticky-section={cat} className="space-y-0.5 [overflow-anchor:none]">
                  <div className={cn(!isCollapsed && "sticky top-0 z-[25] -mx-2.5")}>
                    <div
                      className={cn(
                        !isCollapsed &&
                          "relative bg-[var(--bg-sidebar)] px-2.5 py-0.5 border-b transition-[border-color] duration-200",
                        !isCollapsed && (isStuck ? "border-[var(--border)]/75" : "border-transparent")
                      )}
                    >
                      <div
                        className={cn(
                          "group/cat relative flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium tracking-tight transition-colors duration-150",
                          isCategoryActive
                            ? "bg-[var(--surface-secondary)]/85 text-[var(--text-primary)] border border-[var(--border)]/65"
                            : isStuck
                              ? "text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/70 border border-transparent"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/70 border border-transparent"
                        )}
                      >
                        <Link
                          href={`/mobile-primitives?category=${MOBILE_CATEGORY_PARAM_MAP[cat] || "all"}`}
                          prefetch={false}
                          onClick={() => {
                            onMobileOpenChange?.(false);
                            setCurrentMobileCategory(MOBILE_CATEGORY_PARAM_MAP[cat]);
                            if (typeof window !== "undefined") {
                              window.dispatchEvent(
                                new CustomEvent("kilo:set-mobile-category", {
                                  detail: { category: MOBILE_CATEGORY_PARAM_MAP[cat] || "all" },
                                })
                              );
                            }
                          }}
                          className="flex items-center flex-1 min-w-0 text-left cursor-pointer"
                          title={isCollapsed ? `${cat} (${catItems.length})` : undefined}
                        >
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                            <VectorCategoryIcon
                              category={cat}
                              isActive={isCategoryActive}
                              className={cn(
                                "h-4 w-4 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cat:scale-115 group-hover/cat:-translate-y-0.5",
                                isCategoryActive
                                  ? "text-[var(--accent-green)] scale-105"
                                  : "text-[var(--text-primary)] group-hover/cat:text-[var(--accent-green)]"
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              "ml-2.5 truncate whitespace-nowrap transition-opacity duration-200",
                              isCollapsed && "opacity-0 pointer-events-none"
                            )}
                          >
                            {cat}
                          </span>
                        </Link>

                        <div
                          className={cn(
                            "flex items-center gap-1 transition-opacity duration-200 shrink-0",
                            isCollapsed && "opacity-0 pointer-events-none"
                          )}
                        >
                          {!isCollapsed && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-1.5 w-1.5 rounded-full bg-[var(--accent-green)] transition-all duration-200 shrink-0",
                                isStuck ? "opacity-100 scale-100" : "opacity-0 scale-50"
                              )}
                            />
                          )}
                          <span className="text-[10px] font-sans font-medium tabular-nums text-[var(--text-muted)]">
                            {catItems.length}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMobileCategory(cat);
                            }}
                            className="p-0.5 rounded-full hover:bg-[var(--surface-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-transform cursor-pointer"
                            title={isExpanded ? "Collapse" : "Expand"}
                          >
                            <ChevronDown
                              className={cn(
                                "h-3 w-3 transition-transform duration-200",
                                isExpanded ? "rotate-0" : "-rotate-90"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                      {!isCollapsed && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-x-0 top-full h-2.5 transition-opacity duration-200",
                            isStuck ? "opacity-100" : "opacity-0"
                          )}
                          style={{
                            background: "linear-gradient(to bottom, var(--bg-sidebar), transparent)",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Sub-items (deferred on SSR to keep cached HTML minimal) */}
                  {isMounted && !isCollapsed && isExpanded && (
                    <div className="overflow-hidden space-y-0.5">
                      <div className="pl-3 space-y-0.5">
                        {catItems.map((comp) => {
                          const isCompActive =
                            pathname === `/components/${comp.name}` || activeComponent === comp.name;
                          const hasVariants = Boolean(comp.variants && comp.variants.length > 0);
                          const isVariantExpanded = Boolean(expandedVariants[comp.name]);

                          return (
                            <div key={comp.name} className="relative">
                    <div
                      data-hover-item="true"
                      className={cn(
                        "group/comp relative z-10 flex items-center justify-between w-full rounded p-2 text-xs font-medium tracking-tight transition-colors duration-150",
                        isCompActive && !activeVariant
                          ? "bg-[var(--surface-secondary)] text-[var(--accent-green)] border border-[var(--border)]"
                          : isCompActive
                            ? "bg-[var(--surface-secondary)]/60 text-[var(--text-primary)] border border-transparent"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                      )}
                    >
                      <Link
                        href={`/components/${comp.name}`}
                        prefetch={false}
                        onClick={() => onMobileOpenChange?.(false)}
                        onMouseEnter={(e) => handleComponentMouseEnter(comp, e)}
                        onMouseLeave={handleComponentMouseLeave}
                        className="flex items-center flex-1 min-w-0 text-left"
                        title={isCollapsed ? comp.title : undefined}
                      >
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                          <VectorComponentIcon
                            name={comp.name}
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/comp:scale-120 group-hover/comp:translate-x-0.5 group-hover/comp:rotate-3",
                              isCompActive
                                ? "text-[var(--accent-green)] scale-105"
                                : "text-[var(--text-primary)] group-hover/comp:text-[var(--accent-green)]"
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "ml-2.5 truncate font-medium transition-opacity duration-200",
                            isCollapsed && "opacity-0 pointer-events-none"
                          )}
                        >
                          {comp.title}
                        </span>
                      </Link>

                      {hasVariants && !isCollapsed && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleComponentVariants(comp.name);
                          }}
                          className={cn(
                            "flex items-center gap-0.5 px-1.5 py-0.5 mr-0.5 rounded text-[10px] font-sans font-medium tabular-nums transition-colors cursor-pointer select-none",
                            isCompActive
                              ? "text-[var(--accent-green)] hover:bg-[var(--accent-green)]/15"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]"
                          )}
                          title={`${isVariantExpanded ? "Hide" : "Show"} ${comp.variants?.length} variants`}
                          aria-label={`${isVariantExpanded ? "Hide" : "Show"} variants for ${comp.title}`}
                        >
                          <span className="text-[9px] font-bold opacity-80">{comp.variants?.length}</span>
                          <ChevronDown
                            className={cn(
                              "h-2.5 w-2.5 transition-transform duration-200",
                              isVariantExpanded ? "rotate-0" : "-rotate-90"
                            )}
                          />
                        </button>
                      )}
                    </div>

                    {hasVariants && isVariantExpanded && (
                      <ComponentVariantsTree
                        comp={comp}
                        isCompActive={isCompActive}
                        activeVariant={activeVariant}
                        isCollapsed={isCollapsed}
                        isVariantExpanded={isVariantExpanded}
                        onMobileOpenChange={onMobileOpenChange}
                        onMouseEnter={handleComponentMouseEnter}
                        onMouseLeave={handleComponentMouseLeave}
                        onVariantSelect={() => setHoverState(null)}
                      />
                    )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
    </SlidingHighlightContainer>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full w-64 shrink-0 bg-[var(--bg-sidebar)] text-[var(--text-primary)] select-none overflow-hidden">
      {/* 1. Header & Brand */}
      <div
        className={cn(
          "flex h-12 items-center border-b border-[var(--border)]/70 shrink-0 transition-[width,padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isCollapsed ? "w-14 justify-center px-0" : "w-64 justify-between px-3"
        )}
      >
        {isCollapsed ? (
          <button
            type="button"
            onClick={handleToggleCollapse}
            onMouseEnter={(e) => {
              setLogoHovered(true);
              showToggleTooltip(e, "Expand", "right");
            }}
            onMouseLeave={() => {
              setLogoHovered(false);
              setToggleTooltip(null);
            }}
            onFocus={(e) => {
              setLogoHovered(true);
              showToggleTooltip(e, "Expand", "right");
            }}
            onBlur={() => {
              setLogoHovered(false);
              setToggleTooltip(null);
            }}
            aria-label="Expand sidebar"
            className="group/brand relative flex h-9 w-9 items-center justify-center rounded-full cursor-e-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-green)]"
          >
            <motion.span
              animate={
                logoHovered
                  ? { opacity: 0, scale: 0.72, filter: "blur(2px)" }
                  : { opacity: 1, scale: 1, filter: "blur(0px)" }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
              }
              className="flex h-6 w-6 items-center justify-center"
              data-kilo-brand-logo="true"
            >
              <VectorKiloLogo theme={theme} className="h-6 w-6" />
            </motion.span>
            <motion.span
              animate={
                logoHovered
                  ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                  : { opacity: 0, scale: 0.76, filter: "blur(2px)" }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
              }
              className="absolute inset-0.5 flex items-center justify-center rounded-full border border-[var(--border)]/80 bg-[var(--surface-secondary)]/90 text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <SidebarRailGlyph direction="expand" className="h-4 w-4" />
            </motion.span>
          </button>
        ) : (
          <>
            <Link
              prefetch={false}
              href="/"
              className="flex items-center gap-2.5 group/brand py-1 px-1 rounded transition-colors overflow-visible"
              onClick={() => onMobileOpenChange?.(false)}
              title="kilo/ui"
            >
              <div
                data-kilo-brand-logo="true"
                className="h-6 w-6 shrink-0 flex items-center justify-center overflow-visible"
              >
                <VectorKiloLogo theme={theme} className="h-6 w-6" />
              </div>
              <span className="font-sans text-sm font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap select-none">
                kilo<span className="text-[var(--accent-green)] transition-all duration-300 group-hover/brand:scale-125 group-hover/brand:drop-shadow-[0_0_8px_var(--accent-green)] inline-block origin-center">/</span>ui
              </span>
            </Link>

            {/* Desktop Airy Collapse Toggle Button */}
            <button
              type="button"
              onClick={handleToggleCollapse}
              onMouseEnter={(e) => showToggleTooltip(e, "Collapse", "bottom")}
              onMouseLeave={() => setToggleTooltip(null)}
              onFocus={(e) => showToggleTooltip(e, "Collapse", "bottom")}
              onBlur={() => setToggleTooltip(null)}
              className="group/toggle hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-full border border-transparent bg-transparent text-[var(--text-muted)] hover:border-[var(--border)]/80 hover:bg-[var(--surface-secondary)]/85 hover:text-[var(--text-primary)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-green)] transition-all duration-200 cursor-w-resize shrink-0"
              aria-label="Collapse sidebar"
            >
              <SidebarRailGlyph direction="collapse" className="h-4 w-4" />
            </button>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={() => onMobileOpenChange?.(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* 2 & 3. Pinned Morphing Primary Nav + Scrollable Categories */}
      {topNavSection}
      <div
        ref={scrollContainerRef}
        onScroll={handleCategoriesScroll}
        className={cn(
          "flex-1 min-h-0 overflow-y-auto overflow-x-hidden pt-0 pb-2 scroll-pt-10 custom-scrollbar kilo-sidebar-scroll",
          isCollapsed ? "w-14 px-2" : "w-64 px-2.5"
        )}
      >
        {categoriesNavSection}
      </div>

      {/* 4. Minimal Clean Footer */}
      <div className={cn(
        "border-t border-[var(--border)]/70 shrink-0",
        isCollapsed ? "w-14 p-2" : "w-64 py-2 px-2.5"
      )}>
        <a
          href="https://github.com/Sourodip-1/kiloUI"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between text-xs font-sans font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-1"
          title="GitHub Repository (Sourodip-1/kiloUI)"
        >
          <span
            className={cn(
              "whitespace-nowrap transition-opacity duration-200",
              isCollapsed && "opacity-0 pointer-events-none"
            )}
          >
            GitHub
          </span>
          <span
            className={cn(
              "text-[10px] font-mono transition-opacity duration-200",
              isCollapsed && "opacity-0 pointer-events-none"
            )}
          >
            v1.55.0
          </span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        ref={asideRef}
        onPointerMove={handleSidebarPointerMove}
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--bg-sidebar)] overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width] h-screen sticky top-0 z-30",
          isCollapsed ? "w-14" : "w-64",
          className
        )}
        {...props}
      >
        {sidebarContent}
      </aside>

      {/* Floating Hover Preview Card with Natural Spring Physics */}
      <SidebarHoverPreview
        hoverState={hoverState}
        onMouseEnterPreview={handleMouseEnterPreview}
        onMouseLeavePreview={handleMouseLeavePreview}
        isCollapsed={isCollapsed}
        panelRef={previewPanelRef}
      />

      {/* Daily animated MCP setup preview beside the sidebar MCP Connect button */}
      <McpSidebarPreview
        asideRef={asideRef}
        anchorKey={`${isCollapsed}-${showCompactDock}-${pathname}`}
        suppressed={Boolean(hoverState) || mobileOpen}
        hiddenOnRoute={Boolean(isMcp)}
      />

      {/* Floating Airy Portal Tooltip Pill for Collapse / Expand */}
      {isMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {toggleTooltip && (
              <motion.div
                key={`${toggleTooltip.placement}-${toggleTooltip.label}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : toggleTooltip.placement === "right"
                      ? { opacity: 0, x: -4 }
                      : { opacity: 0, y: -3 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : toggleTooltip.placement === "right"
                      ? { opacity: 0, x: -3 }
                      : { opacity: 0, y: -2 }
                }
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                style={{ top: toggleTooltip.top, left: toggleTooltip.left }}
                className={cn(
                  "pointer-events-none fixed z-[80] inline-flex items-center gap-1.5 rounded-full border border-[var(--border)]/80 bg-[var(--surface-elevated)]/95 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] whitespace-nowrap",
                  toggleTooltip.placement === "right" ? "-translate-y-1/2" : "-translate-x-1/2"
                )}
              >
                <span>{toggleTooltip.label}</span>
                <kbd className="rounded-full border border-[var(--border)]/70 bg-[var(--surface-secondary)]/80 px-1.5 py-px font-mono text-[9.5px] text-[var(--text-muted)]">
                  ⌘B
                </kbd>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => onMobileOpenChange?.(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-50 animate-in slide-in-from-left duration-250">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

function SidebarWithSearchParams(props: SidebarProps) {
  const searchParams = useSearchParams();
  const activeVariant = props.activeVariant || searchParams?.get("variant") || undefined;
  const activeCategoryParam = searchParams?.get("category") || undefined;
  return <SidebarBase {...props} activeVariant={activeVariant} activeCategoryParam={activeCategoryParam} />;
}

export function Sidebar(props: SidebarProps) {
  return (
    <React.Suspense fallback={<SidebarBase {...props} />}>
      <SidebarWithSearchParams {...props} />
    </React.Suspense>
  );
}
