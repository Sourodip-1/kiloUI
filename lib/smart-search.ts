import { RegistryItemMeta as RegistryItem } from "@/registry/registry-meta";

export interface SmartSearchMatch {
  item: RegistryItem;
  score: number;
  tier: "primary" | "allied";
  reason: string;
}

export interface SmartSearchResult {
  primary: SmartSearchMatch[];
  allied: SmartSearchMatch[];
  primaryLabel: string;
  alliedLabel: string;
}

export const QUICK_SEARCH_TOPICS: { label: string; query: string }[] = [
  { label: "3D", query: "3D" },
  { label: "Clay", query: "Clay" },
  { label: "Physics", query: "Physics" },
  { label: "Shaders", query: "Shaders" },
  { label: "AI", query: "AI" },
  { label: "Editorial", query: "Editorial" },
  { label: "Cursors", query: "Cursors" },
  { label: "Typing Cursor", query: "Typing Cursor" },
  { label: "Labs", query: "Labs" },
  { label: "Scroll", query: "Scroll" },
];

interface ConceptCluster {
  id: string;
  label: string;
  alliedLabel: string;
  triggers: string[];
  primarySlugs: Set<string>;
  primaryDeps?: string[];
  primaryKeywords: string[];
  alliedSlugs: Set<string>;
  alliedCategories?: string[];
  alliedKeywords: string[];
}

