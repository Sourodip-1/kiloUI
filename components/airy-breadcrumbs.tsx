"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface AiryBreadcrumbItem {
  label: string;
  href?: string;
  isBrand?: boolean;
  hideOnMobile?: boolean;
}

export interface AiryBreadcrumbsProps {
  items: AiryBreadcrumbItem[];
  variant?: "capsule" | "open" | "retro-ash" | "ash-pill";
  className?: string;
}

function HairlineChevron({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 text-[var(--text-muted)]/40", className)}
    >
      <path
        d="M4.5 2.75L7.75 6L4.5 9.25"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AiryBreadcrumbs({
  items,
  variant = "open",
  className,
}: AiryBreadcrumbsProps) {
  const reduced = useReducedMotion();

  if (!items.length) return null;

  const isRetro = variant === "retro-ash";
  const isAshPill = variant === "ash-pill";

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        isRetro
          ? "inline-flex min-w-0 items-center gap-0.5 rounded-none border border-[#2c2e33] bg-[#18191b] px-1.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)]"
          : isAshPill
            ? "inline-flex min-w-0 items-center gap-0.5 rounded-full border border-[#2d3036] bg-[#191a1d] px-1.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.85)] [.light_&]:bg-[var(--surface-elevated)] [.light_&]:border-[var(--border)]"
            : variant === "capsule"
              ? "inline-flex min-w-0 items-center gap-0.5 rounded-full border border-[var(--border)]/55 bg-[var(--surface-elevated)]/55 px-1.5 py-1 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              : "inline-flex flex-wrap items-center gap-1 sm:gap-1.5",
        className
      )}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const hideClass = item.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex";

        const content = item.isBrand ? (
          <Link prefetch={false}
            href={item.href || "/"}
            className={cn(
              hideClass,
              isRetro
                ? "items-center gap-0.5 rounded-none px-2 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#d4d4d8] transition-colors hover:bg-[#24262a] hover:text-[#f4f4f2] whitespace-nowrap [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:bg-[var(--surface-secondary)] [.light_&]:hover:text-[var(--text-primary)]"
                : isAshPill
                  ? "items-center gap-0.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#d4d4d8] transition-colors hover:bg-[#26282d] hover:text-[#f4f4f2] whitespace-nowrap [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:bg-[var(--surface-secondary)] [.light_&]:hover:text-[var(--text-primary)]"
                  : "items-center gap-0.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[var(--text-secondary)] transition-all duration-200 hover:bg-[var(--surface-secondary)]/70 hover:text-[var(--text-primary)] whitespace-nowrap"
            )}
          >
            <span>kilo</span>
            <span className="font-semibold text-[var(--accent-green)]">/</span>
            <span>ui</span>
          </Link>
        ) : isLast ? (
          <span
            aria-current="page"
            className={cn(
              hideClass,
              isRetro
                ? "items-center rounded-none border border-[#383b42] bg-[#24262a] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#f2f2f0] [.light_&]:border-[var(--border)] [.light_&]:bg-[var(--surface-secondary)] [.light_&]:text-[var(--text-primary)]"
                : isAshPill
                  ? "items-center rounded-full border border-[#3a3e46] bg-[#26282d] px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.01em] text-[#f4f4f2] [.light_&]:border-[var(--border)] [.light_&]:bg-[var(--surface-secondary)] [.light_&]:text-[var(--text-primary)]"
                  : "items-center rounded-full border border-[var(--border)]/50 bg-[var(--surface-secondary)]/75 px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
            )}
          >
            <span className="max-w-[34vw] truncate sm:max-w-[260px]">
              {item.label}
            </span>
          </span>
        ) : item.href ? (
          <Link prefetch={false}
            href={item.href}
            className={cn(
              hideClass,
              isRetro
                ? "items-center rounded-none px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight text-[#9ca3af] transition-colors hover:bg-[#24262a] hover:text-[#f4f4f2] whitespace-nowrap [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:bg-[var(--surface-secondary)] [.light_&]:hover:text-[var(--text-primary)]"
                : isAshPill
                  ? "items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-medium tracking-[-0.01em] text-[#a1a1aa] transition-colors hover:bg-[#26282d] hover:text-[#f4f4f2] whitespace-nowrap [.light_&]:text-[var(--text-secondary)] [.light_&]:hover:bg-[var(--surface-secondary)] [.light_&]:hover:text-[var(--text-primary)]"
                  : "items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--text-muted)]/85 transition-all duration-200 hover:bg-[var(--surface-secondary)]/65 hover:text-[var(--text-primary)] whitespace-nowrap"
            )}
          >
            {item.label}
          </Link>
        ) : (
          <span
            className={cn(
              hideClass,
              isRetro
                ? "items-center rounded-none px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight text-[#9ca3af] whitespace-nowrap [.light_&]:text-[var(--text-muted)]"
                : isAshPill
                  ? "items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-medium tracking-[-0.01em] text-[#a1a1aa] whitespace-nowrap [.light_&]:text-[var(--text-muted)]"
                  : "items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--text-muted)]/85 whitespace-nowrap"
            )}
          >
            {item.label}
          </span>
        );

        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 &&
              (isRetro ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "font-mono text-[11px] px-0.5 text-[var(--text-muted)]/60 select-none shrink-0",
                    item.hideOnMobile ? "hidden sm:inline" : undefined
                  )}
                >
                  /
                </span>
              ) : (
                <HairlineChevron className={item.hideOnMobile ? "hidden sm:block" : undefined} />
              ))}
            {item.isBrand ? (
              content
            ) : (
              <motion.span
                key={`${item.label}-${idx}`}
                initial={
                  reduced
                    ? false
                    : { opacity: 0, x: -5, filter: "blur(3px)" }
                }
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.24,
                  ease: [0.22, 1, 0.36, 1],
                  delay: Math.min(idx * 0.03, 0.12),
                }}
                className={cn(hideClass, "min-w-0 items-center")}
              >
                {content}
              </motion.span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default AiryBreadcrumbs;
