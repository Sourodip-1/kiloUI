"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type NotFoundCardArtwork = "concentric" | "waves" | "steps";

export interface NotFoundCardItem {
  title: string;
  count?: string | number;
  href?: string;
  artwork?: NotFoundCardArtwork;
}

export interface NotFoundScreenProps
  extends React.HTMLAttributes<HTMLElement> {
  /** Muted lead text above the main headline */
  eyebrow?: string;
  /** Primary 404 headline */
  title?: string;
  /** Subtle error code label below the headline */
  errorCode?: string;
  /** Label for the primary pill CTA button */
  ctaLabel?: string;
  /** Destination URL for the primary CTA */
  ctaHref?: string;
  /** Optional click handler for the primary CTA */
  onCtaClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Cards displayed in the bottom bento grid */
  cards?: NotFoundCardItem[];
  /** Optional click handler when a destination card is clicked */
  onCardClick?: (
    card: NotFoundCardItem,
    index: number,
    e: React.MouseEvent<HTMLAnchorElement>
  ) => void;
  /** Show numeric item counts next to card titles */
  showCounts?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export const DEFAULT_NOT_FOUND_CARDS: NotFoundCardItem[] = [
  {
    title: "Blog",
    count: 118,
    href: "/blog",
    artwork: "concentric",
  },
  {
    title: "Changelog",
    count: 32,
    href: "/changelog",
    artwork: "waves",
  },
  {
    title: "News",
    count: 12,
    href: "/news",
    artwork: "steps",
  },
];

function CardArtwork({ type }: { type: NotFoundCardArtwork }) {
  if (type === "concentric") {
    return (
      <svg
        viewBox="0 0 140 140"
        fill="none"
        aria-hidden="true"
        className="h-32 w-32 sm:h-36 sm:w-36 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      >
        <circle
          cx="70"
          cy="70"
          r="56"
          stroke="#2d2d30"
          strokeWidth="1.25"
        />
        <circle
          cx="70"
          cy="70"
          r="41"
          stroke="#36363a"
          strokeWidth="1.25"
        />
        <circle
          cx="70"
          cy="70"
          r="26"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <circle cx="70" cy="70" r="14" fill="#ffffff" />
      </svg>
    );
  }

  if (type === "waves") {
    return (
      <svg
        viewBox="0 0 140 120"
        fill="none"
        aria-hidden="true"
        className="h-28 w-32 sm:h-32 sm:w-36 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      >
        <path
          d="M14 24 C36 13, 52 13, 70 24 C88 35, 104 35, 126 24"
          stroke="#323236"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M14 48 C36 37, 52 37, 70 48 C88 59, 104 59, 126 48"
          stroke="#38383d"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M14 72 C36 61, 52 61, 70 72 C88 83, 104 83, 126 72"
          stroke="#ffffff"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
        <path
          d="M14 96 C36 85, 52 85, 70 96 C88 107, 104 107, 126 96"
          stroke="#323236"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      aria-hidden="true"
      className="h-28 w-32 sm:h-32 sm:w-36 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
    >
      <rect
        x="20"
        y="82"
        width="22"
        height="22"
        stroke="#343438"
        strokeWidth="1.35"
      />
      <rect
        x="46"
        y="56"
        width="22"
        height="22"
        stroke="#3c3c41"
        strokeWidth="1.35"
      />
      <rect x="72" y="30" width="22" height="22" fill="#ffffff" />
      <circle
        cx="109"
        cy="17"
        r="11"
        stroke="#ffffff"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function NotFoundScreen({
  eyebrow = "Oops!",
  title = "That page doesn't seem to exist.",
  errorCode = "Error 404",
  ctaLabel = "Go to homepage",
  ctaHref = "/",
  onCtaClick,
  cards = DEFAULT_NOT_FOUND_CARDS,
  onCardClick,
  showCounts = true,
  className,
  ...props
}: NotFoundScreenProps) {
  const activeCards = cards.length > 0 ? cards : DEFAULT_NOT_FOUND_CARDS;
  const fallbackArtworks: NotFoundCardArtwork[] = [
    "concentric",
    "waves",
    "steps",
  ];

  return (
    <section
      aria-labelledby="kilo-not-found-title"
      className={cn(
        "w-full bg-[#0d0d0d] text-white px-6 py-10 sm:px-10 sm:py-14 md:px-14 md:py-16 flex flex-col justify-between gap-12 sm:gap-16",
        className
      )}
      {...props}
    >
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[#8a8a8e]">
            {eyebrow}
          </p>
        )}
        <h1
          id="kilo-not-found-title"
          className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-white mt-0.5"
        >
          {title}
        </h1>
        {errorCode && (
          <p className="text-xs sm:text-sm font-normal text-[#78787d] mt-4">
            {errorCode}
          </p>
        )}
        {ctaLabel && (
          <a
            href={ctaHref}
            onClick={onCtaClick}
            className="mt-7 inline-flex items-center justify-center rounded-full bg-white text-[#111111] px-5 py-2.5 text-xs sm:text-sm font-medium transition-all duration-200 hover:bg-neutral-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0d]"
          >
            {ctaLabel}
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {activeCards.map((card, index) => {
          const artwork =
            card.artwork ?? fallbackArtworks[index % fallbackArtworks.length];

          return (
            <a
              key={`${card.title}-${index}`}
              href={card.href ?? "#"}
              onClick={(e) => onCardClick?.(card, index, e)}
              aria-label={
                showCounts && card.count !== undefined
                  ? `${card.title} (${card.count})`
                  : card.title
              }
              className="group relative flex flex-col justify-between rounded-2xl bg-[#161616] hover:bg-[#1b1b1c] border border-white/[0.04] hover:border-white/[0.1] p-5 sm:p-6 min-h-[240px] sm:min-h-[270px] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <div className="flex-1 flex items-center justify-center py-4">
                <CardArtwork type={artwork} />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-base sm:text-lg font-medium tracking-tight text-white truncate">
                    {card.title}
                  </span>
                  {showCounts && card.count !== undefined && (
                    <span className="text-xs sm:text-sm font-normal text-[#78787d] tabular-nums">
                      {card.count}
                    </span>
                  )}
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] transition-transform duration-200 group-hover:scale-105 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default NotFoundScreen;
