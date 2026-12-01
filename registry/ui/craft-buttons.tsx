"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import "./craft-buttons.css";

const rubberySpring = {
  type: "spring" as const,
  stiffness: 420,
  damping: 14,
  mass: 0.7,
};

const bouncySpring = {
  type: "spring" as const,
  stiffness: 320,
  damping: 16,
  mass: 0.8,
};

const smoothSpring = {
  type: "spring" as const,
  stiffness: 240,
  damping: 20,
  mass: 1,
};

export interface CraftButtonBaseProps {
  href?: string;
  onClick?: (e: React.MouseEvent<any>) => void;
  children?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  target?: string;
  rel?: string;
}

/* =========================================================================
   1. Lotus Bloom Fill Button
   ========================================================================= */
export function LotusButton({
  href,
  onClick,
  children = "Get Started",
  className = "",
  type = "button",
  disabled = false,
  target,
  rel,
}: CraftButtonBaseProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `lotus-grad-${uid}`;
  const grainId = `lotus-grain-${uid}`;

  const content = (
    <>
      <span className="lotus-fill" aria-hidden="true">
        <svg className="grain-bg" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="12%" stopColor="#FFFFFF" />
              <stop offset="38%" stopColor="#E3784C" />
              <stop offset="68%" stopColor="#D9531E" />
              <stop offset="100%" stopColor="#96320B" />
            </linearGradient>
            <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n" />
              <feColorMatrix type="saturate" values="0" in="n" result="g" />
              <feComponentTransfer in="g" result="a">
                <feFuncA type="linear" slope="0.34" intercept="0.04" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="a" mode="overlay" />
            </filter>
          </defs>
          <rect width="200" height="60" fill={`url(#${gradId})`} filter={`url(#${grainId})`} />
        </svg>
      </span>
      <svg className="lotus-svg transition-all duration-300 ease-out" width="1.15em" height="1.15em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path className="p-l" d="M12 18C8.5 16.5 6 13.5 5.5 9.5C8.5 10.5 10.5 13.5 12 18Z" />
        <path className="p-r" d="M12 18C15.5 16.5 18 13.5 18.5 9.5C15.5 10.5 13.5 13.5 12 18Z" />
        <path className="p-m" d="M12 5C13.8 8.5 14.2 13 12 18C9.8 13 10.2 8.5 12 5Z" />
      </svg>
      <span className="label inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-300 ease-out">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
        <Link href={href} target={target} rel={rel} className={`btn-lotus ${className}`}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
      <button type={type} onClick={onClick} disabled={disabled} className={`btn-lotus ${className}`}>
        {content}
      </button>
    </motion.div>
  );
}

/* =========================================================================
   2. Zari Silk Sheen Button
   ========================================================================= */
export function ZariButton({
  href,
  onClick,
  children = "Explore Registry",
  className = "",
  type = "button",
  disabled = false,
}: CraftButtonBaseProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `zari-grad-${uid}`;
  const grainId = `zari-grain-${uid}`;

  const content = (
    <>
      <svg className="grain-bg" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="12%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#E3784C" />
            <stop offset="68%" stopColor="#D9531E" />
            <stop offset="100%" stopColor="#96320B" />
          </linearGradient>
          <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n" />
            <feColorMatrix type="saturate" values="0" in="n" result="g" />
            <feComponentTransfer in="g" result="a">
              <feFuncA type="linear" slope="0.34" intercept="0.04" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="a" mode="overlay" />
          </filter>
        </defs>
        <rect width="200" height="60" fill={`url(#${gradId})`} filter={`url(#${grainId})`} />
      </svg>
      <span className="zari-frame" aria-hidden="true" />
      <span className="zari-sheen" aria-hidden="true" />
      <svg className="spark" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>
      <span className="label">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
        <Link href={href} className={`btn-zari ${className}`}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
      <button type={type} onClick={onClick} disabled={disabled} className={`btn-zari ${className}`}>
        {content}
      </button>
    </motion.div>
  );
}

/* =========================================================================
   3. Kolam Corner Draw System
   ========================================================================= */
