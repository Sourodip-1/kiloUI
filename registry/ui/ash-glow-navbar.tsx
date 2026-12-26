"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Bookmark,
  Compass,
  Layers,
  Menu,
  Search,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AshGlowNavbarVariant =
  | "command"
  | "minimal"
  | "floating-pills"
  | "compact"
  | "terminal";

export type AshGlowNavbarEdge = "rounded" | "sharp";

export interface AshGlowNavSegment {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface AshGlowNavLink {
  id: string;
  label: string;
  indexLabel?: string;
  href?: string;
  active?: boolean;
  badge?: string;
  onClick?: () => void;
}

export interface AshGlowNavAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  iconOnly?: boolean;
  active?: boolean;
}

export interface AshTopGlowProps {
  /** Base dark color for the overhead glow canopy (hex). Default: #08090b */
  glowColor?: string;
  /** Height in pixels of the descending top glow fade. Default: 128 */
  glowHeight?: number;
  /** Opacity multiplier (0 to 1.4). Default: 1.05 */
  glowIntensity?: number;
  /** Optional className on the glow wrapper */
  className?: string;
}

export interface AshGlowNavbarProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Layout preset */
  variant?: AshGlowNavbarVariant;
  /** Edge geometry: rounded pills (default) or retro sharp edges */
  edges?: AshGlowNavbarEdge;
  /** Render inside a preview/container instead of fixed to the viewport */
  contained?: boolean;
  /** Use sticky positioning when contained is true */
  sticky?: boolean;
  /** Show the descending dark blurry top glow behind borderless modules */
  showTopGlow?: boolean;
  /** Base dark color of the overhead top glow */
  glowColor?: string;
  /** Height of the overhead top glow in px */
  glowHeight?: number;
  /** Intensity multiplier for the overhead top glow (0 - 1.4) */
  glowIntensity?: number;
  /** Solid Dark Ash background color for floating controls (no blur) */
  ashSurface?: string;
  /** Accent color for the split ticket CTA and active indicators */
  accentColor?: string;
  /** Brand wordmark text */
  brandName?: string;
  /** Custom brand icon mark */
  brandMark?: React.ReactNode;
  /** Optional version stamp rendered beside the brand */
  versionLabel?: string;
  /** Complete brand slot override */
  brand?: React.ReactNode;
  /** Segmented mode toggle tabs (used in command & compact variants) */
  segments?: AshGlowNavSegment[];
  /** Controlled active segment id */
  activeSegment?: string;
  /** Uncontrolled default active segment id */
  defaultActiveSegment?: string;
  /** Callback when a segment tab is selected */
  onSegmentChange?: (id: string) => void;
  /** Navigation links (used in minimal, floating-pills & terminal variants) */
  links?: AshGlowNavLink[];
  /** Controlled active link id */
  activeLink?: string;
  /** Uncontrolled default active link id */
  defaultActiveLink?: string;
  /** Callback when a navigation link is clicked */
  onLinkClick?: (id: string, link: AshGlowNavLink) => void;
  /** Search input/button placeholder */
  searchPlaceholder?: string;
  /** Keycap label inside the search well */
  searchShortcut?: string;
  /** Controlled search input value */
  searchValue?: string;
  /** Callback fired as the user types in the search well */
  onSearchChange?: (value: string) => void;
  /** When provided, search acts as a button trigger (e.g., command palette) */
  onSearchClick?: () => void;
  /** Focus the inline search well when pressing '/' globally */
  enableSlashShortcut?: boolean;
  /** Show the bookmark toggle button */
  showBookmark?: boolean;
  /** Bookmark active state */
  bookmarked?: boolean;
  /** Bookmark toggle callback */
  onBookmarkToggle?: (next: boolean) => void;
  /** Right-side secondary actions */
  actions?: AshGlowNavAction[];
  /** Primary split CTA label */
  ctaLabel?: string;
  /** Optional white ticket-stub badge inside the primary CTA */
  ctaBadge?: string;
  /** Optional href for the primary CTA */
  ctaHref?: string;
  /** Click callback for the primary CTA */
  onCtaClick?: () => void;
  /** Initials fallback for the avatar */
  avatarLabel?: string;
  /** Optional avatar image source */
  avatarSrc?: string;
  /** Status text shown in terminal variant */
  statusLabel?: string;
  /** Latency readout shown in terminal variant */
  latencyLabel?: string;
  /** Optional override for the center island area */
  centerSlot?: React.ReactNode;
  /** Optional override for the right action area */
  rightSlot?: React.ReactNode;
  /** Optional override for the mobile dropdown content */
  mobileMenuContent?: React.ReactNode;
  /** Optional container max-width class override */
  maxWidthClassName?: string;
  /** Accessible label for the <nav> landmark */
  ariaLabel?: string;
  /** Optional className on the outer <header> */
  className?: string;
  /** Optional className on the inner flex/grid row */
  innerClassName?: string;
  /** Optional className on the top glow canopy */
  glowClassName?: string;
}

