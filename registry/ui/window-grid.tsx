"use client";

import * as React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type CSSProperties, useRef } from "react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

export type WindowItem = {
  src: string;
  alt: string;
  title: string;
  href?: string;
};

export interface WindowGridProps {
  items?: WindowItem[];
  /** How big each window starts, as a share of its frame, 0 to 1. */
  start?: number;
  /** How long a window takes to open, in seconds. */
  duration?: number;
  /** Optional scroll container ref/selector for nested scrollable viewports */
  scroller?: React.RefObject<HTMLElement | null> | string;
  className?: string;
}

export const DEFAULT_WINDOW_ITEMS: WindowItem[] = [
  {
    src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=85",
    alt: "Iridescent sculptural waves on a dark surface",
    title: "Prism",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85",
    alt: "Architectural timber and glass pavilion",
    title: "Pavilion",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=85",
    alt: "Soft natural light across minimalist walls",
    title: "Atrium",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=85",
    alt: "Warm sculptural interior composition",
    title: "Solstice",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85",
    alt: "Glass facade geometry against the sky",
    title: "Monolith",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
    alt: "Minimalist courtyard pool and stone steps",
    title: "Courtyard",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=85",
    alt: "Curved seating in sunlit studio",
    title: "Form",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
    alt: "Quiet modern living space with oak joinery",
    title: "Joinery",
    href: "#",
  },
  {
    src: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=85",
    alt: "Textured stone and warm evening light",
    title: "Afterlight",
    href: "#",
  },
];

type Place = {
  col: number;
  width: number;
  align: "start" | "end";
  drop: number;
  corner: "left" | "right";
};

const THREE: Place[] = [
  { col: 1, width: 100, align: "start", drop: 0, corner: "right" },
  { col: 2, width: 100, align: "end", drop: 0, corner: "left" },
  { col: 3, width: 100, align: "start", drop: 0, corner: "left" },
  { col: 1, width: 72.4, align: "start", drop: 0, corner: "left" },
  { col: 2, width: 100, align: "start", drop: 18.8, corner: "right" },
  { col: 3, width: 100, align: "start", drop: 4.5, corner: "left" },
];

const TWO: Place[] = [
  { col: 1, width: 100, align: "start", drop: 0, corner: "right" },
  { col: 2, width: 100, align: "start", drop: 12, corner: "left" },
];

const ONE: Place[] = [
  { col: 1, width: 100, align: "start", drop: 0, corner: "right" },
  { col: 1, width: 78, align: "start", drop: 0, corner: "left" },
];

