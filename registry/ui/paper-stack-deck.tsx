"use client";

import * as React from "react";

export type PaperStackTheme = "nocturne" | "alabaster" | "mist" | "parchment";

export type PaperCardMark = "circle" | "cross" | "wave" | "frame";

export interface PaperStackCard {
  code: string;
  title: string;
  body: string;
  mark?: PaperCardMark;
}

export interface PaperStackDeckProps {
  theme?: PaperStackTheme;
  cards?: PaperStackCard[];
  className?: string;
}

const DEFAULT_CARDS: PaperStackCard[] = [
  {
    code: "CARD 01",
    title: "Restraint",
    body: "Remove ornament until only structure, proportion, and intent remain.",
    mark: "circle",
  },
  {
    code: "CARD 02",
    title: "Hairline",
    body: "1px architectural dividers create clarity without heavy drop shadows.",
    mark: "cross",
  },
  {
    code: "CARD 03",
    title: "Inertia",
    body: "Interfaces should respond to velocity and settle with physical calm.",
    mark: "wave",
  },
  {
    code: "CARD 04",
    title: "Legibility",
    body: "Generous whitespace turns dense technical metadata into quiet reading.",
    mark: "frame",
  },
];

const THEMES: Record<
  PaperStackTheme,
  {
    surface: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    shadow: string;
  }
> = {
  nocturne: {
    surface: "#151513",
    ink: "#F4F3EE",
    muted: "#8A8880",
    border: "rgba(244, 243, 238, 0.11)",
    accent: "#E8A838",
    shadow: "0 16px 36px -14px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.35)",
  },
  alabaster: {
    surface: "#FFFFFF",
    ink: "#141413",
    muted: "#78756E",
    border: "rgba(20, 20, 19, 0.10)",
    accent: "#D94E28",
    shadow: "0 12px 32px -16px rgba(20,20,19,0.10), 0 1px 2px rgba(20,20,19,0.04)",
  },
  mist: {
    surface: "#FFFFFF",
    ink: "#0F172A",
    muted: "#64748B",
    border: "rgba(15, 23, 42, 0.10)",
    accent: "#2563EB",
    shadow: "0 12px 32px -16px rgba(15,23,42,0.10), 0 1px 2px rgba(15,23,42,0.04)",
  },
  parchment: {
    surface: "#F9F7F3",
    ink: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.12)",
    accent: "#1F5C4A",
    shadow: "0 12px 32px -16px rgba(28,25,23,0.11), 0 1px 2px rgba(28,25,23,0.05)",
  },
};

function renderMark(mark: PaperCardMark | undefined, accent: string) {
  switch (mark) {
    case "cross":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32">
          <line x1="2" y1="16" x2="30" y2="16" stroke={accent} strokeWidth={1} />
          <line x1="16" y1="2" x2="16" y2="30" stroke={accent} strokeWidth={1} />
        </svg>
      );
    case "wave":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32">
          <path
            d="M2 22 Q10 4, 16 16 T30 10"
            stroke={accent}
            strokeWidth={1.1}
            fill="none"
          />
        </svg>
      );
    case "frame":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32">
          <rect
            x="4"
            y="6"
            width="24"
            height="20"
            stroke={accent}
            strokeWidth={1}
            fill="none"
          />
          <line x1="8" y1="12" x2="24" y2="12" stroke={accent} strokeWidth={1} />
        </svg>
      );
    case "circle":
    default:
      return (
        <svg width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="12" stroke={accent} strokeWidth={1} fill="none" />
          <circle cx="16" cy="16" r="3" fill={accent} />
        </svg>
      );
  }
}