export function KolamCorners({ isCopied = false }: { isCopied?: boolean }) {
  return (
    <>
      <motion.svg
        animate={isCopied ? { scale: 1.15, x: -1, y: -1 } : { scale: 1, x: 0, y: 0 }}
        transition={rubberySpring}
        className="kc tl absolute w-3.5 h-3.5 top-[-4px] left-[-4px] text-[#F05A28] pointer-events-none"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path d="M1 13V4C1 2 2 1 4 1H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="5" cy="5" r="1.2" fill="currentColor" />
      </motion.svg>
      <motion.svg
        animate={isCopied ? { scale: 1.15, x: 1, y: -1 } : { scale: 1, x: 0, y: 0 }}
        transition={rubberySpring}
        className="kc tr absolute w-3.5 h-3.5 top-[-4px] right-[-4px] text-[#F05A28] pointer-events-none"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path d="M13 13V4C13 2 12 1 10 1H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="9" cy="5" r="1.2" fill="currentColor" />
      </motion.svg>
      <motion.svg
        animate={isCopied ? { scale: 1.15, x: -1, y: 1 } : { scale: 1, x: 0, y: 0 }}
        transition={rubberySpring}
        className="kc bl absolute w-3.5 h-3.5 bottom-[-4px] left-[-4px] text-[#F05A28] pointer-events-none"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path d="M1 1V10C1 12 2 13 4 13H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="5" cy="9" r="1.2" fill="currentColor" />
      </motion.svg>
      <motion.svg
        animate={isCopied ? { scale: 1.15, x: 1, y: 1 } : { scale: 1, x: 0, y: 0 }}
        transition={rubberySpring}
        className="kc br absolute w-3.5 h-3.5 bottom-[-4px] right-[-4px] text-[#F05A28] pointer-events-none"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path d="M13 1V10C13 12 12 13 10 13H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="9" cy="9" r="1.2" fill="currentColor" />
      </motion.svg>
    </>
  );
}

export function KolamButton({
  href,
  onClick,
  children = "Documentation",
  className = "",
  type = "button",
  disabled = false,
}: CraftButtonBaseProps) {
  const content = (
    <>
      <KolamCorners />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    if (href.startsWith("#")) {
      return (
        <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
          <a href={href} className={`btn-kolam ${className}`}>
            {content}
          </a>
        </motion.div>
      );
    }
    return (
      <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
        <Link href={href} className={`btn-kolam ${className}`}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
      <button type={type} onClick={onClick} disabled={disabled} className={`btn-kolam ${className}`}>
        {content}
      </button>
    </motion.div>
  );
}

/* =========================================================================
   4. Kolam CLI Command Button
   ========================================================================= */
export interface KolamCliButtonProps {
  command?: string;
  badgeLabel?: string;
  className?: string;
}

export function KolamCliButton({
  command = "npx @kilo-ui/cli add craft-buttons",
  badgeLabel = "COPY COMMAND",
  className = "",
}: KolamCliButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(command);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.985, transition: smoothSpring }} className="inline-flex max-w-full">
      <button
        type="button"
        onClick={handleCopy}
        className={`group relative flex items-center gap-3 px-5 py-2.5 rounded-sm border font-mono text-xs cursor-pointer shadow-sm transition-all duration-300 ${
          copied
            ? "border-emerald-500/60 dark:border-emerald-500/50 bg-emerald-500/[0.04]"
            : "border-[#E5DFD5] dark:border-[#222222] bg-[#FAF9F6] dark:bg-[#0B0B0B] hover:border-[#F05A28]/60"
        } text-zinc-900 dark:text-[#F4F4F5] ${className}`}
        title="Click to copy CLI command"
      >
        <KolamCorners isCopied={copied} />
        <span className={`font-bold select-none transition-colors duration-300 ${copied ? "text-emerald-500" : "text-[#F05A28]"}`}>
          $
        </span>
        <span className="font-mono text-xs select-all truncate">{command}</span>
        <span
          className={`ml-2 w-[124px] h-6 hidden sm:inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider border transition-all duration-300 relative overflow-hidden select-none shrink-0 ${
            copied
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "border-[#E5DFD5] dark:border-[#222222] bg-white dark:bg-[#161616] text-zinc-500 dark:text-[#71717A] group-hover:text-zinc-800 dark:group-hover:text-[#F4F4F5] group-hover:border-[#F05A28]/40"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied"
                initial={{ opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -7 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400"
              >
                <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={rubberySpring}>
                  <Check className="h-3 w-3 stroke-[2.5]" />
                </motion.span>
                <span>Copied!</span>
              </motion.span>
            ) : (
              <motion.span
                key="badge"
                initial={{ opacity: 0, y: -7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 7 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center tracking-wider"
              >
                {badgeLabel}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </button>
    </motion.div>
  );
}

/* =========================================================================
   5. Bindu Morph Pill Button
   ========================================================================= */
export interface BinduMorphButtonProps extends CraftButtonBaseProps {
  active?: boolean;
}

export function BinduMorphButton({
  children = "View Architecture",
  onClick,
  className = "",
  href,
  type = "button",
  active = false,
  target,
  rel,
}: BinduMorphButtonProps) {
  const baseClasses = `group/bindu inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#D4CFC4] dark:border-[#262626] bg-white dark:bg-[#121212] px-3.5 py-1.5 font-sans text-xs font-medium text-[#111110] dark:text-[#F5F5F4] transition-all duration-200 hover:border-[rgba(234,88,12,0.5)] hover:bg-[rgba(234,88,12,0.08)] hover:text-[#EA580C] dark:hover:text-[#EA580C] cursor-pointer shadow-xs select-none ${
    active ? "border-[rgba(234,88,12,0.6)] bg-[rgba(234,88,12,0.12)] text-[#EA580C] dark:text-[#EA580C] font-semibold" : ""
  } ${className}`;

  if (href) {
    return (
      <Link href={href} className={baseClasses} onClick={onClick} target={target} rel={rel}>
        <span className="whitespace-nowrap">{children}</span>
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={baseClasses}>
      <span className="whitespace-nowrap">{children}</span>
    </button>
  );
}

/* =========================================================================
   6. Chakra Weave Button
   ========================================================================= */
export function ChakraWeaveButton({
  href,
  onClick,
  children = "Create Bundle",
  className = "",
  type = "button",
  disabled = false,
}: CraftButtonBaseProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `chakra-grad-${uid}`;
  const grainId = `chakra-grain-${uid}`;

  const content = (
    <>
      <span className="chakra-fill" aria-hidden="true">
        <svg className="grain-bg" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F07B4B" />
              <stop offset="45%" stopColor="#D9531E" />
              <stop offset="100%" stopColor="#96320B" />
            </linearGradient>
            <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n" />
              <feColorMatrix type="saturate" values="0" in="n" result="g" />
              <feComponentTransfer in="g" result="a">
                <feFuncA type="linear" slope="0.32" intercept="0.04" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="a" mode="overlay" />
            </filter>
          </defs>
          <rect width="200" height="60" fill={`url(#${gradId})`} filter={`url(#${grainId})`} />
        </svg>
      </span>
      <svg className="chakra-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="2" transform="rotate(45 12 12)" />
        <path d="M12 8.5V15.5M8.5 12H15.5" />
      </svg>
      <span className="label">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
        <Link href={href} className={`btn-chakra ${className}`}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
      <button type={type} onClick={onClick} disabled={disabled} className={`btn-chakra ${className}`}>
        {content}
      </button>
    </motion.div>
  );
}

