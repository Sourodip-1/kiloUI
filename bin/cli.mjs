#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VERSION = "1.55.1";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/Sourodip-1/kiloUI/main";
const DEFAULT_REGISTRY_URL = process.env.KILO_REGISTRY_URL || "https://www.kiloui.dev/api/registry";

// Local bundled registry directory inside the npm package
const BUNDLED_REGISTRY_DIR = path.resolve(__dirname, "..", "registry", "ui");

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
};

// Component aliases mapping
const COMPONENT_ALIASES = {
  "target-cursor": "target-cursor",
  "magnetic-cursor": "target-cursor",
  "liquid-metal": "liquid-metal-background",
  "liquid-metal-background": "liquid-metal-background",
  "search-bar": "liquid-glass-search-bar",
  "liquid-glass-search-bar": "liquid-glass-search-bar",
  "option-wheel": "option-wheel",
  "motion-engine": "motion-engine",
  "contour-tide": "contour-tide",
  "kinetic-text": "kinetic-text",
  "expanding-card": "expanding-card",
  "magnetic-btn": "magnetic-button",
  "border-beam": "border-beam-button",
  "glitch-button": "cyber-glitch-button",
  "wave-button": "liquid-wave-button",
  "particle-button": "particle-burst-button",
  "slot-button": "elastic-slot-button",
  "glass-button": "glass-prism-button",
  "prism-button": "glass-prism-button",
  "skeleton": "skeleton",
  "skeleton-loader": "skeleton",
  "popover": "popover-dialog",
  "popover-dialog": "popover-dialog",
  "command": "command-palette",
  "command-palette": "command-palette",
  "drawer": "drawer-dialog",
  "drawer-dialog": "drawer-dialog",
  "bottom-sheet": "drawer-dialog",
  "spotlight-modal": "spotlight-modal",
  "spotlight-dialog": "spotlight-modal",
  "announcement": "announcement-bar",
  "announcement-bar": "announcement-bar",
  "toast": "toast-stack",
  "toast-stack": "toast-stack",
  "toasts": "toast-stack",
  "ticker": "ticker-notification",
  "ticker-notification": "ticker-notification",
  "dynamic-island": "dynamic-island-banner",
  "dynamic-island-banner": "dynamic-island-banner",
  "stack-cards": "stack-cards",
  "card-stack": "stack-cards",
  "biometric-scanner": "biometric-scanner",
  "biometric": "biometric-scanner",
  "fingerprint": "biometric-scanner",
  "otp-input": "m3-otp-input",
  "m3-otp-input": "m3-otp-input",
  "otp": "m3-otp-input",
  "haptic-stepper": "mobile-haptic-stepper",
  "mobile-haptic-stepper": "mobile-haptic-stepper",
  "stepper": "mobile-haptic-stepper",
  "pull-to-refresh": "pull-to-refresh",
  "swipe-action": "swipe-action-card",
  "swipe-action-card": "swipe-action-card",
  "floating-dock": "floating-action-dock",
  "floating-action-dock": "floating-action-dock",
  "bottom-dock": "floating-action-dock",
  "mobile-bottom-sheet": "mobile-bottom-sheet",
  "thumb-segment": "thumb-segment-controller",
  "thumb-segment-controller": "thumb-segment-controller",
  "action-sheet": "mobile-action-sheet",
  "mobile-action-sheet": "mobile-action-sheet",
  "keypad": "mobile-numeric-keypad",
  "numeric-keypad": "mobile-numeric-keypad",
  "mobile-numeric-keypad": "mobile-numeric-keypad",
  "shaped-image-card": "shaped-image-card",
  "image-card": "shaped-image-card",
  "shaped-card": "shaped-image-card",
  "image-card-shapes": "shaped-image-card",
  "3d-depth-carousel": "3d-depth-carousel",
  "depth-carousel": "3d-depth-carousel",
  "3d-carousel": "3d-depth-carousel",
  "cards-carousel": "3d-depth-carousel",
  "depth-card-carousel": "3d-depth-carousel",
  "specs-grid-card": "specs-grid-card",
  "specs-card": "specs-grid-card",
  "villa-specs": "specs-grid-card",
  "property-specs": "specs-grid-card",
  "host-trust-card": "host-trust-card",
  "host-card": "host-trust-card",
  "trust-card": "host-trust-card",
  "booking-action-bar": "booking-action-bar",
  "booking-bar": "booking-action-bar",
  "action-bar": "booking-action-bar",
  "sticky-action-bar": "booking-action-bar",
  "curated-filter-bar": "curated-filter-bar",
  "filter-bar": "curated-filter-bar",
  "collection-filter-bar": "curated-filter-bar",
  "pill-filter-bar": "curated-filter-bar",
  "phone-mockup": "phone-mockup",
  "device-frame": "phone-mockup",
  "mobile-frame": "phone-mockup",
  "mockup": "phone-mockup",
  "mobile-rating-sheet": "mobile-rating-sheet",
  "rating-sheet": "mobile-rating-sheet",
  "app-rating": "mobile-rating-sheet",
  "review-sheet": "mobile-rating-sheet",
  "lotus-button": "craft-buttons",
  "zari-button": "craft-buttons",
  "kolam-button": "craft-buttons",
  "kolam-cli-button": "craft-buttons",
  "chakra-button": "craft-buttons",
  "mandala-button": "craft-buttons",
  "zari-pill": "zari-silk-pill",
  "splice-loader": "jali-loader",
  "dev-font-switcher": "font-preset-switcher",
  "bento-grid": "dynamic-bento-grid",
  "env-guide": "animated-env-guide",
  "onboarding-modal": "wizard-onboarding-modal",
  "mcp-picker": "searchable-picker-modal",
  "mcp-detail-drawer": "inspector-detail-drawer",
  "jali-divider": "architectural-dividers",
  "kolam-divider": "architectural-dividers",
  "jharokha-divider": "architectural-dividers",
  "ghost-accordion": "ghost-accordion",
  "editorial-accordion": "ghost-accordion",
  "collapsible-cards": "collapsible-cards",
  "expandable-cards": "collapsible-cards",
  "reading-morph-card": "reading-morph-card",
  "morph-card": "reading-morph-card",
  "notched-corner-card": "notched-corner-card",
  "corner-tick-card": "notched-corner-card",
  "pendulum-wipe-hero": "pendulum-wipe-hero",
  "pendulum-hero": "pendulum-wipe-hero",
  "grow-reveal-hero": "grow-reveal-hero",
  "grow-hero": "grow-reveal-hero",
  "curtain-split-hero": "curtain-split-hero",
  "split-hero": "curtain-split-hero",
  "equation-synthesis-hero": "equation-synthesis-hero",
  "math-hero": "equation-synthesis-hero",
  "equation-hero": "equation-synthesis-hero",
  "formula-hero": "equation-synthesis-hero",
  "camera-choreography-hero": "camera-choreography-hero",
  "camera-hero": "camera-choreography-hero",
  "cinema-scroll-hero": "camera-choreography-hero",
  "motion-reel-hero": "camera-choreography-hero",
  "spotlight-iris-hero": "spotlight-iris-hero",
  "iris-hero": "spotlight-iris-hero",
  "circular-gallery": "circular-gallery",
  "ring-gallery": "circular-gallery",
  "not-found-screen": "not-found-screen",
  "404-screen": "not-found-screen",
  "not-found": "not-found-screen",
  "arc-list": "arc-list",
  "arc-carousel": "arc-list",
  "tuck-pile-footer": "tuck-pile-footer",
  "pile-footer": "tuck-pile-footer",
  "grain-dissolve": "grain-dissolve",
  "dust-image": "grain-dissolve",
  "dot-matrix-loader": "dot-matrix-loader",
  "matrix-loader": "dot-matrix-loader",
  "bloom-reveal-hero": "bloom-reveal-hero",
  "moss-hero": "bloom-reveal-hero",
  "browser-window": "browser-window",
  "browser-showcase": "browser-window",
  "ghost-type": "ghost-type",
  "ghost-headline": "ghost-type",
  "editorial-column-showcase": "editorial-column-showcase",
  "column-showcase": "editorial-column-showcase",
  "circular-reveal-scroll": "circular-reveal-scroll",
  "circular-reveal": "circular-reveal-scroll",
  "window-grid": "window-grid",
  "window-collage": "window-grid",
  "diagonal-band-marquee": "diagonal-band-marquee",
  "diagonal-marquee": "diagonal-band-marquee",
  "chromatic-ridges": "chromatic-ridges",
  "iridescent-ridges": "chromatic-ridges",
  "kinetic-project-grid": "kinetic-project-grid",
  "project-grid": "kinetic-project-grid",
  "dot-matrix-signin": "dot-matrix-signin",
  "dot-matrix-login": "dot-matrix-signin",
  "matrix-signin": "dot-matrix-signin",
  "matrix-login": "dot-matrix-signin",
  "lattice-loader": "lattice-loader",
  "prompt-bar": "prompt-bar",
  "ai-prompt-bar": "prompt-bar",
  "chat-composer": "prompt-bar",
  "agent-reasoning-trace": "agent-reasoning-trace",
  "reasoning-trace": "agent-reasoning-trace",
  "thought-trace": "agent-reasoning-trace",
  "ai-response-stream": "ai-response-stream",
  "response-stream": "ai-response-stream",
  "asteroid-belt-planet": "asteroid-belt-planet",
  "asteroid-belt": "asteroid-belt-planet",
  "belt-planet": "asteroid-belt-planet",
  "lanyard": "lanyard",
  "id-lanyard": "lanyard",
  "kilo-lanyard": "lanyard",
  "liquid-orbit": "liquid-orbit",
  "orbital-liquid": "liquid-orbit",
  "prism-orbit": "liquid-orbit",
  "split-flap-board": "split-flap-board",
  "split-flap": "split-flap-board",
  "departure-board": "split-flap-board",
  "cosmic-phenomenon": "cosmic-phenomenon",
  "blackhole": "cosmic-phenomenon",
  "supernova": "cosmic-phenomenon",
  "gas-giant": "cosmic-phenomenon",
  "liquid-ribbon": "liquid-ribbon",
  "magnetic-veil": "magnetic-veil",
  "kinetic-deck": "kinetic-deck",
  "fluid-ink": "fluid-ink",
  "dither-music-player": "dither-music-player",
  "music-player": "dither-music-player",
  "citation-stack": "citation-stack",
  "revision-lens": "revision-lens",
  "entity-deck": "entity-deck",
  "phantom-input": "phantom-input",
  "token-gauge": "token-gauge",
  "approval-gate": "approval-gate",
  "section-rail": "section-rail",
  "agentic-swarm": "agentic-swarm",
  "agentic-swarm-app": "agentic-swarm",
  "cursor-swarm": "agentic-swarm",
  "conveyor-marquee": "conveyor-marquee",
  "physics-conveyor": "conveyor-marquee",
  "conveyor-belt-marquee": "conveyor-marquee",
  "tactile-spec-rail": "tactile-spec-rail",
  "spec-rail": "tactile-spec-rail",
  "hanging-tags": "tactile-spec-rail",
  "tactile-command-deck": "tactile-command-deck",
  "command-deck": "tactile-command-deck",
  "mechanical-deck": "tactile-command-deck",
  "vernier-dial": "vernier-dial",
  "vernier": "vernier-dial",
  "elastic-thread-tabs": "elastic-thread-tabs",
  "thread-tabs": "elastic-thread-tabs",
  "ink-curtain-index": "ink-curtain-index",
  "ink-curtain": "ink-curtain-index",
  "paper-stack-deck": "paper-stack-deck",
  "paper-stack": "paper-stack-deck",
  "horizon-split-scrub": "horizon-split-scrub",
  "split-scrub": "horizon-split-scrub",
  "magnetic-glyph-field": "magnetic-glyph-field",
  "glyph-field": "magnetic-glyph-field",
  "origami-fold-note": "origami-fold-note",
  "origami-note": "origami-fold-note",
  "edge-matrix": "edge-matrix",
  "edge-routing-matrix": "edge-matrix",
  "build-waterfall": "build-waterfall",
  "waterfall-scrubber": "build-waterfall",
  "structural-diff": "structural-diff",
  "diff-inspector": "structural-diff",
  "kinetic-keycaps": "kinetic-keycaps",
  "keycap-matrix": "kinetic-keycaps",
  "telemetry-brush": "telemetry-brush",
  "stepped-telemetry": "telemetry-brush",
  "command-tree": "command-tree",
  "inline-command-tree": "command-tree",
  "string-field": "string-field",
  "plucked-strings": "string-field",
  "polaroid-arc": "polaroid-arc",
  "polaroid-wheel": "polaroid-arc",
  "folio-spread": "folio-spread",
  "lookbook-spread": "folio-spread",
  "shutter-blinds": "shutter-blinds",
  "louvre-blinds": "shutter-blinds",
  "contact-sheet-loupe": "contact-sheet-loupe",
  "contact-sheet": "contact-sheet-loupe",
  "proof-sheet": "contact-sheet-loupe",
  "tear-ticket": "tear-ticket",
  "paper-ticket": "tear-ticket",
  "tear-pass": "tear-ticket",
  "morphing-dock": "morphing-dock",
  "dock-panel": "morphing-dock",
  "fan-hover": "fan-hover",
  "card-fan": "fan-hover",
  "sticker-text-reveal": "sticker-text-reveal",
  "sticker-text": "sticker-text-reveal",
  "logo-sticker-text": "sticker-text-reveal",
  "dot-morph-card": "dot-morph-card",
  "dot-morph": "dot-morph-card",
  "particle-card": "dot-morph-card",
  "kinetic-marquee-ribbon": "kinetic-marquee-ribbon",
  "kinetic-ribbon": "kinetic-marquee-ribbon",
  "magnetic-mesh-button": "magnetic-mesh-button",
  "mesh-button": "magnetic-mesh-button",
  "obstacle-reflow-editorial": "obstacle-reflow-editorial",
  "obstacle-reflow": "obstacle-reflow-editorial",
  "anisotropic-dial-control": "anisotropic-dial-control",
  "anisotropic-dial": "anisotropic-dial-control",
  "clay-dial": "anisotropic-dial-control",
  "peel-corner-note": "peel-corner-note",
  "peel-note": "peel-corner-note",
  "oscilloscope-state-bar": "oscilloscope-state-bar",
  "oscilloscope-bar": "oscilloscope-state-bar",
  "clay-totem-stack": "clay-totem-stack",
  "clay-totem": "clay-totem-stack",
  "clay-newton-cradle": "clay-newton-cradle",
  "newton-cradle": "clay-newton-cradle",
  "clay-tumble-tray": "clay-tumble-tray",
  "clay-tray": "clay-tumble-tray",
  "sand-file-upload": "sand-file-upload",
  "sand-upload": "sand-file-upload",
  "sand-otp-verification": "sand-otp-verification",
  "sand-otp": "sand-otp-verification",
  "sand-voice-capture": "sand-voice-capture",
  "sand-voice": "sand-voice-capture",
  "sand-publish-action": "sand-publish-action",
  "sand-publish": "sand-publish-action",
  "gooey-action-dock": "gooey-action-dock",
  "gooey-dock": "gooey-action-dock",
  "dynamic-status-capsule": "dynamic-status-capsule",
  "status-capsule": "dynamic-status-capsule",
  "radial-iris-switch": "radial-iris-switch",
  "iris-switch": "radial-iris-switch",
  "magnetic-app-dock": "magnetic-app-dock",
  "magnetic-dock": "magnetic-app-dock",
  "elastic-rubber-slider": "elastic-rubber-slider",
  "rubber-slider": "elastic-rubber-slider",
  "specular-flip-card": "specular-flip-card",
  "liquid-drag": "liquid-drag",
  "liquid-carousel": "liquid-drag",
  "peel-sticker": "peel-sticker",
  "sticker": "peel-sticker",
  "ink-stamp": "ink-stamp",
  "stamp": "ink-stamp",
  "pull-cord": "pull-cord",
  "cord": "pull-cord",
  "zipper-reveal": "zipper-reveal",
  "zipper": "zipper-reveal",
  "wave-reveal": "wave-reveal",
  "beui-wave-reveal": "wave-reveal",
  "noise-reveal": "noise-reveal",
  "fancy-noise-reveal": "noise-reveal",
  "audio-geometry": "audio-geometry",
  "optical-budget": "optical-budget",
  "intent-map": "intent-map",
  "watermark-text": "watermark-text",
  "watermark": "watermark-text",
  "neon-script-partners": "neon-script-partners",
  "script-partners": "neon-script-partners",
  "subject-depth-stage": "subject-depth-stage",
  "depth-stage": "subject-depth-stage",
  "convex-portrait": "subject-depth-stage",
  "noel-snow-auth": "noel-snow-auth",
  "noel-auth": "noel-snow-auth",
  "snow-auth": "noel-snow-auth",
  "retro-ash-navbar": "ash-glow-navbar",
  "retro-navbar": "ash-glow-navbar",
  "ash-navbar": "ash-glow-navbar",
  "ash-glow-navbar": "ash-glow-navbar",
  "ash-pill-navbar": "ash-glow-navbar",
  "glow-navbar": "ash-glow-navbar",
  "pill-navbar": "ash-glow-navbar",
  "finance-bento": "finance-bento",
  "finance-dashboard": "finance-bento",
  "personal-finance-bento": "finance-bento",
  "avatar-group": "avatar-group",
  "avatars": "avatar-group",
  "animated-scroll": "animated-scroll",
  "scroll-adventure": "animated-scroll",
  "split-scroll": "animated-scroll",
  "source-stack": "source-stack",
  "sources": "source-stack",
  "citation-pill": "source-stack",
  "radial-bloom-menu": "radial-bloom-menu",
  "radial-menu": "radial-bloom-menu",
  "circle-hamburger": "radial-bloom-menu",
  "hamburger-menu": "radial-bloom-menu",
  "morph-product-card": "morph-product-card",
  "product-card": "morph-product-card",
  "expandable-product-card": "morph-product-card",
  "morph-action-button": "morph-action-button",
  "morph-button": "morph-action-button",
  "action-pill-button": "morph-action-button",
  "flip-card": "specular-flip-card",
  "ferrofluid-sculpture": "ferrofluid-sculpture",
  "ferrofluid": "ferrofluid-sculpture",
  "magnetic-blob": "ferrofluid-sculpture",
  "holographic-terrain": "holographic-terrain",
  "topo-terrain": "holographic-terrain",
  "3d-terrain": "holographic-terrain",
  "caustics-pool": "caustics-pool",
  "water-caustics": "caustics-pool",
  "lenticular-card": "lenticular-card",
  "lenticular": "lenticular-card",
  "edge-blur-marquee-hero": "edge-blur-marquee-hero",
  "edge-blur-marquee": "edge-blur-marquee-hero",
  "blur-marquee-hero": "edge-blur-marquee-hero",
  "scatter-list": "scatter-list",
  "elastic-scatter-list": "scatter-list",
  "3d-ai-mascot": "3d-ai-mascot",
  "ai-mascot": "3d-ai-mascot",
  "desktop-mascot": "3d-ai-mascot",
  "glass-cursor": "glass-cursor",
  "refraction-cursor": "glass-cursor",
  "animated-code-block": "animated-code-block",
  "code-block-animated": "animated-code-block",
  "particle-image": "particle-image",
  "particles-image": "particle-image",
  "tessera-trail": "tessera-trail",
  "tile-trail": "tessera-trail",
  "vinyl-sleeve-carousel": "vinyl-sleeve-carousel",
  "vinyl-carousel": "vinyl-sleeve-carousel",
  "record-carousel": "vinyl-sleeve-carousel",
  "notification-feed": "notification-feed",
  "activity-feed": "notification-feed",
  "ascii-ripple": "ascii-ripple",
  "ripple-ascii": "ascii-ripple",
  "orbital-horizon": "orbital-horizon",
  "planetary-dawn": "orbital-horizon",
  "knitted-wool": "knitted-wool",
  "wool-shader": "knitted-wool",
  "knit-shader": "knitted-wool",
  "cable-knit": "knitted-wool",
  "silk-ribbons": "silk-ribbons",
  "layered-ribbons": "silk-ribbons",
  "flowing-strata": "silk-ribbons",
  "kinetic-flip-text": "kinetic-flip-text",
  "flip-text": "kinetic-flip-text",
  "cycle-word-text": "cycle-word-text",
  "rotating-word-text": "cycle-word-text",
  "spatial-scroll-hero": "spatial-scroll-hero",
  "spatial-hero": "spatial-scroll-hero",
  "scroll-video-hero": "spatial-scroll-hero",
  "liquid-glass-card": "liquid-glass-card",
  "liquid-glass": "liquid-glass-card",
  "spatial-glass-card": "liquid-glass-card",
  "contour-navbar": "contour-navbar",
  "drafting-navbar": "contour-navbar",
  "canyon-navbar": "contour-navbar",
  "editorial-navbar": "contour-navbar",
  "drift-canvas": "drift-canvas",
  "snow-floor": "drift-canvas",
  "snow-write": "drift-canvas",
  "sand-write": "drift-canvas",
  "dust-canvas": "drift-canvas",
  "prism-carousel": "prism-carousel",
  "prism-coverflow": "prism-carousel",
  "particle-morph": "particle-morph",
  "morph-particles": "particle-morph",
  "segmented-tabs": "segmented-tabs",
  "rolling-counter": "rolling-counter",
  "hairline-accordion": "hairline-accordion",
  "command-sheet": "command-sheet",
};

