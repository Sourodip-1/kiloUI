"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { VectorKiloLogo } from "@/components/vector-icons";
import { ComponentRequestMorph } from "@/components/component-request-morph";

function inferMissingComponentName(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  if (!last || last === "components" || last === "404") return "";
  try {
    const decoded = decodeURIComponent(last);
    return decoded
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
      .trim();
  } catch {
    return "";
  }
}

const emptySubscribe = () => () => {};

export default function NotFound() {
  const isSuccess = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.search.toLowerCase().includes("success=true"),
    () => false
  );
  const missingPathname = React.useSyncExternalStore(
    emptySubscribe,
    () => window.location.pathname,
    () => ""
  );
  const missingName = inferMissingComponentName(missingPathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] text-[#1d1d1f] dark:bg-[#000000] dark:text-[#f5f5f7] font-sans antialiased selection:bg-[#0071e3]/20 dark:selection:bg-[#0a84ff]/30">
      {/* Minimal Apple HIG header */}
      <header className="w-full border-b border-black/[0.08] dark:border-white/[0.12] bg-[#f5f5f7]/80 dark:bg-[#000000]/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link
            prefetch={false}
            href="/"
            className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7] transition-opacity hover:opacity-75"
          >
            <VectorKiloLogo className="h-5 w-5" />
            <span>kilo/ui</span>
          </Link>

          <nav className="flex items-center gap-6 text-[13px] font-medium text-[#6e6e73] dark:text-[#98989d]">
            <Link
              prefetch={false}
              href="/overview"
              className="transition-colors hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
            >
              Overview
            </Link>
            <Link
              prefetch={false}
              href="/components"
              className="transition-colors hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
            >
              Components
            </Link>
          </nav>
        </div>
      </header>

      {/* Main centered content */}
      <main className="flex-1 flex items-center justify-center px-6 py-16 sm:py-24">
        {isSuccess ? (
          <div className="w-full max-w-md rounded-[18px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1c1c1e] p-8 sm:p-10 text-center space-y-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0071e3]/10 dark:bg-[#0a84ff]/15 text-[#0071e3] dark:text-[#0a84ff]">
              <Check className="h-6 w-6 stroke-[2.2]" />
            </div>

            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold tracking-[-0.025em] leading-tight">
                You’re subscribed.
              </h1>
              <p className="text-[15px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">
                We’ll let you know whenever new components are added to kilo/ui.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                prefetch={false}
                href="/"
                className="inline-flex h-11 min-w-[140px] items-center justify-center rounded-full bg-[#0071e3] dark:bg-[#0a84ff] px-6 text-[14px] font-medium text-white transition-opacity hover:opacity-90"
              >
                Go Home
              </Link>
              <Link
                prefetch={false}
                href="/components"
                className="inline-flex h-11 items-center justify-center gap-1 px-4 text-[14px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
              >
                <span>Browse Components</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-xl text-center space-y-12">
            {/* Clean 404 typography stack — zero random shapes or decorative clutter */}
            <div className="space-y-5">
              <p className="text-[13px] font-medium tracking-[0.04em] text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                404
              </p>
              <h1 className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.03em] leading-[1.08] text-[#1d1d1f] dark:text-[#f5f5f7]">
                The page you’re looking for can’t be found.
              </h1>
              <p className="mx-auto max-w-md text-[16px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">
                It may have been moved, renamed, or doesn’t exist in kilo/ui yet.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                <Link
                  prefetch={false}
                  href="/"
                  className="inline-flex h-11 min-w-[140px] items-center justify-center rounded-full bg-[#0071e3] dark:bg-[#0a84ff] px-6 text-[14px] font-medium text-white transition-opacity hover:opacity-90 active:scale-[0.99]"
                >
                  Go Home
                </Link>
                <div className="flex items-center gap-5 text-[14px] font-medium text-[#0071e3] dark:text-[#2997ff]">
                  <Link
                    prefetch={false}
                    href="/components"
                    className="inline-flex items-center gap-0.5 hover:underline"
                  >
                    <span>Components</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link
                    prefetch={false}
                    href="/overview"
                    className="inline-flex items-center gap-0.5 hover:underline"
                  >
                    <span>Overview</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Apple HIG Component Request Panel */}
            <section
              aria-label="Request a component"
              className="mx-auto max-w-md rounded-[18px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1c1c1e] p-6 sm:p-7 text-center space-y-4"
            >
              <div className="space-y-1.5">
                <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Looking for a component?
                </h2>
                <p className="text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">
                  Request it here and we’ll consider adding it to the library.
                </p>
              </div>
              <div className="flex justify-center pt-1">
                <ComponentRequestMorph
                  variant="not-found"
                  source="not-found-page"
                  defaultComponentName={missingName}
                  triggerLabel="Request a Component"
                />
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Quiet single-line footer */}
      <footer className="w-full border-t border-black/[0.08] dark:border-white/[0.12] py-5 px-6">
        <div className="mx-auto max-w-5xl text-center text-[12px] text-[#6e6e73] dark:text-[#98989d]">
          kilo/ui
        </div>
      </footer>
    </div>
  );
}
