import { NextRequest, NextResponse } from "next/server";

const REPO_OWNER = "Sourodip-1";
const REPO_NAME = "kiloUI";

const ALLOWED_CATEGORIES = new Set([
  "Actions",
  "Navigation",
  "Data Display",
  "Forms & Inputs",
  "Media & Layout",
  "Overlays",
  "Mobile App",
  "Backgrounds & Shaders",
  "Typing Cursor",
  "Other",
]);

interface ComponentRequestBody {
  name?: unknown;
  category?: unknown;
  description?: unknown;
  referenceUrl?: unknown;
  contact?: unknown;
  source?: unknown;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  let body: ComponentRequestBody;
  try {
    body = (await request.json()) as ComponentRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const name = cleanString(body.name, 100);
  const rawCategory = cleanString(body.category, 60);
  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "Other";
  const description = cleanString(body.description, 1500);
  const referenceUrl = cleanString(body.referenceUrl, 500);
  const contact = cleanString(body.contact, 120);
  const source = cleanString(body.source, 64) || "web";

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Component name must be at least 2 characters." },
      { status: 400 }
    );
  }

  if (description.length < 6) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please describe what the component should do (at least 6 characters).",
      },
      { status: 400 }
    );
  }

  if (referenceUrl && !isValidHttpUrl(referenceUrl)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Reference URL must start with http:// or https://.",
      },
      { status: 400 }
    );
  }

  const requestId = `REQ-${Date.now().toString(36).toUpperCase()}`;
  const submittedAt = new Date().toISOString();

  const issueTitle = `[Component Request] ${name}`;
  const issueLines = [
    `### Component Request (${requestId})`,
    "",
    `- **Name:** ${name}`,
    `- **Category:** ${category}`,
    `- **Source:** \`${source}\``,
    `- **Submitted:** ${submittedAt}`,
    referenceUrl ? `- **Reference:** ${referenceUrl}` : null,
    contact ? `- **Requested by:** ${contact}` : null,
    "",
    "### Description & Behavior",
    description,
  ].filter((line): line is string => line !== null);

  const issueBody = issueLines.join("\n");

  const githubIssueUrl =
    `https://github.com/${REPO_OWNER}/${REPO_NAME}/issues/new?` +
    new URLSearchParams({
      title: issueTitle,
      body: issueBody,
      labels: "component-request",
    }).toString();

  // Optional direct GitHub Issue creation when GITHUB_TOKEN is configured
  const githubToken = process.env.GITHUB_TOKEN;
  if (githubToken) {
    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "kilo-ui-request-bot",
          },
          body: JSON.stringify({
            title: issueTitle,
            body: issueBody,
            labels: ["component-request"],
          }),
        }
      );

      if (ghRes.ok) {
        const ghData = (await ghRes.json()) as { html_url?: string };
        return NextResponse.json(
          {
            ok: true,
            mode: "github-issue",
            requestId,
            issueUrl: ghData.html_url || githubIssueUrl,
            githubIssueUrl,
          },
          { status: 201 }
        );
      }

      console.error("[component-requests] GitHub API error:", ghRes.status);
    } catch (err) {
      console.error("[component-requests] GitHub API failed:", err);
    }
  }

  // Optional webhook delivery when COMPONENT_REQUEST_WEBHOOK_URL is configured
  const webhookUrl = process.env.COMPONENT_REQUEST_WEBHOOK_URL;
  if (webhookUrl && isValidHttpUrl(webhookUrl)) {
    try {
      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          name,
          category,
          description,
          referenceUrl: referenceUrl || undefined,
          contact: contact || undefined,
          source,
          submittedAt,
          githubIssueUrl,
        }),
      });

      if (whRes.ok) {
        return NextResponse.json(
          {
            ok: true,
            mode: "webhook",
            requestId,
            githubIssueUrl,
          },
          { status: 201 }
        );
      }

      console.error("[component-requests] Webhook error:", whRes.status);
    } catch (err) {
      console.error("[component-requests] Webhook failed:", err);
    }
  }

  // Default fallback: log structured request and return pre-filled GitHub Issue link
  console.info("[component-requests] recorded", {
    requestId,
    name,
    category,
    source,
    submittedAt,
    hasReference: Boolean(referenceUrl),
    hasContact: Boolean(contact),
  });

  return NextResponse.json(
    {
      ok: true,
      mode: "recorded",
      requestId,
      githubIssueUrl,
    },
    { status: 200 }
  );
}
