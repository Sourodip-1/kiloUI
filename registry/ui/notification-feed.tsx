"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  GitPullRequest,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NotificationPreset = "Feed" | "Stack" | "Compact" | "Alerts" | "Inbox";
export type NotificationLayout = "List" | "Stack";
export type NotificationPosition = "Top" | "Bottom";
export type NotificationEntrance = "Morph" | "Slide" | "Scale" | "Fade";
export type NotificationTheme = "Auto" | "Dark" | "Light";

export const NOTIFICATION_PRESETS: Record<
  NotificationPreset,
  {
    layout: NotificationLayout;
    position: NotificationPosition;
    entrance: NotificationEntrance;
    gap: number;
    radius: number;
    padding: number;
    iconSize: number;
    edgeFade: number;
    depthDim: number;
    stackPeek: number;
    stackDepth: number;
    accentColor: string;
    cardColor: string;
  }
> = {
  Feed: {
    layout: "List",
    position: "Top",
    entrance: "Morph",
    gap: 10,
    radius: 20,
    padding: 12,
    iconSize: 40,
    edgeFade: 120,
    depthDim: 0.35,
    stackPeek: 12,
    stackDepth: 3,
    accentColor: "#5227FF",
    cardColor: "#191919",
  },
  Stack: {
    layout: "Stack",
    position: "Top",
    entrance: "Morph",
    gap: 10,
    radius: 20,
    padding: 12,
    iconSize: 40,
    edgeFade: 80,
    depthDim: 0.35,
    stackPeek: 14,
    stackDepth: 3,
    accentColor: "#5227FF",
    cardColor: "#191919",
  },
  Compact: {
    layout: "List",
    position: "Top",
    entrance: "Slide",
    gap: 6,
    radius: 14,
    padding: 9,
    iconSize: 32,
    edgeFade: 90,
    depthDim: 0.25,
    stackPeek: 10,
    stackDepth: 3,
    accentColor: "#38BDF8",
    cardColor: "#161618",
  },
  Alerts: {
    layout: "Stack",
    position: "Bottom",
    entrance: "Scale",
    gap: 12,
    radius: 18,
    padding: 13,
    iconSize: 42,
    edgeFade: 60,
    depthDim: 0.4,
    stackPeek: 12,
    stackDepth: 4,
    accentColor: "#F43F5E",
    cardColor: "#1B1618",
  },
  Inbox: {
    layout: "List",
    position: "Top",
    entrance: "Fade",
    gap: 8,
    radius: 16,
    padding: 11,
    iconSize: 38,
    edgeFade: 140,
    depthDim: 0.3,
    stackPeek: 10,
    stackDepth: 3,
    accentColor: "#10B981",
    cardColor: "#171A19",
  },
};

export interface NotificationFeedItem {
  id: string;
  title: string;
  description: string;
  avatarUrl?: string;
  icon?: "user-plus" | "deploy" | "pr" | "payment" | "security" | "digest" | "bell";
  iconBg?: string;
  iconColor?: string;
  createdAtOffsetMs?: number;
  unread?: boolean;
}

const DEFAULT_NOTIFICATION_POOL: Omit<NotificationFeedItem, "id">[] = [
  {
    title: "Daniel Osei",
    description: "Mentioned you in Release planning",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80",
    unread: true,
    createdAtOffsetMs: 0,
  },
  {
    title: "New team joined",
    description: "Casa Maré started a Team plan trial",
    icon: "user-plus",
    iconBg: "rgba(99, 102, 241, 0.16)",
    iconColor: "#818CF8",
    unread: true,
    createdAtOffsetMs: 4000,
  },
  {
    title: "Elena Vance",
    description: "Approved PR #318 · Design tokens",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80",
    unread: true,
    createdAtOffsetMs: 14000,
  },
  {
    title: "Deploy succeeded",
    description: "Production build v2.4.1 is live",
    icon: "deploy",
    iconBg: "rgba(16, 185, 129, 0.16)",
    iconColor: "#34D399",
    unread: false,
    createdAtOffsetMs: 32000,
  },
  {
    title: "Stripe Webhook",
    description: "Invoice #1042 paid ($49.00)",
    icon: "payment",
    iconBg: "rgba(56, 189, 248, 0.16)",
    iconColor: "#38BDF8",
    unread: true,
    createdAtOffsetMs: 48000,
  },
  {
    title: "Marcus Chen",
    description: "Left 3 comments on Auth flow",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80",
    unread: true,
    createdAtOffsetMs: 75000,
  },
  {
    title: "Security alert",
    description: "New passkey registered on MacBook Pro",
    icon: "security",
    iconBg: "rgba(245, 158, 11, 0.16)",
    iconColor: "#FBBF24",
    unread: false,
    createdAtOffsetMs: 120000,
  },
  {
    title: "Weekly digest",
    description: "42 components shipped this week",
    icon: "digest",
    iconBg: "rgba(236, 72, 153, 0.16)",
    iconColor: "#F472B6",
    unread: false,
    createdAtOffsetMs: 180000,
  },
];