export function WindowGrid({
  items = DEFAULT_WINDOW_ITEMS,
  start = 0.26,
  duration = 1.4,
  scroller,
  className = "",
}: WindowGridProps) {
  const list = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const frames = gsap.utils.toArray<HTMLElement>("[data-window]", list.current);
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || frames.length === 0) return;

      const rootEl =
        typeof scroller === "string"
          ? document.querySelector<HTMLElement>(scroller)
          : scroller && "current" in scroller
            ? scroller.current
            : null;

      const getLayoutKey = () => {
        const w = rootEl ? rootEl.clientWidth : window.innerWidth;
        if (w >= 1024) return "three";
        if (w >= 640) return "two";
        return "one";
      };

      const key = getLayoutKey();
      const controllers = new Map<
        Element,
        { play: () => void; reset: () => void; opened: boolean }
      >();

      frames.forEach((el) => {
        const origin = el.dataset[key] === "right" ? "100% 100%" : "0% 100%";
        const pane = el.firstElementChild as HTMLElement;
        const pic = pane.firstElementChild as HTMLElement;
        gsap.set([pane, pic], { transformOrigin: origin, force3D: true });

        const paneX = gsap.quickSetter(pane, "scaleX");
        const paneY = gsap.quickSetter(pane, "scaleY");
        const picX = gsap.quickSetter(pic, "scaleX");
        const picY = gsap.quickSetter(pic, "scaleY");
        const state = { p: 0 };

        const render = () => {
          const frame = start + (1 - start) * state.p;
          const inner = (1.12 - 0.12 * state.p) / frame;
          paneX(frame);
          paneY(frame);
          picX(inner);
          picY(inner);
        };
        render();

        const reveal = gsap.to(state, {
          p: 1,
          duration,
          ease: "power3.out",
          onUpdate: render,
          paused: true,
        });

        const ctrl = {
          opened: false,
          play: () => {
            if (ctrl.opened) return;
            ctrl.opened = true;
            reveal.restart();
          },
          reset: () => {
            ctrl.opened = false;
            reveal.pause(0);
            state.p = 0;
            render();
          },
        };
        controllers.set(el, ctrl);
      });

      const enterObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              controllers.get(entry.target)?.play();
            }
          }
        },
        { root: rootEl, threshold: 0.12 }
      );

      const exitObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              controllers.get(entry.target)?.reset();
            }
          }
        },
        { root: rootEl, threshold: 0 }
      );

      frames.forEach((el) => {
        enterObserver.observe(el);
        exitObserver.observe(el);
      });

      return () => {
        enterObserver.disconnect();
        exitObserver.disconnect();
      };
    },
    { scope: list, dependencies: [items, start, duration, scroller], revertOnUpdate: true }
  );

  return (
    <ul
      ref={list}
      className={cn(
        "grid grid-cols-1 gap-x-[0.65vw] gap-y-[12vw] sm:grid-cols-[7fr_5fr] sm:gap-x-[1.6vw] sm:gap-y-[7vw] lg:grid-cols-[35.65fr_25.8fr_35.65fr] lg:gap-x-[0.65vw] lg:gap-y-[6vw]",
        className
      )}
    >
      {items.map((it, i) => {
        const t = THREE[i % THREE.length];
        const w = TWO[i % TWO.length];
        const o = ONE[i % ONE.length];
        const vars = {
          "--c1": `${o.col}`,
          "--r1": `${i + 1}`,
          "--w1": `${o.width}%`,
          "--s1": o.align,
          "--d1": `${o.drop}vw`,
          "--j1": i % 2 ? "end" : "start",
          "--c2": `${w.col}`,
          "--r2": `${Math.floor(i / 2) + 1}`,
          "--w2": `${w.width}%`,
          "--s2": w.align,
          "--d2": `${w.drop}vw`,
          "--j2": "start",
          "--c3": `${t.col}`,
          "--r3": `${Math.floor(i / 3) + 1}`,
          "--w3": `${t.width}%`,
          "--s3": t.align,
          "--d3": `${t.drop}vw`,
          "--j3": "start",
        } as CSSProperties;

        const body = (
          <>
            <div
              data-window
              data-one={o.corner}
              data-two={w.corner}
              data-three={t.corner}
              className="relative aspect-square w-full"
            >
              <div className="absolute inset-0 overflow-hidden will-change-transform">
                <div className="absolute inset-0 will-change-transform">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={it.src}
                    alt={it.alt}
                    loading="eager"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-5 tracking-[0.01em] text-current/70 transition-colors duration-500 group-hover:text-current">
              {it.title}
            </p>
          </>
        );

        return (
          <li
            key={it.src + i}
            style={vars}
            className="[align-self:var(--s1)] [grid-column:var(--c1)] [grid-row:var(--r1)] [justify-self:var(--j1)] [margin-top:var(--d1)] [width:var(--w1)] sm:[align-self:var(--s2)] sm:[grid-column:var(--c2)] sm:[grid-row:var(--r2)] sm:[justify-self:var(--j2)] sm:[margin-top:var(--d2)] sm:[width:var(--w2)] lg:[align-self:var(--s3)] lg:[grid-column:var(--c3)] lg:[grid-row:var(--r3)] lg:[justify-self:var(--j3)] lg:[margin-top:var(--d3)] lg:[width:var(--w3)]"
          >
            {it.href ? (
              <a
                href={it.href}
                onClick={(e) => {
                  if (it.href === "#") e.preventDefault();
                }}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
              >
                {body}
              </a>
            ) : (
              <div className="group">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default WindowGrid;
