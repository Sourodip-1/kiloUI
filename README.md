# kilo/ui

> **Minimal, high-performance copy-paste UI primitives, shaders, and animations for React and Next.js.**

[![npm version](https://img.shields.io/npm/v/@kilo-ui/cli.svg?style=flat-square&color=5ca904)](https://www.npmjs.com/package/@kilo-ui/cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Next.js 16 Ready](https://img.shields.io/badge/Next.js-16%20App%20Router-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)

**Explore interactive demos & documentation:** [https://www.kiloui.dev](https://www.kiloui.dev)

---

## ⚡ Quickstart

### 1. Initialize your project
Scaffolds design tokens, Tailwind utilities (`cn`), and target component folders:

```bash
# npm
npx @kilo-ui/cli init

# pnpm
pnpm dlx @kilo-ui/cli init

# bun
bunx @kilo-ui/cli init
```

### 2. Add primitives
Drop production-ready TypeScript source code directly into your `@/components/ui` folder:

```bash
# Featured interactive components
npx @kilo-ui/cli add target-cursor
npx @kilo-ui/cli add option-wheel
npx @kilo-ui/cli add contour-tide
npx @kilo-ui/cli add kinetic-text
npx @kilo-ui/cli add liquid-metal

# Material Motion Engine
npx @kilo-ui/cli add motion-engine

# Core form & layout primitives
npx @kilo-ui/cli add button input dialog card
```

### 3. List all components or connect MCP
Explore the full registry directly from your terminal, or connect the Model Context Protocol (MCP) server to Antigravity, Cursor, or Claude:

```bash
npx @kilo-ui/cli list
npx @kilo-ui/cli mcp setup antigravity
```

---

## 📦 What Makes kilo/ui Different?

- **0 KB Dependency Overhead**: Source code drops directly into your repository. You own every line — zero opaque npm node_module runtime wrappers.
- **Hardware-Accelerated WebGL & Raymarching**: Viscous fluids, Gerstner wave ocean simulation, and CRT phosphor matrices calculated on the GPU under 16.6ms frame budgets.
- **Tailwind CSS v4 Native**: Built from the ground up for `@theme` tokens and CSS custom properties.
- **Strict TypeScript Contracts**: Exhaustive autocomplete, strict types, zero `any` shortcuts, and accessible WAI-ARIA keys.

---

## 🎨 Component Highlights

### 🎯 `<TargetCursor />`
Tactile reticle crosshair cursor with 5 visual presets, spring dynamics, corner snapping, and audio lock feedback.
```tsx
import { TargetCursor } from "@/components/ui/target-cursor";

export default function App() {
  return (
    <TargetCursor variant="brackets-reticle">
      <button className="cursor-target">Hover me to lock reticle</button>
    </TargetCursor>
  );
}
```

### 🎡 `<OptionWheel />`
Kinetic circular option selector with inertial dragging, depth blur, spring settling physics, and click sounds.
```tsx
import OptionWheel from "@/components/ui/option-wheel";

export default function Menu() {
  return (
    <OptionWheel
      items={["Contour Tide", "Target Cursor", "Kinetic Text", "Expanding Card"]}
      defaultSelected={1}
      onChange={(index, item) => console.log(index, item)}
    />
  );
}
```

### 🌊 `<ContourTide />`
Interactive 3D Gerstner wave ocean field rendered via WebGL point-particles with cursor swell and ripple wave physics.
```tsx
import { ContourTide } from "@/components/ui/contour-tide";

export default function Hero() {
  return (
    <div className="relative h-[600px] w-full">
      <ContourTide preset="silver" density={1.2} swell={1.0} interactive />
    </div>
  );
}
```

### 🎬 `<MotionEngine />`
Zero-dependency Material Motion patterns implementing ContainerTransform, SharedAxis (X/Y/Z), and FadeThrough.
```tsx
import { ContainerTransform, SharedAxis, FadeThrough } from "@/components/ui/motion-engine";
```

---

## 🛠 Available Primitives (137 across 10 categories)

| Category | Highlight Primitives |
| :--- | :--- |
| **Heroes** | `pendulum-wipe-hero`, `grow-reveal-hero`, `curtain-split-hero`, `spotlight-iris-hero` |
| **Cursors** | `target-cursor`, `firefly-cursor`, `spotlight-cursor`, `quantum-particles-cursor`, `neon-ribbon-cursor`, `elastic-blob-cursor` |
| **Backgrounds & Shaders** | `contour-tide`, `liquid-metal-background`, `grainient`, `gradient-ascii`, `noisy-duotone-bg`, `ethereal-smoke-shader`, `grainy-grid-shader`, `grainy-horizon-shader`, `morph-node-ring`, `prismatic-slats-bg`, `glass-reveal` |
| **Actions & Craft Buttons** | `button`, `craft-buttons`, `zari-silk-pill`, `theme-toggle`, `magnetic-button`, `border-beam-button`, `cyber-glitch-button`, `liquid-wave-button`, `particle-burst-button`, `elastic-slot-button`, `glass-prism-button` |
| **Forms & Inputs** | `input`, `switch`, `checkbox`, `themed-select`, `font-preset-switcher`, `region-language-switcher`, `search-bar`, `blueprint-login`, `horizon-login`, `minimalist-login` |
| **Navigation & Overlays** | `floating-navbar`, `dashboard-shell`, `marketplace-tabs`, `notched-navbar`, `sidebar`, `tabs`, `dialog`, `command-palette`, `drawer-dialog`, `spotlight-modal`, `jali-splash-screen`, `cookie-consent`, `wizard-onboarding-modal`, `searchable-picker-modal`, `inspector-detail-drawer` |
| **Data Display & Layouts** | `dynamic-bento-grid`, `architectural-dividers`, `hero-lotus-dome`, `smooth-scroll-provider`, `mandapa-plinth-card`, `orchid-dusk-arch-card`, `toran-pavilion-card`, `protocol-runtime-cards`, `token-comparison-card`, `architecture-diagrams`, `artisanal-emblems`, `kinetic-text`, `expanding-card`, `blurred-carousel`, `concave-carousel`, `content-slider`, `footer` |
| **Mobile App & M3** | `phone-mockup`, `mobile-rating-sheet`, `mobile-bottom-sheet`, `dynamic-island-banner`, `biometric-scanner`, `3d-depth-carousel`, `shaped-image-card`, `swipe-action-card`, `pull-to-refresh`, `floating-action-dock`, `m3-otp-input`, `m3-button`, `m3-card`, `m3-tabs`, `m3-slider` |

---

## 📄 License

MIT License © 2026 Sourodip • Free for personal and commercial projects.
