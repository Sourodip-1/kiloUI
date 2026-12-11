"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Sparkles, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

function GitHubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function KiloLogo({ className = "h-6 w-6", kColor }: { className?: string; kColor?: string }) {
  return (
    <svg
      version="1.2"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={`${className} overflow-visible group/logo select-none shrink-0`}
    >
      <path
        d="m144.4 264.7l-5.6 12.1v106.2h-79.6v-251.1h79.6v110.6l56.8-110.6h92.9l-72 120.4 72 130.7h-92.9z"
        fill={kColor || "var(--text-primary)"}
        className="transition-colors duration-200"
      />
      <path
        d="m385.2 127.1h85.2l-73.8 261.1h-79.6z"
        fill="var(--accent-green)"
        className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/logo:-translate-y-4 group-hover/logo:translate-x-2"
      />
    </svg>
  );
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
  badge?: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  brandText?: string;
  tagline?: string;
  blurBlend?: boolean;
  blurHeight?: "sm" | "md" | "lg";
  showNewsletter?: boolean;
  columns?: FooterColumn[];
  /** Visual color theme: 'dark' forces dark palette even if html.light is active */
  theme?: "dark" | "light" | "auto";
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Primitives",
    links: [
      { label: "Arc List", href: "/components/arc-list", badge: "New" },
      { label: "Not Found Screen", href: "/components/not-found-screen", badge: "New" },
      { label: "Circular Gallery", href: "/components/circular-gallery", badge: "New" },
      { label: "Orbital Horizon", href: "/components/orbital-horizon", badge: "New" },
      { label: "Spotlight Iris Hero", href: "/components/spotlight-iris-hero" },
      { label: "Reading Morph Card", href: "/components/reading-morph-card" },
    ],
  },
  {
    title: "Architecture",
    links: [
      { label: "Next.js 16 App Router", href: "https://nextjs.org", external: true },
      { label: "Tailwind CSS v4", href: "https://tailwindcss.com", external: true },
      { label: "Hardware Accelerated CSS", href: "/components?category=Backgrounds%20%26%20Shaders" },
      { label: "Zero-Bundle Primitives", href: "/overview" },
      { label: "TypeScript Strict Mode", href: "/mcp" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Component Registry", href: "/components" },
      { label: "API Registry (JSON)", href: "/api/registry", external: true },
      { label: "GitHub Repository", href: "https://github.com/Sourodip-1/kiloUI", external: true },
      { label: "NPM Package", href: "https://www.npmjs.com/package/@kilo-ui/cli", external: true },
      { label: "Releases", href: "https://github.com/Sourodip-1/kiloUI/releases", external: true },
    ],
  },
  {
    title: "Legal & Trust",
    links: [
      { label: "MIT License", href: "https://github.com/sourodip-1/kiloUI/blob/main/LICENSE", external: true },
      { label: "MCP Integration", href: "/mcp" },
      { label: "Kilo/Icons", href: "/icons" },
      { label: "Mobile Primitives", href: "/mobile-primitives" },
    ],
  },
];

