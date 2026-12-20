"use client";

import * as React from "react";
import { KeyRound, RotateCcw } from "lucide-react";

export type SandSurfaceTheme = "dark" | "light";

export interface SandOtpVerificationProps {
  /** Surface theme: warm obsidian ("dark") or warm archival paper ("light"). */
  theme?: SandSurfaceTheme;
  /** Fractal noise grain overlay opacity (0 to 0.45). */
  grainOpacity?: number;
  /** Optional callback fired when all 6 digits are entered and verified. */
  onVerify?: (code: string) => void;
  /** Optional additional classes for the outer card. */
  className?: string;
}

interface SandGrain {
  x: number;
  y: number;
  sx: number;
  sy: number;
  arcX: number;
  arcY: number;
  delay: number;
  duration: number;
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function sampleStroke(
  pts: Array<{ x: number; y: number }>,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  step = 0.045
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(3, Math.round(len / step));
  const wSteps = Math.max(1, Math.round(thickness / step));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = x1 + dx * t;
    const by = y1 + dy * t;
    for (let j = 0; j <= wSteps; j++) {
      const w = (j / wSteps - 0.5) * thickness;
      pts.push({ x: bx + nx * w, y: by + ny * w });
    }
  }
}

function buildCheckmark(): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  sampleStroke(pts, -0.5, 0.04, -0.12, 0.44, 0.14, 0.042);
  sampleStroke(pts, -0.12, 0.44, 0.58, -0.42, 0.14, 0.042);
  return pts;
}

function buildPadlockPoints(): Array<{ x: number; y: number; group: "shackle" | "body" }> {
  const pts: Array<{ x: number; y: number; group: "shackle" | "body" }> = [];

  const archSteps = 34;
  for (let i = 0; i <= archSteps; i++) {
    const a = Math.PI + (i / archSteps) * Math.PI;
    for (const dr of [-0.04, 0, 0.04]) {
      const r = 0.34 + dr;
      pts.push({
        x: Math.cos(a) * r,
        y: -0.26 + Math.sin(a) * r,
        group: "shackle",
      });
    }
  }
  for (const sx of [-0.34, 0.34]) {
    for (let y = -0.26; y <= -0.02; y += 0.045) {
      for (const dx of [-0.038, 0, 0.038]) {
        pts.push({ x: sx + dx, y, group: "shackle" });
      }
    }
  }

  for (let y = -0.02; y <= 0.62; y += 0.052) {
    for (let x = -0.52; x <= 0.52; x += 0.052) {
      const cornerX = Math.max(0, Math.abs(x) - 0.4);
      const cornerY = Math.max(0, Math.abs(y - 0.3) - 0.2);
      if (Math.hypot(cornerX, cornerY) > 0.13) continue;

      const inCircle = Math.hypot(x, y - 0.23) < 0.095;
      const inSlot = Math.abs(x) < 0.048 && y >= 0.23 && y <= 0.43;
      if (inCircle || inSlot) continue;

      pts.push({ x, y, group: "body" });
    }
  }

  return pts;
}

function getCardSurfaceStyle(isDark: boolean, highlightColor?: string): React.CSSProperties {
  return {
    background: isDark
      ? "radial-gradient(130% 115% at 15% 8%, #1c1b1f 0%, #101012 62%, #09090b 100%)"
      : "radial-gradient(130% 115% at 15% 8%, #faf8f4 0%, #f1ede5 65%, #e8e2d7 100%)",
    border: highlightColor
      ? `1px solid ${highlightColor}`
      : isDark
      ? "1px solid rgba(255,255,255,0.085)"
      : "1px solid rgba(24,24,27,0.11)",
    boxShadow: isDark
      ? "0 14px 38px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.05)"
      : "0 10px 26px rgba(24,24,27,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
  };
}

function GrainLayer({ opacity, theme }: { opacity: number; theme: SandSurfaceTheme }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      style={{
        opacity,
        mixBlendMode: theme === "dark" ? "overlay" : "multiply",
      }}
    >
      <filter id={`sand-otp-grain-${id}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#sand-otp-grain-${id})`} />
    </svg>
  );
}

