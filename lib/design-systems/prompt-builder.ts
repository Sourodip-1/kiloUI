import type { DesignSystemPreset, PromptOptions } from "./types";
import { generateCssTheme } from "./css-generator";

function getAgentRuleFile(agent: PromptOptions["agent"]): { file: string; label: string } {
  switch (agent) {
    case "gemini-cli":
      return { file: "GEMINI.md", label: "Gemini CLI" };
    case "claude-code":
      return { file: "CLAUDE.md", label: "Claude Code" };
    case "cursor":
      return { file: ".cursorrules", label: "Cursor" };
    case "universal":
    default:
      return { file: "AGENTS.md", label: "Universal AI Agent" };
  }
}

export function buildAgentInitPrompt(
  system: DesignSystemPreset,
  options: PromptOptions = {
    agent: "universal",
    framework: "nextjs-app",
    styling: "tailwind-v4",
  }
): string {
  const { file: agentFile, label: agentLabel } = getAgentRuleFile(options.agent);
  const isNext = options.framework === "nextjs-app";
  const isTw4 = options.styling === "tailwind-v4";

  const stylesheetPath = isNext ? "app/globals.css" : "src/index.css";
  const fontTarget = isNext
    ? "`next/font/google` in `app/layout.tsx` (mapping CSS variables onto `<html>`)"
    : "Google Fonts `<link>` in `index.html` or `@import` in `src/index.css`";
  const previewPath = isNext
    ? "`app/design-system-preview/page.tsx`"
    : "`src/pages/DesignSystemPreview.tsx` (wired to `/design-system-preview`)";
  const stylingNote = isTw4
    ? "Tailwind CSS v4 (`@theme inline` block in CSS — do NOT create a legacy `tailwind.config.js`)"
    : "Tailwind CSS v3 (`tailwind.config.ts` `theme.extend` block using CSS variable references)";

  const cssBlock = generateCssTheme(system, options.styling);

  const doList = system.designRules.do.map((r) => `- ${r}`).join("\n");
  const dontList = system.designRules.dont.map((r) => `- ${r}`).join("\n");

  const primarySans = system.typography.sans.split(",")[0].replace(/['"]/g, "").trim();
  const primaryMono = system.typography.mono.split(",")[0].replace(/['"]/g, "").trim();

  return `# Design System Initialization: ${system.company} — ${system.name}

You are configuring this project to strictly follow the **${system.company} ${system.name}** design system (${system.tokenStatus} tokens) paired with **Kilo UI** primitives.

- **Target Agent:** ${agentLabel} (\`${agentFile}\`)
- **Framework:** ${isNext ? "Next.js (App Router)" : "Vite + React"}
- **Styling:** ${stylingNote}
- **Density:** \`${system.density}\`
- **Surface Style:** \`${system.shape.style}\` (\`sm: ${system.shape.radiusSm}\`, \`md: ${system.shape.radiusMd}\`, \`lg: ${system.shape.radiusLg}\`, \`border: ${system.shape.borderWidth}\`)
- **Summary:** ${system.summary}${system.docsUrl ? `\n- **Reference Docs:** ${system.docsUrl}` : ""}

Execute the following **6 steps in exact order**. Do not skip auditing or verification.

---

## Step 1: Audit the Target Project
1. Inspect \`package.json\`, \`tsconfig.json\`, \`${stylesheetPath}\`, and any existing Tailwind or font configuration.
2. Identify whether light/dark mode uses a \`.dark\` class, \`data-theme\`, or CSS media query so you integrate cleanly without breaking existing routes or utilities.
3. Report any existing color tokens or component primitives that need to be mapped rather than blindly overwritten.

---

## Step 2: Install & Configure Typography
Configure the exact font pairing using ${fontTarget}:
- **Sans:** \`${primarySans}\` → full stack \`${system.typography.sans}\`
- **Mono:** \`${primaryMono}\` → full stack \`${system.typography.mono}\`${system.typography.display ? `\n- **Display / Editorial:** \`${system.typography.display}\`` : ""}
- **Heading Weight:** \`${system.typography.headingWeight}\`
- **Heading Tracking:** \`${system.typography.tracking}\`

Map \`--font-sans\` and \`--font-mono\` globally so Tailwind \`font-sans\` and \`font-mono\` utilities resolve consistently across light and dark modes.

---

## Step 3: Write Semantic Design Tokens
Add the following light & dark semantic tokens, radius scale, border widths, and shadow/elevation variables into \`${stylesheetPath}\` (preserving any unrelated existing utilities):

\`\`\`css
${cssBlock}
\`\`\`

Ensure base \`body\` applies \`background-color: var(--ds-background); color: var(--ds-foreground); font-family: var(--font-sans);\` and tabular numerals (\`tabular-nums\`) are used on data metrics, tables, and financial readouts.

---

## Step 4: Configure Kilo UI Primitives
1. Initialize Kilo UI if not already configured:
   \`\`\`bash
   npx @kilo-ui/cli init
   npx @kilo-ui/cli add button card input badge tabs switch dialog
   \`\`\`
2. Wire core primitives (**Button, Card, Input, Badge, Dialog, Tabs, Table**) to consume \`--ds-*\` / mapped semantic CSS variables rather than hardcoded hex values:
   - Buttons respect \`--ds-radius-md\`, \`--ds-primary\` / \`--ds-primary-foreground\`, and \`--ds-ring\` focus states.
   - Cards respect \`--ds-surface\`, \`--ds-border\`, \`--ds-border-width\`, \`--ds-radius-lg\`, and \`--ds-shadow-sm\`.
   - Inputs respect \`--ds-background\`, \`--ds-border\`, and \`--ds-destructive\` error styling.
   - Badges, Tabs, Dialogs, and Table rows follow \`${system.density}\` density spacing.

---

## Step 5: Persist Design System Guardrails
1. Create or update \`DESIGN_SYSTEM.md\` at the project root documenting:
   - System identity (\`${system.company} — ${system.name}\`, \`${system.id}\`)
   - Complete light/dark token table, typography scale, density (\`${system.density}\`), and radius/border scale
   - Exact **Do** and **Don't** visual rules below
2. Add a concise reference section to \`${agentFile}\` pointing all future AI-generated UI strictly to \`DESIGN_SYSTEM.md\` and forbidding hardcoded ad-hoc colors.

### Mandatory DO Rules
${doList}

### Mandatory DON'T Rules
${dontList}

---

## Step 6: Create Verification Route & Verify Build
1. Create a temporary kitchen-sink preview page at ${previewPath} showcasing:
   - Typography scale (headings, body, muted labels, tabular mono metrics)
   - Complete color & surface token swatches (light + dark toggle)
   - Real interactive primitives: Buttons (all variants), Inputs (default + error), Badges, Tabs, Switch, Alert banner, and a 3-row Data Table
2. Run typecheck and production build to confirm zero errors:
   \`\`\`bash
   npx tsc --noEmit && npm run build
   \`\`\`
3. Summarize modified files, note the temporary preview route URL, and confirm zero hardcoded color regressions.
`;
}
