"use client";

import * as React from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  AudioLines,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Heart,
  Music2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  SlidersHorizontal,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

export type MorphingDockTheme = "dark" | "light";
export type MorphingDockPanelId =
  | "music"
  | "calendar"
  | "notifications"
  | "profile"
  | "settings";

export interface MorphingDockProps {
  theme?: MorphingDockTheme;
  accent?: string;
  panelWidth?: number;
  radius?: number;
  stiffness?: number;
  damping?: number;
  blur?: number;
  defaultOpenId?: MorphingDockPanelId | null;
  closeOnOutsideClick?: boolean;
  className?: string;
}

const TRACK_DURATION = 42;
const COVER_IMAGE =
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80";

const FALLBACK_PANEL_HEIGHTS: Record<MorphingDockPanelId, number> = {
  music: 290,
  calendar: 224,
  notifications: 184,
  profile: 128,
  settings: 178,
};

// 5 buttons * 46px + 4 gaps * 10px + 20px horizontal padding = 290px
const CLOSED_DOCK_WIDTH = 290;

const CALENDAR_EVENTS = [
  { id: "1", time: "10:30", title: "Design Crit · Motion Spec", room: "Studio A" },
  { id: "2", time: "14:00", title: "Shader Review & 60fps Audit", room: "Lab 02" },
  { id: "3", time: "16:45", title: "Kilo UI Release Sync", room: "Main" },
];

const INITIAL_NOTIFICATIONS = [
  { id: "n1", title: "v1.44.0 registry verified", meta: "2m ago", unread: true },
  { id: "n2", title: "New shader preset merged", meta: "18m ago", unread: true },
  { id: "n3", title: "CLI build passed 244 pages", meta: "1h ago", unread: false },
];

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
}