export function PaperStackDeck({
  theme = "nocturne",
  cards = DEFAULT_CARDS,
  className = "",
}: PaperStackDeckProps) {
  const palette = THEMES[theme] ?? THEMES.nocturne;

  const [frontIndex, setFrontIndex] = React.useState<number>(0);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const cardElsRef = React.useRef<Array<HTMLDivElement | null>>([]);
  const orderRef = React.useRef<number[]>(cards.map((_, i) => i));
  const statesRef = React.useRef(
    cards.map(() => ({ x: 0, y: 0, rot: 0, scale: 1 }))
  );
  const dragRef = React.useRef<{
    idx: number | null;
    startX: number;
    startY: number;
    dragX: number;
    dragY: number;
  }>({ idx: null, startX: 0, startY: 0, dragX: 0, dragY: 0 });

  React.useEffect(() => {
    orderRef.current = cards.map((_, i) => i);
    statesRef.current = cards.map(() => ({ x: 0, y: 0, rot: 0, scale: 1 }));
    setFrontIndex(0);
  }, [cards]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    let rafId = 0;
    let isVisible = true;

    const step = () => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const ease = reducedMotion ? 1 : 0.16;
      const order = orderRef.current;
      const drag = dragRef.current;

      order.forEach((cardIdx, stackPos) => {
        const st = statesRef.current[cardIdx];
        const el = cardElsRef.current[cardIdx];
        if (!st || !el) return;

        const isDragged = cardIdx === drag.idx;
        const targetX = isDragged ? drag.dragX : 0;
        const targetY = isDragged ? drag.dragY : stackPos * 7;
        const targetScale = isDragged ? 1.02 : 1 - stackPos * 0.04;
        const targetRot = isDragged
          ? drag.dragX * 0.075
          : (stackPos % 2 === 0 ? 0.4 : -0.6) * stackPos;

        const factor = isDragged ? 0.55 : ease;
        st.x += (targetX - st.x) * factor;
        st.y += (targetY - st.y) * factor;
        st.scale += (targetScale - st.scale) * ease;
        st.rot += (targetRot - st.rot) * factor;

        el.style.zIndex = String(cards.length - stackPos);
        el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(
          1
        )}px, 0) rotate(${st.rot.toFixed(2)}deg) scale(${st.scale.toFixed(3)})`;
        el.style.opacity = String(Math.max(0.2, 1 - stackPos * 0.12));
      });

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(step);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(root);

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cards.length]);

  const cycleNext = (dir = 1) => {
    const order = orderRef.current;
    if (order.length < 2) return;
    const front = order.shift()!;
    order.push(front);
    const st = statesRef.current[front];
    if (st) {
      st.x = dir * 180;
      st.rot = dir * 14;
    }
    setFrontIndex(order[0] ?? 0);
  };

  const cyclePrev = () => {
    const order = orderRef.current;
    if (order.length < 2) return;
    const back = order.pop()!;
    order.unshift(back);
    const st = statesRef.current[back];
    if (st) {
      st.x = -160;
      st.rot = -10;
    }
    setFrontIndex(order[0] ?? 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const front = orderRef.current[0];
    if (front === undefined) return;
    dragRef.current = {
      idx: front,
      startX: e.clientX,
      startY: e.clientY,
      dragX: 0,
      dragY: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.idx === null) return;
    drag.dragX = e.clientX - drag.startX;
    drag.dragY = (e.clientY - drag.startY) * 0.25;
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (drag.idx === null) return;
    if (Math.abs(drag.dragX) > 78) {
      cycleNext(drag.dragX > 0 ? 1 : -1);
    }
    drag.idx = null;
    drag.dragX = 0;
    drag.dragY = 0;
  };

  return (
    <div
      ref={rootRef}
      className={`flex w-full flex-col items-center justify-center gap-5 rounded-xl border px-6 py-8 select-none transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.ink,
        boxShadow: palette.shadow,
      }}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[196px] w-[280px] touch-pan-y"
      >
        {cards.map((card, idx) => (
          <div
            key={card.code}
            ref={(el) => {
              cardElsRef.current[idx] = el;
            }}
            className="absolute inset-0 flex cursor-grab flex-col justify-between rounded-[10px] border p-5 active:cursor-grabbing"
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
              boxShadow: palette.shadow,
              willChange: "transform",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[10.5px] tracking-[0.06em]"
                style={{ color: palette.accent }}
              >
                {card.code}
              </span>
              {renderMark(card.mark, palette.accent)}
            </div>

            <div>
              <h3
                className="mb-1 text-[27px] leading-[1.08] font-normal"
                style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
              >
                {card.title}
              </h3>
              <p
                className="text-xs leading-[1.45]"
                style={{ color: palette.muted }}
              >
                {card.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={cyclePrev}
          className="rounded-full border px-3 py-1 font-mono text-[11px] transition-colors duration-200 cursor-pointer"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          Prev
        </button>
        <span
          className="min-w-[48px] text-center font-mono text-[11px] tabular-nums"
          style={{ color: palette.muted }}
        >
          {`${String(frontIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(
            2,
            "0"
          )}`}
        </span>
        <button
          type="button"
          onClick={() => cycleNext(1)}
          className="rounded-full border px-3 py-1 font-mono text-[11px] transition-colors duration-200 cursor-pointer"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default PaperStackDeck;
