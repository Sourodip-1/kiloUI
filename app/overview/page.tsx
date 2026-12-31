"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Terminal,
  Copy,
  Check,
  Layers,
  Palette,
} from "lucide-react";
import { REGISTRY_META, RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";
import { ICONS_LIST } from "@/registry/icons-data";
import { GEMINI_ICONS_LIST, GEMINI_ICONS_SPACE_TAG } from "@/registry/gemini-icons-data";
import { VectorKiloLogo, VectorCategoryIcon } from "@/components/vector-icons";
import { ComponentCarousel } from "@/components/component-carousel";
import { FeaturedBentoGrid } from "@/components/featured-bento-grid";
import { OverviewDesignSystemsShowcase } from "@/components/overview-design-systems-showcase";
import { SteppingWatermarkStats } from "@/components/stepping-watermark-stats";
import { ComponentRequestSection } from "@/components/component-request-section";
import { useAppShell } from "@/components/app-shell";
import { OrbitalHorizon } from "@/registry/ui/orbital-horizon";
import { notifyComponentCopied } from "@/lib/mcp-onboarding";

export default function OverviewPage() {
  const { showToast } = useAppShell();
  const [copiedCli, setCopiedCli] = React.useState(false);

  const allItems = Object.values(REGISTRY_META);
  const categories = Array.from(new Set(allItems.map((item) => item.category)));

  // Latest components for the horizontal carousel (capped to keep initial render fast)
  const latestComponents = [
    REGISTRY_META["drift-canvas"],
    REGISTRY_META["silk-ribbons"],
    REGISTRY_META["noise-reveal"],
    REGISTRY_META["watermark-text"],
    REGISTRY_META["contour-navbar"],
    REGISTRY_META["spatial-scroll-hero"],
    REGISTRY_META["liquid-glass-card"],
    REGISTRY_META["kinetic-flip-text"],
    REGISTRY_META["cycle-word-text"],
    REGISTRY_META["knitted-wool"],
    REGISTRY_META["wave-reveal"],
    REGISTRY_META["lineart-typing-cursor"],
    REGISTRY_META["elastic-typing-cursor"],
    REGISTRY_META["particle-forge-cursor"],
    REGISTRY_META["paper-engrave-cursor"],
    REGISTRY_META["laser-etch-cursor"],
    REGISTRY_META["camera-choreography-hero"],
    REGISTRY_META["equation-synthesis-hero"],
    REGISTRY_META["morph-action-button"],
    REGISTRY_META["morph-product-card"],
    REGISTRY_META["radial-bloom-menu"],
    REGISTRY_META["source-stack"],
    REGISTRY_META["animated-scroll"],
    REGISTRY_META["avatar-group"],
    REGISTRY_META["finance-bento"],
    REGISTRY_META["ash-glow-navbar"],
    REGISTRY_META["noel-snow-auth"],
    REGISTRY_META["subject-depth-stage"],
    REGISTRY_META["neon-script-partners"],
    REGISTRY_META["peel-sticker"],
    REGISTRY_META["ink-stamp"],
    REGISTRY_META["pull-cord"],
    REGISTRY_META["zipper-reveal"],
    REGISTRY_META["liquid-drag"],
    REGISTRY_META["gooey-action-dock"],
    REGISTRY_META["dynamic-status-capsule"],
    REGISTRY_META["radial-iris-switch"],
    REGISTRY_META["magnetic-app-dock"],
    REGISTRY_META["elastic-rubber-slider"],
    REGISTRY_META["specular-flip-card"],
    REGISTRY_META["sand-file-upload"],
    REGISTRY_META["sand-otp-verification"],
    REGISTRY_META["sand-voice-capture"],
    REGISTRY_META["sand-publish-action"],
    REGISTRY_META["clay-totem-stack"],
    REGISTRY_META["clay-newton-cradle"],
    REGISTRY_META["clay-tumble-tray"],
    REGISTRY_META["obstacle-reflow-editorial"],
    REGISTRY_META["anisotropic-dial-control"],
    REGISTRY_META["peel-corner-note"],
    REGISTRY_META["oscilloscope-state-bar"],
    REGISTRY_META["kinetic-marquee-ribbon"],
    REGISTRY_META["magnetic-mesh-button"],
    REGISTRY_META["dot-morph-card"],
    REGISTRY_META["ferrofluid-sculpture"],
    REGISTRY_META["holographic-terrain"],
    REGISTRY_META["sticker-text-reveal"],
    REGISTRY_META["morphing-dock"],
    REGISTRY_META["fan-hover"],
    REGISTRY_META["tear-ticket"],
    REGISTRY_META["folio-spread"],
    REGISTRY_META["shutter-blinds"],
    REGISTRY_META["contact-sheet-loupe"],
    REGISTRY_META["polaroid-arc"],
    REGISTRY_META["string-field"],
    REGISTRY_META["edge-matrix"],
    REGISTRY_META["build-waterfall"],
    REGISTRY_META["structural-diff"],
    REGISTRY_META["kinetic-keycaps"],
    REGISTRY_META["telemetry-brush"],
    REGISTRY_META["command-tree"],
    REGISTRY_META["vernier-dial"],
    REGISTRY_META["elastic-thread-tabs"],
    REGISTRY_META["ink-curtain-index"],
    REGISTRY_META["paper-stack-deck"],
    REGISTRY_META["horizon-split-scrub"],
    REGISTRY_META["magnetic-glyph-field"],
    REGISTRY_META["origami-fold-note"],
    REGISTRY_META["tactile-command-deck"],
    REGISTRY_META["tactile-spec-rail"],
    REGISTRY_META["conveyor-marquee"],
    REGISTRY_META["agentic-swarm"],
    REGISTRY_META["citation-stack"],
    REGISTRY_META["revision-lens"],
    REGISTRY_META["entity-deck"],
    REGISTRY_META["phantom-input"],
    REGISTRY_META["token-gauge"],
    REGISTRY_META["approval-gate"],
    REGISTRY_META["section-rail"],
    REGISTRY_META["dither-music-player"],
    REGISTRY_META["liquid-ribbon"],
    REGISTRY_META["magnetic-veil"],
    REGISTRY_META["kinetic-deck"],
    REGISTRY_META["fluid-ink"],
    REGISTRY_META["cosmic-phenomenon"],
    REGISTRY_META["3d-ai-mascot"],
    REGISTRY_META["scatter-list"],
    REGISTRY_META["edge-blur-marquee-hero"],
    REGISTRY_META["split-flap-board"],
    REGISTRY_META["caustics-pool"],
    REGISTRY_META["lenticular-card"],
    REGISTRY_META["liquid-orbit"],
    REGISTRY_META["lanyard"],
    REGISTRY_META["asteroid-belt-planet"],
    REGISTRY_META["prompt-bar"],
    REGISTRY_META["lattice-loader"],
    REGISTRY_META["agent-reasoning-trace"],
    REGISTRY_META["ai-response-stream"],
    REGISTRY_META["dot-matrix-signin"],
    REGISTRY_META["kinetic-project-grid"],
    REGISTRY_META["chromatic-ridges"],
    REGISTRY_META["diagonal-band-marquee"],
    REGISTRY_META["window-grid"],
    REGISTRY_META["circular-reveal-scroll"],
    REGISTRY_META["editorial-column-showcase"],
    REGISTRY_META["ghost-type"],
    REGISTRY_META["browser-window"],
    REGISTRY_META["bloom-reveal-hero"],
    REGISTRY_META["dot-matrix-loader"],
    REGISTRY_META["grain-dissolve"],
    REGISTRY_META["tuck-pile-footer"],
    REGISTRY_META["arc-list"],
    REGISTRY_META["not-found-screen"],
    REGISTRY_META["circular-gallery"],
    REGISTRY_META["pendulum-wipe-hero"],
    REGISTRY_META["grow-reveal-hero"],
    REGISTRY_META["curtain-split-hero"],
    REGISTRY_META["spotlight-iris-hero"],
    REGISTRY_META["reading-morph-card"],
    REGISTRY_META["notched-corner-card"],
    REGISTRY_META["ghost-accordion"],
    REGISTRY_META["collapsible-cards"],
  ].filter(Boolean) as RegistryItem[];

  const handleCopyCli = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCli(true);
      showToast("Copied CLI command to clipboard");
      notifyComponentCopied();
      setTimeout(() => setCopiedCli(false), 2000);
    } catch {
      showToast("Failed to copy command");
    }
  };

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* 1. Animated Orbital Horizon Hero Section */}
      <section className="relative rounded-2xl border border-[var(--border)] overflow-hidden bg-[#050507] p-6 sm:p-10 shadow-sm transition-colors duration-300 [contain:layout_paint]">
        {/* Real-time WebGL Orbital Horizon Shader (Background layer) */}
        <OrbitalHorizon
          preset="Dawn"
          className="absolute inset-0 z-0 pointer-events-none"
          interactive={true}
          autoAurora={true}
        />

        {/* Full-Area Organic Frosted Glass Overlay — gives crystal-clear text on left while keeping 3D chrome razor-sharp on right */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] backdrop-saturate-150"
          style={{
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            maskImage: "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 35%, rgba(0,0,0,0.3) 68%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 35%, rgba(0,0,0,0.3) 68%, rgba(0,0,0,0) 100%)",
          }}
          aria-hidden="true"
        />
        {/* Soft atmospheric gradient for crisp typography contrast */}
        <div
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-black/90 via-black/60 via-35% to-transparent"
          aria-hidden="true"
        />

        {/* Foreground Content Layer — Clean open layout with crisp white typography on frosted black blur */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8 text-white">
          <div className="space-y-4 max-w-xl">
            {/* Clean Logo without background container or decorative frame */}
            <div className="flex items-center gap-3">
              <Link prefetch={false}
                href="/"
                className="group/logo inline-flex items-center gap-3 cursor-pointer"
                aria-label="kilo/ui Home"
              >
                {/* Logo has green slash, crisp white K on black blur, kinetic blade animation on hover */}
                <div className="h-10 w-10 flex items-center justify-center">
                  <VectorKiloLogo
                    kColor="#ffffff"
                    className="h-10 w-10"
                  />
                </div>
                <div>
                  <h1
                    className="font-mono text-2xl font-bold tracking-tight select-none drop-shadow-md"
                    style={{ color: "#ffffff" }}
                  >
                    kilo<span className="text-[var(--accent-green)]">/</span>ui
                  </h1>
                  <p
                    className="font-mono text-[11px]"
                    style={{ color: "rgba(255, 255, 255, 0.75)" }}
                  >
                    v1.55.0 • Component Library &amp; Interactive Playground
                  </p>
                </div>
              </Link>
            </div>

            {/* Concise Description — White with drop shadow for pristine legibility on black blur */}
            <p
              className="text-sm leading-relaxed drop-shadow-sm font-sans font-normal"
              style={{ color: "rgba(255, 255, 255, 0.9)" }}
            >
              A minimal, precision-engineered component library and interactive playground with a dark visual identity, clean navigation, subtle animations, and a complete documentation and editing experience for every component.
            </p>

            {/* Quick Actions & Flush-Aligned CLI Command */}
            <div className="inline-flex flex-col gap-2.5 pt-2 w-full sm:w-fit">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <Link prefetch={false}
                  href="/components"
                  className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-white text-black font-mono text-xs font-semibold hover:bg-white/90 active:scale-98 transition-all cursor-pointer shadow-md whitespace-nowrap"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Explore Components</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>

                <Link prefetch={false}
                  href="/design-systems"
                  className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full border border-white/20 bg-black/45 hover:bg-black/60 hover:border-white/40 backdrop-blur-md font-mono text-xs text-white/90 hover:text-white transition-all cursor-pointer shadow-sm whitespace-nowrap"
                >
                  <Palette className="h-3.5 w-3.5 text-[var(--accent-green)]" />
                  <span>Design Systems</span>
                </Link>
              </div>

              {/* Full-width flush CLI snippet matching Row 1 width */}
              <button
                type="button"
                onClick={() => handleCopyCli("npx @kilo-ui/cli add button")}
                className="w-full h-10 px-5 rounded-full inline-flex items-center justify-between gap-4 border border-white/20 bg-black/45 hover:bg-black/60 hover:border-white/40 backdrop-blur-md font-mono text-[13px] text-white/90 hover:text-white transition-all cursor-pointer shadow-sm"
                title="Click to copy CLI installation command"
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-green)] shrink-0" />
                  <span className="truncate">npx @kilo-ui/cli add button</span>
                </span>
                {copiedCli ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-green)] shrink-0" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-white/60 shrink-0" />
                )}
              </button>
            </div>
          </div>

          {/* Right Stepping-Up Watermark Stats */}
          <div className="hidden md:flex shrink-0 pb-0.5">
            <SteppingWatermarkStats variant="hero-corner" />
          </div>
        </div>
      </section>

      {/* 2. Featured Components Bento Grid */}
      <FeaturedBentoGrid />

      {/* 3. Latest Components Horizontal Carousel */}
      <section className="space-y-4 pt-1">
        <ComponentCarousel
          title="Latest Components"
          items={latestComponents.slice(0, 12)}
          seeAllHref="/components"
          seeAllLabel="See all components"
          itemBadge="New"
        />
      </section>

      {/* 4. Company Design Systems Showcase */}
      <OverviewDesignSystemsShowcase />

      {/* 5. Icon Packs Showcase */}
      <section className="space-y-4 pt-4 border-t border-[var(--border)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Icon Packs
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Static monoline icons, Gemini Style Icons, and morphing SVG loaders.
            </p>
          </div>
          <Link
            href="/icons"
            prefetch={false}
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            <span>Explore Kilo/Icons</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Pack 1: Interface Icons */}
          <Link
            href="/icons"
            prefetch={false}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border)]/70 bg-[var(--surface-elevated)]/60 hover:bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors p-4 space-y-4"
          >
            <div className="grid grid-cols-6 gap-2 py-3 px-2 rounded-lg bg-[var(--surface-secondary)]/50">
              {ICONS_LIST.slice(0, 6).map((icon) => (
                <div
                  key={icon.id}
                  className="flex items-center justify-center h-8 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors"
                >
                  {icon.render({ strokeWidth: 1.5, className: "h-4.5 w-4.5" })}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-xs font-medium text-[var(--text-primary)] truncate">
                  Interface Icons
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  Minimal vector UI glyphs with stroke &amp; solid modes.
                </p>
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                {ICONS_LIST.length}
              </span>
            </div>
          </Link>

          {/* Pack 2: Gemini Style Icons */}
          <Link
            href="/icons"
            prefetch={false}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border)]/70 bg-[var(--surface-elevated)]/60 hover:bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors p-4 space-y-4"
          >
            <div className="grid grid-cols-6 gap-2 py-3 px-2 rounded-lg bg-[var(--surface-secondary)]/50">
              {["sparkles", "compose-edit", "bot-ai", "compass", "terminal", "layers"]
                .map((id) => GEMINI_ICONS_LIST.find((i) => i.id === id))
                .filter((i): i is NonNullable<typeof i> => Boolean(i))
                .map((icon) => (
                  <div
                    key={icon.id}
                    className="flex items-center justify-center h-8 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors [&_svg]:h-4.5 [&_svg]:w-4.5"
                    dangerouslySetInnerHTML={{ __html: icon.staticSvg }}
                  />
                ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--text-primary)] truncate">
                    {GEMINI_ICONS_SPACE_TAG}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[var(--surface-secondary)] text-[var(--text-muted)] shrink-0">
                    Space
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  Rounded monoline set with static &amp; animated SVGs.
                </p>
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                {GEMINI_ICONS_LIST.length}
              </span>
            </div>
          </Link>

          {/* Pack 3: Motion & Loaders */}
          <Link
            href="/icons"
            prefetch={false}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border)]/70 bg-[var(--surface-elevated)]/60 hover:bg-[var(--surface-elevated)] hover:border-[var(--border-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors p-4 space-y-4"
          >
            <div className="grid grid-cols-6 gap-2 py-3 px-2 rounded-lg bg-[var(--surface-secondary)]/50">
              {[
                { key: "layers", comp: <VectorCategoryIcon category="Actions" className="h-4 w-4" /> },
                { key: "forms", comp: <VectorCategoryIcon category="Forms & Inputs" className="h-4 w-4" /> },
                { key: "nav", comp: <VectorCategoryIcon category="Navigation" className="h-4 w-4" /> },
                { key: "media", comp: <VectorCategoryIcon category="Media & Layout" className="h-4 w-4" /> },
                { key: "data", comp: <VectorCategoryIcon category="Data Display" className="h-4 w-4" /> },
                { key: "shaders", comp: <VectorCategoryIcon category="Backgrounds & Shaders" className="h-4 w-4" /> },
              ].map((entry) => (
                <div
                  key={entry.key}
                  className="flex items-center justify-center h-8 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors"
                >
                  {entry.comp}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-xs font-medium text-[var(--text-primary)] truncate">
                  Motion &amp; Loaders
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  Morphing app &amp; menu icons plus 41 60fps SVG loaders.
                </p>
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                104
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Browse by Category */}
      <section className="space-y-4 pt-4 border-t border-[var(--border)]">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Component Categories
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {categories.length} categories • {allItems.length} components
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => {
            const count = allItems.filter((i) => i.category === cat).length;
            return (
              <Link prefetch={false}
                key={cat}
                href={`/components?category=${encodeURIComponent(cat)}`}
                className="group flex flex-col justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/50 hover:border-[var(--border-hover)] hover:bg-[var(--surface-secondary)]/60 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <VectorCategoryIcon
                    category={cat}
                    className="h-4 w-4 text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors"
                  />
                  <span className="font-mono text-[10px] text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
                    {count}
                  </span>
                </div>
                <div className="font-mono text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-green)] transition-colors truncate">
                  {cat}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Minimal Watermark Component Request Section */}
      <ComponentRequestSection
        onSubmitted={({ name }) => showToast(`Request sent for "${name}"`)}
      />
    </div>
  );
}