// Associated companion files (e.g. CSS files)
const COMPANION_FILES = {
  "target-cursor": ["target-cursor.css"],
  "magnetic-cursor": ["target-cursor.css", "magnetic-cursor.css"],
  "option-wheel": ["option-wheel.css"],
  "craft-buttons": ["craft-buttons.css"],
  "liquid-drag": ["liquid-drag-studio.tsx"],
};

// Peer dependencies by component keywords or names
const COMPONENT_DEPS = {
  three: ["contour-tide", "liquid-metal-background", "liquid-metal", "ethereal-smoke-shader", "grainy-grid-shader", "grainy-horizon-shader", "morph-node-ring", "glass-reveal", "prismatic-slats-bg", "asteroid-belt-planet", "lanyard", "liquid-orbit", "3d-ai-mascot", "cosmic-phenomenon", "conveyor-marquee", "tactile-spec-rail", "tactile-command-deck", "ferrofluid-sculpture", "holographic-terrain", "noel-snow-auth", "camera-choreography-hero", "noise-reveal"],
  "cannon-es": ["conveyor-marquee", "tactile-spec-rail", "tactile-command-deck"],
  gsap: ["window-grid", "scatter-list"],
  "@gsap/react": ["window-grid", "scatter-list"],
  "lucide-react": [
    "button", "search-bar", "liquid-glass-search-bar", "footer", "blueprint-login",
    "horizon-login", "minimalist-login", "dot-matrix-signin", "dialog", "tabs", "sidebar", "notched-navbar",
    "elastic-slot-button", "popover-dialog", "command-palette", "drawer-dialog",
    "spotlight-modal", "announcement-bar", "toast-stack", "ticker-notification",
    "dynamic-island-banner", "stack-cards", "biometric-scanner", "m3-otp-input",
    "mobile-haptic-stepper", "pull-to-refresh", "swipe-action-card", "floating-action-dock",
    "mobile-bottom-sheet", "thumb-segment-controller", "m3-top-app-bar", "m3-navigation-bar",
    "mobile-action-sheet", "mobile-numeric-keypad", "shaped-image-card", "3d-depth-carousel",
    "prompt-bar", "agent-reasoning-trace", "ai-response-stream",
    "specs-grid-card", "host-trust-card", "booking-action-bar", "curated-filter-bar",
    "phone-mockup", "mobile-rating-sheet", "craft-buttons", "theme-toggle", "themed-select",
    "font-preset-switcher", "region-language-switcher", "floating-navbar", "dashboard-shell",
    "marketplace-tabs", "jali-splash-screen", "cookie-consent", "animated-env-guide",
    "wizard-onboarding-modal", "searchable-picker-modal", "inspector-detail-drawer",
    "mandapa-plinth-card", "item-reviews-section", "ghost-accordion", "collapsible-cards",
    "notched-corner-card", "grow-reveal-hero", "curtain-split-hero", "spotlight-iris-hero",
    "lattice-loader", "prompt-bar", "agent-reasoning-trace", "ai-response-stream", "magnetic-veil", "kinetic-deck",
    "citation-stack", "revision-lens", "entity-deck", "phantom-input", "token-gauge", "approval-gate", "section-rail", "neon-script-partners", "agentic-swarm", "liquid-drag", "ink-stamp", "zipper-reveal", "noel-snow-auth", "ash-glow-navbar", "finance-bento", "animated-scroll", "source-stack", "radial-bloom-menu", "morph-product-card", "equation-synthesis-hero", "camera-choreography-hero"
  ],
  motion: [
    "biometric-scanner", "m3-otp-input", "mobile-haptic-stepper", "dynamic-island-banner",
    "swipe-action-card", "pull-to-refresh", "floating-action-dock", "option-wheel",
    "blurred-carousel", "concave-carousel", "content-slider", "bento-cluster",
    "motion-engine", "drawer-dialog", "popover-dialog", "toast-stack",
    "mobile-action-sheet", "mobile-numeric-keypad", "shaped-image-card", "3d-depth-carousel",
    "prompt-bar", "agent-reasoning-trace", "ai-response-stream",
    "specs-grid-card", "host-trust-card", "booking-action-bar", "curated-filter-bar",
    "phone-mockup", "mobile-rating-sheet", "craft-buttons", "floating-navbar",
    "marketplace-tabs", "searchable-picker-modal", "inspector-detail-drawer",
    "orchid-dusk-arch-card", "protocol-runtime-cards", "token-comparison-card",
    "dynamic-bento-grid", "smooth-scroll-provider", "ghost-accordion", "collapsible-cards", "dither-music-player",
    "citation-stack", "revision-lens", "entity-deck", "token-gauge", "approval-gate", "section-rail", "avatar-group", "source-stack", "radial-bloom-menu", "morph-product-card", "morph-action-button", "equation-synthesis-hero", "camera-choreography-hero", "wave-reveal"
  ]
};

