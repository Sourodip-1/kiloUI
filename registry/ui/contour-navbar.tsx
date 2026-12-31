"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Compass, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ContourNavbarVariant = "drafting" | "floating" | "minimal";
export type ContourNavbarTheme = "paper" | "blueprint" | "obsidian";
export type ContourArtVariant = "canyon" | "peaks" | "waves" | "dune" | "arch";

export interface ContourNavItem {
  id: string;
  label: string;
  href?: string;
  index?: string;
  coords?: string;
  elevation?: string;
  summary?: string;
  onClick?: () => void;
}

export interface ContourArtPreset {
  id: ContourArtVariant;
  label: string;
  brand: string;
  titleLines: [string, string];
  subtitle: string;
  description: string;
  cta: string;
  coords: string;
  elevation: string;
}

export const CONTOUR_ART_PRESETS: Record<ContourArtVariant, ContourArtPreset> = {
  canyon: {
    id: "canyon",
    label: "Canyon",
    brand: "THE CHASM",
    titleLines: ["THE", "CANYON"],
    subtitle: "A Descent into the Unknown",
    description:
      "Explore terraced sandstone strata, sheer vertical cliffs, and river valleys mapped in ink.",
    cta: "Explore the Gorge",
    coords: "36.10°N · 112.11°W",
    elevation: "1,840 m",
  },
  peaks: {
    id: "peaks",
    label: "Peaks",
    brand: "THE RIDGE",
    titleLines: ["HIGH", "SUMMITS"],
    subtitle: "Above the Alpine Tree Line",
    description:
      "Granite ridges, wind-scoured saddles, and glacial couloirs charted across five survey plates.",
    cta: "Chart the Ridge",
    coords: "27.98°N · 86.92°E",
    elevation: "4,260 m",
  },
  waves: {
    id: "waves",
    label: "Waves",
    brand: "THE TIDE",
    titleLines: ["OPEN", "SWELL"],
    subtitle: "Contours of the Deep Shelf",
    description:
      "Pelagic swells, curling crests, and tidal bathymetries etched from dawn hydrographic logs.",
    cta: "Read the Tide",
    coords: "37.49°N · 122.50°W",
    elevation: "0,012 m",
  },
  dune: {
    id: "dune",
    label: "Dune",
    brand: "THE ERG",
    titleLines: ["DRIFT", "LINE"],
    subtitle: "Wind-Carved Desert Ridges",
    description:
      "Crescent slip-faces, shifting knife-edge crests, and silent basins traced along caravan bearings.",
    cta: "Cross the Basin",
    coords: "24.82°N · 55.27°E",
    elevation: "0,340 m",
  },
  arch: {
    id: "arch",
    label: "Arch",
    brand: "THE VAULT",
    titleLines: ["STONE", "ARCADE"],
    subtitle: "Studies in Cut Proportion",
    description:
      "Stepped limestone vaults, sunlit colonnades, and axial plumb-lines drafted at 1:100 scale.",
    cta: "View the Atlas",
    coords: "41.89°N · 12.49°E",
    elevation: "0,085 m",
  },
};