interface LiveEntry extends NotificationFeedItem {
  bornAt: number;
}

function formatRelativeTime(ageMs: number): string {
  const sec = Math.max(0, Math.floor(ageMs / 1000));
  if (sec < 3) return "now";
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  return `${hr}h`;
}

function renderIconGlyph(icon?: NotificationFeedItem["icon"]) {
  switch (icon) {
    case "user-plus":
      return <UserPlus className="h-4 w-4" />;
    case "deploy":
      return <CheckCircle2 className="h-4 w-4" />;
    case "pr":
      return <GitPullRequest className="h-4 w-4" />;
    case "payment":
      return <CreditCard className="h-4 w-4" />;
    case "security":
      return <ShieldCheck className="h-4 w-4" />;
    case "digest":
      return <Sparkles className="h-4 w-4" />;
    default:
      return <Bell className="h-4 w-4" />;
  }
}

export interface NotificationFeedProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Custom notification templates cycled into the live feed */
  items?: Omit<NotificationFeedItem, "id">[];
  /** Visual preset */
  preset?: NotificationPreset;
  /** Feed layout mode */
  layout?: NotificationLayout;
  /** Feed anchor position */
  position?: NotificationPosition;
  /** Card entrance animation style */
  entrance?: NotificationEntrance;
  /** Color theme mode */
  theme?: NotificationTheme;
  /** Milliseconds between incoming notifications (800 to 6000, default: 2600) */
  interval?: number;
  /** Entrance animation duration in seconds (0.20 to 1.50, default: 0.85) */
  duration?: number;
  /** Number of items seeded initially (1 to 6, default: 4) */
  initialItems?: number;
  /** Maximum visible items retained in feed (2 to 12, default: 8) */
  maxItems?: number;
  /** Vertical gap between cards in List layout (4 to 24, default: 10) */
  gap?: number;
  /** Card border radius in px (6 to 28, default: 20) */
  radius?: number;
  /** Card inner padding in px (6 to 24, default: 12) */
  padding?: number;
  /** Avatar/icon badge size in px (28 to 56, default: 40) */
  iconSize?: number;
  /** Edge mask fade height in px (0 to 200, default: 120) */
  edgeFade?: number;
  /** Dimming factor on deeper stacked cards (0.00 to 0.80, default: 0.35) */
  depthDim?: number;
  /** Vertical peek offset between stacked cards in px (4 to 28, default: 12) */
  stackPeek?: number;
  /** Maximum stacked cards behind front card (1 to 5, default: 3) */
  stackDepth?: number;
  /** Expand stacked cards into a list on hover (default: true) */
  expandOnHover?: boolean;
  /** Pause incoming stream on hover (default: true) */
  pauseOnHover?: boolean;
  /** Allow horizontal swipe to dismiss cards (default: true) */
  swipeToDismiss?: boolean;
  /** Live-updating relative timestamps (default: true) */
  liveTime?: boolean;
  /** Show unread accent dot (default: true) */
  unreadDot?: boolean;
  /** Stagger initial items on mount (default: true) */
  intro?: boolean;
  /** Unread dot accent hex color (default: "#5227FF") */
  accentColor?: string;
  /** Card background hex color in dark mode (default: "#191919") */
  cardColor?: string;
}

/**
 * NotificationFeed renders a live-streaming activity & notification feed with
 * List/Stack layouts, Morph/Slide/Scale/Fade entrances, and swipe-to-dismiss.
 */