function log(msg = "") {
  console.log(msg);
}

function success(msg) {
  console.log(`${ANSI.green}✓${ANSI.reset} ${msg}`);
}

function info(msg) {
  console.log(`${ANSI.cyan}ℹ${ANSI.reset} ${msg}`);
}

function warn(msg) {
  console.log(`${ANSI.yellow}⚠${ANSI.reset} ${msg}`);
}

function error(msg) {
  console.error(`${ANSI.red}✖${ANSI.reset} ${msg}`);
}

function detectPackageManager(cwd) {
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(cwd, "bun.lockb")) || fs.existsSync(path.join(cwd, "bun.lock"))) return "bun";
  if (fs.existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  return "npm";
}

function detectProjectDir() {
  const cwd = process.cwd();
  const hasSrc = fs.existsSync(path.join(cwd, "src"));
  return {
    cwd,
    hasSrc,
    componentsDir: hasSrc ? path.join(cwd, "src", "components", "ui") : path.join(cwd, "components", "ui"),
    libDir: hasSrc ? path.join(cwd, "src", "lib") : path.join(cwd, "lib"),
  };
}

function detectGlobalCssPath(cwd) {
  const candidates = [
    path.join(cwd, "app", "globals.css"),
    path.join(cwd, "src", "app", "globals.css"),
    path.join(cwd, "styles", "globals.css"),
    path.join(cwd, "src", "index.css"),
    path.join(cwd, "src", "styles", "globals.css"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function ensureUtilsFile(libDir) {
  const utilsPath = path.join(libDir, "utils.ts");
  if (!fs.existsSync(utilsPath)) {
    fs.mkdirSync(libDir, { recursive: true });
    const content = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;
    fs.writeFileSync(utilsPath, content, "utf-8");
    success(`Created utils helper at ${path.relative(process.cwd(), utilsPath)}`);
  }
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "kilo-ui-cli" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchJson(res.headers.location));
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}: Failed to fetch ${url}`));
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "kilo-ui-cli" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchText(res.headers.location));
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}: Failed to fetch ${url}`));
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

