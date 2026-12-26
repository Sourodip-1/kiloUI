export type DesignSystemCategory =
  | "big-tech-os"
  | "devtools-infra"
  | "enterprise-saas"
  | "indian-tech"
  | "fintech-banking"
  | "consumer-social"
  | "commerce-travel"
  | "automotive-industrial"
  | "media-publishing"
  | "public-sector";

export type AestheticStyle =
  | "flat"
  | "bordered"
  | "elevated"
  | "tactile-3d"
  | "glass";

export type DensityLevel = "compact" | "default" | "spacious";
export type TokenStatus = "verified" | "derived";

export interface SemanticTokens {
  background: string;
  surface: string;
  surfaceSubtle: string;
  foreground: string;
  mutedForeground: string;
  border: string;
  primary: string;
  primaryForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  ring: string;
  shadowSm: string;
  shadowMd: string;
}

export interface DesignSystemTypography {
  sans: string;
  mono: string;
  display?: string;
  headingWeight: number;
  tracking: string;
}

export interface DesignSystemShape {
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  borderWidth: string;
  style: AestheticStyle;
}

export interface DesignSystemRules {
  do: string[];
  dont: string[];
}

export interface DesignSystemPreset {
  id: string;
  company: string;
  name: string;
  category: DesignSystemCategory;
  docsUrl?: string;
  summary: string;
  tags: string[];
  density: DensityLevel;
  typography: DesignSystemTypography;
  shape: DesignSystemShape;
  tokens: {
    light: SemanticTokens;
    dark: SemanticTokens;
  };
  designRules: DesignSystemRules;
  tokenStatus: TokenStatus;
}

export interface DesignSystemSummary {
  id: string;
  company: string;
  name: string;
  category: DesignSystemCategory;
  docsUrl?: string;
  summary: string;
  tags: string[];
  density: DensityLevel;
  sansFont: string;
  radiusMd: string;
  style: AestheticStyle;
  tokenStatus: TokenStatus;
  swatches: {
    light: Pick<SemanticTokens, "background" | "surface" | "primary" | "accent" | "border">;
    dark: Pick<SemanticTokens, "background" | "surface" | "primary" | "accent" | "border">;
  };
}

export type PromptAgentTarget =
  | "universal"
  | "gemini-cli"
  | "claude-code"
  | "cursor";

export type PromptFrameworkTarget = "nextjs-app" | "vite-react";
export type PromptStylingTarget = "tailwind-v4" | "tailwind-v3";

export interface PromptOptions {
  agent: PromptAgentTarget;
  framework: PromptFrameworkTarget;
  styling: PromptStylingTarget;
}

export interface CategoryMeta {
  id: DesignSystemCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: "big-tech-os",
    label: "Big Tech & OS",
    shortLabel: "Big Tech",
    description: "Operating-system and hyperscale platform languages built for cross-device consistency.",
  },
  {
    id: "devtools-infra",
    label: "DevTools & Infra",
    shortLabel: "DevTools",
    description: "High-density engineering dashboards, cloud consoles, and CLI-adjacent web tools.",
  },
  {
    id: "enterprise-saas",
    label: "Enterprise SaaS",
    shortLabel: "Enterprise",
    description: "Scalable B2B workflows, CRM surfaces, and accessible multi-tenant software.",
  },
  {
    id: "indian-tech",
    label: "Indian Tech",
    shortLabel: "Indian Tech",
    description: "High-trust fintech, tactile mobile-first commerce, and consumer web languages from India.",
  },
  {
    id: "fintech-banking",
    label: "Fintech & Banking",
    shortLabel: "Fintech",
    description: "Precision numeric clarity, institutional trust, and accessible financial workflows.",
  },
  {
    id: "consumer-social",
    label: "Consumer & Social",
    shortLabel: "Consumer",
    description: "Expressive media, creator, mobility, and global social platform systems.",
  },
  {
    id: "commerce-travel",
    label: "Commerce & Travel",
    shortLabel: "Commerce",
    description: "Merchant tooling, retail discovery, booking flows, and conversion-tuned clarity.",
  },
  {
    id: "automotive-industrial",
    label: "Automotive & Industrial",
    shortLabel: "Industrial",
    description: "Cockpit precision, engineered restraint, mapping, and hardware-inspired controls.",
  },
  {
    id: "media-publishing",
    label: "Media & Publishing",
    shortLabel: "Media",
    description: "Editorial typography, newsroom grids, archival clarity, and long-form reading comfort.",
  },
  {
    id: "public-sector",
    label: "Public Sector",
    shortLabel: "Public",
    description: "Accessibility-first civic, aerospace, healthcare, and open-knowledge systems.",
  },
];

export const AESTHETIC_STYLES: AestheticStyle[] = [
  "flat",
  "bordered",
  "elevated",
  "tactile-3d",
  "glass",
];
