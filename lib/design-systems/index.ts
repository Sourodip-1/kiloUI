import {
  AESTHETIC_STYLES,
  CATEGORY_META,
  type AestheticStyle,
  type CategoryMeta,
  type DesignSystemCategory,
  type DesignSystemPreset,
  type DesignSystemRules,
  type DesignSystemShape,
  type DesignSystemSummary,
  type DesignSystemTypography,
  type DensityLevel,
  type PromptAgentTarget,
  type PromptFrameworkTarget,
  type PromptOptions,
  type PromptStylingTarget,
  type SemanticTokens,
  type TokenStatus,
} from "./types";

import { BIG_TECH_OS_SYSTEMS } from "./categories/big-tech-os";
import { DEVTOOLS_INFRA_SYSTEMS } from "./categories/devtools-infra";
import { ENTERPRISE_SAAS_SYSTEMS } from "./categories/enterprise-saas";
import { INDIAN_TECH_SYSTEMS } from "./categories/indian-tech";
import { FINTECH_BANKING_SYSTEMS } from "./categories/fintech-banking";
import { CONSUMER_SOCIAL_SYSTEMS } from "./categories/consumer-social";
import { COMMERCE_TRAVEL_SYSTEMS } from "./categories/commerce-travel";
import { AUTOMOTIVE_INDUSTRIAL_SYSTEMS } from "./categories/automotive-industrial";
import { MEDIA_PUBLISHING_SYSTEMS } from "./categories/media-publishing";
import { PUBLIC_SECTOR_SYSTEMS } from "./categories/public-sector";

export {
  AESTHETIC_STYLES,
  CATEGORY_META,
  type AestheticStyle,
  type CategoryMeta,
  type DesignSystemCategory,
  type DesignSystemPreset,
  type DesignSystemRules,
  type DesignSystemShape,
  type DesignSystemSummary,
  type DesignSystemTypography,
  type DensityLevel,
  type PromptAgentTarget,
  type PromptFrameworkTarget,
  type PromptOptions,
  type PromptStylingTarget,
  type SemanticTokens,
  type TokenStatus,
};

export const DESIGN_SYSTEMS: DesignSystemPreset[] = [
  ...BIG_TECH_OS_SYSTEMS,
  ...DEVTOOLS_INFRA_SYSTEMS,
  ...ENTERPRISE_SAAS_SYSTEMS,
  ...INDIAN_TECH_SYSTEMS,
  ...FINTECH_BANKING_SYSTEMS,
  ...CONSUMER_SOCIAL_SYSTEMS,
  ...COMMERCE_TRAVEL_SYSTEMS,
  ...AUTOMOTIVE_INDUSTRIAL_SYSTEMS,
  ...MEDIA_PUBLISHING_SYSTEMS,
  ...PUBLIC_SECTOR_SYSTEMS,
];

export const DESIGN_SYSTEMS_BY_ID: Record<string, DesignSystemPreset> =
  Object.fromEntries(DESIGN_SYSTEMS.map((ds) => [ds.id, ds]));

export function toDesignSystemSummary(system: DesignSystemPreset): DesignSystemSummary {
  const firstFont = system.typography.sans.split(",")[0].replace(/['"]/g, "").trim();
  return {
    id: system.id,
    company: system.company,
    name: system.name,
    category: system.category,
    docsUrl: system.docsUrl,
    summary: system.summary,
    tags: system.tags,
    density: system.density,
    sansFont: firstFont,
    radiusMd: system.shape.radiusMd,
    style: system.shape.style,
    tokenStatus: system.tokenStatus,
    swatches: {
      light: {
        background: system.tokens.light.background,
        surface: system.tokens.light.surface,
        primary: system.tokens.light.primary,
        accent: system.tokens.light.accent,
        border: system.tokens.light.border,
      },
      dark: {
        background: system.tokens.dark.background,
        surface: system.tokens.dark.surface,
        primary: system.tokens.dark.primary,
        accent: system.tokens.dark.accent,
        border: system.tokens.dark.border,
      },
    },
  };
}

export const DESIGN_SYSTEM_SUMMARIES: DesignSystemSummary[] =
  DESIGN_SYSTEMS.map(toDesignSystemSummary);

export function getDesignSystemById(id: string): DesignSystemPreset | undefined {
  return DESIGN_SYSTEMS_BY_ID[id.toLowerCase().trim()];
}

export function getDesignSystemsByCategory(
  category: DesignSystemCategory
): DesignSystemPreset[] {
  return DESIGN_SYSTEMS.filter((ds) => ds.category === category);
}

export function getCategoryMeta(category: DesignSystemCategory): CategoryMeta | undefined {
  return CATEGORY_META.find((c) => c.id === category);
}

export interface DesignSystemFilter {
  category?: DesignSystemCategory | "all";
  style?: AestheticStyle | "all";
  status?: TokenStatus | "all";
  query?: string;
}

export function filterDesignSystems(
  items: DesignSystemPreset[],
  filter: DesignSystemFilter
): DesignSystemPreset[] {
  const q = filter.query?.trim().toLowerCase() ?? "";
  return items.filter((item) => {
    if (filter.category && filter.category !== "all" && item.category !== filter.category) {
      return false;
    }
    if (filter.style && filter.style !== "all" && item.shape.style !== filter.style) {
      return false;
    }
    if (filter.status && filter.status !== "all" && item.tokenStatus !== filter.status) {
      return false;
    }
    if (!q) return true;
    return (
      item.company.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export const DESIGN_SYSTEM_STATS = {
  total: DESIGN_SYSTEMS.length,
  verified: DESIGN_SYSTEMS.filter((d) => d.tokenStatus === "verified").length,
  derived: DESIGN_SYSTEMS.filter((d) => d.tokenStatus === "derived").length,
  categories: CATEGORY_META.length,
};
