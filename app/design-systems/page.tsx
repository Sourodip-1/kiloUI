import * as React from "react";
import type { Metadata } from "next";
import { DesignSystemsExplorer } from "@/components/design-systems/design-systems-explorer";

export const metadata: Metadata = {
  title: "Company Design Systems Hub",
  description:
    "Browse real company and public-sector design systems, live-preview them on Kilo UI primitives, and copy complete AI Agent Initialization Prompts.",
};

export default function DesignSystemsPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen" />}>
      <DesignSystemsExplorer />
    </React.Suspense>
  );
}
