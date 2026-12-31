export interface McpToolInfo {
  name: string;
  description: string;
}

export const MCP_ENDPOINT = "https://www.kiloui.dev/api/mcp";
export const MCP_NPX_COMMAND = "npx -y @kilo-ui/cli mcp";
export const MCP_NPX_SETUP_CMD = "npx -y @kilo-ui/cli mcp setup";
export const GITHUB_REPO_URL = "https://github.com/Sourodip-1/kiloUI";

export const MCP_TOOLS_LIST: McpToolInfo[] = [
  {
    name: "list_kilo_primitives",
    description: "Lists all registered components with categories, tags, variants, and descriptions",
  },
  {
    name: "get_primitive_schema",
    description: "Returns full prop schemas, slot rules, variants, and design constraints for a primitive",
  },
  {
    name: "calculate_m3_palette",
    description: "Generates Material 3 HCT tonal palettes, light/dark schemes, and CSS variables from a hex seed",
  },
  {
    name: "validate_design_ast",
    description: "Validates declarative AST design trees against the registry and aesthetic guardrails",
  },
  {
    name: "list_design_systems",
    description: "Filters real company and public-sector design systems by category, style, or query",
  },
  {
    name: "get_design_system_init_prompt",
    description: "Fetches an AI initialization prompt and W3C JSON tokens for a design system preset",
  },
];

export const MCP_AI_PROMPT = `Connect the Kilo UI MCP server to my coding editor automatically.

Server options (pick the best transport for this editor):
- Remote HTTP / Streamable HTTP (preferred for Cursor, VS Code, Devin, Antigravity):
  url: "${MCP_ENDPOINT}"
- Local stdio via npx (best for Claude Desktop or editors without remote HTTP):
  command: "npx" (use "npx.cmd" on Windows)
  args: ["-y", "@kilo-ui/cli", "mcp"]

Server key name: "kilo-ui"
Tools (6): ${MCP_TOOLS_LIST.map((t) => t.name).join(", ")}
Resources: kilo://registry/catalog, kilo://design-systems/catalog, m3://guidelines/surface-hierarchy

Add the entry to the appropriate MCP config file without overwriting existing servers, reload/verify the connection, and prefer querying Kilo UI primitives when composing UI.`;

export const MCP_CLOUD_JSON = `{
  "mcpServers": {
    "kilo-ui": {
      "url": "${MCP_ENDPOINT}"
    }
  }
}`;

export const MCP_CLAUDE_CLOUD_JSON = `{
  "mcpServers": {
    "kilo-ui": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "${MCP_ENDPOINT}"]
    }
  }
}`;

export const MCP_NPX_JSON = `{
  "mcpServers": {
    "kilo-ui": {
      "command": "npx",
      "args": ["-y", "@kilo-ui/cli", "mcp"]
    }
  }
}`;

export const MCP_COPIED_KEY = "kilo_mcp_copied";
export const MCP_COPIED_SOURCE_KEY = "kilo_mcp_copied_source";
export const MCP_DISMISSED_DATE_KEY = "kilo_mcp_preview_dismissed_date";
export const GITHUB_STARRED_KEY = "kilo_github_starred";
export const MCP_ONBOARDING_EVENT = "kilo:mcp-onboarding-updated";
export const COMPONENT_COPIED_EVENT = "kilo:component-copied";

export type McpCopySource = "npx" | "prompt";

export interface ComponentCopiedDetail {
  label?: string;
}

export function hasGithubStarred(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(GITHUB_STARRED_KEY) === "true";
  } catch {
    return false;
  }
}

export function markGithubStarred(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GITHUB_STARRED_KEY, "true");
    window.dispatchEvent(
      new CustomEvent(MCP_ONBOARDING_EVENT, {
        detail: { starred: true },
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function notifyComponentCopied(label?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ComponentCopiedDetail>(COMPONENT_COPIED_EVENT, {
      detail: { label },
    })
  );
}

export function subscribeOnboarding(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (
      e.key === MCP_COPIED_KEY ||
      e.key === MCP_DISMISSED_DATE_KEY ||
      e.key === GITHUB_STARRED_KEY ||
      e.key === null
    ) {
      callback();
    }
  };
  window.addEventListener(MCP_ONBOARDING_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  window.addEventListener("focus", callback);
  return () => {
    window.removeEventListener(MCP_ONBOARDING_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", callback);
  };
}

export function subscribeDesktopMedia(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function getIsDesktopSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 1024px)").matches;
}

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function hasMcpCopied(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MCP_COPIED_KEY) === "true";
  } catch {
    return false;
  }
}

export function isMcpPreviewDismissedToday(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MCP_DISMISSED_DATE_KEY) === getLocalDateKey();
  } catch {
    return false;
  }
}

export function shouldShowMcpSidebarPreview(): boolean {
  if (typeof window === "undefined") return false;
  if (hasMcpCopied()) return false;
  if (isMcpPreviewDismissedToday()) return false;
  return true;
}

export function markMcpCopied(source: McpCopySource): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MCP_COPIED_KEY, "true");
    window.localStorage.setItem(MCP_COPIED_SOURCE_KEY, source);
    window.dispatchEvent(
      new CustomEvent(MCP_ONBOARDING_EVENT, {
        detail: { copied: true, source },
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function dismissMcpPreviewForToday(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MCP_DISMISSED_DATE_KEY, getLocalDateKey());
    window.dispatchEvent(
      new CustomEvent(MCP_ONBOARDING_EVENT, {
        detail: { dismissedToday: true },
      })
    );
  } catch {
    // ignore storage errors
  }
}

function legacyCopyText(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none;";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy copy
  }
  return legacyCopyText(text);
}

let lastAnnouncement = "";
export function formatLiveAnnouncement(base: string): string {
  const msg = base === lastAnnouncement ? `${base}\u00A0` : base;
  lastAnnouncement = msg;
  return msg;
}