const DEFAULT_SEGMENTS: AshGlowNavSegment[] = [
  {
    id: "inspiration",
    label: "Inspiration",
    icon: <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />,
  },
  {
    id: "iteration",
    label: "Iteration",
    icon: <Layers className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />,
  },
];

const DEFAULT_LINKS: AshGlowNavLink[] = [
  { id: "components", label: "Components", indexLabel: "01", href: "/components", active: true },
  { id: "systems", label: "Systems", indexLabel: "02", href: "/design-systems" },
  { id: "docs", label: "Docs", indexLabel: "03", href: "/overview" },
  { id: "changelog", label: "MCP", indexLabel: "04", href: "/mcp" },
];

const DEFAULT_ACTIONS: AshGlowNavAction[] = [
  { id: "feedback", label: "Feedback" },
  {
    id: "connect",
    label: "Connect agent",
    icon: <Terminal className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />,
  },
];

function parseHexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.trim().replace("#", "");
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [8, 9, 11];
}

function clampAlpha(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function getReadableTextColor(hex: string): "#090a0c" | "#ffffff" {
  const [r, g, b] = parseHexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
  return luminance > 0.48 ? "#090a0c" : "#ffffff";
}

function mixRgbTowardWhite([r, g, b]: [number, number, number], amount: number): string {
  const nr = Math.round(r + (255 - r) * amount);
  const ng = Math.round(g + (255 - g) * amount);
  const nb = Math.round(b + (255 - b) * amount);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

/**
 * Overhead dark blurry glow descending from the top edge behind borderless controls.
 * Built with layered gradients + a soft blurred dark canopy (zero backdrop-blur).
 */
export function AshTopGlow({
  glowColor = "#08090b",
  glowHeight = 128,
  glowIntensity = 1.05,
  className,
}: AshTopGlowProps) {
  const [r, g, b] = parseHexToRgb(glowColor);
  const k = Math.max(0, glowIntensity);

  const a0 = clampAlpha(0.96 * k);
  const a1 = clampAlpha(0.84 * k);
  const a2 = clampAlpha(0.56 * k);
  const a3 = clampAlpha(0.24 * k);
  const haloCore = clampAlpha(0.92 * k);
  const haloMid = clampAlpha(0.58 * k);
  const haloEdge = clampAlpha(0.18 * k);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-0 select-none overflow-hidden",
        className
      )}
      style={{ height: `${glowHeight}px` }}
    >
      {/* Smooth multi-stop vertical atmospheric fade (oklab with sRGB fallback) */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom var(--in-oklab), rgba(${r}, ${g}, ${b}, ${a0}) 0%, rgba(${r}, ${g}, ${b}, ${a1}) 28%, rgba(${r}, ${g}, ${b}, ${a2}) 58%, rgba(${r}, ${g}, ${b}, ${a3}) 82%, rgba(${r}, ${g}, ${b}, 0) 100%)`,
        }}
      />
      {/* Soft blurred radial dark canopy for velvety downward glow */}
      <div
        className="absolute -top-9 inset-x-[-14%] h-[96%]"
        style={{
          background: `radial-gradient(65% 88% at 50% 0%, rgba(${r}, ${g}, ${b}, ${haloCore}) 0%, rgba(${r}, ${g}, ${b}, ${haloMid}) 50%, rgba(${r}, ${g}, ${b}, ${haloEdge}) 76%, rgba(${r}, ${g}, ${b}, 0) 100%)`,
          filter: "blur(22px)",
        }}
      />
    </div>
  );
}

function DefaultAshBrandMark({
  sharp = false,
  className,
}: {
  sharp?: boolean;
  className?: string;
}) {
  const rx = sharp ? "0" : "1.5";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("h-5 w-5 shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="6" height="6" rx={rx} fill="currentColor" />
      <rect x="9" y="9" width="6" height="6" rx={rx} fill="currentColor" />
      <rect x="15" y="3" width="6" height="12" rx={rx} fill="currentColor" />
      <rect x="3" y="15" width="6" height="6" rx={rx} fill="currentColor" />
      <rect x="15" y="15" width="6" height="6" rx={rx} fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function AshGlowNavbar({
  variant = "command",
  edges = "rounded",
  contained = false,
  sticky = false,
  showTopGlow = true,
  glowColor = "#08090b",
  glowHeight = 128,
  glowIntensity = 1.05,
  ashSurface = "#191a1d",
  accentColor = "#0088ff",
  brandName = "KILO",
  brandMark,
  versionLabel,
  brand,
  segments = DEFAULT_SEGMENTS,
  activeSegment,
  defaultActiveSegment,
  onSegmentChange,
  links = DEFAULT_LINKS,
  activeLink,
  defaultActiveLink,
  onLinkClick,
  searchPlaceholder = "Search everything",
  searchShortcut = "/",
  searchValue,
  onSearchChange,
  onSearchClick,
  enableSlashShortcut = true,
  showBookmark = true,
  bookmarked,
  onBookmarkToggle,
  actions = DEFAULT_ACTIONS,
  ctaLabel = "Upgrade",
  ctaBadge = "2 free",
  ctaHref,
  onCtaClick,
  avatarLabel = "SR",
  avatarSrc,
  statusLabel = "SYS:OK",
  latencyLabel = "14ms",
  centerSlot,
  rightSlot,
  mobileMenuContent,
  maxWidthClassName,
  ariaLabel = "Primary navigation",
  className,
  innerClassName,
  glowClassName,
  ...props
}: AshGlowNavbarProps) {
  const isSharp = edges === "sharp";
  const rCtrl = isSharp ? "rounded-none" : "rounded-full";
  const rPanel = isSharp ? "rounded-none" : "rounded-2xl";
  const rStub = isSharp ? "rounded-none" : "rounded-r-full rounded-l-[5px]";

  const [internalSegment, setInternalSegment] = React.useState<string>(
    defaultActiveSegment ?? segments[0]?.id ?? ""
  );
  const [internalLink, setInternalLink] = React.useState<string>(
    defaultActiveLink ?? links.find((l) => l.active)?.id ?? links[0]?.id ?? ""
  );
  const [internalSearch, setInternalSearch] = React.useState<string>("");
  const [internalBookmarked, setInternalBookmarked] = React.useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = React.useState<boolean>(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const mobileMenuId = React.useId();

  const currentSegment = activeSegment ?? internalSegment;
  const currentLink = activeLink ?? internalLink;
  const currentSearch = searchValue ?? internalSearch;
  const isBookmarked = bookmarked ?? internalBookmarked;

  const baseRgb = React.useMemo(() => parseHexToRgb(ashSurface), [ashSurface]);
  const raisedAsh = React.useMemo(() => mixRgbTowardWhite(baseRgb, 0.1), [baseRgb]);
  const recessedAsh = React.useMemo(
    () =>
      `rgb(${Math.max(0, baseRgb[0] - 6)}, ${Math.max(0, baseRgb[1] - 6)}, ${Math.max(0, baseRgb[2] - 6)})`,
    [baseRgb]
  );
  const borderAsh = React.useMemo(() => mixRgbTowardWhite(baseRgb, 0.14), [baseRgb]);
  const borderHoverAsh = React.useMemo(() => mixRgbTowardWhite(baseRgb, 0.24), [baseRgb]);
  const ctaTextColor = React.useMemo(() => getReadableTextColor(accentColor), [accentColor]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  React.useEffect(() => {
    if (!enableSlashShortcut || onSearchClick || contained) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!isEditable && e.key === "/" && searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enableSlashShortcut, onSearchClick, contained]);

  const handleSegmentSelect = (seg: AshGlowNavSegment) => {
    if (activeSegment === undefined) setInternalSegment(seg.id);
    onSegmentChange?.(seg.id);
    seg.onClick?.();
  };

  const handleLinkSelect = (link: AshGlowNavLink) => {
    if (activeLink === undefined) setInternalLink(link.id);
    onLinkClick?.(link.id, link);
    link.onClick?.();
    setMobileOpen(false);
  };

  const handleBookmarkClick = () => {
    const next = !isBookmarked;
    if (bookmarked === undefined) setInternalBookmarked(next);
    onBookmarkToggle?.(next);
  };

  const cssVars = {
    "--agn-ash": ashSurface,
    "--agn-ash-raised": raisedAsh,
    "--agn-ash-deep": recessedAsh,
    "--agn-border": borderAsh,
    "--agn-border-hover": borderHoverAsh,
    "--agn-accent": accentColor,
    "--agn-accent-fg": ctaTextColor,
  } as React.CSSProperties;

  const surfaceClass = cn(
    rCtrl,
    "border border-[var(--agn-border)] bg-[var(--agn-ash)] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_22px_-8px_rgba(0,0,0,0.85)]"
  );

  const focusRingClass =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f2]";

  const renderBrand = () => {
    if (brand) return brand;
    return (
      <div className="flex items-center gap-2.5 shrink-0 select-none">
        <span className="text-[#f4f4f2]">
          {brandMark ?? <DefaultAshBrandMark sharp={isSharp} />}
        </span>
        <span
          className={cn(
            "font-bold text-[#f4f4f2]",
            isSharp ? "font-mono text-[14px] tracking-[0.08em]" : "font-sans text-[15px] tracking-[0.06em]"
          )}
        >
          {brandName}
        </span>
        {versionLabel && (
          <span
            className={cn(
              "inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-200",
              surfaceClass
            )}
          >
            {versionLabel}
          </span>
        )}
      </div>
    );
  };

  const renderSegments = (compact = false) => (
    <div
      role="group"
      aria-label="Mode selector"
      className={cn("inline-flex items-center p-[3px] gap-0.5 shrink-0", surfaceClass)}
    >
      {segments.map((seg) => {
        const isActive = seg.id === currentSegment;
        const inner = (
          <>
            {isActive && isSharp && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ backgroundColor: "var(--agn-accent)" }}
              />
            )}
            {seg.icon && <span className="shrink-0 flex items-center">{seg.icon}</span>}
            <span className="whitespace-nowrap">{seg.label}</span>
          </>
        );
        const cls = cn(
          "relative inline-flex items-center gap-2 font-sans font-medium transition-colors motion-reduce:transition-none cursor-pointer",
          rCtrl,
          compact ? "h-8 px-3 text-xs" : "h-[34px] px-4 text-[13px]",
          focusRingClass,
          isActive
            ? "bg-[var(--agn-ash-raised)] text-[#f6f6f4] border border-[var(--agn-border-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
            : "bg-transparent text-zinc-400 border border-transparent hover:text-zinc-100 hover:bg-white/[0.04]"
        );

        if (seg.href) {
          return (
            <a
              key={seg.id}
              href={seg.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => handleSegmentSelect(seg)}
              className={cls}
            >
              {inner}
            </a>
          );
        }
        return (
          <button
            key={seg.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSegmentSelect(seg)}
            className={cls}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );

  const renderSearch = (wide = true) => {
    const shell = cn(
      "h-[40px] pl-3.5 pr-2 border border-[var(--agn-border)] bg-[var(--agn-ash-deep)] transition-colors motion-reduce:transition-none shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_8px_22px_-8px_rgba(0,0,0,0.85)]",
      rCtrl,
      wide ? "flex-1 min-w-[180px] max-w-[460px]" : "w-[210px] shrink-0"
    );

    if (onSearchClick) {
      return (
        <button
          type="button"
          onClick={onSearchClick}
          className={cn(
            "group inline-flex items-center gap-2.5 hover:border-[var(--agn-border-hover)] text-[13px] text-zinc-400 hover:text-zinc-200 cursor-pointer",
            shell,
            focusRingClass
          )}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          <span className="truncate font-sans">{searchPlaceholder}</span>
          {searchShortcut && (
            <kbd
              className={cn(
                "ml-auto shrink-0 inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 border border-[var(--agn-border-hover)] bg-[var(--agn-ash)] font-mono text-[11px] font-semibold text-zinc-300",
                rCtrl
              )}
            >
              {searchShortcut}
            </kbd>
          )}
        </button>
      );
    }

    return (
      <label
        className={cn(
          "flex items-center gap-2.5 focus-within:border-[var(--agn-border-hover)]",
          shell
        )}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="search"
          value={currentSearch}
          onChange={(e) => {
            const val = e.target.value;
            if (searchValue === undefined) setInternalSearch(val);
            onSearchChange?.(val);
          }}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full min-w-0 bg-transparent text-[13px] font-sans text-[#f4f4f2] placeholder:text-zinc-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {searchShortcut && (
          <kbd
            className={cn(
              "shrink-0 inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 border border-[var(--agn-border-hover)] bg-[var(--agn-ash)] font-mono text-[11px] font-semibold text-zinc-300",
              rCtrl
            )}
          >
            {searchShortcut}
          </kbd>
        )}
      </label>
    );
  };

  const renderSplitCta = (compact = false) => {
    const content = (
      <>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 h-full font-sans font-semibold tracking-[-0.01em] whitespace-nowrap",
            compact ? "pl-3.5 pr-2.5 text-xs" : "pl-4 pr-3 text-[13px]"
          )}
          style={{ color: "var(--agn-accent-fg)" }}
        >
          <span>{ctaLabel}</span>
          {!ctaBadge && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
        </span>
        {ctaBadge && (
          <span
            className={cn(
              "inline-flex items-center h-full bg-white font-sans font-bold tracking-tight whitespace-nowrap border-l border-dashed border-black/20",
              rStub,
              compact ? "px-2.5 text-[11px]" : "px-3 text-[12px]"
            )}
            style={{
              color: ctaTextColor === "#090a0c" ? "#0b0d10" : "#0b5ed7",
            }}
          >
            {ctaBadge}
          </span>
        )}
      </>
    );

    const cls = cn(
      "inline-flex items-center h-[40px] p-[3px] shrink-0 transition-transform motion-reduce:transition-none active:scale-[0.98] hover:brightness-110 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.85)] cursor-pointer",
      rCtrl,
      focusRingClass
    );

    if (ctaHref) {
      return (
        <a
          href={ctaHref}
          onClick={onCtaClick}
          className={cls}
          style={{ backgroundColor: "var(--agn-accent)" }}
        >
          {content}
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={onCtaClick}
        className={cls}
        style={{ backgroundColor: "var(--agn-accent)" }}
      >
        {content}
      </button>
    );
  };

  const renderAvatar = () => (
    <div
      className={cn(
        "relative h-[40px] w-[40px] shrink-0 flex items-center justify-center font-sans text-xs font-bold text-[#f4f4f2]",
        surfaceClass
      )}
      aria-label={`Account ${avatarLabel}`}
    >
      <div className={cn("h-full w-full overflow-hidden flex items-center justify-center", rCtrl)}>
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={avatarLabel}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{avatarLabel}</span>
        )}
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-400 border-2 border-[#0b0c0e]",
          rCtrl
        )}
      />
    </div>
  );

  const renderBookmarkButton = () =>
    showBookmark ? (
      <button
        type="button"
        onClick={handleBookmarkClick}
        aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
        aria-pressed={isBookmarked}
        className={cn(
          "inline-flex items-center justify-center h-[40px] w-[40px] shrink-0 transition-colors motion-reduce:transition-none cursor-pointer hover:border-[var(--agn-border-hover)] hover:bg-[var(--agn-ash-raised)]",
          surfaceClass,
          focusRingClass,
          isBookmarked ? "text-[#f6f6f4]" : "text-zinc-300"
        )}
        style={isBookmarked ? { borderColor: "var(--agn-accent)" } : undefined}
      >
        <Bookmark
          className={cn("h-4 w-4", isBookmarked && "fill-current")}
          aria-hidden="true"
        />
      </button>
    ) : null;

  const renderActionButtons = () =>
    actions.map((action) => {
      const cls = cn(
        "inline-flex items-center justify-center gap-2 h-[40px] text-[13px] font-medium transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap shrink-0 hover:border-[var(--agn-border-hover)] hover:bg-[var(--agn-ash-raised)] hover:text-[#f6f6f4]",
        surfaceClass,
        focusRingClass,
        action.iconOnly ? "w-[40px] px-0" : "px-4",
        action.active ? "text-[#f6f6f4] border-[var(--agn-border-hover)]" : "text-zinc-200"
      );

      const content = (
        <>
          {action.icon}
          {!action.iconOnly && <span>{action.label}</span>}
        </>
      );

      if (action.href) {
        return (
          <a
            key={action.id}
            href={action.href}
            aria-label={action.iconOnly ? action.label : undefined}
            onClick={action.onClick}
            className={cls}
          >
            {content}
          </a>
        );
      }
      return (
        <button
          key={action.id}
          type="button"
          aria-label={action.iconOnly ? action.label : undefined}
          onClick={action.onClick}
          className={cls}
        >
          {content}
        </button>
      );
    });

  const renderVariantDesktop = () => {
    // Symmetrical 3-track grid keeps the center island optically dead-center regardless of side widths.
    // Uses items-start so expanding islands grow downward without shifting brand or CTA buttons.
    if (centerSlot || rightSlot) {
      return (
        <div className="flex w-full items-center justify-between gap-3 @[860px]:grid @[860px]:grid-cols-[1fr_auto_1fr] @[860px]:items-start @[860px]:gap-4">
          <div className="flex min-h-[42px] items-center justify-self-start shrink-0">
            {renderBrand()}
          </div>
          {centerSlot && (
            <div className="hidden @[860px]:flex justify-center justify-self-center min-w-0">
              {centerSlot}
            </div>
          )}
          {rightSlot && (
            <div className="hidden @[640px]:flex min-h-[42px] items-center gap-2 justify-self-end shrink-0">
              {rightSlot}
            </div>
          )}
        </div>
      );
    }

    if (variant === "minimal") {
      return (
        <div className="flex w-full items-center justify-between gap-3 @[760px]:grid @[760px]:grid-cols-[1fr_auto_1fr] @[760px]:items-center">
          <div className="flex items-center gap-2.5 justify-self-start shrink-0">
            {renderBrand()}
            {!versionLabel && (
              <span
                className={cn(
                  "hidden @[560px]:inline-flex items-center px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-300",
                  surfaceClass
                )}
              >
                ASH/01
              </span>
            )}
          </div>

          <ul className={cn("hidden @[760px]:flex items-center gap-1 p-1 justify-self-center", surfaceClass)}>
            {links.map((link) => {
              const isActive = link.id === currentLink;
              const cls = cn(
                "relative inline-flex items-center gap-1.5 h-8 px-3.5 text-xs font-medium transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap",
                isSharp ? "font-mono" : "font-sans",
                rCtrl,
                focusRingClass,
                isActive
                  ? "bg-[var(--agn-ash-raised)] border border-[var(--agn-border-hover)] text-[#f6f6f4] font-semibold"
                  : "border border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]"
              );
              const inner = (
                <>
                  <span>{link.label}</span>
                  {isActive && isSharp && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px]"
                      style={{ backgroundColor: "var(--agn-accent)" }}
                    />
                  )}
                </>
              );
              return (
                <li key={link.id}>
                  {link.href ? (
                    <a
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="hidden @[620px]:flex items-center gap-2 justify-self-end shrink-0">
            <button
              type="button"
              onClick={onSearchClick}
              aria-label="Search"
              className={cn(
                "inline-flex items-center gap-2 h-[38px] pl-3.5 pr-2 text-xs text-zinc-300 hover:text-white hover:border-[var(--agn-border-hover)] cursor-pointer transition-colors",
                surfaceClass,
                focusRingClass
              )}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden @[900px]:inline">Search</span>
              <kbd
                className={cn(
                  "inline-flex items-center justify-center px-1.5 py-0.5 border border-[var(--agn-border-hover)] bg-[var(--agn-ash-deep)] font-mono text-[10px] font-semibold text-zinc-300",
                  rCtrl
                )}
              >
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={onCtaClick}
              className={cn(
                "inline-flex items-center gap-1.5 h-[38px] px-4 bg-[#f4f4f2] text-[#0c0d0f] hover:bg-white text-xs font-semibold transition-colors cursor-pointer",
                rCtrl,
                focusRingClass
              )}
            >
              <span>{ctaLabel === "Upgrade" ? "Browse" : ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    }

    if (variant === "terminal") {
      return (
        <div className="flex w-full items-center justify-between gap-3 @[820px]:grid @[820px]:grid-cols-[1fr_auto_1fr] @[820px]:items-center">
          <div className="flex items-center gap-2 justify-self-start shrink-0">
            <div className={cn("inline-flex items-center gap-2.5 h-[38px] px-3", surfaceClass)}>
              <span className="text-[#f4f4f2]">
                {brandMark ?? <DefaultAshBrandMark sharp={isSharp} className="h-4 w-4" />}
              </span>
              <span className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[#f4f4f2]">
                {brandName}
              </span>
            </div>
            <div
              className={cn(
                "hidden @[640px]:inline-flex items-center gap-1.5 h-[38px] px-2.5 font-mono text-[11px] font-semibold text-zinc-300",
                surfaceClass
              )}
            >
              <span className={cn("h-2 w-2 bg-emerald-400 shrink-0", rCtrl)} aria-hidden="true" />
              <span>{statusLabel}</span>
            </div>
          </div>

          <ul className={cn("hidden @[820px]:flex items-center p-[3px] gap-[2px] justify-self-center", surfaceClass)}>
            {links.map((link, idx) => {
              const isActive = link.id === currentLink;
              const prefix = link.indexLabel ?? String(idx + 1).padStart(2, "0");
              const cls = cn(
                "inline-flex items-center gap-1 h-[30px] px-3 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap",
                rCtrl,
                focusRingClass,
                isActive
                  ? "bg-[#f4f4f2] text-[#0c0d0f]"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]"
              );
              const inner = (
                <>
                  <span className={cn(isActive ? "text-black/50" : "text-zinc-500")}>
                    {prefix}/
                  </span>
                  <span>{link.label}</span>
                </>
              );
              return (
                <li key={link.id}>
                  {link.href ? (
                    <a
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="hidden @[600px]:flex items-center gap-2 justify-self-end shrink-0">
            <span
              className={cn(
                "hidden @[960px]:inline-flex items-center h-[38px] px-2.5 font-mono text-[11px] text-zinc-400",
                surfaceClass
              )}
            >
              {latencyLabel}
            </span>
            <button
              type="button"
              onClick={onSearchClick}
              aria-label="Open command search"
              className={cn(
                "inline-flex items-center justify-center h-[38px] w-[38px] font-mono text-xs font-bold text-zinc-200 hover:border-[var(--agn-border-hover)] hover:text-white cursor-pointer transition-colors",
                surfaceClass,
                focusRingClass
              )}
            >
              {searchShortcut || "/"}
            </button>
            <button
              type="button"
              onClick={onCtaClick}
              className={cn(
                "inline-flex items-center gap-1.5 h-[38px] px-3.5 font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-transform active:translate-y-[1px] hover:brightness-110",
                rCtrl,
                focusRingClass
              )}
              style={{
                backgroundColor: "var(--agn-accent)",
                color: "var(--agn-accent-fg)",
              }}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ctaLabel === "Upgrade" ? "RUN CLI" : ctaLabel}</span>
            </button>
          </div>
        </div>
      );
    }

    if (variant === "floating-pills") {
      return (
        <div className="flex w-full items-center justify-between gap-3 @[760px]:grid @[760px]:grid-cols-[1fr_auto_1fr] @[760px]:items-center">
          <div className={cn("inline-flex items-center h-[42px] px-4 justify-self-start shrink-0", surfaceClass)}>
            {renderBrand()}
          </div>

          <ul className="hidden @[760px]:flex items-center gap-2 justify-self-center">
            {links.map((link) => {
              const isActive = link.id === currentLink;
              const cls = cn(
                "inline-flex items-center gap-1.5 h-[40px] px-4 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap hover:border-[var(--agn-border-hover)] hover:text-white",
                isSharp ? "font-mono uppercase text-xs tracking-wider" : "font-sans",
                surfaceClass,
                focusRingClass,
                isActive
                  ? "bg-[var(--agn-ash-raised)] border-[var(--agn-border-hover)] text-[#f6f6f4] font-semibold"
                  : "text-zinc-300"
              );
              const inner = (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn("h-1.5 w-1.5 shrink-0", rCtrl)}
                      style={{ backgroundColor: "var(--agn-accent)" }}
                    />
                  )}
                  <span>{link.label}</span>
                </>
              );
              return (
                <li key={link.id}>
                  {link.href ? (
                    <a
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="hidden @[600px]:flex items-center gap-2 justify-self-end shrink-0">
            {renderBookmarkButton()}
            <button
              type="button"
              onClick={onSearchClick}
              aria-label="Search"
              className={cn(
                "inline-flex items-center justify-center h-[40px] w-[40px] text-zinc-200 hover:border-[var(--agn-border-hover)] hover:text-white cursor-pointer transition-colors",
                surfaceClass,
                focusRingClass
              )}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
            {renderSplitCta(true)}
          </div>
        </div>
      );
    }

    if (variant === "compact") {
      return (
        <div className="flex w-full items-center justify-center">
          <div className="inline-flex max-w-full items-center gap-2">
            <div className={cn("inline-flex items-center h-[42px] px-4 shrink-0", surfaceClass)}>
              {renderBrand()}
            </div>
            <div className="hidden @[760px]:flex shrink-0">{renderSegments(true)}</div>
            <div className="hidden @[600px]:flex shrink-0">{renderSearch(false)}</div>
            <div className="hidden @[600px]:flex shrink-0">{renderSplitCta(true)}</div>
          </div>
        </div>
      );
    }

    // Default: "command"
    return (
      <div className="flex w-full items-center gap-2.5 lg:gap-3">
        <div className="shrink-0 pr-1">{renderBrand()}</div>

        <div className="hidden @[740px]:flex shrink-0">{renderSegments(false)}</div>

        <div className="hidden @[600px]:flex flex-1 min-w-0 justify-center">
          {renderSearch(true)}
        </div>

        <div className="hidden @[900px]:flex items-center gap-2 shrink-0">
          {renderBookmarkButton()}
          {renderActionButtons()}
          {renderSplitCta(false)}
          {renderAvatar()}
        </div>

        <div className="hidden @[600px]:flex @[900px]:hidden items-center gap-2 shrink-0">
          {renderBookmarkButton()}
          {renderSplitCta(true)}
        </div>
      </div>
    );
  };

  const renderMobileFallback = () => {
    if (mobileMenuContent) return mobileMenuContent;
    return (
      <div className="space-y-3">
        {(variant === "command" || variant === "compact") && (
          <div className="grid grid-cols-2 gap-1.5">
            {segments.map((seg) => {
              const isActive = seg.id === currentSegment;
              return (
                <button
                  key={seg.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    handleSegmentSelect(seg);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 h-9 px-3 border text-xs font-medium cursor-pointer",
                    rCtrl,
                    isActive
                      ? "bg-[var(--agn-ash-raised)] border-[var(--agn-border-hover)] text-[#f6f6f4]"
                      : "bg-[var(--agn-ash)] border-[var(--agn-border)] text-zinc-400"
                  )}
                >
                  {seg.icon}
                  <span>{seg.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {(variant === "minimal" || variant === "floating-pills" || variant === "terminal") && (
          <ul className="space-y-1.5">
            {links.map((link) => {
              const isActive = link.id === currentLink;
              const cls = cn(
                "flex items-center justify-between px-4 py-2 border text-xs font-medium cursor-pointer",
                rCtrl,
                isActive
                  ? "bg-[var(--agn-ash-raised)] border-[var(--agn-border-hover)] text-[#f6f6f4] font-semibold"
                  : "bg-[var(--agn-ash)] border-[var(--agn-border)] text-zinc-300"
              );
              return (
                <li key={link.id}>
                  {link.href ? (
                    <a
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cls}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span
                          className={cn("h-1.5 w-1.5", rCtrl)}
                          style={{ backgroundColor: "var(--agn-accent)" }}
                        />
                      )}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleLinkSelect(link)}
                      className={cn(cls, "w-full text-left")}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span
                          className={cn("h-1.5 w-1.5", rCtrl)}
                          style={{ backgroundColor: "var(--agn-accent)" }}
                        />
                      )}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {(variant === "command" || variant === "compact") && (
          <div className="flex flex-wrap gap-1.5">
            {actions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => {
                  action.onClick?.();
                  setMobileOpen(false);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 h-9 px-3.5 border border-[var(--agn-border)] bg-[var(--agn-ash)] text-xs text-zinc-200 cursor-pointer",
                  rCtrl
                )}
              >
                {action.icon}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-[var(--agn-border)]">
          <div className="flex-1">{renderSplitCta(true)}</div>
          {renderAvatar()}
        </div>
      </div>
    );
  };

  const showMobileToggleClass =
    variant === "command"
      ? "@[900px]:hidden"
      : variant === "terminal"
        ? "@[820px]:hidden"
        : variant === "compact"
          ? "@[760px]:hidden"
          : "@[760px]:hidden";

  const effectiveMobileToggleClass =
    centerSlot || rightSlot ? "@[860px]:hidden" : showMobileToggleClass;

  const widthCls =
    maxWidthClassName ?? (variant === "command" && !centerSlot && !rightSlot ? "max-w-[1440px]" : "max-w-7xl");

  return (
    <header
      style={cssVars}
      className={cn(
        "@container w-full bg-transparent border-0",
        contained
          ? sticky
            ? "sticky top-0 z-40"
            : "relative z-20"
          : "fixed top-0 inset-x-0 z-50",
        className
      )}
      {...props}
    >
      {showTopGlow && (
        <AshTopGlow
          glowColor={glowColor}
          glowHeight={glowHeight}
          glowIntensity={glowIntensity}
          className={glowClassName}
        />
      )}

      <nav
        aria-label={ariaLabel}
        className={cn(
          "relative z-10 mx-auto flex w-full items-start justify-between gap-2.5 px-4 sm:px-6 lg:px-8 py-3",
          widthCls,
          innerClassName
        )}
      >
        <div className="flex-1 min-w-0">{renderVariantDesktop()}</div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls={mobileMenuId}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className={cn(
            "inline-flex items-center justify-center h-[42px] w-[42px] shrink-0 text-zinc-200 hover:text-white hover:border-[var(--agn-border-hover)] cursor-pointer transition-colors motion-reduce:transition-none",
            surfaceClass,
            focusRingClass,
            effectiveMobileToggleClass
          )}
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div
          id={mobileMenuId}
          className={cn(
            "relative z-20 mx-4 mb-3 p-3.5 border border-[var(--agn-border-hover)] bg-[#141517] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.9)]",
            rPanel,
            effectiveMobileToggleClass
          )}
        >
          {renderMobileFallback()}
        </div>
      )}
    </header>
  );
}

export default AshGlowNavbar;