/**
 * Resolves component source code either from local bundled package files,
 * or remotely via Registry API / GitHub raw fallback.
 */
async function resolveComponentSource(componentName) {
  const normalized = componentName.replace(/\.tsx$/, "").toLowerCase();
  const canonicalName = COMPONENT_ALIASES[normalized] || normalized;

  // 1. Check local bundled files first (installed npm package)
  if (fs.existsSync(BUNDLED_REGISTRY_DIR)) {
    const localTsx = path.join(BUNDLED_REGISTRY_DIR, `${canonicalName}.tsx`);
    if (fs.existsSync(localTsx)) {
      const code = fs.readFileSync(localTsx, "utf-8");
      const companions = [];

      const companionNames = COMPANION_FILES[canonicalName] || [];
      for (const compName of companionNames) {
        const localCompPath = path.join(BUNDLED_REGISTRY_DIR, compName);
        if (fs.existsSync(localCompPath)) {
          companions.push({
            name: compName,
            content: fs.readFileSync(localCompPath, "utf-8"),
          });
        }
      }

      return {
        name: canonicalName,
        code,
        companions,
        source: "bundled",
      };
    }
  }

  // 2. Fetch metadata from registry API endpoint
  try {
    const metadata = await fetchJson(`${DEFAULT_REGISTRY_URL}/${canonicalName}`);
    if (metadata && metadata.files && metadata.files.length > 0) {
      const mainFile = metadata.files.find((f) => f.name.endsWith(".tsx")) || metadata.files[0];
      const companionFiles = metadata.files.filter((f) => f.name !== mainFile.name);
      return {
        name: canonicalName,
        code: mainFile.content,
        companions: companionFiles.map((f) => ({ name: f.name, content: f.content })),
        dependencies: metadata.dependencies || [],
        source: "registry-api",
      };
    }
  } catch {
    // Registry API not reachable, try GitHub raw fallback
  }

  // 3. Fallback: GitHub raw content
  try {
    const code = await fetchText(`${GITHUB_RAW_BASE}/registry/ui/${canonicalName}.tsx`);
    const companions = [];

    const companionNames = COMPANION_FILES[canonicalName] || [];
    for (const compName of companionNames) {
      try {
        const compContent = await fetchText(`${GITHUB_RAW_BASE}/registry/ui/${compName}`);
        companions.push({ name: compName, content: compContent });
      } catch {
        // optional companion
      }
    }

    return {
      name: canonicalName,
      code,
      companions,
      source: "github-raw",
    };
  } catch (err) {
    throw new Error(`Component "${componentName}" was not found in kilo/ui registry.`);
  }
}