export const Footer = React.forwardRef<HTMLElement, FooterProps>(
  (
    {
      className,
      brandText = "kilo/ui",
      tagline = "Precision-engineered, copy-pasteable UI primitives, WebGL shaders, and kinetic motion systems for modern React & Next.js.",
      blurBlend: _blurBlend = true,
      blurHeight: _blurHeight = "md",
      showNewsletter = true,
      columns = DEFAULT_COLUMNS,
      theme = "auto",
      ...props
    },
    ref
  ) => {
    const [copied, setCopied] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [subscribed, setSubscribed] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [wordmarkSpot, setWordmarkSpot] = React.useState<{ x: number; y: number; active: boolean }>({
      x: 50,
      y: 50,
      active: false,
    });

    const isDark = theme === "dark";

    React.useEffect(() => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (
          params.get("success")?.toLowerCase() === "true" ||
          window.location.search.toLowerCase().includes("success=true")
        ) {
          setSubscribed(true);
        }
      }
    }, []);

    const handleCopyCli = () => {
      navigator.clipboard?.writeText("npx @kilo-ui/cli add arc-list");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
      const formEl = e.currentTarget;
      const formData = new FormData(formEl);

      try {
        await fetch("https://www.postpipe.in/api/public/submit/subscription", {
          method: "POST",
          body: formData,
          redirect: "manual",
        });
        setSubscribed(true);
        formEl.reset();
      } catch {
        setSubscribed(true);
        formEl.reset();
      } finally {
        setLoading(false);
      }
    };

    return (
      <footer
        ref={ref}
        className={cn(
          "relative w-full overflow-hidden transition-colors duration-200",
          isDark
            ? "border-t border-zinc-800/80 bg-[#060608] text-white"
            : "border-t border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)]",
          className
        )}
        {...props}
      >
        {/* Top Luminous Hairline Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-green)]/70 to-transparent"
        />

        {/* Atmospheric Radial Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(65% 45% at 50% 0%, color-mix(in srgb, var(--accent-green) 14%, transparent) 0%, transparent 100%)",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-8 sm:pb-12">
          {/* Top Section: Branding, Status Pill, CLI & Newsletter */}
          <div
            className={cn(
              "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b",
              isDark ? "border-zinc-800/70" : "border-[var(--border)]/70"
            )}
          >
            {/* Brand column */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className={cn(
                    "font-mono text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5 group/logo",
                    isDark ? "text-white" : "text-[var(--text-primary)]"
                  )}
                >
                  <KiloLogo className="h-6 w-6" kColor={isDark ? "#ffffff" : undefined} />
                  <span>{brandText}</span>
                </Link>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium border",
                    isDark
                      ? "bg-zinc-900/80 border-zinc-800 text-zinc-300"
                      : "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]"
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)] animate-pulse" />
                  <span>v1.40.0 • 152+ Primitives</span>
                </span>
              </div>

              <p
                className={cn(
                  "text-xs sm:text-sm leading-relaxed max-w-md",
                  isDark ? "text-zinc-400" : "text-[var(--text-secondary)]"
                )}
              >
                {tagline}
              </p>

              {/* CLI command snippet pill */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCli}
                  className={cn(
                    "group relative inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all font-mono text-xs cursor-pointer overflow-hidden",
                    isDark
                      ? "border-zinc-800 bg-zinc-900/70 hover:bg-zinc-900 hover:border-[var(--accent-green)]/50 text-zinc-200"
                      : "border-[var(--border)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-elevated)] hover:border-[var(--accent-green)]/50 text-[var(--text-primary)]"
                  )}
                  title="Copy installation command"
                >
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-green)] shrink-0" />
                  <span>npx @kilo-ui/cli add arc-list</span>
                  <span
                    className={cn(
                      "ml-2 pl-2 border-l",
                      isDark
                        ? "border-zinc-800 text-zinc-500 group-hover:text-white"
                        : "border-[var(--border)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
                    )}
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent-green)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>

                <Link
                  href="/components"
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold transition-all",
                    isDark
                      ? "bg-white text-black hover:bg-zinc-200"
                      : "bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90"
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-green)]" />
                  <span>Explore Registry</span>
                </Link>
              </div>
            </div>

            {/* Newsletter & Updates Column */}
            {showNewsletter && (
              <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-green)]">
                    <span>Release Dispatch</span>
                  </div>
                  <p
                    className={cn(
                      "text-xs max-w-md",
                      isDark ? "text-zinc-400" : "text-[var(--text-secondary)]"
                    )}
                  >
                    Get notified when new WebGL shaders, interactive heroes, and motion primitives drop.
                  </p>
                </div>

                {subscribed ? (
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-400 max-w-md animate-in fade-in duration-300">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Subscribed! You&apos;ll receive the next Kilo/UI release drop.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md">
                    <input
                      type="email"
                      name="Email Address"
                      placeholder="developer@company.com"
                      required
                      disabled={loading}
                      className={cn(
                        "flex-1 h-10 px-3.5 rounded-xl border text-xs focus:outline-none focus:border-[var(--accent-green)] transition-colors font-sans",
                        isDark
                          ? "bg-zinc-900/80 border-zinc-800 text-white placeholder:text-zinc-500"
                          : "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      )}
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className={cn(
                        "h-10 px-5 rounded-xl text-xs font-mono font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap disabled:opacity-60",
                        isDark
                          ? "bg-[var(--accent-green)] text-black hover:brightness-110"
                          : "bg-[var(--text-primary)] text-[var(--bg-main)] hover:opacity-90"
                      )}
                    >
                      {loading ? "Submitting..." : "Subscribe"}
                    </button>
                  </form>
                )}
                {error && <p className="text-xs text-rose-500 font-mono mt-1">{error}</p>}
              </div>
            )}
          </div>

          {/* Navigation Columns Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12">
            {columns.map((col, idx) => (
              <div key={idx} className="space-y-3">
                <h3
                  className={cn(
                    "font-mono text-xs font-bold uppercase tracking-wider",
                    isDark ? "text-white" : "text-[var(--text-primary)]"
                  )}
                >
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            "inline-flex items-center gap-1 text-xs transition-colors group",
                            isDark
                              ? "text-zinc-400 hover:text-white"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className={cn(
                            "inline-flex items-center gap-1.5 text-xs transition-colors",
                            isDark
                              ? "text-zinc-400 hover:text-white"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          <span>{link.label}</span>
                          {link.badge && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] leading-none font-mono font-semibold bg-[var(--accent-green)]/15 text-[var(--accent-green)] border border-[var(--accent-green)]/30">
                              {link.badge}
                            </span>
                          )}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom Metabar */}
          <div
            className={cn(
              "pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono",
              isDark ? "border-zinc-800/60 text-zinc-500" : "border-[var(--border)]/60 text-[var(--text-muted)]"
            )}
          >
            <div>© 2026 kilo/ui • Open-source under MIT License.</div>
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <a
                href="https://github.com/Sourodip-1/kiloUI"
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "flex items-center gap-1.5 transition-colors",
                  isDark ? "hover:text-white" : "hover:text-[var(--text-primary)]"
                )}
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
              <span>•</span>
              <a
                href="https://www.npmjs.com/package/@kilo-ui/cli"
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "transition-colors",
                  isDark ? "hover:text-white" : "hover:text-[var(--text-primary)]"
                )}
              >
                npm
              </a>
              <span>•</span>
              <span>100% Copy-Paste</span>
              <span>•</span>
              <span className="text-[var(--accent-green)]">v1.40.0</span>
            </div>
          </div>
        </div>

        {/* INTERACTIVE SPOTLIGHT-REACTIVE SIGNATURE WORDMARK */}
        <div
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
            const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
            setWordmarkSpot({ x, y, active: true });
          }}
          onPointerLeave={() => setWordmarkSpot((s) => ({ ...s, active: false }))}
          className="relative w-full overflow-hidden flex justify-center items-end select-none pt-2 sm:pt-4 md:pt-6 -mb-3 sm:-mb-5 md:-mb-7 cursor-default"
        >
          {/* Base muted wordmark */}
          <span
            aria-hidden="true"
            className="font-mono font-black text-[20vw] sm:text-[19vw] lg:text-[210px] tracking-tighter leading-none whitespace-nowrap text-transparent bg-clip-text bg-gradient-to-b from-[var(--text-primary)]/40 via-[var(--text-primary)]/20 to-transparent select-none"
          >
            {brandText}
          </span>

          {/* Pointer-reactive glowing spotlight layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center font-mono font-black text-[20vw] sm:text-[19vw] lg:text-[210px] tracking-tighter leading-none whitespace-nowrap text-transparent bg-clip-text select-none transition-opacity duration-300"
            style={{
              opacity: wordmarkSpot.active ? 1 : 0.45,
              backgroundImage: `radial-gradient(280px circle at ${wordmarkSpot.x}% ${wordmarkSpot.y}%, var(--accent-green) 0%, ${
                isDark ? "rgba(255,255,255,0.85)" : "rgba(17,17,17,0.85)"
              } 35%, transparent 72%)`,
            }}
          >
            {brandText}
          </span>
        </div>
      </footer>
    );
  }
);

Footer.displayName = "Footer";