/**
 * SandOtpVerification — 6-digit 2FA verification input paired with a sand-dot padlock.
 * Entering digits illuminates grains and lifts the shackle; completing all 6 digits
 * morphs the padlock sand into an emerald verification checkmark.
 */
export function SandOtpVerification({
  theme = "dark",
  grainOpacity = 0.2,
  onVerify,
  className = "",
}: SandOtpVerificationProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [digits, setDigits] = React.useState<string[]>(["", "", "", "", "", ""]);
  const [verified, setVerified] = React.useState(false);
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const filledCount = digits.filter(Boolean).length;
  const filledRef = React.useRef(filledCount);
  const verifiedRef = React.useRef(verified);
  const onVerifyRef = React.useRef(onVerify);

  React.useEffect(() => {
    filledRef.current = filledCount;
  }, [filledCount]);

  React.useEffect(() => {
    verifiedRef.current = verified;
  }, [verified]);

  React.useEffect(() => {
    onVerifyRef.current = onVerify;
  }, [onVerify]);

  React.useEffect(() => {
    if (filledCount === 6 && !verified) {
      const code = digits.join("");
      const timer = window.setTimeout(() => {
        setVerified(true);
        onVerifyRef.current?.(code);
      }, 360);
      return () => window.clearTimeout(timer);
    }
  }, [filledCount, verified, digits]);

  const isDark = theme === "dark";

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const lockPts = buildPadlockPoints();
    const checkPts = buildCheckmark();
    const total = Math.max(lockPts.length, checkPts.length);

    const size = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2 + 2;
    const scale = 40;

    const grains: SandGrain[] = Array.from({ length: total }, (_, i) => {
      const pt = lockPts[i % lockPts.length];
      return {
        x: cx + pt.x * scale,
        y: cy + pt.y * scale,
        sx: cx + pt.x * scale,
        sy: cy + pt.y * scale,
        arcX: 0,
        arcY: 0,
        delay: 0,
        duration: 0.8,
      };
    });

    let prevVerified = verifiedRef.current;
    let transitionStart = -10;
    let smoothProgress = 0;
    let rafId = 0;
    let isVisible = true;
    const mountTime = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - mountTime) * 0.001;
      const isVer = verifiedRef.current;
      const targetProgress = filledRef.current / 6;
      smoothProgress += (targetProgress - smoothProgress) * 0.1;

      if (isVer !== prevVerified) {
        prevVerified = isVer;
        transitionStart = t;
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          g.sx = g.x;
          g.sy = g.y;
          g.delay = (i / grains.length) * 0.24;
          g.duration = 0.72 + (i % 7) * 0.04;
          const ang = (i * 1.9) % (Math.PI * 2);
          g.arcX = Math.cos(ang) * 9;
          g.arcY = Math.sin(ang) * 9;
        }
      }

      ctx.clearRect(0, 0, size, size);

      const primary = isDark ? "#f5f5f4" : "#1c1917";
      const doneColor = isDark ? "#6ee7b7" : "#059669";

      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        let tx = cx;
        let ty = cy;
        let alpha = 0.9;
        let fill = primary;

        if (!isVer) {
          const lp = lockPts[i % lockPts.length];
          const lift = lp.group === "shackle" ? smoothProgress * 0.16 : 0;
          tx = cx + lp.x * scale;
          ty = cy + (lp.y - lift) * scale;
          const normH = 1 - (lp.y + 0.6) / 1.25;
          const charged = normH <= smoothProgress;
          alpha = charged ? 0.96 : lp.group === "shackle" ? 0.42 : 0.34;
        } else {
          const cp = checkPts[i % checkPts.length];
          tx = cx + cp.x * scale;
          ty = cy + cp.y * scale;
          fill = doneColor;
          alpha = 0.96;
        }

        const elapsed = t - transitionStart - g.delay;
        if (elapsed <= 0) {
          g.x = g.sx;
          g.y = g.sy;
        } else if (elapsed < g.duration) {
          const u = easeInOutCubic(elapsed / g.duration);
          const inv = 1 - u;
          const mx = (g.sx + tx) * 0.5 + g.arcX;
          const my = (g.sy + ty) * 0.5 + g.arcY;
          g.x = inv * inv * g.sx + 2 * inv * u * mx + u * u * tx;
          g.y = inv * inv * g.sy + 2 * inv * u * my + u * u * ty;
        } else {
          g.x = tx;
          g.y = ty;
        }

        ctx.beginPath();
        ctx.arc(g.x, g.y, 1.15, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    drawFrame(mountTime);
    rafId = requestAnimationFrame(animate);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  const handleDigitChange = (idx: number, raw: string) => {
    if (verified) return;
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => prev.map((d, i) => (i === idx ? "" : d)));
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6 && i < cleaned.length; i++) {
        next[i] = cleaned[i];
      }
      setDigits(next);
      const focusIdx = Math.min(5, cleaned.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = cleaned[0];
    setDigits(next);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleFillDemo = () => {
    setVerified(false);
    setDigits(["4", "8", "2", "9", "1", "6"]);
  };

  const handleReset = () => {
    setVerified(false);
    setDigits(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full rounded-[22px] overflow-hidden p-6 flex flex-col justify-between gap-5 ${
        isDark ? "text-zinc-100" : "text-zinc-900"
      } ${className}`}
      style={getCardSurfaceStyle(
        isDark,
        verified
          ? isDark
            ? "rgba(110, 231, 183, 0.32)"
            : "rgba(5, 150, 105, 0.35)"
          : undefined
      )}
    >
      <GrainLayer opacity={grainOpacity} theme={theme} />

      <div className="relative z-30 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <KeyRound className="w-3.5 h-3.5 opacity-60" />
            <span
              className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                verified
                  ? isDark
                    ? "text-emerald-300"
                    : "text-emerald-700"
                  : isDark
                  ? "text-zinc-400"
                  : "text-zinc-500"
              }`}
            >
              {verified ? "Session Verified" : "2FA Verification"}
            </span>
          </div>
          <h3 className="text-base font-semibold tracking-tight">
            {verified ? "Access granted" : "Enter 6-digit security code"}
          </h3>
        </div>

        <canvas
          ref={canvasRef}
          className="shrink-0 w-[112px] h-[112px] -my-4 -mr-2 block"
        />
      </div>

      <div className="relative z-30 grid grid-cols-6 gap-2">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            disabled={verified}
            aria-label={`Verification digit ${idx + 1}`}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={`w-full h-11 rounded-xl text-center font-mono text-base font-semibold border transition-all focus:outline-none ${
              verified
                ? isDark
                  ? "bg-emerald-950/20 border-emerald-400/35 text-emerald-200"
                  : "bg-emerald-50/70 border-emerald-600/35 text-emerald-800"
                : isDark
                ? "bg-white/[0.03] border-white/10 text-zinc-100 focus:border-zinc-300"
                : "bg-black/[0.03] border-black/12 text-zinc-900 focus:border-zinc-800"
            }`}
          />
        ))}
      </div>

      <div className="relative z-30 flex items-center justify-between gap-2">
        <span className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
          {verified
            ? "Padlock grains released into verified state."
            : `${filledCount}/6 digits entered`}
        </span>

        {!verified ? (
          <button
            type="button"
            onClick={handleFillDemo}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isDark
                ? "bg-white/[0.04] border-white/10 text-zinc-200 hover:border-white/25"
                : "bg-black/[0.04] border-black/10 text-zinc-800 hover:border-black/25"
            }`}
          >
            Auto-Fill Demo
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isDark
                ? "bg-white/[0.04] border-white/10 text-zinc-200 hover:border-white/25"
                : "bg-black/[0.04] border-black/10 text-zinc-800 hover:border-black/25"
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
