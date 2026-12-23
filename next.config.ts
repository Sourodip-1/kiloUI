import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    const aliasPairs: [string, string][] = [
      ["dynamic-island", "dynamic-island-banner"],
      ["otp-input", "m3-otp-input"],
      ["haptic-stepper", "mobile-haptic-stepper"],
      ["liquid-glass-search-bar", "search-bar"],
      ["action-sheet", "mobile-action-sheet"],
      ["numeric-keypad", "mobile-numeric-keypad"],
      ["image-card", "shaped-image-card"],
      ["image-card-shapes", "shaped-image-card"],
      ["shaped-card", "shaped-image-card"],
      ["depth-carousel", "3d-depth-carousel"],
      ["3d-carousel", "3d-depth-carousel"],
      ["cards-carousel", "3d-depth-carousel"],
      ["depth-card-carousel", "3d-depth-carousel"],
      ["villa-specs", "specs-grid-card"],
      ["specs-card", "specs-grid-card"],
      ["property-specs", "specs-grid-card"],
      ["host-card", "host-trust-card"],
      ["trust-card", "host-trust-card"],
      ["author-card", "host-trust-card"],
      ["booking-bar", "booking-action-bar"],
      ["action-bar", "booking-action-bar"],
      ["sticky-action-bar", "booking-action-bar"],
      ["filter-bar", "curated-filter-bar"],
      ["collection-filter-bar", "curated-filter-bar"],
      ["pill-filter-bar", "curated-filter-bar"],
      ["reactive-slates", "prismatic-slats-bg"],
      ["reactive-slats", "prismatic-slats-bg"],
    ];
    return aliasPairs.map(([from, to]) => ({
      source: `/components/${from}`,
      destination: `/components/${to}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
