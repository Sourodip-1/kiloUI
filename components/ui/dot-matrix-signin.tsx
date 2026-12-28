"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type OAuthProvider = "google" | "github" | "apple";

export interface DotMatrixSignInProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Primary heading displayed at the top of the auth panel. */
  title?: string;
  /** Subtitle displayed beneath the heading. */
  subtitle?: string;
  /** Placeholder text for the email input field. */
  emailPlaceholder?: string;
  /** Primary email submit button label. */
  submitLabel?: string;
  /** Initial authentication mode. */
  defaultMode?: "signin" | "signup";
  /** Panel layout style: full-height centered column or floating card. */
  cardStyle?: "column" | "floating";
  /** OAuth providers to render below the email form. */
  providers?: OAuthProvider[];
  /** Hex color of the shimmering dot matrix. */
  dotColor?: string;
  /** Size of each square dot in CSS pixels. */
  dotSize?: number;
  /** Spacing between dot centers in CSS pixels. */
  dotGap?: number;
  /** Multiplier for the dot shimmer animation speed. */
  animationSpeed?: number;
  /** Boost dot brightness near the pointer. */
  interactive?: boolean;
  /** Callback fired when the email form is submitted. */
  onEmailSubmit?: (email: string, mode: "signin" | "signup") => void | Promise<void>;
  /** Callback fired when an OAuth provider button is clicked. */
  onProviderClick?: (provider: OAuthProvider) => void;
  /** Callback fired when switching between Sign In and Sign Up modes. */
  onModeChange?: (mode: "signin" | "signup") => void;
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hash2D(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

const PROVIDER_META: Record<OAuthProvider, { label: string; icon: () => React.ReactNode }> = {
  google: { label: "Continue with Google", icon: GoogleIcon },
  github: { label: "Continue with GitHub", icon: GitHubIcon },
  apple: { label: "Continue with Apple", icon: AppleIcon },
};

export function DotMatrixSignIn({
  title,
  subtitle,
  emailPlaceholder = "name@work-email.com",
  submitLabel,
  defaultMode = "signin",
  cardStyle = "column",
  providers = ["google", "github", "apple"],
  dotColor = "#ffffff",
  dotSize = 2.5,
  dotGap = 11,
  animationSpeed = 1,
  interactive = true,
  onEmailSubmit,
  onProviderClick,
  onModeChange,
  className,
  ...props
}: DotMatrixSignInProps) {
  const [mode, setMode] = React.useState<"signin" | "signup">(defaultMode);
  const [email, setEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(null);
  const [loadingProvider, setLoadingProvider] = React.useState<OAuthProvider | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pointerRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  React.useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [r, g, b] = parseHexToRgb(dotColor);
    const safeGap = Math.max(5, dotGap);
    const safeSize = Math.max(1, dotSize);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let rafId = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = container.clientWidth || rect.width;
      height = container.clientHeight || rect.height;
      if (!width || !height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeSec: number) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / safeGap) + 1;
      const rows = Math.ceil(height / safeGap) + 1;
      const offsetX = ((width - (cols - 1) * safeGap) / 2) % safeGap;
      const offsetY = ((height - (rows - 1) * safeGap) / 2) % safeGap;
      const t = timeSec * animationSpeed;

      const ptr = pointerRef.current;
      const pointerRadius = 135;
      const pointerRadiusSq = pointerRadius * pointerRadius;

      for (let row = 0; row < rows; row++) {
        const y = offsetY + row * safeGap;
        for (let col = 0; col < cols; col++) {
          const x = offsetX + col * safeGap;
          const seed = hash2D(col, row);
          const freq = 0.65 + seed * 1.45;
          const phase = seed * Math.PI * 2;
          const wave = Math.sin(t * 0.8 + col * 0.12 + row * 0.08) * 0.5 + 0.5;
          const twinkle = Math.sin(t * freq + phase) * 0.5 + 0.5;

          // Sparse bright highlights mixed with dim ambient grid dots
          const sparkleBias = seed > 0.86 ? 0.45 : seed > 0.68 ? 0.2 : 0.06;
          let alpha = 0.04 + twinkle * sparkleBias + wave * (seed > 0.72 ? 0.24 : 0.05);
          if (seed > 0.93 && twinkle > 0.7) {
            alpha = Math.min(0.92, alpha + 0.35);
          }

          if (interactive && ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < pointerRadiusSq) {
              const falloff = 1 - Math.sqrt(distSq) / pointerRadius;
              alpha = Math.min(0.95, alpha + falloff * falloff * 0.55);
            }
          }

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fillRect(x - safeSize / 2, y - safeSize / 2, safeSize, safeSize);
        }
      }
    };

    const startTime = performance.now();
    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      drawFrame((now - startTime) / 1000);
      rafId = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion || !isVisible) {
        drawFrame(1.4);
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !reducedMotion && !rafId) {
          rafId = requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    resize();
    if (reducedMotion) {
      drawFrame(1.4);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [dotColor, dotSize, dotGap, animationSpeed, interactive]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !containerRef.current) return;
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const scaleX = (container.clientWidth || 1) / (rect.width || 1);
    const scaleY = (container.clientHeight || 1) / (rect.height || 1);
    pointerRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleToggleMode = () => {
    const next = mode === "signin" ? "signup" : "signin";
    setMode(next);
    setSubmittedEmail(null);
    onModeChange?.(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onEmailSubmit?.(trimmed, mode);
      await new Promise((resolve) => setTimeout(resolve, 450));
      setSubmittedEmail(trimmed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProvider = (provider: OAuthProvider) => {
    if (loadingProvider) return;
    setLoadingProvider(provider);
    onProviderClick?.(provider);
    window.setTimeout(() => {
      setLoadingProvider((curr) => (curr === provider ? null : curr));
    }, 650);
  };

  const resolvedTitle =
    title ?? (mode === "signin" ? "Sign in to Account" : "Create your Account");
  const resolvedSubtitle =
    subtitle ??
    (mode === "signin"
      ? "Sign in to your Account."
      : "Enter your email to get started.");
  const resolvedSubmitLabel =
    submitLabel ?? (mode === "signin" ? "Continue with Email" : "Sign up with Email");

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative w-full min-h-[540px] bg-black flex justify-center overflow-hidden select-none",
        cardStyle === "floating" ? "items-center py-8 px-4" : "items-stretch",
        className
      )}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div
        className={cn(
          "relative z-10 w-full max-w-[440px] bg-[#141414]/95 px-8 sm:px-10 py-10 flex flex-col justify-center",
          cardStyle === "floating"
            ? "rounded-2xl border border-white/[0.08] shadow-2xl"
            : "border-x border-white/[0.08]"
        )}
      >
        <div className="text-center">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-white">
            {resolvedTitle}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-neutral-400">{resolvedSubtitle}</p>
        </div>

        <div className="mt-7">
          {submittedEmail ? (
            <div className="rounded-lg border border-white/[0.1] bg-[#0a0a0a] p-4 text-center">
              <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
                <Check className="h-4 w-4" />
              </div>
              <p className="text-[13.5px] font-medium text-white">
                Magic link sent to{" "}
                <span className="text-neutral-300 underline underline-offset-2">
                  {submittedEmail}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedEmail(null);
                  setEmail("");
                }}
                className="mt-3 text-[12.5px] font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                Use another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={emailPlaceholder}
                aria-label="Email address"
                className="w-full h-11 rounded-lg bg-[#050505] border border-white/[0.12] focus:border-white/35 px-3.5 text-[14px] text-white placeholder:text-neutral-500 outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-lg bg-[#ececec] hover:bg-white active:scale-[0.99] text-[#0a0a0a] font-medium text-[14px] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending link...</span>
                  </>
                ) : (
                  <span>{resolvedSubmitLabel}</span>
                )}
              </button>
            </form>
          )}
        </div>

        {providers.length > 0 && (
          <>
            <div className="my-5 h-px w-full bg-white/[0.08]" />

            <div className="space-y-2.5">
              {providers.map((provider) => {
                const meta = PROVIDER_META[provider];
                if (!meta) return null;
                const Icon = meta.icon;
                const isBusy = loadingProvider === provider;
                return (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => handleProvider(provider)}
                    disabled={Boolean(loadingProvider)}
                    className="w-full h-11 rounded-lg bg-[#1c1c1c] hover:bg-[#242424] border border-white/[0.1] text-[14px] font-medium text-neutral-100 flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-70"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin text-neutral-300" />
                    ) : (
                      <Icon />
                    )}
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <p className="mt-6 text-center text-[13.5px] text-neutral-400">
          {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={handleToggleMode}
            className="font-medium text-white hover:underline underline-offset-4 cursor-pointer"
          >
            {mode === "signin" ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default DotMatrixSignIn;
