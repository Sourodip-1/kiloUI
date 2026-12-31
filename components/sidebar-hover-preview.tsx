"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { VectorComponentIcon } from "@/components/vector-icons";
import { ComponentPreviewStage } from "@/components/component-preview-stage";

export interface HoverState {
  item: RegistryItem;
  top: number;
  sidebarRight: number;
  variant?: string;
}

interface SidebarHoverPreviewProps {
  hoverState: HoverState | null;
  onMouseEnterPreview?: () => void;
  onMouseLeavePreview?: () => void;
  isCollapsed?: boolean;
  panelRef?: React.RefObject<HTMLDivElement | null>;
}

const emptySubscribe = () => () => {};

function subscribeHoverMedia(callback: () => void) {
  const media = window.matchMedia("(hover: hover) and (pointer: fine)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getCanHoverSnapshot() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function SidebarHoverPreview({
  hoverState,
  onMouseEnterPreview,
  onMouseLeavePreview,
  panelRef,
}: SidebarHoverPreviewProps) {
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const canHover = React.useSyncExternalStore(
    subscribeHoverMedia,
    getCanHoverSnapshot,
    () => false
  );
  const [cached, setCached] = React.useState<HoverState | null>(hoverState);
  const [measuredHeight, setMeasuredHeight] = React.useState<number>(310);
  const [viewportHeight, setViewportHeight] = React.useState<number>(() =>
    typeof window !== "undefined" ? window.innerHeight : 900
  );
  const cardRef = React.useRef<HTMLDivElement | null>(null);

  // Keep previous item mounted briefly for exit transition without synchronous setState in effect
  if (hoverState && hoverState !== cached) {
    setCached(hoverState);
  }

  React.useEffect(() => {
    if (hoverState) return;
    const timer = setTimeout(() => {
      setCached(null);
    }, 220);
    return () => clearTimeout(timer);
  }, [hoverState]);

  React.useEffect(() => {
    const handleResize = () => setViewportHeight(window.innerHeight);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  React.useLayoutEffect(() => {
    if (cardRef.current) {
      const height = cardRef.current.offsetHeight;
      if (height > 0) {
        setMeasuredHeight(height);
      }
    }
  }, [cached]);

  const setCardRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      cardRef.current = node;
      if (panelRef) {
        panelRef.current = node;
      }
    },
    [panelRef]
  );

  const handleMouseLeave = () => {
    onMouseLeavePreview?.();
  };

  const current = hoverState ?? cached;
  const isVisible = Boolean(hoverState);

  if (!mounted || !canHover || !current) return null;

  const rawTop = current.top - measuredHeight / 2;
  const clampedTop = Math.max(16, Math.min(viewportHeight - measuredHeight - 16, rawTop));

  const item = current.item;
  const leftPosition = current.sidebarRight + 12;

  const content = (
    <div
      ref={setCardRef}
      onMouseEnter={onMouseEnterPreview}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "fixed",
        top: `${clampedTop}px`,
        left: `${leftPosition}px`,
        transform: isVisible ? "scale(1)" : "scale(0.96)",
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? "auto" : "none",
        transition:
          "top 260ms cubic-bezier(0.16, 1, 0.3, 1), transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease",
      }}
      className={cn(
        "z-50 w-[310px] max-h-[calc(100vh-32px)] flex flex-col rounded-2xl border border-[var(--border)]/75 bg-[var(--surface-elevated)]/95 backdrop-blur-xl overflow-hidden select-none",
        "shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.06)]"
      )}
    >
      {/* 1. Header with Physics Icon & Tags */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border)] bg-[var(--surface-secondary)]/50">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-[var(--surface-tertiary)] flex items-center justify-center shrink-0 border border-[var(--border)]">
            <VectorComponentIcon
              name={item.name}
              className="h-3.5 w-3.5 text-[var(--accent-green)] transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <div>
            <h4 className="font-mono text-xs font-semibold text-[var(--text-primary)] leading-tight flex items-center gap-1.5">
              <span>{item.title}</span>
              {current.variant && (
                <span className="text-[10px] text-[var(--accent-green)] font-mono font-bold capitalize">
                  ({current.variant})
                </span>
              )}
            </h4>
            <span className="font-mono text-[9px] text-[var(--text-muted)]">
              {item.category} {current.variant ? "• Variant Preview" : ""}
            </span>
          </div>
        </div>

        <Link
          href={
            current.variant
              ? `/components/${item.name}?variant=${encodeURIComponent(current.variant)}`
              : `/components/${item.name}`
          }
          prefetch={false}
          className="flex items-center gap-1 font-mono text-[10px] text-[var(--accent-green)] hover:underline shrink-0 group/link"
        >
          <span>Explore</span>
          <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
        </Link>
      </div>

      {/* 2. Interactive Live Physics Preview Canvas */}
      <div
        className={cn(
          "bg-[var(--canvas-bg)] flex items-center justify-center w-full aspect-[16/10] relative border-b border-[var(--border)] overflow-hidden shrink-0",
          !(
            item.category === "Cursors" ||
            item.category === "Heroes" ||
            item.category === "Backgrounds & Shaders" ||
            item.name === "circular-gallery" ||
            item.name === "not-found-screen" ||
            item.name === "arc-list" ||
            item.name === "tuck-pile-footer" ||
            item.name === "grain-dissolve" ||
            item.name === "dot-matrix-loader" ||
            item.name === "blurred-carousel" ||
            item.name === "scroll-marquee" ||
            item.name === "directional-marquee" ||
            item.name === "dashboard-shell"
          ) && "p-2.5"
        )}
      >
        {/* Subtle grid pattern background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(var(--canvas-grid-dot) 1px, transparent 1px)",
            backgroundSize: "12px 12px",
          }}
        />

        <div className="w-full h-full flex items-center justify-center pointer-events-auto relative z-10 overflow-hidden">
          <ComponentPreviewStage
            item={item}
            interactive={false}
            showKnobs={false}
            activeVariant={current.variant}
            className="border-none bg-transparent p-0 shadow-none space-y-0 w-full h-full"
          />
        </div>
      </div>

      {/* 3. Description & Metadata Footer */}
      <div className="p-3 bg-[var(--surface-secondary)]/30 space-y-2">
        <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60 text-[10px] font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5 truncate">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]/60 shrink-0" />
            <span className="truncate">{item.files[0]?.name || `${item.name}.tsx`}</span>
          </div>
          <span className="text-[9px] uppercase tracking-wider text-[var(--text-muted)] shrink-0 ml-2">
            Click to open
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
