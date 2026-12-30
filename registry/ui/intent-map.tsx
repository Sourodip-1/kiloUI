"use client";

import * as React from "react";
import {
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Gauge,
  Layers,
  Sparkles,
  Terminal,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useIntentMap,
  type IntentPrediction,
  type IntentTarget,
} from "@/packages/primitives";

export type IntentMapVariant = "github-primer" | "vercel-geist" | "palantir-blueprint";

export interface IntentMapProps {
  /** Kilo UI design-system preset variant. */
  variant?: IntentMapVariant;
  /** Lookahead window in milliseconds for anticipating diagonal cursor motion. */
  lookaheadMs?: number;
  /** Display subtle translucent cursor guide line & safe triangle overlay. */
  showGuide?: boolean;
  /** Optional override for reduced-motion behavior. */
  reducedMotion?: boolean;
  className?: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  blurb: string;
  links: { title: string; desc: string; key: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "primitives",
    label: "Primitives",
    icon: Layers,
    blurb: "Zero-dependency building blocks ready for React 19.",
    links: [
      { title: "Buttons & Actions", desc: "Tactile press & focus states", key: "⌘1" },
      { title: "Overlays & Dialogs", desc: "Smooth spring entrances", key: "⌘2" },
      { title: "Cards & Grids", desc: "Balanced hairline layouts", key: "⌘3" },
      { title: "Navigation Rails", desc: "Predictable hover behavior", key: "⌘4" },
    ],
  },
  {
    id: "motion",
    label: "Motion",
    icon: Sparkles,
    blurb: "Calm, purposeful choreography tuned for clarity.",
    links: [
      { title: "Spring Curves", desc: "Natural settle with no bounce", key: "⌘1" },
      { title: "Scroll Reveals", desc: "Progressive viewport fades", key: "⌘2" },
      { title: "Wave Transitions", desc: "Origin-aware screen wipes", key: "⌘3" },
      { title: "Reduced Motion", desc: "Instant accessible fallbacks", key: "⌘4" },
    ],
  },
  {
    id: "optics",
    label: "Optics",
    icon: Compass,
    blurb: "Hardware-light surfaces without muddy shadows.",
    links: [
      { title: "Rim Lighting", desc: "Directional bezel catch-light", key: "⌘1" },
      { title: "Noise Reveals", desc: "Organic shader dissolves", key: "⌘2" },
      { title: "Surface Tokens", desc: "Dark and light parity", key: "⌘3" },
      { title: "Sharp Borders", desc: "Crisp 1px separation", key: "⌘4" },
    ],
  },
  {
    id: "performance",
    label: "Performance",
    icon: Gauge,
    blurb: "Fast scrolls and responsive menus under load.",
    links: [
      { title: "Adaptive Feeds", desc: "Stays fluid during fast flicks", key: "⌘1" },
      { title: "Audio Pre-Pass", desc: "Smooth real-time visuals", key: "⌘2" },
      { title: "SSR Safe Hooks", desc: "Zero hydration mismatches", key: "⌘3" },
      { title: "Tiny Footprints", desc: "No heavy runtime wrappers", key: "⌘4" },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    icon: Terminal,
    blurb: "Drop straight into Next.js, Vite, or any agent workflow.",
    links: [
      { title: "kilo-ui CLI", desc: "Install any primitive directly", key: "⌘1" },
      { title: "MCP Server", desc: "Live AI assistant context", key: "⌘2" },
      { title: "Design Systems", desc: "88 curated token presets", key: "⌘3" },
      { title: "TypeScript API", desc: "Strict end-to-end types", key: "⌘4" },
    ],
  },
];

const RAIL_W = 190;
const ROW_H = 48;
const PAD = 12;
const SUB_X = PAD + RAIL_W + 14;
const SUB_W = 350;
const SUB_H = NAV_GROUPS.length * ROW_H;

const TARGETS: IntentTarget[] = NAV_GROUPS.map((item, idx) => ({
  id: item.id,
  rect: { x: PAD, y: PAD + idx * ROW_H, width: RAIL_W, height: ROW_H },
  submenuRect: { x: SUB_X, y: PAD, width: SUB_W, height: SUB_H },
  priority: 1,
}));

function getMenuTheme(variant: IntentMapVariant) {
  if (variant === "palantir-blueprint") {
    return {
      bg: "#161b20",
      panel: "#1f252b",
      hover: "#29313a",
      fg: "#f0f4f8",
      muted: "#95a2b0",
      border: "#343e49",
      accent: "#4c90f0",
      radius: "4px",
      pillRadius: "2px",
    };
  }
  if (variant === "vercel-geist") {
    return {
      bg: "#070709",
      panel: "#0f0f11",
      hover: "#19191d",
      fg: "#f4f4f5",
      muted: "#8e8e93",
      border: "rgba(255,255,255,0.11)",
      accent: "#f4f4f5",
      radius: "12px",
      pillRadius: "6px",
    };
  }
  return {
    bg: "#0d1117",
    panel: "#151b23",
    hover: "#1f2733",
    fg: "#f0f6fc",
    muted: "#9198a1",
    border: "#30363d",
    accent: "#4493f8",
    radius: "10px",
    pillRadius: "6px",
  };
}

export function IntentMap({
  variant = "github-primer",
  lookaheadMs = 140,
  showGuide: showGuideProp = true,
  reducedMotion: reducedMotionOverride,
  className,
}: IntentMapProps) {
  const theme = getMenuTheme(variant);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = React.useState("primitives");
  const [showGuide, setShowGuide] = React.useState(showGuideProp);
  const [lastShowGuideProp, setLastShowGuideProp] = React.useState(showGuideProp);
  if (showGuideProp !== lastShowGuideProp) {
    setLastShowGuideProp(showGuideProp);
    setShowGuide(showGuideProp);
  }
  const [pointer, setPointer] = React.useState({ x: PAD + 110, y: PAD + 24 });
  const [prediction, setPrediction] = React.useState<IntentPrediction>({
    directTargetId: "primitives",
    predictedTargetId: "primitives",
    predictedPoint: { x: PAD + 110, y: PAD + 24 },
    velocity: { x: 0, y: 0 },
    confidence: 0.9,
    submenuSafeTriangleActive: false,
    safeTriangle: null,
    prewarmIds: ["primitives"],
  });

  const { reducedMotion, recordPointer } = useIntentMap(containerRef, TARGETS, {
    cellSize: 56,
    lookaheadMs,
    reducedMotionOverride,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pred = recordPointer(x, y, activeId);
    setPointer({ x, y });
    setPrediction(pred);

    if (
      pred.directTargetId &&
      pred.directTargetId !== activeId &&
      !pred.submenuSafeTriangleActive
    ) {
      setActiveId(pred.directTargetId);
    }
  };

  const activeGroup = NAV_GROUPS.find((g) => g.id === activeId) ?? NAV_GROUPS[0];

  return (
    <div
      className={cn("w-full max-w-[590px] border overflow-hidden select-none", className)}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        borderRadius: theme.radius,
        color: theme.fg,
      }}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b text-xs"
        style={{ borderColor: theme.border }}
      >
        <span className="font-medium">
          Move diagonally to open any submenu smoothly
        </span>
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            borderColor: showGuide ? theme.accent : theme.border,
            backgroundColor: showGuide ? theme.hover : "transparent",
            color: showGuide ? theme.fg : theme.muted,
            borderRadius: theme.pillRadius,
          }}
        >
          {showGuide ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
          {showGuide ? "Hide Guide" : "Show Guide"}
        </button>
      </div>

      {/* Interactive mega-menu stage */}
      <div
        ref={containerRef}
        onPointerMove={handleMove}
        className="relative h-[264px] w-full overflow-x-auto overflow-y-hidden"
      >
        <div className="relative h-full min-w-[580px]">
          {/* Left parent rail */}
          <div
            className="absolute border overflow-hidden"
            style={{
              left: PAD,
              top: PAD,
              width: RAIL_W,
              height: SUB_H,
              backgroundColor: theme.panel,
              borderColor: theme.border,
              borderRadius: theme.radius,
            }}
          >
            {NAV_GROUPS.map((group) => {
              const Icon = group.icon;
              const isActive = group.id === activeId;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveId(group.id)}
                  className="relative flex w-full items-center justify-between px-3 text-[12.5px] font-medium transition-colors cursor-pointer"
                  style={{
                    height: ROW_H,
                    backgroundColor: isActive ? theme.hover : "transparent",
                    color: isActive ? theme.fg : theme.muted,
                  }}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2.5 bottom-2.5 w-[2px]"
                      style={{ backgroundColor: theme.accent }}
                    />
                  )}
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="size-3.5 shrink-0" />
                    {group.label}
                  </span>
                  <ChevronRight className="size-3.5 opacity-55" />
                </button>
              );
            })}
          </div>

          {/* Right flyout panel */}
          <div
            className="absolute border p-4 flex flex-col justify-between"
            style={{
              left: SUB_X,
              top: PAD,
              width: SUB_W,
              height: SUB_H,
              backgroundColor: theme.panel,
              borderColor: prediction.submenuSafeTriangleActive ? theme.accent : theme.border,
              borderRadius: theme.radius,
            }}
          >
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold">{activeGroup.label}</h4>
                <p className="text-[11.5px]" style={{ color: theme.muted }}>
                  {activeGroup.blurb}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {activeGroup.links.map((lnk) => (
                  <div
                    key={lnk.title}
                    className="group rounded border p-2.5 transition-colors cursor-pointer"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bg,
                      borderRadius: theme.pillRadius,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11.5px] font-medium truncate">{lnk.title}</span>
                      <span className="font-mono text-[9.5px]" style={{ color: theme.muted }}>
                        {lnk.key}
                      </span>
                    </div>
                    <p className="text-[10.5px] mt-0.5 truncate" style={{ color: theme.muted }}>
                      {lnk.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t text-[11px]" style={{ borderColor: theme.border }}>
              <span style={{ color: theme.muted }}>
                {prediction.submenuSafeTriangleActive ? "Menu locked while crossing" : "Ready to switch"}
              </span>
              <span className="inline-flex items-center gap-1 font-medium" style={{ color: theme.accent }}>
                Explore
                <ArrowUpRight className="size-3" />
              </span>
            </div>
          </div>

          {/* Optional clean translucent guide overlay */}
          {showGuide && !reducedMotion && (
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
              {prediction.safeTriangle && (
                <polygon
                  points={prediction.safeTriangle.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ")}
                  fill={theme.accent}
                  fillOpacity={prediction.submenuSafeTriangleActive ? 0.14 : 0.05}
                  stroke={theme.accent}
                  strokeOpacity={prediction.submenuSafeTriangleActive ? 0.85 : 0.35}
                  strokeDasharray="3 4"
                  strokeWidth={1}
                />
              )}
              <line
                x1={pointer.x}
                y1={pointer.y}
                x2={Math.max(0, Math.min(570, prediction.predictedPoint.x))}
                y2={Math.max(0, Math.min(260, prediction.predictedPoint.y))}
                stroke={theme.accent}
                strokeWidth={1.5}
              />
              <circle cx={pointer.x} cy={pointer.y} r={3} fill={theme.fg} />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

export default IntentMap;