async function addComponent(componentName, options = {}) {
  const { cwd, componentsDir, libDir } = detectProjectDir();
  const pkgManager = detectPackageManager(cwd);

  const resolved = await resolveComponentSource(componentName);
  const targetFileName = `${resolved.name}.tsx`;

  // Ensure lib/utils.ts helper exists
  ensureUtilsFile(libDir);

  // Ensure target components/ui directory exists
  fs.mkdirSync(componentsDir, { recursive: true });

  const targetFilePath = path.join(componentsDir, targetFileName);
  if (fs.existsSync(targetFilePath) && !options.overwrite) {
    warn(`File ${path.relative(cwd, targetFilePath)} already exists. (Use ${ANSI.cyan}--overwrite${ANSI.reset} to replace)`);
  } else {
    const normalizedCode = resolved.code.replaceAll("../lib/utils", "@/lib/utils");
    fs.writeFileSync(targetFilePath, normalizedCode, "utf-8");
    success(`Installed ${ANSI.bold}${targetFileName}${ANSI.reset} to ${ANSI.dim}${path.relative(cwd, targetFilePath)}${ANSI.reset}`);
  }

  // Write any accompanying companion files (like .css files)
  if (resolved.companions && resolved.companions.length > 0) {
    for (const companion of resolved.companions) {
      const compPath = path.join(componentsDir, companion.name);
      if (!fs.existsSync(compPath) || options.overwrite) {
        fs.writeFileSync(compPath, companion.content, "utf-8");
        success(`Installed companion ${ANSI.bold}${companion.name}${ANSI.reset} to ${ANSI.dim}${path.relative(cwd, compPath)}${ANSI.reset}`);
      }
    }
  }

  // Check peer dependencies
  const pkgJsonPath = path.join(cwd, "package.json");
  if (fs.existsSync(pkgJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf-8"));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

      const neededDeps = ["clsx", "tailwind-merge"];
      if (COMPONENT_DEPS.three.includes(resolved.name)) {
        neededDeps.push("three", "@types/three");
      }
      if (COMPONENT_DEPS["lucide-react"].includes(resolved.name)) {
        neededDeps.push("lucide-react");
      }
      if (COMPONENT_DEPS.motion?.includes(resolved.name) && !deps["motion"] && !deps["framer-motion"]) {
        neededDeps.push("motion");
      }

      const missing = neededDeps.filter((d) => !deps[d]);
      if (missing.length > 0) {
        log();
        info(`Missing peer dependencies: ${ANSI.bold}${missing.join(", ")}${ANSI.reset}`);
        const installCmd = pkgManager === "npm" ? `npm install ${missing.join(" ")}`
          : pkgManager === "pnpm" ? `pnpm add ${missing.join(" ")}`
            : pkgManager === "bun" ? `bun add ${missing.join(" ")}`
              : `yarn add ${missing.join(" ")}`;
        log(`Run: ${ANSI.cyan}${installCmd}${ANSI.reset}`);
      }
    } catch {
      // ignore pkg json read error
    }
  }

  // Generate PascalCase component name for import tip
  const pascalName = resolved.name
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");

  log();
  log(`Import with: ${ANSI.cyan}import { ${pascalName} } from "@/components/ui/${resolved.name}";${ANSI.reset}`);
}

