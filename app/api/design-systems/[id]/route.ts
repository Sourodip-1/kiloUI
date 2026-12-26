import { NextRequest, NextResponse } from "next/server";
import {
  getDesignSystemById,
  type PromptAgentTarget,
  type PromptFrameworkTarget,
  type PromptStylingTarget,
} from "@/lib/design-systems";
import {
  generateCliMcpSnippet,
  generateCssTheme,
  generateW3cTokensJson,
} from "@/lib/design-systems/css-generator";
import { buildAgentInitPrompt } from "@/lib/design-systems/prompt-builder";

const VALID_AGENTS = new Set<PromptAgentTarget>([
  "universal",
  "gemini-cli",
  "claude-code",
  "cursor",
]);
const VALID_FRAMEWORKS = new Set<PromptFrameworkTarget>(["nextjs-app", "vite-react"]);
const VALID_STYLING = new Set<PromptStylingTarget>(["tailwind-v4", "tailwind-v3"]);

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const system = getDesignSystemById(id);

  if (!system) {
    return NextResponse.json(
      { error: `Design system "${id}" not found.` },
      { status: 404 }
    );
  }

  const sp = req.nextUrl.searchParams;
  const rawAgent = (sp.get("agent") || "universal") as PromptAgentTarget;
  const rawFramework = (sp.get("framework") || "nextjs-app") as PromptFrameworkTarget;
  const rawStyling = (sp.get("styling") || "tailwind-v4") as PromptStylingTarget;

  const agent = VALID_AGENTS.has(rawAgent) ? rawAgent : "universal";
  const framework = VALID_FRAMEWORKS.has(rawFramework) ? rawFramework : "nextjs-app";
  const styling = VALID_STYLING.has(rawStyling) ? rawStyling : "tailwind-v4";

  return NextResponse.json(
    {
      system,
      options: { agent, framework, styling },
      agentInitPrompt: buildAgentInitPrompt(system, { agent, framework, styling }),
      cssTheme: generateCssTheme(system, styling),
      w3cTokens: JSON.parse(generateW3cTokensJson(system)),
      cliMcpSnippet: generateCliMcpSnippet(system),
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  );
}