export function NotificationFeed({
  items = DEFAULT_NOTIFICATION_POOL,
  preset = "Feed",
  layout,
  position,
  entrance,
  theme = "Auto",
  interval = 2600,
  duration = 0.85,
  initialItems = 4,
  maxItems = 8,
  gap,
  radius,
  padding,
  iconSize,
  edgeFade,
  depthDim,
  stackPeek,
  stackDepth,
  expandOnHover = true,
  pauseOnHover = true,
  swipeToDismiss = true,
  liveTime = true,
  unreadDot = true,
  intro = true,
  accentColor,
  cardColor,
  className,
  style,
  ...props
}: NotificationFeedProps) {
  const presetCfg = NOTIFICATION_PRESETS[preset] ?? NOTIFICATION_PRESETS.Feed;
  const resolvedLayout = layout ?? presetCfg.layout;
  const resolvedPosition = position ?? presetCfg.position;
  const resolvedEntrance = entrance ?? presetCfg.entrance;
  const resolvedGap = gap ?? presetCfg.gap;
  const resolvedRadius = radius ?? presetCfg.radius;
  const resolvedPadding = padding ?? presetCfg.padding;
  const resolvedIconSize = iconSize ?? presetCfg.iconSize;
  const resolvedEdgeFade = edgeFade ?? presetCfg.edgeFade;
  const resolvedDepthDim = depthDim ?? presetCfg.depthDim;
  const resolvedStackPeek = stackPeek ?? presetCfg.stackPeek;
  const resolvedStackDepth = Math.max(1, Math.min(5, Math.round(stackDepth ?? presetCfg.stackDepth)));
  const resolvedAccent = accentColor ?? presetCfg.accentColor;
  const resolvedCard = cardColor ?? presetCfg.cardColor;

  const pool = items.length > 0 ? items : DEFAULT_NOTIFICATION_POOL;
  const seedCount = Math.max(1, Math.min(6, Math.round(initialItems)));
  const safeMax = Math.max(2, Math.min(12, Math.round(maxItems)));

  const seqRef = React.useRef(seedCount);
  const [feed, setFeed] = React.useState<LiveEntry[]>(() => {
    const now = Date.now();
    return Array.from({ length: seedCount }, (_, idx) => {
      const tpl = pool[idx % pool.length];
      return {
        ...tpl,
        id: `notif-seed-${idx}`,
        bornAt: now - (tpl.createdAtOffsetMs ?? idx * 4000),
      };
    });
  });

  const [isHovered, setIsHovered] = React.useState(false);
  const [nowTick, setNowTick] = React.useState(() => Date.now());
  const [failedAvatars, setFailedAvatars] = React.useState<Record<string, boolean>>({});

  // Keep feed length clamped to maxItems
  React.useEffect(() => {
    setFeed((prev) => prev.slice(0, safeMax));
  }, [safeMax]);

  // Live relative clock ticker
  React.useEffect(() => {
    if (!liveTime) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [liveTime]);

  // Stream new notifications
  React.useEffect(() => {
    if (pauseOnHover && isHovered) return;
    const ms = Math.max(600, interval);
    const id = window.setInterval(() => {
      const idx = seqRef.current++;
      const tpl = pool[idx % pool.length];
      const entry: LiveEntry = {
        ...tpl,
        id: `notif-${idx}-${Date.now()}`,
        bornAt: Date.now(),
        unread: true,
      };
      setFeed((prev) => [entry, ...prev].slice(0, safeMax));
    }, ms);
    return () => window.clearInterval(id);
  }, [interval, isHovered, pauseOnHover, pool, safeMax]);

  const dismissItem = React.useCallback((id: string) => {
    setFeed((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const markRead = React.useCallback((id: string) => {
    setFeed((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  }, []);

  const isLight = theme === "Light";
  const isStackCollapsed = resolvedLayout === "Stack" && !(expandOnHover && isHovered);
  const orderedFeed = resolvedPosition === "Bottom" ? [...feed].reverse() : feed;

  const maskGradient =
    resolvedEdgeFade > 0 && !isStackCollapsed
      ? resolvedPosition === "Bottom"
        ? `linear-gradient(to bottom, transparent 0px, black ${resolvedEdgeFade}px, black 100%)`
        : `linear-gradient(to bottom, black calc(100% - ${resolvedEdgeFade}px), transparent 100%)`
      : undefined;

  const getInitialVariant = (index: number) => {
    const delay = intro && index < seedCount ? index * 0.06 : 0;
    if (resolvedEntrance === "Slide") {
      return {
        initial: { opacity: 0, x: 28, scale: 0.98 },
        animate: { opacity: 1, x: 0, scale: 1, transition: { duration: duration * 0.55, delay, ease: [0.22, 1, 0.36, 1] as const } },
        exit: { opacity: 0, x: -24, scale: 0.96, transition: { duration: 0.22 } },
      };
    }
    if (resolvedEntrance === "Scale") {
      return {
        initial: { opacity: 0, scale: 0.84 },
        animate: { opacity: 1, scale: 1, transition: { duration: duration * 0.5, delay, ease: [0.22, 1, 0.36, 1] as const } },
        exit: { opacity: 0, scale: 0.84, transition: { duration: 0.2 } },
      };
    }
    if (resolvedEntrance === "Fade") {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: duration * 0.55, delay } },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      };
    }
    // Morph default
    return {
      initial: { opacity: 0, y: resolvedPosition === "Bottom" ? 18 : -18, scale: 0.92, filter: "blur(6px)" },
      animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: { duration: duration * 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
      },
      exit: { opacity: 0, scale: 0.92, filter: "blur(4px)", transition: { duration: 0.24 } },
    };
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative w-full h-full flex flex-col items-center overflow-hidden select-none p-5 sm:p-6",
        resolvedPosition === "Bottom" ? "justify-end" : "justify-start",
        theme === "Auto" && "text-[var(--text-primary)]",
        className
      )}
      style={style}
      {...props}
    >
      <div
        className={cn(
          "relative w-full max-w-[380px] flex flex-col",
          resolvedPosition === "Bottom" ? "justify-end" : "justify-start"
        )}
        style={{
          gap: isStackCollapsed ? 0 : `${resolvedGap}px`,
          maskImage: maskGradient,
          WebkitMaskImage: maskGradient,
          minHeight: isStackCollapsed ? `${resolvedIconSize + resolvedPadding * 2 + resolvedStackDepth * resolvedStackPeek + 12}px` : undefined,
        }}
      >
        <AnimatePresence initial={intro} mode="popLayout">
          {orderedFeed.map((item, idx) => {
            const stackIdx =
              resolvedPosition === "Bottom" ? orderedFeed.length - 1 - idx : idx;
            const visibleInStack = !isStackCollapsed || stackIdx <= resolvedStackDepth;
            if (!visibleInStack) return null;

            const anim = getInitialVariant(idx);
            const ageMs = nowTick - item.bornAt;
            const timeLabel = liveTime ? formatRelativeTime(ageMs) : "now";
            const initials = item.title
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s.charAt(0).toUpperCase())
              .join("");

            const stackOffsetY = isStackCollapsed
              ? (resolvedPosition === "Bottom" ? -1 : 1) * stackIdx * resolvedStackPeek
              : 0;
            const stackScale = isStackCollapsed ? Math.max(0.82, 1 - stackIdx * 0.05) : 1;
            const stackOpacity = isStackCollapsed
              ? Math.max(0.15, 1 - stackIdx * resolvedDepthDim * 0.65)
              : Math.max(0.2, 1 - idx * (resolvedDepthDim * 0.14));

            return (
              <motion.div
                key={item.id}
                layout
                initial={anim.initial}
                animate={{
                  ...anim.animate,
                  y: stackOffsetY,
                  scale: stackScale,
                  opacity: stackOpacity,
                }}
                exit={anim.exit}
                drag={swipeToDismiss ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={(_, info) => {
                  if (swipeToDismiss && Math.abs(info.offset.x) > 85) {
                    dismissItem(item.id);
                  }
                }}
                onClick={() => markRead(item.id)}
                style={{
                  borderRadius: `${resolvedRadius}px`,
                  padding: `${resolvedPadding}px`,
                  backgroundColor: isLight ? "#FFFFFF" : resolvedCard,
                  zIndex: 50 - stackIdx,
                  position: isStackCollapsed && stackIdx > 0 ? "absolute" : "relative",
                  top: isStackCollapsed && stackIdx > 0 && resolvedPosition === "Top" ? 0 : undefined,
                  bottom: isStackCollapsed && stackIdx > 0 && resolvedPosition === "Bottom" ? 0 : undefined,
                  left: isStackCollapsed && stackIdx > 0 ? 0 : undefined,
                  right: isStackCollapsed && stackIdx > 0 ? 0 : undefined,
                }}
                className={cn(
                  "w-full flex items-center gap-3 border shadow-[0_10px_30px_rgba(0,0,0,0.35)] cursor-pointer transition-colors",
                  isLight
                    ? "border-black/10 text-neutral-900"
                    : "border-white/[0.07] text-white"
                )}
              >
                {/* Avatar / Icon Badge */}
                <div
                  style={{
                    width: `${resolvedIconSize}px`,
                    height: `${resolvedIconSize}px`,
                    borderRadius: `${Math.max(8, Math.round(resolvedRadius * 0.55))}px`,
                    backgroundColor:
                      item.iconBg ||
                      (isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"),
                    color: item.iconColor || resolvedAccent,
                  }}
                  className="relative shrink-0 overflow-hidden flex items-center justify-center font-semibold text-xs"
                >
                  {item.avatarUrl && !failedAvatars[item.id] ? (
                    <img
                      src={item.avatarUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedAvatars((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : item.avatarUrl ? (
                    <span>{initials}</span>
                  ) : (
                    renderIconGlyph(item.icon)
                  )}
                </div>

                {/* Title & Description */}
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold leading-tight truncate">
                    {item.title}
                  </div>
                  <div
                    className={cn(
                      "text-[12px] leading-snug truncate mt-0.5",
                      isLight ? "text-neutral-500" : "text-white/55"
                    )}
                  >
                    {item.description}
                  </div>
                </div>

                {/* Timestamp & Unread Dot */}
                <div className="flex items-center gap-1.5 shrink-0 self-start pt-0.5">
                  <span
                    className={cn(
                      "text-[11px] font-mono tabular-nums",
                      isLight ? "text-neutral-400" : "text-white/40"
                    )}
                  >
                    {timeLabel}
                  </span>
                  {unreadDot && item.unread !== false && (
                    <span
                      style={{ backgroundColor: resolvedAccent }}
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