async function runInit(options = {}) {
  const { cwd, componentsDir, libDir } = detectProjectDir();
  const pkgManager = detectPackageManager(cwd);

  log();
  log(`${ANSI.bold}${ANSI.green}kilo/ui CLI${ANSI.reset} ${ANSI.dim}v${VERSION}${ANSI.reset}`);
  info(`Initializing kilo/ui project setup in ${ANSI.bold}${path.relative(path.dirname(cwd), cwd) || "."}${ANSI.reset}...`);
  log();

  // 1. Create components directory
  fs.mkdirSync(componentsDir, { recursive: true });
  success(`Ensured components folder at ${ANSI.dim}${path.relative(cwd, componentsDir)}${ANSI.reset}`);

  // 2. Ensure utils.ts
  ensureUtilsFile(libDir);

  // 3. Inject CSS Variables / Design Tokens into globals.css if missing
  const globalCssPath = detectGlobalCssPath(cwd);
  if (fs.existsSync(globalCssPath)) {
    let css = fs.readFileSync(globalCssPath, "utf-8");
    if (!css.includes("--accent-green") && !css.includes("#5ca904") && !css.includes("#5CA904")) {
      const tokensBlock = `
/* kilo/ui design tokens */
:root {
  --accent-green: #5ca904;
  --bg-main: #070709;
  --surface-secondary: #141416;
  --surface-elevated: #1a1a1e;
  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --border: #27272a;
}
`;
      fs.appendFileSync(globalCssPath, tokensBlock, "utf-8");
      success(`Added design tokens to ${ANSI.dim}${path.relative(cwd, globalCssPath)}${ANSI.reset}`);
    } else {
      info(`Design tokens already present in ${ANSI.dim}${path.relative(cwd, globalCssPath)}${ANSI.reset}`);
    }
  }

  // 4. Verify package dependencies
  const pkgJsonPath = path.join(cwd, "package.json");
  if (fs.existsSync(pkgJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf-8"));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const missing = ["clsx", "tailwind-merge"].filter((d) => !deps[d]);
      if (missing.length > 0) {
        log();
        warn(`Required base dependencies missing: ${missing.join(", ")}`);
        const installCmd = pkgManager === "npm" ? `npm install ${missing.join(" ")}`
          : pkgManager === "pnpm" ? `pnpm add ${missing.join(" ")}`
            : pkgManager === "bun" ? `bun add ${missing.join(" ")}`
              : `yarn add ${missing.join(" ")}`;
        log(`Run: ${ANSI.cyan}${installCmd}${ANSI.reset}`);
      }
    } catch {
      // ignore
    }
  }

  log();
  success(`${ANSI.bold}kilo/ui initialized successfully!${ANSI.reset}`);
  log();
  log(`Next step: Add your first primitive!`);
  log(`  ${ANSI.cyan}npx @kilo-ui/cli add target-cursor${ANSI.reset}`);
  log(`  ${ANSI.cyan}npx @kilo-ui/cli add option-wheel${ANSI.reset}`);
  log(`  ${ANSI.cyan}npx @kilo-ui/cli add contour-tide${ANSI.reset}`);
  log();
}

async function listComponents() {
  log();
  log(`${ANSI.bold}${ANSI.green}kilo/ui Component Registry${ANSI.reset}`);
  log(`${ANSI.dim}Explore previews & docs at https://www.kiloui.dev${ANSI.reset}`);
  log();

  // Try reading local bundled registry directory if available
  if (fs.existsSync(BUNDLED_REGISTRY_DIR)) {
    const files = fs.readdirSync(BUNDLED_REGISTRY_DIR)
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => f.replace(/\.tsx$/, ""))
      .sort();

    log(`${ANSI.bold}${ANSI.cyan}Available Components (${files.length})${ANSI.reset}`);
    for (const name of files) {
      const isNew = ["contour-tide", "target-cursor", "option-wheel", "kinetic-text", "motion-engine"].includes(name);
      const tag = isNew ? ` ${ANSI.green}[featured]${ANSI.reset}` : "";
      log(`  ${ANSI.green}•${ANSI.reset} ${ANSI.bold}${name.padEnd(28)}${ANSI.reset}${tag}`);
    }
    log();
    log(`Run: ${ANSI.cyan}npx @kilo-ui/cli add <component>${ANSI.reset}`);
    log();
    return;
  }

  // Remote registry fetch fallback
  try {
    const data = await fetchJson(DEFAULT_REGISTRY_URL);
    const components = data.components || [];

    const categories = {};
    for (const item of components) {
      const cat = item.category || "Other";
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(item);
    }

    for (const [cat, items] of Object.entries(categories)) {
      log(`${ANSI.bold}${ANSI.magenta}${cat}${ANSI.reset} (${items.length})`);
      for (const item of items) {
        log(`  ${ANSI.green}•${ANSI.reset} ${ANSI.bold}${item.name.padEnd(26)}${ANSI.reset} ${ANSI.dim}${item.description?.slice(0, 60)}...${ANSI.reset}`);
      }
      log();
    }
  } catch (err) {
    log(`Registry fetch error: ${err.message}`);
    log(`View registry online at: ${ANSI.cyan}https://github.com/Sourodip-1/kiloUI${ANSI.reset}`);
  }
}

function printHelp() {
  log(`
${ANSI.bold}${ANSI.green}kilo/ui CLI${ANSI.reset} - Modern copy-paste React & Next.js UI primitives.

${ANSI.bold}USAGE${ANSI.reset}
  $ ${ANSI.cyan}npx @kilo-ui/cli${ANSI.reset} <command> [options]
  $ ${ANSI.cyan}pnpm dlx @kilo-ui/cli${ANSI.reset} <command> [options]
  $ ${ANSI.cyan}bunx @kilo-ui/cli${ANSI.reset} <command> [options]

${ANSI.bold}COMMANDS${ANSI.reset}
  ${ANSI.cyan}init${ANSI.reset}                    Initialize kilo/ui design tokens and utils
  ${ANSI.cyan}add <component...>${ANSI.reset}     Add one or more components to your project
  ${ANSI.cyan}list${ANSI.reset}                    List all components available in the registry
  ${ANSI.cyan}mcp${ANSI.reset}                     Interactive MCP setup in terminal, or stdio bridge for clients
  ${ANSI.cyan}mcp setup [target]${ANSI.reset}      Auto-configure MCP (cursor, claude, vscode, devin, antigravity, all)
  ${ANSI.cyan}help${ANSI.reset}                    Display this help message

${ANSI.bold}OPTIONS${ANSI.reset}
  ${ANSI.cyan}--url${ANSI.reset}                   Use remote hosted Streamable HTTP endpoint instead of stdio
  ${ANSI.cyan}--stdio${ANSI.reset}                 Force stdio JSON-RPC bridge mode even inside a terminal
  ${ANSI.cyan}--overwrite${ANSI.reset}             Overwrite existing component files without asking
  ${ANSI.cyan}-v, --version${ANSI.reset}           Output version number
  ${ANSI.cyan}-h, --help${ANSI.reset}              Display help

${ANSI.bold}EXAMPLES${ANSI.reset}
  $ npx @kilo-ui/cli init
  $ npx @kilo-ui/cli add target-cursor
  $ npx @kilo-ui/cli add option-wheel contour-tide
  $ npx @kilo-ui/cli add button --overwrite
  $ npx @kilo-ui/cli list
  $ npx @kilo-ui/cli mcp
  $ npx @kilo-ui/cli mcp setup antigravity
`);
}

async function runMcpBridge() {
  const readline = await import("node:readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false,
  });

  const MCP_ENDPOINT = process.env.KILO_MCP_URL || "https://www.kiloui.dev/api/mcp";

  function postJson(endpoint, payload) {
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint);
      const data = JSON.stringify(payload);
      const req = https.request(
        url,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(data),
            "User-Agent": `kilo-ui-cli/${VERSION}`,
          },
        },
        (res) => {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => {
            try {
              resolve(JSON.parse(body));
            } catch (err) {
              reject(err);
            }
          });
        }
      );
      req.on("error", reject);
      req.write(data);
      req.end();
    });
  }

  rl.on("line", async (line) => {
    line = line.trim();
    if (!line) return;
    try {
      const msg = JSON.parse(line);
      if (msg.method === "notifications/initialized") return;
      if (msg.method === "initialize") {
        const initResp = {
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: {
              tools: { listChanged: false },
              resources: { listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: "kilo-ui",
              version: VERSION,
            },
          },
        };
        process.stdout.write(JSON.stringify(initResp) + "\n");
        return;
      }

      try {
        const resp = await postJson(MCP_ENDPOINT, msg);
        process.stdout.write(JSON.stringify(resp) + "\n");
      } catch (fwdErr) {
        process.stdout.write(
          JSON.stringify({
            jsonrpc: "2.0",
            id: msg.id,
            error: { code: -32603, message: `Failed to reach MCP server: ${fwdErr.message}` },
          }) + "\n"
        );
      }
    } catch {
      // ignore malformed input
    }
  });
}