/* =========================================================================
   7. Mandala Node Plus Button
   ========================================================================= */
export function MandalaPlusButton({
  href,
  onClick,
  children = "Submit Item",
  className = "",
  type = "button",
  disabled = false,
}: CraftButtonBaseProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `mandala-grad-${uid}`;
  const grainId = `mandala-grain-${uid}`;

  const content = (
    <>
      <span className="mandala-fill" aria-hidden="true">
        <svg className="grain-bg" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#96320B" />
              <stop offset="48%" stopColor="#D9531E" />
              <stop offset="100%" stopColor="#F07B4B" />
            </linearGradient>
            <filter id={grainId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n" />
              <feColorMatrix type="saturate" values="0" in="n" result="g" />
              <feComponentTransfer in="g" result="a">
                <feFuncA type="linear" slope="0.32" intercept="0.04" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="a" mode="overlay" />
            </filter>
          </defs>
          <rect width="200" height="60" fill={`url(#${gradId})`} filter={`url(#${grainId})`} />
        </svg>
      </span>
      <svg className="mandala-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect className="mandala-frame" x="4.5" y="4.5" width="15" height="15" rx="3.5" />
        <path className="mandala-cross" d="M12 8.5V15.5M8.5 12H15.5" />
      </svg>
      <span className="label">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
        <Link href={href} className={`btn-mandala ${className}`}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div whileHover={{ y: -1, transition: rubberySpring }} whileTap={{ scale: 0.98, transition: bouncySpring }} className="inline-flex">
      <button type={type} onClick={onClick} disabled={disabled} className={`btn-mandala ${className}`}>
        {content}
      </button>
    </motion.div>
  );
}