export function MorphingDock({
  theme = "dark",
  accent = "#3478F6",
  panelWidth = 370,
  radius = 30,
  stiffness = 380,
  damping = 34,
  blur = 7,
  defaultOpenId = "music",
  closeOnOutsideClick = true,
  className = "",
}: MorphingDockProps) {
  const dark = theme === "dark";
  const instanceId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const [openId, setOpenId] = React.useState<MorphingDockPanelId | null>(
    defaultOpenId
  );
  const [availableWidth, setAvailableWidth] = React.useState<number>(panelWidth);
  const [measuredHeight, setMeasuredHeight] = React.useState<number>(
    defaultOpenId ? FALLBACK_PANEL_HEIGHTS[defaultOpenId] : 0
  );

  // Music panel state
  const [playing, setPlaying] = React.useState<boolean>(false);
  const [liked, setLiked] = React.useState<boolean>(false);
  const [muted, setMuted] = React.useState<boolean>(false);
  const [shuffle, setShuffle] = React.useState<boolean>(false);
  const [progressSec, setProgressSec] = React.useState<number>(0);

  // Calendar reminders
  const [reminders, setReminders] = React.useState<Record<string, boolean>>({
    "1": true,
    "2": false,
    "3": true,
  });

  // Notifications
  const [notifications, setNotifications] = React.useState(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter((n) => n.unread).length;

  // Profile status
  const [status, setStatus] = React.useState<"Online" | "Focusing" | "Away">(
    "Focusing"
  );

  // Quick settings
  const [reducedMotionToggle, setReducedMotionToggle] = React.useState(false);
  const [hapticsToggle, setHapticsToggle] = React.useState(true);
  const [gainVal, setGainVal] = React.useState(76);

  React.useEffect(() => {
    setOpenId(defaultOpenId);
  }, [defaultOpenId]);

  // Preload album cover so switching back to Music never flashes
  React.useEffect(() => {
    const img = new window.Image();
    img.src = COVER_IMAGE;
  }, []);

  // Track available container width so explicit numeric widths stay responsive
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const updateWidth = () => {
      const w = root.clientWidth;
      if (w > 0) setAvailableWidth(w);
    };
    updateWidth();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Measure active panel content height without layout-FLIP thrash
  React.useLayoutEffect(() => {
    if (!openId) return;
    const el = contentRef.current;
    if (!el) {
      setMeasuredHeight(FALLBACK_PANEL_HEIGHTS[openId]);
      return;
    }

    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        setMeasuredHeight((prev) => (prev === h ? prev : h));
      }
    };

    syncHeight();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [openId, notifications.length, availableWidth, panelWidth]);

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgressSec((p) => (p + 1 > TRACK_DURATION ? 0 : p + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  React.useEffect(() => {
    if (!closeOnOutsideClick || !openId) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [closeOnOutsideClick, openId]);

  const spring = React.useMemo(
    () => ({
      type: "spring" as const,
      stiffness,
      damping,
      mass: 0.85,
    }),
    [stiffness, damping]
  );

  const dockItems: Array<{
    id: MorphingDockPanelId;
    label: string;
    icon: React.ReactNode;
    badge?: boolean;
  }> = [
    { id: "music", label: "Music Player", icon: <Music2 className="h-4 w-4" /> },
    { id: "calendar", label: "Schedule", icon: <Calendar className="h-4 w-4" /> },
    {
      id: "notifications",
      label: "Notifications",
      icon: <Bell className="h-4 w-4" />,
      badge: unreadCount > 0,
    },
    { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    {
      id: "settings",
      label: "Settings",
      icon: <SlidersHorizontal className="h-4 w-4" />,
    },
  ];

  const shellBg = dark ? "bg-[#141416] text-white" : "bg-white text-[#141413]";
  const shellBorder = dark ? "border-white/12" : "border-black/10";
  const mutedText = dark ? "text-white/60" : "text-black/55";
  const btnHover = dark ? "hover:bg-white/10" : "hover:bg-black/6";
  const innerSurface = dark ? "bg-white/[0.06]" : "bg-black/[0.04]";

  const isOpen = openId !== null;
  const openWidth = Math.min(panelWidth, availableWidth);
  const closedWidthSafe = Math.min(CLOSED_DOCK_WIDTH, availableWidth);
  const innerContentWidth = Math.max(200, openWidth - 20);
  const targetRadius = isOpen ? radius : 33;
  const effectiveBlur = Math.min(Math.max(0, blur), 4);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={`relative flex w-full items-center justify-center py-4 select-none ${className}`}
      >
        <motion.div
          initial={false}
          animate={{
            width: isOpen ? openWidth : closedWidthSafe,
            borderRadius: targetRadius,
          }}
          transition={spring}
          style={{
            willChange: "width, border-radius",
            boxShadow: dark
              ? "0 28px 64px -20px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255,255,255,0.08)"
              : "0 24px 54px -18px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.08)",
          }}
          className={`relative overflow-hidden border p-2.5 transition-colors duration-200 ${shellBg} ${shellBorder}`}
        >
          {/* Expandable Morphed Panel Area */}
          <motion.div
            initial={false}
            animate={{
              height: isOpen ? measuredHeight : 0,
              marginBottom: isOpen ? 10 : 0,
              opacity: isOpen ? 1 : 0,
            }}
            transition={spring}
            className="relative overflow-hidden"
            style={{
              borderRadius: `${Math.max(14, radius - 8)}px`,
              willChange: "height, opacity",
              pointerEvents: isOpen ? "auto" : "none",
            }}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {openId && (
                <motion.div
                  key={openId}
                  ref={contentRef}
                  initial={{
                    opacity: 0,
                    y: 6,
                    scale: 0.985,
                    filter: effectiveBlur > 0 ? `blur(${effectiveBlur}px)` : "none",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    y: -4,
                    scale: 0.985,
                    filter: effectiveBlur > 0 ? `blur(${effectiveBlur}px)` : "none",
                  }}
                  transition={{
                    duration: 0.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    width: innerContentWidth,
                    willChange: "transform, opacity",
                  }}
                  className="mx-auto overflow-hidden"
                >
                  {openId === "music" && (
                    <div className="relative h-[290px] w-full overflow-hidden bg-[#101319] text-white">
                      {/* Architectural Album Cover */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={COVER_IMAGE}
                        alt="Golden Hour architectural cover"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/35"
                      />

                      {/* Top Bar */}
                      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
                        <div className="flex items-center gap-2 text-xs font-medium text-white/95">
                          <AudioLines className="h-3.5 w-3.5" />
                          <span>Now playing</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenId(null)}
                          aria-label="Close panel"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/35 text-white/80 transition-colors hover:bg-black/55 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Track Meta & Controls */}
                      <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4">
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <div className="text-[20px] leading-tight font-semibold tracking-tight">
                              Golden Hour
                            </div>
                            <div className="mt-0.5 text-xs text-white/70">
                              North Room
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setLiked((l) => !l)}
                            aria-label="Like track"
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/10"
                          >
                            <Heart
                              className={`h-4 w-4 transition-colors ${
                                liked ? "fill-rose-500 text-rose-500" : "text-white/85"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Scrubber */}
                        <div className="mt-3.5">
                          <input
                            type="range"
                            min={0}
                            max={TRACK_DURATION}
                            value={progressSec}
                            onChange={(e) => setProgressSec(Number(e.target.value))}
                            aria-label="Track progress"
                            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-white"
                          />
                          <div className="mt-1 flex justify-between font-mono text-[10px] text-white/65 tabular-nums">
                            <span>{formatSec(progressSec)}</span>
                            <span>{formatSec(TRACK_DURATION)}</span>
                          </div>
                        </div>

                        {/* Transport Controls */}
                        <div className="mt-2.5 flex items-center justify-between px-2">
                          <button
                            type="button"
                            onClick={() => setShuffle((s) => !s)}
                            aria-label="Shuffle"
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/10"
                            style={{ color: shuffle ? accent : "rgba(255,255,255,0.8)" }}
                          >
                            <Shuffle className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setProgressSec((p) => Math.max(0, p - 10))
                            }
                            aria-label="Back 10 seconds"
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setPlaying((p) => !p)}
                            aria-label={playing ? "Pause" : "Play"}
                            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-black shadow-lg transition-transform active:scale-95"
                          >
                            {playing ? (
                              <Pause className="h-4 w-4 fill-black" />
                            ) : (
                              <Play className="ml-0.5 h-4 w-4 fill-black" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setProgressSec((p) =>
                                Math.min(TRACK_DURATION, p + 10)
                              )
                            }
                            aria-label="Forward 10 seconds"
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10"
                          >
                            <RotateCw className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setMuted((m) => !m)}
                            aria-label={muted ? "Unmute" : "Mute"}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10"
                          >
                            {muted ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {openId === "calendar" && (
                    <div className={`p-4 ${innerSurface}`}>
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-semibold">Today&apos;s Schedule</div>
                          <div className={`font-mono text-[10px] ${mutedText}`}>
                            3 studio sessions
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenId(null)}
                          aria-label="Close schedule"
                          className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full ${btnHover}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {CALENDAR_EVENTS.map((ev) => {
                          const on = Boolean(reminders[ev.id]);
                          return (
                            <div
                              key={ev.id}
                              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${shellBorder}`}
                            >
                              <div className="min-w-0">
                                <div className="truncate text-xs font-medium">
                                  {ev.title}
                                </div>
                                <div className={`font-mono text-[10px] ${mutedText}`}>
                                  {ev.time} · {ev.room}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setReminders((r) => ({ ...r, [ev.id]: !on }))
                                }
                                className="shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors"
                                style={{
                                  backgroundColor: on ? accent : "transparent",
                                  color: on ? "#fff" : undefined,
                                  border: on ? "none" : "1px solid currentColor",
                                  opacity: on ? 1 : 0.6,
                                }}
                              >
                                {on ? "Alert on" : "Mute"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openId === "notifications" && (
                    <div className={`p-4 ${innerSurface}`}>
                      <div className="mb-3 flex items-center justify-between">
                        <div className="text-xs font-semibold">
                          Activity ({unreadCount} unread)
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setNotifications((prev) =>
                              prev.map((n) => ({ ...n, unread: false }))
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-medium"
                          style={{ color: accent }}
                        >
                          <Check className="h-3 w-3" />
                          Mark read
                        </button>
                      </div>
                      <div className="space-y-2">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${shellBorder}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: n.unread ? accent : "transparent",
                                }}
                              />
                              <span className="truncate text-xs">{n.title}</span>
                            </div>
                            <span className={`shrink-0 font-mono text-[10px] ${mutedText}`}>
                              {n.meta}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {openId === "profile" && (
                    <div className={`p-4 ${innerSurface}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="grid h-10 w-10 place-items-center rounded-full font-mono text-xs font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            SD
                          </div>
                          <div>
                            <div className="text-sm font-semibold">Sourodip</div>
                            <div className={`text-[11px] ${mutedText}`}>
                              Design Engineer · Kilo UI
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenId(null)}
                          aria-label="Close profile"
                          className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full ${btnHover}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5">
                        {(["Online", "Focusing", "Away"] as const).map((s) => {
                          const active = status === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setStatus(s)}
                              className={`flex-1 cursor-pointer rounded-lg border py-1.5 font-mono text-[10.5px] transition-colors ${shellBorder}`}
                              style={{
                                backgroundColor: active ? accent : "transparent",
                                color: active ? "#fff" : undefined,
                                borderColor: active ? accent : undefined,
                              }}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openId === "settings" && (
                    <div className={`space-y-3 p-4 ${innerSurface}`}>
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold">Dock Preferences</div>
                        <button
                          type="button"
                          onClick={() => setOpenId(null)}
                          aria-label="Close settings"
                          className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full ${btnHover}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <label className="flex cursor-pointer items-center justify-between text-xs">
                        <span className={mutedText}>Spring Haptics</span>
                        <input
                          type="checkbox"
                          checked={hapticsToggle}
                          onChange={(e) => setHapticsToggle(e.target.checked)}
                          style={{ accentColor: accent }}
                        />
                      </label>

                      <label className="flex cursor-pointer items-center justify-between text-xs">
                        <span className={mutedText}>Quiet Transitions</span>
                        <input
                          type="checkbox"
                          checked={reducedMotionToggle}
                          onChange={(e) => setReducedMotionToggle(e.target.checked)}
                          style={{ accentColor: accent }}
                        />
                      </label>

                      <div className="pt-1">
                        <div className="mb-1 flex justify-between font-mono text-[10px]">
                          <span className={mutedText}>Audio Output</span>
                          <span>{gainVal}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={gainVal}
                          onChange={(e) => setGainVal(Number(e.target.value))}
                          className="h-1 w-full cursor-pointer"
                          style={{ accentColor: accent }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bottom Icon Dock Row */}
          <div className="flex items-center justify-center gap-2.5">
            {dockItems.map((item) => {
              const active = openId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-expanded={active}
                  onClick={() =>
                    setOpenId((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`relative grid h-[46px] w-[46px] shrink-0 cursor-pointer place-items-center rounded-full transition-colors ${btnHover}`}
                >
                  {active && (
                    <motion.span
                      layoutId={`morphing-dock-active-pill-${instanceId}`}
                      transition={spring}
                      className={`absolute inset-0 rounded-full ${innerSurface}`}
                    />
                  )}
                  <span className="relative z-10 grid place-items-center">
                    {active ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      item.icon
                    )}
                  </span>

                  {item.badge && !active && (
                    <span
                      className="absolute top-2.5 right-2.5 z-10 h-2 w-2 rounded-full ring-2"
                      style={{
                        backgroundColor: accent,
                        ["--tw-ring-color" as string]: dark
                          ? "#141416"
                          : "#ffffff",
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export default MorphingDock;