const MCP_SETUP_CHOICES = [
  { id: "cursor", label: "Cursor", detail: ".cursor/mcp.json (Cloud HTTP)" },
  { id: "claude", label: "Claude Desktop", detail: "claude_desktop_config.json (NPX stdio)" },
  { id: "vscode", label: "VS Code", detail: ".vscode/mcp.json (Cloud HTTP)" },
  { id: "devin", label: "Devin", detail: "devin.json (Cloud HTTP)" },
  { id: "antigravity", label: "Antigravity", detail: "~/.gemini/config/mcp_config.json (NPX stdio)" },
  { id: "all", label: "All editors", detail: "Cursor + Claude + VS Code + Antigravity" },
];

async function promptMcpTarget() {
  const readline = await import("node:readline");
  const canUseRaw = Boolean(
    process.stdin.isTTY &&
      process.stdout.isTTY &&
      typeof process.stdin.setRawMode === "function"
  );

  if (!canUseRaw) {
    log();
    log(`${ANSI.bold}Kilo UI MCP Setup${ANSI.reset}`);
    MCP_SETUP_CHOICES.forEach((choice, idx) => {
      log(`  ${ANSI.cyan}${idx + 1}${ANSI.reset}) ${choice.label}  ${ANSI.dim}${choice.detail}${ANSI.reset}`);
    });
    log();
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await new Promise((resolve) => {
      rl.question("Select an editor [1-6]: ", (val) => {
        rl.close();
        resolve(val.trim());
      });
    });
    const num = Number.parseInt(answer, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= MCP_SETUP_CHOICES.length) {
      return MCP_SETUP_CHOICES[num - 1].id;
    }
    const matched = MCP_SETUP_CHOICES.find((c) => c.id === answer.toLowerCase());
    return matched ? matched.id : null;
  }

  return new Promise((resolve) => {
    let index = 0;
    let renderedLines = 0;

    const render = () => {
      const lines = [
        `${ANSI.bold}Kilo UI MCP Setup${ANSI.reset}`,
        `${ANSI.dim}Use ↑/↓ (or 1-${MCP_SETUP_CHOICES.length}) to choose, Enter to configure, q to cancel:${ANSI.reset}`,
        "",
        ...MCP_SETUP_CHOICES.map((choice, i) => {
          const active = i === index;
          const pointer = active ? `${ANSI.green}›${ANSI.reset}` : " ";
          const padded = choice.label.padEnd(16);
          const label = active ? `${ANSI.bold}${padded}${ANSI.reset}` : padded;
          return ` ${pointer} ${label} ${ANSI.dim}${choice.detail}${ANSI.reset}`;
        }),
        "",
      ];
      if (renderedLines > 0) {
        process.stdout.write(`\x1b[${renderedLines}A\x1b[0J`);
      }
      process.stdout.write(lines.join("\n") + "\n");
      renderedLines = lines.length;
    };

    const cleanup = () => {
      process.stdin.off("keypress", onKeypress);
      try {
        process.stdin.setRawMode(false);
      } catch { }
      process.stdin.pause();
      process.stdout.write("\x1b[?25h");
    };

    const onKeypress = (str, key) => {
      if (key?.ctrl && key.name === "c") {
        cleanup();
        resolve(null);
        return;
      }
      if (key?.name === "escape" || key?.name === "q") {
        cleanup();
        resolve(null);
        return;
      }
      if (key?.name === "up" || key?.name === "k") {
        index = (index - 1 + MCP_SETUP_CHOICES.length) % MCP_SETUP_CHOICES.length;
        render();
        return;
      }
      if (key?.name === "down" || key?.name === "j") {
        index = (index + 1) % MCP_SETUP_CHOICES.length;
        render();
        return;
      }
      if (str && /^[1-9]$/.test(str)) {
        const picked = Number.parseInt(str, 10) - 1;
        if (picked >= 0 && picked < MCP_SETUP_CHOICES.length) {
          index = picked;
          render();
        }
        return;
      }
      if (key?.name === "return" || key?.name === "enter") {
        const selected = MCP_SETUP_CHOICES[index].id;
        cleanup();
        resolve(selected);
      }
    };

    readline.emitKeypressEvents(process.stdin);
    process.stdout.write("\x1b[?25l");
    process.stdin.setRawMode(true);
    process.stdin.resume();
    log();
    render();
    process.stdin.on("keypress", onKeypress);
  });
}

async function runInteractiveMcpSetup(options = {}) {
  const choice = await promptMcpTarget();
  if (!choice) {
    log();
    info("Cancelled — no MCP config was changed.");
    log();
    return;
  }
  await runMcpSetup(choice, options);
}