export interface ContourNavbarProps {
  /** Layout presentation preset. */
  variant?: ContourNavbarVariant;
  /** Surface and ink palette. */
  theme?: ContourNavbarTheme;
  /** Line-art illustration plate displayed in the emblem, drawer plate, and companion hero art. */
  artVariant?: ContourArtVariant;
  /** Callback fired when switching art plates inside the field-index drawer. */
  onArtVariantChange?: (variant: ContourArtVariant) => void;
  /** Short monospace prefix rendered before the slash divider (e.g. "NAV" or "01"). */
  prefix?: string;
  /** Brand wordmark rendered after the slash divider. */
  brand?: string;
  /** Navigation links separated by morphing dots. */
  items?: ContourNavItem[];
  /** Controlled active item ID. */
  activeId?: string;
  /** Callback fired when selecting a nav link. */
  onActiveChange?: (id: string) => void;
  /** Primary outlined CTA button label. */
  ctaLabel?: string;
  /** Callback fired when clicking the primary CTA. */
  onCtaClick?: () => void;
  /** Optional scroll progress (0–1) for the bottom elevation ruler. */
  scrollProgress?: number;
  /** Auto-bind the bottom ruler to window scroll when true. */
  sticky?: boolean;
  /** Display the live elevation readout chip in drafting/floating modes. */
  showCoords?: boolean;
  /** Enable the expandable topographic field-index drawer button. */
  showIndexDrawer?: boolean;
  /** Show the hatched cliff-ledge SVG indicator under the active link. */
  showHatchIndicator?: boolean;
  /** Show the tiny numerical index prefix (01..04) on links. */
  showIndices?: boolean;
  /** Show the minimalist geometric plate emblem before the brand lockup. */
  showEmblem?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const DEFAULT_CONTOUR_NAV_ITEMS: ContourNavItem[] = [
  {
    id: "explore",
    label: "Explore",
    index: "01",
    coords: "36.10°N · 112.11°W",
    elevation: "1,840 m",
    summary: "Survey terraced rim trails, carved overlooks, and seasonal access gates.",
  },
  {
    id: "expeditions",
    label: "Expeditions",
    index: "02",
    coords: "36.05°N · 112.14°W",
    elevation: "1,120 m",
    summary: "Guided multi-day descents across limestone shelves and river camps.",
  },
  {
    id: "stories",
    label: "Stories",
    index: "03",
    coords: "36.08°N · 112.09°W",
    elevation: "2,040 m",
    summary: "Field notes, hand-inked plates, and geological essays from the gorge.",
  },
  {
    id: "about",
    label: "About",
    index: "04",
    coords: "36.06°N · 112.10°W",
    elevation: "1,560 m",
    summary: "Cartographers, backcountry guides, and the studio behind the atlas.",
  },
];

const THEME_TOKENS: Record<
  ContourNavbarTheme,
  {
    surface: string;
    drawerBg: string;
    paperBg: string;
    ink: string;
    muted: string;
    line: string;
    softFill: string;
    ctaBgHover: string;
    ctaTextHover: string;
    shadow: string;
    shadowHover: string;
    hatchColor: string;
    accentDot: string;
    paperGrain: string;
  }
> = {
  paper: {
    surface: "rgba(249, 247, 241, 0.94)",
    drawerBg: "#F9F7F1",
    paperBg: "#F9F7F1",
    ink: "#141413",
    muted: "#5E5C54",
    line: "rgba(20, 20, 19, 0.22)",
    softFill: "rgba(20, 20, 19, 0.05)",
    ctaBgHover: "#141413",
    ctaTextHover: "#F9F7F1",
    shadow: "4px 4px 0px #141413",
    shadowHover: "6px 6px 0px #141413",
    hatchColor: "#141413",
    accentDot: "#141413",
    paperGrain:
      "radial-gradient(rgba(20,20,19,0.065) 0.55px, transparent 0.55px)",
  },
  blueprint: {
    surface: "rgba(15, 25, 36, 0.92)",
    drawerBg: "#0F1924",
    paperBg: "#0F1924",
    ink: "#EBF3FA",
    muted: "#8BA5BE",
    line: "rgba(203, 224, 245, 0.24)",
    softFill: "rgba(180, 214, 245, 0.08)",
    ctaBgHover: "#EBF3FA",
    ctaTextHover: "#0F1924",
    shadow: "4px 4px 0px rgba(145, 195, 240, 0.52)",
    shadowHover: "6px 6px 0px rgba(145, 195, 240, 0.68)",
    hatchColor: "#9EC8F0",
    accentDot: "#7CC4FA",
    paperGrain:
      "linear-gradient(rgba(158,200,240,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(158,200,240,0.05) 1px, transparent 1px)",
  },
  obsidian: {
    surface: "rgba(14, 14, 13, 0.93)",
    drawerBg: "#0E0E0D",
    paperBg: "#0E0E0D",
    ink: "#F3F0E7",
    muted: "#969288",
    line: "rgba(243, 240, 231, 0.22)",
    softFill: "rgba(243, 240, 231, 0.07)",
    ctaBgHover: "#F3F0E7",
    ctaTextHover: "#0E0E0D",
    shadow: "4px 4px 0px rgba(243, 240, 231, 0.44)",
    shadowHover: "6px 6px 0px rgba(243, 240, 231, 0.6)",
    hatchColor: "#F3F0E7",
    accentDot: "#E6C77A",
    paperGrain:
      "radial-gradient(rgba(243,240,231,0.06) 0.55px, transparent 0.55px)",
  },
};

const ALL_ART_VARIANTS: ContourArtVariant[] = [
  "canyon",
  "peaks",
  "waves",
  "dune",
  "arch",
];

function PlateEmblem({
  artVariant,
  color,
}: {
  artVariant: ContourArtVariant;
  color: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 14"
      className="h-3.5 w-4 shrink-0"
      fill="none"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {artVariant === "canyon" && (
        <>
          <path d="M1 3h5l2 3v5M17 3h-5l-2 3v5" />
          <path d="M6 3v4M12 3v4" opacity="0.55" strokeWidth="1" />
        </>
      )}
      {artVariant === "peaks" && (
        <>
          <path d="M1 12L6.5 3l3.5 5 2.5-3.5L17 12" />
          <path d="M6.5 3v9" opacity="0.45" strokeWidth="1" />
        </>
      )}
      {artVariant === "waves" && (
        <>
          <path d="M1 6c2.5-3 4.5-3 7 0s4.5 3 9 0" />
          <path d="M1 10.5c2.5-2.5 4.5-2.5 7 0s4.5 2.5 9 0" opacity="0.6" />
        </>
      )}
      {artVariant === "dune" && (
        <>
          <path d="M1 11Q6 3 11 8T17 5" />
          <path d="M1 12.5Q8 9 17 11" opacity="0.5" />
        </>
      )}
      {artVariant === "arch" && (
        <>
          <path d="M2 12V6a7 7 0 0 1 14 0v6" />
          <path d="M5.5 12V7.5a3.5 3.5 0 0 1 7 0V12" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

/**
 * Hand-inked architectural line-art plate component matching ContourNavbar themes.
 * Exported so consumers can render matching hero backgrounds alongside the navbar.
 */
export function ContourLineArt({
  variant = "canyon",
  color = "#141413",
  className,
}: {
  variant?: ContourArtVariant;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 360"
      className={cn("h-full w-full", className)}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {variant === "canyon" && (
        <g>
          {/* Distant plateau rim */}
          <path d="M170 72 Q260 66 340 84 T520 76 L640 82" strokeWidth="1.2" opacity="0.48" />
          <path d="M210 108 Q290 92 365 112 T545 102 L640 112" strokeWidth="1.1" opacity="0.38" />
          {/* Left terraced cliff wall */}
          <path d="M56 54 L224 50 L256 76 L296 76 L310 108 L208 124 L290 150 L236 178 L334 214 L256 254 L362 296 L304 360" strokeWidth="2.2" />
          {/* Right terraced cliff wall */}
          <path d="M640 86 L532 82 L494 124 L542 148 L458 192 L516 218 L434 268 L482 308 L420 360" strokeWidth="2.2" />
          {/* Dense vertical cliff-face hatching (left) */}
          <path d="M256 76v42M266 76v39M276 76v36M286 76v33M296 76v32M208 124v42M218 127v43M228 130v44M238 133v43M248 136v38M258 140v30M236 178v48M246 182v48M256 186v49M266 190v48M276 194v44M286 198v38M256 254v52M266 258v54M276 262v56M286 266v56M296 270v52M306 274v44M316 278v36" strokeWidth="1.1" opacity="0.82" />
          {/* Dense vertical cliff-face hatching (right) */}
          <path d="M494 124v48M504 120v46M514 114v42M524 108v38M458 192v50M468 188v48M478 182v46M488 176v42M498 170v38M434 268v52M444 264v54M454 258v52M464 252v48M474 246v42" strokeWidth="1.1" opacity="0.82" />
          {/* Mesa surface strata contours */}
          <path d="M98 78 Q154 88 192 118" strokeWidth="0.95" opacity="0.34" />
          <path d="M116 188 Q170 206 226 184" strokeWidth="0.95" opacity="0.34" />
          <path d="M140 282 Q196 296 246 266" strokeWidth="0.95" opacity="0.3" />
          <path d="M510 156 Q556 164 606 144" strokeWidth="0.95" opacity="0.34" />
          <path d="M492 246 Q554 258 614 234" strokeWidth="0.95" opacity="0.3" />
          {/* Winding canyon river */}
          <path d="M358 112 Q398 148 354 186 T382 276 T364 360" strokeWidth="1.4" opacity="0.65" />
          <path d="M376 116 Q418 152 374 190 T406 280 T390 360" strokeWidth="1.1" opacity="0.48" />
          {/* Soaring birds */}
          <path d="M412 88 Q420 79 428 87 Q434 79 442 86" strokeWidth="1.5" opacity="0.85" />
          <path d="M454 114 Q460 107 466 113 Q471 107 477 112" strokeWidth="1.3" opacity="0.72" />
          <path d="M380 128 Q384 123 389 127 Q393 123 397 127" strokeWidth="1.1" opacity="0.58" />
        </g>
      )}

      {variant === "peaks" && (
        <g>
          {/* Far alpine range */}
          <path d="M40 248 L128 146 L184 196 L252 104 L318 182 L392 84 L478 190 L534 140 L630 244" strokeWidth="1.25" opacity="0.44" />
          {/* Hero jagged massif */}
          <path d="M0 304 L98 206 L152 238 L244 82 L322 192 L374 142 L448 52 L538 198 L586 164 L640 236" strokeWidth="2.2" />
          {/* Ridge crest spine lines */}
          <path d="M244 82 L226 166 L262 218 L248 312" strokeWidth="1.5" opacity="0.88" />
          <path d="M448 52 L428 148 L474 218 L452 332" strokeWidth="1.5" opacity="0.88" />
          <path d="M98 206 L112 268 L94 336" strokeWidth="1.3" opacity="0.75" />
          {/* Diagonal shadow-face hatching */}
          <path d="M244 96l28 32M239 114l38 42M233 132l48 54M228 152l56 62M236 178l44 50M246 206l34 38M256 232l24 28" strokeWidth="1.1" opacity="0.78" />
          <path d="M448 68l34 36M442 86l46 50M436 106l58 62M431 128l66 72M438 158l54 58M450 188l42 46M462 216l30 34" strokeWidth="1.1" opacity="0.78" />
          {/* Foreground foothills + contour lines */}
          <path d="M0 294 Q140 242 260 286 T510 264 T640 298" strokeWidth="1.8" opacity="0.88" />
          <path d="M0 326 Q165 280 302 320 T640 320" strokeWidth="1.1" opacity="0.46" />
          {/* Survey elevation crosshairs */}
          <path d="M448 30v12M442 36h12" strokeWidth="1.2" opacity="0.7" />
          <path d="M244 60v12M238 66h12" strokeWidth="1.1" opacity="0.55" />
          {/* Drifting ridge clouds */}
          <path d="M126 112 Q160 98 202 108" strokeWidth="1.0" opacity="0.34" />
          <path d="M510 92 Q552 78 594 88" strokeWidth="1.0" opacity="0.34" />
        </g>
      )}

      {variant === "waves" && (
        <g>
          {/* Horizon line & distant sun arc */}
          <path d="M20 88 H640" strokeWidth="1.2" opacity="0.38" strokeDasharray="6 6" />
          <path d="M456 88 A52 52 0 0 1 560 88" strokeWidth="1.4" opacity="0.62" />
          <path d="M474 70h68M464 80h88" strokeWidth="0.9" opacity="0.36" />
          {/* Swelling wave layers */}
          <path d="M0 144 Q88 112 176 140 T352 132 T528 122 T640 138" strokeWidth="1.2" opacity="0.45" />
          <path d="M0 184 Q102 134 204 174 T408 160 T640 174" strokeWidth="1.6" opacity="0.7" />
          {/* Primary curling crest */}
          <path d="M0 232 C86 228 148 164 236 164 C284 164 316 190 302 214 C290 234 260 226 266 206 C272 188 298 190 326 206 C384 238 468 202 544 188 C584 180 616 194 640 212" strokeWidth="2.2" />
          {/* Secondary foreground curls */}
          <path d="M0 274 Q94 232 188 266 T384 252 T572 246 T640 264" strokeWidth="1.9" />
          <path d="M0 314 Q112 276 224 308 T448 296 T640 308" strokeWidth="1.5" opacity="0.78" />
          <path d="M0 344 Q124 318 248 342 T496 334 T640 344" strokeWidth="1.0" opacity="0.46" />
          {/* Cross-contour wave rib hatching */}
          <path d="M132 204Q164 178 214 176M148 218Q184 190 234 186M168 232Q204 204 246 200M418 228Q462 212 518 206M438 242Q482 226 538 220" strokeWidth="1.05" opacity="0.58" />
          {/* Fine ink spray stipple dots */}
          <circle cx="298" cy="148" r="1.4" fill={color} stroke="none" opacity="0.7" />
          <circle cx="316" cy="158" r="1.2" fill={color} stroke="none" opacity="0.6" />
          <circle cx="328" cy="142" r="1.0" fill={color} stroke="none" opacity="0.45" />
          <circle cx="342" cy="166" r="1.3" fill={color} stroke="none" opacity="0.55" />
          <circle cx="284" cy="136" r="1.0" fill={color} stroke="none" opacity="0.45" />
        </g>
      )}

      {variant === "dune" && (
        <g>
          {/* Compass azimuth hairlines */}
          <path d="M518 24v78M479 63h78" strokeWidth="1" opacity="0.34" />
          <circle cx="518" cy="63" r="24" strokeWidth="1" opacity="0.34" strokeDasharray="3 4" />
          <circle cx="518" cy="63" r="4" fill={color} stroke="none" opacity="0.55" />
          {/* Distant dune horizon */}
          <path d="M20 176 Q142 118 272 162 T548 134 L640 156" strokeWidth="1.3" opacity="0.46" />
          {/* Primary sweeping slip-face ridge */}
          <path d="M0 246 Q116 142 266 196 T522 146 L640 184" strokeWidth="2.2" />
          <path d="M266 196 Q246 254 210 318" strokeWidth="1.5" opacity="0.82" />
          <path d="M522 146 Q492 224 446 318" strokeWidth="1.5" opacity="0.82" />
          {/* Sweeping shadow hatching along slip-faces */}
          <path d="M262 208l26 8M256 222l32 10M248 238l38 12M239 256l44 14M230 274l48 15M220 294l52 16" strokeWidth="1.05" opacity="0.72" />
          <path d="M516 164l34 10M508 182l42 12M500 202l48 14M490 222l54 16M480 244l60 18M468 268l66 20M456 292l70 22" strokeWidth="1.05" opacity="0.72" />
          {/* Foreground wind-ripple contours */}
          <path d="M0 294 Q138 236 286 282 T640 258" strokeWidth="1.9" />
          <path d="M0 326 Q156 276 316 318 T640 302" strokeWidth="1.2" opacity="0.54" />
          <path d="M0 350 Q180 314 352 344 T640 336" strokeWidth="0.95" opacity="0.34" />
          {/* Subtle caravan wind-lines */}
          <path d="M74 222 Q112 206 154 214M88 238 Q128 222 174 228" strokeWidth="0.9" opacity="0.38" />
        </g>
      )}

      {variant === "arch" && (
        <g>
          {/* Architectural drafting grid & plumb lines */}
          <path d="M120 24v320M392 24v320M526 24v320" strokeWidth="0.9" opacity="0.22" strokeDasharray="4 6" />
          <path d="M80 76h540M80 316h540" strokeWidth="1.2" opacity="0.4" />
          {/* Outer colonnade arch */}
          <path d="M174 316V176a148 148 0 0 1 296 0v140" strokeWidth="2.2" />
          {/* Nested stepped portal arches */}
          <path d="M214 316V182a108 108 0 0 1 216 0v134" strokeWidth="1.8" />
          <path d="M254 316V190a68 68 0 0 1 136 0v126" strokeWidth="1.5" opacity="0.82" />
          <path d="M290 316V202a32 32 0 0 1 64 0v114" strokeWidth="1.2" opacity="0.6" />
          {/* Architectural perspective rays */}
          <path d="M174 316L290 250M470 316L354 250M214 316L290 270M430 316L354 270" strokeWidth="1" opacity="0.45" />
          {/* Diagonal vault shadow hatching */}
          <path d="M174 176l40-18M174 202l40-18M174 228l40-18M174 254l40-18M174 280l40-18M430 166l40-18M430 192l40-18M430 218l40-18M430 244l40-18M430 270l40-18" strokeWidth="1.05" opacity="0.68" />
          {/* Keystone ticks & stepped plinth */}
          <path d="M322 20v30M152 316h340M136 332h372M120 348h404" strokeWidth="1.6" />
          <path d="M148 316v16M168 316v16M476 316v16M496 316v16" strokeWidth="1.1" opacity="0.55" />
        </g>
      )}
    </svg>
  );
}

function HatchLedgeSvg({ color, id }: { color: string; id: string }) {
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="7"
      className="block w-full overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id={id}
          width="5"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <line x1="0" y1="0" x2="0" y2="7" stroke={color} strokeWidth="1.25" />
        </pattern>
      </defs>
      <line x1="0" y1="1" x2="100%" y2="1" stroke={color} strokeWidth="1.4" />
      <rect x="0" y="1" width="100%" height="6" fill={`url(#${id})`} opacity="0.82" />
    </svg>
  );
}

export function ContourNavbar({
  variant = "drafting",
  theme = "paper",
  artVariant = "canyon",
  onArtVariantChange,
  prefix = "NAV",
  brand,
  items = DEFAULT_CONTOUR_NAV_ITEMS,
  activeId,
  onActiveChange,
  ctaLabel = "Launch",
  onCtaClick,
  scrollProgress,
  sticky = false,
  showCoords = true,
  showIndexDrawer = true,
  showHatchIndicator = true,
  showIndices = true,
  showEmblem = true,
  className,
  style,
}: ContourNavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const rawUid = React.useId();
  const hatchPatternId = `ch-${rawUid.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const drawerId = `cd-${rawUid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [internalActive, setInternalActive] = React.useState<string>(
    items[0]?.id ?? "explore"
  );
  const [internalArt, setInternalArt] = React.useState<ContourArtVariant>(artVariant);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [ctaHovered, setCtaHovered] = React.useState(false);
  const [headerHovered, setHeaderHovered] = React.useState(false);
  const [autoScroll, setAutoScroll] = React.useState(0);

  const activeArt = onArtVariantChange ? artVariant : internalArt;
  const effectiveArt = onArtVariantChange ? artVariant : activeArt;
  const preset = CONTOUR_ART_PRESETS[effectiveArt];
  const resolvedBrand = brand ?? preset.brand;

  const tokens = THEME_TOKENS[theme];
  const currentActiveId = activeId ?? internalActive;
  const focusedItem =
    items.find((it) => it.id === (hoveredId ?? currentActiveId)) ?? items[0];
  const activeIdx = Math.max(
    0,
    items.findIndex((it) => it.id === (hoveredId ?? currentActiveId))
  );

  // Sync controlled artVariant prop changes into fallback internal state smoothly via derivation
  const displayArt = onArtVariantChange ? artVariant : internalArt !== artVariant && !drawerOpen ? artVariant : internalArt;

  React.useEffect(() => {
    if (!sticky || typeof scrollProgress === "number") return;
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setAutoScroll(Math.max(0, Math.min(1, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sticky, scrollProgress]);

  React.useEffect(() => {
    if (!drawerOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, mobileOpen]);

  const progressValue =
    typeof scrollProgress === "number"
      ? Math.max(0, Math.min(1, scrollProgress))
      : sticky
        ? autoScroll
        : items.length > 1
          ? activeIdx / (items.length - 1)
          : 0;

  const handleSelect = (item: ContourNavItem) => {
    if (activeId === undefined) setInternalActive(item.id);
    onActiveChange?.(item.id);
    item.onClick?.();
    setDrawerOpen(false);
    setMobileOpen(false);
  };

  const handleArtChange = (next: ContourArtVariant) => {
    setInternalArt(next);
    onArtVariantChange?.(next);
  };

  const isFloating = variant === "floating";
  const isMinimal = variant === "minimal";
  const displayPreset = CONTOUR_ART_PRESETS[displayArt];

  return (
    <div
      className={cn(
        "relative w-full",
        sticky ? "sticky top-0 z-50" : "z-30",
        isFloating && "px-3 pt-3 sm:px-5 sm:pt-4",
        className
      )}
      style={style}
    >
      <header
        onMouseEnter={() => setHeaderHovered(true)}
        onMouseLeave={() => setHeaderHovered(false)}
        className={cn(
          "relative w-full transition-[background-color,box-shadow,transform] duration-200 backdrop-blur-md",
          isFloating ? "rounded-2xl border-[1.5px]" : "border-b"
        )}
        style={{
          backgroundColor: tokens.surface,
          backgroundImage: tokens.paperGrain,
          backgroundSize: theme === "blueprint" ? "18px 18px" : "8px 8px",
          borderColor: isFloating ? tokens.ink : tokens.line,
          color: tokens.ink,
          boxShadow: isFloating
            ? headerHovered
              ? tokens.shadowHover
              : tokens.shadow
            : undefined,
          transform:
            isFloating && headerHovered && !prefersReducedMotion
              ? "translate(-1px, -1px)"
              : undefined,
        }}
      >
        {/* Architectural corner drafting brackets for floating variant */}
        {isFloating && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1.5 left-4 h-3 w-px"
              style={{ backgroundColor: tokens.ink }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1.5 right-4 h-3 w-px"
              style={{ backgroundColor: tokens.ink }}
            />
          </>
        )}

        <div
          className={cn(
            "mx-auto flex w-full items-center justify-between gap-4 px-5 sm:px-7",
            isMinimal ? "h-14" : "h-16"
          )}
        >
          {/* Left: Emblem + Slash-indexed Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (items[0]) handleSelect(items[0]);
              }}
              className="group flex items-center gap-2 text-xs sm:text-sm font-bold tracking-[0.14em] uppercase cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded-sm"
            >
              {showEmblem && (
                <PlateEmblem artVariant={displayArt} color={tokens.ink} />
              )}
              <span
                className="font-mono font-semibold text-[11px] sm:text-xs transition-opacity group-hover:opacity-70"
                style={{ color: tokens.muted }}
              >
                {prefix}
              </span>
              <span
                aria-hidden="true"
                className="inline-block font-light text-sm transition-transform duration-300 group-hover:rotate-12"
                style={{ color: tokens.muted }}
              >
                /
              </span>
              <span>{resolvedBrand}</span>
            </button>
          </div>

          {/* Center: Dot-Separated Uppercase Links + Gliding Hatch Ledge */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 lg:gap-2.5"
            onMouseLeave={() => setHoveredId(null)}
          >
            {items.map((item, idx) => {
              const isActive = item.id === currentActiveId;
              const isHovered = item.id === hoveredId;
              const dotActive =
                idx > 0 && (isHovered || items[idx - 1]?.id === hoveredId);
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="inline-block h-[4px] w-[4px] transition-all duration-200"
                      style={{
                        backgroundColor: dotActive ? tokens.accentDot : tokens.muted,
                        opacity: dotActive ? 1 : 0.45,
                        borderRadius: dotActive ? "0px" : "9999px",
                        transform: dotActive ? "rotate(45deg) scale(1.2)" : "scale(1)",
                      }}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-current={isActive ? "page" : undefined}
                    className="relative flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded-sm"
                    style={{
                      color: isActive || isHovered ? tokens.ink : tokens.muted,
                    }}
                  >
                    {showIndices && !isMinimal && (
                      <span
                        className="font-mono text-[9px] tabular-nums transition-opacity duration-200"
                        style={{
                          opacity: isActive || isHovered ? 0.72 : 0.34,
                        }}
                      >
                        {item.index ?? String(idx + 1).padStart(2, "0")}
                      </span>
                    )}
                    <span>{item.label}</span>

                    {isActive && showHatchIndicator && (
                      <motion.span
                        layoutId={`${hatchPatternId}-ledge`}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: "spring", stiffness: 420, damping: 32, mass: 0.65 }
                        }
                        className="pointer-events-none absolute -bottom-1 left-1 right-1"
                      >
                        <HatchLedgeSvg
                          color={tokens.hatchColor}
                          id={`${hatchPatternId}-p`}
                        />
                      </motion.span>
                    )}

                    {!isActive && isHovered && showHatchIndicator && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-0.5 left-2 right-2 border-b border-dashed"
                        style={{ borderColor: tokens.line }}
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right: Elevation Readout + Index Drawer Toggle + Ink-Curtain CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {showCoords && !isMinimal && (
              <div
                className="hidden xl:flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] tracking-wide tabular-nums"
                style={{
                  borderColor: tokens.line,
                  backgroundColor: tokens.softFill,
                  color: tokens.muted,
                }}
              >
                <Compass className="h-3 w-3 shrink-0" />
                <span>{hoveredId ? focusedItem?.elevation : displayPreset.elevation}</span>
              </div>
            )}

            {showIndexDrawer && !isMinimal && (
              <button
                type="button"
                aria-expanded={drawerOpen}
                aria-controls={drawerId}
                aria-label={drawerOpen ? "Close field index" : "Open field index"}
                onClick={() => setDrawerOpen((v) => !v)}
                className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                style={{
                  borderColor: drawerOpen ? tokens.ink : tokens.line,
                  backgroundColor: drawerOpen ? tokens.softFill : "transparent",
                  color: tokens.ink,
                }}
              >
                {drawerOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
              </button>
            )}

            {/* Rising Ink-Curtain Action Button */}
            <button
              type="button"
              onClick={onCtaClick}
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg border-[1.4px] px-3.5 sm:px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              style={{
                borderColor: tokens.ink,
                color: ctaHovered ? tokens.ctaTextHover : tokens.ink,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
                style={{
                  backgroundColor: tokens.ctaBgHover,
                  transform: ctaHovered ? "translateY(0%)" : "translateY(102%)",
                }}
              />
              <span className="relative z-10">{ctaLabel}</span>
              <ArrowRight className="relative z-10 h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-md border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              style={{ borderColor: tokens.line, color: tokens.ink }}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Bottom Elevation Ruler Progress Line */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative w-full overflow-hidden",
            isMinimal ? "h-px" : "h-[2px]",
            isFloating && "rounded-b-2xl"
          )}
        >
          <div
            className="h-full origin-left transition-transform duration-300 ease-out"
            style={{
              backgroundColor: tokens.ink,
              opacity: isMinimal ? 0.35 : 0.72,
              transform: `scaleX(${Math.max(0.06, progressValue).toFixed(4)})`,
            }}
          />
        </div>

        {/* Expandable Topographic Field-Index Drawer with Live Line-Art Plate Switcher */}
        <AnimatePresence>
          {drawerOpen && showIndexDrawer && !isMinimal && (
            <motion.div
              id={drawerId}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "absolute inset-x-0 top-full z-40 overflow-hidden border-[1.4px] shadow-xl",
                isFloating ? "mt-2 rounded-2xl" : "mt-0 rounded-b-xl border-t-0"
              )}
              style={{
                backgroundColor: tokens.drawerBg,
                borderColor: tokens.ink,
                color: tokens.ink,
                boxShadow: isFloating ? tokens.shadow : "0 18px 40px rgba(0,0,0,0.14)",
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Index Rows */}
                <div className="md:col-span-6 divide-y" style={{ borderColor: tokens.line }}>
                  {items.map((item, idx) => {
                    const isActive = item.id === currentActiveId;
                    const isHovered = item.id === hoveredId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className="group flex w-full items-start justify-between gap-4 px-5 py-3.5 text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isHovered || isActive ? tokens.softFill : "transparent",
                          borderColor: tokens.line,
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="mt-0.5 font-mono text-[11px] tabular-nums"
                            style={{ color: tokens.muted }}
                          >
                            {item.index ?? String(idx + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase">
                              <span>{item.label}</span>
                              {item.elevation && (
                                <span
                                  className="font-mono text-[10px] font-normal tracking-normal"
                                  style={{ color: tokens.muted }}
                                >
                                  {item.elevation}
                                </span>
                              )}
                            </div>
                            {item.summary && (
                              <p
                                className="mt-1 text-xs leading-relaxed max-w-md"
                                style={{ color: tokens.muted }}
                              >
                                {item.summary}
                              </p>
                            )}
                          </div>
                        </div>
                        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </button>
                    );
                  })}
                </div>

                {/* Right Dynamic Line-Art Drafting Plate + Switcher */}
                <div
                  className="hidden md:flex md:col-span-6 flex-col justify-between border-l p-5"
                  style={{ borderColor: tokens.line }}
                >
                  <div
                    className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider"
                    style={{ color: tokens.muted }}
                  >
                    <span>
                      Plate 0{ALL_ART_VARIANTS.indexOf(displayArt) + 1} · {displayPreset.label}
                    </span>
                    <span className="tabular-nums">{displayPreset.coords}</span>
                  </div>

                  <div
                    className="relative my-3 h-36 w-full overflow-hidden rounded-lg border"
                    style={{
                      borderColor: tokens.line,
                      backgroundColor: tokens.softFill,
                    }}
                  >
                    <ContourLineArt
                      variant={displayArt}
                      color={tokens.ink}
                      className="h-full w-full"
                    />
                  </div>

                  {/* Interactive 5-Plate Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {ALL_ART_VARIANTS.map((art) => {
                        const selected = art === displayArt;
                        return (
                          <button
                            key={art}
                            type="button"
                            onClick={() => handleArtChange(art)}
                            className="rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                            style={{
                              borderColor: selected ? tokens.ink : tokens.line,
                              backgroundColor: selected ? tokens.ink : "transparent",
                              color: selected ? tokens.drawerBg : tokens.muted,
                            }}
                          >
                            {CONTOUR_ART_PRESETS[art].label}
                          </button>
                        );
                      })}
                    </div>
                    <span
                      className="font-mono text-[10px] tabular-nums"
                      style={{ color: tokens.muted }}
                    >
                      ELEV {displayPreset.elevation}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              className="overflow-hidden md:hidden border-t"
              style={{ borderColor: tokens.line, backgroundColor: tokens.drawerBg }}
            >
              <div className="flex flex-col p-3 gap-1">
                {items.map((item, idx) => {
                  const isActive = item.id === currentActiveId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium tracking-[0.12em] uppercase cursor-pointer"
                      style={{
                        backgroundColor: isActive ? tokens.softFill : "transparent",
                        color: isActive ? tokens.ink : tokens.muted,
                      }}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="font-mono text-[10px] opacity-60">
                          {item.index ?? String(idx + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                      </span>
                      {item.elevation && (
                        <span className="font-mono text-[10px] opacity-60">
                          {item.elevation}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}

export default ContourNavbar;