const CONCEPT_CLUSTERS: ConceptCluster[] = [
  {
    id: "3d",
    label: "3D Components",
    alliedLabel: "Allied · WebGL, Depth & Tactile",
    triggers: ["3d", "three", "threejs", "three.js", "spatial", "mesh", "cube", "sphere", "planet"],
    primarySlugs: new Set([
      "3d-ai-mascot",
      "3d-depth-carousel",
      "clay-totem-stack",
      "clay-newton-cradle",
      "clay-tumble-tray",
      "conveyor-marquee",
      "tactile-spec-rail",
      "tactile-command-deck",
      "lanyard",
      "asteroid-belt-planet",
      "cosmic-phenomenon",
      "ferrofluid-sculpture",
      "holographic-terrain",
    ]),
    primaryDeps: ["three", "cannon-es"],
    primaryKeywords: ["3d", "three.js", "cannon-es", "claymorphic", "sculpt", "planet", "lanyard", "conveyor"],
    alliedSlugs: new Set([
      "anisotropic-dial-control",
      "lenticular-card",
      "caustics-pool",
      "liquid-orbit",
      "orbital-horizon",
      "knitted-wool",
      "silk-ribbons",
      "drift-canvas",
      "dither-music-player",
      "split-flap-board",
      "concave-carousel",
      "origami-fold-note",
      "peel-sticker",
      "ink-stamp",
      "zipper-reveal",
      "wave-reveal",
      "noise-reveal",
      "audio-geometry",
      "optical-budget",
      "intent-map",
      "peel-corner-note",
      "edge-blur-marquee-hero",
      "scatter-list",
      "obstacle-reflow-editorial",
      "glass-reveal",
      "liquid-metal-background",
      "chromatic-ridges",
      "kinetic-project-grid",
      "grain-dissolve",
      "particle-morph",
      "particle-image",
      "vinyl-sleeve-carousel",
      "stack-cards",
      "specular-flip-card",
      "liquid-drag",
      "subject-depth-stage",
      "subject-depth-stage",
    ]),
    alliedCategories: ["Backgrounds & Shaders"],
    alliedKeywords: ["webgl", "perspective", "depth", "parallax", "shader", "2.5d", "refraction", "tactile", "orbit"],
  },
  {
    id: "clay-physics",
    label: "Clay & Physics",
    alliedLabel: "Allied · Tactile & Spring Motion",
    triggers: ["clay", "claymorphic", "physics", "cannon", "spring", "pendulum", "newton", "gravity", "totem", "tray"],
    primarySlugs: new Set([
      "clay-totem-stack",
      "clay-newton-cradle",
      "clay-tumble-tray",
      "conveyor-marquee",
      "tactile-spec-rail",
      "tactile-command-deck",
      "lanyard",
      "anisotropic-dial-control",
      "m3-physics-loader",
      "pull-cord",
    ]),
    primaryDeps: ["cannon-es"],
    primaryKeywords: ["clay", "physics", "cannon", "pendulum", "totem", "tumble", "gravity", "tactile", "impulse"],
    alliedSlugs: new Set([
      "obstacle-reflow-editorial",
      "vernier-dial",
      "kinetic-keycaps",
      "morphing-dock",
      "fan-hover",
      "tear-ticket",
      "string-field",
      "elastic-thread-tabs",
      "origami-fold-note",
      "peel-corner-note",
      "elastic-rubber-slider",
      "gooey-action-dock",
      "magnetic-app-dock",
    ]),
    alliedKeywords: ["spring", "elastic", "drag", "magnetic", "hinge", "dial", "tactile"],
  },
  {
    id: "shaders-webgl",
    label: "Shaders & WebGL",
    alliedLabel: "Allied · Canvas & Optical Effects",
    triggers: ["shader", "shaders", "webgl", "glsl", "grain", "dither", "halftone", "caustics", "liquid", "fluid"],
    primarySlugs: new Set([
      "ferrofluid-sculpture",
      "holographic-terrain",
      "cosmic-phenomenon",
      "caustics-pool",
      "liquid-orbit",
      "orbital-horizon",
      "knitted-wool",
      "silk-ribbons",
      "drift-canvas",
      "dither-music-player",
      "liquid-metal-background",
      "grainient",
      "gradient-ascii",
      "grainy-grid-shader",
      "grainy-horizon-shader",
      "chromatic-ridges",
      "glass-reveal",
      "prismatic-slats-bg",
    ]),
    primaryDeps: ["three"],
    primaryKeywords: ["shader", "webgl", "glsl", "dither", "caustics", "grain", "ferrofluid", "holographic"],
    alliedSlugs: new Set([
      "edge-blur-marquee-hero",
      "scatter-list",
      "grain-dissolve",
      "particle-morph",
      "particle-image",
      "lenticular-card",
      "fluid-ink",
      "ascii-ripple",
      "dot-morph-card",
      "liquid-glass-card",
      "glass-cursor",
    ]),
    alliedCategories: ["Backgrounds & Shaders"],
    alliedKeywords: ["canvas", "optical", "refraction", "particles", "stipple", "blur"],
  },
  {
    id: "ai-agentic",
    label: "AI & Agentic Primitives",
    alliedLabel: "Allied · Prompt, Stream & Telemetry",
    triggers: ["ai", "agent", "agentic", "llm", "prompt", "swarm", "token", "reasoning", "chat", "mascot", "copilot"],
    primarySlugs: new Set([
      "agentic-swarm",
      "3d-ai-mascot",
      "prompt-bar",
      "agent-reasoning-trace",
      "ai-response-stream",
      "token-gauge",
      "approval-gate",
      "phantom-input",
      "citation-stack",
      "revision-lens",
      "entity-deck",
      "sticker-text-reveal",
    ]),
    primaryKeywords: ["ai", "agent", "prompt", "llm", "swarm", "reasoning", "token", "citation", "ghost"],
    alliedSlugs: new Set([
      "lattice-loader",
      "oscilloscope-state-bar",
      "command-palette",
      "spotlight-modal",
      "command-tree",
      "structural-diff",
      "build-waterfall",
      "section-rail",
      "neon-script-partners",
    ]),
    alliedKeywords: ["stream", "telemetry", "diff", "command", "loader", "mention"],
  },
  {
    id: "cursors",
    label: "Cursors & Pointer",
    alliedLabel: "Allied · Magnetic & Hover Interactions",
    triggers: ["cursor", "cursors", "pointer", "mouse", "trail", "spotlight", "magnetic"],
    primarySlugs: new Set([
      "firefly-cursor",
      "target-cursor",
      "magnetic-cursor",
      "neon-ribbon-cursor",
      "spotlight-cursor",
      "elastic-blob-cursor",
      "liquid-glass-card",
      "glass-cursor",
      "tessera-trail",
    ]),
    primaryKeywords: ["cursor", "pointer", "trail"],
    alliedSlugs: new Set([
      "magnetic-mesh-button",
      "magnetic-glyph-field",
      "magnetic-veil",
      "string-field",
      "contact-sheet-loupe",
      "lenticular-card",
      "sticker-text-reveal",
    ]),
    alliedCategories: ["Cursors"],
    alliedKeywords: ["hover", "magnetic", "follow", "loupe", "interactive"],
  },
  {
    id: "scroll-marquee",
    label: "Scroll & Marquee",
    alliedLabel: "Allied · Kinetic Motion & Reveals",
    triggers: ["scroll", "marquee", "parallax", "reveal", "scrub", "sticky", "carousel"],
    primarySlugs: new Set([
      "spatial-scroll-hero",
      "circular-reveal-scroll",
      "window-grid",
      "kinetic-project-grid",
      "diagonal-band-marquee",
      "edge-blur-marquee-hero",
      "scroll-marquee",
      "directional-marquee",
      "horizon-split-scrub",
      "conveyor-marquee",
      "kinetic-marquee-ribbon",
    ]),
    primaryDeps: ["gsap", "lenis"],
    primaryKeywords: ["scroll", "marquee", "scrub", "reveal", "parallax"],
    alliedSlugs: new Set([
      "concave-carousel",
      "blurred-carousel",
      "content-slider",
      "3d-depth-carousel",
      "vinyl-sleeve-carousel",
      "polaroid-arc",
      "folio-spread",
      "shutter-blinds",
    ]),
    alliedKeywords: ["carousel", "slider", "velocity", "kinetic", "ribbon"],
  },
  {
    id: "editorial-type",
    label: "Editorial & Typography",
    alliedLabel: "Allied · Layout, Diff & Print",
    triggers: ["editorial", "text", "type", "typography", "font", "article", "paper", "print", "folio", "diff"],
    primarySlugs: new Set([
      "obstacle-reflow-editorial",
      "folio-spread",
      "scatter-list",
      "kinetic-text",
      "kinetic-marquee-ribbon",
      "sticker-text-reveal",
      "ink-curtain-index",
      "paper-stack-deck",
      "peel-corner-note",
      "origami-fold-note",
      "tear-ticket",
      "section-rail",
    ]),
    primaryKeywords: ["editorial", "typography", "folio", "paper", "text", "reflow", "print", "archival"],
    alliedSlugs: new Set([
      "structural-diff",
      "revision-lens",
      "citation-stack",
      "magnetic-glyph-field",
      "split-flap-board",
      "dot-morph-card",
      "contact-sheet-loupe",
    ]),
    alliedKeywords: ["glyph", "monochrome", "serif", "column", "sheet", "note"],
  },
  {
    id: "sand-physics",
    label: "Sand-Physics UI Kit",
    alliedLabel: "Allied · Grain, Particle & Tactile Surfaces",
    triggers: ["sand", "grain", "upload", "dropzone", "otp", "2fa", "voice", "dictation", "publish", "deploy"],
    primarySlugs: new Set([
      "sand-file-upload",
      "sand-otp-verification",
      "sand-voice-capture",
      "sand-publish-action",
    ]),
    primaryKeywords: ["sand", "dropzone", "otp", "2fa", "dictation", "publish"],
    alliedSlugs: new Set([
      "dot-morph-card",
      "dot-matrix-signin",
      "grain-dissolve",
      "particle-morph",
      "particle-image",
      "grainient",
      "grainy-grid-shader",
      "grainy-horizon-shader",
      "biometric-scanner",
      "m3-otp-input",
    ]),
    alliedKeywords: ["particle", "grain", "morph", "stipple"],
  },
  {
    id: "buttons-actions",
    label: "Actions & Buttons",
    alliedLabel: "Allied · Controls & Interactive Triggers",
    triggers: ["button", "buttons", "cta", "action", "click", "trigger", "keycap"],
    primarySlugs: new Set([
      "button",
      "magnetic-mesh-button",
      "liquid-wave-button",
      "glass-prism-button",
      "m3-button",
      "m3-fab",
      "m3-icon-button",
      "m3-segmented-button",
      "kinetic-keycaps",
      "sand-publish-action",
      "gooey-action-dock",
    ]),
    primaryKeywords: ["button", "fab", "cta", "keycap"],
    alliedSlugs: new Set([
      "tactile-command-deck",
      "floating-action-dock",
      "morphing-dock",
      "anisotropic-dial-control",
      "vernier-dial",
      "switch",
    ]),
    alliedCategories: ["Actions"],
    alliedKeywords: ["toggle", "press", "magnetic", "dock", "control"],
  },
  {
    id: "auth-forms",
    label: "Forms, Auth & Inputs",
    alliedLabel: "Allied · Search, Dials & Controls",
    triggers: ["login", "auth", "signin", "sign-in", "input", "form", "dial", "switch", "otp", "search"],
    primarySlugs: new Set([
      "dot-matrix-signin",
      "minimalist-login",
      "input",
      "search-bar",
      "liquid-glass-search-bar",
      "anisotropic-dial-control",
      "vernier-dial",
      "switch",
      "checkbox",
      "m3-text-field",
      "m3-search-bar",
      "m3-otp-input",
      "biometric-scanner",
      "sand-file-upload",
      "sand-otp-verification",
      "sand-voice-capture",
      "radial-iris-switch",
      "elastic-rubber-slider",
    ]),
    primaryKeywords: ["login", "signin", "input", "form", "dial", "switch", "otp", "search"],
    alliedSlugs: new Set([
      "prompt-bar",
      "phantom-input",
      "command-palette",
      "m3-slider",
      "m3-switch",
      "m3-checkbox",
      "m3-radio",
    ]),
    alliedCategories: ["Forms & Inputs"],
    alliedKeywords: ["field", "control", "slider", "biometric"],
  },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWord(haystack: string, word: string): boolean {
  if (!word) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(word)}([^a-z0-9]|$)`, "i");
  return re.test(haystack);
}

/**
 * Tiered, concept-aware registry search.
 * Returns direct/primary matches first (e.g. actual 3D / Three.js / physics primitives for "3D"),
 * followed by allied/related primitives (e.g. WebGL shaders, depth/perspective cards, tactile optics).
 */
export function smartSearchRegistry(
  items: RegistryItem[],
  rawQuery: string
): SmartSearchResult {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      primary: items.map((item) => ({
        item,
        score: 0,
        tier: "primary" as const,
        reason: item.category,
      })),
      allied: [],
      primaryLabel: "All Components",
      alliedLabel: "Allied & Related",
    };
  }

  const tokens = q.split(/\s+/).filter(Boolean);

  // Match active concept clusters
  const matchedClusters = CONCEPT_CLUSTERS.filter((cluster) =>
    cluster.triggers.some(
      (trigger) =>
        q === trigger ||
        tokens.includes(trigger) ||
        (trigger.length >= 3 && q.includes(trigger))
    )
  );

  const primaryCluster = matchedClusters[0] ?? null;

  const primary: SmartSearchMatch[] = [];
  const allied: SmartSearchMatch[] = [];
  const usedNames = new Set<string>();

  for (const item of items) {
    const titleLower = item.title.toLowerCase();
    const nameLower = item.name.toLowerCase();
    const catLower = item.category.toLowerCase();
    const descLower = item.description.toLowerCase();
    const depsLower = (item.dependencies ?? []).join(" ").toLowerCase();
    const tagsLower = (item.tags ?? []).map((t) => t.toLowerCase());
    const tagsJoined = tagsLower.join(" ");
    const fullText = `${titleLower} ${nameLower} ${catLower} ${descLower} ${depsLower} ${tagsJoined}`;

    let lexicalScore = 0;
    let matchedTitleOrName = false;
    let matchedDep = false;
    let matchedTag = false;

    if (nameLower === q || titleLower === q) {
      lexicalScore += 140;
      matchedTitleOrName = true;
    } else if (titleLower.startsWith(q) || nameLower.startsWith(q)) {
      lexicalScore += 95;
      matchedTitleOrName = true;
    } else if (hasWord(titleLower, q) || hasWord(nameLower, q)) {
      lexicalScore += 75;
      matchedTitleOrName = true;
    } else if (q.length > 2 && (titleLower.includes(q) || nameLower.includes(q))) {
      lexicalScore += 52;
      matchedTitleOrName = true;
    }

    if (q.length > 2 && catLower.includes(q)) {
      lexicalScore += 36;
    }

    if (tagsLower.length > 0) {
      if (tagsLower.includes(q)) {
        lexicalScore += 85;
        matchedTag = true;
      } else if (
        (q.length > 2 && tagsLower.some((t) => t.includes(q))) ||
        tokens.some((tok) => tagsLower.includes(tok))
      ) {
        lexicalScore += 40;
        matchedTag = true;
      }
    }

    if (depsLower && ((q.length > 2 && depsLower.includes(q)) || tokens.some((t) => hasWord(depsLower, t)))) {
      lexicalScore += 42;
      matchedDep = true;
    }

    if ((q.length > 2 && descLower.includes(q)) || (q.length <= 2 && hasWord(descLower, q))) {
      lexicalScore += 24;
    }

    if (tokens.length > 1) {
      const allTokensPresent = tokens.every((t) => fullText.includes(t));
      if (allTokensPresent) {
        lexicalScore += 34;
        if (tokens.some((t) => titleLower.includes(t) || nameLower.includes(t))) {
          matchedTitleOrName = true;
        }
      } else {
        const tokenHits = tokens.filter((t) => fullText.includes(t)).length;
        lexicalScore += tokenHits * 10;
      }
    }

    let conceptPrimaryScore = 0;
    let conceptAlliedScore = 0;
    let conceptReason = "";

    for (const cluster of matchedClusters) {
      if (cluster.primarySlugs.has(item.name)) {
        conceptPrimaryScore = Math.max(conceptPrimaryScore, 110);
        conceptReason = cluster.label;
      } else if (
        cluster.primaryDeps &&
        cluster.primaryDeps.some((dep) => (item.dependencies ?? []).includes(dep))
      ) {
        conceptPrimaryScore = Math.max(conceptPrimaryScore, 88);
        conceptReason = cluster.label;
      } else if (
        cluster.primaryKeywords.some(
          (kw) => hasWord(titleLower, kw) || hasWord(nameLower, kw) || titleLower.includes(kw)
        )
      ) {
        conceptPrimaryScore = Math.max(conceptPrimaryScore, 76);
        conceptReason = cluster.label;
      }

      if (cluster.alliedSlugs.has(item.name)) {
        conceptAlliedScore = Math.max(conceptAlliedScore, 60);
        if (!conceptReason) conceptReason = cluster.alliedLabel;
      } else if (
        (cluster.alliedCategories && cluster.alliedCategories.includes(item.category)) ||
        cluster.alliedKeywords.some((kw) => fullText.includes(kw))
      ) {
        conceptAlliedScore = Math.max(conceptAlliedScore, 34);
        if (!conceptReason) conceptReason = cluster.alliedLabel;
      }
    }

    const totalScore = lexicalScore + conceptPrimaryScore + (conceptPrimaryScore > 0 ? 0 : conceptAlliedScore);

    if (totalScore <= 0) continue;

    // Decide bucket: Primary vs Allied
    const isPrimary =
      conceptPrimaryScore > 0 ||
      matchedTitleOrName ||
      matchedDep ||
      matchedTag ||
      (!primaryCluster && catLower.includes(q));

    if (isPrimary) {
      usedNames.add(item.name);
      primary.push({
        item,
        score: totalScore,
        tier: "primary",
        reason: conceptReason || (matchedTitleOrName ? "Direct Match" : item.category),
      });
    } else if (conceptAlliedScore > 0 || lexicalScore > 0) {
      usedNames.add(item.name);
      allied.push({
        item,
        score: totalScore,
        tier: "allied",
        reason: conceptReason || `Related · ${item.category}`,
      });
    }
  }

  // Generic allied fallback: if a user searched a specific component (e.g. "lanyard" or "dock"),
  // populate allied with sibling components sharing category or key dependencies.
  if (primary.length > 0 && allied.length < 4) {
    primary.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
    const topItem = primary[0].item;
    const topDeps = new Set(
      (topItem.dependencies ?? []).filter((d) => d !== "clsx" && d !== "tailwind-merge" && d !== "lucide-react")
    );
    const topWords = topItem.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4);

    for (const item of items) {
      if (usedNames.has(item.name)) continue;
      let relatedScore = 0;
      if (item.category === topItem.category) relatedScore += 22;
      const itemDeps = item.dependencies ?? [];
      for (const d of itemDeps) {
        if (topDeps.has(d)) relatedScore += 28;
      }
      const lowerTitleDesc = `${item.title} ${item.description}`.toLowerCase();
      for (const w of topWords) {
        if (lowerTitleDesc.includes(w)) relatedScore += 14;
      }
      if (relatedScore >= 22) {
        usedNames.add(item.name);
        allied.push({
          item,
          score: relatedScore,
          tier: "allied",
          reason: `Related · ${item.category}`,
        });
      }
    }
  }

  primary.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  allied.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));

  return {
    primary,
    allied: allied.slice(0, 14),
    primaryLabel: primaryCluster ? primaryCluster.label : "Top Matches",
    alliedLabel: primaryCluster ? primaryCluster.alliedLabel : "Allied & Related",
  };
}