async function runMcpSetup(target = "antigravity", options = {}) {
  const normTarget = (target || "antigravity").toLowerCase();
  const os = await import("node:os");
  const isWin = process.platform === "win32";
  const remoteUrl =
    typeof options.url === "string" ? options.url : "https://www.kiloui.dev/api/mcp";

  if (normTarget === "all") {
    for (const editor of ["cursor", "claude", "vscode", "antigravity"]) {
      await runMcpSetup(editor, options);
    }
    return;
  }

  if (normTarget === "antigravity" || normTarget === "gemini" || normTarget === "agy") {
    const homeDir = process.env.USERPROFILE || os.homedir() || process.env.HOME;
    const configDir = path.join(homeDir, ".gemini", "config");
    const configFile = path.join(configDir, "mcp_config.json");

    try {
      fs.mkdirSync(configDir, { recursive: true });
    } catch (err) {
      error(`Could not create Antigravity config directory: ${err.message}`);
      process.exit(1);
    }

    let config = { mcpServers: {} };
    if (fs.existsSync(configFile)) {
      try {
        const raw = fs.readFileSync(configFile, "utf-8");
        config = JSON.parse(raw);
        if (!config.mcpServers || typeof config.mcpServers !== "object") {
          config.mcpServers = {};
        }
      } catch (err) {
        warn(`Existing mcp_config.json had syntax errors (${err.message}). Created backup at ${configFile}.bak`);
        try {
          fs.copyFileSync(configFile, `${configFile}.bak`);
        } catch { }
        config = { mcpServers: {} };
      }
    }

    const isUrl = Boolean(options.url);
    if (isUrl) {
      config.mcpServers["kilo-ui"] = {
        url: typeof options.url === "string" ? options.url : "https://www.kiloui.dev/api/mcp",
      };
    } else {
      config.mcpServers["kilo-ui"] = {
        command: isWin ? "npx.cmd" : "npx",
        args: ["-y", "@kilo-ui/cli", "mcp"],
      };
    }

    try {
      fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    } catch (err) {
      error(`Failed to write Antigravity configuration file: ${err.message}`);
      process.exit(1);
    }

    log();
    success(`${ANSI.bold}Successfully registered Kilo UI MCP for Google Antigravity!${ANSI.reset}`);
    log(`  ${ANSI.dim}Config file:${ANSI.reset} ${configFile}`);
    log(`  ${ANSI.dim}Transport:${ANSI.reset}   ${isUrl ? "Streamable HTTP (Remote)" : `Stdio (${isWin ? "npx.cmd" : "npx"} @kilo-ui/cli mcp)`}`);
    log(`  ${ANSI.dim}Tools:${ANSI.reset}       list_kilo_primitives, get_primitive_schema, calculate_m3_palette, validate_design_ast, list_design_systems, get_design_system_init_prompt`);
    log(`  ${ANSI.dim}Resources:${ANSI.reset}   kilo://registry/catalog, kilo://design-systems/catalog, m3://guidelines/surface-hierarchy`);
    log();
    info(`Next step: Open or reload Google Antigravity to start using Kilo UI with your agent.`);
    log();
    return;
  }

  if (normTarget === "cursor") {
    const cursorDir = path.join(process.cwd(), ".cursor");
    const configFile = path.join(cursorDir, "mcp.json");
    fs.mkdirSync(cursorDir, { recursive: true });
    let config = { mcpServers: {} };
    if (fs.existsSync(configFile)) {
      try {
        config = JSON.parse(fs.readFileSync(configFile, "utf-8"));
      } catch { }
    }
    config.mcpServers = config.mcpServers || {};
    config.mcpServers["kilo-ui"] = {
      url: "https://www.kiloui.dev/api/mcp",
    };
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    log();
    success(`${ANSI.bold}Successfully registered Kilo UI MCP for Cursor!${ANSI.reset}`);
    log(`  ${ANSI.dim}Config file:${ANSI.reset} ${configFile}`);
    log();
    return;
  }

  if (normTarget === "claude") {
    const homeDir = os.homedir();
    const isMac = process.platform === "darwin";
    const isWin = process.platform === "win32";
    const claudeDir = isMac
      ? path.join(homeDir, "Library", "Application Support", "Claude")
      : isWin
        ? path.join(process.env.APPDATA || homeDir, "Claude")
        : path.join(homeDir, ".config", "Claude");
    const configFile = path.join(claudeDir, "claude_desktop_config.json");
    fs.mkdirSync(claudeDir, { recursive: true });
    let config = { mcpServers: {} };
    if (fs.existsSync(configFile)) {
      try {
        config = JSON.parse(fs.readFileSync(configFile, "utf-8"));
      } catch { }
    }
    config.mcpServers = config.mcpServers || {};
    config.mcpServers["kilo-ui"] = {
      command: "npx",
      args: ["-y", "@kilo-ui/cli", "mcp"],
    };
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    log();
    success(`${ANSI.bold}Successfully registered Kilo UI MCP for Claude Desktop!${ANSI.reset}`);
    log(`  ${ANSI.dim}Config file:${ANSI.reset} ${configFile}`);
    log();
    return;
  }

  if (normTarget === "vscode" || normTarget === "vs-code" || normTarget === "code") {
    const vscodeDir = path.join(process.cwd(), ".vscode");
    const configFile = path.join(vscodeDir, "mcp.json");
    fs.mkdirSync(vscodeDir, { recursive: true });
    let config = { servers: {} };
    if (fs.existsSync(configFile)) {
      try {
        config = JSON.parse(fs.readFileSync(configFile, "utf-8"));
      } catch { }
    }
    config.servers = config.servers && typeof config.servers === "object" ? config.servers : {};
    config.servers["kilo-ui"] = {
      type: "http",
      url: remoteUrl,
    };
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    log();
    success(`${ANSI.bold}Successfully registered Kilo UI MCP for VS Code!${ANSI.reset}`);
    log(`  ${ANSI.dim}Config file:${ANSI.reset} ${configFile}`);
    log(`  ${ANSI.dim}Endpoint:${ANSI.reset}    ${remoteUrl}`);
    log();
    return;
  }

  if (normTarget === "devin") {
    const configFile = path.join(process.cwd(), "devin.json");
    let config = { mcpServers: {} };
    if (fs.existsSync(configFile)) {
      try {
        config = JSON.parse(fs.readFileSync(configFile, "utf-8"));
      } catch { }
    }
    config.mcpServers = config.mcpServers && typeof config.mcpServers === "object" ? config.mcpServers : {};
    config.mcpServers["kilo-ui"] = {
      url: remoteUrl,
    };
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + "\n", "utf-8");
    log();
    success(`${ANSI.bold}Successfully registered Kilo UI MCP for Devin!${ANSI.reset}`);
    log(`  ${ANSI.dim}Config file:${ANSI.reset} ${configFile}`);
    log(`  ${ANSI.dim}Endpoint:${ANSI.reset}    ${remoteUrl}`);
    log();
    return;
  }

  error(`Unknown MCP setup target: "${target}". Supported targets: cursor, claude, vscode, devin, antigravity, all`);
  process.exit(1);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h" || command === "help") {
    printHelp();
    return;
  }

  if (command === "--version" || command === "-v" || command === "version") {
    log(`kiloui v${VERSION}`);
    return;
  }

  if (command === "mcp") {
    const sub = args[1];
    const useUrl = args.includes("--url");
    const forceStdio = args.includes("--stdio");
    if (sub === "setup" || sub === "install" || sub === "add" || sub === "config") {
      const targetArg = args[2] && !args[2].startsWith("-") ? args[2] : undefined;
      if (targetArg) {
        await runMcpSetup(targetArg, { url: useUrl });
      } else {
        await runInteractiveMcpSetup({ url: useUrl });
      }
      return;
    }
    if (!forceStdio && process.stdin.isTTY && process.stdout.isTTY) {
      await runInteractiveMcpSetup({ url: useUrl });
      return;
    }
    await runMcpBridge();
    return;
  }

  if (command === "mcp:setup" || command === "mcp-setup") {
    const targetArg = args[1] && !args[1].startsWith("-") ? args[1] : undefined;
    const useUrl = args.includes("--url");
    if (targetArg) {
      await runMcpSetup(targetArg, { url: useUrl });
    } else {
      await runInteractiveMcpSetup({ url: useUrl });
    }
    return;
  }

  if (command === "init") {
    await runInit();
    return;
  }

  if (command === "add") {
    const rawNames = args.slice(1).filter((a) => !a.startsWith("-"));
    if (rawNames.length === 0) {
      error("Please specify a component name to add. Example: npx kiloui add target-cursor");
      log();
      log(`Run ${ANSI.cyan}npx kiloui list${ANSI.reset} to see all available components.`);
      process.exit(1);
    }

    const overwrite = args.includes("--overwrite");
    for (const name of rawNames) {
      await addComponent(name, { overwrite });
    }
    return;
  }

  if (command === "list") {
    await listComponents();
    return;
  }

  error(`Unknown command: "${command}"`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  error(err.message || String(err));
  process.exit(1);
});
